const { showcase } = require("./showcase-catalogue.cjs");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = process.env.FOLIO_BASE_URL || "http://localhost:3000";
const out = process.env.EVIDENCE_DIR || "artifacts/edition";

(async () => {
  const browser = await chromium.launch({channel:"chrome", executablePath: process.env.CHROME_BIN});
  try {
    for (const width of [390,1440]) {
      const phone = width === 390;
      const ctx = await browser.newContext({
        viewport:{width,height:phone ? 844 : 900}, isMobile:phone, hasTouch:phone,
        recordVideo:{dir:out,size:phone ? {width,height:844} : {width:1152,height:720}}
      });
      const p = await ctx.newPage();
      const errors = [];
      p.on("pageerror", e=>errors.push(e.message));
      p.setDefaultTimeout(8000);
      const shot = async key=>{
        await p.waitForFunction(()=>{
          const visible = [...document.images].filter(e=>{const r=e.getBoundingClientRect();return r.width && r.top<innerHeight && r.bottom>0 && r.left<innerWidth && r.right>0 && !e.closest('[hidden],[inert],details:not([open])')});
          return document.fonts.status==="loaded" && visible.every(e=>e.complete && e.naturalWidth) &&
            !document.getAnimations().some(a=>!a.effect?.target?.closest('details:not([open])') && a.effect?.getComputedTiming().endTime<1800 && a.playState==='running' && a.timeline===document.timeline);
        });
        await p.screenshot({path:out+"/"+key+width+".jpg"});
      };
      await p.goto(base+"/id");
      await p.waitForSelector(".panel[data-depth]");
      await p.waitForTimeout(900);
      await shot("stack");
      const ids = await p.locator(".frames article").evaluateAll(a=>a.map(el=>el.dataset.id));
      assert.deepEqual([...ids].sort(), [...showcase].sort());
      assert.deepEqual(ids.slice(0,3),["project-konser","galilea-web-portal","pokdakan-raharja-mandiri"]);
      for (const depth of [2,1]) {
        const rear = p.locator('.panel[data-depth="'+depth+'"]');
        const id = await rear.getAttribute("data-id");
        const point = await rear.evaluate(el=>{
          const b=el.getBoundingClientRect();
          for(let y=Math.max(b.top,0)+6;y<b.bottom;y+=5)
            for(let x=b.left+7;x<Math.min(innerWidth,b.right);x+=5)
              if([[0,0],[6,6],[-6,-6],[6,-6],[-6,6]].every(([dx,dy])=>
                document.elementFromPoint(x+dx,y+dy)?.closest(".panel")===el)) return {x,y};
        });
        assert.ok(point,"Covered depth "+depth);
        if(phone) await p.touchscreen.tap(point.x,point.y);
        else await p.mouse.click(point.x,point.y);
        await shot("promote"+depth);
        assert.equal(await p.locator('.panel[data-depth="0"]').getAttribute("data-id"),id);
        await p.locator('[data-film="0"]').click();
        await p.waitForTimeout(800);
      }
      await p.locator('.panel[data-depth="0"] img').click();
      await p.waitForURL("**/work/project-konser");
      await p.goBack();
      await p.locator(".hero").waitFor();
      async function navigate(target) {
        if(phone) await p.locator(".menu").click();
        await p.locator((phone?".directory":"header")+' nav a[href="/id/'+target+'"]').click();
        await p.waitForURL("**/id/"+target);
        await p.waitForTimeout(650);
      }
      await navigate("lab");
      await shot("screening");
      const rows = p.locator(".playlist a:has(img)");
      assert.ok(await rows.count()>=10);
      if (!phone) {
        await rows.nth(1).hover();
        await shot("preview");
        assert.equal(await p.locator(".monitor a").getAttribute("href").then(h=>new URL(h,base).pathname),await rows.nth(1).evaluate(a=>a.pathname));
      }
      await navigate("academic-support");
      await shot("support");
      await p.locator('.need-grid label').first().click();
      await p.locator('.academic-primary').click();
      await p.fill('[name=topic]',"Regresi survei");
      await p.selectOption('[name=stage]',{index:1});
      await p.fill('[name=date]',"2099-01-01");
      await p.locator('.academic-primary').click();
      await shot("review");
      const draft = new URL(await p.locator('.academic-review a').getAttribute("href"));
      assert.equal(draft.hostname,"wa.me");
      assert.match(draft.searchParams.get("text"),/Regresi survei/);
      await p.locator("[data-back]").click();
      assert.equal(await p.inputValue('[name=topic]'),"Regresi survei");
      assert.deepEqual(errors,[]);
      await ctx.close();
      await p.video().saveAs(out+"/journey"+width+".webm");
      console.log(width,"passed");
    }
  } finally { await browser.close(); }
})();
