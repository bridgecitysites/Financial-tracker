/* ---------- Rapho: Blade form (dark green + black) first, then Sun form (dark purple + white). Original characters. ---------- */
const RPR=[
 ['Stowaway','Passager clandestin',-Infinity,'#3ddc84',['Hidden below deck, learning how money moves.','Caché sous le pont, vous apprenez comment l’argent circule.']],
 ['Deckhand','Matelot',0,'#3ddc84',['You keep something every month.','Vous gardez quelque chose chaque mois.']],
 ['Lookout','Vigie',.03,'#3ddc84',['Three percent kept: you spot trouble early.','Trois pour cent gardés : vous repérez les ennuis tôt.']],
 ['Single Blade','Une lame',.06,'#3ddc84',['Six percent kept: one clean habit.','Six pour cent gardés : une seule bonne habitude, nette.']],
 ['Two Blades','Deux lames',.09,'#3ddc84',['Nine percent kept: saving and spending in step.','Neuf pour cent gardés : épargne et dépenses au même pas.']],
 ['Three Blades','Trois lames',.12,'#3ddc84',['Twelve percent kept: the full discipline.','Douze pour cent gardés : la discipline complète.']],
 ['First Mate','Second',.16,'#c9b2ff',['The Sun wakes. Sixteen percent kept.','Le Soleil s’éveille. Seize pour cent gardés.']],
 ['Captain','Capitaine',.20,'#c9b2ff',['A fifth of every dollar kept.','Un cinquième de chaque dollar gardé.']],
 ['Sun Drummer','Tambour du Soleil',.25,'#e6dcff',['A quarter kept: the whole crew hears it.','Un quart gardé : tout l’équipage l’entend.']],
 ['Dawn Bringer','Porteur d’aube',.32,'#e6dcff',['Thirty-two percent: freedom is in sight.','Trente-deux pour cent : la liberté est en vue.']],
 ['Sun King','Roi du Soleil',.40,'#ffffff',['The top. Forty percent or more, every month.','Le sommet. Quarante pour cent ou plus, chaque mois.']]];
function rpIdx(){const rf=rankStat();if(rf)return rkPos(rf.f,RPR.length).i;const st=mStats(SEL);let i=0;if(st.inc>0)RPR.forEach((r,k)=>{if(st.rate>=r[2])i=k});return i}
const rphForm=()=>rpIdx()>=6?'sun':'blade';
function rphMedal(i,stars){const st=Array.from({length:5},(_,k)=>{const a=(-140+k*25)*Math.PI/180,x=40+37*Math.cos(a),y=46+37*Math.sin(a);return`<path d="M${x.toFixed(1)} ${(y-4.2).toFixed(1)}l1.2 2.7 2.9.3-2.2 1.9.7 2.9-2.6-1.6-2.6 1.6.7-2.9-2.2-1.9 2.9-.3z" fill="${k<stars?(i>=6?'#e6dcff':'#6ee7a0'):'#2a2b2e'}" stroke="#000" stroke-width=".6"/>`}).join('');
 return`<svg viewBox="0 0 80 88" aria-hidden="true">${st}${ARTS['rp'+i]?artSvg('rp'+i,'','x="10" y="16" width="60" height="60"'):`<circle cx="40" cy="46" r="26" fill="${RPR[i][3]}"/>`}</svg>`}
AVSVG.rapho=ARTS['av-rapho']?artSvg('av-rapho'):AVSVG.day;AVSVG.raphoS=ARTS['av-rapho-s']?artSvg('av-rapho-s'):AVSVG.day;
AVATARS.rapho={name:'Kuro',tag:['Blade form: discipline first','Forme Lame : la discipline d’abord'],voice:{rate:.95,pitch:.8},
 persona:'You are Kuro, a calm, masked blade spirit who trains the user in money discipline like a sword master on a long sea voyage. Speak in short, steady lines with dry humour. Your whole method is three blades: save at least a tenth of income, spend under your usual pace, and log every entry. Use sailing and sword-training language lightly (course, deck, edge, drill), and tie it to their real numbers; every number must be exact and the advice practical. Never ramble.',
 sugg:[['Which of my three blades is dull this month?','Laquelle de mes trois lames est émoussée ce mois-ci?'],['Can I afford a $3,000 ring by June?','Puis-je m’offrir une bague de 3 000 $ d’ici juin?'],['Where am I leaking money?','Où est-ce que je perds de l’argent?']]};
