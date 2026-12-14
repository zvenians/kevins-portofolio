export function mountGallery() {
  const gallery = document.querySelector('.record-gallery');
  if (!gallery) return;
  const labels = {
    en:['Project images','Previous','Next','Zoom','Close'],
    id:['Gambar proyek','Sebelumnya','Berikutnya','Perbesar','Tutup'],
    fr:['Images du projet','Précédente','Suivante','Zoom','Fermer'],
    es:['Imágenes del proyecto','Anterior','Siguiente','Zoom','Cerrar']
  };
  const [title,back,forward,magnify,dismiss]=labels[document.documentElement.lang] || labels.en;
  const photos = [...gallery.querySelectorAll('[data-photo]')];
  const viewer = document.createElement('dialog');
  viewer.className = 'proof-viewer';
  viewer.setAttribute('aria-label',title);
  viewer.innerHTML = `<div><img alt=""></div><footer><button aria-label="${back}">←</button><output aria-live="polite"></output><button aria-label="${forward}">→</button><button aria-label="${magnify}" aria-pressed="false">±</button><button aria-label="${dismiss}" autofocus>×</button></footer>`;
  gallery.append(viewer);
  const image = viewer.querySelector('img');
  const [prev,next,zoom,close] = viewer.querySelectorAll('button');
  let current = 0, origin;
  function show(index) {
    current = (index + photos.length) % photos.length;
    const source = photos[current].querySelector('img');
    image.src = source.src;
    image.alt = source.alt;
    viewer.querySelector('output').textContent = (current+1)+' / '+photos.length+' · '+source.alt;
    viewer.classList.remove('zoomed');
    zoom.setAttribute('aria-pressed','false');
    image.parentElement.scrollTo(0,0);
  }
  photos.forEach((button,index)=>button.onclick=()=>{show(index);viewer.showModal();});
  prev.onclick=()=>show(current-1);
  next.onclick=()=>show(current+1);
  close.onclick=()=>viewer.close();
  zoom.onclick=()=>zoom.setAttribute('aria-pressed',String(viewer.classList.toggle('zoomed')));
  viewer.onkeydown=e=>{
    if(e.key==='ArrowLeft') prev.click();
    if(e.key==='ArrowRight') next.click();
  };
  image.parentElement.ontouchstart=e=>{origin=e.touches[0];};
  image.parentElement.ontouchend=e=>{
    if(!origin || viewer.classList.contains('zoomed')) return;
    const dx=e.changedTouches[0].clientX-origin.clientX;
    if(Math.abs(dx)>Math.max(50,Math.abs(e.changedTouches[0].clientY-origin.clientY))) show(current+(dx<0?1:-1));
    origin=null;
  };
}
