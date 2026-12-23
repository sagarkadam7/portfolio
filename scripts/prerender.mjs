// Runs after `vite build`. Renders the app to HTML so visitors, search engines and
// link previews get the full page before any JavaScript arrives, then writes the
// sitemap and llms.txt from the same source.
import { readFile, readdir, rm, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const dist = resolve("dist");
const server = resolve("dist-server");

const { render, llmsTxt, SITE_URL } = await import(pathToFileURL(resolve(server, "entry-server.js")));

const template = await readFile(resolve(dist, "index.html"), "utf8");
const placeholder = '<div id="root"></div>';
if (!template.includes(placeholder)) throw new Error("prerender: #root placeholder not found in dist/index.html");

const assets = await readdir(resolve(dist, "assets"));
const font = assets.find((name) => /^instrument-sans-latin-wght-normal.*\.woff2$/.test(name));
if (!font) throw new Error("prerender: latin font file not found");

const markup = render();
const html = template
  .replace("</head>", `  <link rel="preload" as="font" type="font/woff2" href="/assets/${font}" crossorigin />\n  </head>`)
  .replace(placeholder, () => `<div id="root">${markup}</div>`);

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod></url>
</urlset>
`;

await Promise.all([
  writeFile(resolve(dist, "index.html"), html),
  writeFile(resolve(dist, "sitemap.xml"), sitemap),
  writeFile(resolve(dist, "llms.txt"), llmsTxt()),
]);
await rm(server, { recursive: true, force: true });

console.log(`prerendered index.html (${(html.length / 1024).toFixed(0)} kB), sitemap.xml, llms.txt`);
