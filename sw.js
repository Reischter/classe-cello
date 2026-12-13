const CACHE = "classe-cello-v1.1.1.21";
const ASSETS = ["./", "index.html", "samples.js", "icon.png", "icon-light.png", "icon-dark.png", "icon-amoled.png", "icon-192.png", "icon-512.png", "manifest.webmanifest", "convite.html"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  const isPage = e.request.mode === "navigate" ||
    url.pathname.endsWith("/") || url.pathname.endsWith(".html");
  if (isPage) {
    // v4.13: paginas network-first — versao nova chega na hora,
    // sem ficar presa no cache antigo; offline cai para o cache.
    e.respondWith(
      fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request))
  );
});
