// Verify the actual shared image trajectory without any native View Transition API.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.FOLIO_BASE_URL || "http://localhost:3000";
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    executablePath: process.env.CHROME_BIN,
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      Object.defineProperty(document, "startViewTransition", {
        value: undefined,
      });
      window.flights = [];
      new MutationObserver(() => {
        const el = document.querySelector("#bridge img");
        if (!el || el.dataset.measured) return;
        el.dataset.measured = "1";
        const frames = [];
        window.flights.push(frames);
        function sample() {
          if (!el.isConnected) return;
          const r = el.getBoundingClientRect();
          frames.push([r.x, r.y, r.width].map(Math.round).join(","));
          requestAnimationFrame(sample);
        }
        sample();
      }).observe(document, { childList: true, subtree: true });
    });
    async function flight(sel, label) {
      const el = p.locator(sel).first();
      await el.scrollIntoViewIfNeeded();
      await p.waitForTimeout(550);
      const slug = await el.evaluate((a) => a.pathname);
      const position = await p.evaluate(() => scrollY);
      const before = await p.evaluate(() => window.flights.length);
      await el.click();
      await p.waitForURL(base + slug);
      await p.waitForTimeout(900);
      const assertFlight = async (i) => {
        const frames = await p.evaluate(
          (index) => window.flights[index] || [],
          i,
        );
        assert.ok(
          new Set(frames).size >= 3,
          label + " shared image missing " + i,
        );
        console.log(label, i, "distinct positions", new Set(frames).size);
      };
      await assertFlight(before);
      await p.goBack();
      await p.waitForTimeout(950);
      await assertFlight(before + 1);
      const restored = await p.evaluate(() => scrollY);
      assert.ok(
        Math.abs(restored - position) < 10,
        label + " position " + position + " vs " + restored,
      );
    }
    await p.goto(base + "/");
    await p.waitForFunction(() => window.ScrollTrigger?.getAll().length > 5);
    await p.evaluate(() =>
      window.scrollTo(
        0,
        document.querySelector(".runway").getBoundingClientRect().top +
          scrollY -
          70,
      ),
    );
    await flight(".frames article:first-child .shot", "featured");
    await p.goto(base + "/work");
    await p.waitForFunction(() => window.ScrollTrigger?.getAll().length > 0);
    for (const [i, mode] of ["deck", "grid", "index"].entries()) {
      await p.locator("[data-view]").nth(i).click();
      await p.waitForTimeout(850);
      await flight(
        "." + mode + " article:not([inert]) .caption .links a",
        "mode " + mode,
      );
      await p.locator(".collection." + mode).waitFor();
    }
    const triggers = await p.evaluate(() => ScrollTrigger.getAll().length);
    assert.ok(triggers < 8, "stale triggers " + triggers);
    await p.locator(".index article .shot").first().click();
    await p.locator(".study").waitFor();
    await flight(".next .shot", "next");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
