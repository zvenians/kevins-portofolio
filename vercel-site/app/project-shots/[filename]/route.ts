import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { projects } from '../../../lib/catalogue';

export const runtime = 'nodejs';
const headers = { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' };

// Build once per module instance from the same suppression-filtered catalogue as SSR.
const published = new Set(projects.flatMap(p=>p.gallery.flatMap(g=>g.variants.map(v=>v.file))));
export async function GET(_: Request, context: { params: Promise<{ filename:string }> }) {
  const { filename } = await context.params;
  if (!/^[a-z0-9-]+\.(?:webp|png)$/.test(filename)) return new Response(null,{status:404,headers});
  if (!published.has(filename)) {
    return new Response(null,{status:404,headers});
  }
  try {
    const bytes = await readFile(path.join(process.cwd(),'controlled-shots',filename));
    return new Response(new Uint8Array(bytes),{headers:{...headers,'cache-control':'public, max-age=120, s-maxage=300, must-revalidate','content-type':filename.endsWith('.png')?'image/png':'image/webp'}});
  } catch { return new Response(null,{status:404,headers}); }
}
