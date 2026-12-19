const SW_VERSION = '20261219-graph-interact';
const CACHE = 'gaoshu-' + SW_VERSION;
const SHELL = ['./', './index.html'];

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(SHELL.map(function (u) {
      return fetch(u, { cache: 'reload' }).then(function (r) {
        if (r && r.ok) return cache.put(u, r);
      }).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.filter(function (k) {
      return k.indexOf('gaoshu-') === 0 && k !== CACHE;
    }).map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;

  if (req.mode === 'navigate') {
    event.respondWith((async function () {
      const cache = await caches.open(CACHE);
      // 先给已缓存的页面，再后台拉取最新版本；首屏不用再等 GitHub Pages 的往返
      const hit = (await cache.match(req)) || (await cache.match('./index.html')) || (await cache.match('./'));
      const net = fetch(req, { cache: 'no-store' }).then(function (res) {
        if (res && res.ok) cache.put(req, res.clone()).catch(function () {});
        return res;
      }).catch(function () { return null; });
      event.waitUntil(net);
      if (hit) return hit;
      const res = await net;
      return res || Response.error();
    })());
    return;
  }

  event.respondWith((async function () {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req);
    if (cached) return cached;
    try {
      const res = await fetch(req);
      if (res && (res.status === 200 || res.type === 'opaque')) {
        cache.put(req, res.clone()).catch(function () {});
      }
      return res;
    } catch (e) {
      const alt = await cache.match(req, { ignoreSearch: true });
      if (alt) return alt;
      return Response.error();
    }
  })());
});
