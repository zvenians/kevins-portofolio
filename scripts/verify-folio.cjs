const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const base=process.env.FOLIO_BASE_URL||'http://localhost:3000';
const output=process.env.FOLIO_OUTPUT||'artifacts/folio-fidelity';
const viewports=[[320,568],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
(async()=>{
  const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN});
  await fs.mkdir(output,{recursive:true});
  try {
    for(const [width,height] of viewports){
      const page=await browser.newPage({viewport:{width,height}});
      await page.goto(base);
      const stage=page.locator('.coverflow'), picker=stage.locator('select');
      await picker.waitFor();
      const total=await picker.locator('option').count();
      assert.ok(total>1);
      await page.waitForTimeout(900);
      if([390,1440].includes(width)) {
        await page.screenshot({path:output+'/hero-'+width+'.jpg'});
        await page.screenshot({path:output+'/home-'+width+'.jpg',fullPage:true});
      }
      for(const idx of [0,Math.floor(total/2),total-1]){
        await picker.selectOption(String(idx));
        await stage.scrollIntoViewIfNeeded();
        await page.waitForFunction(index=>Math.abs(document.querySelector('.coverflow progress').value-index)<.04,idx);
        await page.waitForFunction(()=>{const card=document.querySelector('.cover:not([inert])'),stage=document.querySelector('.coverflow');if(!card||!stage)return false;const a=card.getBoundingClientRect(),b=stage.getBoundingClientRect();return Math.abs(a.x+a.width/2-b.x-b.width/2)<4;},{},{timeout:2500});
        const card=stage.locator('.cover:not([inert])');
        assert.equal(await card.count(),1);
        await card.locator('img').evaluate(image=>image.decode());
        const box=await card.boundingBox(),frame=await stage.boundingBox();
        assert.ok(Math.abs(box.x+box.width/2-frame.x-frame.width/2)<4, 'off-center at '+width);
        assert.ok(box.x>=-1 && box.x+box.width<=width+1);
        assert.equal(await card.getAttribute('data-title'),await stage.locator('strong').textContent());
        if(width===1440) await stage.screenshot({path:output+'/cover-'+idx+'.jpg'});
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
      await stage.locator('[data-step="-1"]').click();
      await page.waitForFunction(index=>{
        const value=document.querySelector('.coverflow progress').value;
        return Math.abs(value-index)<.04;
      },total-2);
      assert.equal(await picker.inputValue(),String(total-2));
      await stage.locator('[data-step="1"]').click();
      await page.waitForFunction(index=>{
        const value=document.querySelector('.coverflow progress').value;
        return Math.abs(value-index)<.04;
      },total-1);
      assert.equal(await picker.inputValue(),String(total-1));
      console.log(width+'×'+height+' centered images and manual controls passed');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
