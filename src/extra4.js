/* ---------- Rank tracking: each person chooses what moves their rank ---------- */
const relGold=()=>sum(S.accounts.filter(a=>a.type==='savings').map(aBase))+sum(S.goals.filter(g=>!g.acct).map(g=>+g.saved||0));
const RMODES=[
 {k:'auto',ic:'🎮',n:['The game’s own rules','Les règles du jeu'],d:['Every good money habit counts, the way each theme was built.','Chaque bonne habitude compte, comme chaque thème a été conçu.']},
 {k:'goal',ic:'🎯',n:['A savings goal I set','Un objectif d’épargne que je fixe'],d:['Pick an amount and a date. The gauge fills as you put money aside, so a bigger goal fills more slowly. Reach the goal, reach the top rank.','Choisissez un montant et une date. La jauge se remplit à mesure que vous mettez de l’argent de côté : un plus gros objectif se remplit plus lentement. Objectif atteint, rang suprême atteint.']},
 {k:'saved',ic:'🏦',n:['My savings balance','Mon solde d’épargne'],d:['What is in your savings accounts and goals right now. Spending from savings moves you back down.','Ce qui se trouve dans vos comptes d’épargne et vos objectifs en ce moment. Puiser dans l’épargne vous fait redescendre.']},
 {k:'kept',ic:'💰',n:['Total money kept','Total de l’argent gardé'],d:['Everything you earned minus everything you spent since you started tracking.','Tout ce que vous avez gagné moins tout ce que vous avez dépensé depuis le début du suivi.']},
 {k:'worth',ic:'📈',n:['Net worth','Valeur nette'],d:['Everything you own minus everything you owe. Paying down debt counts too.','Tout ce que vous possédez moins tout ce que vous devez. Rembourser une dette compte aussi.']},
 {k:'rate',ic:'📊',n:['This month’s savings rate','Taux d’épargne du mois'],d:['The share of this month’s income you kept. Starts fresh each month.','La part du revenu du mois que vous avez gardée. Repart à zéro chaque mois.']},
 {k:'budget',ic:'🧾',n:['Months under budget','Mois sous le budget'],d:['Each finished month you spend less than your budget moves you up.','Chaque mois terminé sous votre budget vous fait monter.']}];
const RDEF={saved:10000,kept:10000,worth:50000,rate:.4,budget:12};
const rkFmt=(k,v)=>k==='rate'?pct(v):k==='budget'?L(`${Math.round(v)} months`,`${Math.round(v)} mois`):f0(v);
const clamp01=x=>Math.max(0,Math.min(1,x||0));
function rkStatFor(c){c=c||{};const k=c.mode||'auto';if(k==='auto'||!RMODES.some(m=>m.k===k))return null;
 if(k==='goal'){const g=c.goal&&S.goals.find(x=>x.id===c.goal);let v,top,by,start=c.start||TODAY;
  if(g){v=gSaved(g);top=+g.target||0;by=g.date||'';start=c.start||TODAY}else{v=Math.max(0,relGold()-(+c.base||0));top=+c.target||0;by=c.by||''}
  if(!(top>0))return null;const f=clamp01(v/top);let pace=null;
  if(by&&by>start){const tot=dBetween(start,by),gone=Math.max(0,dBetween(start,TODAY)),exp=clamp01(gone/tot),left=Math.max(0,dBetween(TODAY,by));pace={exp,ahead:f>=exp-.005,diff:Math.abs(exp-f)*top,left,perDay:left>0?Math.max(0,top-v)/left:0}}
  return{k,f,v,top,by,pace,name:g?g.name:'',label:g?L(`Goal: ${g.name}`,`Objectif : ${g.name}`):L('My goal','Mon objectif')}}
 const top=+c['top_'+k]||RDEF[k];let v=0;
 if(k==='saved')v=relGold();else if(k==='kept')v=Math.max(0,sum(months().map(m=>mStats(m).net)));else if(k==='worth')v=nwOf(S);
 else if(k==='rate'){const st=mStats(CUR);v=st.inc>0?Math.max(0,st.rate):0}
 else if(k==='budget')months().forEach(m=>{if(m>=CUR)return;const tb=sum(S.cats.filter(c=>EXP.has(c.group)).map(c=>bud(m,c.id)));if(tb>0&&mStats(m).spend<=tb)v++});
 return{k,f:clamp01(v/top),v,top,label:L(...RMODES.find(m=>m.k===k).n)}}
