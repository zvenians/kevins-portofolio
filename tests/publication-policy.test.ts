import {expect,it} from 'vitest';
import {withBundledProjects} from '../vercel-site/lib/content';
import snapshot from '../vercel-site/generated/fallback.json';
const atlas=snapshot.projects.find(p=>p.slug==='atlas-logistics-command-center')!;
it('preserves owner fields and publishes a curated record once across repository aliases',()=>{
  const live={...atlas,slug:'owner-atlas',name:'Owner title'};
  const content=withBundledProjects({...snapshot,projects:[live]});
  expect(content.projects.filter(p=>p.repositoryUrl===atlas.repositoryUrl).map(p=>p.name)).toEqual(['Owner title']);
  expect(content.projects.some(p=>p.slug==='project-konser')).toBe(true);
});
it('excludes suppressed records and unknown repository URLs',()=>{
  const content=withBundledProjects({...snapshot,suppressed:[atlas.slug],projects:[
    {...atlas,slug:'alias'},
    {...atlas,slug:'published',repositoryUrl:'https://github.com/example/restricted'},
  ]});
  expect(content.projects.some(p=>p.slug===atlas.slug||p.slug==='alias')).toBe(false);
  expect(content.projects.find(p=>p.slug==='published')?.repositoryUrl).toBe('');
});
