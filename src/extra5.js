/* ---------- Art pack: SVG art from assets/ (packed into art.js), sounds, ripples and rank effects ---------- */
const ARTS=window.MHAP_ART||{};
const _artc={};
/* an inline copy of one piece of art; cls adds classes to the root, attrs adds raw attributes (e.g. position when nested) */
function artSvg(k,cls,attrs){const key=k+'|'+(cls||'')+'|'+(attrs||'');if(_artc[key])return _artc[key];const s=ARTS[k];if(!s)return'';
 return _artc[key]=s.replace(/<svg\b([^>]*)>/,(m,a)=>{a=a.replace(/\s(?:width|height)="[^"]*"/g,'');if(cls){if(/\sclass="/.test(a))a=a.replace(/class="([^"]*)"/,(mm,c)=>`class="${c} ${cls}"`);else a+=` class="${cls}"`}return`<svg${a}${attrs?' '+attrs:''} aria-hidden="true" focusable="false">`})}
[['day','av-day'],['night','av-night'],['donna','av-donna'],['prio','av-prio'],['prioR','av-prio-r']].forEach(([k,a])=>{if(ARTS[a])AVSVG[k]=artSvg(a)});

/* Aniki medal: the art, with the progress stars on an arc above it */
function artMedal(i,stars){const st=Array.from({length:5},(_,k)=>{const a=(-140+k*25)*Math.PI/180,x=40+37*Math.cos(a),y=46+37*Math.sin(a);return`<path d="M${x.toFixed(1)} ${(y-4.2).toFixed(1)}l1.2 2.7 2.9.3-2.2 1.9.7 2.9-2.6-1.6-2.6 1.6.7-2.9-2.2-1.9 2.9-.3z" fill="${k<stars?'#e8c25a':'#2a2b2e'}" stroke="#000" stroke-width=".6"/>`}).join('');
 return`<svg viewBox="0 0 80 88" aria-hidden="true">${st}${artSvg('md'+i,'','x="10" y="16" width="60" height="60"')}</svg>`}

/* Donna tree: the five-stage scene, with the fruits you have earned hung on the canopy */
function artTree(st){const{si,fr,crop}=st,T=TREE[si],b=T.art;let s=artSvg('tree','tsvg').replace(/data-stage="\d"/,`data-stage="${b}" data-n="${si}"`);
 if(crop)s=s.replace(/viewBox="[^"]*"/,'viewBox="70 6 220 174"');
 const E=[0,0,[180,92,26,15],[180,66,52,34],[180,36,104,15]][b>=5?4:b-1]||0,S=[0,0,9,12,14][b-1];
 let fx='';
 if(b>=3&&E){const FP=[[-.55,-.2],[.5,-.35],[-.15,-.62],[.2,.15],[-.62,.25],[.62,.18],[0,-.15],[-.3,.45],[.35,.5]];
  fx=`<g class="fruits">${FRUITS.map((_,i)=>fr[i]&&ARTS['fr'+i]?`<g class="fruit">${artSvg('fr'+i,'',`x="${(E[0]+FP[i][0]/.8*E[2]-S/2).toFixed(1)}" y="${(E[1]+FP[i][1]/.8*E[3]-S/2).toFixed(1)}" width="${S}" height="${S}"`)}</g>`:'').join('')}</g>`}
 const OV={1:'<g class="troots" fill="none" stroke="#5a3a1c" stroke-width="2.4" stroke-linecap="round"><path d="M180 160c-4 6-12 9-21 12M180 160c1 8-1 13-3 19M180 160c6 6 15 9 24 11M176 165c-6 3-9 7-12 12"/></g>',
  3:'<g class="tleaf" fill="#6aa83a" stroke="#2f6a1e" stroke-width=".8"><ellipse cx="167" cy="120" rx="10" ry="4.6" transform="rotate(-28 167 120)"/><ellipse cx="192" cy="116" rx="10" ry="4.6" transform="rotate(28 192 116)"/></g>',
  6:'<g class="tbloom">'+[[150,52],[168,38],[196,34],[214,50],[160,70],[184,60],[206,72],[176,82],[226,64],[140,66],[190,48],[172,56]].map(([x,y],k)=>`<g transform="translate(${x} ${y})"><circle r="3.1" fill="#fff6c8" stroke="#e5a800" stroke-width=".9"/><circle r="1.1" fill="#f2b705"/></g>`).join('')+'</g>',
  10:'<g class="tgold">'+[[120,40],[240,36],[100,70],[262,66],[150,22],[210,18],[132,92],[236,94]].map(([x,y],k)=>`<path transform="translate(${x} ${y})" d="M0-4 1-1 4 0 1 1 0 4-1 1-4 0-1-1z" fill="#ffd84a" opacity=".9" style="animation:mhTwinkle ${2+k*.3}s ease-in-out ${k*.25}s infinite alternate"/>`).join('')+'</g>'};
 const pre=si===10?'<circle class="tglow" cx="180" cy="48" r="92" fill="#ffd84a" opacity=".2"/>':'';
 const i0=s.indexOf('<g id="stage-1"'),i1=s.indexOf('<metadata');
 if(i0>0&&i1>i0)s=s.slice(0,i0)+`<g class="tgrow" transform="translate(180 158) scale(${T.sc||1}) translate(-180 -158)">${pre}`+s.slice(i0,i1)+(OV[si]||'')+fx+'</g>'+s.slice(i1);
 return s}

/* ---------- Sounds (per device; off switch and volume in Setup > Appearance) ---------- */
const SND={on:true,vol:.6,c:{}};
try{SND.on=localStorage.getItem('mhap-snd')!=='0';const v=parseFloat(localStorage.getItem('mhap-snd-vol'));if(v>=0&&v<=1)SND.vol=v}catch(e){}
function snd(k){if(!SND.on||!(SND.vol>0))return;try{let a=SND.c[k];if(!a){a=SND.c[k]=new Audio('assets/sounds/'+k+'.mp3');a.preload='auto'}a.volume=SND.vol;a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function sndTest(){snd({day:'coin-in',night:'drone-ping',aniki:'aniki-gold',rapho:'rapho-coin',prio:'prio-tape-click',donna:'donna-dove'}[curTheme()]||'coin-in')}
A.sndtest=()=>sndTest();
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.snd==='on'){SND.on=t.checked;try{localStorage.setItem('mhap-snd',SND.on?'1':'0')}catch(x){}if(SND.on)sndTest()}});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.snd==='vol'){SND.vol=Math.max(0,Math.min(1,+t.value/100));try{localStorage.setItem('mhap-snd-vol',String(SND.vol))}catch(x){}}});
const soundCard=()=>`<h3>${L('Sounds','Sons')}</h3><div class="sndset"><label class="sndc"><input type="checkbox" data-snd="on"${SND.on?' checked':''}> ${L('Play the theme sounds','Jouer les sons du thème')}</label><label class="sndv">${L('Volume','Volume')} <input type="range" min="0" max="100" step="5" value="${Math.round(SND.vol*100)}" data-snd="vol"></label><button type="button" class="btn sm" data-a="sndtest">🔊 ${L('Hear a sound','Écouter un son')}</button><button type="button" class="btn sm" data-a="avtest">🗣 ${L('Test the voice','Tester la voix')}</button></div><p class="mute sm">${L('Short sounds for coins, ranks, blessings and the like. They play only on this device.','De courts sons pour les pièces, les rangs, les bénédictions et le reste. Ils jouent seulement sur cet appareil.')}</p>`;
/* a saved entry: coin, drone ping or tape click (Aniki has its own gold sounds) */
const entrySnd=()=>{const t=curTheme();if(t==='aniki'||t==='rapho')return;snd({day:'coin-in',night:'drone-ping',prio:'prio-tape-click',donna:'coin-in'}[t]||'coin-in')};
const _viok2=A.viok;A.viok=()=>{const n=S.tx.length;_viok2();if(S.tx.length>n)entrySnd()};
const _ftx2=FM.tx;FM.tx=(fd,f)=>{const n=S.tx.length;_ftx2(fd,f);if(S.tx.length>n)entrySnd()};

