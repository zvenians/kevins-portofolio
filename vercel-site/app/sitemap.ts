import { canonicalOrigin } from "../lib/site-origin";
import { languages, localizedPath, routes } from "../lib/catalogue";

export default function sitemap() {
  const origin = canonicalOrigin();
  return languages.flatMap((lang) =>
    routes.map((path) => ({ url: origin + localizedPath(lang, path) })),
  );
}
