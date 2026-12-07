// Un GIF ne se met pas en pause : revenir au PNG arrête aussi le mouvement pour le lecteur.
const image = document.querySelector('#mascottes-image');
const bouton = document.querySelector('#mascottes-animer');
let minuterie;
let actif = false;
const arreter = () => {
  actif = false;
  clearTimeout(minuterie);
  image.onload = null;
  image.onerror = null;
  image.src = '/mascottes/cafe.png';
  bouton.setAttribute('aria-pressed', 'false');
};
bouton.hidden = false;
bouton.addEventListener('click', () => {
  if (actif) return arreter();
  actif = true;
  bouton.setAttribute('aria-pressed', 'true');
  // L’horloge part sur l’image décodée, même si la connexion est lente.
  image.onload = () => { if (actif) minuterie = setTimeout(arreter, 4000); };
  image.onerror = arreter;
  image.src = '/mascottes/cafe.gif';
});
document.addEventListener('visibilitychange', () => { if (document.hidden && actif) arreter(); });
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', arreter);
