const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const base=process.env.FOLIO_BASE_URL||'http://localhost:3000';
const output=process.env.VIDEO_OUTPUT||'artifacts/video-lock';
(async()=>{
  await fs.mkdir(output,{recursive:true});
  const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN});
  try{
    const context=await browser.newContext({viewport:{width:1280,height:800},recordVideo:{dir:output}});
    const page=await context.newPage();
    await page.goto(base);
    await page.waitForFunction(()=>window.lenis && window.ScrollTrigger.getAll().some(t=>t.pin));
    await page.waitForTimeout(850);
    await page.mouse.wheel(0,430);await page.waitForTimeout(500);
    await page.screenshot({path:output+'/hero-exit.jpg'});
    const stage=page.locator('.coverflow');
    const trigger=await page.evaluate(()=>{const t=ScrollTrigger.getAll().find(t=>t.pin===document.querySelector('.coverflow'));return {start:t.start,end:t.end};});
    await page.evaluate(top=>window.lenis.scrollTo(top,{immediate:true}),trigger.start);
    await page.mouse.wheel(0,(trigger.end-trigger.start)*.55);
    await page.waitForTimeout(1000);
    assert.ok(Number(await stage.locator('select').inputValue())>0);
    await stage.locator('[data-case-link]').click();
    await page.waitForURL('**/work/*');
    await page.locator('.study h1').waitFor();
    await page.waitForTimeout(450);
    await page.goBack();await page.locator('.coverflow').waitFor();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>!window.lenis);
    assert.equal(await page.evaluate(()=>ScrollTrigger.getAll().some(t=>t.pin)),false);
    await context.close();
    await fs.rename(await page.video().path(),output+'/scroll-and-navigation.webm');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
