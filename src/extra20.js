/* ---------- Business tab: Bridge City Studio's money, owner only (extra20) ----------
   The Studio app (on the owner's PC) makes a totals-only file, format "mhap-business" v1 (docs/business-tab.md).
   The owner imports it here. Only the owner's login sees the page. The numbers never go into S, so they are not in
   the AI chat, the Setup export, family data or Undo. Kept in the owner's own user_data row "biz" (Row Level
   Security: only that login can read it) or, if switched, in this browser only. */
const BIZF='mhap-business',BIZV=1,BIZ={acct:null,acctSeen:false,dev:undefined};
const bizOwner=()=>mode==='db'&&famAdmin();
const bizWhereKey=()=>'mhap-biz-where-'+UID,bizDevKey=()=>'mhap-biz-'+UID;
const bizWhere=()=>{try{return localStorage.getItem(bizWhereKey())==='device'?'device':'account'}catch(e){return'account'}};
function bizDev(){try{const s=localStorage.getItem(bizDevKey());return s?JSON.parse(s):null}catch(e){return null}}
const bizGet=()=>bizWhere()==='device'?bizDev():BIZ.acct;
const BIZM=new Intl.NumberFormat(LOC,{style:'currency',currency:'CAD',maximumFractionDigits:0});
const bm=v=>BIZM.format(Math.round(+v||0));
/* the same canonical JSON the Studio app hashes: object keys sorted, arrays kept in order */
function bizCanon(v){if(Array.isArray(v))return v.map(bizCanon);if(v&&typeof v==='object'){const o={};Object.keys(v).sort().forEach(k=>{o[k]=bizCanon(v[k])});return o}return v}
async function bizHash(o){const c=Object.assign({},o);delete c.sha256;const b=new TextEncoder().encode(JSON.stringify(bizCanon(c)));
 const h=await crypto.subtle.digest('SHA-256',b);return[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')}
/* second guard: nothing that looks like contact details survives, even inside a CFO sentence */
const bizScrub=s=>String(s||'').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,'[removed]').replace(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g,'[removed]').replace(/\b\d{9,}\b/g,'[removed]').replace(/\s+/g,' ').trim().slice(0,200);
const bizN=v=>{const n=Number(v);return Number.isFinite(n)&&Math.abs(n)<1e9?Math.round(n*100)/100:null};
const bizYM=v=>/^\d{4}-(0[1-9]|1[0-2])$/.test(String(v||''))?String(v):null;
const bizD=v=>/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(String(v||''))?String(v):null;
const bizPick=(o,keys)=>{const r={};keys.forEach(k=>{r[k]=bizN((o||{})[k])||0});return r};
/* check a file and keep only the allowed fields. Returns {ok,snap} or {ok:false,why} */
async function bizCheck(text){
 if(typeof text!=='string'||text.length>1e6)return{ok:false,why:L('That file is too big to be a Studio summary.','Ce fichier est trop gros pour un résumé du Studio.')};
 let o;try{o=JSON.parse(text)}catch(e){return{ok:false,why:L('That isn’t a Studio summary file (it isn’t JSON).','Ce n’est pas un fichier résumé du Studio (pas du JSON).')}}
 if(!o||typeof o!=='object'||o.format!==BIZF)return{ok:false,why:L('That isn’t a Studio summary file. In the Studio app, use Export for MHAP.','Ce n’est pas un fichier résumé du Studio. Dans l’app Studio, utilisez Exporter pour MHAP.')};
 if(o.version!==BIZV)return{ok:false,why:L('This summary is from a newer Studio app. Update MHAP first (Setup › Update).','Ce résumé vient d’une version plus récente du Studio. Mettez MHAP à jour d’abord (Réglages › Mettre à jour).')};
 if(o.currency!=='CAD')return{ok:false,why:L('The Studio summary must be in Canadian dollars.','Le résumé du Studio doit être en dollars canadiens.')};
 if(typeof o.sha256!=='string'||o.sha256.toLowerCase()!==await bizHash(o))return{ok:false,why:L('This file was changed or damaged after the Studio app made it, so it was not used. Export it again.','Ce fichier a été modifié ou endommagé après sa création, il n’a donc pas été utilisé. Exportez-le à nouveau.')};
 const asOf=bizD(o.asOf),made=String(o.made||'');if(!asOf||isNaN(Date.parse(made)))return{ok:false,why:L('The summary has no valid date.','Le résumé n’a pas de date valide.')};
 const arr=(a,n)=>Array.isArray(a)?a.slice(0,n):[];
 const snap={format:BIZF,version:BIZV,source:bizScrub(o.source||'Bridge City Studio').slice(0,60),made:new Date(made).toISOString(),asOf,currency:'CAD',imported:new Date().toISOString(),
  now:bizPick(o.now,['bank','owed','overdue','pstOwing','gstOwing','mrr','personalGap']),
  ytd:Object.assign({year:Math.round(bizN((o.ytd||{}).year)||+asOf.slice(0,4))},bizPick(o.ytd,['income','costs','profit'])),
  months:arr(o.months,24).filter(m=>m&&bizYM(m.ym)).map(m=>Object.assign({ym:m.ym},bizPick(m,['income','costs','profit','cashIn','cashOut']))).sort((a,b)=>a.ym.localeCompare(b.ym)),
  forecast:arr(o.forecast,12).filter(m=>m&&bizYM(m.ym)).map(m=>Object.assign({ym:m.ym},bizPick(m,['in','out','end']))).sort((a,b)=>a.ym.localeCompare(b.ym)),
  transfers:arr(o.transfers,500).filter(t=>t&&bizD(t.d)&&(t.kind==='to-personal'||t.kind==='to-business')&&bizN(t.amount)).map(t=>({d:t.d,kind:t.kind,amount:Math.abs(bizN(t.amount))})),
  findings:arr(o.findings,20).filter(f=>f&&f.text).map(f=>({level:['good','info','warn'].includes(f.level)?f.level:'info',text:bizScrub(f.text)})).filter(f=>f.text)};
 return{ok:true,snap}}
async function bizPut(snap,where){where=where||bizWhere();
 if(where==='device'){try{localStorage.setItem(bizDevKey(),JSON.stringify(snap))}catch(e){toast(L('Couldn’t keep it on this device (storage is full).','Impossible de le garder sur cet appareil (stockage plein).'));return false}return true}
 if(!SB)return false;const{error}=await SB.from('user_data').upsert([{user_id:UID,doc:'biz',body:snap,updated_at:new Date().toISOString()}],{onConflict:'user_id,doc'});
 if(error){toast(L('Couldn’t save to your account just now. Try again.','Impossible d’enregistrer dans votre compte pour l’instant. Réessayez.'));return false}BIZ.acct=snap;return true}
async function bizDrop(where){if(where==='device'){try{localStorage.removeItem(bizDevKey())}catch(e){}return true}
 if(!SB)return false;const{error}=await SB.from('user_data').delete().eq('user_id',UID).in('doc',['biz']);if(error)return false;BIZ.acct=null;return true}
/* the account copy arrives with the rest of the person's rows at sign-in; it is picked out here and never joins S */
const _fr20=fromRows;fromRows=function(rows){try{const b=(rows||[]).find(r=>r&&r.doc==='biz');BIZ.acct=b&&b.body&&b.body.format===BIZF?b.body:null;BIZ.acctSeen=true}catch(e){}return _fr20((rows||[]).filter(r=>!r||r.doc!=='biz'))};
async function bizTake(text){const r=await bizCheck(text);if(!r.ok){toast(r.why);return}
 const cur=bizGet(),go=async()=>{if(await bizPut(r.snap)){toast(L('Studio numbers updated, as of ','Chiffres du Studio à jour, au ')+dLab(r.snap.asOf)+'.');render()}};
 if(cur&&cur.made&&r.snap.made<cur.made){confirmM(L(`This file is older than the one you have (${dLab(cur.asOf)}). Use it anyway?`,`Ce fichier est plus ancien que celui que vous avez (${dLab(cur.asOf)}). L’utiliser quand même ?`),L('Use the older file','Utiliser l’ancien fichier'),()=>{closeM();go()});return}
 go()}
A.bizimp=()=>{const f=$('#bizfile');if(f){f.value='';f.click()}};
document.addEventListener('change',e=>{const f=e.target;if(!f||f.id!=='bizfile'||!f.files||!f.files[0])return;if(!bizOwner())return;const r=new FileReader();r.onload=()=>bizTake(String(r.result));r.readAsText(f.files[0])});
A.bizwhere=async el=>{const to=el.dataset.w==='device'?'device':'account',from=bizWhere();if(to===from)return;const s=bizGet();
 if(s&&!(await bizPut(s,to)))return;if(s)await bizDrop(from);try{localStorage.setItem(bizWhereKey(),to)}catch(e){}
 toast(to==='device'?L('Studio numbers now stay on this device only.','Les chiffres du Studio restent maintenant sur cet appareil seulement.'):L('Studio numbers are now in your private account row.','Les chiffres du Studio sont maintenant dans votre rangée privée du compte.'));render()};
A.bizdel=()=>confirmM(L('Remove the Studio numbers from MHAP? The Studio app keeps its books; you can import again any time.','Retirer les chiffres du Studio de MHAP ? L’app Studio garde ses livres; vous pouvez importer de nouveau.'),L('Remove','Retirer'),async()=>{closeM();await bizDrop('device');await bizDrop('account');toast(L('Removed.','Retiré.'));render()});
function bizView(){const s=bizGet(),w=bizWhere();
 const head=`<div class="vh"><div><h1>${esc(L('Business','Entreprise'))}</h1><p class="mute">${esc(L('Bridge City Studio at a glance, from the summary file its app makes. Only your login sees this page.','Bridge City Studio en un coup d’œil, d’après le fichier résumé de son app. Seule votre connexion voit cette page.'))}</p></div><div class="row"><button class="btn p" data-a="bizimp">${esc(L('Import Studio summary','Importer le résumé du Studio'))}</button></div></div><input type="file" id="bizfile" accept=".json,application/json" hidden>`;
 const where=`<section class="card" id="bizwhere"><div class="ch"><h2>${esc(L('Where these numbers are kept','Où ces chiffres sont gardés'))}</h2>${s?`<button class="btn sm danger" data-a="bizdel">${esc(L('Remove from MHAP','Retirer de MHAP'))}</button>`:''}</div>
  <div class="seg" role="group" aria-label="${esc(L('Where to keep them','Où les garder'))}"><button data-a="bizwhere" data-w="account" aria-pressed="${w==='account'}">${esc(L('My private account row','Ma rangée privée du compte'))}</button><button data-a="bizwhere" data-w="device" aria-pressed="${w==='device'}">${esc(L('This device only','Cet appareil seulement'))}</button></div>
  <p class="mute sm">${esc(w==='account'?L('Saved in your own account row, which only your login can read. Your phone and PC both see it. Family members never do.','Enregistrés dans votre rangée du compte, que seule votre connexion peut lire. Téléphone et ordinateur la voient. La famille, jamais.'):L('Kept in this browser only and never sent anywhere. Import the file on each device where you want it.','Gardés dans ce navigateur seulement et jamais envoyés. Importez le fichier sur chaque appareil voulu.'))} ${esc(L('Totals only: no client names, contact details or invoices. Not shared with Ask AI.','Totaux seulement : aucun nom de client, coordonnée ni facture. Pas partagé avec Demander à l’IA.'))}</p></section>`;
 if(!s)return head+`<section class="card" id="bizempty"><h2>${esc(L('No Studio numbers yet','Pas encore de chiffres du Studio'))}</h2><p>${esc(L('On your PC, open the Studio app and choose Export for MHAP. Then press Import Studio summary here and pick that file.','Sur votre PC, ouvrez l’app Studio et choisissez Exporter pour MHAP. Puis appuyez sur Importer le résumé du Studio ici et choisissez ce fichier.'))}</p></section>`+where;
 const n=s.now,age=dDiff(s.asOf,TODAY),yr=String(s.ytd.year),tr=s.transfers.filter(t=>t.d.slice(0,4)===yr),draw=sum(tr.filter(t=>t.kind==='to-personal').map(t=>t.amount)),put=sum(tr.filter(t=>t.kind==='to-business').map(t=>t.amount));
 const stale=age>35?`<p class="note" role="status">${esc(L(`These numbers are ${age} days old. Export a new summary from the Studio app.`,`Ces chiffres datent de ${age} jours. Exportez un nouveau résumé depuis l’app Studio.`))}</p>`:'';
 const hero=`<section class="hero" id="bizhero" aria-label="${esc(L('Studio now','Le Studio maintenant'))}"><div><div class="lbl">${esc(L('Business bank','Compte d’entreprise'))}</div><div class="hn">${bm(n.bank)}</div><div class="hc">${esc(L('As of','Au'))} ${esc(dLab(s.asOf))} · ${esc(s.source)}</div></div>
  <div class="hr"><div><div class="lbl">${esc(L('Clients owe','Dû par les clients'))}</div><b>${bm(n.owed)}</b>${n.overdue?`<div class="sub neg">${bm(n.overdue)} ${esc(L('overdue','en retard'))}</div>`:''}</div><div><div class="lbl">${esc(L('PST + GST set aside','TVP + TPS à remettre'))}</div><b>${bm(n.pstOwing+n.gstOwing)}</b></div><div><div class="lbl">${esc(L('Care plans a month','Forfaits par mois'))}</div><b>${bm(n.mrr)}</b></div><div><div class="lbl">${esc(L(yr+' profit','Profit '+yr))}</div><b class="${s.ytd.profit<0?'neg':''}">${bm(s.ytd.profit)}</b></div><div><div class="lbl">${esc(L('Paid to you in '+yr,'Versé à vous en '+yr))}</div><b>${bm(draw)}</b></div></div></section>`;
 const mon=s.months.slice(-12).reverse(),mt=mon.length?`<div class="scroll"><table class="tbl" id="bizmonths"><thead><tr><th>${esc(L('Month','Mois'))}</th><th class="num">${esc(L('Income','Revenus'))}</th><th class="num">${esc(L('Costs','Coûts'))}</th><th class="num">${esc(L('Profit','Profit'))}</th><th class="num">${esc(L('Cash in','Encaissé'))}</th><th class="num">${esc(L('Cash out','Décaissé'))}</th></tr></thead><tbody>${mon.map(m=>`<tr><td>${esc(mLab(m.ym,{month:'short',year:'numeric'}))}</td><td class="num">${bm(m.income)}</td><td class="num">${bm(m.costs)}</td><td class="num${m.profit<0?' neg':''}">${bm(m.profit)}</td><td class="num">${bm(m.cashIn)}</td><td class="num">${bm(m.cashOut)}</td></tr>`).join('')}</tbody></table></div>`:`<p class="mute">${esc(L('No months in this summary.','Aucun mois dans ce résumé.'))}</p>`;
 const fc=s.forecast.length?`<div class="scroll"><table class="tbl" id="bizfc"><thead><tr><th>${esc(L('Month','Mois'))}</th><th class="num">${esc(L('Coming in','Entrées'))}</th><th class="num">${esc(L('Going out','Sorties'))}</th><th class="num">${esc(L('Bank at month end','Solde en fin de mois'))}</th></tr></thead><tbody>${s.forecast.map(m=>`<tr><td>${esc(mLab(m.ym,{month:'short',year:'numeric'}))}</td><td class="num">${bm(m.in)}</td><td class="num">${bm(m.out)}</td><td class="num${m.end<0?' neg':''}">${bm(m.end)}</td></tr>`).join('')}</tbody></table></div><p class="mute sm">${esc(L('From issued invoices, care plans, repeating bills and tax owed. No guessed sales.','D’après les factures émises, forfaits, factures récurrentes et taxes dues. Aucune vente supposée.'))}</p>`:`<p class="mute">${esc(L('No forecast in this summary.','Aucune prévision dans ce résumé.'))}</p>`;
 const cfo=`<section class="card" id="bizcfo"><h2>${esc(L('Virtual CFO','CFO virtuel'))}</h2>${s.findings.length?`<ul class="ins">${s.findings.map(f=>`<li class="${f.level}">${esc(f.text)}</li>`).join('')}</ul>`:`<p class="mute">${esc(L('Nothing flagged.','Rien à signaler.'))}</p>`}</section>`;
 const you=`<section class="card" id="bizyou"><h2>${esc(L('Between you and the Studio','Entre vous et le Studio'))}</h2><div class="list"><div class="li"><span>${esc(L('Paid to your personal account in '+yr,'Versé à votre compte personnel en '+yr))}</span><span class="num">${bm(draw)}</span></div><div class="li"><span>${esc(L('Put into the business in '+yr,'Mis dans l’entreprise en '+yr))}</span><span class="num">${bm(put)}</span></div>${n.personalGap?`<div class="li"><span>${esc(n.personalGap>0?L('The Studio still owes you','Le Studio vous doit encore'):L('You still owe the Studio','Vous devez encore au Studio'))}</span><span class="num">${bm(Math.abs(n.personalGap))}</span></div>`:''}</div><p class="mute sm">${esc(L('These are not added to your personal transactions. Log a draw there yourself when it lands in your account.','Ces montants ne sont pas ajoutés à vos transactions personnelles. Inscrivez un retrait vous-même quand il arrive.'))}</p></section>`;
 return head+stale+hero+`<div class="grid g2"><section class="card"><h2>${esc(L('Last 12 months','12 derniers mois'))}</h2>${mt}</section><section class="card"><h2>${esc(L('Cash ahead','Trésorerie à venir'))}</h2>${fc}</section></div><div class="grid g2">${cfo}${you}</div>`+where}
V.business=()=>bizOwner()?bizView():`<div class="vh"><div><h1>${esc(L('Not available','Non disponible'))}</h1><p class="mute">${esc(L('This page is only for the business owner’s login.','Cette page est réservée à la connexion du propriétaire de l’entreprise.'))}</p></div></div>`;
NICON.business='💼';HK.business='K';_rpNI.business='💼';
/* the menu item exists only for the owner's login */
function bizNav(){const i=NAV.findIndex(n=>n[0]==='business');if(bizOwner()){if(i<0)NAV.splice(Math.max(0,NAV.findIndex(n=>n[0]==='assistant')),0,['business','Business'])}else if(i>=0)NAV.splice(i,1)}
const _nh20=navHTML;navHTML=function(r,rv){bizNav();return _nh20(r,rv)};
/* phone More sheet: add Business to "Plan ahead" for the owner */
const _mo20=A.more;A.more=function(){_mo20.apply(this,arguments);if(!bizOwner())return;const g=$$('#modal .mgrid')[2];if(!g||g.querySelector('[data-k=business]'))return;const r=(location.hash||'').slice(1);
 g.insertAdjacentHTML('beforeend',`<button type="button" data-a="gopage" data-k="business"${r==='business'?' aria-current="page"':''}><span aria-hidden="true">${NICON.business}</span><b>${esc(L('Business','Entreprise'))}</b></button>`)};
window.MHAPBIZ={check:bizCheck,hash:bizHash,canon:bizCanon};
