// RightBin service worker — keeps the shell working after the first visit.
// Network-first for code and markup (so a deploy is picked up immediately), cache-first
// for images. The CLIP model is cached separately by Transformers.js in Cache Storage.

const VERSION = "rightbin-v3";
const SHELL = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/app.js",
  "./js/engine.js",
  "./js/classify.js",
  "./js/items.js",
  "./js/regions/kr-seoul.js",
  "./js/regions/kr-bucheon.js",
  "./js/regions/us-austin.js",
  "./js/regions/in-bengaluru.js",
  "./manifest.webmanifest",
  "./assets/samples.json",
  "./assets/icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // model + CDN: untouched

  const isAsset = /\.(png|jpe?g|svg|webp|woff2?)$/i.test(url.pathname);
  if (isAsset) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
        return res;
      }))
    );
    return;
  }
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
  );
});
