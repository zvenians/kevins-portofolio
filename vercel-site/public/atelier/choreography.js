export function mountChoreography() {
  const {gsap, ScrollTrigger, Lenis} = window;
  if (!gsap || !ScrollTrigger) return () => {};
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const controller = new AbortController();
    const lenis = Lenis && new Lenis({autoRaf:false, anchors:true, allowNestedScroll:true,
      prevent:el=>Boolean(el.closest('dialog,[data-lenis-prevent]'))});
    const tick = time => lenis?.raf(time*1000);
    window.lenis = lenis;
    lenis?.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(tick);
    const hero = document.querySelector('.intro');
    if (hero) {
      const image=hero.querySelector('img');
      const entrance=gsap.timeline({defaults:{duration:.52,ease:'power3.out'}});
      entrance.from('#bar .wordmark',{yPercent:-35,opacity:0})
        .from('.intro h1 span',{clipPath:'inset(100% 0 0 0)',yPercent:16,stagger:.08},0)
        .from('.intro figure a',{clipPath:'inset(0 100% 0 0)'},.12)
        .from('.intro-copy p,.intro-links',{opacity:0,stagger:.08},.2);
      gsap.timeline({scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}})
        .to(hero.querySelector('figure'),{yPercent:-15,scale:.88},0)
        .to(hero.querySelector('h1'),{yPercent:30},0);
      const x=gsap.quickTo(image,'x',{duration:.45});
      hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')x((e.clientX/innerWidth-.5)*14);},{signal:controller.signal});
    }
    const demo=document.querySelector('#studio .demo-stage');
    if(demo) gsap.fromTo(demo,{clipPath:'inset(8% 12% 8% 12%)',scale:.94},{clipPath:'inset(0%)',scale:1,scrollTrigger:{trigger:demo,start:'top bottom',end:'center center',scrub:true}});
    return ()=>{controller.abort();gsap.ticker.remove(tick);lenis?.destroy();delete window.lenis;};
  });
  return ()=>media.revert();
}
