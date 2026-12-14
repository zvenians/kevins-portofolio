import {expect,it,vi} from 'vitest';
import {parsePublication,publicContent,withBundledProjects} from '../vercel-site/lib/content';
import snapshot from '../vercel-site/generated/fallback.json';
import seed from '../apps-script/source/projects.json';
import {exhibitionProjects} from '../vercel-site/public/atelier/spatial-hero.js';
const atlas=seed.find(p=>p.slug==='atlas-logistics-command-center')!;
it('shows the fourteen requested real projects in order',()=>{
  const projects=exhibitionProjects(withBundledProjects({...snapshot,projects:[]}).projects);
  expect(projects.map(p=>p.name)).toEqual([
    'Symphony of Faith',
    'POKDAKAN Raharja Mandiri',
    'YPAB School Profile',
    'YPAB Academic Information System',
    'GMAHK Galilea',
    'ATLAS',
    'GMAHK Galilea Digital Archive',
    'Wedding Experience',
    'Bunayya',
    'Majelis Galilea',
    'Naomi Rouli',
    'Cafe Project',
    'Griselda Lasut / ICEL',
    'WBL Demo'
  ]);
});
it('preserves owner fields and publishes a curated record once across repository aliases',()=>{
  const live={...atlas,slug:'owner-atlas',name:'Owner title'};
  const content=withBundledProjects({...snapshot,projects:[live]});
  expect(content.projects.filter(p=>p.repositoryUrl===atlas.repositoryUrl).map(p=>p.name)).toEqual(['Owner title']);
  expect(content.projects.some(p=>p.slug==='project-konser')).toBe(true);
  expect(content.projects.some(p=>p.slug==='koma-manga-reader')).toBe(true);
});
it('fails closed after a successful publication when the feed becomes unavailable',async()=>{
  const resume={name:'cv.pdf',uploadedAt:'2026-11-01'};
  const fetch=vi.fn().mockResolvedValueOnce(Response.json({...snapshot,projects:[{...atlas,name:"Live only",slug:"live-only"}],resume}))
    .mockRejectedValueOnce(new Error('offline'));
  vi.stubGlobal('fetch',fetch);
  try {
    expect((await publicContent()).projects.some(p=>p.slug==="live-only")).toBe(true);
    const offline=await publicContent();
    expect(offline.projects.some(p=>p.slug==="live-only")).toBe(false);
    expect(offline.resume).toBeNull();
    expect(offline.projects).toHaveLength(32);
    expect(offline.projects.filter(p=>p.status==='Real Project')).toHaveLength(16);
  } finally {vi.unstubAllGlobals();}
});
it('rejects malformed publication and projects with non-public visibility',()=>{
  expect(()=>parsePublication({...snapshot,projects:[{...atlas,technologies:'not a list'}]})).toThrow();
  expect(()=>parsePublication({...snapshot,projects:[{...atlas,visibility:'private'}]})).toThrow();
  const safe=parsePublication({...snapshot,projects:[{...atlas,coverUrl:'javascript:alert(1)',secret:'hidden'}]});
  expect(safe.projects[0]).not.toHaveProperty('secret');
  expect(safe.projects[0].coverUrl).toBe('');
});
it('excludes suppressed records and unknown repository URLs',()=>{
  const content=withBundledProjects({...snapshot,suppressed:[atlas.slug],projects:[
    {...atlas,slug:'alias'},
    {...atlas,slug:'published',repositoryUrl:'https://github.com/example/restricted'},
  ]});
  expect(content.projects.some(p=>p.slug==="live-only"||p.slug==='alias')).toBe(false);
  expect(content.projects.find(p=>p.slug==='published')?.repositoryUrl).toBe('');
});
