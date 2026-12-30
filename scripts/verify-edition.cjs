const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const catalogue = require("../vercel-site/curated/edition/index.json");
const media = require("../vercel-site/curated/edition/media.json");
const {
  suppressed,
} = require("../vercel-site/curated/edition/publication.json");
const active = catalogue.filter((p) => !suppressed.includes(p.slug));
const base = process.env.FOLIO_BASE_URL || "http://localhost:3000";
const out = process.env.EVIDENCE_DIR || "artifacts/edition";
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    executablePath: process.env.CHROME_BIN,
  });
  const errors = [];
  await fs.mkdir(out, { recursive: true });
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    page.setDefaultTimeout(7000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 170));
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.status() + " " + r.url());
    });
    page.on("request", (r) => {
      if (/script.google|github\.com/.test(r.url())) errors.push(r.url());
    });
    const at = async (route) => {
      assert.equal((await page.goto(base + route)).status(), 200, route);
      await page.locator("html[data-profile]").waitFor();
      const text = await page.locator("body").innerText();
      assert.doesNotMatch(text, /github|download cv|@gmail\.com/i);
      if (/^\/(?:id|fr|es)?(?:\/?about)?$/.test(route)) {
        assert.match(text, /Kevin Simatupang/);
        assert.match(await page.title(), /Kevin Simatupang/);
      } else {
        assert.doesNotMatch(text, /Kevin Simatupang/i);
      }
    };
    const shot = async (name) => {
      await page.waitForFunction(()=>{
          const visible = [...document.images].filter(e=>{const r=e.getBoundingClientRect();return r.width && r.top<innerHeight && r.bottom>0 && r.left<innerWidth && r.right>0 && !e.closest('[hidden],[inert],details:not([open])')});
          return document.fonts.status==="loaded" && visible.every(e=>e.complete && e.naturalWidth) &&
            !document.getAnimations().some(a=>!a.effect?.target?.closest('details:not([open])') && a.effect?.getComputedTiming().endTime<1800 && a.playState==='running' && a.timeline===document.timeline);
        });
        await page.screenshot({ path: out + "/" + name + ".jpg", quality: 88 });
    };
    const size = async (width) =>
      page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    for (const width of process.env.FLOW_ONLY
      ? []
      : [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920]) {
      await size(width);
      for (const route of [
        "/",
        "/work",
        "/work/" + active[0].slug,
        "/services",
        "/about",
        "/lab",
        "/contact",
        "/capabilities",
        "/process",
        "/academic-support",
      ]) {
        await at(route);
        await page.evaluate(() => document.fonts.ready);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert.ok(
          overflow < 2,
          route + " overflow " + overflow + " at " + width,
        );
        if ([390, 1440].includes(width))
          await shot((route.slice(1).replaceAll("/", "-") || "home") + width);
      }
      console.log(width + " layout passed");
    }
    for (const lang of ["en", "id", "fr", "es"]) {
      await at(lang === "en" ? "/" : "/" + lang);
      assert.equal(await page.locator("html").getAttribute("lang"), lang);
      assert.equal(await page.locator(".services details").count(), 12);
      assert.equal(await page.locator(".process details").count(), 7);
      assert.equal(await page.locator(".capabilities details").count(), 9);
    }
    await size(1440);
    await at("/");
    await ctx.tracing.start({ screenshots: true, snapshots: true });
    await page.evaluate(() => (window.sameDocument = true));
    await page.locator(".type .cta").click();
    await page.locator(".deck").waitFor();
    assert.equal(await page.evaluate(() => window.sameDocument), true);
    assert.equal(
      await page.locator(".collection article").count(),
      active.length,
    );
    await page.keyboard.press("ArrowRight");
    await page.locator("output").filter({ hasText: "02 /" }).waitFor();
    await page.waitForTimeout(750);
    await page.mouse.move(860, 500);
    await page.mouse.down();
    await page.mouse.move(1050, 500, { steps: 12 });
    await page.mouse.up();
    await page.locator("output").filter({ hasText: "01 /" }).waitFor();
    await page.locator(".deck article:not([inert]) .shot").click();
    await page.locator(".study").waitFor();
    await page.locator(".study button").click();
    await page.keyboard.press("ArrowRight");
    await page.locator("[data-zoom]").click();
    await page.keyboard.press("Escape");
    await page.locator("dialog").waitFor({ state: "hidden" });
    await page.goBack();
    await page.locator(".deck").waitFor();
    for (const [i, mode] of [
      [1, "grid"],
      [2, "index"],
    ]) {
      await page.locator("[data-view]").nth(i).click();
      await page.locator(".collection." + mode).waitFor();
      await shot(mode);
    }
    await page.locator("[type=search]").fill("not-found-001");
    await page.locator("p[role=status]").waitFor();
    await page.reload();
    await page.locator(".collection.index").waitFor();
    await size(390);
    await page.locator(".menu").click();
    await page.keyboard.press("Escape");
    assert.equal(
      await page.locator(".menu").getAttribute("aria-expanded"),
      "false",
    );
    await page.locator("header select").selectOption("/id/work");
    await page.locator("html[lang=id]").waitFor();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.locator("[data-profile=lite]").waitFor();
    await ctx.tracing.stop({ path: out + "/motion.zip" });
    await at("/contact");
    await page.locator("form button").click();
    assert.equal((await page.locator("input:invalid").count()) > 0, true);
    await page.route("**/api/inquiry", (r) =>
      r.fulfill({ json: { ok: true } }),
    );
    await page.locator("form summary").click();
    for (const [name, value] of Object.entries({
      name: "Test",
      email: "test@example.org",
      time: "2028-03-05",
      budget: "TBD",
      scope: "Test",
      type: "Web",
      existing: "None",
      audience: "All",
    }))
      await page.locator("[name=" + name + "]").fill(value);
    await page.locator("form button").click();
    await page.locator("output").filter({ hasText: "Sent" }).waitFor();
    for (const p of active) {
      const result = await ctx.request.get(base + "/visit/" + p.slug, {
        maxRedirects: 0,
      });
      assert.equal(result.headers().location, p.liveUrl);
      const response = await ctx.request.get(base + "/work/" + p.slug);
      assert.equal(response.status(), 200);
      assert.ok((await response.text()).includes("/visit/" + p.slug));
      for (const g of media[p.slug]) {
        const v = g.variants.at(-1);
        const r = await ctx.request.get(base + "/project-shots/" + v.file);
        assert.equal(r.status(), 200, v.file);
        assert.equal((await r.body()).length, v.bytes);
        assert.doesNotMatch(r.headers()["cache-control"] || "", /immutable/);
      }
    }
    assert.equal(
      (
        await ctx.request.get(base + "/project-shots/naomi-rouli.webp")
      ).status(),
      404,
    );
    assert.equal(
      (await ctx.request.get(base + "/api/file?type=resume")).status(),
      410,
    );
    assert.deepEqual(errors, []);
    console.log(
      "Verified publication, primary routes, media, keyboard, drag, motion, language, inquiry and lightbox.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