/* ---------- Click ripples in the three themes ---------- */
document.addEventListener('pointerdown',e=>{if(reduced()||!(isT('aniki')||isT('prio')||isT('donna')||isT('rapho')))return;const d=document.createElement('i');d.className='crip';d.setAttribute('aria-hidden','true');d.setAttribute('data-notr','');d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),700)},true);

/* ---------- Donna: Amen bloom, fruit bloom, blessing sounds ---------- */
function amenFx(){snd('donna-amen');if(reduced())return;const d=document.createElement('div');d.className='amen-bloom go';d.setAttribute('aria-hidden','true');d.setAttribute('data-notr','');document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
A.amen=()=>{amenFx();closeM()};
function dFx(first,fresh){const fr=(fresh||[]).filter(b=>b.c);snd(fr.length?'donna-fruit-unlock':'donna-dove');if(!reduced())fr.forEach(b=>{const el=$(`.fruitb[data-k="${b.k}"]`);if(el){el.classList.add('bloom');setTimeout(()=>el.classList.remove('bloom'),1600)}})}

/* ---------- Prio: ceremony sounds ---------- */
function vFx(ti,first,rv){snd(first&&ti===0?'prio-heartbeat':'prio-piano-flourish');if(rv){setTimeout(()=>snd('prio-tray-drop'),700);setTimeout(()=>snd('prio-piano-slam'),1300)}}

/* ---------- Aniki: the medal is forged anew on a rank up ---------- */
const aRankIdx=()=>{const rf=rankStat();return rf?rkPos(rf.f,RANKS.length).i:aRankNow()};
function aCheck(){if(!GT()||mode!=='db'||!UID||SEL!==CUR||!$('#modal').hidden)return;const rp=isT('rapho'),k='mhap-arank-'+(rp?'r-':'')+UID,i=rp?rpIdx():aRankIdx(),RK=rp?RPR:RANKS;let prev=null;try{prev=localStorage.getItem(k)}catch(e){}try{localStorage.setItem(k,String(i))}catch(e){}
 if(prev===null||!(i>+prev))return;snd(GSN('up'));if(rp&&i>=6&&+prev<6){/* waking the Sun form plays the Set Sail opening instead */}else announce(L('RANK UP','MONTÉE DE RANG'),L(RK[i][0],RK[i][1]),true);const m=$('.medal');if(m&&!reduced()){m.classList.add('fx-rankup');setTimeout(()=>m.classList.remove('fx-rankup'),1400)}}
