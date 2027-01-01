// Runs after `vite build`. Renders the app to HTML so visitors, search engines and
// link previews get the full page before any JavaScript arrives, then writes the
// sitemap and llms.txt from the same source.
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const dist = resolve("dist");
const server = resolve("dist-server");

const { render, renderAbout, llmsTxt, SITE_URL } = await import(pathToFileURL(resolve(server, "entry-server.js")));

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
const first = `<link rel="preload" as="image" type="image/avif" href="/img/sagar-kadam.avif" fetchpriority="high" />
    <link rel="preload" as="font" type="font/woff2" href="/assets/${font}" crossorigin />
    <style>${css}</style>`;
const today = new Date().toISOString().slice(0, 10);
const page = template
  .replace("__TODAY__", today)
  .replace(sheet[0], () => first)
  .replace('<script type="module"', '<script type="module" fetchpriority="low"')
  .replaceAll('<link rel="modulepreload"', '<link rel="modulepreload" fetchpriority="low"')
  .replace(placeholder, () => `<div id="root">${markup}</div>`);
// The page carries its own version, so an old copy of it can tell that it is old (see src/lib/fresh.js).
const build = createHash("sha256").update(page).digest("hex").slice(0, 12);
const html = page.replace("<html ", `<html data-build="${build}" `);

// The second page, /about: the same head with its own words, the same facts for search engines, and no scripts.
const aboutUrl = `${SITE_URL}/about`;
const aboutTitle = "About Sagar Kadam | AI Full Stack Engineer in Pune, India";
const aboutSays =
  "Who is Sagar Kadam? An AI full stack engineer in Pune, India. Where I work, what I studied, the eight products I built and how to reach me.";
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error(`prerender: "${from}" not found for the About page`);
  return text.replaceAll(from, () => to);
};
const only = (pattern) => {
  const found = template.match(pattern);
  if (!found) throw new Error(`prerender: ${pattern} not found in dist/index.html`);
  return found[1];
};
const graph = JSON.parse(only(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/))["@graph"];
const aboutGraph = [
  ...graph.filter((node) => node["@type"] !== "ProfilePage"),
  {
    "@type": "AboutPage",
    "@id": `${aboutUrl}#page`,
    url: aboutUrl,
    name: aboutTitle,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#person` },
    mainEntity: { "@id": `${SITE_URL}/#person` },
    primaryImageOfPage: { "@id": `${SITE_URL}/#photo` },
    dateModified: today,
    inLanguage: "en-IN",
  },
  {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Sagar Kadam", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "About", item: aboutUrl },
    ],
  },
];
let aboutHead = only(/<head>([\s\S]*?)<script type="application\/ld\+json">/);
aboutHead = swap(aboutHead, only(/<title>(.*?)<\/title>/), aboutTitle);
aboutHead = swap(aboutHead, only(/<meta name="description" content="(.*?)"/), aboutSays);
aboutHead = swap(aboutHead, only(/(<meta property="og:title" content=".*?")/), `<meta property="og:title" content="${aboutTitle}"`);
aboutHead = swap(aboutHead, `rel="canonical" href="${SITE_URL}/"`, `rel="canonical" href="${aboutUrl}"`);
aboutHead = swap(aboutHead, `property="og:url" content="${SITE_URL}/"`, `property="og:url" content="${aboutUrl}"`);
const aboutCss = swap(await readFile(resolve("src/about/about.css"), "utf8"), "__FONT__", `/assets/${font}`);
const about = `<!doctype html>
<html lang="en">
  <head>${aboutHead}<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": aboutGraph })}</script>
    <link rel="preload" as="image" type="image/avif" href="/img/sagar-kadam.avif" fetchpriority="high" />
    <link rel="preload" as="font" type="font/woff2" href="/assets/${font}" crossorigin />
    <style>${aboutCss}</style>
  </head>
  <body>${renderAbout()}</body>
</html>
`;

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <image:image><image:loc>${SITE_URL}/img/sagar-kadam-portrait.jpg</image:loc></image:image>
    <image:image><image:loc>${SITE_URL}/img/sagar-kadam.webp</image:loc></image:image>
  </url>
  <url>
    <loc>${aboutUrl}</loc>
    <lastmod>${today}</lastmod>
    <image:image><image:loc>${SITE_URL}/img/sagar-kadam.webp</image:loc></image:image>
    <image:image><image:loc>${SITE_URL}/img/sagar-booth.webp</image:loc></image:image>
  </url>
</urlset>
`;

await mkdir(resolve(dist, "about"), { recursive: true });
await Promise.all([
  writeFile(resolve(dist, "about", "index.html"), about),
  writeFile(resolve(dist, "index.html"), html),
  writeFile(resolve(dist, "version.txt"), `${build}\n`),
  writeFile(resolve(dist, "sitemap.xml"), sitemap),
  writeFile(resolve(dist, "llms.txt"), llmsTxt()),
]);
await rm(server, { recursive: true, force: true });

console.log(`prerendered index.html (${(html.length / 1024).toFixed(0)} kB), about (${(about.length / 1024).toFixed(0)} kB), sitemap.xml, llms.txt`);
