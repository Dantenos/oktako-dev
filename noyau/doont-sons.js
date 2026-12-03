// Les événements viennent de la simulation, jamais du rendu ou d'une touche présumée réussie.
"use strict";
(function (racine) {
  const GAIN_SITE = 0.8, MAX_VOIX = 24, MAX_OCTETS = 40 * 1024 * 1024;
  const musique = id => id.startsWith("doont-niveau-");
  function creer({ manifeste, nouveauContexte, charger = url => fetch(url, { signal: AbortSignal.timeout(10000) }), maintenant = () => performance.now() }) {
    const registre = new Map(manifeste.map(s => [s.id, s]));
    const codes = new Map(manifeste.map(s => [s.code, s.id]));
    const tampons = new Map(), attentes = new Map(), voix = new Set(), boucles = new Map(), versions = new Map(), souhaitees = new Map(), echecs = new Map();
    let contexte, sortie, actif = false, autorise = true, generation = 0, octets = 0, piste = null;
    function finir(v) { voix.delete(v); if (boucles.get(v.id) === v) boucles.delete(v.id); v.source.disconnect(); v.gain.disconnect(); }
    function arreter(id) {
      versions.set(id, (versions.get(id) || 0) + 1);
      for (const v of voix) if (v.id === id) { try { v.source.stop(); } catch {} finir(v); }
    }
    function silence() {
      generation++;
      for (const v of [...voix]) arreter(v.id);
      piste = null;
    }
    async function tampon(s) {
      if (tampons.has(s.id)) return tampons.get(s.id);
      if (attentes.has(s.id)) return attentes.get(s.id);
      // Un rotor demandé à chaque tic ne doit pas marteler un serveur sans son pack.
      if (maintenant() < (echecs.get(s.id) ?? -Infinity)) return null;
      if (attentes.size >= 8) return null;
      const attente = (async () => {
        for (const ext of s.boucle ? ["ogg"] : ["ogg", "m4a"]) {
          try {
            const r = await charger(`sons/${s.id}.${ext}`);
            if (!r.ok) continue;
            const b = await contexte.decodeAudioData(await r.arrayBuffer());
            const taille = b.length * b.numberOfChannels * 4;
            if (taille > MAX_OCTETS) return null;
            for (const [id, ancien] of tampons) {
              if (octets + taille <= MAX_OCTETS) break;
              tampons.delete(id); octets -= ancien.length * ancien.numberOfChannels * 4;
            }
            tampons.set(s.id, b); echecs.delete(s.id); octets += taille; return b;
          } catch { /* Une ressource absente ne coupe jamais le jeu. */ }
        }
        echecs.set(s.id, maintenant() + 5000);
        return null;
      })();
      attentes.set(s.id, attente);
      try { return await attente; } finally { attentes.delete(s.id); }
    }
    async function jouer(id, volume = 1) {
      const s = registre.get(id);
      if (!actif || !autorise || !s || !Number.isFinite(volume) || volume <= 0) return false;
      if (musique(id) && piste !== id) {
        if (piste) arreter(piste);
        piste = id;
      }
      if (boucles.has(id)) {
        boucles.get(id).gain.gain.value = Math.min(volume, 1) * (musique(id) ? 0.65 : 1);
        return true;
      }
      const g = generation, version = versions.get(id) || 0, debut = maintenant();
      const b = await tampon(s);
      if (!b || !actif || !autorise || g !== generation || version !== (versions.get(id) || 0)
        || (!s.boucle && maintenant() - debut > 1200) || (musique(id) && piste !== id)) return false;
      if (boucles.has(id)) return true;
      if (voix.size >= MAX_VOIX) {
        const ancienne = [...voix].find(v => !v.source.loop);
        if (!ancienne) return false;
        try { ancienne.source.stop(); } catch {} finir(ancienne);
      }
      let source, gain;
      try {
        source = contexte.createBufferSource(); gain = contexte.createGain();
        source.buffer = b; source.loop = s.boucle;
        gain.gain.value = Math.min(volume, 1) * (musique(id) ? 0.65 : 1);
        source.connect(gain); gain.connect(sortie);
        const v = { id, source, gain };
        source.onended = () => finir(v);
        source.start();
        // Un start() refusé ne réserve ni voix ni boucle : le prochain événement pourra réessayer.
        voix.add(v);
        if (s.boucle) boucles.set(id, v);
        return true;
      } catch { source?.disconnect(); gain?.disconnect(); return false; }
    }
    function construire() {
      const candidat = nouveauContexte();
      try {
        const gain = candidat.createGain();
        gain.gain.value = GAIN_SITE;
        if (candidat.createDynamicsCompressor) {
          // Les armes peuvent se superposer : contenir les crêtes sans remonter les fichiers normalisés.
          const limiteur = candidat.createDynamicsCompressor();
          limiteur.threshold.value = -6; limiteur.knee.value = 6; limiteur.ratio.value = 12;
          limiteur.attack.value = 0.003; limiteur.release.value = 0.15;
          gain.connect(limiteur); limiteur.connect(candidat.destination);
        } else gain.connect(candidat.destination);
        contexte = candidat; sortie = gain;
      } catch (erreur) {
        Promise.resolve(candidat.close?.()).catch(() => {});
        throw erreur;
      }
    }
    function reprendreBoucles() { for (const [id, volume] of souhaitees) void jouer(id, volume); }
    return {
      async activer(evenement) {
        if (!evenement?.isTrusted) return false;
        const g = generation;
        try {
          if (!contexte) construire();
          await contexte.resume();
          if (generation !== g || contexte.state !== "running") return false;
          actif = true;
          reprendreBoucles();
          return true;
        } catch { actif = false; return false; }
      },
      couper() { actif = false; silence(); },
      silence, jouer, arreter,
      actif: () => actif,
      commande(mot) {
        mot >>>= 0;
        if (mot === 0) { souhaitees.clear(); silence(); return false; }
        if (mot & (1 << 17)) {
          autorise = !!(mot & 1);
          if (!autorise) silence(); else reprendreBoucles();
          return false;
        }
        const id = codes.get(mot & 255);
        if (!id) return false;
        if (mot & (1 << 16)) { souhaitees.delete(id); arreter(id); return false; }
        const volume = ((mot >>> 8) & 255) / 255;
        if (registre.get(id).boucle) {
          if (volume === 0) { souhaitees.delete(id); arreter(id); return false; }
          if (musique(id)) for (const ancien of souhaitees.keys()) if (musique(ancien) && ancien !== id) souhaitees.delete(ancien);
          souhaitees.set(id, volume);
        }
        return jouer(id, volume);
      },
    };
  }
  function brancher(emulateur, son) {
    const io = emulateur.v86.cpu.io;
    io.register_read(0x800, son, undefined, undefined, () => 0x314e4f53);
    io.register_write(0x800, son, undefined, undefined, mot => son.commande(mot));
  }
  const api = { creer, brancher, GAIN_SITE };
  racine.DoontSons = api;
  if (typeof module !== "undefined") module.exports = api;
})(globalThis);
