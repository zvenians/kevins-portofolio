import type { NextConfig } from "next";
import entries from "./curated/edition/index.json";
const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/project-shots/\\[filename\\]": ["./controlled-shots/**/*"],
  },
  async rewrites() {
    const sections = "(work|about|process|lab|services|capabilities|academic-support|contact)";
    const beforeFiles = ["", "/:lang(id|fr|es)"].flatMap((prefix) => {
      const target = "/edition/" + (prefix ? ":lang" : "en");
      return [
        { source: prefix || "/", destination: target + "/home" },
        {
          source: prefix + "/:section" + sections,
          destination: target + "/:section",
        },
        {
          source:
            prefix +
            "/work/:slug(" +
            entries.map((p) => p.slug).join("|") +
            ")",
          destination: target + "/work/:slug",
          missing: ["launch", "template", "lab", "legacy"].map((key) => ({
            type: "query" as const,
            key,
          })),
        },
      ];
    });
    return { beforeFiles, afterFiles: [], fallback: [] };
  },
  async redirects() {
    return [
      { source: "/resume", destination: "/about", permanent: true },
      {
        source: "/resume/:file",
        destination: "/api/file?type=resume",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
        ],
      },
      {
        source: "/edisi/:page(resto|travel|care).html",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'",
          },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};
export default nextConfig;
