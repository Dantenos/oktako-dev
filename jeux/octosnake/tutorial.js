"use strict";(function(root){const S=root.OctoSettings,T=S.T,AU=root.OctoAudio;const $=id=>document.getElementById(id);const STEPS=["move","eat","tent","grab","ink","done"];let api=null,step=-1,base=null,active=false;const touch=()=>document.body.classList.contains("touch");function text(k){const t=touch()&&T("tuto."+k+"Touch")!=="tuto."+k+"Touch"?T("tuto."+k+"Touch",S.keyVars()):T("tuto."+k,S.keyVars());return t}function render(){const el=$("tuto");if(!active){el.classList.add("hidden");return}el.classList.remove("hidden");const k=STEPS[step];const n=STEPS.length-1;el.innerHTML=`<div class="tStep">${k==="done"?"":T("tuto.step",{i:step+1,n})}</div><div class="tText">${text(k)}</div>
      <div class="tBar">${STEPS.slice(0,n).map((_,i)=>`<i class="${i<step?"ok":i===step?"cur":""}"></i>`).join("")}</div>
      ${k==="done"?`<div class="tBtns"><button id="tPlay">${T("tuto.play")}</button><button class="alt" id="tMenu">${T("tuto.menu")}</button></div>`:`<button class="alt small" id="tSkip">${T("tuto.skipLong")}</button>`}`;el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop");if($("tSkip"))$("tSkip").onclick=()=>finish(true);if($("tPlay"))$("tPlay").onclick=()=>{finish(false);api.play()};if($("tMenu"))$("tMenu").onclick=()=>{finish(false);api.quit()}}function next(){step++;base=null;AU.play(step>=STEPS.length-1?"victory":"levelup");render()}function start(){$("tutoPrompt").classList.add("hidden");active=true;step=0;base=null;api.connect({t:"create",tutorial:true,mode:"arena",bots:false,maxPlayers:1})}function finish(skipped){active=false;S.set("tutoDone",true);render();if(skipped){api.quit()}}function update(g){if(!active||!g.me||!g.me.al||!g.pos)return;const k=STEPS[step];if(!base)base={x:g.pos.x,y:g.pos.y,dist:0,eaten:g.me.st?g.me.st[0]:0,active:g.activeT,px:g.pos.x,py:g.pos.y};if(k==="move"){base.dist+=Math.hypot(g.pos.x-base.px,g.pos.y-base.py);base.px=g.pos.x;base.py=g.pos.y;if(base.dist>500)next()}else if(k==="eat"){const e=(g.me.st?g.me.st[0]:0)-base.eaten;$("tuto").querySelector(".tStep").textContent=T("tuto.step",{i:step+1,n:STEPS.length-1})+` · ${Math.min(5,e)}/5`;if(e>=5)next()}else if(k==="tent"){if(g.activeT!==base.active)next()}else if(k==="grab"){if(g.me.gc>0)next()}else if(k==="ink"){if(g.me.cd>0)next()}}let lastTip=0;function tip(id){const seen=S.get("tips")||{};if(seen[id]||active||Date.now()-lastTip<8e3)return;const t=T("tip."+id);if(t==="tip."+id)return;lastTip=Date.now();S.set("tips",{...seen,[id]:1});const el=$("tipBox");el.textContent=t;el.classList.remove("hidden","show");void el.offsetWidth;el.classList.add("show");clearTimeout(el._t);el._t=setTimeout(()=>el.classList.add("hidden"),6500)}function maybePrompt(){if(S.get("tutoDone")||new URLSearchParams(location.search).get("room"))return;$("tutoPrompt").classList.remove("hidden")}function init(a){api=a;$("tutoStart").onclick=start;$("tutoSkip").onclick=()=>{$("tutoPrompt").classList.add("hidden");S.set("tutoDone",true)};document.querySelectorAll("[data-tuto]").forEach(b=>b.onclick=start);maybePrompt()}root.OctoTutorial={init,start,update,tip,isActive:()=>active,stop:()=>{if(active){active=false;render()}}}})(typeof window!=="undefined"?window:globalThis);

// L'invitation bloque aussi le clavier et l'arbre accessible, pas seulement le pointeur.
(()=>{
  const dialogue=document.getElementById('tutoPrompt'), menu=document.getElementById('menu');
  let retour=null, ouverts=false, inertes=[];
  function actualiser(){
    const ouvert=!dialogue.classList.contains('hidden');
    if(ouvert===ouverts)return;
    ouverts=ouvert;
    if(ouvert){
      retour=document.activeElement;
      inertes=[...document.body.children].filter(e=>e!==dialogue&&!e.inert);
      inertes.forEach(e=>e.inert=true);
      document.getElementById('tutoStart').focus();
    }else{
      inertes.forEach(e=>e.inert=false);inertes=[];
      const cible=retour?.matches('button,a,input')?retour:menu?.querySelector('button');
      if(dialogue.contains(document.activeElement))cible?.focus();
    }
  }
  dialogue.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();document.getElementById('tutoSkip').click();}
    if(e.key==='Tab'){
      e.preventDefault();const boutons=[...dialogue.querySelectorAll('button')];
      const i=boutons.indexOf(document.activeElement);
      boutons[(i+(e.shiftKey?-1:1)+boutons.length)%boutons.length].focus();
    }
    e.stopPropagation();
  });
  new MutationObserver(actualiser).observe(dialogue,{attributes:true,attributeFilter:['class']});
  actualiser();
})();
