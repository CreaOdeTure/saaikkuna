// Sääikkunan taustaskripti (service worker).
// Pitää sovelluksen omat tiedostot puhelimessa, jotta se käynnistyy nopeasti.
// Omat tiedostot haetaan ensin verkosta, jolloin päivitykset näkyvät heti;
// välimuistia käytetään vain, jos verkkoyhteyttä ei ole.
// Säätiedot (muut palvelimet) haetaan aina suoraan verkosta.

const VERSIO = "saaikkuna-v1";
const TIEDOSTOT = [
  "./",
  "./index.html",
  "./saaikkuna.html",
  "./manifest.webmanifest",
  "./ikoni-192.png",
  "./ikoni-512.png",
  "./apple-touch-icon.png",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSIO).then(c => c.addAll(TIEDOSTOT)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(nimet => Promise.all(nimet.filter(n => n !== VERSIO).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(vastaus => {
        if (vastaus.ok) {
          const kopio = vastaus.clone();
          caches.open(VERSIO).then(c => c.put(e.request, kopio));
        }
        return vastaus;
      })
      .catch(() => caches.match(e.request, {ignoreSearch: true}))
  );
});
