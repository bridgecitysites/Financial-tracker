/* ---------- Update button: get the newest version of the app and fresh data, in one tap ----------
   It saves anything not yet saved, asks the service worker to update, clears the offline copies, re-downloads
   the app's files past the browser cache, then reloads, which also re-reads your data and family from Supabase.
   The app also checks on its own (on load and whenever you come back to it) and marks the button when a newer
   version is waiting. APPV must match CACHE in sw.js: bump both on every release. */
const APPV='mhap-v21';
const UPD={avail:false,busy:false};
async function swVer(){try{const r=await fetch('sw.js?v='+Date.now(),{cache:'no-store'});if(!r.ok)return null;const m=(await r.text()).match(/CACHE\s*=\s*'([^']+)'/);return m?m[1]:null}catch(e){return null}}
async function updCheck(){if(!/^https?:$/.test(location.protocol))return;const v=await swVer();UPD.avail=!!v&&v!==APPV;paintUpd()}
function paintUpd(){$$('[data-a=appupdate]').forEach(b=>{b.classList.toggle('upnew',UPD.avail);b.disabled=UPD.busy;
 const t=UPD.busy?L('Updating…','Mise à jour…'):UPD.avail?L('Update ready','Mise à jour prête'):L('Update','Mettre à jour');
 b.title=UPD.avail?L('A newer version is ready. Tap to update.','Une nouvelle version est prête. Touchez pour mettre à jour.'):L('Get the newest version and reload your data','Obtenir la dernière version et recharger vos données');
 const s=b.querySelector('.ul');if(s)s.textContent=t})}
A.appupdate=async()=>{if(UPD.busy)return;UPD.busy=true;paintUpd();toast(L('Updating. Saving your changes first…','Mise à jour. Enregistrement de vos changements d’abord…'));
 try{if(mode==='db'){await flush();for(let i=0;i<50&&saving;i++)await new Promise(r=>setTimeout(r,100))}}catch(e){}
 try{const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(reg)await reg.update()}catch(e){}
 try{if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}}catch(e){}
 const files=['./','index.html','config.js','fr.js','themes.css','mhap-effects.css','phone.css','art.js','sw.js','manifest.webmanifest'];
 if(/^https?:$/.test(location.protocol))await Promise.all(files.map(f=>fetch(f,{cache:'reload'}).catch(()=>null)));
 try{sessionStorage.setItem('mhap-updated',APPV)}catch(e){}
 if(window.__noReload){UPD.busy=false;paintUpd();window.__updated=true;return}
 location.reload()};
/* after an update, say so once */
try{const was=sessionStorage.getItem('mhap-updated');if(was){sessionStorage.removeItem('mhap-updated');setTimeout(()=>toast(L(`Up to date (${APPV.replace('mhap-','')}). Your data was reloaded from your account.`,`À jour (${APPV.replace('mhap-','')}). Vos données ont été rechargées depuis votre compte.`)),1200)}}catch(e){}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')updCheck()});
setTimeout(updCheck,4000);setInterval(updCheck,30*60*1000);
/* Setup gets its own Update card, with the version you are on */
function updSetup(r){if(r!=='setup'||$('#updset'))return;const v=$('#view');if(!v)return;const h=v.querySelector('.vh');
 const card=`<section class="card" id="updset"><h2>${esc(L('App updates','Mises à jour'))}</h2><p>${esc(L('You are on version','Vous utilisez la version'))} <b>${esc(APPV.replace('mhap-',''))}</b>. <span class="mute">${esc(L('Update saves your changes, gets the newest version and reloads your data.','Mettre à jour enregistre vos changements, obtient la dernière version et recharge vos données.'))}</span></p>
 <p><button type="button" class="btn p upd" data-a="appupdate">⟳ <span class="ul">${esc(L('Update','Mettre à jour'))}</span></button></p></section>`;
 if(h)h.insertAdjacentHTML('afterend',card);else v.insertAdjacentHTML('afterbegin',card)}
const _upD2=decor2;decor2=function(r){_upD2(r);updSetup(r);paintUpd()};
