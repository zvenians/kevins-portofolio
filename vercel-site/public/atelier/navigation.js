const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const marker = 'atelier.next-page';
let curtain;
function panel() {
  const node = document.createElement('div');
  Object.assign(node.style,{position:'fixed',inset:'0',background:'#fff',zIndex:9999,pointerEvents:'none'});
  document.body.append(node);
  return node;
}
function reset() {
  curtain?.remove();
  curtain = undefined;
}
addEventListener('pageshow', event => { if (event.persisted) reset(); });
try {
  const next = JSON.parse(sessionStorage.getItem(marker));
  sessionStorage.removeItem(marker);
  if (motion.matches && next?.href && new URL(next.href).pathname.replace(/\/$/,'') === location.pathname.replace(/\/$/,'') && Date.now()-next.time<10000) {
    const arrival=panel();
    arrival.animate([{clipPath:'inset(0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:360,easing:'ease-out'}).finished.finally(()=>arrival.remove());
    if (next.media) setTimeout(()=>{
      const image=document.querySelector('.case-shot img');
      if (!image || image.currentSrc!==next.media.src) return;
      const target=image.getBoundingClientRect();
      if (!target.width || !target.height) return;
      const from=next.media;
      image.animate([
        {transformOrigin:'top left',transform:`translate(${from.x-target.x}px,${from.y-target.y}px) scale(${from.width/target.width},${from.height/target.height})`},
        {transformOrigin:'top left',transform:'none'}
      ],{duration:480,easing:'cubic-bezier(.2,.7,.2,1)'});
    },180);
    const heading=document.querySelector('main h1');
    heading?.animate([{transform:'translateY(.25em)'},{transform:'none'}],{duration:360});
  }
} catch {}
document.addEventListener('click', event => {
  const link=event.target.closest('a[href]');
  if (!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !motion.matches || !Element.prototype.animate) return;
  if (link.hasAttribute('download') || /\.(pdf|xlsx?|csv|zip|docx?)$/i.test(link.pathname) || (link.target && link.target!=='_self')) return;
  const next=new URL(link.href);
  if (next.origin!==location.origin || (next.pathname===location.pathname && next.search===location.search && next.hash)) return;
  event.preventDefault();
  if (curtain) return;
  link.closest('dialog[open]')?.close();
  document.querySelector('main')?.animate([{opacity:1,transform:'none'},{opacity:.6,transform:'translateY(-24px) scale(.985)'}],{duration:280,fill:'forwards'});
  curtain=panel();
  const workspace=next.searchParams.has('launch') || next.searchParams.has('lab');
  const box=link.getBoundingClientRect();
  const start=workspace ? `inset(${Math.max(0,box.top)}px ${Math.max(0,innerWidth-box.right)}px ${Math.max(0,innerHeight-box.bottom)}px ${Math.max(0,box.left)}px)` : 'inset(100% 0 0 0)';
  let pending=true;
  function navigate() {
    if (!pending) return;
    pending=false;
    const image=link.querySelector('img') || link.closest('.coverflow')?.querySelector('.cover:not([inert]) img');
    const media=image ? {...image.getBoundingClientRect().toJSON(),src:image.currentSrc} : null;
    try {sessionStorage.setItem(marker,JSON.stringify({href:next.href,time:Date.now(),media}));} catch {}
    location.assign(next.href);
    setTimeout(reset,1500);
  }
  setTimeout(navigate,650);
  curtain.animate([{clipPath:start},{clipPath:'inset(0)'}],{duration:320,fill:'both',easing:'ease-in'}).finished.then(navigate);
});
