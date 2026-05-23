const CACHE = 'english-v4';
const STATIC = [
  '/', '/login.html', '/register.html',
  '/admin.html',
  '/month1.html', '/month2.html', '/month3.html', '/month4.html',
  '/css/style.css',
  '/js/api.js', '/js/app.js', '/js/dashboard.js',
  '/js/grammar-checker.js', '/js/writing.js', '/js/goals.js',
  '/js/lessons-data.js',
  '/js/lessons-month1.js', '/js/lessons-month2.js', '/js/lessons-month3.js', '/js/lessons-month4.js',
  '/manifest.json', '/icon-192.png', '/icon-512.png',
  '/offline.html'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(STATIC))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.pathname.startsWith('/api/')) return;
  if (url.pathname.startsWith('/audio/')) return;
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res.ok && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match('/offline.html')))
  );
});
