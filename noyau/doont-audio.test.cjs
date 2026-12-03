'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {monter}=require('./doont-audio.js');
const api=require('../../rouille/web/doont-sons.js');
const manifeste=require('../../rouille/web/doont-sons-manifeste.js');
const tour=()=>new Promise(ok=>setImmediate(ok));
function hote(options={}) {
  const requetes=[],voix=[],lectures=new Map(),ecritures=new Map(),evenements={};
  const bouton={textContent:'',disabled:false,attributs:{},setAttribute(n,v){this.attributs[n]=v;},addEventListener(n,f){evenements[n]=f;}};
  let contextes=0;
  const contexte={state:'running',destination:{},resume:async()=>{},
    createGain:()=>({gain:{value:0},connect(){},disconnect(){}}),
    decodeAudioData:async()=>({length:100,numberOfChannels:1}),
    createBufferSource(){const v={connect(){},disconnect(){},start(){this.joue=true;},stop(){this.arrete=true;}};voix.push(v);return v;}};
  const audio=monter({bouton,api,manifeste,nouveauContexte(){contextes++;return contexte;},
    charger:async url=>{requetes.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};},...options});
  audio.brancher({v86:{cpu:{io:{register_read(p,o,a,b,f){lectures.set(p,f);},register_write(p,o,a,b,f){ecritures.set(p,f);}}}}});
  const mot=id=>manifeste.find(s=>s.id===id).code|0xff00;
  return {audio,bouton,contexte,requetes,voix,lectures,ecritures,mot,contextes:()=>contextes,
    clic:(isTrusted=true)=>evenements.click({isTrusted}),envoyer:id=>ecritures.get(0x800)(mot(id))};
}
test('SON1 reçoit le vrai port et reste muet avant un clic fiable',async()=>{
  const h=hote();assert.equal(typeof h.lectures.get(0x800),'function');assert.equal(h.lectures.get(0x800)(),0x314e4f53);
  await h.envoyer('arme-vieux-rouille');await h.clic(false);
  assert.equal(h.contextes(),0);assert.deepEqual(h.requetes,[]);assert.deepEqual(h.voix,[]);
  await h.clic();await h.envoyer('arme-vieux-rouille');
  assert.deepEqual(h.requetes,['sons/arme-vieux-rouille.ogg']);assert.equal(h.voix[0].joue,true);
  assert.equal(h.bouton.attributs['aria-pressed'],'true');
});
test('pause et reprise suivent le jeu, sans outrepasser son option Son',async()=>{
  const h=hote();await h.clic();await h.envoyer('doont-niveau-1-le-quai');
  h.audio.suspendre();assert.equal(h.voix[0].arrete,true);
  await h.envoyer('arme-belier');assert.equal(h.voix.length,1);
  h.audio.reprendre();await tour();assert.equal(h.voix.length,2);assert.equal(h.voix[1].loop,true);
  h.ecritures.get(0x800)(1<<17);h.audio.suspendre();h.audio.reprendre();await tour();
  assert.equal(h.voix.length,2);assert.equal(h.voix[1].arrete,true);
});
test('arrêter invalide une activation en vol et vide les anciennes boucles',async()=>{
  const h=hote();let finir;h.contexte.resume=()=>new Promise(ok=>{finir=ok;});
  const activation=h.clic();h.audio.arreter();finir();await activation;
  assert.equal(h.bouton.attributs['aria-pressed'],'false');assert.equal(h.voix.length,0);
  const autre=hote();await autre.clic();await autre.envoyer('doont-niveau-1-le-quai');
  autre.audio.arreter();assert.equal(autre.voix[0].arrete,true);
  await autre.clic();await tour();assert.equal(autre.voix.length,1);
});
test('un téléchargement en vol ne ressuscite pas après coupure et réactivation',async()=>{
  let finir;const h=hote({charger:()=>new Promise(ok=>{finir=ok;})});
  await h.clic();const lecture=h.envoyer('arme-belier');await h.clic();await h.clic();
  finir({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});await lecture;
  assert.equal(h.voix.length,0);
});
test('contexte refusé : bouton coupé et jeu toujours commandable',async()=>{
  const h=hote({nouveauContexte(){throw Error('refus');}});await h.clic();
  assert.equal(h.bouton.attributs['aria-pressed'],'false');
  await h.envoyer('arme-belier');assert.equal(h.voix.length,0);
});
test('un ancien émulateur ne peut pas faire sonner la session suivante',async()=>{
  const h=hote(),ancien=h.ecritures.get(0x800);h.audio.arreter();await h.clic();
  await ancien(h.mot('arme-belier'));assert.equal(h.voix.length,0);
});
