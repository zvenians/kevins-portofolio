import {localizeSpatial} from './spatial-words.js';
import {domains,logos,normalizeTechnology,technologyMatches} from './technologies.js';

export function toolkitMarkup() {
  return `<div class="engineering-toolkit">
    <div class="toolkit-index" role="tablist" aria-label="Engineering domains">${domains.map(([name],i)=>`
      <button type="button" role="tab" id="toolkit-tab-${i}" data-domain="${i}" aria-controls="toolkit-panel" aria-selected="${i===0}" tabindex="${i===0?0:-1}">${name}</button>`).join('')}</div>
    <div class="toolkit-workspace">
      <label class="toolkit-search">Find a technology<input type="search"></label>
      <div id="toolkit-panel" role="tabpanel" aria-labelledby="toolkit-tab-0"><h3 data-domain-title></h3><div class="toolkit-grid"></div></div>
      <div class="toolkit-search-results" hidden><h3>Search results</h3><div class="toolkit-grid"></div></div>
      <aside class="toolkit-evidence" aria-live="polite"></aside>
    </div>
  </div>`;
}

export function mountToolkit(root,projects,esc,language='en') {
  if (!root) return ()=>{};
  let domain=0, selected, tween;
  const tabs=[...root.querySelectorAll('[data-domain]')];
  const domainPanel=root.querySelector('#toolkit-panel');
  const results=root.querySelector('.toolkit-search-results');
  const title=root.querySelector('[data-domain-title]');
  const panel=root.querySelector('.toolkit-evidence');
  const search=root.querySelector('input');
  const controller=new AbortController();
  const options={signal:controller.signal};
  const evidence=new Map();
  for(const project of projects) for(const raw of new Set((project.technologies || []).map(normalizeTechnology))) {
    if(!evidence.has(raw)) evidence.set(raw,[]);
    evidence.get(raw).push(project);
  }
  const catalog=new Map(domains.flatMap(([category,,names])=>names.map(name=>[name,category])));
  for(const name of evidence.keys()) if(!catalog.has(name)) catalog.set(name,'Project evidence');
  function detail(name,grid) {
    selected=name;
    const matches=evidence.get(name) || [];
    panel.innerHTML=name?`<small>${matches.length?'USED IN PUBLISHED PROJECTS':'TECHNOLOGY REFERENCE / NO PROJECT CLAIM'}</small>
      <h4>${esc(name)}</h4>${matches.length?matches.slice(0,4).map(p=>`<a href="/work/${encodeURIComponent(p.slug)}">${esc(p.name)}</a>`).join(''):
        '<p>Explore the published work for technologies with implementation evidence.</p>'}`:'';
    for(const button of grid.querySelectorAll('button')) button.setAttribute('aria-pressed',String(button.dataset.tech===name));
    localizeSpatial(panel,language);
  }
  function draw() {
    const term=search.value.trim();
    const [,description,technologies]=domains[domain];
    const names=term?[...catalog.keys()].filter(name=>technologyMatches(name,term)):technologies;
    const grid=(term?results:domainPanel).querySelector('.toolkit-grid');
    domainPanel.hidden=!!term;
    results.hidden=!term;
    title.textContent=description;
    domainPanel.setAttribute('aria-labelledby',tabs[domain].id);
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(i===domain));
      tab.tabIndex=i===domain?0:-1;
    });
    tween?.kill();
    grid.innerHTML=names.length?names.map(name=>`<button type="button" data-tech="${esc(name)}" aria-pressed="false">
      ${Object.hasOwn(logos,name)?`<img width="36" height="36" src="/edisi/logos/${logos[name]}.svg" alt="">`:''}
      <strong>${esc(name)}</strong><small>${esc(catalog.get(name))}</small></button>`).join(''):'<p>No technologies match your search.</p>';
    detail(names.includes(selected)?selected:names[0],grid);
    localizeSpatial(root,language);
    if(names.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tween=window.gsap?.fromTo(grid.children,{clipPath:'inset(0 0 50% 0)',rotationX:9,y:12},
        {clipPath:'inset(0)',rotationX:0,y:0,stagger:.022,duration:.32,clearProps:'transform,clipPath'});
    }
  }
  function setDomain(index) { domain=index;search.value='';draw(); }
  root.addEventListener('click',event=>{
    const tab=event.target.closest('button[data-domain]');
    const item=event.target.closest('button[data-tech]');
    if(tab) setDomain(Number(tab.dataset.domain));
    if(item) detail(item.dataset.tech,item.parentElement);
  },options);
  root.addEventListener('keydown',event=>{
    if(!event.target.matches('button[data-domain]'))return;
    const move={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[event.key];
    const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:move?(domain+move+tabs.length)%tabs.length:undefined;
    if(next===undefined)return;
    event.preventDefault();setDomain(next);tabs[next].focus();
  },options);
  search.addEventListener('input',draw,options);
  draw();
  return ()=>{controller.abort();tween?.kill();};
}
