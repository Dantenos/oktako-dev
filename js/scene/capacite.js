// Le profil graphique de la scène : « hd » (celui de l'ordinateur) ou « allege » (celui du téléphone d'avant), avec sa raison.
// POURQUOI un module pur : jusqu'au 21/11, « téléphone » décidait à la fois de l'ergonomie et de la qualité, en supposant faible
// tout écran tactile. Un téléphone récent rend la scène de l'ordinateur sans peine : la qualité se décide ici sur ce que l'appareil
// sait faire, et l'ergonomie reste au critère tactile (docs/MOBILE-HD.md). Sans DOM ni WebGL : les essais l'appellent tel quel.

// L'atlas des objets et celui du dehors font 4096 de côté dans le jeu « ordinateur ».
export const TEXTURE_HD = 4096;
// ≈ 282 Mo de textures, le double pendant un fondu d'ambiance : en deçà de 4 Go, la mémoire partagée ne suit pas.
export const MEMOIRE_HD = 4;

// c : { webgl2, maxTexture, memoire (Go, ou null quand le navigateur ne le dit pas), saveData, logiciel, tactile, mouvementReduit,
// demande ('hd' | 'allege' | null, lue dans ?profil=) }.
export function profilGraphique(c) {
  if (c.demande === 'hd' || c.demande === 'allege') return { profil: c.demande, raison: 'parametre' };
  // règle webgl1
  if (!c.webgl2) return { profil: 'allege', raison: 'webgl1' };
  // règle textures-max
  if (!(c.maxTexture >= TEXTURE_HD)) return { profil: 'allege', raison: 'textures-max' };
  // règle memoire : Safari ne donne pas la mémoire ; une absence n'est pas une faiblesse.
  if (c.memoire != null && c.memoire < MEMOIRE_HD) return { profil: 'allege', raison: 'memoire' };
  // règle economie-donnees
  if (c.saveData) return { profil: 'allege', raison: 'economie-donnees' };
  // Les deux dernières ne visent que le tactile : l'ordinateur garde sa présomption de capacité (et ses batteries) inchangée.
  // règle rendu-logiciel : un téléphone qui rend sans GPU est lent par définition.
  if (c.tactile && c.logiciel) return { profil: 'allege', raison: 'rendu-logiciel' };
  // règle mouvement-reduit : sans animation continue, la qualité adaptative ne mesure rien ; un téléphone lent n'aurait aucun filet.
  if (c.tactile && c.mouvementReduit) return { profil: 'allege', raison: 'mouvement-reduit' };
  return { profil: 'hd', raison: 'capable' };
}

// Ce que le profil change, en un seul endroit : la scène et ses modules ne lisent plus « telephone » pour la qualité.
export function reglagesDuProfil(profil) {
  const allege = profil === 'allege';
  return {
    allege,
    dprMax: allege ? 1.5 : 2,
    dprBasse: allege ? 0.75 : 0.85,
  };
}
