const SW_VERSION = '202612222028';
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
    const oldKeys = keys.filter(function (k) {
      return k.indexOf('gaoshu-') === 0 && k !== CACHE;
    });
    await Promise.all(oldKeys.map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;

  // 网络优先：在线时总拿最新页面/模块，离线或请求失败时回退到缓存。
  event.respondWith((async function () {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req, req.mode === 'navigate' ? { cache: 'no-store' } : undefined);
      if (res && res.ok) {
        await cache.put(req, res.clone()).catch(function () {});
      }
      return res;
    } catch (e) {
      const cached = await cache.match(req);
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const fallback = (await cache.match('./index.html')) || (await cache.match('./'));
        if (fallback) return fallback;
      }
      return Response.error();
    }
  })());
});
