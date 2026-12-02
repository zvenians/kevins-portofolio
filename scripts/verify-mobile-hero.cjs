const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const base=process.env.FOLIO_BASE_URL||'http://localhost:3000';
const output=process.env.MOBILE_HERO_OUTPUT||'artifacts/mobile-hero';
(async()=>{
 await fs.mkdir(output,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN});
 const results=[];
 try {
  for(const width of [320,360,375,390,393,412,430,768]){
   const page=await browser.newPage({
    viewport:{width,height:width<400?760:850},isMobile:true,hasTouch:true,deviceScaleFactor:2
   });
   await page.addInitScript(()=>localStorage.setItem('atelier.visited','yes'));
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base,{waitUntil:'domcontentloaded'});
   await page.locator('.intro h1 span:last-child').waitFor();
   await page.evaluate(()=>document.fonts.ready);
   const measure=()=>page.evaluate(()=>{
    const element=document.querySelector('.intro h1 span:last-child');
    const heading=document.querySelector('.intro h1');
    const text=document.querySelector('.intro-copy');
    const range=document.createRange();range.selectNodeContents(element);
    const glyphs=range.getBoundingClientRect();
    const container=text.getBoundingClientRect();
    return {
     viewport:innerWidth,containerLeft:container.left,containerRight:container.right,
     nameLeft:glyphs.left,nameRight:glyphs.right,nameWidth:glyphs.width,
     headingFont:getComputedStyle(heading).fontSize,emFont:getComputedStyle(element).fontSize,
     documentOverflow:document.documentElement.scrollWidth>innerWidth+1
    };
   });
   const standard=await measure();
   assert.ok(standard.nameLeft>=standard.containerLeft-2 && standard.nameRight<=standard.containerRight+2,
    `surname clipped at ${width}: ${JSON.stringify(standard)}`);
   assert.equal(standard.documentOverflow,false,`document overflows at ${width}`);
   await page.evaluate(()=>{document.documentElement.style.fontSize='32px'});
   const enlarged=await measure();
   assert.ok(enlarged.nameLeft>=enlarged.containerLeft-2 && enlarged.nameRight<=enlarged.containerRight+2,
    `surname clipped at ${width} with large base font: ${JSON.stringify(enlarged)}`);
   if([320,390,430].includes(width))await page.screenshot({path:`${output}/android-${width}.png`});
   if(width===390){
    const stage=page.locator('.coverflow');
    const before=await stage.locator('output').innerText();
    await stage.evaluate(node=>{
     const make=(x,y)=>new Touch({identifier:3,target:node,clientX:x,clientY:y});
     const first=make(240,400),last=make(110,405);
     node.dispatchEvent(new TouchEvent('touchstart',{touches:[first],targetTouches:[first],changedTouches:[first],bubbles:true}));
     node.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[last],bubbles:true}));
    });
    await page.waitForFunction(value=>document.querySelector('.coverflow output').textContent!==value,before);
    assert.notEqual(await stage.locator('output').innerText(),before,'mobile horizontal swipe failed');
    await page.goto(base+'/contact',{waitUntil:'domcontentloaded'});
    await page.locator('#inquiry input[name=type]').focus();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    // Exercise all four steps on a mobile viewport and verify server-side
    // fallback without losing the filled brief or remounting the whole app.
    await page.locator('#inquiry input[name=type]').fill('Website');
    await page.locator('#inquiry input[name=existing]').fill('No');
    await page.locator('#inquiry textarea[name=scope]').fill('Interactive portfolio and dashboard');
    await page.locator('#inquiry input[name=audience]').fill('Clients');
    await page.locator('#inquiry button[type=submit]').click();
    await page.locator('#inquiry input[name=budget]').fill('Discuss');
    await page.locator('#inquiry input[name=time]').fill('2027-01-01');
    await page.locator('#inquiry button[type=submit]').click();
    await page.locator('#inquiry input[name=name]').fill('Android Visitor');
    await page.locator('#inquiry input[name=email]').fill('test@example.com');
    await page.locator('#inquiry button[type=submit]').click();
    assert.ok((await page.locator('#inquiry').innerText()).includes('Android Visitor'));
    await page.locator('#inquiry button[type=submit]').click();
    await page.waitForFunction(()=>document.querySelector('#inquiry-result')?.textContent?.trim(),null,{timeout:9000});
    const feedback=await page.locator('#inquiry-result').innerText();
    assert.ok(feedback.length>20,'missing inquiry success/fallback feedback');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   }
   assert.deepEqual(errors,[]);
   results.push({width,standard,enlarged,status:'pass'});
   await page.close();
  }
  await fs.writeFile(`${output}/results.json`,JSON.stringify(results,null,2));
  console.log(JSON.stringify(results));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
