// Guarda el juego en el móvil para que funcione sin internet.
// Al publicar una versión nueva, sube este número.
const VERSION = 'grumos-5';
const ARCHIVOS = ['./', 'style.css', 'qrcode.js', 'peerjs.min.js', 'bicho.js', 'poderes.js', 'torneo.js', 'catalogo.js', 'pruebas.js', 'base.js', 'vida.js', 'competir.js', 'red.js', 'inicio.js', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'fonts/titan.woff2', 'fonts/nunito600.woff2', 'fonts/nunito800.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('grumos-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
