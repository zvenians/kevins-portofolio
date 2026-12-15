import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { transform } from 'esbuild';

const site = path.dirname(fileURLToPath(import.meta.url));
const script = (await readFile(path.resolve(site, '../apps-script/Code.gs'), 'utf8')).replaceAll('\r\n', '\n');
const projects = JSON.parse(script.match(/\nconst SEED_PROJECTS = (.*);\nconst ASSETS = /s)?.[1] || '[]');
const assets = JSON.parse(script.match(/\nconst ASSETS = (.*);\n?$/s)?.[1] || '{}');
if (!assets.html || !assets.css || !assets.client) throw new Error('Build apps-script/Code.gs first.');

// Keep owner identity and Apps Script administration outside the public demo bundle.
function studio(text) {
  return text.replaceAll('https://portfolio-kevins.vercel.app','')
    .replaceAll('simatupangkevin9@gmail.com','')
    .replaceAll('https://github.com/zvenians','/work')
    .replaceAll('Explore GitHub','Explore work')
    .replaceAll('href="#resume"','href="/about"')
    .replaceAll('CV / PDF','About')
    .replaceAll('View resume','About')
    .replaceAll('The Living Index','Beyond the Interface')
    .replaceAll('full-stack developer working across web systems, operational data, automation, and interface design.', 'Digital Development & Creative Engineering')
    .replace(/<a [^>]*href="https:\/\/github.com\/zvenians"[^>]*>[^<]*<\/a>/gi,'')
    .replace(/kevin(?: oloan)? simatupang|kevin|simatupang/gi,'ksyncode');
}
let client = studio(assets.client);
// The Google owner workspace keeps its Apps Script RPC. Only the Vercel output
// receives path-based public project links and shareable canonical URLs.
client = client.replaceAll('href="#project/${esc(p.slug)}"', 'href="${projectHref(p.slug)}"');
client = client.replaceAll("'#project/'+p.slug", 'projectHref(p.slug)');
client = client.replace("const url=data.appUrl+'?project='+encodeURIComponent(p.slug)", "const url=window.INDEX_HOSTED?location.origin+projectHref(p.slug):data.appUrl+'?project='+encodeURIComponent(p.slug)");

// Replacement strings interpret $$ and $&; use callbacks to preserve the
// bundled JavaScript byte-for-byte (the client declares both $ and $$).
// Content hashes let subsequent pages reuse the same minified presentation.
const bundleDir = path.join(site, 'public', 'assets');
await mkdir(bundleDir, { recursive: true });
const compiled = await Promise.all([
  transform(assets.css, { loader: 'css', minify: true }),
  transform(client, { loader: 'js', minify: true, target: 'es2020' })
]);
const filenames = [];
for (const [i, result] of compiled.entries()) {
  if(i===1) result.code=studio(result.code);
  const filename = 'portfolio-' + createHash('sha256').update(result.code).digest('hex').slice(0, 12) + (i === 0 ? '.css' : '.js');
  await writeFile(path.join(bundleDir, filename), result.code);
  filenames.push(filename);
}
for (const filename of await readdir(bundleDir)) {
  if (/^portfolio-[a-f0-9]{12}\.(?:css|js)$/.test(filename) && !filenames.includes(filename)) {
    await unlink(path.join(bundleDir, filename));
  }
}
const template = studio(assets.html)
  .replace('<style>/*STYLES*/</style>', `<link rel="stylesheet" href="/assets/${filenames[0]}">`)
  .replace('<script>/*CLIENT*/</script>', `<script defer src="/assets/${filenames[1]}"></script>`);
const generated = path.join(site, 'generated');
await mkdir(generated, { recursive: true });
const gallerySource = (await readFile(path.resolve(site, '../apps-script/source/Gallery.js'), 'utf8')).replaceAll('\r\n', '\n');
const registry = JSON.parse(gallerySource.split('const galleryTemplates=')[1].split(';\nfunction galleryHref')[0]);
const routes = registry.map(({id, name, slug, lab}) => ({id, name, slug, lab}));
await writeFile(path.join(generated, 'demo-routes.json'), JSON.stringify(routes, null, 2) + '\n');
const approved = projects.filter(p=>p.visibility==='public');
const featured = JSON.parse(await readFile(path.join(site, 'curated', 'featured-projects.json'), 'utf8'));
const featuredBySlug = new Map(featured.map(project => [project.slug,project]));
const projectMedia = approved.map(({slug,shot,featureOrder,repositoryUrl})=>({slug,shot,featureOrder,repositoryUrl,...(featuredBySlug.get(slug) ? {shot:featuredBySlug.get(slug).shot,featureOrder:featuredBySlug.get(slug).featureOrder,repositoryUrl:featuredBySlug.get(slug).repositoryUrl} : {})}));
for (const project of featured) if (!projectMedia.some(media => media.slug === project.slug)) projectMedia.push({slug:project.slug,shot:project.shot,featureOrder:project.featureOrder,repositoryUrl:project.repositoryUrl});
await writeFile(path.join(generated, 'project-media.json'), JSON.stringify(projectMedia,null,2)+'\n');
await writeFile(path.join(generated, 'template.ts'), 'export const template = ' + JSON.stringify(template) + ';\n');
await writeFile(path.join(generated, 'fallback.json'), JSON.stringify({
  projects: approved.filter(p=>p.publication==='curated' && p.status==='Interactive Demo').map(p=>JSON.parse(studio(JSON.stringify(p)))),
  resume: null,
  settings: {
    email: '',
    linkedin: '',
    whatsapp: '6287810933977'
  },
  version: 'snapshot'
}, null, 2) + '\n');
console.log('Synced the Vercel presentation and public fallback snapshot.');