const rankStat=()=>MEMO.rk!==undefined?MEMO.rk:(MEMO.rk=rkStatFor(S.rank));
const rkPos=(f,N)=>{const x=f*(N-1),i=Math.min(N-1,Math.floor(x+1e-9));return{i,p:i>=N-1?1:x-i}};
const rkAt=(r,k,N)=>r.top*k/(N-1);
/* a one-line summary with a gauge to the next rank, used by all three games */
function rkLine(r,N,names){const{i,p}=rkPos(r.f,N),nx=i<N-1?names[i+1]:null;
 const pace=r.pace?(r.pace.ahead?`<span class="pos">${L('On pace','Dans les temps')}${r.pace.diff>1?' · '+L(`${f0(r.pace.diff)} ahead`,`${f0(r.pace.diff)} d’avance`):''}</span>`:`<span class="neg">${L(`${f0(r.pace.diff)} behind`,`${f0(r.pace.diff)} de retard`)}${r.pace.left?' · '+L(`about ${f0(r.pace.perDay*7)} a week to catch up`,`environ ${f0(r.pace.perDay*7)} par semaine pour rattraper`):''}</span>`):'';
 return`<div class="rkline"><div class="rkg" role="img" aria-label="${Math.round(r.f*100)}%"><i style="width:${r.f*100}%"></i>${r.pace?`<b class="rkpace" style="left:${r.pace.exp*100}%" title="${L('Where you should be by today','Où vous devriez être aujourd’hui')}"></b>`:''}</div>
 <p><span class="rklb">${esc(r.label)}</span>: ${rkFmt(r.k,r.v)} ${L('of','sur')} ${rkFmt(r.k,r.top)}${r.by?' '+L(`by ${new Date(r.by+'T12:00').toLocaleDateString(LOC,{month:'short',day:'numeric'})}`,`d’ici le ${new Date(r.by+'T12:00').toLocaleDateString(LOC,{day:'numeric',month:'short'})}`):''}. ${nx?L(`${esc(nx)} at ${rkFmt(r.k,rkAt(r,i+1,N))}.`,`${esc(nx)} à ${rkFmt(r.k,rkAt(r,i+1,N))}.`):L('Top rank reached.','Rang suprême atteint.')} ${pace}</p></div>`}
const rkBtn=()=>`<button class="btn sm rkbtn" data-a="rankcfg">⚙ ${L('What moves my rank','Ce qui fait monter mon rang')}</button>`;

/* the ladder for the side panel: smallest rank first, the last one burns */
function rkLadder(th,r){const N=th==='rapho'?RPR.length:th==='aniki'?RANKS.length:th==='prio'?VT.length:TREE.length;
 const cur=th==='rapho'?(r?rkPos(r.f,N).i:rpIdx()):th==='aniki'?(r?rkPos(r.f,N).i:aRankNow()):th==='prio'?vAge().ti:seedState().si;
 const items=Array.from({length:N},(_,k)=>{let pic,name,sub,at;
  if(th==='rapho'){pic=rphMedal(k,k===N-1?5:3);name=L(RPR[k][0],RPR[k][1]);sub=L(RPR[k][4][0],RPR[k][4][1]);at=r?rkFmt(r.k,rkAt(r,k,N)):k?L(`${pct(RPR[k][2])} savings rate`,`${pct(RPR[k][2])} d’épargne`):L('where every voyage starts','là où tout voyage commence')}
  else if(th==='aniki'){pic=medalSVG2(k,k===N-1?5:3);name=L(RANKS[k][0],RANKS[k][1]);sub=L(['A first step on the ladder.','You save something every month.','Five percent kept: the habit holds.','Ten percent kept: steady and calm.','Fifteen percent: legend territory.','A fifth of every dollar kept.','Thirty percent: few get here.','The top. Forty percent or more, every month.'][k],['Un premier pas sur l’échelle.','Vous épargnez un peu chaque mois.','Cinq pour cent gardés : l’habitude tient.','Dix pour cent : stable et calme.','Quinze pour cent : territoire de légende.','Un cinquième de chaque dollar gardé.','Trente pour cent : rares sont ceux qui y arrivent.','Le sommet. Quarante pour cent ou plus, chaque mois.'][k]);at=r?rkFmt(r.k,rkAt(r,k,N)):k?L(`${pct(RANKS[k][2])} savings rate`,`taux d’épargne ${pct(RANKS[k][2])}`):L('where everyone starts','le point de départ')}
  else if(th==='prio'){pic=vSigil(k);name=L(...VT[k].name);sub=L(...VT[k].power);at=r?rkFmt(r.k,rkAt(r,k,N)):L(`${fmtN(VT[k].at)} years`,`${fmtN(VT[k].at)} ans`)}
  else{pic=treeSVG({si:k,fr:FRUITS.map(()=>k===N-1),crop:1});name=L(...TREE[k].name);sub=L(TREE[k].v[1],TREE[k].v[3]);at=r?rkFmt(r.k,rkAt(r,k,N)):k?L(`${f0(TREE[k].at)} kept`,`${f0(TREE[k].at)} gardés`):L('where every seed starts','là où toute graine commence')}
  return`<li class="${k<=cur?'on':''}${k===cur?' cur':''}${k===N-1?' apex':''}"><div class="rk-pic">${pic}${k===N-1?'<i class="rk-fx" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></i>':''}</div><div><b>${esc(name)}</b><small>${esc(sub)}</small><span class="rk-at">${k===cur?'● '+L('You are here','Vous êtes ici')+' · ':''}${esc(at)}</span></div></li>`});
 const title=th==='rapho'?L('The voyage','Le voyage'):th==='aniki'?L('The ranks','Les rangs'):th==='prio'?L('The bloodline','La lignée'):L('How the seed grows','Comment la graine grandit');
 return`<aside class="rk-lad" aria-label="${title}"><h3>${title}</h3><p class="mute sm">${L('From the first rank to the highest.','Du premier rang au plus élevé.')}</p><ol>${items.join('')}</ol></aside>`}
