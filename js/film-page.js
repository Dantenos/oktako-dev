// La page du film (film.html) : une seule affiche, celle de l'orientation de l'écran, comme la source vidéo que le navigateur choisira
// (<source media>). Posée ici plutôt que dans le HTML : un attribut poster fixe ferait télécharger l'affiche large au téléphone, puis
// la sienne. Aucune vidéo ne part d'ici : preload="none", la lecture reste au visiteur (ni lecture automatique, ni son au départ).
const video = document.querySelector('.film-page__video');
if (video) {
  const tel = matchMedia('(orientation: portrait)').matches;
  if (tel) { video.width = Number(video.dataset.telLargeur); video.height = Number(video.dataset.telHauteur); }
  video.poster = tel ? video.dataset.afficheTel : video.dataset.afficheLarge;
}
