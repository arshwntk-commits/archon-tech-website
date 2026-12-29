// Sammad Garden game cache: cache-first for versioned payload chunks so
// repeat visits start without re-downloading ~18MB.
var CACHE = "sammad-game-v2-cc247570";
self.addEventListener("install", function (e) { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k.indexOf("sammad-game-") === 0 && k !== CACHE ? caches.delete(k) : null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  var cacheable =
    url.pathname.indexOf("/game-payload/payload/") !== -1 ||
    url.pathname.indexOf("/game-payload/site-src/Build/") !== -1;
  if (!cacheable || e.request.method !== "GET") return;
  e.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(e.request).then(function (hit) {
        if (hit) return hit;
        return fetch(e.request).then(function (res) {
          if (res.ok) cache.put(e.request, res.clone());
          return res;
        });
      });
    })
  );
});