function aRankNow(){const st=mStats(SEL);let i=0;if(st.inc>0)RANKS.forEach((r,k)=>{if(st.rate>=r[2])i=k});return i}

A.rankcfg=()=>{const th=curTheme();if(!['aniki','prio','donna','rapho'].includes(th))return;const c=S.rank||{},cur=c.mode||'auto',r=rankStat();
 const gs=S.goals.filter(g=>+g.target>0);const inMonths=addD(TODAY,61);
 const opt=m=>`<label class="rk-m"><input type="radio" name="mode" value="${m.k}"${m.k===cur?' checked':''}><span class="rk-ic" aria-hidden="true">${m.ic}</span><span><b>${esc(L(...m.n))}</b><small>${esc(L(...m.d))}</small></span></label>`;
 const top=(k,lab,step,v)=>`<label class="rk-f f-${k}">${lab}<input name="top_${k}" type="number" min="${k==='budget'?1:0}" step="${step}" value="${v}"></label>`;
 modal(`<div class="rkm" data-notr><form data-form="rankcfg" class="rk-set"><p class="step">${th==='rapho'?L('The Voyage','Le voyage'):th==='aniki'?L('Ranked play','Partie classée'):th==='prio'?L('The Dark Gift','Le Don ténébreux'):L('Your mustard seed','Votre graine de moutarde')}</p><h2>${L('What moves my rank?','Qu’est-ce qui fait monter mon rang?')}</h2><p class="mute">${L('Choose what your game follows. You can change it any time; nothing you have logged is lost.','Choisissez ce que votre jeu suit. Vous pouvez changer à tout moment; rien de ce que vous avez inscrit n’est perdu.')}</p>
 <div class="rk-ms">${RMODES.map(opt).join('')}</div>
 <fieldset class="rk-opts f-goal"><legend>${L('My savings goal','Mon objectif d’épargne')}</legend>${gs.length?`<label class="rk-f">${L('Follow','Suivre')}<select name="goal"><option value="">${L('A new amount and date','Un nouveau montant et une date')}</option>${gs.map(g=>`<option value="${g.id}"${c.goal===g.id?' selected':''}>${esc(g.name)} (${f0(+g.target)})</option>`).join('')}</select></label>`:''}
  <div class="rk-own"><label class="rk-f">${L('Amount to save','Montant à épargner')}<input name="target" type="number" min="1" step="any" value="${+c.target||10000}"></label><label class="rk-f">${L('By','D’ici le')}<input name="by" type="date" min="${addD(TODAY,1)}" value="${c.by&&c.by>TODAY?c.by:inMonths}"></label>
  <label class="rk-chk"><input type="checkbox" name="count" value="1"${c.mode==='goal'&&!c.goal&&!+c.base?' checked':''}> ${L('Count what I have already saved','Compter ce que j’ai déjà épargné')}</label><p class="mute sm">${L('Otherwise the gauge starts at zero today and fills with every dollar you add to savings or goals.','Sinon la jauge part de zéro aujourd’hui et se remplit à chaque dollar ajouté à l’épargne ou aux objectifs.')}</p></div></fieldset>
 <fieldset class="rk-opts f-top"><legend>${L('Top rank at','Rang suprême à')}</legend>${top('saved',L('Savings balance','Solde d’épargne'),100,+c.top_saved||RDEF.saved)}${top('kept',L('Money kept','Argent gardé'),100,+c.top_kept||RDEF.kept)}${top('worth',L('Net worth','Valeur nette'),500,+c.top_worth||RDEF.worth)}${top('rate',L('Savings rate (0.4 = 40%)','Taux d’épargne (0,4 = 40 %)'),.05,+c.top_rate||RDEF.rate)}${top('budget',L('Months under budget','Mois sous le budget'),1,+c.top_budget||RDEF.budget)}<p class="mute sm">${L('The ranks are spread evenly up to this number.','Les rangs sont répartis également jusqu’à ce nombre.')}</p></fieldset>
 <div class="rk-prev" aria-live="polite"></div>
 <div class="mfoot"><button type="button" class="btn" data-a="close">${L('Cancel','Annuler')}</button><button class="btn p">${L('Save','Enregistrer')}</button></div></form>${rkLadder(th,r)}</div>`);
 const f=$('#modal form');const upd=()=>{const cc=rkForm(new FormData(f),true),rr=rkStatFor(cc),N=th==='rapho'?RPR.length:th==='aniki'?RANKS.length:th==='prio'?VT.length:TREE.length;
  const names=th==='rapho'?RPR.map(x=>L(x[0],x[1])):th==='aniki'?RANKS.map(x=>L(x[0],x[1])):th==='prio'?VT.map(x=>L(...x.name)):TREE.map(x=>L(...x.name));
  f.querySelector('.rk-prev').innerHTML=rr?`<p class="step">${L('With this choice','Avec ce choix')}</p><h3>${esc(names[rkPos(rr.f,N).i])}</h3>${rkLine(rr,N,names)}`:(cc.mode==='goal'?`<p class="mute">${L('Enter an amount to see where you would be.','Entrez un montant pour voir où vous seriez.')}</p>`:`<p class="mute">${L('Your rank follows the game’s own rules.','Votre rang suit les règles du jeu.')}</p>`);
  const lad=$('#modal .rk-lad');if(lad){lad.outerHTML=rkLadder(th,rr)}rkCur()};
 f.addEventListener('input',upd);f.addEventListener('change',upd);upd()};
