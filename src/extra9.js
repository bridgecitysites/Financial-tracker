/* ---------- Rapho, part two: the manga page, the two drawing styles, the moon leap, the crest ----------
   Blade form is drawn the hard way (cut frames, lightning, green flame); Sun form is drawn the soft way
   (squash and stretch, cloud puffs, a shouted word). Money going out gets the Blade treatment, money kept
   gets the Sun. Everything here is our own art and our own drum pattern. */

/* --- the crest figure: the pack's own drummer, or a picture the owner points us at --- */
let RSIL='';try{RSIL=localStorage.getItem('mhap-rapho-sil')||''}catch(e){}
const rsOwn=()=>(RSIL||'').trim();
const _svgIn=s=>String(s||'').replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
function rsFig(cls){const u=rsOwn();
 if(u)return`<img class="rs-img ${esc(cls||'')}" src="${esc(u)}" alt="" aria-hidden="true">`;
 return ARTS['rp-sil']?artSvg('rp-sil',('rs-sil '+(cls||'')).trim()):
  `<svg viewBox="0 0 200 200" class="rs-sil ${esc(cls||'')}" aria-hidden="true"><circle cx="100" cy="94" r="42" fill="currentColor"/><circle cx="138" cy="48" r="16" fill="currentColor"/></svg>`}
function rsBrand(){const u=rsOwn();
 const fig=u?`<image href="${esc(u)}" x="4.5" y="4.5" width="19" height="19" preserveAspectRatio="xMidYMid meet"/>`
  :`<g transform="translate(2.4 3.2) scale(.116)" style="color:#1b0b3a">${_svgIn(ARTS['rp-sil']||'')}</g>`;
 return`<defs><radialGradient id="rbm" cx=".36" cy=".32" r=".82"><stop offset="0" stop-color="#fffdf4"/><stop offset=".68" stop-color="#efe6ff"/><stop offset="1" stop-color="#bfa4f5"/></radialGradient></defs>`+
  `<circle cx="14" cy="14" r="13.1" fill="url(#rbm)" stroke="#2a1450" stroke-width="1.3"/>`+
  `<circle cx="18.8" cy="8.6" r="2" fill="#cdb8ff" opacity=".6"/><circle cx="8.4" cy="17.8" r="1.4" fill="#cdb8ff" opacity=".5"/>`+
  `<g class="rb-fig">${fig}</g>`}
function rsPaintBrand(){BRAND.rapho=rsBrand();if(curTheme()==='rapho')paintBrand()}

/* the manga page itself (panel gutters and screentone) is pure CSS in themes.css, keyed on
   [data-mode=rapho] and html.rp-sun, so it cannot disturb the layout or stacking of the app. */

/* --- the two drawing styles --- */
let RFX='both';try{RFX=localStorage.getItem('mhap-rapho-fx')||'both'}catch(e){}
const RFXN={both:['Both','Les deux'],blade:['Blade only','Lame seulement'],sun:['Sun only','Soleil seulement']};
const rsStyle=k=>RFX==='blade'?'blade':RFX==='sun'?'sun':(k==='joy'?'sun':'blade');
const RWORD={blade:['ZAN!','KRAK!','SHNK!','THUD!'],sun:['POMF!','BOING!','TADA!','WHEE!']};
function rsLayer(){let l=$('#rpfx');if(!l){l=document.createElement('div');l.id='rpfx';l.setAttribute('data-notr','');l.setAttribute('aria-hidden','true');document.body.appendChild(l)}return l}
let _rsLast=0;
/* kind: 'joy' for money kept or earned, 'hit' for money going out. el is what the beat lands on. */
function rpFx(kind,el){
 if(curTheme()!=='rapho'||reduced())return;
 const now=Date.now();if(now-_rsLast<700)return;_rsLast=now;            /* one beat at a time: never a strobe */
 const st=rsStyle(kind),l=rsLayer(),ws=RWORD[st],word=ws[Math.floor(Math.random()*ws.length)];
 const r=el&&el.getBoundingClientRect?el.getBoundingClientRect():null;
 const cx=r&&r.width?r.left+r.width/2:innerWidth/2,cy=r&&r.height?r.top+r.height/2:innerHeight*.38;
 if(st==='blade'){
  const d=document.createElement('div');d.className='rp-hit';
  d.innerHTML='<svg viewBox="0 0 120 120" preserveAspectRatio="none"><path class="rh-bolt" d="M74 2 46 50h20L38 118l46-74H62z"/>'+
   '<path class="rh-slash" d="M-8 92 128 24"/><path class="rh-slash s2" d="M-8 54 128 100"/></svg><i class="rh-flame"></i>';
  l.appendChild(d);setTimeout(()=>d.remove(),620);
 }else{
  const d=document.createElement('div');d.className='rp-pomf';d.style.left=cx+'px';d.style.top=cy+'px';
  d.innerHTML='<i></i><i></i><i></i><i></i>';l.appendChild(d);setTimeout(()=>d.remove(),760);
  if(el&&el.classList){el.classList.remove('rp-squash');void el.offsetWidth;el.classList.add('rp-squash');setTimeout(()=>el.classList.remove('rp-squash'),560)}
 }
 const b=document.createElement('b');b.className='rp-word '+st;b.textContent=word;
 b.style.left=Math.max(56,Math.min(innerWidth-56,cx))+'px';b.style.top=Math.max(52,cy-26)+'px';
 l.appendChild(b);setTimeout(()=>b.remove(),940)}

