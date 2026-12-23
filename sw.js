/**
 * Service worker : script que le navigateur garde pour servir l'application hors connexion.
 *
 * Stratégie « réseau d'abord » : en ligne, on sert toujours la dernière version publiée et on la met
 * en cache ; hors ligne, on sert la copie. Il n'y a donc pas de numéro de version à changer à chaque mise à jour.
 * Un fichier ajouté au site doit être ajouté à FILES : tests/site.test.js le vérifie.
 */
const CACHE = "vocabulaire";
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/polices.css",
  "css/style.css",
  "data/mots.json",
  "fonts/cormorant-garamond-latin-600-normal.woff2",
  "fonts/cormorant-garamond-latin-ext-600-normal.woff2",
  "fonts/figtree-latin-400-normal.woff2",
  "fonts/figtree-latin-500-normal.woff2",
  "fonts/figtree-latin-600-normal.woff2",
  "fonts/figtree-latin-700-normal.woff2",
  "fonts/figtree-latin-ext-400-normal.woff2",
  "fonts/figtree-latin-ext-500-normal.woff2",
  "fonts/figtree-latin-ext-600-normal.woff2",
  "fonts/figtree-latin-ext-700-normal.woff2",
  "fonts/gentium-book-plus-latin-400-italic.woff2",
  "fonts/gentium-book-plus-latin-400-normal.woff2",
  "fonts/gentium-book-plus-latin-ext-400-italic.woff2",
  "fonts/gentium-book-plus-latin-ext-400-normal.woff2",
  "icons/icone-180.png",
  "icons/icone-192.png",
  "icons/icone-512.png",
  "js/accueil.js",
  "js/actions.js",
  "js/ajout.js",
  "js/compteurs.js",
  "js/connexions.js",
  "js/constantes.js",
  "js/dates.js",
  "js/dom.js",
  "js/etat.js",
  "js/feuille.js",
  "js/fiche.js",
  "js/fil.js",
  "js/filtres.js",
  "js/fusion.js",
  "js/github.js",
  "js/hasard.js",
  "js/icones.js",
  "js/main.js",
  "js/marquage.js",
  "js/mots.js",
  "js/navigation.js",
  "js/paysage.js",
  "js/phrase.js",
  "js/pratique.js",
  "js/profil.js",
  "js/questions.js",
  "js/quiz.js",
  "js/recherche.js",
  "js/synchro.js",
  "js/texte.js",
  "js/themes.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "no-cache" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const { request } = event;
  /* Les requêtes externes, notamment GitHub, ne passent jamais par le cache. */
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request, { cache: "no-cache" })
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;
        throw new Error("Hors connexion et absent du cache : " + request.url);
      }),
  );
});
