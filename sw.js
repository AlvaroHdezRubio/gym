// Guarda la web entera en el móvil para que funcione sin cobertura.
// Al cambiar cualquier archivo, sube el número de VERSION.
const VERSION = 'gym-19';
importScripts('ejercicios.js');
const FILES = ['./', 'style.css', 'ejercicios.js', 'tecnica.js', 'nube.js', 'plan.js', 'progreso.js', 'planificar.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2',
  'fonts/barlow-condensed-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2'];
// Los dibujos van aparte para no descargarlos otra vez en cada cambio. Si cambia alguno, sube este número.
const DIBUJOS = 'gym-dibujos-1';
const IMG = EJERCICIOS.flatMap(e => [`img/${e.id}-mini.webp`, `img/${e.id}.webp`]);
async function guardaDibujos() {
  const c = await caches.open(DIBUJOS), faltan = [];
  for (const f of IMG) if (!await c.match(f)) faltan.push(f);
  while (faltan.length) await Promise.all(faltan.splice(0, 8).map(f => c.add(new Request(f, { cache: 'reload' }))));
}
self.addEventListener('install', e => e.waitUntil(
  Promise.all([caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))), guardaDibujos()]).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gym-') && k !== VERSION && k !== DIBUJOS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(e.request.url.includes('/img/') ? DIBUJOS : VERSION).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
