import fallback from '../generated/fallback.json';
import media from '../generated/project-media.json';
import featured from '../curated/featured-projects.json';

export const GAS_URL = 'https://script.google.com/macros/s/AKfycbzEszzwReW4V9uZCKTPvh6XEEAZzy1T-0L_JxliPaFDtliuIzO99PUx0qP-ufcXCO442w/exec';
export type Project = { gallery?: {path:string;feature:string}[]; slug: string; publication?: string; shot?: string; featureOrder?: number; name: string; title: string; summary: string; category: string; status: string; visibility: string; technologies: string[]; disciplines: string[]; evidence: string[]; visual: string; challenge: string; approach: string; implementation: string; outcome: string; tradeoff: string; featured?: boolean; order?: number; repositoryUrl?: string; liveUrl?: string; coverUrl?: string; mediaId?: string; revision?: string };
export type Content = { projects: Project[]; resume: null | { name: string; uploadedAt: string }; settings: Record<string, string>; version?: string; suppressed?: string[]; contentSource?: 'live' | 'snapshot' };

// The requested real-project selection and browser demos ship with the frontend.
// Live owner records supply detail fields when available, while the curated
// selection controls public labels and order.

export function withBundledProjects(content: Content, live = true): Content {
  const fallbackProjects = (fallback as Content).projects;
  const fallbackBySlug = new Map(media.map(project => [project.slug, project]));
  const repoId = (value?: string) => value?.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)\/?$/i)?.[1].replace(/\.git$/i,'').toLowerCase();
  const approved = new Map([...media,...featured].filter(p => p.repositoryUrl).map(p => [repoId(p.repositoryUrl), p.repositoryUrl]));
  const blocked = new Set(content.suppressed || []);
  const blockedRepos = new Set(media.filter(p => blocked.has(p.slug)).map(p => repoId(p.repositoryUrl)).filter(Boolean));
  const seenSlugs = new Set<string>();
  const seenRepos = new Set<string>();
  const permanent = fallbackProjects.filter(p => p.publication === 'curated' && p.status === 'Interactive Demo');
  const featuredBySlug = new Map((featured as Project[]).map(project => [project.slug, project]));
  const candidates = [...(live ? content.projects : []), ...featured, ...permanent];
  const published: Project[] = [];
  for (const record of candidates) {
    if (record.visibility !== 'public') {
      blocked.add(record.slug);
      const repo = repoId(record.repositoryUrl || fallbackBySlug.get(record.slug)?.repositoryUrl);
      if (repo) blockedRepos.add(repo);
    }
  }
  for (const record of candidates) {
    const seed = fallbackBySlug.get(record.slug);
    const curated = featuredBySlug.get(record.slug);
    const item = {...curated,...record,...(curated ? {name:curated.name,status:curated.status,order:curated.order,publication:'curated',gallery:curated.gallery,liveUrl:curated.liveUrl} : {}),shot:curated?.shot || seed?.shot,featureOrder:curated?.featureOrder ?? seed?.featureOrder};
    const id = repoId(item.repositoryUrl || seed?.repositoryUrl);
    const repo = id && approved.get(id) || '';
    // Two independently deployed YPAB products share one source repository.
    const key = repo && /\/project-ypab$/i.test(repo) && curated ? repo + '/' + item.slug : repo;
    if (blocked.has(item.slug) || seenSlugs.has(item.slug) || (repo && (seenRepos.has(key) || blockedRepos.has(id)))) continue;
    seenSlugs.add(item.slug);
    if (repo) seenRepos.add(key);
    published.push({...item,repositoryUrl:repo});
  }
  return { ...content, projects: published.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)) };
}

let pending: Promise<Content> | null = null;

export async function publicContent(): Promise<Content> {
  if (pending) return pending;
  pending = refreshContent().finally(() => { pending = null; });
  return pending;
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const strings = ['name','title','summary','category','status','visual','challenge','approach','implementation','outcome','tradeoff'] as const;
const arrays = ['technologies','disciplines','evidence'] as const;
const record = (value: unknown): value is Record<string,unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const string = (value: unknown, max: number): value is string => typeof value === 'string' && value.length <= max;
const slug = (value: unknown): value is string => string(value,100) && slugPattern.test(value);
const textList = (value: unknown): value is string[] => Array.isArray(value) && value.length <= 50 && value.every(x=>string(x,500));

export function publicHttps(value: unknown) {
  if (!string(value,2048) || /[\u0000-\u0020\\]/.test(value)) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

export function parsePublication(input: unknown): Content {
  if (!record(input) || !Array.isArray(input.projects) || input.projects.length > 500
    || !record(input.settings) || !(input.resume === null || record(input.resume))
    || (input.suppressed !== undefined && (!Array.isArray(input.suppressed) || !input.suppressed.every(slug)))) {
    throw new Error('Invalid publication envelope');
  }
  const projects = input.projects.map(item => {
    if (!record(item) || item.visibility !== 'public' || !slug(item.slug)
      || !strings.every(key=>string(item[key],6000)) || !arrays.every(key=>textList(item[key]))
      || !(item.visual === '' || slug(item.visual)) || !item.name || (item.order !== undefined && !Number.isFinite(item.order))) {
      throw new Error('Invalid project publication');
    }
    return {
      ...Object.fromEntries([...strings,...arrays].map(key=>[key,item[key]])),
      slug:item.slug, visibility:'public', order:item.order, featured:item.featured === true,
      repositoryUrl:publicHttps(item.repositoryUrl), liveUrl:publicHttps(item.liveUrl),
      coverUrl:publicHttps(item.coverUrl),
      mediaId:string(item.mediaId,80) && /^[\w-]+$/.test(item.mediaId)?item.mediaId:undefined,
      revision:string(item.revision,64) && /^[a-f\d]{7,64}$/i.test(item.revision)?item.revision:undefined
    } as Project;
  });
  const settings: Record<string,string> = {};
  if (string(input.settings.email,160) && /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(input.settings.email)) settings.email=input.settings.email;
  if (string(input.settings.whatsapp,15) && /^\d{8,15}$/.test(input.settings.whatsapp)) settings.whatsapp=input.settings.whatsapp;
  const linkedin = publicHttps(input.settings.linkedin);
  if (/^https:\/\/www\.linkedin\.com\/in\//.test(linkedin)) settings.linkedin=linkedin;
  if (input.resume !== null && (!string(input.resume.name,100) || !string(input.resume.uploadedAt,64) || !Number.isFinite(Date.parse(input.resume.uploadedAt)))) {
    throw new Error('Invalid resume publication');
  }
  const resume = input.resume ? {name:input.resume.name as string,uploadedAt:input.resume.uploadedAt as string} : null;
  return {projects,settings,resume,suppressed:input.suppressed as string[] | undefined};
}

async function refreshContent(): Promise<Content> {
  try {
    const response = await fetch(GAS_URL + '?format=json', { cache:'no-store', signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Content service unavailable');
    const content = parsePublication(await response.json());
    return { ...withBundledProjects(content), contentSource: 'live' };
  } catch {
    console.warn('portfolio_publication_unavailable');
    return { ...withBundledProjects({...fallback,projects:[],resume:null},false), contentSource:'snapshot' };
  }
}

export function escapeHtml(value: unknown) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}
