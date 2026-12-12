// Service worker MajorTakito (généré par tools/build.mjs : VERSION et FICHIERS sont injectés).
// Pourquoi une liste fermée : on ne met en cache que les fichiers publics du site, même origine ; aucune réponse
// d'un autre site, aucune requête autre que GET.
// Une version installée prend la main tout de suite (skipWaiting) : en attente, elle laissait l'ancien cache servir les fichiers tant
// qu'un onglet restait ouvert, recharger n'y changeait rien (31/10 : un visiteur revenu voyait encore l'ancienne scène). C'est la page
// qui choisit le moment de recharger (app.js) : jamais pendant qu'on écrit ; les notes, dans IndexedDB, ne sont pas touchées par le cache.
const VERSION = '8694bdd4cd7c';
const ANGLAIS = self.location.pathname.endsWith('/en/sw.js');
const PREFIXE = ANGLAIS ? 'majortakito-en-' : 'majortakito-fr-';
const CACHE = PREFIXE + VERSION;
const FICHIERS = ["affiche/affiche.json","affiche/attente.webp","applis/equitribe/confidentialite.html","assets/rouille-bureau-qemu.png","cadres/ciel-crepuscule.webp","cadres/ciel-doree.webp","cadres/ciel-jour.webp","cadres/ciel-nuit.webp","cadres/doont.webp","cadres/pieuvre.webp","en/confidentialite.html","console/argonaute-accueil.webp","console/doont.png","console/encre-et-sang-accueil.webp","console/octosnake-accueil.webp","console/rouille-bureau.png","css/charte.css","css/cv.css","css/offre.css","css/site.css","css/theme.css","en/cv.html","en/doont.html","icones/apple-touch-icon.png","icones/favicon-32.png","icones/icone-192.png","icones/icone-512.png","icones/icone-masquable-512.png","en/index.html","js/affiche-cadrage.js","js/affiche.js","js/ambiance.js","js/amorce.js","js/app.js","js/ciel.js","js/console-donnees.js","js/console.js","js/courriel.js","js/cv.js","js/demineur.js","js/fermer.js","js/film-cafe-fin.js","js/film-cafe.js","js/flaque-ecriture.js","js/flaque-moteur.js","js/flaque-travail.js","js/flaque.js","js/grand-angle.js","js/mesure.js","js/notes.js","js/offre-fondateur.js","js/pack-sons.js","js/pieuvre-bulle.js","js/pieuvre-psst.js","js/pieuvre-recherche.js","js/plongee.js","en/js/scene-contenu.js","en/js/scene-contenu.json","js/scene/cadres.js","js/scene/cafe.js","js/scene/capacite.js","js/scene/console-geometrie.js","js/scene/console-poche.js","js/scene/couleurs.js","js/scene/fiche.js","js/scene/fisheye.js","js/scene/meteo.js","js/scene/modele.js","js/scene/mousse.js","js/scene/objectifs.js","js/scene/objets.js","js/scene/pensebete.js","js/scene/pieuvre-cerveau.js","js/scene/pieuvre-saut.js","js/scene/pieuvre.js","js/scene/radio-takosound.js","js/scene/scene.js","js/scene/sucre.js","js/scene/textures.js","js/scene/verre.js","js/scene/ville.js","js/son.js","js/tasse.js","js/tiroir.js","en/manifest.webmanifest","mentions-legales.html","modules.json","objectifs/doont.webp","objectifs/rouille.webp","en/offre.html","en/parcours.html","vendor/three/LICENSE","vendor/three/VERSION.txt","vendor/three/addons/geometries/RoundedBoxGeometry.js","vendor/three/addons/lights/RectAreaLightTexturesLib.js","vendor/three/addons/lights/RectAreaLightUniformsLib.js","vendor/three/addons/loaders/GLTFLoader.js","vendor/three/addons/objects/Reflector.js","vendor/three/addons/postprocessing/EffectComposer.js","vendor/three/addons/postprocessing/MaskPass.js","vendor/three/addons/postprocessing/OutputPass.js","vendor/three/addons/postprocessing/Pass.js","vendor/three/addons/postprocessing/RenderPass.js","vendor/three/addons/postprocessing/ShaderPass.js","vendor/three/addons/postprocessing/UnrealBloomPass.js","vendor/three/addons/shaders/CopyShader.js","vendor/three/addons/shaders/LuminosityHighPassShader.js","vendor/three/addons/shaders/OutputShader.js","vendor/three/addons/utils/BufferGeometryUtils.js","vendor/three/three.module.min.js","en/langue.js"];
const PORTEE = new URL(ANGLAIS ? '../' : './', self.location).href;
const URLS = new Set(FICHIERS.map((f) => new URL(f, PORTEE).href));
// La pièce cuite (modele/) : liste fermée elle aussi, mais rangée au premier chargement, dans le cache de la version.
const A_LA_DEMANDE = new Set(["affiche/crepuscule-paysage-hd.webp","affiche/crepuscule-paysage.webp","affiche/crepuscule-portrait-hd.webp","affiche/crepuscule-portrait.webp","affiche/doree-paysage-hd.webp","affiche/doree-paysage.webp","affiche/doree-portrait-hd.webp","affiche/doree-portrait.webp","affiche/jour-paysage-hd.webp","affiche/jour-paysage.webp","affiche/jour-portrait-hd.webp","affiche/jour-portrait.webp","affiche/nuit-paysage-hd.webp","affiche/nuit-paysage.webp","affiche/nuit-portrait-hd.webp","affiche/nuit-portrait.webp","confidentialite.html","cv.html","doont.html","en/404.html","en/film.html","en/modele/pieuvre-index.json","exemple-sobre/index.html","index.html","js/scene-contenu.js","js/scene-contenu.json","manifest.webmanifest","modele/ambiances.json","modele/ambiances/crepuscule/cuit-bureau.webp","modele/ambiances/crepuscule/cuit-console.webp","modele/ambiances/crepuscule/cuit-etiquettes.webp","modele/ambiances/crepuscule/cuit-objectifs.webp","modele/ambiances/crepuscule/cuit-objectifs2.webp","modele/ambiances/crepuscule/cuit-objets.webp","modele/ambiances/crepuscule/cuit-piece.webp","modele/ambiances/crepuscule/cuit-radio.webp","modele/ambiances/crepuscule/cuit-rideaux.webp","modele/ambiances/crepuscule/cuit-secret.webp","modele/ambiances/crepuscule/cuit-surprise.webp","modele/ambiances/crepuscule/cuit-tasse.webp","modele/ambiances/crepuscule/dehors.webp","modele/ambiances/crepuscule/telephone/cuit-bureau.webp","modele/ambiances/crepuscule/telephone/cuit-console.webp","modele/ambiances/crepuscule/telephone/cuit-etiquettes.webp","modele/ambiances/crepuscule/telephone/cuit-objectifs.webp","modele/ambiances/crepuscule/telephone/cuit-objectifs2.webp","modele/ambiances/crepuscule/telephone/cuit-objets.webp","modele/ambiances/crepuscule/telephone/cuit-piece.webp","modele/ambiances/crepuscule/telephone/cuit-radio.webp","modele/ambiances/crepuscule/telephone/cuit-rideaux.webp","modele/ambiances/crepuscule/telephone/cuit-secret.webp","modele/ambiances/crepuscule/telephone/cuit-surprise.webp","modele/ambiances/crepuscule/telephone/cuit-tasse.webp","modele/ambiances/crepuscule/telephone/dehors.webp","modele/ambiances/doree/cuit-bureau.webp","modele/ambiances/doree/cuit-console.webp","modele/ambiances/doree/cuit-etiquettes.webp","modele/ambiances/doree/cuit-objectifs.webp","modele/ambiances/doree/cuit-objectifs2.webp","modele/ambiances/doree/cuit-objets.webp","modele/ambiances/doree/cuit-piece.webp","modele/ambiances/doree/cuit-radio.webp","modele/ambiances/doree/cuit-rideaux.webp","modele/ambiances/doree/cuit-secret.webp","modele/ambiances/doree/cuit-surprise.webp","modele/ambiances/doree/cuit-tasse.webp","modele/ambiances/doree/dehors.webp","modele/ambiances/doree/telephone/cuit-bureau.webp","modele/ambiances/doree/telephone/cuit-console.webp","modele/ambiances/doree/telephone/cuit-etiquettes.webp","modele/ambiances/doree/telephone/cuit-objectifs.webp","modele/ambiances/doree/telephone/cuit-objectifs2.webp","modele/ambiances/doree/telephone/cuit-objets.webp","modele/ambiances/doree/telephone/cuit-piece.webp","modele/ambiances/doree/telephone/cuit-radio.webp","modele/ambiances/doree/telephone/cuit-rideaux.webp","modele/ambiances/doree/telephone/cuit-secret.webp","modele/ambiances/doree/telephone/cuit-surprise.webp","modele/ambiances/doree/telephone/cuit-tasse.webp","modele/ambiances/doree/telephone/dehors.webp","modele/ambiances/jour/cuit-bureau.webp","modele/ambiances/jour/cuit-console.webp","modele/ambiances/jour/cuit-etiquettes.webp","modele/ambiances/jour/cuit-objectifs.webp","modele/ambiances/jour/cuit-objectifs2.webp","modele/ambiances/jour/cuit-objets.webp","modele/ambiances/jour/cuit-piece.webp","modele/ambiances/jour/cuit-radio.webp","modele/ambiances/jour/cuit-rideaux.webp","modele/ambiances/jour/cuit-secret.webp","modele/ambiances/jour/cuit-surprise.webp","modele/ambiances/jour/cuit-tasse.webp","modele/ambiances/jour/dehors.webp","modele/ambiances/jour/telephone/cuit-bureau.webp","modele/ambiances/jour/telephone/cuit-console.webp","modele/ambiances/jour/telephone/cuit-etiquettes.webp","modele/ambiances/jour/telephone/cuit-objectifs.webp","modele/ambiances/jour/telephone/cuit-objectifs2.webp","modele/ambiances/jour/telephone/cuit-objets.webp","modele/ambiances/jour/telephone/cuit-piece.webp","modele/ambiances/jour/telephone/cuit-radio.webp","modele/ambiances/jour/telephone/cuit-rideaux.webp","modele/ambiances/jour/telephone/cuit-secret.webp","modele/ambiances/jour/telephone/cuit-surprise.webp","modele/ambiances/jour/telephone/cuit-tasse.webp","modele/ambiances/jour/telephone/dehors.webp","modele/atelier.bin","modele/atelier.json","modele/ciel.png","modele/cuit-bureau.webp","modele/cuit-console.webp","modele/cuit-etiquettes.webp","modele/cuit-objectifs.webp","modele/cuit-objectifs2.webp","modele/cuit-objets.webp","modele/cuit-piece.webp","modele/cuit-radio.webp","modele/cuit-rideaux.webp","modele/cuit-secret.webp","modele/cuit-surprise.webp","modele/cuit-tasse.webp","modele/dehors.webp","modele/fisheye.glb","modele/pieuvre-actions.json","modele/pieuvre-index.json","modele/pieuvre.glb","modele/sondes/crepuscule-eclairement.png","modele/sondes/crepuscule-reflet.png","modele/sondes/doree-eclairement.png","modele/sondes/doree-reflet.png","modele/sondes/jour-eclairement.png","modele/sondes/jour-reflet.png","modele/sondes/nuit-eclairement.png","modele/sondes/nuit-reflet.png","modele/sondes/sondes.json","modele/telephone/cuit-bureau.webp","modele/telephone/cuit-console.webp","modele/telephone/cuit-etiquettes.webp","modele/telephone/cuit-objectifs.webp","modele/telephone/cuit-objectifs2.webp","modele/telephone/cuit-objets.webp","modele/telephone/cuit-piece.webp","modele/telephone/cuit-radio.webp","modele/telephone/cuit-rideaux.webp","modele/telephone/cuit-secret.webp","modele/telephone/cuit-surprise.webp","modele/telephone/cuit-tasse.webp","modele/telephone/dehors.webp","modele/ville.bin","modele/ville.json","offre.html","parcours.html","stock/index.html","stock/produit-stock.png","stock/stock.css","stock/stock.js"].map((f) => new URL(f, PORTEE).href));

