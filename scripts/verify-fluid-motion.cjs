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
      p.setDefaultTimeout(5500);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(base + "/id");
      await p.waitForSelector(".frames[data-active]");
      const ids = await p
        .locator(".frames article")
        .evaluateAll((a) => a.map((e) => e.dataset.id));
      assert.equal(new Set(ids).size, 14);
      const samples = Array.from({ length: 53 }, (_, i) => i / 4);
      for (const [n, t] of [
        ...samples,
        ...samples.reverse(),
        12,
        2,
        10,
        0,
      ].entries()) {
        await p.evaluate((t) => {
          const st = ScrollTrigger.getAll().find((x) =>
            x.trigger?.matches(".runway"),
          );
          scrollTo(0, st.start + ((st.end - st.start) * t) / 13);
          ScrollTrigger.update();
        }, t);
        await p.waitForFunction(
          ({ ids, t }) => {
            const a = document.querySelector(".frames article:not([inert])");
            return (
              a &&
              Math.abs(ids.indexOf(a.dataset.id) - t) <= 0.505 &&
              a.querySelector("img").naturalWidth > 0
            );
          },
          { ids, t },
        );
        const state = await p.evaluate(() => {
          const frames = document.querySelector(".frames"),
            all = [...frames.querySelectorAll("article:not([hidden])")],
            a = frames.querySelector("article:not([inert])");
          return {
            count: all.length,
            aligned: all.every(e=>{
              const r=e.querySelector(".shot").getBoundingClientRect(), other=a.querySelector(".shot").getBoundingClientRect();
              return Math.abs(r.y-other.y)<1 && Math.abs(r.height-other.height)<1 && (innerWidth>700 || r.bottom<=a.querySelector("h3").getBoundingClientRect().top);
            }),
            opaque: all.every(
              (e) =>
                getComputedStyle(e).opacity === "1" &&
                getComputedStyle(e.querySelector("img")).opacity === "1",
            ),
            captions: all.filter((e) => !e.querySelector(".caption").hidden)
              .length,
            valid:
              a.dataset.id === frames.dataset.active &&
              a.querySelector(".shot").pathname.endsWith("/" + a.dataset.id) &&
              a.querySelector(".caption h3 a").pathname ===
                a.querySelector(".shot").pathname,
            overflow: document.documentElement.scrollWidth - innerWidth,
          };
        });
        assert.ok(
          state.count <= 2 && state.aligned &&
            state.opaque &&
            state.captions === 1 &&
            state.valid &&
            state.overflow <= 1,
          JSON.stringify({ t, width, state }),
        );
        if (n < 53 && t % 1)
          await p.screenshot({ path: out + "/" + width + "-" + n + ".jpg" });
      }
      console.log(width, "110 stage samples passed");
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
        assert.equal(await q.locator(".frames article:visible").count(), 14);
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
