const CACHE_NAME = 'conferencia-pesagem-v46';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(async c => { await c.addAll(ASSETS); try { await c.add('./JsBarcode.all.min.js'); } catch {} }));   // a biblioteca de código de barras vai para o cache offline (se faltar o arquivo, a instalação não quebra)
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

// Rede primeiro, ignorando o cache HTTP do GitHub Pages (que pode segurar o arquivo por ~10 min);
// cache do app só como reserva offline e só com respostas válidas.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) { const copia = res.clone(); caches.open(CACHE_NAME).then(c => c.put(req, copia)); }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
