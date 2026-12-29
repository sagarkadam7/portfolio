// Keeps the last good copy of the page on the visitor's device, so coming back is instant
// and a bad line shows the site instead of a blank screen. The newest version always wins if it answers in time.
const CACHE = "sagar-1";
const PATIENCE = 1200;

async function keepPage(reply) {
  const cache = await caches.open(CACHE);
  await cache.put("/", reply);
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    (async () => {
      const reply = await fetch("/");
      if (!reply.ok) return;
      const html = await reply.clone().text();
      await keepPage(reply);
      const cache = await caches.open(CACHE);
      await Promise.allSettled([...new Set(html.match(/\/assets\/[\w.-]+/g))].map((url) => cache.add(url)));
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)));
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })(),
  );
});

async function page(event) {
  const network = (async () => {
    const reply = (await event.preloadResponse) ?? (await fetch(event.request));
    if (reply.ok) event.waitUntil(keepPage(reply.clone()));
    return reply;
  })();
  event.waitUntil(network.catch(() => {}));
  const kept = await caches.match("/");
  if (!kept) return network;
  const late = new Promise((done) => setTimeout(done, PATIENCE, kept));
  return Promise.race([network.then((reply) => (reply.ok ? reply : kept)).catch(() => kept), late]);
}

// Names in /assets change with their contents, so a kept copy is never out of date.
async function asset(event) {
  const kept = await caches.match(event.request);
  if (kept) return kept;
  const reply = await fetch(event.request);
  if (reply.ok) {
    const copy = reply.clone();
    event.waitUntil(
      (async () => {
        const cache = await caches.open(CACHE);
        await cache.put(event.request, copy);
        const old = (await cache.keys()).filter(({ url }) => url.includes("/assets/"));
        await Promise.all(old.slice(0, Math.max(0, old.length - 40)).map((request) => cache.delete(request)));
      })(),
    );
  }
  return reply;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate" && url.pathname === "/") event.respondWith(page(event));
  else if (url.pathname.startsWith("/assets/")) event.respondWith(asset(event));
});
