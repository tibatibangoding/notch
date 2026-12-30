import { writeFileSync } from "node:fs";
const SITE_URL = "https://tibatibangoding.github.io/notch";
const alternates = [
  ["id", ""],
  ["en", "en/"],
  ["x-default", ""],
]
  .map(
    ([lang, path]) =>
      `    <xhtml:link rel="alternate" hreflang="${lang}" href="${SITE_URL}/${path}"/>`,
  )
  .join("\n");
const urls = ["", "en/"]
  .map(
    (path) =>
      `  <url>\n    <loc>${SITE_URL}/${path}</loc>\n${alternates}\n  </url>`,
  )
  .join("\n");
writeFileSync(
  "public/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
);
writeFileSync(
  "public/robots.txt",
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
);
console.log("Generated sitemap.xml and robots.txt");
