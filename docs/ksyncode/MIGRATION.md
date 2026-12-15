# Owner publication

The initial edition retains 14 curated entries, adds separate YPAB admissions and academic entries, and keeps 16 interactive projects. See curated/edition/index.json for slug to deployment mapping and media.json for routes, dimensions, hashes and dates. The WBL repository lacks a verified public deployment.

Run node vercel-site/publish.mjs approved-export.json --check on an approved owner export, then omit --check to write the review candidate. With no file the script requests the owner feed. A missing suppression list or malformed export fails before writing. Only approved index entries can receive text. Review translations, media and the Git diff before merging. The Git merge is the approval action. Repeating an export produces the same hash. Suppression survives replay and requires a manual reviewed change for reinstatement. No public deployment endpoint exists.

For urgent withdrawal add the slug to publication.json, retain previous denials, rebuild and verify the page, sitemap, redirect and all media URLs. Purge affected caches and restrict historical deployments through Vercel. Check historical denials before any rollback. Baseline a3238ef18fc66031c2b8859b74445161bb68f094 corresponds to dpl_8iApFGSHV2toF3jfciEQnte2xoda. Restore only if its content is still approved.
