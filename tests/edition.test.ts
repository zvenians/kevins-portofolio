import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { languages, projects, routes } from "../vercel-site/lib/catalogue";
import { render } from "../vercel-site/lib/edition";
import additions from "../vercel-site/curated/edition/additions.json";
import selection from "../vercel-site/curated/featured-projects.json";
import sitemap from "../vercel-site/app/sitemap";

describe("ksyncode publication", () => {
  it("lists each selected site once and keeps the external KOMA separate from the Lab reader", () => {
    const expected = [...selection.map(p => p.slug), ...additions];
    expect(new Set(expected).size).toBe(expected.length);
    expect(new Set(projects.map(p => new URL(p.liveUrl).href)).size).toBe(projects.length);
    const manga = projects.find(p => p.slug === "ksyncode-manga");
    expect(manga?.liveUrl).toBe("https://ksyncode-manga.vercel.app");
    for (const slug of additions) {
      const p = projects.find(p => p.slug === slug);
      expect(p?.gallery.map(g => g.label)).toEqual(["1440", "390", "768"]);
    }
    for (const lang of languages) {
      const home = render(lang, "home");
      const ids = [...home.matchAll(/<article data-id="([^"]+)"/g)].map(m => m[1]);
      expect(ids.sort()).toEqual([...expected].sort());
      expect(render(lang, "work/ksyncode-manga")).toContain('href="/visit/ksyncode-manga"');
      expect(render(lang, "lab")).toContain('href="/work/koma-manga-reader?launch=1"');
    }
  });
  it("shares the homepage screenshot in all languages and preserves project previews", () => {
    for (const lang of languages) {
      const html = render(lang, "home");
      const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
      expect(image).toMatch(/^https:\/\/.+\/sync\/home-[a-f0-9]{16}\.png$/);
      expect(html).toContain(`<meta name="twitter:image" content="${image}">`);
      const path = new URL(image!).pathname;
      const bytes = readFileSync("vercel-site/public" + path);
      expect(path).toContain(createHash("sha256").update(bytes).digest("hex").slice(0, 16));
      expect(bytes.toString("ascii", 1, 4)).toBe("PNG");
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
      expect(html).toContain('property="og:image:width" content="1200"');
      expect(html).toContain('property="og:image:height" content="630"');
      const project = projects[0];
      const detail = render(lang, "work/" + project.slug);
      expect(detail).toContain("/project-shots/" + project.gallery[0].variants.at(-1)!.file);
      expect(detail).not.toContain(path);
    }
  });
  it("connects the public developer profile to ksyncode and keeps private data out", () => {
    const urls = new Set(sitemap().map((entry) => entry.url));
    expect(urls.size).toBe(routes.length * languages.length);
    for (const lang of languages) {
      const titles = new Set<string>();
      const descriptions = new Set<string>();
      for (const route of routes) {
        const html = render(lang, route);
        expect(html).toContain('<html lang="' + lang + '">');
        expect(html).toContain("ksyncode");
        expect(html).not.toMatch(
          /@gmail\.com|github\.com|script\.google|\/resume|undefined/i,
        );
        expect(html.match(/<h1>/g)).toHaveLength(1);
        const title = html.match(/<title>([^<]+)<\/title>/)![1];
        const description = html.match(/<meta name="description" content="([^"]+)"/)![1];
        titles.add(title);
        descriptions.add(description);
        const canonical = html.match(/rel="canonical" href="([^"]+)"/)![1];
        expect(urls.has(canonical)).toBe(true);
        expect(html).toContain('hreflang="x-default"');
        const schema = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)![1]);
        const graph = schema["@graph"] as Record<string, string>[];
        expect(graph.some((node) => node["@type"] === "WebSite" && node.name === "ksyncode")).toBe(true);
        const person = graph.find((node) => node["@type"] === "Person");
        if (route === "home" || route === "about") {
          expect(person?.name).toBe("Kevin Simatupang");
          expect(title).toContain("Kevin Simatupang");
          expect(html.split("<body>")[1]).toContain("Kevin Simatupang");
        } else {
          expect(person).toBeUndefined();
          expect(html).not.toMatch(/Kevin Simatupang/i);
        }
      }
      expect(titles.size).toBe(routes.length);
      expect(descriptions.size).toBe(routes.length);
    }
  });
  it("binds gallery assets to content hashes and responsive dimensions", () => {
    for (const p of projects)
      for (const g of p.gallery)
        for (const v of g.variants) {
          const bytes = readFileSync("vercel-site/controlled-shots/" + v.file);
          expect(bytes.length).toBe(v.bytes);
          expect(bytes.toString("ascii", 8, 12)).toBe("WEBP");
          expect(v.file).toBe(
            p.slug +
              "-" +
              createHash("sha256").update(bytes).digest("hex").slice(0, 16) +
              ".webp",
          );
          expect(v.w * v.h).toBeGreaterThan(0);
        }
  });
  it("withdraws an entry across HTML, routes, redirects, images and sitemap", async () => {
    const p = projects[0];
    vi.resetModules();
    vi.doMock("../vercel-site/curated/edition/publication.json", () => ({
      default: { version: "test", updates: {}, suppressed: [p.slug] },
    }));
    try {
      const { routes } = await import("../vercel-site/lib/catalogue");
      const { render } = await import("../vercel-site/lib/edition");
      const { default: sitemap } = await import("../vercel-site/app/sitemap");
      const { GET: shot } =
        await import("../vercel-site/app/project-shots/[filename]/route");
      const { GET: visit } =
        await import("../vercel-site/app/visit/[slug]/route");
      expect(routes).not.toContain("work/" + p.slug);
      for (const path of routes)
        expect(render("en", path)).not.toContain("/work/" + p.slug + '"');
      expect(sitemap().some((i) => i.url.endsWith("/" + p.slug))).toBe(false);
      const req = new Request("https://example.org");
      expect(
        (
          await shot(req, {
            params: Promise.resolve({
              filename: p.gallery[0].variants[0].file,
            }),
          })
        ).status,
      ).toBe(404);
      expect(
        (await visit(req, { params: Promise.resolve({ slug: p.slug }) }))
          .status,
      ).toBe(404);
    } finally {
      vi.doUnmock("../vercel-site/curated/edition/publication.json");
      vi.resetModules();
    }
  });
});
