/* ---------- Family, reorganised ----------
   The Family tab now holds everything members fill in together: categories and monthly budgets, shared bills and
   family goals. Family overview adds up what everyone logs. Who is in the family, adding people, and the family
   name and cost sharing live in Setup & data, right under Bill reminders. The old Family settings page is gone
   (#famsettings now opens that part of Setup). */
function famShared(f,ids){return FAMSET_BODY(f,ids).replace(/^<section class="card"><h2>Family settings<\/h2>[\s\S]*?<\/section>\n/,'').replace('<section class="card"><h2>Categories','<section class="card famcats"><h2>Categories')}
function famSetup(r){if(r!=='setup'||mode!=='db'||$('#famsec'))return;const anchor=$('#view [data-a=ics]');const g=anchor&&(anchor.closest('.grid')||anchor.closest('.card'));if(!g)return;
 let html;
 if(!FAM.ready)html=`<section class="card" id="famsec"><h2>${esc(L('Family','Famille'))}</h2><p class="mute">${esc(L('Loading your family…','Chargement de votre famille…'))}</p></section>`;
 else if(!famOK())html=`<section class="card" id="famsec"><h2>${esc(L('Family','Famille'))}</h2><p>${esc(L('You’re not in a family yet.','Vous ne faites pas encore partie d’une famille.'))} <a href="#family">${esc(L('Start or join one','En créer ou en rejoindre une'))}</a></p></section>`;
 else{const t=document.createElement('div');t.innerHTML=V.famsettings();const grid=t.querySelector('.grid'),fs=[...t.querySelectorAll('section.card')].find(s=>!s.closest('.grid'));
  if(fs){const h2=fs.querySelector('h2');if(h2)h2.textContent=L('Family name and sharing','Nom de la famille et partage')}
  html=`<div id="famsec" class="famsec"><h2 class="famsec-h">${esc(L('Family','Famille'))}</h2>${grid?grid.outerHTML:''}${fs?fs.outerHTML:''}</div>`}
 g.insertAdjacentHTML('afterend',html);
 if(UI.goFam){UI.goFam=false;setTimeout(()=>{const s=$('#famsec');if(s)s.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'})},60)}}
A.gofamset=()=>{UI.goFam=true;if(route()==='setup')render();else location.hash='setup'};
const _fsD18=decor2;decor2=function(r){if(r==='famsettings'){UI.goFam=true;location.replace('#setup');return}_fsD18(r);famSetup(r);if(r==='setup'&&famAdmin()&&$('#fampeople'))famNameInputs()};