self.addEventListener('install', (e) => {
  // Téléchargement coupé : addAll échoue sans rien écrire, mais le cache vide reste créé. On le supprime pour ne
  // laisser que l'ancienne version (un même VERSION ne se réinstalle jamais : sw.js serait identique octet pour octet).
  // Téléchargement complet seulement : sur une coupure, la version d'avant reste en place, entière.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(new URL(f, PORTEE), { cache: 'reload' }))))
    .then(() => self.skipWaiting())
    .catch(async (err) => { await caches.delete(CACHE); throw err; }));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if ((k.startsWith(PREFIXE) || /^majortakito-[a-f0-9]{12}$/.test(k)) && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('message', (e) => { if (e.data === 'passer') self.skipWaiting(); else if (e.data === 'version') e.source?.postMessage({ version: VERSION }); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return; // jamais d'autre origine
  // La page du noyau et les jeux ne sont jamais servis depuis le cache : hors ligne, ils échouent franchement au lieu
  // d'afficher l'accueil (la console le dit alors au visiteur).
  if (u.pathname.includes('/noyau/') || u.pathname.includes('/jeux/')) return;
  if (r.mode === 'navigate') {
    // Réseau d'abord pour les pages (contenu frais), sinon la copie en cache : le site s'ouvre hors ligne.
    // Les preuves de service ont leur propre page : un repli vers l'accueil ferait perdre le geste en cours.
    const cible = new URL(u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname, u.origin).href;
    if (A_LA_DEMANDE.has(cible)) {
      e.respondWith(caches.open(CACHE).then(async c => {
        try { const frais = await fetch(r); if (frais.ok) await c.put(cible, frais.clone()); return frais; }
        catch (err) { const copie = await c.match(cible); if (copie) return copie; throw err; }
      }));
      return;
    }
    const page = URLS.has(cible) ? cible : new URL('./', PORTEE).href;
    e.respondWith(fetch(r).catch(() => caches.match(page, { cacheName: CACHE })));
    return;
  }
  const cle = u.origin + u.pathname;
  if (A_LA_DEMANDE.has(cle)) {
    e.respondWith(caches.open(CACHE).then(async (c) => {
      const rep = await c.match(cle);
      if (rep) return rep;
      // Revalidé : ces fichiers gardent leur nom d'une version à l'autre, le cache HTTP pourrait marier un ancien atelier.bin au nouvel atelier.json.
      const frais = await fetch(r, { cache: 'no-cache' });
      if (frais.ok) await c.put(cle, frais.clone());
      return frais;
    }));
    return;
  }
  if (!URLS.has(cle)) return;
  e.respondWith(caches.match(cle, { cacheName: CACHE }).then((rep) => rep || fetch(r)));
});
