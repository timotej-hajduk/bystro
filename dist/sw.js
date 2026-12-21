const CACHE_PREFIX = "bystro-vsp:" + self.registration.scope + ":";
const CACHE = CACHE_PREFIX + "4";
const ASSETS = [
  "index.html", "style.css", "icons.css", "content.js", "engine.js", "own.js", "session.js", "synonyms.js", "app.js",
  "study.js", "coach.js", "cases.js", "original-cases.js", "usage.js",
  "manifest.webmanifest", "fonts/dm-sans.woff2", "fonts/icons.woff2", "icons/studium.webp",
  "icons/icon-32.png", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"
];
const localURL = path => new URL(path, self.registration.scope).href;
const known = new Set(ASSETS.map(localURL));

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(path => new Request(localURL(path), { cache: "reload" })));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const navigation = req.mode === "navigate" && req.url.startsWith(self.registration.scope);
  if (!navigation && !known.has(req.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(navigation ? localURL("index.html") : req.url);
    return cached || fetch(req);
  })());
});