function rkCur(){const l=$('#modal .rk-lad'),c=l&&l.querySelector('li.cur');if(c)l.scrollTop=Math.max(0,c.offsetTop-l.clientHeight/2+c.offsetHeight/2)}
function rkForm(fd,preview){const old=S.rank||{},mode=String(fd.get('mode')||'auto'),c={mode};
 ['saved','kept','worth','rate','budget'].forEach(k=>{const v=+fd.get('top_'+k);if(v>0)c['top_'+k]=v});
 if(mode==='goal'){const g=String(fd.get('goal')||'');if(g){c.goal=g;c.start=old.mode==='goal'&&old.goal===g&&old.start?old.start:TODAY}
  else{c.target=+fd.get('target')||0;c.by=String(fd.get('by')||'');const count=!!fd.get('count'),same=old.mode==='goal'&&!old.goal&&!!+old.base===!count&&old.start;
   c.start=same?old.start:TODAY;c.base=count?0:(same?+old.base||0:relGold())}}
 return c}
FM.rankcfg=fd=>{const c=rkForm(fd);if(c.mode==='goal'&&!c.goal&&!(c.target>0)){toast(L('Enter an amount to save.','Entrez un montant à épargner.'));return}closeM();commit(()=>{S.rank=c});toast(L('Your rank now follows: ','Votre rang suit maintenant : ')+L(...RMODES.find(m=>m.k===c.mode).n))};
