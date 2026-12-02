import type { MetadataRoute } from 'next';
import { publicContent } from '../lib/content';
import { canonicalOrigin } from '../lib/site-origin';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await publicContent();
  return [...['','studio','work','demos','capabilities','about','services','contact','nova','resume','academic-support'].map(p=>({url:canonicalOrigin()+'/'+p,changeFrequency:'weekly' as const})), ...content.projects.map(p => ({ url: `${canonicalOrigin()}/work/${encodeURIComponent(p.slug)}`, changeFrequency: 'monthly' as const }))];
}