/* --- the moon leap: he crosses the sky overhead while the drums come up --- */
function rpLeap(done){
 const fin=()=>{try{done&&done()}catch(e){}};
 if(curTheme()!=='rapho'||$('#rpleap')){fin();return}
 if(reduced()){snd('rapho-drums');fin();return}
 const o=document.createElement('div');o.id='rpleap';o.setAttribute('data-notr','');o.setAttribute('role','presentation');
 o.innerHTML=`<i class="rl-sky"></i><i class="rl-moon"></i><i class="rl-star a"></i><i class="rl-star b"></i><i class="rl-star c"></i>`+
  `<div class="rl-fig">${rsFig('rl-sil')}</div>`+
  `<p class="rl-cap">${esc(L('The drums of liberation','Les tambours de la libération'))}</p>`+
  `<button type="button" class="rl-skip">${esc(L('Skip','Passer'))}</button>`;
 document.body.appendChild(o);snd('rapho-drums');
 const t=setTimeout(close,2400);let gone=false;
 function close(){if(gone)return;gone=true;clearTimeout(t);
  try{const a=SND.c['rapho-drums'];if(a){a.pause();a.currentTime=0}}catch(e){}
  o.classList.add('out');setTimeout(()=>{o.remove();fin()},280);
  document.removeEventListener('keydown',key,true)}
 function key(e){if(e.key==='Escape'||e.key===' '||e.key==='Enter'){e.preventDefault();close()}}
 o.addEventListener('click',close);document.addEventListener('keydown',key,true)}

/* --- when the leap plays: changing into the theme, waking the Sun form, and once a day --- */
const _rsSet=setTheme;setTheme=function(m){const was=curTheme();_rsSet(m);
 if(m==='rapho'&&was!=='rapho')rsLeapDaily(160)};
function rsSunWatch(){if(curTheme()!=='rapho'||mode!=='db'||!UID)return;
 const k='mhap-rapho-sun-'+UID,sun=rphForm()==='sun';let seen=false;
 try{seen=localStorage.getItem(k)==='1'}catch(e){}
 if(sun&&!seen){try{localStorage.setItem(k,'1')}catch(e){}setTimeout(()=>rpLeap(),260)}
 else if(!sun&&seen){try{localStorage.removeItem(k)}catch(e){}}}
/* The leap is a moment, not a toll gate: it plays once a calendar day, whether that is the first
   time you open the app or the first time you pick the theme. Waking the Sun form and the button
   in Setup both play it regardless. */
function rsSeenToday(mark){try{const k='mhap-rapho-day',d=new Date().toISOString().slice(0,10);
 if(localStorage.getItem(k)===d)return true;if(mark)localStorage.setItem(k,d);return false}catch(e){return true}}
function rsLeapDaily(wait){if(curTheme()!=='rapho'||rsSeenToday(true))return;setTimeout(()=>rpLeap(),wait||440)}

