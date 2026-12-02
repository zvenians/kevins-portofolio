const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const routes=require('../vercel-site/generated/demo-routes.json');
const base=process.env.FOLIO_BASE_URL||'http://localhost:3000';
const downloads={
  attendance:['#att-export',/\.csv$/i],corporate:['#slide-export',/\.svg$/i],geometric:['#brand-export',/\.svg$/i],
  operations:['#vendor-export',/\.xlsx$/i],dataprep:['#prep-csv',/\.csv$/i],documents:['#document-pdf',/\.pdf$/i],
  reconcile:['#workbook-export',/\.xlsx$/i],validate:['#field-export',/\.(csv|xlsx)$/i],
  budget:['#budget-export',/\.(csv|xlsx)$/i],maintenance:['#maintenance-pdf',/\.pdf$/i],
  schedule:['#schedule-export',/\.xlsx$/i],cleanup:['#cleanup-export',/\.(csv|xlsx)$/i]
};
async function exercise(page,id){
  if(id==='classic') {
    await page.getByRole('button',{name:'Botanical Garden'}).click();
    await page.getByRole('button',{name:'Open the invitation'}).click();
  } else if(id==='web-manga') {
    const reader=page.locator('.manga-reader');
    await reader.locator('.manga-bookmark').click();
    assert.ok(await reader.isVisible());
  } else if(id==='web-commerce') {
    await page.getByRole('button',{name:'Add to cart'}).first().click();
    assert.match(await page.locator('#commerce-cart-jump').textContent(),/Cart\s+1/);
  } else if(id==='web-booking') {
    await page.locator('#booking-next').click();
    await page.locator('#booking-form input[name=contact]').waitFor({state:'visible'});
  } else if(id==='web-archive') {
    const folder=page.locator('[data-folder="September"]');
    await folder.click();
    assert.equal(await folder.getAttribute('aria-pressed'),'true');
  } else if(id==='researchtools') {
    await page.getByRole('tab',{name:/sample size/i}).click();
    assert.ok(await page.locator('main input:visible').count());
  } else if(id==='fieldcompanion') {
    await page.locator('#field-network').click();
    await page.locator('#field-sync').click();
    assert.match(await page.locator('#field-sync-note').textContent(),/paused/i);
  } else if(id==='commerceops') {
    await page.locator('main button').filter({hasText:'Stock ledger'}).click();
    assert.ok(await page.locator('main table:visible').count());
  } else if(id==='qualityroom') {
    await page.locator('#quality-run').click();
    assert.ok(await page.getByText(/checks/i).count()>1);
  } else if(id==='scopebuilder') {
    const submit=page.getByRole('button',{name:'Prepare project brief'});
    const form=submit.locator('xpath=ancestor::form');
    await submit.click();
    assert.equal(await form.evaluate(node=>node.checkValidity()),false);
  }
  if(downloads[id]){
    if(id==='attendance') await page.locator('#att-in').click();
    if(id==='corporate') {
      await page.getByRole('button',{name:'Next →',exact:true}).click();
      await page.locator('.slide-editor summary').click();
    }
    if(id==='dataprep') await page.locator('#prep-run').click();
    const [selector, extension]=downloads[id];
    const button=page.locator(selector);
    await button.waitFor({state:'visible'});
    const [artifact]=await Promise.all([page.waitForEvent('download',{timeout:10000}),button.click()]);
    assert.match(artifact.suggestedFilename(),extension);
    assert.equal(await artifact.failure(),null);
  }
}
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
      await exercise(page,entry.id);
      console.log(entry.id+' passed');
    }
    assert.deepEqual(errors,[]);
    console.log(routes.length+' registry entries verified');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
