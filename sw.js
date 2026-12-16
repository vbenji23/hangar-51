// Service worker du Hangar 51 : le hangar s'installe comme une application et marche hors ligne
const CACHE = 'hangar51-v30';
const FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'css/style.css', 'js/core.js', 'js/config.js', 'js/decor.js', 'js/interior.js', 'js/meteo-reelle.js', 'js/exterior.js', 'js/life.js', 'js/ambiance.js', 'js/nuit.js', 'js/visite.js', 'js/tableau.js', 'js/interieur.js', 'js/radio.js', 'js/evenements.js', 'js/md5.js', 'js/rooms/serveurs.js', 'js/rooms/chimie.js', 'js/rooms/retro.js', 'js/rooms/crypto.js', 'js/rooms/web.js', 'js/rooms/osint.js', 'js/rooms/soc.js', 'js/rooms/devsecops.js', 'js/rooms/courrier.js', 'js/rooms/windows.js', 'js/rooms/vuln.js', 'js/rooms/detection.js', 'js/rooms/certificats.js', 'js/rooms/stegano.js', 'js/rooms/reseau.js', 'js/rooms/linux.js', 'js/rooms/cloud.js', 'js/rooms/forensic.js', 'js/rooms/hasard.js', 'js/rooms/deps.js', 'js/rooms/api.js', 'js/rooms/vieprivee.js', 'js/rooms/crise.js', 'js/rooms/ecole.js', 'js/qg/journal.js', 'js/qg/missions.js', 'js/qg/trophees.js', 'js/qg/quai.js', 'js/qg/foyer.js', 'js/qg/annexes.js', 'js/qg/soussol.js', 'js/qg/equipe.js', 'js/qg/atelier.js', 'js/qg/reparation.js', 'js/qg/directeur.js', 'js/qg/securite.js', 'js/qg/surprises.js', 'js/qg/boutique.js', 'js/atlas.js', 'js/app.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // météo, Foyer, Ollama : toujours en direct
  // réseau d'abord (pour avoir la dernière version), cache en secours hors ligne
  e.respondWith(fetch(e.request).then(r => { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