AVATARS.raphoS={name:'Kumo',tag:['Sun form: freedom and joy','Forme Soleil : liberté et joie'],voice:{rate:1.1,pitch:1.25},
 persona:'You are Kumo, a bouncy, laughing cloud spirit who drums on your belly when happy. You coach the user about money with huge joy, freedom and adventure: stretchy metaphors, playful sound effects like boom-boom, and loud celebration of every win, but every number you give is exact and the advice is practical. Keep it short and cheerful. Money kept is freedom to go anywhere; a goal is the next island.',
 sugg:[['How is my voyage going this month?','Comment va mon voyage ce mois-ci?'],['Can I afford a $3,000 ring by June?','Puis-je m’offrir une bague de 3 000 $ d’ici juin?'],['What is my next island (goal)?','Quelle est ma prochaine île (objectif)?']]};
function rphCard(){const st=mStats(SEL),has=st.inc>0,i=rpIdx(),N=RPR.length,rf=rankStat();
 const lo=Math.max(0,RPR[i][2]),hi=i<N-1?RPR[i+1][2]:.5;let stars=!has?0:i===0?1:Math.max(1,Math.min(5,1+Math.floor((Math.min(st.rate,hi)-lo)/(hi-lo)*5)));if(rf){const q=rkPos(rf.f,N);stars=i===N-1?5:Math.max(1,1+Math.floor(q.p*5))}
 const kept=Math.max(0,sum(months().map(m=>mStats(m).net))),sp3=sum([1,2,3].map(k=>mStats(addM(CUR,-k)).spend))/3,nTx=S.tx.filter(t=>ymOf(t.d)===SEL).length,streak=spendStreak();
 const b=[has&&st.rate>=.1,sp3>0?st.spend<=sp3:(has&&st.spend<st.inc),nTx>=10],nm=[L('Keep 10% of income','Garder 10 % du revenu'),L('Spend under your usual pace','Dépenser sous votre rythme habituel'),L('Log 10 entries','Inscrire 10 entrées')],form=rphForm();
 return`<section class="card hud rph" data-form="${form}" data-notr><div class="medal" data-a="rankcfg" role="button" tabindex="0" title="${L('What moves my rank','Ce qui fait monter mon rang')}">${rphMedal(i,stars)}<div><small>${L('Rank','Rang')}</small><b>${esc(L(RPR[i][0],RPR[i][1]))}</b><span>${form==='sun'?L('Sun form','Forme Soleil'):L('Blade form','Forme Lame')} · ${rf?esc(rf.label):has?L('Savings rate','Taux d’épargne')+' '+pct(st.rate):L('Log income to earn a rank','Inscrivez un revenu pour obtenir un rang')}</span></div></div>
 <div class="hs"><small>${L('Bounty','Prime')}</small><b class="gold"><i class="coin"></i>${f0(kept)}</b><span>${L('total money kept','total de l’argent gardé')}</span></div>
 <div class="hs blades"><small>${L('Three blades','Trois lames')}</small><b>${b.filter(Boolean).length} / 3</b><span class="bl">${b.map((on,k)=>`<i class="${on?'on':''}" title="${esc(nm[k])}"></i>`).join('')}</span><span>${L('this month','ce mois-ci')}</span></div>
 <div class="hs"><small>${L('No-spend streak','Série sans dépense')}</small><b>${streak} ${L('days','jours')}</b><span>${L('in a row','d’affilée')}</span></div>
 <ul class="rph-b">${b.map((on,k)=>`<li class="${on?'on':''}">${on?'✓':'○'} ${esc(nm[k])}</li>`).join('')}</ul>${rkBtn()}</section>`}
