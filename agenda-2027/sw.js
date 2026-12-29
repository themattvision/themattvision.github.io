// Tiene l'agenda sul dispositivo, così si apre anche senza internet. Prima prova la versione nuova, se non c'è rete usa quella salvata.
const CASSETTO = 'agenda-2027-next';
const metti = (r, copia) => caches.open(CASSETTO).then(c => c.put(r, copia));
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => {
  const c = await caches.open(CASSETTO), r = await fetch('./', { cache: 'reload' }); await c.put('./', r.clone());
  // La prima volta salva anche i file che la pagina chiama.
  const file = [...new Set([...(await r.text()).matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]).filter(u => u.startsWith('/')))]; await Promise.allSettled([...file, 'img/immy-bene.webp', 'img/immy-sonno.webp', 'img/immy-cosi.webp', 'img/robottino.webp'].map(u => c.add(u)));
})()); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('agenda-2027') && k !== CASSETTO) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // I file con l'impronta nel nome non cambiano mai, si prendono da qui.
  if (u.pathname.includes('/_next/static/')) return e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(x => { if (x.ok) metti(e.request, x.clone()); return x; })));
  e.respondWith(fetch(e.request).then(r => { if (r.ok) metti(e.request, r.clone()); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' && caches.match('./')) || Response.error())));
});
