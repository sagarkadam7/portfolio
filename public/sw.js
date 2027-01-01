// An earlier version of this site kept a copy of the page on the visitor's device, and could show that old copy.
// Browsers that still have it fetch this file by themselves: it throws the copies away, loads the
// current page and removes itself. Keep this file, it has to stay reachable for them.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await Promise.all((await caches.keys()).map((name) => caches.delete(name)));
      await self.clients.claim();
      const pages = await self.clients.matchAll({ type: "window" });
      await self.registration.unregister();
      await Promise.all(pages.map((page) => page.navigate(page.url).catch(() => {})));
    })(),
  );
});
