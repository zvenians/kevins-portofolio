export function observePerformance() {
  if (!window.PerformanceObserver || navigator.doNotTrack==='1' || navigator.globalPrivacyControl || Math.random()>=.1) return;
  let lcp, cls=0, sessionStart=0, previousShift=0, sessionValue=0;
  const observers=[];
  function observe(type, capture) {
    if (!PerformanceObserver.supportedEntryTypes.includes(type)) return;
    const observer=new PerformanceObserver(entries=>capture(entries.getEntries()));
    observer.observe({type,buffered:true});
    observers.push(()=>{capture(observer.takeRecords());observer.disconnect();});
  }
  observe('largest-contentful-paint',entries=>{
    if(entries.length) lcp=entries.at(-1).startTime;
  });
  observe('layout-shift',entries=>{
    for(const shift of entries) {
      if(shift.hadRecentInput) continue;
      if(!sessionStart || shift.startTime-previousShift>1000 || shift.startTime-sessionStart>5000) {
        sessionStart=shift.startTime;
        sessionValue=0;
      }
      previousShift=shift.startTime;
      sessionValue+=shift.value;
      cls=Math.max(cls,sessionValue);
    }
  });
  let sent=false;
  function report() {
    if(sent) return;
    sent=true;
    observers.forEach(stop=>stop());
    const body={name:'performance_vital',cls:cls<=.1?'good':cls<=.25?'needs-improvement':'poor'};
    if(lcp!==undefined) body.lcp=lcp<=2500?'good':lcp<=4000?'needs-improvement':'poor';
    navigator.sendBeacon?.('/api/events',new Blob([JSON.stringify(body)],{type:'application/json'}));
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden) report();});
  window.addEventListener('pagehide',report,{once:true});
}
