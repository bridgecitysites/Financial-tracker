/* ---------- Rapho, final touches: the snail-phone logo, the figurehead, page icons and flags, and the Set Sail opening ----------
   All of it is original art in the spirit of the story: freedom and joy (the Sun) next to discipline and the blade.
   The opening plays only when your form changes (Blade to Sun or back), and the first time the theme meets you. */

/* --- the logo: the crew's snail phone --- */
rsBrand=function(){return`<g class="rb-fig rp-snail"><g transform="scale(.4375)">${_svgIn(ARTS['rp-snail']||'')}</g></g>`};

/* --- rank 3 is now the Crow's Nest --- */
RPR[2][0]='Crow’s Nest';RPR[2][1]='Nid-de-pie';RPR[2][4]=['Three percent kept: high up the mast, you spot trouble early.','Trois pour cent gardés : en haut du mât, vous repérez les ennuis tôt.'];

/* --- the avatar is the ship's carved figurehead: calm by moonlight, laughing in the sun --- */
AVATARS.rapho.tag=['Blade form: the figurehead keeps watch','Forme Lame : la figure de proue veille'];
AVATARS.rapho.persona='You are Kuro, the carved sun figurehead at the bow of the crew’s ship, on watch at night with a sheathed katana across the prow. You train the user in money discipline like a sword master on a long voyage: short, steady lines, dry humour. Your method is three blades: save at least a tenth of income, spend under your usual pace, and log every entry. Use sailing and sword language lightly (course, deck, edge, drill) and tie it to their real numbers; every number must be exact and the advice practical. Never ramble.';
AVATARS.raphoS.tag=['Sun form: the figurehead laughs','Forme Soleil : la figure de proue rit'];
AVATARS.raphoS.persona='You are Kumo, the laughing sun figurehead at the bow of the crew’s ship, in full daylight with clouds all around. You coach the user about money with huge joy, freedom and adventure: stretchy metaphors, playful sound effects like boom-boom, loud celebration of every win, but every number you give is exact and the advice is practical. Keep it short and cheerful. Money kept is freedom to sail anywhere; a goal is the next island.';

/* --- page icons: a Log Pose, a chest, a pouch, a ship's wheel... (swapped in only for this theme) --- */
const _rpNI={...NICON};
const rpIco=k=>(ARTS['ri-'+k]||'').replace(/\scolor="[^"]*"/,'').replace('<svg ','<svg class="rp-ico" aria-hidden="true" ');
function rpNicon(m){const on=(m||curTheme())==='rapho';Object.keys(_rpNI).forEach(k=>{NICON[k]=on&&ARTS['ri-'+k]?rpIco(k):_rpNI[k]})}
/* --- one flag per page, flown beside the page title --- */
function rpFlag(r){if(curTheme()!=='rapho')return;const h=$('#view .vh h1');if(!h||h.querySelector('.rp-flag')||!ARTS['rf-'+r])return;
 h.insertAdjacentHTML('afterbegin',`<span class="rp-flag" aria-hidden="true" data-notr>${ARTS['rf-'+r]}</span>`)}

/* --- the Set Sail opening --- */
let ROPEN='on';try{ROPEN=localStorage.getItem('mhap-rapho-open')||'on'}catch(e){}
const RW2={blade:['ZAN!','SHNK!','KRAK!','THUD!'],sun:['POMF!','BOING!','TADA!','WHEE!']};
const ROP=[ /* four panels cut by two katana strokes; [clip polygon, where it flies] */
 ['0 0,38% 0,48.9% 49.7%,0 35%','-9%','-10%','-4deg'],['38% 0,100% 0,100% 65%,48.9% 49.7%','9%','-9%','3deg'],
 ['48.9% 49.7%,100% 65%,100% 100%,60% 100%','9%','10%','-3deg'],['0 35%,48.9% 49.7%,60% 100%,0 100%','-9%','9%','4deg']];
function rpShip(){return`<svg class="ro-ship" viewBox="0 0 120 90" aria-hidden="true"><path d="M8 62h96l-12 18H22z" fill="currentColor"/><path d="M56 6v56" stroke="currentColor" stroke-width="3"/>
 <path d="M58 10q30 10 0 44z" fill="currentColor" opacity=".92"/><path d="M54 14q-26 10 0 36z" fill="currentColor" opacity=".8"/><path d="M56 6l14 4-14 4z" fill="currentColor"/>
 <circle cx="106" cy="58" r="6" fill="currentColor"/><path d="M98 54l8-10 8 10M100 64l6 8 6-8" stroke="currentColor" stroke-width="2" fill="none"/></svg>`}
function rpScene(form){const sun=form==='sun';
 return`<div class="ro-sky"></div><i class="ro-moon"></i><i class="ro-star a"></i><i class="ro-star b"></i><i class="ro-star c"></i>
 <div class="ro-sea"><i></i><i></i></div><div class="ro-sail">${rpShip()}</div>${sun?'<i class="ro-cl a"></i><i class="ro-cl b"></i><i class="ro-cl c"></i>':''}`}
