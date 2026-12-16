const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs"),
  z = require("zlib");
const base = process.env.FOLIO_BASE_URL || "http://localhost:3210",
  dir = process.env.EVIDENCE_DIR || "../fluid-evidence/stress";
fs.mkdirSync(dir, { recursive: true });
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(8000);
    const cdp = await p.context().newCDPSession(p);
    await cdp.send("Tracing.start", {
      categories:
        "devtools.timeline,blink.user_timing,disabled-by-default-devtools.screenshot",
      transferMode: "ReturnAsStream",
    });
    await p.goto(base + "/id");
    await p.waitForFunction(
      () => window.Lenis && document.querySelector(".frames[data-active]"),
    );
    console.log(
      "motion and vendor transfer",
      await p.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .filter((r) => /vendor\/|studio\.js/.test(r.name))
          .map((r) => [r.name.split("/").pop(), r.transferSize]),
      ),
    );
    await p.goto(base + "/id/work");
    await p.waitForFunction(
      () => window.ScrollTrigger?.getAll().length && window.Lenis,
    );
    const sample = () =>
      p.evaluate(() => ({
        st: ScrollTrigger.getAll().length,
        tickers: gsap.ticker._listeners.length,
        nodes: document.getElementsByTagName("*").length,
      }));
    const initial = await sample();
    await p.evaluate(() => {
      for (let i = 0; i < 20; i++)
        document.querySelector('[data-move="1"]').click();
    });
    assert.match(await p.locator("output").first().innerText(), /05/);
    for (let i = 0; i < 10; i++) {
      await p
        .locator(".deck article:not([inert]) .shot")
        .evaluate((a) => a.click());
      await p.waitForSelector(".study");
      await p.goBack();
      await p.waitForSelector(".deck");
      await p.waitForFunction(
        () =>
          !document.querySelector("#bridge img") &&
          ScrollTrigger.getAll().length > 0,
      );
    }
    const last = await sample();
    console.log("10 returns", initial, last);
    assert.equal(last.st, initial.st);
    assert.ok(
      last.tickers <= initial.tickers + 1 && last.nodes <= initial.nodes + 5,
    );
    for (const mode of [1, 2, 0]) {
      await p.locator("[data-view]").nth(mode).click();
      await p.waitForSelector(".collection." + ["deck", "grid", "index"][mode]);
      if (mode) await p.locator(".collection article").first().hover();
    }
    await p.evaluate(() => {
      const fn = gsap.ticker._listeners.find((f) => f.name === "sample");
      if (!fn) throw Error("no adaptive sample");
      for (let i = 0; i < 12; i++) fn(i, 60);
      document.querySelector('[data-move="1"]').click();
    });
    assert.equal(
      await p.locator("html").getAttribute("data-profile"),
      "balanced",
    );
    await p.setViewportSize({ width: 844, height: 390 });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(base + "/id/work/ypab-academic");
    await p.locator(".study .shot").click();
    await p.waitForSelector("dialog[open] img");
    const old = await p.locator("dialog img").getAttribute("src");
    await p.route("**/project-shots/**", (route) => route.abort());
    await p.evaluate(() => {
      document.querySelectorAll(".photos img")[1].srcset =
        "/project-shots/unavailable.webp 390w";
    });
    const failed = p.waitForEvent("requestfailed", (r) =>
      r.url().includes("unavailable"),
    );
    await p.keyboard.press("ArrowRight");
    await failed;
    assert.equal(await p.locator("dialog img").getAttribute("src"), old);
    await p.keyboard.press("Escape");
    await p.waitForSelector("dialog", { state: "hidden" });
    await p.unroute("**/project-shots/**");
    await p.goto(base + "/id/work");
    await p.waitForSelector(".deck");
    let release;
    const hold = new Promise((r) => (release = r));
    await p.route("**/id/work/*", async (route) => {
      await hold;
      await route.continue().catch(() => {});
    });
    await p
      .locator(".deck article:not([inert]) .shot")
      .evaluate((a) => a.click());
    await p.waitForSelector("html[data-routing]");
    assert.equal(await p.locator("#bridge img").count(), 0);
    await p
      .locator('header a[href="/id/lab"]')
      .first()
      .evaluate((a) => a.click());
    release();
    await p.waitForSelector(".playlist");
    assert.ok(p.url().endsWith("/lab"));
    assert.deepEqual(errors, []);
    const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
    await cdp.send("Tracing.end");
    const { stream } = await done;
    let data = "";
    for (;;) {
      const x = await cdp.send("IO.read", { handle: stream });
      data += x.data;
      if (x.eof) break;
    }
    fs.writeFileSync(dir + "/lifecycle.json.gz", z.gzipSync(data));
    console.log("stress passed");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
