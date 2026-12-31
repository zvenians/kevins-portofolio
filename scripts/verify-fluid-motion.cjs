const { showcase } = require("./showcase-catalogue.cjs");
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs");
const base = process.env.FOLIO_BASE_URL || "http://localhost:3210",
  out = process.env.EVIDENCE_DIR || "../fluid-evidence/checks";
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [1440, 390]) {
      const phone = width === 390,
        options = {
          viewport: { width, height: phone ? 844 : 900 },
          isMobile: phone,
          hasTouch: phone,
        };
      const p = await browser.newPage(options);
      p.setDefaultTimeout(15000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(base + "/id");
      await p.waitForSelector(".frames");
      const ids = await p
        .locator(".frames article")
        .evaluateAll((a) => a.map((e) => e.dataset.id));
      assert.deepEqual([...ids].sort(), [...showcase].sort());
      const list = p.locator(".frames article");
      assert.equal(await p.locator(".frames article:visible").count(), showcase.length);
      assert.equal(
        await p.locator(".frames [inert],.frames [hidden]").count(),
        0,
      );
      const bounds = await list.evaluateAll((rows) =>
        rows.map((row) => {
          const { top, bottom, left, right } = row.getBoundingClientRect();
          const a = row.querySelector(".shot");
          return {
            top,
            bottom,
            left,
            right,
            valid:
              a.pathname.endsWith("/" + row.dataset.id) &&
              a.href === row.querySelector("h3 a").href,
          };
        }),
      );
      for (const [i, r] of bounds.entries()) {
        assert.ok(r.valid && r.left >= 0 && r.right <= width + 1);
        const prior = bounds[i - (phone ? 1 : 2)];
        if (prior) assert.ok(prior.bottom <= r.top);
        if (!phone && i % 2) assert.ok(bounds[i - 1].right <= r.left);
      }
      assert.equal(
        await p
          .locator(".frames")
          .evaluate((e) => getComputedStyle(e).position),
        "static",
      );
      for (const i of [...ids.keys(), ...Array.from(ids.keys()).reverse()]) {
        const item = list.nth(i);
        await item.scrollIntoViewIfNeeded();
        await item.locator("img").evaluate((img) => img.decode());
        assert.ok(
          await item.evaluate(
            (el) =>
              el.getBoundingClientRect().top < innerHeight &&
              el.getBoundingClientRect().bottom > 0,
          ),
        );
        if ([0, 5, ids.length - 1].includes(i))
          await p.screenshot({ path: out + "/" + width + "-" + i + ".jpg" });
      }
      console.log(width, showcase.length, "in-flow projects passed in both directions");
      await p.goto(base + "/id/work/ypab-academic");
      await p.locator(".study .shot").click();
      await p.waitForSelector("dialog[open] img");
      for (let i = 1; i <= 20; i++) {
        await p.keyboard.press("ArrowRight");
        await p.waitForFunction(
          (i) =>
            document.querySelector("dialog img")?.src ===
            document.querySelectorAll(".photos img")[i % 5].src,
          i,
        );
      }
      await p.keyboard.press("Escape");
      await p.waitForSelector("dialog", { state: "hidden" });
      assert.deepEqual(errors, []);
      await p.close();
      for (const [key, opts] of Object.entries({
        quiet: { reducedMotion: "reduce" },
        fallback: { javaScriptEnabled: false },
        save: {},
      })) {
        const q = await browser.newPage({ ...options, ...opts });
        if (key === "save")
          await q.addInitScript(() =>
            Object.defineProperty(navigator, "connection", {
              value: { saveData: true },
            }),
          );
        await q.goto(base + "/id");
        assert.equal(await q.locator(".frames article:visible").count(), showcase.length);
        if (key !== "save")
          await q.screenshot({
            path: out + "/" + key + width + ".jpg",
            fullPage: true,
          });
        await q.close();
      }
      console.log(
        width,
        "20 gallery steps, ESC, reduced, no JS and Save-Data passed",
      );
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
