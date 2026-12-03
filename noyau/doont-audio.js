// La page reçoit les événements du moteur ; une touche de tir ne prouve pas qu'un tir a eu lieu.
(function(racine) {
  'use strict';
  function monter({bouton,api,manifeste,nouveauContexte,charger,ralenti}) {
    const son=api.creer({manifeste,nouveauContexte,charger});
    let suspendu=false,autorise=true,session=0,activation=0;
    function afficher() {
      bouton.setAttribute('aria-pressed',String(son.actif()));
      bouton.textContent=son.actif()?'Son : activé':'Son : coupé';
    }
    function lent(v) {
      // Une sortie sonore indisponible ne doit jamais interrompre le périphérique graphique.
      try { ralenti?.regler(v && son.actif() && autorise && !suspendu ? 1 : 0); } catch {}
    }
    function permission() {son.commande((1<<17)|(autorise && !suspendu ? 1 : 0));}
    function couper() {activation++;son.couper();lent(0);afficher();}
    bouton.addEventListener('click',async evenement=>{
      if(!evenement.isTrusted)return;
      if(son.actif()){couper();return;}
      const tour=++activation;
      await son.activer(evenement);
      if(tour!==activation){son.couper();}
      afficher();
    });
    afficher();
    return {
      brancher(emulateur) {
        const courant=++session;
        api.brancher(emulateur,{commande(mot) {
          if(courant!==session)return false;
          // La pause de la page et l'option du menu sont deux permissions indépendantes.
          if(mot & (1<<17)){autorise=!!(mot&1);permission();if(!autorise)lent(0);return false;}
          if(mot===0)lent(0);
          return son.commande(mot);
        }});
      },
      suspendre(){suspendu=true;permission();lent(0);},
      reprendre(){suspendu=false;permission();},
      couper,
      arreter(){session++;couper();son.commande(0);autorise=true;suspendu=false;permission();},
      ralenti:{regler:lent},
    };
  }
  racine.DoontAudio={monter};
  if(typeof module!=='undefined')module.exports=racine.DoontAudio;
})(globalThis);
