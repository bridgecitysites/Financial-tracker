/* ---------- Simulate tab (extra22) ----------
   #simulate: "when I work, what do I make, and how long until a debt is paid or a goal is reached".
   - Schedule (saved with the account in S.me): S.me.shifts = {"YYYY-MM-DD":{s:"HH:MM",e:"HH:MM"} or {off:true}},
     S.me.week = {mon:{s,e},...} (a shift worked every week). Filled by voice / Ask AI / a schedule photo
     (ops add_shift and week_day, through the same review screen, nothing saved before Confirm) or by tapping a day.
   - Pay: the existing pay sources (S.me.pay). The first hourly source with a rate is "the job" the schedule is paid at;
     fixed sources and other hourly sources add their usual amount. Take-home uses the source's take-home or tax %.
   - After the last entered shift (when there is no weekly pattern) it assumes the job's hours per week, or the
     average of the entered shifts.
   - Targets: debts (credit/loan accounts), goals, or a custom amount. Each month: take-home minus monthly costs
     (default: 3-month average spending) = spare money; the chosen share of it goes to the targets
     (debt minimums first, then the highest interest rate, then goals in order).
   - Views: by month, by paycheque, chart. What-ifs (extra hours, wage change, share, costs) live in UI.sim only. */
NAV.splice(Math.max(0,NAV.findIndex(x=>x[0]==='debt')),0,['simulate',L('Simulate','Simuler')]);NICON.simulate='🔮';ROMAN.push('XVII');
const WD=['sun','mon','tue','wed','thu','fri','sat'];
const WDL=()=>LANG==='fr'?{sun:'dimanche',mon:'lundi',tue:'mardi',wed:'mercredi',thu:'jeudi',fri:'vendredi',sat:'samedi'}:{sun:'Sunday',mon:'Monday',tue:'Tuesday',wed:'Wednesday',thu:'Thursday',fri:'Friday',sat:'Saturday'};
const isTime=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(String(t||''));
function toTime(v){const s=String(v==null?'':v).trim().toLowerCase().replace(/\s+/g,'').replace(/\./g,'');if(!s)return'';const m=s.match(/^(\d{1,2})(?:[:h](\d{2}))?(am|pm|a|p)?$/);if(!m)return'';
 let h=+m[1];const mi=m[2]?+m[2]:0,ap=m[3]||'';if(ap.startsWith('p')&&h<12)h+=12;if(ap.startsWith('a')&&h===12)h=0;if(h>23||mi>59)return'';return pad(h)+':'+pad(mi)}
const tLab=t=>{if(!isTime(t))return'—';const[h,m]=t.split(':').map(Number);return new Date(2000,0,1,h,m).toLocaleTimeString(LOC,{hour:'numeric',minute:'2-digit'})};
const tShort=t=>{if(!isTime(t))return'';const[h,m]=t.split(':').map(Number);if(LANG==='fr')return h+'h'+(m?pad(m):'');return(h%12||12)+(m?':'+pad(m):'')+(h<12?'a':'p')};
const toMin=t=>+t.slice(0,2)*60+ +t.slice(3,5);
const hrsOf=(s,e)=>{if(!isTime(s)||!isTime(e)||s===e)return 0;let m=toMin(e)-toMin(s);if(m<=0)m+=1440;return m/60};
const hFmt=h=>String(Math.round(h*10)/10).replace('.',LANG==='fr'?',':'.');
const dowOf=d=>new Date(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10)).getDay();
const wkLab=d=>{const[y,m,dd]=d.split('-').map(Number);return new Date(y,m-1,dd).toLocaleDateString(LOC,{weekday:'short',month:'short',day:'numeric'})};
const shiftsOf=st=>{const s=((st||S).me||{}).shifts;return s&&typeof s==='object'&&!Array.isArray(s)?s:{}};
const weekOf=st=>{const w=((st||S).me||{}).week;return w&&typeof w==='object'&&!Array.isArray(w)?w:{}};
const simEnsure=st=>{const me=meEnsure(st);if(!me.shifts||typeof me.shifts!=='object'||Array.isArray(me.shifts))me.shifts={};if(!me.week||typeof me.week!=='object'||Array.isArray(me.week))me.week={};return me};
function dayWork(d){const sh=shiftsOf()[d];if(sh)return sh.off?{h:0,k:'off'}:{h:hrsOf(sh.s,sh.e),s:sh.s,e:sh.e,k:'shift'};
 const w=weekOf()[WD[dowOf(d)]];if(w&&d>=TODAY)return{h:hrsOf(w.s,w.e),s:w.s,e:w.e,k:'week'};return{h:0,k:''}}
