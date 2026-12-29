import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { languages, projects, routes } from "../vercel-site/lib/catalogue";
import { render } from "../vercel-site/lib/edition";

describe("ksyncode publication", () => {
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
  it("ships independent localized HTML without owner payloads", () => {
    for (const lang of languages)
      for (const route of routes) {
        const html = render(lang, route);
        expect(html).toContain('<html lang="' + lang + '">');
        expect(html).toContain("ksyncode");
        expect(html.replaceAll("kevins-porfolio.my.id", "")).not.toMatch(
          /kevin|simatupang|github\.com|script\.google|\/resume|undefined|@type":"Person/i,
        );
        expect(html.match(/<h1>/g)).toHaveLength(1);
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
