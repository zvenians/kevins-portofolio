import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { projects } from '../../../lib/catalogue';

export const runtime = 'nodejs';
const headers = { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' };

export async function GET(_: Request, context: { params: Promise<{ filename:string }> }) {
  const { filename } = await context.params;
  if (!/^[a-z0-9-]+\.(?:webp|png)$/.test(filename)) return new Response(null,{status:404,headers});
  if (!projects.some(p=>p.gallery.some(g=>g.variants.some(v=>v.file===filename)))) {
    return new Response(null,{status:404,headers});
  }
  try {
    const bytes = await readFile(path.join(process.cwd(),'controlled-shots',filename));
    return new Response(new Uint8Array(bytes),{headers:{...headers,'cache-control':'public, max-age=0, s-maxage=60, must-revalidate','content-type':filename.endsWith('.png')?'image/png':'image/webp'}});
  } catch { return new Response(null,{status:404,headers}); }
}