const simJob=()=>payList(S).find(s=>s.kind!=='fixed'&&pos(s.rate)>0)||null;
const netK=s=>{if(!s)return 1;if(pos(s.net)>0){const g=payGross(s);if(g>0)return Math.min(1,pos(s.net)/g)}if(pos(s.tax)>0&&pos(s.tax)<100)return 1-pos(s.tax)/100;return 1};
/* what the simulation assumes for days with nothing entered */
function simBase(){const j=simJob(),sh=shiftsOf(),wk=weekOf(),ds=Object.keys(sh).filter(isDate).sort(),hasW=Object.keys(wk).length>0;
 const last=ds.length?ds[ds.length-1]:'0000-00-00';let daily=0,why='';
 if(!hasW){if(j&&pos(j.hours)>0){daily=pos(j.hours)/7;why='job'}else if(ds.length){const tot=sum(ds.map(d=>sh[d].off?0:hrsOf(sh[d].s,sh[d].e))),wks=Math.max(1,(dDiff(ds[0],last)+1)/7);daily=tot/wks/7;why='avg'}}
 const other=payList(S).filter(s=>s!==j);
 const otherM=sum(other.map(s=>{if(s.kind==='fixed'||!(pos(s.rate)>0))return PERIODS[s.freq]&&pos(s.amount)>0?pos(s.amount)*(52/12)/PERIODS[s.freq]*netK(s):0;return pos(s.rate)*pos(s.hours)*52/12*netK(s)}));
 return{j,last,daily,why,hasW,otherM,any:ds.length>0||hasW}}
const simDayH=(d,B)=>{const w=dayWork(d);if(w.k)return w.h;return d>B.last?B.daily:0};
function simInc(from,to,W,B){let h=0;for(let d=from;d<=to;d=addD(d,1))h+=simDayH(d,B);const days=dDiff(from,to)+1;h+=pos(W.xh)*days/7;
 const rate=B.j?Math.max(0,pos(B.j.rate)+(+W.xr||0)):0,gross=h*rate,ym=from.slice(0,7);
 return{h,gross,take:gross*netK(B.j)+B.otherM*days/dim(ym)}}
function simCostDefault(){const avg=sum([1,2,3].map(k=>mStats(addM(CUR,-k)).spend))/3;if(avg>0)return Math.round(avg);
 return Math.round(sum(recurring().filter(r=>!r.ign&&r.amt<0&&EXP.has(cOf(r.cat).group)).map(r=>-monthlyOf(r))))}
UI.sim=UI.sim||{ym:'',view:'month',share:100,xh:0,xr:0,cost:'',pick:{},cname:'',camt:''};
const simW=()=>{const W=UI.sim;if(!W.ym)W.ym=CUR;return W};
const simCost=W=>W.cost===''||W.cost==null?simCostDefault():pos(W.cost);
const monthRange=(ym)=>({from:ym===CUR?TODAY:ym+'-01',to:ym+'-'+pad(dim(ym))});
function simMonths(W,n){const B=simBase(),out=[];for(let m=0;m<n;m++){const ym=addM(CUR,m),{from,to}=monthRange(ym),inc=simInc(from,to,W,B),cost=simCost(W)*(dDiff(from,to)+1)/dim(ym);out.push({ym,h:inc.h,gross:inc.gross,take:inc.take,cost,spare:inc.take-cost})}return out}
function simRun(W){const B=simBase(),P=W.pick||{},ds=[],gs=[];
 debts().forEach(d=>{if(P['d:'+d.id])ds.push({name:d.name,bal:d.bal,apr:d.apr,min:d.min,done:0,debt:1})});
 S.goals.forEach(g=>{const left=(+g.target||0)-gSaved(g);if(P['g:'+g.id]&&left>0)gs.push({name:g.name,bal:left,done:0})});
 if(P.c&&pos(W.camt)>0)gs.push({name:String(W.cname||'').trim()||L('Custom amount','Montant libre'),bal:pos(W.camt),done:0});
 if(!ds.length&&!gs.length)return null;
 const tot=()=>sum(ds.map(d=>Math.max(0,d.bal)))+sum(gs.map(g=>Math.max(0,g.bal)));const series=[tot()],months=[];let m=0,interest=0,short=false;
 while(tot()>.01&&m<480){const ym=addM(CUR,m),{from,to}=monthRange(ym),inc=simInc(from,to,W,B),cost=simCost(W)*(dDiff(from,to)+1)/dim(ym),spare=inc.take-cost;let pool=Math.max(0,spare)*pos(W.share)/100;
  const before=tot();let im=0;ds.forEach(d=>{if(d.bal>.01){const i=d.bal*d.apr/1200;d.bal+=i;interest+=i;im+=i}});
  ds.forEach(d=>{if(d.bal>.01){const p=Math.min(d.min,d.bal);d.bal-=p;pool-=p}});if(pool<-.01)short=true;pool=Math.max(0,pool);
  while(pool>.01){const t=ds.filter(d=>d.bal>.01).sort((a,b)=>b.apr-a.apr||a.bal-b.bal)[0]||gs.find(g=>g.bal>.01);if(!t)break;const p=Math.min(pool,t.bal);t.bal-=p;pool-=p}
  m++;[...ds,...gs].forEach(x=>{if(x.bal<=.01&&!x.done)x.done=m});const after=tot();months.push({ym,h:inc.h,take:inc.take,cost,spare,put:before+im-after,left:after,interest:im});series.push(after)}
 return{m,interest,series,months,items:[...ds,...gs],never:m>=480,short}}
