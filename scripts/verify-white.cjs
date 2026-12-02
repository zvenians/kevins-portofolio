const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const assert=require('node:assert/strict');
const base=process.env.FOLIO_BASE_URL || 'http://localhost:3001';
const authHeaders=process.env.VERCEL_OIDC_TOKEN?{'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN}:{};
const output=process.env.WHITE_OUTPUT||'artifacts/white-release';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN});
 const report={pages:[],errors:[],performance:null};
 await fs.mkdir(output,{recursive:true});
 try {
  for(const [width,height] of [[320,568],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]]) {
   const context=await browser.newContext({viewport:{width,height},reducedMotion:'no-preference',extraHTTPHeaders:authHeaders});
   await context.addInitScript(()=>localStorage.setItem('atelier.visited','yes'));
   const page=await context.newPage();
   page.on('pageerror',e=>report.errors.push(`${page.url()}: ${String(e)}`));
   for(const route of ['/','/work','/demos','/capabilities','/about','/services','/contact','/resume','/academic-support','/work/atlas-logistics-command-center']) {
    const response=await page.goto(base+route,{waitUntil:'domcontentloaded'});
    assert.equal(response.status(),200);
    await page.locator('#foot .wordmark').waitFor();
    const geometry=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,background:getComputedStyle(document.documentElement).backgroundColor}));
    assert.equal(geometry.overflow,false,`${route} ${width} overflow`);
    assert.equal(geometry.background,'rgb(255, 255, 255)');
    if(route==='/demos') assert.equal(await page.locator('.data-lab-card').count(),6);
    if(route==='/'){
      assert.equal(await page.locator('.intro-copy h1').count(),1);
      assert.equal(await page.locator('#studio, #data-lab, .cover:not([data-status="Real Project"])').count(),0);
      const showcaseLinks=await page.locator('.cover').evaluateAll(cards=>cards.map(card=>card.getAttribute('href')));
      assert.ok(showcaseLinks.length>1);
      const heroLinks=await page.locator('.hero-plane a').evaluateAll(links=>links.map(link=>link.getAttribute('href')));
      assert.deepEqual(heroLinks,showcaseLinks.slice(0,3));
      await page.locator('[data-domain="1"]').click();
      assert.equal(await page.locator('[data-domain="1"]').getAttribute('aria-selected'),'true');
      await page.locator('.toolkit-grid button').first().click();
      assert.ok(await page.locator('.toolkit-evidence h4').textContent());
      assert.equal(await page.locator('.skill-track').count(),0);
      if(width===390){
       await page.locator('[data-menu]').click();
       assert.equal(await page.locator('#panel nav a').first().isVisible(),true);
       await page.keyboard.press('Escape');
       assert.equal(await page.locator('#panel').isVisible(),false);
      }
      if(width===1440){
       await page.locator('#bar nav a[href="/work"]').click();
       await page.waitForURL('**/work');
       await page.locator('#bar nav a[aria-current="page"]').waitFor();
       await page.goto(base);
      }
      assert.equal(await page.locator('[data-folio-motion]').count(),0);
    }
    if(route==='/academic-support'){
      await page.locator('input[name=service][value=thesis]').check();
      await page.locator('[data-form] button[type=submit]').click();
      await page.locator('input[name=topic]').fill('Survey regression');
      await page.locator('select[name=stage]').selectOption({index:1});
      await page.locator('input[name=date]').fill(new Date(Date.now()+86400000).toISOString().slice(0,10));
      await page.locator('[data-form] button[type=submit]').click();
      assert.equal(await page.locator('.academic-review').isVisible(),true);
      assert.equal(await page.locator('.academic-review a[href^="mailto:"]').count(),1);
    }
    if(route==='/demos'){
      assert.equal(await page.locator('.lab-directory nav a img').count(),6);
      await page.locator('#search').fill('KOMA');
      assert.equal(await page.locator('#results .demo-entry').count(),1);
      assert.equal(await page.locator('#results .demo-entry a.more').getAttribute('href'),'/work/koma-manga-reader?launch=1');
      await page.locator('#search').clear();
    }
    if(width===390 || width===1440) await page.screenshot({path:`${output}/${width}-${route.slice(1).replaceAll('/','-')||'home'}.png`,fullPage:true});
    report.pages.push({route,width,...geometry});
   }
   if(width===1440) {
    await page.goto(base,{waitUntil:'domcontentloaded'});
    await page.waitForTimeout(1000);
    assert.ok(await page.evaluate(()=>window.lenis && document.documentElement.classList.contains('lenis')));
    await page.evaluate(()=>{
      const samples={frames:[],longTasks:[],longAnimationFrames:[],layoutShifts:[],activeAnimations:0};
      const observers=Object.entries({longtask:'longTasks','long-animation-frame':'longAnimationFrames','layout-shift':'layoutShifts'})
        .filter(([kind])=>PerformanceObserver.supportedEntryTypes.includes(kind)).map(([kind,key])=>{
          const capture=entries=>samples[key].push(...entries.filter(e=>!e.hadRecentInput).map(e=>kind==='layout-shift'?e.value:e.duration));
          const observer=new PerformanceObserver(list=>capture(list.getEntries()));
          observer.observe({type:kind});
          return ()=>{capture(observer.takeRecords());observer.disconnect();};
        });
      let frameId, previous;
      const frame=time=>{
        if(previous!==undefined) samples.frames.push(time-previous);
        previous=time;
        frameId=requestAnimationFrame(frame);
      };
      frameId=requestAnimationFrame(frame);
      window.finishScrollBenchmark=()=>{
        cancelAnimationFrame(frameId);
        observers.forEach(stop=>stop());
        samples.activeAnimations=document.getAnimations().filter(a=>a.playState==='running').length;
        samples.heapBytes=performance.memory?.usedJSHeapSize ?? null;
        return samples;
      };
    });
    await page.mouse.move(1240,500);
    await page.mouse.wheel(0,560);
    await page.waitForFunction(()=>scrollY>0 && scrollY<555);
    await page.waitForFunction(()=>scrollY>=555);
    const toolkitTop=await page.locator('#skills').evaluate(el=>el.getBoundingClientRect().top+scrollY);
    const steps=Math.ceil(toolkitTop/560);
    for(let i=0;i<steps;i++){await page.mouse.wheel(0,560);await page.waitForTimeout(240);}
    await page.waitForFunction(y=>scrollY>=y-100,toolkitTop);
    for(let i=0;i<=steps;i++){await page.mouse.wheel(0,-560);await page.waitForTimeout(220);}
    await page.waitForFunction(()=>scrollY<10);
    await page.waitForTimeout(800);
    const {frames,...signals}=await page.evaluate(()=>window.finishScrollBenchmark());
    frames.sort((a,b)=>a-b);
    assert.ok(frames.length>60,'Expected active wheel frames');
    report.performance={environment:process.platform,frames:frames.length,p50FrameMs:frames[Math.floor(frames.length*.5)],p95FrameMs:frames[Math.floor(frames.length*.95)],droppedFramesAt60Hz:frames.reduce((sum,ms)=>sum+Math.max(0,Math.round(ms/(1000/60))-1),0),framesOver32ms:frames.filter(x=>x>32).length,framesOver50ms:frames.filter(x=>x>50).length,...signals};

   }
   await context.close();
  }
  assert.deepEqual(report.errors,[]);
  // The Linux CI runner is software-rendered. Guard severe regressions here;
  // 60 FPS and Core Web Vitals still require physical-device measurements.
  assert.ok(report.performance?.p95FrameMs<50,`render p95 regression: ${report.performance?.p95FrameMs}ms`);
  const response=await fetch(base,{headers:authHeaders});const html=await response.text();
  assert.ok(html.includes('<title>Kevin Simatupang — Creative Programmer</title>'));
  assert.equal((html.match(/property="og:image"/g)||[]).length,1);
  assert.equal((html.match(/name="twitter:image"/g)||[]).length,1);
  const og=await fetch(base+'/og?v=white-20261112',{headers:authHeaders});assert.equal(og.status,200);
  const png=Buffer.from(await og.arrayBuffer());assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);
  await fs.writeFile(`${output}/og.png`,png);
  await fs.writeFile(`${output}/home.html`,html);
  await fs.writeFile(`${output}/results.json`,JSON.stringify(report,null,2));
  console.log(JSON.stringify(report));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
