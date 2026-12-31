const { showcase } = require("./showcase-catalogue.cjs");
const { chromium } = require("playwright"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const dir = process.env.EVIDENCE_DIR || "../folder-qa/gesture";
    fs.mkdirSync(dir, { recursive: true });
    const ctx = await b.newContext({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 2,
        recordVideo: { dir, size: { width: 390, height: 844 } },
      }),
      p = await ctx.newPage(),
      c = await ctx.newCDPSession(p);
    p.on("pageerror", (e) => console.log(e.message));
    await c.send("Emulation.setCPUThrottlingRate", { rate: 2 });
    await p.goto(
      (process.env.FOLIO_BASE_URL || "http://localhost:3288") + "/id",
    );
    await p.waitForSelector(".frames");
    await p.waitForFunction(
      () => document.fonts.status === "loaded" && performance.now() > 2100,
    );
    const shot = (name) =>
      p.screenshot({ path: dir + "/" + name + ".jpg", scale: "css" });
    await shot("hero");
    async function swipe(x, y, dx, dy, n) {
      for (let i = 0; i <= n; i++) {
        await c.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart",
          touchPoints: [{ x: x + (dx * i) / n, y: y + (dy * i) / n }],
        });
        await p.evaluate(() => new Promise(requestAnimationFrame));
      }
      await c.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    }
    const assert = require("node:assert/strict");
    let r = await p.locator(".hero .rack").boundingBox();
    await swipe(280, r.y + r.height * 0.52, -178, 3, 12);
    await p.waitForFunction(
      () =>
        document.querySelector('.panel[data-depth="0"]').dataset.id ===
          "galilea-web-portal" &&
        !document
          .querySelector(".rack")
          .getAnimations({ subtree: true })
          .some((a) => a.playState === "running"),
    );
    await shot("second");
    await swipe(100, r.y + r.height * 0.52, 175, 2, 4);
    await p.waitForSelector('.panel[data-depth="0"][data-id="project-konser"]');
    await p.evaluate(() => {
      const grid = document.querySelector(".frames");
      grid.scrollIntoView();
      window.samples = [];
      const items = [...grid.children];
      const origin = grid.getBoundingClientRect().top + scrollY;
      window.finish = origin + grid.offsetHeight - innerHeight;
      let last;
      function tick(t) {
        if (last) samples.push([t - last, scrollY - origin]);
        last = t;
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    for (let i = 0; i < 28; i++) {
      await swipe(195, 695, 0, -390, i % 3 === 0 ? 26 : 7);
      if (await p.evaluate(() => scrollY >= finish)) break;
    }
    assert.ok(await p.evaluate(() => scrollY >= finish));
    for (let i = 0; i < 4; i++) await swipe(195, 155, 0, 420, i % 2 ? 24 : 6);
    const data = await p.evaluate(() => samples);
    fs.writeFileSync(dir + "/touch.json", JSON.stringify(data));
    const t = data.map((x) => x[0]).sort((a, b) => a - b);
    console.log(
      "samples, p95, max, above 33ms",
      t.length,
      t[Math.floor(t.length * 0.95)],
      t.at(-1),
      t.filter((v) => v > 33).length,
    );
    assert.equal(await p.locator(".frames article:visible").count(), showcase.length);
    await ctx.close();
    assert.ok(t[Math.floor(t.length * 0.95)] <= 33);
  } finally {
    await b.close();
  }
})();
