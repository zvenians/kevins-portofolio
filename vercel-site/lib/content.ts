import fallback from '../generated/fallback.json';

export const GAS_URL = 'https://script.google.com/macros/s/AKfycbzEszzwReW4V9uZCKTPvh6XEEAZzy1T-0L_JxliPaFDtliuIzO99PUx0qP-ufcXCO442w/exec';
export type Project = { slug: string; publication?: string; shot?: string; featureOrder?: number; name: string; title: string; summary: string; category: string; status: string; visibility: string; technologies: string[]; disciplines: string[]; evidence: string[]; visual: string; challenge: string; approach: string; implementation: string; outcome: string; tradeoff: string; featured?: boolean; order?: number; repositoryUrl?: string; liveUrl?: string; coverUrl?: string; mediaId?: string; revision?: string };
export type Content = { projects: Project[]; resume: null | { name: string; uploadedAt: string }; settings: Record<string, string>; version?: string; suppressed?: string[]; contentSource?: 'live' | 'snapshot' };

// Browser-local exhibits ship with the frontend even if the owner Sheet has
// not been synchronized yet. A published owner record of the same slug wins.

export function withBundledProjects(content: Content): Content {
  const fallbackProjects = (fallback as Content).projects;
  const fallbackBySlug = new Map(fallbackProjects.map(project => [project.slug, project]));
  const repoId = (value?: string) => value?.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)\/?$/i)?.[1].replace(/\.git$/i,'').toLowerCase();
  const approved = new Map(fallbackProjects.filter(p => p.repositoryUrl).map(p => [repoId(p.repositoryUrl), p.repositoryUrl]));
  const blocked = new Set(content.suppressed || []);
  const blockedRepos = new Set(fallbackProjects.filter(p => blocked.has(p.slug)).map(p => repoId(p.repositoryUrl)).filter(Boolean));
  const seenSlugs = new Set<string>();
  const seenRepos = new Set<string>();
  const candidates = [...content.projects, ...fallbackProjects.filter(p => p.publication === 'curated')];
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
    const item = {...seed,...record,shot:seed?.shot,featureOrder:seed?.featureOrder};
    const id = repoId(item.repositoryUrl);
    const repo = id && approved.get(id) || '';
    if (blocked.has(item.slug) || seenSlugs.has(item.slug) || (repo && (seenRepos.has(repo) || blockedRepos.has(id)))) continue;
    seenSlugs.add(item.slug);
    if (repo) seenRepos.add(repo);
    published.push({...item,repositoryUrl:repo});
  }
  return { ...content, projects: published.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)) };
}

let cached: Content | null = null;
let expiresAt = 0;
let pending: Promise<Content> | null = null;

export async function publicContent(): Promise<Content> {
  if (cached && Date.now() < expiresAt) return cached;
  if (pending) return pending;
  pending = refreshContent().finally(() => { pending = null; });
  return pending;
}

async function refreshContent(): Promise<Content> {
  try {
    const response = await fetch(GAS_URL + '?format=json', { next: { revalidate: 60 }, signal: AbortSignal.timeout(3000) });
    if (!response.ok) throw new Error('Content service unavailable');
    const content = await response.json() as Content;
    if (!Array.isArray(content.projects) || !content.projects.every(p => p && typeof p.slug === 'string' && typeof p.name === 'string') || !content.settings || typeof content.settings !== 'object') throw new Error('Invalid content response');
    cached = { ...withBundledProjects(content), contentSource: 'live' };
    expiresAt = Date.now() + 60000;
    return cached;
  } catch {
    console.warn('Content service unavailable; serving cached or bundled public content.');
    cached = { ...withBundledProjects(cached || fallback as Content), contentSource: 'snapshot' };
    expiresAt = Date.now() + 15000;
    return cached;
  }
}

export function escapeHtml(value: unknown) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}