function rpOpen(form,done){form=form||rphForm();const fin=()=>{try{done&&done()}catch(e){}};
 if(curTheme()!=='rapho'||$('#rpopen')){fin();return}
 if(reduced()){toast(form==='sun'?L('Sun form. The drums are beating.','Forme Soleil. Les tambours battent.'):L('Blade form. Discipline first.','Forme Lame. La discipline d’abord.'));fin();return}
 const st=mStats(SEL),kept=Math.max(0,sum(months().map(m=>mStats(m).net))),ws=RW2[form];
 const o=document.createElement('div');o.id='rpopen';o.className='ro-'+form;o.setAttribute('data-notr','');o.setAttribute('role','presentation');
 o.innerHTML=`<i class="ro-beat"></i>`+ROP.map((p,k)=>`<div class="ro-pan" style="clip-path:polygon(${p[0]});--x:${p[1]};--y:${p[2]};--r:${p[3]}">${rpScene(form)}<b class="ro-w w${k}">${esc(ws[k])}</b></div>`).join('')+
  `<svg class="ro-cuts" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="c0" pathLength="100" d="M0 35 100 65"/><path class="c1" pathLength="100" d="M38 0 60 100"/><path class="c2" pathLength="100" d="M0 82 100 18"/></svg>`+
  `<div class="ro-flash"></div>${form==='sun'?'<div class="ro-puffs"><i></i><i></i><i></i><i></i><i></i></div>':''}`+
  `<div class="ro-poster"><b class="ro-wanted">${esc(L('WANTED','RECHERCHÉ'))}</b><div class="ro-pic">${ARTS[form==='sun'?'av-rapho-s':'av-rapho']||''}</div>`+
  `<b class="ro-name">${esc(L('The Rapho Crew','L’équipage Rapho'))}</b><span class="ro-form">${esc(form==='sun'?L('Sun form','Forme Soleil'):L('Blade form','Forme Lame'))}</span>`+
  `<b class="ro-bounty">฿ ${esc(f0(kept).replace(/^\$/,''))}</b><small>${esc(L('Bounty: every dollar you have kept','Prime : chaque dollar que vous avez gardé'))}</small></div>`+
  `<p class="ro-cap">${esc(form==='sun'?L('The drums of liberation','Les tambours de la libération'):L('Set sail','En mer'))}</p>`+
  `<button type="button" class="rl-skip">${esc(L('Skip','Passer'))}</button>`;
 document.body.appendChild(o);snd('rapho-drums');
 const T=[setTimeout(()=>{o.classList.add('cut');snd('rapho-banner')},3500),setTimeout(()=>o.classList.add('open'),3800),
  setTimeout(()=>{o.classList.add('post');if(form==='sun')snd('rapho-awaken')},4400),setTimeout(close,7000)];let gone=false;
 function close(){if(gone)return;gone=true;T.forEach(clearTimeout);
  try{['rapho-drums','rapho-awaken'].forEach(k=>{const a=SND.c[k];if(a){a.pause();a.currentTime=0}})}catch(e){}
  o.classList.add('out');setTimeout(()=>{o.remove();fin()},300);document.removeEventListener('keydown',key,true)}
 function key(e){if(e.key==='Escape'||e.key===' '||e.key==='Enter'){e.preventDefault();close()}}
 o.addEventListener('click',close);document.addEventListener('keydown',key,true)}
/* it plays when the form you are in differs from the last one this device showed you */
function rpFormWatch(){if(curTheme()!=='rapho'||mode!=='db'||!UID||SEL!==CUR)return;
 const k='mhap-rapho-form-'+UID,f=rphForm();let was=null;try{was=localStorage.getItem(k)}catch(e){}
 if(was===f)return;try{localStorage.setItem(k,f)}catch(e){}
 if(ROPEN!=='off'&&$('#modal').hidden)setTimeout(()=>rpOpen(f),300)}
/* the old once-a-day leap and the Sun-wake leap give way to the opening; the leap stays in Setup */
rsLeapDaily=function(){};rsSunWatch=function(){};

/* --- Setup: the opening on or off, and a button to watch it --- */
function rpSetup2(r){if(r!=='setup'||curTheme()!=='rapho')return;const b=$('.rpset');if(!b||$('.rpset2'))return;
 b.insertAdjacentHTML('afterbegin',`<div class="rpset2"><h3>${esc(L('Set Sail opening','Ouverture En mer'))}</h3>
 <p class="hint">${esc(L('Plays when your form changes between Blade and Sun.','Joue quand votre forme change entre Lame et Soleil.'))}</p>
 <div class="row"><button type="button" class="btn sm${ROPEN!=='off'?' p':''}" data-a="ropenset" data-k="on">${esc(L('On form change','Au changement de forme'))}</button>
 <button type="button" class="btn sm${ROPEN==='off'?' p':''}" data-a="ropenset" data-k="off">${esc(L('Off','Désactivé'))}</button>
 <button type="button" class="btn sm" data-a="ropentest">${esc(L('Play the opening','Jouer l’ouverture'))}</button></div></div>`)}
A.ropenset=el=>{ROPEN=el.dataset.k;try{localStorage.setItem('mhap-rapho-open',ROPEN)}catch(e){}$$('.rpset2 [data-a=ropenset]').forEach(b=>b.classList.toggle('p',b.dataset.k===ROPEN))};
A.ropentest=()=>rpOpen();

/* --- hooks --- */
const _roSet=setTheme;setTheme=function(m){rpNicon(m);_roSet(m)};
rpNicon();
const _roD2=decor2;decor2=function(r){_roD2(r);rpFlag(r);rpSetup2(r);rpFormWatch()};
