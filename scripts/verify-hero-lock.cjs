const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const base = process.env.FOLIO_BASE_URL || "http://localhost:3000";
const out = process.env.EVIDENCE_DIR || "artifacts/edition";
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    executablePath: process.env.CHROME_BIN,
  });
  await fs.mkdir(out, { recursive: true });
  try {
    for (const width of [1440, 390]) {
      const phone = width === 390;
      const ctx = await b.newContext({
        viewport: { width, height: phone ? 844 : 900 },
        isMobile: phone,
        hasTouch: phone,
        recordVideo: {
          dir: out,
          size: { width: phone ? 390 : 1152, height: phone ? 844 : 720 },
        },
      });
      const p = await ctx.newPage(),
        errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text().slice(0, 150));
      });
      p.setDefaultTimeout(15000);
      await p.addInitScript(() => {
        window.events = [];
        new MutationObserver((records) => {
          for (const r of records)
            for (const el of r.addedNodes)
              if (el.tagName === "IMG" && el.parentNode?.id === "bridge") {
                const samples = [];
                window.events.push(samples);
                const sample = () => {
                  if (!el.isConnected) return;
                  const box = el.getBoundingClientRect();
                  samples.push(Math.round(box.width));
                  requestAnimationFrame(sample);
                };
                sample();
              }
        }).observe(document, { subtree: true, childList: true });
      });
      const pause = (ms = 800) => p.waitForTimeout(ms);
      const click = async (sel) => {
        const el = p.locator(sel).first();
        await el.click();
        await pause(880);
      };
      const shot = (name) =>
        p.screenshot({
          path: out + "/" + width + "-" + name + ".jpg",
          quality: 88,
        });
      const scroll = async (y, ms = 1500) =>
        p.evaluate(
          ([target, ms]) =>
            new Promise((resolve) => {
              const from = scrollY,
                start = performance.now();
              function step(now) {
                const t = Math.min(1, (now - start) / ms);
                scrollTo(0, from + (target - from) * t);
                if (t < 1) requestAnimationFrame(step);
                else resolve();
              }
              requestAnimationFrame(step);
            }),
          [y, ms],
        );
      const drag = async (sel) => {
        const r = await p.locator(sel).first().boundingBox();
        if (phone) {
          const session = await ctx.newCDPSession(p);
          for (let i = 0; i <= 12; i++) {
            await session.send("Input.dispatchTouchEvent", {
              type: i ? "touchMove" : "touchStart",
              touchPoints: [
                { x: r.x + r.width * 0.75 - i * 12, y: r.y + r.height * 0.55 },
              ],
            });
            await pause(18);
          }
          await session.send("Input.dispatchTouchEvent", {
            type: "touchEnd",
            touchPoints: [],
          });
          await session.detach();
        } else {
          await p.mouse.move(r.x + r.width * 0.75, r.y + r.height * 0.4);
          await p.mouse.down();
          await p.mouse.move(r.x + 45, r.y + r.height * 0.4, { steps: 16 });
          await p.mouse.up();
        }
        await pause();
      };
      try {
        await p.goto(base + "/");
        await p.waitForFunction(
          () => window.ScrollTrigger?.getAll().length > 5,
        );
        await pause(1300);
        assert.equal(await p.locator(".hero .panel").count(), 4);
        assert.ok(
          await p
            .locator(".hero h1")
            .innerText()
            .then((t) => t.includes("Beyond")),
        );
        await p.evaluate(() => {
          window.shell = document.querySelector("header");
        });
        await shot("hero");
        if (phone) {
          await click(".menu");
          await shot("menu");
          await p.keyboard.press("Escape");
          await pause(300);
        } else {
          await p.locator(".type .cta").hover();
          await pause(500);
          await p.mouse.move(130, 510, { steps: 8 });
        }
        await click('[data-film="1"]');
        await scroll(550, 1050);
        await shot("expansion");
        await scroll(1600, 1200);
        await scroll(3000, 1900);
        await shot("featured");
        await scroll(
          await p.evaluate(() => document.body.scrollHeight - innerHeight),
          5600,
        );
        await pause();
        console.log(width, "scroll", await p.evaluate(() => scrollY));
        const navigate = async (key) => {
          if (phone) {
            await click(".menu");
            await click('.directory a[href="/' + key + '"]');
          } else await click('header a[href="/' + key + '"]');
          await p.waitForURL(base + "/" + key);
        };
        await navigate("services");
        if (phone) await click(".rows summary:nth-child(1)");
        else {
          await p.locator(".rows summary").nth(1).hover();
          await pause(550);
          await p.locator(".rows summary").nth(2).hover();
        }
        await shot("services");
        await navigate("work");
        await drag(".deck article:not([inert]) .shot");
        assert.match(await p.locator("output").innerText(), /02/);
        await shot("carousel");
        await click('[data-view="1"]');
        if (!phone) {
          await p.locator(".grid .shot").first().hover();
          await pause(650);
        }
        await shot("grid");
        await click('[data-view="2"]');
        if (!phone) {
          for (let i = 0; i < 3; i++) {
            await p.locator(".index article").nth(i).hover();
            await pause(370);
          }
        }
        await shot("index");
        await click('[data-view="0"]');
        await click(".deck article:not([inert]) .caption .links a");
        await p.locator(".study").waitFor();
        await pause();
        await shot("detail");
        await click(".study .shot");
        await shot("lightbox");
        await p.keyboard.press("ArrowRight");
        await pause(420);
        await click("[data-zoom]");
        await p.keyboard.press("Escape");
        await pause();
        await scroll(
          await p.evaluate(
            () =>
              document.querySelector(".photos").getBoundingClientRect().top +
              scrollY -
              90,
          ),
          2400,
        );
        await shot("gallery");
        await scroll(
          await p.evaluate(
            () => document.querySelector(".next").offsetTop - 80,
          ),
          850,
        );
        await click(".next .shot");
        await pause();
        await p.goBack();
        await pause(1250);
        await p.goBack();
        await pause(1250);
        await p.locator(".deck").waitFor();
        assert.match(await p.locator("output").innerText(), /02/);
        assert.equal(
          await p.evaluate(
            () => window.shell === document.querySelector("header"),
          ),
          true,
        );
        const widths = await p.evaluate(() => window.events);
        console.log(
          width,
          "shared element widths",
          widths.map((a) => [a.length, Math.min(...a), Math.max(...a)]),
        );
        assert.ok(widths.some((a) => new Set(a).size > 3));
        await p.emulateMedia({ reducedMotion: "reduce" });
        await click('[data-view="1"]');
        assert.equal(
          await p.evaluate(() => document.documentElement.dataset.profile),
          "lite",
        );
        await shot("reduced");
        assert.deepEqual(errors, []);
      } finally {
        console.log(errors);
        const video = p.video();
        await ctx.close();
        await video.saveAs(out + "/" + width + "-motion.webm");
        await video.delete();
      }
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
