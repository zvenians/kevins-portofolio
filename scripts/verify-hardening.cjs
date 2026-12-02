const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium } = require('playwright');

const base = process.env.FOLIO_BASE_URL || 'http://127.0.0.1:3000';
const output = process.env.HARDENING_OUTPUT || 'artifacts/hardening-motion';

async function check(browser,width,height) {
  const motion = width>=900;
  const context=await browser.newContext({viewport:{width,height},hasTouch:!motion,
    recordVideo:{dir:output,size:{width,height}}});
  const page=await context.newPage();
  const issues=[];
  page.on('pageerror',error=>issues.push(error.message));
  page.on('console',event=>{
    if(event.type()==='error' && /content security policy/i.test(event.text())) issues.push(event.text());
  });
  await page.addInitScript(()=>localStorage.setItem('atelier.visited','yes'));
  try {
    await page.goto(base);
    await page.locator('.hero-plane img').first().evaluate(image=>image.decode());
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.hero-statement')).opacity==='1');
    await page.screenshot({path:output+'/hero-'+width+'.png'});
    if (motion) {
      await page.waitForFunction(()=>window.lenis);
      await page.mouse.move(Math.round(width*.72),Math.round(height*.62));
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('.hero-space')).transform.startsWith('matrix3d'));
      for(const offset of [400,700,740,860,-580]) {
        await page.mouse.wheel(0,offset);
        await page.waitForTimeout(280);
      }
    }
    const stage=page.locator('.coverflow');
    const picker=stage.locator('select');
    await picker.selectOption('0');
    await page.waitForFunction(()=>document.querySelector('.coverflow progress').value<.04);
    // Dispatch two ordinary clicks before either animation can settle.
    await stage.locator('[data-step="1"]').evaluate(button=>{button.click();button.click();});
    await page.waitForFunction(()=>Math.abs(document.querySelector('.coverflow progress').value-2)<.04);
    assert.equal(await picker.inputValue(),'2');
    await page.locator('.toolkit-search input').fill('tailwind');
    await page.locator('.toolkit-search-results button[data-tech="Tailwind CSS"]').click();
    assert.match(await page.locator('.toolkit-evidence h4').textContent(),/Tailwind CSS/i);
    await page.locator('.toolkit-search input').fill('no-match-zzzz');
    assert.match(await page.locator('.toolkit-search-results').textContent(),/No technologies/i);
    await page.locator('[data-domain="1"]').click();
    assert.equal(await page.locator('#toolkit-panel').getAttribute('aria-labelledby'),'toolkit-tab-1');
    await page.locator('[data-domain="1"]').press('ArrowRight');
    assert.equal(await page.locator('[data-domain="2"]').getAttribute('aria-selected'),'true');
    await page.locator('.hero-plane a').first().click();
    await page.waitForURL('**/work/**');
    await page.locator('article.study h1').waitFor();
    await page.goBack();
    await page.locator('.spatial-hero').waitFor();
    await page.waitForFunction(()=>!document.body.querySelector('div[style*="9999"]'));
    assert.deepEqual(issues,[]);
  } finally {await context.close();}
  await page.video().saveAs(output+'/'+width+'.webm');
}

(async()=>{
  await fs.mkdir(output,{recursive:true});
  const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN});
  try {
    await check(browser,1440,900);
    await check(browser,390,844);
    const reduced=await browser.newPage({reducedMotion:'reduce'});
    await reduced.goto(base);
    assert.equal(await reduced.evaluate(()=>Boolean(window.lenis)),false);
    await reduced.locator('.coverflow').press('ArrowRight');
    assert.equal(await reduced.locator('.cover-controls select').inputValue(),'1');
    console.log('Rapid coverflow, toolkit, project navigation and reduced motion passed.');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
