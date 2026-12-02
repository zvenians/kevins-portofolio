const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const marker = 'atelier.next-page';
let curtain, exitAnimation, fallback;
function routeKey(raw) {
  const url = new URL(raw,location.href);
  const path = url.pathname.replace(/\/$/, '').replace(/^\/projects\//,'/work/').replace(/^\/studio$/,'/demos');
  const template = url.searchParams.get('template');
  if(template && (/^\/work\//.test(path)||path==='/demos')) return 'template:'+template;
  return [path,...['launch','lab','legacy'].map(key=>url.searchParams.get(key))].join('|');
}
function panel() {
  const node = document.createElement('div');
  Object.assign(node.style,{position:'fixed',inset:'0',background:'#fff',zIndex:9999,pointerEvents:'none'});
  document.body.append(node);
  return node;
}
function reset() {
  clearTimeout(fallback);
  exitAnimation?.cancel();
  exitAnimation = undefined;
  curtain?.remove();
  curtain = undefined;
}
addEventListener('pageshow', event => { if (event.persisted) reset(); });
async function arrive(next) {
  const arrival=panel();
  const opening=arrival.animate([{clipPath:'inset(0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});
  opening.finished.then(()=>arrival.remove(),()=>arrival.remove());
  const heading=document.querySelector('main h1,.apprail strong');
  heading?.animate([{clipPath:'inset(0 0 100% 0)',transform:'translateY(.25em)'},{clipPath:'inset(0)',transform:'none'}],{duration:450});
  if(!next.media) return;
  const image=document.querySelector('.case-shot img');
  if(!image) return;
  try {await image.decode();} catch {return;}
  if(!image.isConnected || new URL(image.currentSrc).pathname !== new URL(next.media.src).pathname || !motion.matches) return;
  const target=image.getBoundingClientRect(), from=next.media;
  if(!target.width || !target.height || !from.width || !from.height) return;
  image.animate([
    {transformOrigin:'top left',transform:`translate(${from.x-target.x}px,${from.y-target.y}px) scale(${from.width/target.width},${from.height/target.height})`},
    {transformOrigin:'top left',transform:'none'}
  ],{duration:520,easing:'cubic-bezier(.2,.7,.2,1)'});
}
try {
  const next=JSON.parse(sessionStorage.getItem(marker));
  sessionStorage.removeItem(marker);
  if(motion.matches && Element.prototype.animate && next?.href && routeKey(next.href)===routeKey(location.href) && Date.now()-next.time<10000) {
    if(document.querySelector('#payload')) document.addEventListener('atelier:rendered',()=>{void arrive(next);},{once:true});
    else void arrive(next);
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
  exitAnimation = document.querySelector('main')?.animate([{opacity:1,transform:'none'},{opacity:.6,transform:'translateY(-24px) scale(.985)'}],{duration:280,fill:'forwards'});
  curtain=panel();
  const workspace=next.searchParams.has('launch') || next.searchParams.has('lab');
  const box=link.getBoundingClientRect();
  const start=workspace ? `inset(${Math.max(0,box.top)}px ${Math.max(0,innerWidth-box.right)}px ${Math.max(0,innerHeight-box.bottom)}px ${Math.max(0,box.left)}px)` : 'inset(100% 0 0 0)';
  let pending=true;
  function navigate() {
    if (!pending) return;
    pending=false;
    const image=link.querySelector('img') || link.closest('.coverflow')?.querySelector('.cover:not([inert]) img');
    const bounds=image?.getBoundingClientRect();
    const media=image?.currentSrc && bounds?.bottom>0 && bounds.top<innerHeight ? {...bounds.toJSON(),src:image.currentSrc} : null;
    try {sessionStorage.setItem(marker,JSON.stringify({href:next.href,time:Date.now(),media}));} catch {}
    location.assign(next.href);
    fallback = setTimeout(reset,1500);
  }
  fallback = setTimeout(navigate,650);
  curtain.animate([{clipPath:start},{clipPath:'inset(0)'}],{duration:320,fill:'both',easing:'ease-in'}).finished.then(navigate,reset);
});
