import demoRoutes from '../generated/demo-routes.json';
import { escapeHtml, type Content } from './content';
import { heroMarkup, realProjects } from '../public/atelier/spatial-hero.js';
import { translate } from '../public/atelier/words.js';
import { caseStudy } from '../public/atelier/cases.js';
import { canonicalOrigin } from './site-origin';

const pages: Record<string,string> = {
  '': 'Creative Technologist', work:'Real Projects', demos:'Demo Studio', about:'About',
  capabilities:'Capabilities', services:'Services', contact:'Start a Project', nova:'NOVA Creative', resume:'Resume', 'academic-support':'Academic Support', '404':'Page not found'
};

export function renderIndex(section: string, content: Content) {
  const project=section.startsWith('work/') ? content.projects.find(p=>p.slug===section.slice(5)) : null;
  const title=section==='' ? 'Kevin Simatupang — Creative Programmer' : (project?.name || pages[section] || (section.startsWith('nova/') ? 'NOVA Creative' : 'Portfolio'))+' — Kevin Simatupang';
  const summary=project?.summary || 'Explore digital products, community systems and interactive software by Kevin Simatupang.';
  const canonical=canonicalOrigin()+'/'+section.split('/').map(encodeURIComponent).join('/');
  const image=new URL(project?.shot || '/og',canonical).href;
  const pageProjects=section===''?content.projects:
    section==='work'?realProjects(content.projects):
    section==='demos'?content.projects.filter(p=>p.status==='Interactive Demo'):content.projects;
  const social=`<meta property="og:type" content="website"><meta property="og:site_name" content="Kevin Simatupang"><meta property="og:image" content="${escapeHtml(image)}"><meta property="og:image:alt" content="${escapeHtml(title)}">${project?'':'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(summary)}"><meta name="twitter:image" content="${escapeHtml(image)}">`;
  const selected=realProjects(content.projects).sort((a,b)=>Number(a.featureOrder)-Number(b.featureOrder));
  const next=project && selected.includes(project) && selected.length>1 ? selected[(selected.indexOf(project)+1)%selected.length] : null;
  const data=JSON.stringify({
    section,labs:section==='demos'?demoRoutes.filter(route=>route.lab!==undefined):[],
    directory:[...selected,...content.projects.filter(p=>p.status==='Interactive Demo')].map(({name,slug,status})=>({name,slug,status})),
    projects:project?[project]:
      ['contact','academic-support','404','nova'].includes(section)||section.startsWith('nova/')?[]:pageProjects,
    resume:section==='resume'?content.resume:null,
    email:content.settings.email || 'simatupangkevin9@gmail.com',
    whatsapp:content.settings.whatsapp,
    linkedin:content.settings.linkedin
  },(key,value)=>key==='repositoryUrl'?undefined:value).replace(/</g,'\\u003c');
  const list=section==='work'||section==='demos'?pageProjects:realProjects(pageProjects);
  const homePreview=heroMarkup(content.projects,(key:string)=>translate(key,'en'),escapeHtml)+`<section class="block" id="work"><div class="heading"><h2>Real projects</h2></div>${list.map(p=>`<p><a href="/work/${encodeURIComponent(p.slug)}">${escapeHtml(p.name)}</a></p>`).join('') || `<p>${translate('workUnavailable','en')}</p>`}</section>`;
  const initial=project?caseStudy(project,'en',escapeHtml,(key:string)=>translate(key,'en'))+(next?`<a class="next-record block" href="/work/${encodeURIComponent(next.slug)}">Next / ${escapeHtml(next.name)} ↗</a>`:''):
    section===''?homePreview:
    `<h1>${escapeHtml(pages[section] || (section.startsWith('nova/')?'NOVA Creative':'Portfolio'))}</h1><p>${escapeHtml(summary)}</p>${list.map(p=>`<p><a href="/work/${encodeURIComponent(p.slug)}">${escapeHtml(p.name)}</a></p>`).join('')}`;
  const person={ '@type':'Person',name:'Kevin Simatupang',jobTitle:'Full-stack developer',url:canonicalOrigin()+'/',sameAs:['https://github.com/zvenians'] };
  const schema=JSON.stringify(project
    ? {'@context':'https://schema.org','@type':'CreativeWork',name:project.name,description:summary,url:canonical,creator:person}
    : {'@context':'https://schema.org',...person}).replace(/</g,'\\u003c');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#ffffff"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(summary)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(summary)}"><meta property="og:url" content="${canonical}">${social}<script type="application/ld+json">${schema}</script><link rel="preload" href="/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/atelier/index.css"><link rel="stylesheet" href="/atelier/mobile-ui.css"><link rel="stylesheet" href="/atelier/experience.css">${section==='capabilities'?'<link rel="stylesheet" href="/edisi/devicon.css">':''}${section==='academic-support'?'<link rel="stylesheet" href="/atelier/academic.css">':''}<script type="module" src="/atelier/navigation.js"></script><script defer src="/vendor/lenis.min.js"></script><script defer src="/vendor/gsap.min.js"></script><script defer src="/vendor/ScrollTrigger.min.js"></script><script type="module" src="/atelier/index.js"></script></head><body><a class="skip" href="#content">Skip to content</a><header id="bar"><a href="/">Kevin Simatupang</a><nav><a href="/work">Work</a> <a href="/demos">Demo studio</a> <a href="/contact">Contact</a></nav></header><main id="content" tabindex="-1">${initial}</main><footer id="foot"></footer><dialog id="panel"></dialog><script id="payload" type="application/json">${data}</script></body></html>`;
}
