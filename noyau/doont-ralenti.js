// Le ralenti garde son grondement et son cœur procéduraux, à côté du pack ElevenLabs.
// La page le soumet au même bouton Son que les enregistrements.
"use strict";
(function (racine) {
  const PERIODE_MS = 1154;
  const COUPURE_HZ = 180;
  const VOLUME = 0.5;
  const FONDU_S = 0.4;

  // Un battement : deux coups sourds, le second plus faible, comme lub-dub.
  function battre(contexte, sortie) {
    for (const [delai, force] of [[0, 1], [0.22, 0.6]]) {
      const t = contexte.currentTime + delai;
      const coup = contexte.createOscillator();
      const enveloppe = contexte.createGain();
      coup.frequency.setValueAtTime(62, t);
      coup.frequency.exponentialRampToValueAtTime(38, t + 0.14);
      enveloppe.gain.setValueAtTime(force, t);
      enveloppe.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      coup.connect(enveloppe);
      enveloppe.connect(sortie);
      coup.start(t);
      coup.stop(t + 0.2);
    }
  }

  // nouveauContexte : un AudioContext, créé au premier ralenti (donc après le clic du joueur).
  function creer({ nouveauContexte, minuteur = globalThis }) {
    let contexte = null, sortie = null, grondement = [], battement = null, actif = false;
    const couper = () => {
      minuteur.clearInterval(battement);
      battement = null;
      const fin = contexte.currentTime + FONDU_S;
      sortie.gain.linearRampToValueAtTime(0, fin);
      for (const voix of grondement) voix.stop(fin);
      grondement = [];
    };
    const lancer = () => {
      if (!contexte) {
        contexte = nouveauContexte();
        const filtre = contexte.createBiquadFilter();
        filtre.type = "lowpass";
        filtre.frequency.value = COUPURE_HZ;
        sortie = contexte.createGain();
        sortie.gain.value = 0;
        sortie.connect(filtre);
        filtre.connect(contexte.destination);
      }
      Promise.resolve(contexte.resume()).catch(() => {});
      sortie.gain.linearRampToValueAtTime(VOLUME, contexte.currentTime + FONDU_S);
      for (const frequence of [38, 57]) {
        const voix = contexte.createOscillator();
        const niveau = contexte.createGain();
        voix.frequency.value = frequence;
        niveau.gain.value = 0.12;
        voix.connect(niveau);
        niveau.connect(sortie);
        voix.start();
        grondement.push(voix);
      }
      battre(contexte, sortie);
      battement = minuteur.setInterval(() => battre(contexte, sortie), PERIODE_MS);
    };
    return {
      regler(demande) {
        const voulu = demande !== 0;
        if (voulu === actif) return;
        actif = voulu;
        if (actif) lancer();
        else couper();
      },
      actif: () => actif,
    };
  }

  const api = { creer, PERIODE_MS, COUPURE_HZ };
  racine.DoontRalenti = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
