// Runs after `vite build`. Renders the app to HTML so visitors, search engines and
// link previews get the full page before any JavaScript arrives, then writes the
// sitemap and llms.txt from the same source.
import { createHash } from "node:crypto";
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
// The styles travel inside the page, so the first answer from the server is enough to draw it.
// The portrait and the font come next; scripts step back until those have arrived.
const sheet = template.match(/<link rel="stylesheet"[^>]*href="\/assets\/([^"]+)"[^>]*>/);
if (!sheet) throw new Error("prerender: stylesheet not found in dist/index.html");
const css = await readFile(resolve(dist, "assets", sheet[1]), "utf8");
if (css.includes("</style")) throw new Error("prerender: the stylesheet can't be placed inside the page");
const first = `<link rel="preload" as="image" type="image/avif" href="/img/sagar-studio.avif" fetchpriority="high" />
    <link rel="preload" as="font" type="font/woff2" href="/assets/${font}" crossorigin />
    <style>${css}</style>`;
const page = template
  .replace(sheet[0], () => first)
  .replace('<script type="module"', '<script type="module" fetchpriority="low"')
  .replaceAll('<link rel="modulepreload"', '<link rel="modulepreload" fetchpriority="low"')
  .replace(placeholder, () => `<div id="root">${markup}</div>`);
// The page carries its own version, so an old copy of it can tell that it is old (see src/lib/fresh.js).
const build = createHash("sha256").update(page).digest("hex").slice(0, 12);
const html = page.replace("<html ", `<html data-build="${build}" `);

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod></url>
</urlset>
`;

await Promise.all([
  writeFile(resolve(dist, "index.html"), html),
  writeFile(resolve(dist, "version.txt"), `${build}\n`),
  writeFile(resolve(dist, "sitemap.xml"), sitemap),
  writeFile(resolve(dist, "llms.txt"), llmsTxt()),
]);
await rm(server, { recursive: true, force: true });

console.log(`prerendered index.html (${(html.length / 1024).toFixed(0)} kB), sitemap.xml, llms.txt`);
