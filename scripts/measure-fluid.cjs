const { chromium } = require("playwright"),
  fs = require("fs"),
  z = require("zlib");
const base = process.env.FOLIO_BASE_URL || "http://localhost:3210",
  dir = process.env.EVIDENCE_DIR || "../fluid-evidence/before";
fs.mkdirSync(dir, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: "chrome" }),
    rows = [];
  try {
    for (const width of [1440, 390, 768]) {
      const phone = width < 1000,
        height = width === 390 ? 844 : phone ? 1024 : 900;
      for (let i = 0; i < (width === 768 ? 1 : 3); i++) {
        const ctx = await browser.newContext({
            viewport: { width, height },
            isMobile: phone,
            hasTouch: phone,
            ...(!i ? { recordVideo: { dir, size: { width, height } } } : {}),
          }),
          page = await ctx.newPage(),
          cdp = await ctx.newCDPSession(page);
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await cdp.send("Network.enable");
        await cdp.send("Emulation.setCPUThrottlingRate", {
          rate: phone ? 2 : 1,
        });
        await page.addInitScript(() => {
          window.metrics = { cls: 0, lcp: 0, long: [], event: 0 };
          for (const type of [
            "layout-shift",
            "largest-contentful-paint",
            "longtask",
            "event",
          ])
            new PerformanceObserver((l) => {
              for (const e of l.getEntries()) {
                if (type === "layout-shift" && !e.hadRecentInput)
                  metrics.cls += e.value;
                if (type === "largest-contentful-paint")
                  metrics.lcp = e.startTime;
                if (type === "longtask")
                  metrics.long.push([e.startTime, e.duration]);
                if (type === "event")
                  metrics.event = Math.max(e.duration, metrics.event);
              }
            }).observe({ type, buffered: true, durationThreshold: 16 });
        });
        for (const cold of [true, false]) {
          const trace = !i && cold;
          if (trace)
            await cdp.send("Tracing.start", {
              categories:
                "devtools.timeline,blink.user_timing,disabled-by-default-devtools.screenshot",
              transferMode: "ReturnAsStream",
            });
          await page.goto(base + "/id", { waitUntil: "load" });
          await page.waitForFunction(
            () => window.ScrollTrigger && ScrollTrigger.getAll().length > 0,
          );
          await page.evaluate(() =>
            Promise.all([
              document.fonts.ready,
              ...Array.from(document.querySelectorAll(".panel img"), (a) =>
                a.decode().catch(() => {}),
              ),
            ]),
          );
          if (trace)
            await page.screenshot({ path: dir + "/" + width + "-hero.jpg" });
          const bytes = await page.evaluate(() =>
            performance
              .getEntriesByType("resource")
              .concat(performance.getEntriesByType("navigation"))
              .reduce((s, e) => s + e.transferSize, 0),
          );
          if (trace)
            await page
              .locator(".rail button")
              .nth(1)
              .evaluate((el) => el.click())
              .catch(() => {});
          const data = await page.evaluate(async () => {
            const el = document.querySelector(".runway"),
              start =
                el.getBoundingClientRect().top +
                scrollY -
                document.querySelector("header").offsetHeight,
              end = el.getBoundingClientRect().bottom + scrollY - innerHeight;
            const now = performance.now(),
              frames = [];
            let last;
            for (const [a, b, count] of [
              [0, 0.12, 72],
              [0.12, 1, 65],
              [1, 0.36, 38],
              [0.36, 0.51, 12],
              [0.51, 0.42, 9],
              [0.42, 1.05, 32],
            ]) {
              for (let j = 0; j < count; j++) {
                const t = await new Promise(requestAnimationFrame);
                if (last) frames.push(t - last);
                last = t;
                scrollTo(
                  0,
                  start + (end - start) * (a + ((b - a) * j) / count),
                );
              }
            }
            frames.sort((a, b) => a - b);
            return {
              ...metrics,
              ms95: frames[Math.floor(frames.length * 0.95)],
              over33: frames.filter((x) => x > 33).length,
              max: frames.at(-1),
              longScroll: metrics.long.filter(([s]) => s >= now),
              travel: end - start,
            };
          });
          if (trace) {
            await page.evaluate(() => {
              const r = document.querySelector(".runway");
              scrollTo(0, r.offsetTop + (r.offsetHeight - innerHeight) * 0.053);
            });
            await page.screenshot({ path: dir + "/" + width + "-stage.jpg" });
            let done = new Promise((r) =>
              cdp.once("Tracing.tracingComplete", r),
            );
            await cdp.send("Tracing.end");
            const { stream } = await done;
            let all = "";
            for (;;) {
              const x = await cdp.send("IO.read", { handle: stream });
              all += x.data;
              if (x.eof) break;
            }
            await cdp.send("IO.close", { handle: stream });
            fs.writeFileSync(
              dir + "/" + width + ".trace.json.gz",
              z.gzipSync(all),
            );
          }
          rows.push({
            base,
            version: browser.version(),
            width,
            height,
            rate: phone ? 2 : 1,
            cold,
            i,
            bytes,
            ...data,
            errors,
          });
          fs.writeFileSync(
            dir + "/metrics.json",
            JSON.stringify(rows, null, 2),
          );
          console.log(width, i, cold, data.ms95, bytes);
        }
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
