import projectMedia from '../../../generated/project-media.json';
import { enforceRateLimit, readJson, RequestError, sameOrigin } from '../../../lib/request-guard';

const names = new Set(['project_open', 'demo_start', 'style_change', 'cv_open', 'cv_download', 'contact_click', 'studio_open']);
const projects = new Set(projectMedia.map(project => project.slug));
const buckets = new Set(['good','needs-improvement','poor']);

// Anonymous interaction counts are available in Vercel runtime logs. No cookies,
// visitor identifiers, form content, full URLs, or contact details are recorded.
export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  try {
    const event = await readJson(request,512);
    if (event.name === 'performance_vital') {
      if (Object.keys(event).some(key=>!['name','cls','lcp'].includes(key)) ||
        typeof event.cls !== 'string' || !buckets.has(event.cls) ||
        (event.lcp!==undefined && (typeof event.lcp!=='string' || !buckets.has(event.lcp)))) {
        return new Response(null,{status:400});
      }
      await enforceRateLimit(request,'events',60,60);
      console.info(JSON.stringify({kind:'portfolio_vital',cls:event.cls,lcp:event.lcp}));
      return new Response(null,{status:204,headers:{'cache-control':'no-store'}});
    }
    if (Object.keys(event).some(key=>!['name','project'].includes(key)) || typeof event.name !== 'string'
      || !names.has(event.name) || (event.project !== undefined && (typeof event.project !== 'string'
      || (event.project !== '' && !projects.has(event.project))))) return new Response(null, { status: 400 });
    await enforceRateLimit(request,'events',60,60);
    console.info(JSON.stringify({ kind: 'portfolio_interaction', name: event.name, project: event.project || undefined }));
    return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    return new Response(null, { status: error instanceof RequestError ? error.status : 503 });
  }
}
