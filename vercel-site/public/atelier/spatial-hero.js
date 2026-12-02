const fallbackOrder = ['operations-decision-workbench','koma-manga-reader','research-data-preparation-studio','asset-field-companion','sera-commerce-operations-console'];

export function exhibitionProjects(projects) {
  const selected = projects.filter(p=>p.shot && Number.isInteger(p.featureOrder)).sort((a,b)=>a.featureOrder-b.featureOrder);
  const backups = fallbackOrder.map(slug=>projects.find(p=>p.slug===slug && p.shot)).filter(Boolean);
  return selected.length >= 3 ? selected : [...selected,...backups.filter(p=>!selected.includes(p))];
}

export function heroMarkup(projects,t,esc) {
  const selected = exhibitionProjects(projects);
  return `<section class="intro spatial-hero"><div class="hero-backdrop" aria-hidden="true"><span>INDEPENDENT PRACTICE</span><span>01 / BALIKPAPAN</span></div><div class="intro-copy"><p>${t('creativeProgrammer')} · Full-stack development</p><h1><span>Kevin</span><span><em>Simatupang</em></span></h1><p class="hero-statement">Software engineering.<br>Digital products. Human experiences.</p><div class="intro-links"><a href="#work">${t('explore')} ↓</a><a href="/demos">${t('demos')}</a><a href="/contact">${t('contact')}</a><a href="/resume">${t('resumeTitle')}</a></div></div><div class="hero-space">${selected.slice(0,3).map((p,i)=>`<figure class="hero-plane plane-${i}"><a href="/work/${encodeURIComponent(p.slug)}"><img src="${esc(p.shot)}" ${i===0?'fetchpriority="high"':'decoding="async"'} width="1200" height="745" alt="${esc(p.name)}"></a><figcaption>0${i+1} / ${esc(p.name)}</figcaption></figure>`).join('')}</div><small class="hero-cue">SCROLL TO EXPLORE / ↓</small></section>`;
}
