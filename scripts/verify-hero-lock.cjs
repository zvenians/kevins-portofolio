const { chromium }=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN});
  try {
    for(const width of [390,1440]){
      const page=await browser.newPage({viewport:{width,height:900}});
      await page.goto(process.env.FOLIO_BASE_URL||'http://localhost:3000');
      const hero=page.locator('.intro');
      await hero.locator('img').evaluate(img=>img.decode());
      assert.equal((await hero.locator('h1').innerText()).replace(/\s/g,''),'KevinSimatupang');
      const frame=await hero.locator('figure').boundingBox();
      assert.ok(frame.width>200 && frame.x>=0 && frame.x+frame.width<=width+1);
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.waitForFunction(()=>!window.lenis);
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
