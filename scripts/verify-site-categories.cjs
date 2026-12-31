const { showcase, recent } = require("./showcase-catalogue.cjs");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = process.env.FOLIO_BASE_URL || "http://localhost:3000";
const fs = require('fs');
const out = process.env.EVIDENCE_DIR || "artifacts/edition/categories";
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:"chrome",executablePath:process.env.CHROME_BIN});
  try {
    for(const [width,path] of [[390,"/id"],[1440,"/id"],[320,"/fr"],[768,"/es"],[1280,"/"]]){
      const p=await browser.newPage({viewport:{width,height:900},hasTouch:width<800,isMobile:width<800});
      p.setDefaultTimeout(9000);
      await p.goto(base+path);
      const filters=p.locator(".site-filters button");
      await filters.first().waitFor();
      assert.equal(await filters.count(),11);
      await p.locator("#selected").evaluate(e=>e.scrollIntoView({behavior:'instant'}));
      await p.waitForTimeout(900);
      await p.screenshot({path:out+"/"+width+".jpg"});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const cards=p.locator(".frames article:visible");
      assert.equal(await cards.count(), showcase.length);
      assert.equal(await cards.nth(4).getAttribute("data-id"), "baraflow");
      assert.equal(await cards.nth(4).getAttribute("data-genre"), "3");
      for (const item of recent){
        const card=p.locator('.frames [data-id="'+item.slug+'"]');
        assert.equal(await card.locator('h3').innerText().then(t=>t.toLowerCase()),item.name.toLowerCase());
      }
      for(const i of [1,2,3,4,5,6,7,8,9,10,0,5]){
        const button=filters.nth(i);
        await button.click();
        assert.equal(await button.getAttribute("aria-pressed"),"true");
        assert.equal(await cards.count(),Number(await button.locator("span").textContent()));
        if(i)assert.ok(await cards.evaluateAll((rows,g)=>rows.every(el=>el.dataset.genre===String(g)),i-1));
      }
      if(path==="/id"){
        const matches = () => cards.evaluateAll(rows => rows.map(row => row.dataset.id));
        const transport = await matches();
        await cards.first().locator("h3 a").click();
        await p.waitForSelector(".study");
        await p.goBack();
        await p.waitForSelector('[data-category="4"][aria-pressed=true]');
        assert.deepEqual(await matches(), transport);
      }
      console.log(width,path,"filters passed");
      await p.close();
    }
    const res=await browser.newPage();
    for(const item of recent){
      await res.goto(base+'/id/work/'+item.slug);
      await res.waitForSelector('.study');
      assert.ok(await res.locator('.study img').first().evaluate(async img=>{await img.decode();return img.naturalWidth>0}));
      const visit=await res.request.get(base+'/visit/'+item.slug,{maxRedirects:0});
      assert.equal(new URL(visit.headers().location).origin,item.liveUrl);
      console.log(item.slug,"detail, image, redirect passed");
    }
    await res.close();
  } finally {await browser.close()}
})();
