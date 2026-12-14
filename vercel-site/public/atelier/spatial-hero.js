/** @template {{visibility: string, status: string}} Project @param {Project[]} projects */
export const realProjects = projects => projects.filter(project => project.visibility === 'public' && project.status === 'Real Project' && Number.isInteger(project.featureOrder) && project.featureOrder >= 0 && project.featureOrder < 14);

export function exhibitionProjects(projects) {
  return realProjects(projects).filter(project => project.shot).sort((a,b) =>
    (a.featureOrder ?? Infinity) - (b.featureOrder ?? Infinity));
}

export function heroMarkup(projects,t,esc) {
  const selected = exhibitionProjects(projects);
  return `<section class="intro spatial-hero${selected.length ? "" : " hero-text-only"}"><div class="hero-backdrop" aria-hidden="true"><span>THE LIVING STUDIO / 02</span><span>01 / BALIKPAPAN</span></div><div class="intro-copy"><p>${t('creativeProgrammer')} · Full-stack development</p><h1><span>Kevin</span><span><em>Simatupang</em></span></h1><p class="hero-statement">Software engineering.<br>Digital products. Human experiences.</p><div class="intro-links"><a href="#work">${t('explore')} ↓</a><a href="/contact">${t('contact')}</a><a href="/resume">${t('resumeTitle')}</a></div></div><div class="hero-space" ${selected.length ? "" : "hidden"}>${selected.slice(0,3).map((p,i)=>`<figure class="hero-plane plane-${i}"><a href="/work/${encodeURIComponent(p.slug)}"><img src="${esc(p.shot)}" ${i===0?'fetchpriority="high"':'decoding="async"'} width="1200" height="745" alt="${esc(p.name)}"></a><figcaption>0${i+1} / ${esc(p.name)}</figcaption></figure>`).join('')}</div><small class="hero-cue">SCROLL TO EXPLORE / ↓</small></section>`;
}
