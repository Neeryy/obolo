'use strict';
/* Guarda os arquivos grandes (modelos/ e sons/) no navegador. Eles vêm do guardado na hora e, por trás, são conferidos
   na internet para a próxima vez. O resto (página, código, estilo) sempre vem da internet primeiro, para nenhum
   código novo ficar preso a um modelo velho; sem internet, usa o guardado. */
const CACHE = 'obolo-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith('obolo-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  const grande = /\/(modelos|sons)\//.test(u.pathname);
  e.respondWith(caches.open(CACHE).then(async c => {
    if (grande) { const v = await c.match(r); const n = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; }); if (v) { e.waitUntil(n.catch(() => { })); return v; } return n; }
    try { const x = await fetch(r); if (x.ok) c.put(r, x.clone()); return x; } catch (er) { const v = await c.match(r); if (v) return v; throw er; }
  }));
});
