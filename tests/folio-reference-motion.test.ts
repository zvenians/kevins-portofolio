import {describe,it,expect} from 'vitest';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {JSDOM} from 'jsdom';
import {exhibitionProjects} from '../vercel-site/public/atelier/spatial-hero.js';

const source=readFileSync('vercel-site/public/atelier/index.js','utf8');
const projects=JSON.parse(readFileSync('apps-script/source/projects.json','utf8'));
function gallery() {
  const picks=source.slice(source.indexOf('function picks()'),source.indexOf('const dataLabSlugs'));
  const html=runInNewContext(picks+'; picks()', {projects,t:String,esc:String,exhibitionProjects});
  const {window}=new JSDOM(html,{url:'https://example.org'});
  const {document}=window;
  const controller=source.slice(source.indexOf('function mountProjectFolio()'),source.indexOf('function mountEditorialReveals'));
  const dispose=runInNewContext(controller+'; mountProjectFolio()', {window,document,matchMedia:()=>({matches:true}),AbortController:window.AbortController});
  return {document,window,dispose};
}

describe('Selected Work',()=>{
  it('uses local screenshots and exposes the selected project link',()=>{
    const {document}=gallery();
    const cards=[...document.querySelectorAll<HTMLAnchorElement>('.cover')];
    expect(cards.length).toBeGreaterThan(1);
    for(const card of cards) {
      expect(card.dataset.status).toBe('Real Project');
      const filename=card.querySelector('img')!.getAttribute('src')!.split('/').pop();
      expect(existsSync('vercel-site/controlled-shots/'+filename)).toBe(true);
    }
    expect(document.querySelector('a[data-case-link]')!.getAttribute('href')).toBe(cards[0].href);
    expect(cards.slice(1).every(card=>card.inert)).toBe(true);
  });
  it('synchronizes next, previous and direct selection with the caption and accessible card',()=>{
    const {document,window}=gallery();
    const picker=document.querySelector('select')!;
    document.querySelector<HTMLButtonElement>('[data-step="1"]')!.click();
    expect(picker.selectedIndex).toBe(1);
    document.querySelector<HTMLButtonElement>('[data-step="-1"]')!.click();
    expect(picker.selectedIndex).toBe(0);
    picker.selectedIndex=2;
    picker.dispatchEvent(new window.Event('change'));
    expect(document.querySelector('.cover-footer strong')!.textContent).toBe(picker.selectedOptions[0].text);
    expect(document.querySelectorAll<HTMLAnchorElement>('.cover')[2].inert).toBe(false);
  });
  it('removes event handlers when the language or page changes',()=>{
    const {document,dispose}=gallery();
    dispose();
    document.querySelector<HTMLButtonElement>('[data-step="1"]')!.click();
    expect(document.querySelector('select')!.selectedIndex).toBe(0);
  });
});