/* --- Setup: which style to draw in, and your own crest picture --- */
function rsSetup(r){if(r!=='setup'||curTheme()!=='rapho')return;const ap=$('#appear');if(!ap||$('.rpset'))return;
 ap.insertAdjacentHTML('beforeend',`<div data-notr class="rpset"><h3>${esc(L('Rapho motion','Mouvement Rapho'))}</h3>
  <p class="hint">${esc(L('Blade cuts: hard frames, lightning and green flame when money goes out. Sun: bounce, cloud puffs and a shout when you keep or earn.','Lame : images nettes, éclairs et flamme verte quand l’argent sort. Soleil : rebond, bouffées de nuage et un cri quand vous gardez ou gagnez.'))}</p>
  <div class="row">${['both','blade','sun'].map(k=>`<button type="button" class="btn sm${RFX===k?' p':''}" data-a="rpfxset" data-k="${k}">${esc(L(RFXN[k][0],RFXN[k][1]))}</button>`).join('')}</div>
  <h3>${esc(L('Moon leap figure','Personnage du saut de lune'))}</h3>
  <p class="hint">${esc(L('The moon leap uses our drummer. Point this at a file in your assets folder to use your own figure instead.','Le saut de lune utilise notre tambour. Indiquez ici un fichier de votre dossier assets pour utiliser votre propre personnage.'))}</p>
  <label class="rpsil"><span>${esc(L('Image path','Chemin de l’image'))}</span><input type="text" id="rpsilin" value="${esc(rsOwn())}" placeholder="assets/brand/my-figure.png" spellcheck="false"></label>
  <div class="row"><button type="button" class="btn sm p" data-a="rpsilsave">${esc(L('Use this picture','Utiliser cette image'))}</button><button type="button" class="btn sm" data-a="rpsilclear">${esc(L('Back to ours','Revenir au nôtre'))}</button><button type="button" class="btn sm" data-a="rpleaptest">${esc(L('Play the moon leap','Jouer le saut de lune'))}</button></div>
  <div class="rpprev">${rsFig('rs-prev')}</div></div>`)}
A.rpfxset=el=>{RFX=el.dataset.k;try{localStorage.setItem('mhap-rapho-fx',RFX)}catch(e){}
 $$('.rpset [data-a=rpfxset]').forEach(b=>b.classList.toggle('p',b.dataset.k===RFX));
 rpFx(RFX==='blade'?'hit':'joy',$('.rpset'))};
A.rpsilsave=()=>{const v=($('#rpsilin')||{}).value||'';RSIL=v.trim();
 try{RSIL?localStorage.setItem('mhap-rapho-sil',RSIL):localStorage.removeItem('mhap-rapho-sil')}catch(e){}
 rsPaintBrand();const p=$('.rpprev');if(p)p.innerHTML=rsFig('rs-prev');
 toast(RSIL?L('Using your picture','Votre image est utilisée'):L('Back to our drummer','Retour à notre tambour'))};
A.rpsilclear=()=>{RSIL='';try{localStorage.removeItem('mhap-rapho-sil')}catch(e){}
 const i=$('#rpsilin');if(i)i.value='';rsPaintBrand();const p=$('.rpprev');if(p)p.innerHTML=rsFig('rs-prev');
 toast(L('Back to our drummer','Retour à notre tambour'))};
A.rpleaptest=()=>rpLeap();

/* --- hooks: paint the page, and let the beats land on the right things --- */
const _rsD2=decor2;decor2=function(r){_rsD2(r);rsPaintBrand();rsSetup(r);rsSunWatch();if(mode==='db')rsLeapDaily()};
/* What a new row is worth to you. tB is already signed: money in is positive, money out negative.
   Money moved into savings is stored as money out, but it is money kept, so it counts up here. */
const rsVal=t=>{try{const v=tB(t);return cOf(t.cat).group==='savings'?Math.abs(v):v}catch(e){return-1}};
/* entrySnd already stands aside for Rapho, so the beat brings its own sound with it. We work out
   what arrived by diffing ids, because the list is kept in date order and a new row rarely lands
   last. If the batch leaves you up it is a Sun beat, and if it leaves you down it is a Blade beat. */
const _rsIds=()=>new Set(S.tx.map(t=>t.id));
function rsBeatFrom(before){if(curTheme()!=='rapho')return;
 const add=S.tx.filter(t=>!before.has(t.id));if(!add.length)return;
 const k=add.reduce((s,t)=>s+rsVal(t),0)>0?'joy':'hit';
 snd(k==='joy'?'rapho-coin':'rapho-click');rpFx(k,$('#view .card')||$('#view'))}
const _rsViok=A.viok;A.viok=(...a)=>{const b=_rsIds();_rsViok(...a);setTimeout(()=>rsBeatFrom(b),40)};
const _rsTx=FM.tx;FM.tx=(fd,f)=>{const b=_rsIds();_rsTx(fd,f);setTimeout(()=>rsBeatFrom(b),40)};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.brand');
 if(b&&curTheme()==='rapho'){const g=$('.brand .rb-fig');if(g&&!reduced()){g.classList.remove('hop');void g.getBoundingClientRect();g.classList.add('hop');setTimeout(()=>g.classList.remove('hop'),620)}}},true);
