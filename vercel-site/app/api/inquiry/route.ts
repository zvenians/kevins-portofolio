/**
 * Server-side inquiry delivery. No provider key, sender address, or recipient
 * address is exposed to the public Atelier JavaScript.
 *
 * Required Vercel env: RESEND_API_KEY, INQUIRY_FROM_EMAIL, INQUIRY_TO_EMAIL.
 * The client falls back to a user-initiated email draft when unconfigured.
 */
import { enforceRateLimit, fingerprint, readJson, RequestError, sameOrigin } from '../../../lib/request-guard';

export const runtime = 'nodejs';
const fields = ['type','existing','scope','audience','budget','time','name','email'] as const;
type BriefField = typeof fields[number];
type Brief = Record<BriefField,string>;

const reply = (status: number, code: string) =>
  Response.json({ok:false,code},{status,headers:{'cache-control':'no-store',...(status===429?{'retry-after':'600'}:{})}});

function clean(value: unknown, max: number): string {
  if (typeof value !== 'string' || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) return '';
  const normalized = value.replace(/\r\n?/g, '\n').trim().normalize('NFC');
  return normalized.length <= max && (max > 160 || !/[\n\t]/.test(normalized)) ? normalized : '';
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return reply(403,'INVALID_ORIGIN');
  let raw: Record<string,unknown>;
  try {
    raw=await readJson(request,12_000);
    if (Object.keys(raw).some(key => key !== 'website' && !fields.includes(key as BriefField))
      || (raw.website !== undefined && raw.website !== '')) return reply(400,'INVALID_BRIEF');
  } catch (error) {
    if (error instanceof RequestError) return reply(error.status,error.code);
    return reply(400,'INVALID_JSON');
  }
  const brief=Object.fromEntries(fields.map(field=>[field,clean(raw[field],field==='scope'?2500:160)])) as Brief;
  if(fields.some(field=>!brief[field] && (!['budget','time'].includes(field) || (raw[field]!==undefined && raw[field]!=='')))) return reply(400,'INCOMPLETE_BRIEF');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(brief.email)) return reply(400,'INVALID_EMAIL');
  if (brief.time && (!/^\d{4}-\d{2}-\d{2}$/.test(brief.time) || !Number.isFinite(Date.parse(brief.time))
    || new Date(brief.time).toISOString().slice(0,10) !== brief.time)) return reply(400,'INVALID_DATE');
  brief.email = brief.email.toLowerCase();
  const apiKey=process.env.RESEND_API_KEY;
  const from=process.env.INQUIRY_FROM_EMAIL;
  const to=process.env.INQUIRY_TO_EMAIL;
  if(!apiKey || !from || !to) return reply(503,'MAIL_NOT_CONFIGURED');
  const text=['New ksyncode project inquiry','',...fields.map(field=>`${field.toUpperCase()}\n${brief[field]}`)].join('\n\n');
  try {
    await enforceRateLimit(request,'inquiry',5,600);
    // The same normalized brief yields the same delivery key across instances.
    const idempotencyKey = fingerprint(JSON.stringify({ brief, from, to }));
    const response=await fetch('https://api.resend.com/emails',{
      method:'POST',
      headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json','Idempotency-Key':idempotencyKey},
      body:JSON.stringify({
        from,to:[to],reply_to:brief.email,
        subject:`ksyncode inquiry — ${brief.type.slice(0,75)}`,
        text
      }),
      signal:AbortSignal.timeout(8500)
    });
    if(response.status === 409) return reply(409,'DELIVERY_IN_PROGRESS');
    if(!response.ok) {
      console.warn('portfolio_inquiry_provider_failure', response.status);
      return reply(502,'MAIL_PROVIDER_UNAVAILABLE');
    }
    return Response.json({ok:true},{headers:{'cache-control':'no-store'}});
  } catch (error) {
    if (error instanceof RequestError) return reply(error.status,error.code);
    console.warn('portfolio_inquiry_provider_timeout');
    return reply(502,'MAIL_PROVIDER_UNAVAILABLE');
  }
}
