import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';

const read=(name:string)=>readFileSync(name,'utf8');
const js=read('vercel-site/public/atelier/index.js');
const css=read('vercel-site/public/atelier/experience.css');
const mobile=read('vercel-site/public/atelier/mobile-ui.css');
const words=read('vercel-site/public/atelier/words.js');
const render=read('vercel-site/lib/index-page.ts');
describe('2026 cinematic completion contract',()=>{
 it('renders the full surname on the server before animation',()=>{
    expect(render).toContain('heroMarkup(content.projects');
    expect(read('vercel-site/public/atelier/spatial-hero.js')).toContain('<span><em>Simatupang</em></span>');
    expect(css).toContain('transform-style:preserve-3d');
    expect(css).toContain('font-size:clamp(48px,12vw,82px)');
  });
 it('keeps About broad and localized',()=>{
  const profile=words.split('\n').find(line=>line.trim().startsWith('profile:'));
  expect(profile).toBeDefined();
  expect(profile).not.toContain('Galilea');
  expect(profile!.split('|')).toHaveLength(4);
 });
 it('keeps touch scrolling native and cleans up listeners',()=>{
    expect(js).toContain('Math.abs(dx)>Math.abs(dy)*1.3');
    expect(css).toContain('touch-action:pan-y');
    expect(js).toContain('controller.abort();manualTween?.kill();metadataTween?.kill();modes?.revert()');
  });
 it('makes technical visualizations represent demo categories rather than fabricated business KPIs',()=>{
  expect(js).not.toContain('lab-signal');
  expect(js).toContain('project.summary');
  expect(css).toContain('.lab-trace');
  expect(css).toContain('grid-auto-flow:row');
  expect(css).not.toContain('grid-auto-flow:dense');
 });
 it('provides page transition and scroll-driven workflow progress',()=>{
  expect(read('vercel-site/public/atelier/navigation.js')).toContain('sessionStorage.setItem(marker');
  expect(read('vercel-site/public/atelier/navigation.js')).toContain('arrival.animate');
  expect(css).toContain('--process-progress');
  expect(js).toContain('ScrollTrigger.create({trigger:process');
  expect(mobile).not.toContain('-webkit-box-reflect:below');
 });
 it('provides a functional form, progress indicators and explicit failure fallback',()=>{
  expect(js).toContain("fetch('/api/inquiry'");
  expect(js).toContain('brief-progress');
  expect(js).toContain('id="email-backup"');
  expect(js).toContain('failedInquiry');
 });
});
