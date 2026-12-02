export function mountChoreography() {
 const {gsap,ScrollTrigger,Lenis}=window;
 if(!gsap||!ScrollTrigger)return()=>{};
 gsap.registerPlugin(ScrollTrigger);
 const media=gsap.matchMedia();
 media.add('(prefers-reduced-motion: no-preference)',()=>{
  const events=new AbortController();
  const lenis=Lenis&&new Lenis({autoRaf:false,smoothWheel:true,lerp:.09,anchors:true,syncTouch:false,allowNestedScroll:true,prevent:el=>Boolean(el.closest('dialog,[data-lenis-prevent]'))});
  window.lenis=lenis;
  const update=()=>ScrollTrigger.update(),tick=t=>lenis?.raf(t*1000);
  lenis?.on('scroll',update);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);
  const context=gsap.context(()=>{
   const hero=document.querySelector('.spatial-hero');
   if(hero){
    const planes=hero.querySelectorAll('.hero-plane');
    gsap.timeline({defaults:{ease:'power3.out',duration:.9}}).from('.hero-backdrop',{scaleX:.8,opacity:0}).from('.intro h1 span',{yPercent:70,rotationX:-35,opacity:0,stagger:.12},.1).from(planes,{z:-300,rotationY:0,opacity:0,stagger:.1},.25).from('.hero-statement,.intro-links,.hero-cue',{y:20,opacity:0,stagger:.07},.6);
    gsap.timeline({scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:1}}).to('.intro h1',{yPercent:55,rotationX:12,opacity:.1},0).to('.hero-space',{scale:1.18,yPercent:-16},0).to('.hero-backdrop',{yPercent:-50},0);
    if(matchMedia('(pointer:fine)').matches){const x=gsap.quickTo('.hero-space','rotationY',{duration:.8,ease:'power2.out'}),y=gsap.quickTo('.hero-space','rotationX',{duration:.8,ease:'power2.out'});hero.addEventListener('pointermove',e=>{x((e.clientX/innerWidth-.5)*9);y((.5-e.clientY/innerHeight)*6)},{signal:events.signal});hero.addEventListener('pointerleave',()=>{x(0);y(0)},{signal:events.signal})}
   }
   document.querySelectorAll('[data-service-scene]').forEach(section=>gsap.fromTo(section.querySelector('img'),{clipPath:'inset(10% 0)',scale:.96},{clipPath:'inset(0%)',scale:1,scrollTrigger:{trigger:section,start:'top 85%',end:'center center',scrub:1}}));
   document.querySelectorAll('.editorial-introduction,.data-lab,.bio-chapter,.closing').forEach((section,i)=>{gsap.fromTo(section,{rotationX:i%2?2:-2,transformPerspective:1600},{rotationX:0,scrollTrigger:{trigger:section,start:'top bottom',end:'center center',scrub:1}})});
  });
  return()=>{events.abort();context.revert();gsap.ticker.remove(tick);lenis?.off('scroll',update);lenis?.destroy();delete window.lenis};
 });return()=>media.revert();
}
