import { NextRequest } from 'next/server';
import { GAS_URL, publicContent } from '../../../lib/content';

export const runtime = 'nodejs';
export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get('type');
  const id = request.nextUrl.searchParams.get('id');
  if (type !== 'resume' && (type !== 'media' || !id || !/^[\w-]{1,80}$/.test(id))) return Response.json({ error: 'Invalid public file request' }, { status: 400 });
  const upstream = new URL(GAS_URL);
  upstream.searchParams.set('format', 'file');
  upstream.searchParams.set('type', type);
  if (type === 'media' && id) upstream.searchParams.set('id', id);
  const headers = { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' };
  try {
    const publication = await publicContent();
    if (publication.contentSource !== 'live' || (type === 'resume' ? !publication.resume : !publication.projects.some(p=>p.mediaId===id))) {
      return Response.json({ error: 'Published file unavailable' }, { status: 404, headers });
    }
    const response = await fetch(upstream, { signal: AbortSignal.timeout(15000), cache: 'no-store' });
    if (!response.ok) throw new Error('Unpublished file');
    const file = await response.json();
    const expected = type === 'resume' ? ['application/pdf'] : ['image/png','image/jpeg'];
    if (typeof file.base64 !== 'string' || file.base64.length > 12_000_000
      || !/^[A-Za-z0-9+/]+={0,2}$/.test(file.base64) || !expected.includes(file.mime)) throw new Error('Invalid file');
    const bytes = Buffer.from(file.base64,'base64');
    if (file.mime === 'application/pdf' && bytes.subarray(0,5).toString() !== '%PDF-') throw new Error('Invalid PDF');
    if (file.mime === 'image/png' && bytes.subarray(0,8).toString('hex') !== '89504e470d0a1a0a') throw new Error('Invalid PNG');
    if (file.mime === 'image/jpeg' && bytes.subarray(0,3).toString('hex') !== 'ffd8ff') throw new Error('Invalid JPEG');
    const name = type === 'resume' ? publication.resume!.name.replace(/[^\w .-]/g,'_') || 'resume.pdf' : undefined;
    if (type === 'resume' && request.nextUrl.searchParams.get('download') === '1') {
      return new Response(new Uint8Array(bytes), { headers: {...headers, 'content-type':'application/pdf',
        'content-disposition':`attachment; filename="${name}"`, 'content-length':String(bytes.length)} });
    }
    return Response.json({name,mime:file.mime,base64:file.base64}, { headers });
  } catch {
    return Response.json({ error: 'Published file unavailable' }, { status: 404, headers });
  }
}
