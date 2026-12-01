const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const routes=require('../vercel-site/generated/demo-routes.json');
const base=process.env.FOLIO_BASE_URL||'http://localhost:3000';
(async()=>{
  const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
    for(const entry of routes){
      const url=entry.slug?'/work/'+entry.slug+'?launch=1':'/studio?lab='+entry.lab+'#lab';
      const response=await page.goto(base+url);
      assert.equal(response.status(),200,entry.name);
      if(entry.slug){
        await page.locator('.case-page button,.creative-case button,.demo-case-copy button').first().waitFor({state:'attached'});
        const launch=page.locator('.apprail');
        assert.equal(await launch.isVisible(),true,entry.name);
      }else{
        await page.waitForFunction(id=>document.querySelector('#lab')?.dataset.linkApplied==='true' && document.querySelector('[data-lab][aria-pressed=true]')?.dataset.lab===String(id),entry.lab);
        assert.ok(await page.locator('#lab input,#lab select,#lab button').count()>0,entry.name);
      }
      console.log(entry.id+' passed');
    }
    assert.deepEqual(errors,[]);
    console.log(routes.length+' registry entries verified');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
