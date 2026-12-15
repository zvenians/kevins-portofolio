// Owner action, outside the request path. Review and commit the resulting diff.
import { build } from "esbuild";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const root = new URL("./", import.meta.url);
const path = new URL("curated/edition/publication.json", root);
const require = createRequire(import.meta.url);
const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL("lib/content.ts", root))],
  bundle: true,
  platform: "node",
  format: "esm",
  write: false,
});
const {parsePublication,GAS_URL}=await import("data:text/javascript;base64,"+Buffer.from(outputFiles[0].contents).toString("base64"));
const previous = JSON.parse(await readFile(path, "utf8"));
const entries = require("./curated/edition/index.json");
const mirrors = require("./generated/project-media.json");
const file = process.argv[2];
const envelope = file
  ? JSON.parse(await readFile(file, "utf8"))
  : await fetch(GAS_URL + "?format=json", {
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    }).then((r) => r.json());
if (!Array.isArray(envelope.suppressed))
  throw new Error("Missing suppression list. No publication written.");
const source = parsePublication(envelope);
const blocked = new Set([...previous.suppressed, ...source.suppressed]);
const aliases = new Set(
  mirrors
    .filter((m) => blocked.has(m.slug) && m.repositoryUrl)
    .map((m) => m.repositoryUrl.toLowerCase()),
);
for (const m of mirrors)
  if (aliases.has(m.repositoryUrl?.toLowerCase())) blocked.add(m.slug);
// Only the owner can reinstate a suppressed slug through a reviewed Git edit.
const suppressed = [...blocked].sort();
const updates = {};
for (const { slug } of entries) {
  const p = source.projects.find((r) => r.slug === slug);
  if (!p || blocked.has(slug)) continue;
  const fields = [p.summary, p.approach, p.outcome];
  if (
    fields.some(
      (x) =>
        !x ||
        x.length > 600 ||
        /[<>|@]|https?:|kevin|simatupang|github|password|token/i.test(x),
    )
  )
    continue;
  updates[slug] = fields;
}
const payload = { suppressed, updates };
const version = createHash("sha256")
  .update(JSON.stringify(payload))
  .digest("hex")
  .slice(0, 16);
if (!process.argv.includes('--check')) {
  await writeFile(path, JSON.stringify({ version, ...payload }, null, 2) + "\n");
}
console.log(
  "Review publication",
  version,
  "before approval. Suppressions persist until manually cleared.",
);
