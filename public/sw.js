/* Update the version with every release (see scripts/publish-pages.sh). */
const CACHE = 'logos-koine-shell-v006';
const PREFIX = 'logos-koine-shell-';
const SCOPE = new URL(self.registration.scope);
const SHELL = ['./', './index.html', './styles.css', './main.js', './pwa.js', './generator-core.js', './generator-ui.js', './pronunciation.js',
  './manifest.webmanifest', './favicon.svg', './icon-192.png',
  './icon-512.png', './icon-maskable-512.png'];
const URLS = new Set(SHELL.map(path => new URL(path, SCOPE).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(path => new Request(new URL(path, SCOPE), {cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(name => name.startsWith(PREFIX) && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== SCOPE.origin ||
      !url.pathname.startsWith(SCOPE.pathname)) return;
  const navigation = request.mode === 'navigate';
  if (!navigation && !URLS.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) {
        if (URLS.has(url.href)) await cache.put(request, response.clone()).catch(() => {});
        return response;
      }
      if (response.status < 500) return response;
      throw new Error('Server unavailable');
    } catch {
      return await cache.match(request) ||
        (navigation ? await cache.match(new URL('./index.html', SCOPE)) : undefined) ||
        new Response('Unavailable offline. Reconnect and try again.', {
          status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}
        });
    }
  })());
});