const doneLab=m=>mLab(addM(CUR,m-1),{month:'long',year:'numeric'});
const monLen=m=>LANG==='fr'?`${m} mois`:`${m} month${m===1?'':'s'}`;

/* ---- the page ---- */
function simCal(W){const ym=W.ym,first=dowOf(ym+'-01'),n=dim(ym),B=simBase(),rate=B.j?pos(B.j.rate):0;let cells='',H=0,E=0;
 const wdn=[0,1,2,3,4,5,6].map(i=>new Date(2023,0,1+i).toLocaleDateString(LOC,{weekday:'short'}));
 for(let i=0;i<first;i++)cells+='<span></span>';
 for(let k=1;k<=n;k++){const d=ym+'-'+pad(k),w=dayWork(d),est=!w.k&&d>=TODAY&&d>B.last&&B.daily>0,h=w.k?w.h:est?B.daily:0;if(d>=TODAY||w.k==='shift'){if(est)E+=h;else H+=h}
  const cls=['sd',w.k==='shift'?'wk':w.k==='week'?'wk pat':w.k==='off'?'off':'',d===TODAY?'today':'',d<TODAY?'past':''].filter(Boolean).join(' ');
  cells+=`<button class="${cls}" data-a="simday" data-d="${d}" aria-label="${esc(wkLab(d))}${w.h?`, ${esc(tLab(w.s))} – ${esc(tLab(w.e))}`:''}"><b>${k}</b>${w.h?`<span>${esc(tShort(w.s))}–${esc(tShort(w.e))}</span><span class="mute">${hFmt(w.h)} h${rate?' · '+f0(w.h*rate):''}</span>`:w.k==='off'?`<span class="mute">${esc(L('Off','Congé'))}</span>`:''}</button>`}
 return`<section class="card" id="simcal"><div class="ch"><h2>${esc(mLab(ym,{month:'long',year:'numeric'}))}</h2><div class="row"><button class="btn sm" data-a="simym" data-v="-1" aria-label="${esc(L('Previous month','Mois précédent'))}">‹</button><button class="btn sm" data-a="simym" data-v="0">${esc(L('This month','Ce mois-ci'))}</button><button class="btn sm" data-a="simym" data-v="1" aria-label="${esc(L('Next month','Mois suivant'))}">›</button></div></div>
 <div class="simcal">${wdn.map(x=>`<span class="wd">${esc(x)}</span>`).join('')}${cells}</div>
 <p class="sm">${esc(ym===CUR?L('This month from today','Ce mois-ci à partir d’aujourd’hui'):L('This month','Ce mois-ci'))}: <b>${hFmt(H)} h</b> ${esc(L('scheduled','prévues'))}${E?` + <b>${hFmt(E)} h</b> ${esc(L('estimated after your last shift','estimées après votre dernier quart'))}`:''}${rate?` · ${esc(L('before tax','avant impôt'))} <b>${f0((H+E)*rate)}</b> · ${esc(L('take-home','net'))} <b>${f0((H+E)*rate*netK(B.j))}</b>`:''}</p>
 <p class="mute sm">${esc(L('Tell the voice bar or Ask AI your shifts (“I work the 27th 10 to 6:30 and every Monday 9 to 5”), send a photo of your schedule, or tap a day.','Dites vos quarts à la barre vocale ou à l’IA (« je travaille le 27 de 10 h à 18 h 30 et tous les lundis de 9 h à 17 h »), envoyez une photo de l’horaire, ou touchez un jour.'))}${!B.hasW&&B.daily>0?' '+esc(L(`After your last entered shift it assumes ${hFmt(B.daily*7)} h a week (${B.why==='job'?'your usual hours':'the average of your shifts'}).`,`Après votre dernier quart, il suppose ${hFmt(B.daily*7)} h par semaine (${B.why==='job'?'vos heures habituelles':'la moyenne de vos quarts'}).`)):''}</p></section>`}
