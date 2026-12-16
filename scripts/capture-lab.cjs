const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path");
const dir = process.env.LAB_DIR || "../fluid-evidence/lab";
fs.mkdirSync(dir, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const demo of require("../vercel-site/generated/fallback.json").projects.filter(
      (p) => p.publication === "curated" && p.visibility === "public",
    )) {
      const page = await browser.newPage({
        viewport: { width: 1280, height: 800 },
        reducedMotion: "reduce",
      });
      try {
        await page.goto(
          "http://localhost:3210/work/" + demo.slug + "?launch=1",
          { waitUntil: "domcontentloaded", timeout: 8000 },
        );
        await page.waitForFunction(
          () => document.body.innerText.length > 170,
          {},
          { timeout: 6000 },
        );
        await page.waitForFunction(
          () =>
            document.fonts.status === "loaded" &&
            [...document.images].every(
              (e) =>
                !e.offsetWidth ||
                e.getBoundingClientRect().top >= innerHeight ||
                e.complete,
            ),
          null,
          { timeout: 3500 },
        );
        await page.screenshot({
          path: path.join(dir, path.basename(demo.shot, ".webp") + ".png"),
          animations: "disabled",
          timeout: 5000,
        });
        console.log(demo.slug, "captured");
      } catch {
        console.log(demo.slug, "pending");
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})();
