/* ---------- phone layout: bottom tab bar, "More" sheet, desktop/phone switch ---------- */
let LAY='auto';try{LAY=localStorage.getItem('mhap-layout')||'auto'}catch(e){}
const mqPhone=window.matchMedia('(max-width:760px)');
const isPhone=()=>LAY==='phone'||(LAY==='auto'&&mqPhone.matches);
const TABI={dashboard:'<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',transactions:'<path d="M5 4h14v17l-2.3-1.6L14.3 21 12 19.4 9.7 21l-2.4-1.6L5 21zM8.5 9h7M8.5 13h7"/>',budget:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',add:'<path d="M12 5v14M5 12h14"/>',more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'};
const tabSvg=k=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TABI[k]}</svg>`;
function paintTab(){let t=$('#tabbar');if(!t){t=document.createElement('nav');t.id='tabbar';t.setAttribute('data-notr','');t.setAttribute('aria-label','Main');document.body.appendChild(t)}
 const on=isPhone()&&mode==='db';t.hidden=!on;document.documentElement.classList.toggle('phone',isPhone());const dp=document.documentElement;dp.classList.toggle('deskphone',LAY==='desktop'&&screen.width<760);let d=$('#deskpill');
 if(LAY==='desktop'&&screen.width<760&&mode==='db'){if(!d){d=document.createElement('button');d.id='deskpill';d.type='button';d.dataset.a='layauto';d.setAttribute('data-notr','');document.body.appendChild(d)}d.textContent='📱 '+L('Phone version','Version téléphone')}else if(d)d.remove()
 if(!on)return;
 const r=(location.hash||'#dashboard').slice(1)||'dashboard',tabs=['dashboard','transactions','budget'],lab={dashboard:L('Home','Accueil'),transactions:L('Activity','Activité'),budget:L('Budget','Budget')};
 const a=k=>`<a href="#${k}"${r===k?' aria-current="page"':''}>${tabSvg(k)}<span>${esc(lab[k])}</span></a>`;
 t.innerHTML=a('dashboard')+a('transactions')+`<button type="button" class="tab-add" data-a="addtx" aria-label="${L('Add transaction','Ajouter une transaction')}">${tabSvg('add')}</button>`+a('budget')+`<button type="button" class="tb${tabs.includes(r)?'':' cur'}" data-a="more"${tabs.includes(r)?'':' aria-current="page"'}>${tabSvg('more')}<span>${L('More','Plus')}</span></button>`;
 }
function applyLay(){const vp=document.querySelector('meta[name=viewport]');if(vp)vp.content=(LAY==='desktop'&&screen.width<760)?'width=1100, viewport-fit=cover':'width=device-width, initial-scale=1, viewport-fit=cover';paintTab()}
function setLay(v){LAY=v;try{localStorage.setItem('mhap-layout',v)}catch(e){}applyLay()}
try{mqPhone.addEventListener('change',applyLay)}catch(e){mqPhone.addListener&&mqPhone.addListener(applyLay)}
window.addEventListener('hashchange',paintTab);setTimeout(applyLay,0);
A.layauto=()=>{setLay('auto');closeM()};A.layphone=()=>{setLay('phone');closeM()};A.laydesk=()=>{setLay('desktop');closeM();toast(L('Showing the desktop version. Tap “Phone version” to come back.','Version ordinateur affichée. Touchez « Version téléphone » pour revenir.'))};
A.gopage=el=>{closeM();location.hash=el.dataset.k};
A.more=()=>{const r=(location.hash||'#dashboard').slice(1)||'dashboard';
 const MG=[[L('Money','Argent'),['dashboard','accounts','transactions','budget','recurring','goals']],[L('Family','Famille'),['family','familyview','famsettings']],[L('Plan ahead','Planifier'),['cashflow','simulate','debt','invest','plan']],[L('Help and settings','Aide et réglages'),['assistant','setup']]],NL=Object.fromEntries(NAV);
 modal(`<div class="sheet" data-notr><div class="grab" aria-hidden="true"></div>${MG.map(([g,ks])=>`<h3>${esc(g)}</h3><div class="mgrid">${ks.filter(k=>NL[k]).map(k=>`<button type="button" data-a="gopage" data-k="${k}"${r===k?' aria-current="page"':''}><span aria-hidden="true">${NICON[k]||''}</span><b>${esc(T(NL[k]))}</b></button>`).join('')}</div>`).join('')}
 <h3>${L('Theme','Thème')}</h3>${themeTiles()}
 <div class="mact"><button type="button" class="btn" data-a="undo">↶ ${L('Undo','Annuler')}</button><button type="button" class="btn" data-a="lang">${LANG==='fr'?'English':'Français'}</button><button type="button" class="btn" data-a="laydesk">🖥 ${L('Desktop version','Version ordinateur')}</button><button type="button" class="btn upd" data-a="appupdate">⟳ <span class="ul">${L('Update','Mettre à jour')}</span></button></div>
 <button type="button" class="btn" data-a="close">${L('Close','Fermer')}</button></div>`)};