function simWeekCard(){const wk=weekOf(),N=WDL();return`<details class="card" id="simweek"><summary><b>${esc(L('Usual week (repeats every week)','Semaine habituelle (chaque semaine)'))}</b>${Object.keys(wk).length?` <span class="mute sm">${esc(Object.keys(wk).length+' '+L('days','jours'))}</span>`:''}</summary>
 <form data-form="simweek"><div class="simwk">${['mon','tue','wed','thu','fri','sat','sun'].map(k=>`<label>${esc(N[k])}<span class="row"><input type="time" name="${k}s" value="${esc(wk[k]?wk[k].s:'')}" aria-label="${esc(N[k])} ${esc(L('start','début'))}"><input type="time" name="${k}e" value="${esc(wk[k]?wk[k].e:'')}" aria-label="${esc(N[k])} ${esc(L('end','fin'))}"></span></label>`).join('')}</div>
 <p class="mute sm">${esc(L('Leave a day empty if you don’t usually work it. A day you set on the calendar wins over the usual week.','Laissez vide un jour non travaillé. Un jour réglé sur le calendrier l’emporte sur la semaine habituelle.'))}</p><button class="btn p">${esc(L('Save usual week','Enregistrer la semaine'))}</button></form></details>`}
function simPayCard(){const B=simBase(),j=B.j;
 if(!payList(S).length)return`<section class="card" id="simpay"><h2>${esc(L('Your pay','Votre paie'))}</h2><p>${esc(L('Add your hourly wage and how often you are paid (weekly, every two weeks…) to see what your schedule earns.','Ajoutez votre taux horaire et votre fréquence de paie pour voir ce que rapporte votre horaire.'))}</p><button class="btn p" data-a="paysrc">${esc(L('Add my pay','Ajouter ma paie'))}</button></section>`;
 return`${paySrcCard()}${j?`<p class="mute sm" id="simjob">${esc(L(`Your schedule is paid at “${j.name}”: ${f2(pos(j.rate))} an hour${j.freq?', paid '+payFreqLab(j.freq):''}${isDate(j.next)?', next payday '+dLab(j.next):''}.`,`Votre horaire est payé selon « ${j.name} » : ${f2(pos(j.rate))} l’heure${j.freq?', '+payFreqLab(j.freq):''}${isDate(j.next)?', prochaine paie le '+dLab(j.next):''}.`))}${netK(j)<1?'':' '+esc(L('Add take-home or tax % to the pay source to see after-tax numbers.','Ajoutez le net ou l’impôt % pour voir les montants après impôt.'))}</p>`:`<p class="note">${esc(L('Add an hourly rate to a pay source so the calendar can turn hours into pay.','Ajoutez un taux horaire à une source de paie pour convertir les heures en paie.'))}</p>`}`}
