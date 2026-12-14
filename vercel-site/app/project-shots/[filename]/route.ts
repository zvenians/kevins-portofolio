import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { publicContent } from '../../../lib/content';

export const runtime = 'nodejs';
const headers = { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' };

export async function GET(_: Request, context: { params: Promise<{ filename:string }> }) {
  const { filename } = await context.params;
  if (!/^[a-z0-9-]+\.(?:webp|png)$/.test(filename)) return new Response(null,{status:404,headers});
  const content = await publicContent();
  const shot = filename === 'bunayya-school.png' ? 'bunayya-viewport.webp' : filename;
  if (!content.projects.some(project=>(project.shot === '/project-shots/'+shot || project.gallery?.some(image=>image.path === '/project-shots/'+shot)) && (content.contentSource === 'live' || project.publication === 'curated'))) {
    return new Response(null,{status:404,headers});
  }
  try {
    const bytes = await readFile(path.join(process.cwd(),'controlled-shots',filename));
    return new Response(new Uint8Array(bytes),{headers:{...headers,'content-type':filename.endsWith('.png')?'image/png':'image/webp'}});
  } catch { return new Response(null,{status:404,headers}); }
}
