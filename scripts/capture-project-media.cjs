const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path");
const catalogue = require("../vercel-site/curated/edition/index.json"),
  media = require("../vercel-site/curated/edition/media.json");
const dir = path.resolve(process.env.CAPTURE_DIR || "../fluid-evidence/raw");
fs.mkdirSync(dir, { recursive: true });
async function run(browser, { slug, liveUrl }) {
  const student = slug === "ypab-academic",
    groups = media[slug].slice();
  if (student)
    groups.splice(
      0,
      groups.length,
      ...["1440", "390", "768", "progress", "timetable"].map((label) => ({
        label,
        route: "/akademik/",
      })),
    );
  if (slug === "naomi-rouli" && groups.length === 2)
    groups.push({ label: "768", route: "/" });
  for (let [i, { label, route }] of groups.entries()) {
    const key = slug + "_" + i;
    if (process.env.ONLY && !new RegExp(process.env.ONLY).test(key)) continue;

    const width = [390, 768].includes(+label) ? +label : 1440,
      height = width === 390 ? 844 : width === 768 ? 1024 : 900;
    const ctx = await browser.newContext({
      viewport: { width, height },
      isMobile: width < 900,
      hasTouch: width < 900,
      reducedMotion: "no-preference",
    });
    try {
      const page = await ctx.newPage();
      page.setDefaultTimeout(9500);
      let errors = 0;
      page.on("pageerror", () => errors++);
      const url = new URL(route, student ? "http://127.0.0.1:8291" : liveUrl);
      const res = await page.goto(url.href, {
        waitUntil: "domcontentloaded",
        timeout: 22000,
      });
      if (
        !res.ok() ||
        (new URL(page.url()).origin !== url.origin &&
          !(
            slug === "pokdakan-raharja-mandiri" &&
            new URL(page.url()).origin ===
              "https://pokdakanraharjamandiri.online"
          ))
      )
        throw Error("source " + res.status());
      if (slug === "atlas-logistics-command-center" && i >= 3) {
        await page
          .getByRole("button", { name: /Buka demo/ })
          .first()
          .click();
        await page
          .waitForLoadState("networkidle", { timeout: 5000 })
          .catch(() => {});
      }
      if (slug.startsWith("atlas") && i === 5)
        await page.getByRole("button", { name: "3D", exact: true }).click();
      if (slug.startsWith("atlas") && i === 4)
        await page
          .getByRole("button", { name: /S-1011/ })
          .first()
          .click();
      if (i === 7 && slug === "cafe-project") {
        await page.getByText("Nonkopi", { exact: true }).first().click();
        await page.locator("#menu").evaluate((e) => e.scrollIntoView());
      }
      if (i === 8 && slug === "cafe-project") {
        await page
          .getByRole("button", { name: /Tambah Spanish/ })
          .first()
          .click();
        if (
          await page
            .getByRole("button", { name: /Buka keranjang/ })
            .first()
            .isVisible()
        )
          await page
            .getByRole("button", { name: /Buka keranjang/ })
            .first()
            .click({ timeout: 1500 })
            .catch(() => {});
      }
      if (student) {
        await page
          .getByLabel("Nama pengguna atau email")
          .fill(process.env.STUDENT_EMAIL);
        await page
          .getByLabel("Kata sandi", { exact: true })
          .fill(process.env.STUDENT_PASSWORD);
        await page.getByRole("button", { name: "Masuk", exact: true }).click();
        await page.waitForSelector(".facts");
        await page.waitForSelector('[data-go="progress"]');

        if (i >= 3) await page.click('[data-go="' + label + '"]');
        if (
          !(await page
            .locator('[data-go="timetable"], [data-go="progress"]')
            .count()) ||
          (await page.locator("input[type=password]:visible").count())
        )
          throw Error("student only");
        if (await page.locator("input[type=password]:visible").count())
          throw Error("role");
      }
      if (slug === "naomi-rouli")
        await page.waitForFunction(() => performance.now() > 12500, undefined, {
          timeout: 17500,
        });
      if (slug === "galilea-web-portal" && i >= 3)
        await page
          .getByRole("button", { name: "Buka menu", exact: true })
          .first()
          .click();

      if (label === "Ticket details") {
        await page
          .getByRole("button", { name: /Detail tiket/ })
          .first()
          .click();
        await page
          .getByText("VVIP", { exact: true })
          .last()
          .evaluate((e) => e.scrollIntoView({ block: "center" }));
      }
      if (label === "English interface")
        await page.getByText("EN", { exact: true }).first().click();
      await page
        .waitForLoadState("networkidle", { timeout: 6000 })
        .catch(() => {});
      await page.waitForFunction(() => performance.now() > 4600);

      if (slug === "galilea-web-portal") {
        await page
          .waitForLoadState("networkidle", { timeout: 6000 })
          .catch(() => {});
        if (i > 2) {
          await page
            .getByText(i === 3 ? "Pusat Ibadah" : "Lagu Sion", { exact: true })
            .last()
            .click();
          if (i === 5)
            await page.getByRole("button", { name: /^1\s/ }).first().click();
        }
        await page.waitForFunction(
          () =>
            !document.querySelector(
              ".splash:not([hidden]),.preloader:not([hidden])",
            ) ||
            document
              .elementFromPoint(innerWidth / 2, innerHeight / 2)
              ?.closest("main"),
        );
      } else if (url.hash)
        await page
          .locator(url.hash)
          .first()
          .evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
      await page.waitForFunction(
        () =>
          document.body.innerText.trim().length > 25 &&
          document.querySelector("main,h1,h2,article,section,button"),
      );
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.allSettled(
          document
            .getAnimations()
            .filter((a) => a.effect.getComputedTiming().endTime < 5000)
            .map((a) =>
              Promise.race([
                a.finished,
                new Promise((r) => setTimeout(r, 4500)),
              ]),
            ),
        );
      });
      await page.waitForFunction(async () => {
        let visible = (e) => {
          let r = e.getBoundingClientRect();
          return (
            r.height > 5 &&
            r.width > 5 &&
            r.bottom > 0 &&
            r.top < innerHeight &&
            getComputedStyle(e).visibility !== "hidden"
          );
        };
        if (
          [
            ...document.querySelectorAll("[aria-busy=true],.skeleton,.loader"),
          ].some(visible)
        )
          return false;
        let imgs = [...document.images].filter(visible);
        if (imgs.some((e) => !e.complete || !e.naturalWidth)) return false;
        await Promise.all(imgs.map((e) => e.decode().catch(() => {})));
        let sig = () =>
          [...document.querySelectorAll("h1,h2,main,img")]
            .filter(visible)
            .map((e) => Math.round(e.getBoundingClientRect().top))
            .join();
        let first = sig();
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
        return first === sig();
      });
      if (errors) throw Error("pageerror");
      if (
        label === "Grade" &&
        (await page
          .locator("input")
          .evaluateAll((es) => es.some((e) => e.value)))
      )
        throw Error("nonempty calculator");
      await page
        .waitForLoadState("networkidle", { timeout: 4500 })
        .catch(() => {});
      await page.screenshot({
        path: path.join(dir, key + ".png"),
        animations: "allow",
      });
      fs.writeFileSync(
        path.join(dir, key + ".json"),
        JSON.stringify({
          slug,
          label,
          route,
          width,
          height,
          status: res.status(),
          source: student
            ? "local-demo"
            : url.origin + new URL(page.url()).pathname,
          at: new Date().toISOString(),
        }),
      );
      console.log(key, "ok");
    } catch (e) {
      console.log(key, e.message.split("\n")[0].slice(0, 75));
    } finally {
      await ctx.close();
    }
  }
}
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  let queue = [...catalogue].reverse();
  await Promise.all(
    [1, 2, 3].map(async () => {
      while (queue.length) await run(b, queue.shift());
    }),
  );
  await b.close();
})();