function simCtl(W){const ds=debts(),gs=S.goals.filter(g=>(+g.target||0)>gSaved(g)),P=W.pick,ck=(k,l,sub)=>`<label class="cbx"><input type="checkbox" data-simt="${esc(k)}"${P[k]?' checked':''}>${esc(l)} <span class="mute sm">${esc(sub)}</span></label>`;
 const R=(k,l,mn,mx,st,v,fmt)=>`<div class="sl"><label for="sim-${k}">${esc(l)} <b id="simv-${k}">${esc(fmt(v))}</b></label><input id="sim-${k}" type="range" min="${mn}" max="${mx}" step="${st}" value="${v}" data-sim="${k}"></div>`;
 return`<section class="card" id="simctl"><h2>${esc(L('What do you want to pay off or reach?','Que voulez-vous rembourser ou atteindre ?'))}</h2>
 <div class="simpick">${ds.map(d=>ck('d:'+d.id,d.name,`${f0(d.bal)}${d.apr?` · ${d.apr}%`:''}`)).join('')}${gs.map(g=>ck('g:'+g.id,g.name,`${f0((+g.target||0)-gSaved(g))} ${L('to go','à atteindre')}`)).join('')}
 <span class="row">${ck('c',L('Something else','Autre chose'),'')}<input data-sim="cname" placeholder="${esc(L('What','Quoi'))}" value="${esc(W.cname)}" aria-label="${esc(L('Name','Nom'))}" style="max-width:10em"><input data-sim="camt" type="number" min="0" step="any" inputmode="decimal" placeholder="${esc(L('Amount','Montant'))}" value="${esc(W.camt)}" aria-label="${esc(L('Amount','Montant'))}" style="max-width:8em"></span></div>
 ${!ds.length&&!gs.length?`<p class="mute sm">${esc(L('Debts come from your credit card and loan accounts, goals from Goals.','Les dettes viennent de vos comptes de crédit et prêts, les objectifs de la page Objectifs.'))} <a href="#accounts">${esc(L('Accounts','Comptes'))}</a> · <a href="#goals">${esc(L('Goals','Objectifs'))}</a></p>`:''}
 <h3>${esc(L('What if…','Et si…'))}</h3>
 ${R('share',L('Share of spare money put toward it','Part de l’argent disponible'),0,100,5,W.share,v=>v+' %')}
 ${R('xh',L('Extra hours each week','Heures de plus par semaine'),0,20,1,W.xh,v=>'+'+v+' h')}
 ${R('xr',L('Wage change per hour','Variation du taux horaire'),-5,10,.5,W.xr,v=>(v>=0?'+':'−')+f2(Math.abs(v)))}
 <label>${esc(L('Monthly costs (everything you spend in a month)','Dépenses mensuelles (tout ce que vous dépensez par mois)'))} <input data-sim="cost" type="number" min="0" step="any" inputmode="decimal" value="${esc(W.cost)}" placeholder="${esc(String(simCostDefault()))}" style="max-width:9em"></label>
 <p class="mute sm">${esc(L(`Empty uses your average spending over the last 3 months (${f0(simCostDefault())}).`,`Vide = votre moyenne des 3 derniers mois (${f0(simCostDefault())}).`))}</p>
 <div class="seg" role="group" aria-label="${esc(L('View','Vue'))}">${[['month',L('By month','Par mois')],['pay',L('By paycheque','Par paie')],['chart',L('Chart','Graphique')]].map(([k,l])=>`<button data-a="simview" data-v="${k}" aria-pressed="${W.view===k}">${esc(l)}</button>`).join('')}</div></section>`}
V.simulate=()=>{const W=simW();return`<div class="vh"><div><h1 id="simtitle">${esc(L('Simulate','Simuler'))}</h1><p class="mute">${esc(L('See what your schedule earns, and how long it takes to pay off a debt or reach a goal. A what-if from what you entered, not bank data.','Voyez ce que rapporte votre horaire et combien de temps il faut pour rembourser une dette ou atteindre un objectif. Une simulation à partir de vos données, pas des données bancaires.'))}</p></div></div>
 <div class="grid simgrid"><div>${simCal(W)}${simWeekCard()}${simPayCard()}</div><div>${simCtl(W)}<div id="simout"></div></div></div>`};

/* ---- results ---- */
function simChart(series,lab){if(!series||series.length<2)return'';const W=600,H=180,mx=Math.max(...series,1),n=series.length-1;
 const pts=series.map((v,i)=>`${Math.round(i/n*W)},${Math.round(H-(v/mx)*(H-10))}`).join(' ');
 return`<div class="fig"><svg viewBox="0 0 ${W} ${H+20}" class="simch" role="img" aria-label="${esc(lab)}"><polyline points="0,${H} ${W},${H}" fill="none" stroke="var(--rule)"/><polyline points="${pts}" fill="none" stroke="var(--g)" stroke-width="3" stroke-linejoin="round"/>
 <text x="0" y="${H+16}" font-size="12" fill="currentColor">${esc(mLab(CUR,{month:'short',year:'numeric'}))}</text><text x="${W}" y="${H+16}" font-size="12" text-anchor="end" fill="currentColor">${esc(mLab(addM(CUR,n-1),{month:'short',year:'numeric'}))}</text><text x="4" y="14" font-size="12" fill="currentColor">${esc(f0(mx))}</text></svg></div>`}
