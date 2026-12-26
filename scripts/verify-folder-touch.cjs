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
    await p.waitForSelector(".frames[data-active]");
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
    await p.evaluate(() => {
      let st = ScrollTrigger.getAll().find((x) =>
        x.trigger?.matches(".runway"),
      );
      scrollTo(0, st.start);
      window.samples = [];
      let last;
      function tick(t) {
        if (last) {
          const f = document.querySelector(".frames"),
            a = f.querySelector("article:not([inert])");
          samples.push([
            t - last,
            st.progress * 13,
            [...f.children].indexOf(a),
            f.querySelectorAll("article:not([hidden])").length,
          ]);
        }
        last = t;
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    for (let i = 0; i < 14; i++) {
      await swipe(195, 695, 0, -370, 16);
      if (await p.evaluate(() => samples.at(-1)?.[1] === 13)) break;
    }
    for (let i = 0; i < 3; i++) await swipe(195, 180, 0, 480, 11);
    const data = await p.evaluate(() => samples);
    fs.writeFileSync(dir + "/touch.json", JSON.stringify(data));
    const t = data.map((x) => x[0]).sort((a, b) => a - b);
    console.log(
      t.length,
      t[Math.floor(t.length * 0.95)],
      Math.max(...t),
      data.filter((x) => Math.abs(x[1] - x[2]) > 0.6).length,
      [...new Set(data.map((x) => x[2]))],
    );
    await ctx.close();
    assert.equal(new Set(data.map((x) => x[2])).size, 14);
    assert.ok(data.every((x) => x[3] <= 2));
    assert.ok(t[Math.floor(t.length * 0.95)] <= 33);
    assert.ok(
      data.filter((x) => Math.abs(x[1] - x[2]) > 0.6).length / data.length <
        0.05,
    );
  } finally {
    await b.close();
  }
})();
