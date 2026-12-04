// La page du film (film.html) : une seule affiche, celle de l'orientation de l'écran, comme la source vidéo que le navigateur choisira
// (<source media>). Posée ici plutôt que dans le HTML : un attribut poster fixe ferait télécharger l'affiche large au téléphone, puis
// la sienne. Aucune vidéo ne part d'ici : preload="none", la lecture reste au visiteur (ni lecture automatique, ni son au départ).
const video = document.querySelector('.film-page__video');
if (video) {
  const tel = matchMedia('(orientation: portrait)').matches;
  if (tel) { video.width = Number(video.dataset.telLargeur); video.height = Number(video.dataset.telHauteur); }
  video.poster = tel ? video.dataset.afficheTel : video.dataset.afficheLarge;
}

// La voix emprunte l'horloge du lecteur natif : pause, recherche et vitesse restent une seule commande.
export function monterDescription(video, voix, bouton, statut) {
  let active = false;
  const dire = (fr, en) => { statut.textContent = document.documentElement.lang === 'en' ? en : fr; };
  const aligner = () => {
    if (!active) return;
    voix.playbackRate = video.playbackRate;
    voix.volume = video.volume; voix.muted = video.muted;
    if (Math.abs(voix.currentTime - video.currentTime) > .15) voix.currentTime = video.currentTime;
  };
  const panne = erreur => {
    if (erreur?.name === 'AbortError' || !active) return;
    active = false; voix.pause(); video.pause(); bouton.setAttribute('aria-pressed', 'false');
    dire('La voix n’a pas pu être lue. Réessayez ou ouvrez la piste audio et le texte ci-dessous.', 'The voice could not be played. Try again, or open the audio file and transcript below.');
  };
  const lire = () => { if (active && !video.paused && !video.seeking && !video.ended) { aligner(); voix.play().catch(panne); } };
  bouton.addEventListener('click', () => {
    active = !active; bouton.setAttribute('aria-pressed', String(active));
    if (!active) { voix.pause(); dire('Audiodescription désactivée.', 'Audio description disabled.'); return; }
    if (!voix.getAttribute('src')) voix.src = voix.dataset.src;
    video.currentTime = voix.currentTime = 0;
    video.muted = false; aligner();
    dire('Audiodescription activée. La lecture reprend au début.', 'French audio description enabled. Playback restarts from the beginning.');
    // Les deux demandes partent du geste utilisateur, y compris sur les navigateurs mobiles.
    voix.play().catch(panne); video.play().catch(panne);
  });
  for (const nom of ['playing', 'seeked']) video.addEventListener(nom, lire);
  for (const nom of ['pause', 'ended', 'seeking', 'waiting']) video.addEventListener(nom, () => voix.pause());
  for (const nom of ['timeupdate', 'ratechange', 'volumechange']) video.addEventListener(nom, aligner);
  voix.addEventListener('loadedmetadata', aligner);
  voix.addEventListener('error', panne);
  addEventListener('pagehide', () => { voix.pause(); video.pause(); });
}
const voix = document.querySelector('#film-voix');
if (video && voix) monterDescription(video, voix, document.querySelector('#film-description'), document.querySelector('#film-description-etat'));
