/* سكاي — service worker
   الفكرة: الصفحة والأصول بتتجاب من الشبكة كل مرة (بدون كاش المتصفح وبدون كاش الوسيط)،
   والكاش المحلي بيبقى للطوارئ بس لو النت قطع. كده أي تعديل بيوصل لوحده من غير ما حد يمسح كاش. */
const CACHE = 'sky-app-20261213c';
const OWNED = ['/sky-books-a026165e82.html', '/acct.js', '/acct.css', '/version.json'];

self.addEventListener('install', function () { self.skipWaiting(); });

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('sky-app-') === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function owned(path) { return OWNED.indexOf(path) > -1; }

async function networkFirst(req, bust) {
  var url = req.url;
  if (bust) url += (url.indexOf('?') > -1 ? '&' : '?') + '_=' + Date.now();
  try {
    var res = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
    if (res && res.ok) {
      try {
        var c = await caches.open(CACHE);
        c.put(req, res.clone());
      } catch (e) {}
    }
    return res;
  } catch (err) {
    var hit = await caches.match(req);
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u;
  try { u = new URL(req.url); } catch (err) { return; }
  if (u.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(networkFirst(req, true));
    return;
  }
  if (owned(u.pathname)) {
    e.respondWith(networkFirst(req, true));
  }
});
