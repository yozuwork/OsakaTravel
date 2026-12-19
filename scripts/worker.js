// Build injects the list of public assets. Private documents use their own stores.
const scope = self.registration.scope;
const prefix = 'osaka-shell:' + scope + ':';
const name = prefix + build.version;
const assets = new Set(build.files.map(path => new URL(path, scope).href));
const index = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache =>
    cache.addAll([...assets].map(url => new Request(url, { cache: 'reload' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== name) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = url.hash = '';
  const key = request.mode === 'navigate' && url.href === scope ? index : url.href;
  if (!assets.has(key)) return;
  event.respondWith(caches.open(name).then(async cache => (await cache.match(key)) || fetch(request)));
});