function simPays(W){const B=simBase(),j=B.j;if(!j||!PERIODS[j.freq]||!isDate(j.next))return`<p class="note">${esc(L('Add how often you are paid and your next payday to the pay source to see each paycheque.','Ajoutez la fréquence de paie et la prochaine paie à la source pour voir chaque paie.'))}</p>`;
 const ds=payDates(j,TODAY,addD(TODAY,190)).slice(0,10),len=Math.round(7*PERIODS[j.freq]),rate=Math.max(0,pos(j.rate)+(+W.xr||0));
 const rows=ds.map(p=>{const from=addD(p,-len+1);let h=0;for(let d=from;d<=p;d=addD(d,1))h+=d<TODAY?dayWork(d).h:simDayH(d,B);h+=pos(W.xh)*len/7;return{p,from,h,g:h*rate,t:h*rate*netK(j)}});
 return`<div class="scroll"><table class="tbl"><thead><tr><th>${esc(L('Payday','Paie'))}</th><th>${esc(L('Hours worked','Heures travaillées'))}</th><th class="num">${esc(L('Before tax','Avant impôt'))}</th><th class="num">${esc(L('Take-home','Net'))}</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(wkLab(r.p))}</td><td>${hFmt(r.h)} h <span class="mute sm">(${esc(dLab(r.from))}–${esc(dLab(r.p))})</span></td><td class="num">${f0(r.g)}</td><td class="num">${f0(r.t)}</td></tr>`).join('')}</tbody></table></div>
 <p class="mute sm">${esc(L('Each paycheque counts the hours in the period that ends on payday. Many employers pay a week or two later, so treat it as an estimate.','Chaque paie compte les heures de la période qui se termine le jour de paie. Beaucoup d’employeurs paient une ou deux semaines plus tard : c’est une estimation.'))}</p>`}
function paintSim(){const o=$('#simout');if(!o)return;const W=simW(),r=simRun(W),B=simBase();
 [['share',v=>v+' %'],['xh',v=>'+'+v+' h'],['xr',v=>(v>=0?'+':'−')+f2(Math.abs(v))]].forEach(([k,f])=>{const e=$('#simv-'+k);if(e)e.textContent=f(+W[k]||0)});
 let head='';
 if(r){const wi=(+W.xh||0)||(+W.xr||0)||simInc23(W).length,b=wi?simRun({...W,xh:0,xr:0,noInc:true}):null;
  head=`<section class="card" id="simres"><h2>${r.never?esc(L('At this pace it never gets there','À ce rythme, ce n’est jamais atteint')):esc(L(`Done by ${doneLab(r.m)}`,`Terminé en ${doneLab(r.m)}`))}${r.never?'':` <span class="mute sm">(${esc(monLen(r.m))})</span>`}</h2>
  ${r.items.length>1?`<div class="list">${r.items.map(x=>`<div class="li"><span>${esc(x.name)}</span><span class="num">${x.done?esc(doneLab(x.done)):'—'}</span></div>`).join('')}</div>`:''}
  ${r.interest>.5?`<p>${esc(L('Interest paid along the way','Intérêts payés en chemin'))}: <b>${f0(r.interest)}</b></p>`:''}
  ${b&&!b.never&&!r.never&&b.m!==r.m?`<p class="note">${esc(b.m>r.m?L(`That what-if gets you there ${monLen(b.m-r.m)} sooner than now (${doneLab(b.m)}).`,`Cette hypothèse vous y mène ${monLen(b.m-r.m)} plus tôt (${doneLab(b.m)}).`):L(`That what-if takes ${monLen(r.m-b.m)} longer than now.`,`Cette hypothèse prend ${monLen(r.m-b.m)} de plus.`))}</p>`:b&&b.never&&!r.never?`<p class="note">${esc(L('Without that what-if you would never get there.','Sans cette hypothèse, ce ne serait jamais atteint.'))}</p>`:''}
  ${r.short?`<p class="note">${esc(L('Some months your spare money doesn’t cover the minimum payments.','Certains mois, l’argent disponible ne couvre pas les paiements minimums.'))}</p>`:''}
  ${!B.j?`<p class="note">${esc(L('No hourly wage yet, so this uses only your fixed pay.','Pas encore de taux horaire : seule la paie fixe est utilisée.'))}</p>`:''}</section>`}
 else head=`<p class="mute">${esc(L('Tick a debt or a goal above to see how long it takes.','Cochez une dette ou un objectif ci-dessus pour voir le temps nécessaire.'))}</p>`;
 let body='';
 if(W.view==='pay')body=`<section class="card"><h2>${esc(L('Next paycheques','Prochaines paies'))}</h2>${simPays(W)}</section>`;
 else if(W.view==='chart'){if(r)body=`<section class="card"><h2>${esc(L('Left to pay or save','Reste à payer ou épargner'))}</h2>${simChart(r.series.slice(0,Math.min(r.series.length,241)),L('Amount left over time','Montant restant dans le temps'))}</section>`;
  else{const ms=simMonths(W,12);let c=0;const s=[0,...ms.map(m=>c+=Math.max(0,m.spare))];body=`<section class="card"><h2>${esc(L('Spare money adding up over 12 months','Argent disponible cumulé sur 12 mois'))}</h2>${simChart(s,L('Spare money over time','Argent disponible dans le temps'))}</section>`}}
 else{const ms=r?r.months.slice(0,36):simMonths(W,12);
  body=`<section class="card"><h2>${esc(L('Month by month','Mois par mois'))}</h2><div class="scroll"><table class="tbl"><thead><tr><th>${esc(L('Month','Mois'))}</th><th class="num">${esc(L('Hours','Heures'))}</th><th class="num">${esc(L('Take-home','Net'))}</th><th class="num">${esc(L('Costs','Dépenses'))}</th><th class="num">${esc(L('Spare','Disponible'))}</th>${r?`<th class="num">${esc(L('Put toward it','Versé'))}</th><th class="num">${esc(L('Left','Reste'))}</th>`:''}</tr></thead><tbody>${ms.map(m=>`<tr><td>${esc(mLab(m.ym,{month:'short',year:'numeric'}))}</td><td class="num">${hFmt(m.h)}</td><td class="num">${f0(m.take)}</td><td class="num">${f0(m.cost)}</td><td class="num">${f0(m.spare)}</td>${r?`<td class="num">${f0(m.put)}</td><td class="num">${f0(m.left)}</td>`:''}</tr>`).join('')}</tbody></table></div>${r&&r.months.length>36?`<p class="mute sm">${esc(L(`First 36 of ${r.months.length} months.`,`36 premiers mois sur ${r.months.length}.`))}</p>`:''}</section>`}
 o.innerHTML=head+body}
const _dc22=decor2;decor2=function(r){_dc22(r);if(r==='simulate')paintSim()};
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset)return;const W=simW();
 if(t.dataset.simt!=null){W.pick[t.dataset.simt]=t.checked;paintSim();return}
 const k=t.dataset.sim;if(!k)return;W[k]=['cname','camt','cost'].includes(k)?t.value:+t.value;paintSim()});
A.simview=el=>{simW().view=el.dataset.v;$$('[data-a=simview]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===el.dataset.v));paintSim()};
A.simym=el=>{const W=simW(),v=+el.dataset.v;W.ym=v?addM(W.ym,v):CUR;const c=$('#simcal');if(c)c.outerHTML=simCal(W)};
A.simday=el=>{const d=el.dataset.d,sh=shiftsOf()[d],w=dayWork(d);
 modal(`<h2>${esc(wkLab(d))}</h2><form data-form="simday" data-d="${esc(d)}"><div class="fr"><label>${esc(L('Start','Début'))}<input type="time" name="s" value="${esc(w.s||'')}" required></label><label>${esc(L('End','Fin'))}<input type="time" name="e" value="${esc(w.e||'')}" required></label></div>
 ${w.k==='week'?`<p class="mute sm">${esc(L('From your usual week. Saving here changes this day only.','Selon votre semaine habituelle. Enregistrer ici change ce jour seulement.'))}</p>`:''}
 <div class="mfoot"><button type="button" class="btn" data-a="close">${esc(L('Cancel','Annuler'))}</button><div class="row">${sh||w.k==='week'?`<button type="button" class="btn" data-a="simclr" data-d="${esc(d)}">${esc(sh&&sh.off?L('Back to usual week','Revenir à la semaine habituelle'):weekOf()[WD[dowOf(d)]]?L('Day off','Congé'):L('Clear','Effacer'))}</button>`:''}<button class="btn p">${esc(L('Save shift','Enregistrer'))}</button></div></div></form>`)};
FM.simday=(fd,f)=>{const d=f.dataset.d,s=String(fd.get('s')||''),e=String(fd.get('e')||'');if(!isDate(d)||!isTime(s)||!isTime(e)||s===e){toast(L('Add a start and end time.','Ajoutez une heure de début et de fin.'));return}closeM();commit(()=>{simEnsure(S).shifts[d]={s,e}})};
A.simclr=el=>{const d=el.dataset.d;closeM();commit(()=>{const me=simEnsure(S),pat=!!me.week[WD[dowOf(d)]];if(me.shifts[d]&&me.shifts[d].off)delete me.shifts[d];else if(pat)me.shifts[d]={off:true};else delete me.shifts[d]})};
FM.simweek=fd=>{const w={};let bad=false;['mon','tue','wed','thu','fri','sat','sun'].forEach(k=>{const s=String(fd.get(k+'s')||''),e=String(fd.get(k+'e')||'');if(!s&&!e)return;if(!isTime(s)||!isTime(e)||s===e){bad=true;return}w[k]={s,e}});
 if(bad){toast(L('Each day needs both a start and an end time.','Chaque jour a besoin d’une heure de début et de fin.'));return}commit(()=>{simEnsure(S).week=w});toast(L('Usual week saved.','Semaine habituelle enregistrée.'))};

/* ---- voice, Ask AI and schedule photos: add_shift (a date) and week_day (every week) ---- */
Object.assign(OPS,{add_shift:['Simulate','Work shift',[['date','Date','pdate'],['start','Start','time'],['end','End','time']]],
 week_day:['Simulate','Every week',[['day','Day','wday'],['start','Start','time'],['end','End','time']]]});
const _vr22=viResolve;viResolve=function(raw){raw=Array.isArray(raw)?raw:[];const mine=[],rest=[];
 raw.forEach(o=>{if(o&&typeof o==='object'&&(o.op==='add_shift'||o.op==='week_day'))mine.push(o);else rest.push(o)});
 const base=_vr22(rest),seen=new Set(),extra=[];
 mine.forEach(o=>{const start=toTime(o.start),end=toTime(o.end);
  if(o.op==='add_shift'){const date=isDate(o.date)?o.date:'',k='s'+date+start+end,cur=shiftsOf()[date];if(seen.has(k)||(cur&&cur.s===start&&cur.e===end))return;seen.add(k);extra.push({op:o.op,date,start,end,on:true})}
  else{const day=String(o.day||'').toLowerCase().slice(0,3),k='w'+day+start+end,cur=weekOf()[day];if(seen.has(k)||(cur&&cur.s===start&&cur.e===end))return;seen.add(k);extra.push({op:o.op,day:WD.includes(day)?day:'',start,end,on:true})}});
 extra.sort((a,b)=>(a.op+(a.date||a.day)+a.start).localeCompare(b.op+(b.date||b.day)+b.start));return[...base,...extra]};
const _ob22=opBad;opBad=function(o){if(o.op==='add_shift'||o.op==='week_day'){if(o.op==='add_shift'&&!isDate(o.date))return L('Pick the date','Choisissez la date');if(o.op==='week_day'&&!WD.includes(o.day))return L('Pick the day','Choisissez le jour');
  if(!isTime(o.start)||!isTime(o.end))return L('Add a start and end time','Ajoutez une heure de début et de fin');if(o.start===o.end)return L('Start and end are the same','Le début et la fin sont identiques');return''}return _ob22(o)};
const _fv22=fval;fval=function(o,k,t){if(t==='time')return tLab(o[k]);if(t==='wday')return WDL()[o[k]]||'—';return _fv22(o,k,t)};
const _fi22=finput;finput=function(o,i,k,t){const a=`id="vo-${i}-${k}" data-vo="${i}|${k}"`;if(t==='time')return`<input type="time" ${a} value="${esc(isTime(o[k])?o[k]:'')}">`;
 if(t==='wday'){const N=WDL();return`<select ${a}><option value="">${esc(L('Choose','Choisir'))}</option>${['mon','tue','wed','thu','fri','sat','sun'].map(d=>`<option value="${d}"${d===o[k]?' selected':''}>${esc(N[d])}</option>`).join('')}</select>`}return _fi22(o,i,k,t)};
const _ap22=applyPersonal;applyPersonal=function(st,ops){_ap22(st,ops);ops.filter(o=>o.on&&!opBad(o)&&(o.op==='add_shift'||o.op==='week_day')).forEach(o=>{const me=simEnsure(st);
 if(o.op==='add_shift')me.shifts[o.date]={s:o.start,e:o.end};else me.week[o.day]={s:o.start,e:o.end}})};
const _os22=opSentence;opSentence=function(o){if(o.op==='add_shift')return L(`Work shift ${wkLab(o.date)}, ${tLab(o.start)} to ${tLab(o.end)}`,`Quart de travail le ${wkLab(o.date)}, de ${tLab(o.start)} à ${tLab(o.end)}`);
 if(o.op==='week_day')return L(`Every ${WDL()[o.day]||''}, ${tLab(o.start)} to ${tLab(o.end)}`,`Chaque ${WDL()[o.day]||''}, de ${tLab(o.start)} à ${tLab(o.end)}`);return _os22(o)};
/* the voice review screen links to the tab when shifts were confirmed */
const _vk22=A.viok;A.viok=function(...a){const n=UI.vi.ops.filter(o=>o.on&&!opBad(o)&&(o.op==='add_shift'||o.op==='week_day')).length;const r=_vk22.apply(this,a);
 if(n)toast(L(`${n} shift${n===1?'':'s'} saved to your schedule.`,`${n} quart(s) enregistré(s) dans votre horaire.`),L('Open Simulate','Ouvrir Simuler'),()=>{location.hash='simulate'});return r};
