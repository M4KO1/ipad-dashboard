/* =====================================================================
   OFFLINE COPY for Android Chrome and other modern browsers.
   (Safari on iOS 9 has no service workers; it uses dashboard.appcache.)

   The page always opens from the saved copy. When online, every file is
   compared with the server; if anything changed, a complete new copy is
   saved and the page reloads. No version number is needed here.

   When you add a file to the dashboard, add it to FILES below and to
   dashboard.appcache.

   Only modern browsers run this file, so it does not need to be ES5.
   ===================================================================== */
const FILES = [
  "index.html", "style.css", "config.js", "assets.js", "app.js", "manifest.webmanifest",
  "fonts/VT323-Regular.ttf", "fonts/LilitaOne-Regular.ttf",
  "fonts/ChakraPetch-SemiBold.ttf", "fonts/ShareTechMono-Regular.ttf",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"
];
const PREFIX = "dashboard-";
const COMPLETE = "copy-complete";      // written last: a copy without it is ignored

// Cache storage is shared by every site on the same github.io address, so
// only ever touch caches that start with PREFIX.
async function copies() {
  return (await caches.keys()).filter(k => k.startsWith(PREFIX)).sort().reverse();
}
async function currentCopy() {
  for (const name of await copies()) {
    const cache = await caches.open(name);
    if (await cache.match(COMPLETE)) return { name, cache };
  }
  return null;
}
async function sameBytes(a, b) {
  const [x, y] = (await Promise.all([a.arrayBuffer(), b.arrayBuffer()])).map(buf => new Uint8Array(buf));
  return x.length === y.length && x.every((v, i) => v === y[i]);
}

/* Returns true when a new copy was saved. Throws when a file cannot be
   downloaded, leaving the existing copy untouched. */
async function refreshCopy() {
  const fresh = await Promise.all(FILES.map(async file => {
    const res = await fetch(file, { cache: "no-cache" });
    if (!res.ok) throw new Error(file + ": HTTP " + res.status);
    return res;
  }));
  const current = await currentCopy();
  if (current) {
    const same = await Promise.all(FILES.map(async (file, i) => {
      const old = await current.cache.match(file);
      return !!old && sameBytes(old, fresh[i].clone());
    }));
    if (same.every(Boolean)) return false;
  }
  const name = PREFIX + Date.now();
  const cache = await caches.open(name);
  await Promise.all(FILES.map((file, i) => cache.put(file, fresh[i])));
  await cache.put(COMPLETE, new Response("ok"));
  for (const old of await copies()) if (old !== name) await caches.delete(old);
  return true;
}

let running = null;                    // one refresh at a time
function refreshOnce() {
  if (!running) running = refreshCopy().finally(() => { running = null; });
  return running;
}

self.addEventListener("install", event => {
  event.waitUntil(refreshOnce().then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("message", event => {
  if (event.data !== "check-for-update") return;
  event.waitUntil(refreshOnce().then(async changed => {
    if (!changed) return;
    for (const client of await self.clients.matchAll()) client.postMessage("updated");
  }, () => {}));                       // offline: keep the current copy
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  const file = url.href.slice(self.registration.scope.length).split(/[?#]/)[0] || "index.html";
  if (!FILES.includes(file)) return;   // weather, prayer times and other files go to the network
  event.respondWith((async () => {
    const copy = await currentCopy();
    return (copy && await copy.cache.match(file)) || fetch(event.request);
  })());
});
