import { writeFileSync } from "node:fs";
const SITE_URL = "https://tibatibangoding.github.io/notch";
const paths = ["", "download/", "changelog/", "faq/", "privacy-policy/", "terms-and-conditions/"];
const urls = paths.flatMap((path) => {
  const alternates = [["id", path], ["en", `en/${path}`], ["x-default", path]]
    .map(([lang, target]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${SITE_URL}/${target}"/>`)
    .join("\n");
  return [path, `en/${path}`].map((target) =>
    `  <url>\n    <loc>${SITE_URL}/${target}</loc>\n${alternates}\n  </url>`
  );
}).join("\n");
writeFileSync(
  "public/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
);
writeFileSync(
  "public/robots.txt",
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
);
console.log("Generated sitemap.xml and robots.txt");
