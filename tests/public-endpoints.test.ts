import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as inquiry } from '../vercel-site/app/api/inquiry/route';
import { POST as events } from '../vercel-site/app/api/events/route';
import { GET as file } from '../vercel-site/app/api/file/route';
import { GET as page } from '../vercel-site/app/[[...path]]/route';
import sitemap from '../vercel-site/app/sitemap';
import { publicPage } from '../vercel-site/lib/public-response';

const origin = 'https://portfolio.example';
const brief = {type:'Website',existing:'Existing site',scope:'Update the project library',audience:'Staff',
  budget:'To discuss',time:'2027-02-21',name:'Sample User',email:'visitor@example.org',website:''};
const json = (path:string, value:unknown, from=origin) => new Request(origin+path,{
  method:'POST',headers:{'content-type':'application/json',origin:from},body:JSON.stringify(value)
});
function configure() {
  for(const [key,value] of Object.entries({RESEND_API_KEY:'test',INQUIRY_FROM_EMAIL:'sender@example.org',
    INQUIRY_TO_EMAIL:'recipient@example.org',UPSTASH_REDIS_REST_URL:'https://redis.example',UPSTASH_REDIS_REST_TOKEN:'test',
    PORTFOLIO_RATE_LIMIT_SECRET:'test-only-secret-for-mocked-requests'})) vi.stubEnv(key,value);
}
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.restoreAllMocks();});

describe('public inquiry',()=>{
  it('rejects forged origin, honeypot, invalid date and oversize bodies before provider calls',async()=>{
    const fetch = vi.fn();
    vi.stubGlobal('fetch',fetch);
    expect((await inquiry(json('/api/inquiry',brief,'https://other.example'))).status).toBe(403);
    expect((await inquiry(json('/api/inquiry',{...brief,website:'bot'}))).status).toBe(400);
    expect((await inquiry(json('/api/inquiry',{...brief,time:'2027-02-31'}))).status).toBe(400);
    expect((await inquiry(json('/api/inquiry',{...brief,scope:'é'.repeat(8000)}))).status).toBe(413);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('uses the same provider idempotency key across retries and hides provider failures',async()=>{
    configure();
    vi.spyOn(console,'warn').mockImplementation(()=>{});
    const sent:string[]=[];
    const fetch=vi.fn(async (url:string, init:RequestInit)=>{
      if(url==='https://redis.example') return Response.json({result:1});
      sent.push(new Headers(init.headers).get('Idempotency-Key')!);
      return new Response(null,{status:sent.length===1?502:200});
    });
    vi.stubGlobal('fetch',fetch);
    expect((await inquiry(json('/api/inquiry',brief))).status).toBe(502);
    expect((await inquiry(json('/api/inquiry',brief))).status).toBe(200);
    expect(sent[0]).toMatch(/^[a-f\d]{64}$/);
    expect(sent[0]).toBe(sent[1]);
    expect(sent[0]).not.toContain(brief.email);
  });
  it('fails closed when shared rate limiting is unavailable or exhausted',async()=>{
    configure();
    const fetch=vi.fn().mockResolvedValueOnce(Response.json({result:6})).mockRejectedValueOnce(new Error('offline'));
    vi.stubGlobal('fetch',fetch);
    expect((await inquiry(json('/api/inquiry',brief))).status).toBe(429);
    expect((await inquiry(json('/api/inquiry',brief))).status).toBe(503);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

it('rejects invalid and throttled telemetry without logging the request body',async()=>{
  configure();
  const logger=vi.spyOn(console,'info').mockImplementation(()=>{});
  const fetch=vi.fn().mockResolvedValue(Response.json({result:61}));
  vi.stubGlobal('fetch',fetch);
  expect((await events(json('/api/events',{name:'demo_start',email:brief.email}))).status).toBe(400);
  expect((await events(json('/api/events',{name:'demo_start'}))).status).toBe(429);
  expect(logger).not.toHaveBeenCalled();
});

it('blocks unpublished resume and performs no file request after revocation',async()=>{
  const fetch=vi.fn().mockResolvedValue(Response.json({projects:[],settings:{},resume:null}));
  vi.stubGlobal('fetch',fetch);
  const response=await file(new NextRequest(origin+'/api/file?type=resume&download=1'));
  expect(response.status).toBe(404);
  expect(response.headers.get('cache-control')).toContain('no-store');
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('streams only the verified published PDF and stops immediately after unpublish',async()=>{
  const pdf=Buffer.from('%PDF-1.4\n%%EOF\n');
  const published={projects:[],settings:{},resume:{name:'Portfolio CV.pdf',uploadedAt:'2026-11-01'}};
  const fetch=vi.fn().mockResolvedValueOnce(Response.json(published))
    .mockResolvedValueOnce(Response.json({mime:'application/pdf',base64:pdf.toString('base64')}))
    .mockResolvedValueOnce(Response.json({...published,resume:null}));
  vi.stubGlobal('fetch',fetch);
  const request=new NextRequest(origin+'/api/file?type=resume&download=1');
  const available=await file(request);
  expect(available.status).toBe(200);
  expect(available.headers.get('content-disposition')).toBe('attachment; filename="Portfolio CV.pdf"');
  expect(Buffer.from(await available.arrayBuffer())).toEqual(pdf);
  expect((await file(request)).status).toBe(404);
  expect(fetch).toHaveBeenCalledTimes(3);
});

it('enforces CSP on public HTML without caching revocable records',()=>{
  const response=publicPage('<main>Test</main>',200,'test-nonce');
  const csp=response.headers.get('content-security-policy')!;
  expect(csp).toContain("script-src 'self' 'nonce-test-nonce'");
  expect(csp).toContain("object-src 'none'");
  expect(csp).toContain("frame-ancestors 'self'");
  expect(response.headers.get('cache-control')).toContain('no-store');
});

it('uses the verified public domain for canonical URLs, Open Graph and the sitemap',async()=>{
  vi.stubEnv('PORTFOLIO_CANONICAL_ORIGIN',undefined);
  vi.stubGlobal('fetch',vi.fn(async()=>Response.json({projects:[],settings:{},resume:null})));
  const response=await page(new NextRequest(origin+'/about'),{params:Promise.resolve({path:['about']})});
  const html=await response.text();
  expect(html).toContain('<link rel="canonical" href="https://kevins-porfolio.my.id/about">');
  expect(html).toContain('<meta property="og:url" content="https://kevins-porfolio.my.id/about">');
  expect((await sitemap()).find(entry=>entry.url.endsWith('/about'))?.url).toBe('https://kevins-porfolio.my.id/about');
});

it('keeps the homepage showcase free of demos when the publication feed is offline',async()=>{
  vi.spyOn(console,'warn').mockImplementation(()=>{});
  vi.stubGlobal('fetch',vi.fn(async()=>new Response(null,{status:503})));
  const response=await page(new NextRequest(origin),{params:Promise.resolve({})});
  const html=await response.text();
  expect(html).toContain('hero-text-only');
  expect(html).toContain('Published projects are unavailable right now.');
  expect(html).not.toContain('class="hero-plane');
  expect(html).not.toContain('koma-manga-reader');
});
