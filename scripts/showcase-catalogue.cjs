const featured = require("../vercel-site/curated/featured-projects.json");
const additions = require("../vercel-site/curated/edition/additions.json");
const catalogue = require("../vercel-site/curated/edition/index.json");
const { suppressed } = require("../vercel-site/curated/edition/publication.json");

const visible = slug => !suppressed.includes(slug);
const showcase = [...featured.map(p => p.slug), ...additions].filter(visible);
const recent = catalogue.filter(p => visible(p.slug) && additions.includes(p.slug));
module.exports = { showcase, recent };
