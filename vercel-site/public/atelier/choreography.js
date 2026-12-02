export function mountChoreography() {
 const {gsap,ScrollTrigger,Lenis}=window;
 if(!gsap||!ScrollTrigger)return()=>{};
 gsap.registerPlugin(ScrollTrigger);
 const media=gsap.matchMedia();
 media.add('(prefers-reduced-motion: no-preference)',()=>{
  const events=new AbortController();
  const lenis=Lenis&&new Lenis({
    autoRaf:false,smoothWheel:true,lerp:.09,anchors:{offset:-72},syncTouch:false,allowNestedScroll:true,
    stopInertiaOnNavigate:true,prevent:el=>Boolean(el.closest('dialog,[data-lenis-prevent]'))
  });
  window.lenis=lenis;
  const update=()=>ScrollTrigger.update(),tick=t=>lenis?.raf(t*1000);
  lenis?.on('scroll',update);if(lenis)gsap.ticker.add(tick);
  const refresh=()=>{if(!events.signal.aborted) ScrollTrigger.refresh();};
  window.addEventListener('pageshow',event=>{
    if(event.persisted){lenis?.resize();refresh();}
  },{signal:events.signal});
  document.fonts.ready.then(refresh);
  const context=gsap.context(()=>{
   const hero=document.querySelector('.spatial-hero');
   if(hero){
    const planes=[...hero.querySelectorAll('.hero-plane')];
    const pictures=planes.map(plane=>plane.querySelector('img'));
    if(scrollY<60 && !location.hash) {
      gsap.timeline({defaults:{ease:'power3.out',duration:.85}})
        .from('.hero-backdrop',{scaleX:.86,transformOrigin:'left'})
        .from('.intro h1 span',{clipPath:'inset(0 0 100% 0)',yPercent:44,rotationX:-24,stagger:.1,clearProps:'clipPath'},.08)
        .from(pictures,{clipPath:'inset(100% 0 0 0)',stagger:.085,clearProps:'clipPath'},.25)
        .from('.hero-statement,.intro-links,.hero-cue',{y:16,opacity:0,stagger:.07,clearProps:'opacity,transform'},.5);
    }
    const exit=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:hero,start:'top top',end:'bottom 14%',scrub:.6}});
    exit.to('.intro h1',{yPercent:38,rotationX:12,opacity:.28},0)
      .to('.hero-space',{scale:1.12,yPercent:-12},0).to('.hero-backdrop',{yPercent:-60},0);
    planes.forEach((plane,index)=>exit.to(plane,{z:index===0?140:-210,yPercent:[-9,16,-22][index]},0));
    if(matchMedia('(pointer:fine)').matches){const x=gsap.quickTo('.hero-space','rotationY',{duration:.8,ease:'power2.out'}),y=gsap.quickTo('.hero-space','rotationX',{duration:.8,ease:'power2.out'});hero.addEventListener('pointermove',e=>{x((e.clientX/innerWidth-.5)*9);y((.5-e.clientY/innerHeight)*6)},{signal:events.signal});hero.addEventListener('pointerleave',()=>{x(0);y(0)},{signal:events.signal})}
   }
   const scene=(selector,target,from,to)=>{
     document.querySelectorAll(selector).forEach(section=>{
       const element=section.querySelector(target);
       if(element) gsap.fromTo(element,from,{...to,ease:'none',scrollTrigger:{trigger:section,start:'top 94%',end:'center 58%',scrub:.6}});
     });
   };
   scene('.editorial-introduction','p',{xPercent:9,clipPath:'inset(0 0 0 14%)'},{xPercent:0,clipPath:'inset(0)'});
   scene('#studio','.demo-stage figure',{clipPath:'inset(0 20% 0 0)'},{clipPath:'inset(0)'});
   scene('#skills','.toolkit-workspace',{y:24,rotationX:5,transformPerspective:1000},{y:0,rotationX:0});
   scene('[data-service-scene]','img',{clipPath:'inset(16% 0 7%)',scale:.97},{clipPath:'inset(0)',scale:1});
   scene('.closing','h2',{clipPath:'inset(0 0 100% 0)',yPercent:24},{clipPath:'inset(0)',yPercent:0});
  });
  return()=>{events.abort();context.revert();gsap.ticker.remove(tick);lenis?.off('scroll',update);lenis?.destroy();delete window.lenis};
 });return()=>media.revert();
}
