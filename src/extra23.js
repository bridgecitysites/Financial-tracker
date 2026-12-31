/* ---------- Talk to it (extra23): one conversation that can change, open, simulate and answer ----------
   Builds on the voice bar (viResolve, viModal, A.viok) and Ask AI. What is new:
   - Tap the mic, talk as long as you like, tap it again: it goes by itself. Pauses no longer cut you off.
   - More things it can change: debts and accounts (rate, limit, minimum), moving or paying money between accounts,
     goals, bills, holdings, pay sources, days off. All of it still goes through the review screen first.
   - "acts" happen at once because they save nothing: open a page, change the month, undo, set up the Simulate tab.
   - "say" is a short answer shown under the bar (and read aloud if you turn that on).
   - In the review screen you can say "make that 45" and the list is corrected. Saying "yes" there saves it.
   - Deletes start ticked only when your own words asked for one. */
Object.assign(UI.vi,{said:'',reply:'',hist:[],tgt:'',fixT:'',fixing:null});
const R2=v=>Math.round((+v||0)*100)/100;
/* ---- changes it can make ---- */
OPS.add_account[2].push(['apr','Interest rate %','text'],['limit','Credit limit','text'],['min','Minimum payment','text']);
Object.assign(OPS,{
 edit_account:['Accounts','Change account',[['acct','Account','acct'],['name','Name','text'],['type','Type','atype'],['apr','Interest rate %','text'],['limit','Credit limit','text'],['min','Minimum payment','text']]],
 delete_account:['Accounts','Delete account',[['acct','Account','acct']]],
 transfer:['Transactions','Move money',[['from','From','acct'],['to','To','acct'],['amount','Amount','num'],['date','Date','date'],['note','Note','text']]],
 edit_goal:['Goals','Change goal',[['goal','Goal','goal'],['name','Name','text'],['target','Target','num'],['saved','Saved so far','text'],['by','By','month']]],
 delete_goal:['Goals','Delete goal',[['goal','Goal','goal']]],
 edit_recurring:['Recurring & bills','Change recurring item',[['rid','Item','rec'],['name','Name','text'],['amount','Amount','num'],['frequency','How often','freq'],['day','Day','num']]],
 delete_recurring:['Recurring & bills','Delete recurring item',[['rid','Item','rec']]],
 add_holding:['Investments','New holding',[['tick','Ticker','text'],['name','Name','text'],['sh','Shares','text'],['price','Price','text'],['acct','Account','acct']]],
 delete_pay:['About you','Remove pay source',[['pid','Pay source','psrc']]],
 day_off:['About you','Day off',[['date','Date','date']]]});
const V23=['edit_account','delete_account','transfer','edit_goal','delete_goal','delete_recurring','add_holding','delete_pay','day_off'];
const DELW=/\b(delet\w*|remov\w*|eras\w*|get rid|cancel\w*|clos\w*|drop\w*|clear\w*|no longer|don.?t (?:have|need|want)|sold|supprim\w*|enl[eè]v\w*|effac\w*|annul\w*|ferm\w*|retir\w*|vendu)\b/i;
const numS=v=>v==null||v===''||!Number.isFinite(+v)?'':String(R2(v));
/* "my Visa" when there are two cards called Visa must not pick one silently */
function pickOne(list,name,key='name'){const n=lc0(name);if(!n)return null;const ex=list.filter(x=>lc0(x[key])===n);if(ex.length)return ex.length===1?ex[0]:null;const h=list.filter(x=>lc0(x[key]).includes(n)||(lc0(x[key])&&n.includes(lc0(x[key]))));return h.length===1?h[0]:null}
const _vr23=viResolve;viResolve=function(raw){raw=(Array.isArray(raw)?raw:[]).slice(0,40);const mine=[],rest=[];
 raw.forEach(o=>{if(o&&typeof o==='object'&&V23.includes(o.op))mine.push(o);else rest.push(o)});const base=_vr23(rest),extra=[];
 let k=-1;const recs=rest.filter(o=>o&&o.op==='edit_recurring');base.forEach(x=>{if(x.op==='edit_recurring'){const o=recs[++k]||{},r=S.recurM.find(q=>q.id===x.rid)||pickOne(S.recurM,o.name)||{};x.name=String(o.new_name||r.name||'').slice(0,60);x.amount=o.amount!=null?pos(o.amount):Math.abs(+r.amt||0);x.frequency=['monthly','yearly'].includes(o.frequency)?o.frequency:(r.freq||'monthly');x.day=Math.min(31,Math.max(1,+o.day||+r.day||1))}
  if(x.op==='add_account'){['apr','limit','min'].forEach(q=>{x[q]=numS(x[q])});x.balance=LIAB.has(x.type)?Math.abs(x.balance):x.balance}
  if(x.op==='delete_transaction'&&!DELW.test(UI.vi.said))x.on=false});
 const bank=()=>S.accounts.find(a=>a.type==='checking')||S.accounts.find(a=>a.type==='savings')||null,del=DELW.test(UI.vi.said);
 mine.forEach(o=>{const a=pickOne(S.accounts,o.account),g=pickOne(S.goals,o.goal);let x=null;switch(o.op){
  case'edit_account':x={acct:a?a.id:'',name:String(o.new_name||(a&&a.name)||'').slice(0,60),type:ATYPES[o.type]?o.type:(a?a.type:'checking'),apr:numS(o.apr!=null?o.apr:a&&a.apr),limit:numS(o.limit!=null?o.limit:a&&a.limit),min:numS(o.min_payment!=null?o.min_payment:a&&a.min)};break;
  case'delete_account':x={acct:a?a.id:''};break;
  case'transfer':{const f=o.from?pickOne(S.accounts,o.from):bank(),t=pickOne(S.accounts,o.to);x={from:f?f.id:'',to:t?t.id:'',amount:pos(o.amount),date:isoD(o.date),note:String(o.note||'').slice(0,140)};break}
  case'edit_goal':x={goal:g?g.id:'',name:String(o.new_name||(g&&g.name)||'').slice(0,60),target:o.target!=null?pos(o.target):+(g&&g.target)||0,saved:numS(o.saved!=null?pos(o.saved):g&&g.saved),by:/^\d{4}-\d\d$/.test(String(o.by||''))?o.by:(g&&g.date?g.date.slice(0,7):'')};break;
  case'delete_goal':x={goal:g?g.id:''};break;
  case'delete_recurring':{const r=pickOne(S.recurM,o.name);x={rid:r?r.id:''};break}
  case'add_holding':{const h=a&&HOLD.has(a.type)?a:S.accounts.filter(q=>HOLD.has(q.type)).length===1?S.accounts.find(q=>HOLD.has(q.type)):null;x={tick:String(o.ticker||'').trim().toUpperCase().slice(0,12),name:String(o.name||'').slice(0,60),sh:numS(o.shares),price:numS(o.price),acct:h?h.id:''};break}
  case'delete_pay':{const s=pickOne(payList(S),o.name);x={pid:s?s.id:''};break}
  case'day_off':x={date:isDate(o.date)?o.date:''}}
  if(x)extra.push({op:o.op,...x,on:/^delete/.test(o.op)?del:true})});
 return[...base,...extra]};
const badNum=v=>v!==''&&v!=null&&(!Number.isFinite(+v)||+v<0);
const _ob23=opBad;opBad=function(o){const A1=ACC(),noA=L('Pick an account','Choisissez un compte');switch(o.op){
 case'add_account':if([o.apr,o.limit,o.min].some(badNum))return L('Use numbers for the rate, limit and minimum','Utilisez des nombres pour le taux, la limite et le minimum');break;
 case'edit_account':return!A1[o.acct]?noA:!String(o.name||'').trim()?L('Add a name','Ajoutez un nom'):[o.apr,o.limit,o.min].some(badNum)?L('Use numbers for the rate, limit and minimum','Utilisez des nombres pour le taux, la limite et le minimum'):'';
 case'delete_account':return A1[o.acct]?'':noA;
 case'transfer':return!A1[o.from]?L('Pick the account it comes from','Choisissez le compte de départ'):!A1[o.to]?L('Pick the account it goes to','Choisissez le compte d’arrivée'):o.from===o.to?L('Pick two different accounts','Choisissez deux comptes différents'):A1[o.from].cur!==A1[o.to].cur?L('These accounts use different currencies. Add it by hand','Ces comptes sont en devises différentes. Ajoutez-le à la main'):!pos(o.amount)?L('Add an amount','Ajoutez un montant'):'';
 case'edit_goal':case'delete_goal':return!S.goals.some(g=>g.id===o.goal)?L('Pick a goal','Choisissez un objectif'):o.op==='edit_goal'&&(!String(o.name||'').trim()||!(pos(o.target)>0)||badNum(o.saved))?L('Add a name and a target','Ajoutez un nom et une cible'):'';
 case'delete_recurring':return S.recurM.some(r=>r.id===o.rid)?'':L('Pick the recurring item','Choisissez l’élément récurrent');
 case'add_holding':return!o.tick?L('Add a ticker','Ajoutez un symbole'):!(+o.sh>0)?L('Add the number of shares','Ajoutez le nombre de parts'):badNum(o.price)?L('Use a number for the price','Utilisez un nombre pour le prix'):!A1[o.acct]||!HOLD.has(A1[o.acct].type)?L('Pick an investment account','Choisissez un compte de placement'):'';
 case'delete_pay':return payList(S).some(s=>s.id===o.pid)?'':L('Pick the pay source','Choisissez la source de paie');
 case'day_off':return isDate(o.date)?'':L('Pick the date','Choisissez la date')}return _ob23(o)};
const _fv23=fval;fval=function(o,k,t){if(t==='psrc'){const s=payList(S).find(x=>x.id===o[k]);return s?s.name:L('Not found','Introuvable')}return _fv23(o,k,t)};
const _fi23=finput;finput=function(o,i,k,t){if(t==='psrc')return`<select id="vo-${i}-${k}" data-vo="${i}|${k}"><option value="">${esc(L('Choose','Choisir'))}</option>${payList(S).map(s=>`<option value="${esc(s.id)}"${s.id===o[k]?' selected':''}>${esc(s.name)}</option>`).join('')}</select>`;return _fi23(o,i,k,t)};
const _ap23=applyPersonal;applyPersonal=function(st,ops){
 ops=ops.filter(o=>o.on&&!opBad(o)).map(o=>o.op==='add_account'?{...o,apr:o.apr===''?null:+o.apr,limit:o.limit===''?null:+o.limit,min:o.min===''?null:+o.min}:o);_ap23(st,ops);
 const acc=id=>st.accounts.find(a=>a.id===id),opt=v=>v===''||v==null?undefined:+v,xc=(st.cats.find(c=>c.group==='transfer')||{}).id||'uncat';
 const adj=t=>{const a=acc(t.acct);if(!a||(HOLD.has(a.type)&&st.holdings.some(h=>h.acct===a.id)))return;a.bal=R2((+a.bal||0)+(LIAB.has(a.type)?-1:1)*t.amt)};
 ops.forEach(o=>{switch(o.op){
  case'edit_account':{const a=acc(o.acct);if(a)Object.assign(a,{name:String(o.name).trim(),type:o.type,apr:opt(o.apr),limit:opt(o.limit),min:opt(o.min)});break}
  case'transfer':{const f=acc(o.from),t=acc(o.to);if(!f||!t)break;[[f,-1,t.name],[t,1,f.name]].forEach(([a,s,n])=>{const x={id:uid(),d:o.date,amt:s*pos(o.amount),merch:s<0?L('To ','Vers ')+n:L('From ','De ')+n,acct:a.id,cat:xc,tags:[],note:o.note||'',excl:false,review:false};st.tx.unshift(x);adj(x)});st.tx.sort((a,b)=>String(b.d).localeCompare(String(a.d)));break}
  case'edit_goal':{const g=st.goals.find(x=>x.id===o.goal);if(g)Object.assign(g,{name:String(o.name).trim(),target:pos(o.target),saved:o.saved===''?+g.saved||0:pos(o.saved),date:o.by?o.by+'-01':''});break}
  case'edit_recurring':{const r=st.recurM.find(x=>x.id===o.rid);if(r&&o.name!=null){r.name=String(o.name).trim()||r.name;r.freq=o.frequency||r.freq;r.day=Math.min(31,Math.max(1,+o.day||r.day||1))}break}
  case'add_holding':st.holdings.push({id:uid(),acct:o.acct,tick:String(o.tick).toUpperCase(),name:o.name||'',sh:+o.sh,price:+o.price||0,cost:+o.price||0,er:0,cls:'Other'});break;
  case'day_off':simEnsure(st).shifts[o.date]={off:true}}});
 /* deletes last, so nothing else in the same breath points at something already gone */
 ops.forEach(o=>{switch(o.op){
  case'delete_account':st.accounts=st.accounts.filter(a=>a.id!==o.acct);st.tx=st.tx.filter(t=>t.acct!==o.acct);st.holdings=st.holdings.filter(h=>h.acct!==o.acct);st.goals.forEach(g=>{if(g.acct===o.acct)g.acct=''});break;
  case'delete_goal':st.goals=st.goals.filter(g=>g.id!==o.goal);break;
  case'delete_recurring':st.recurM=st.recurM.filter(r=>r.id!==o.rid);break;
  case'delete_pay':{const me=meEnsure(st);me.pay=me.pay.filter(s=>s.id!==o.pid)}}})};
const _os23=opSentence;opSentence=function(o){const n=(k,t)=>fval(o,k,t);switch(o.op){
 case'add_account':{const s=_os23(o);return LIAB.has(o.type)?L(`New debt: ${o.name}, you owe ${f2(+o.balance||0)}${o.apr?` at ${o.apr}%`:''}`,`Nouvelle dette : ${o.name}, vous devez ${f2(+o.balance||0)}${o.apr?` à ${o.apr} %`:''}`):s}
 case'edit_account':return L(`Change ${n('acct','acct')}`,`Modifier ${n('acct','acct')}`)+[o.name!==n('acct','acct')?` → ${o.name}`:'',o.apr?`, ${o.apr}%`:'',o.limit?`, ${L('limit','limite')} ${f2(+o.limit)}`:'',o.min?`, ${L('minimum','minimum')} ${f2(+o.min)}`:''].join('');
 case'delete_account':{const c=S.tx.filter(t=>t.acct===o.acct).length;return L(`Delete ${n('acct','acct')}${c?` and its ${c} transactions`:''}`,`Supprimer ${n('acct','acct')}${c?` et ses ${c} transactions`:''}`)}
 case'transfer':return L(`Move ${f2(pos(o.amount))} from ${n('from','acct')} to ${n('to','acct')}`,`Déplacer ${f2(pos(o.amount))} de ${n('from','acct')} vers ${n('to','acct')}`);
 case'edit_goal':return L(`Goal “${o.name}”: ${f2(pos(o.target))}${o.by?' by '+n('by','month'):''}`,`Objectif « ${o.name} » : ${f2(pos(o.target))}${o.by?' d’ici '+n('by','month'):''}`);
 case'delete_goal':return L(`Delete the goal “${n('goal','goal')}”`,`Supprimer l’objectif « ${n('goal','goal')} »`);
 case'edit_recurring':return L(`${o.name||n('rid','rec')} becomes ${f2(pos(o.amount))}, ${o.frequency==='yearly'?'yearly':'monthly'}, day ${o.day}`,`${o.name||n('rid','rec')} devient ${f2(pos(o.amount))}, ${o.frequency==='yearly'?'chaque année':'chaque mois'}, le ${o.day}`);
 case'delete_recurring':return L(`Delete ${n('rid','rec')} from your bills and income`,`Supprimer ${n('rid','rec')} de vos récurrents`);
 case'add_holding':return L(`You own ${o.sh} shares of ${o.tick}`,`Vous détenez ${o.sh} parts de ${o.tick}`);
 case'delete_pay':return L(`Stop counting pay from ${n('pid','psrc')}`,`Ne plus compter la paie de ${n('pid','psrc')}`);
 case'day_off':return L(`Day off ${wkLab(o.date)}`,`Congé le ${wkLab(o.date)}`)}return _os23(o)};

/* ---- what the AI is told ---- */
const viPages=()=>NAV.filter(n=>V[n[0]]&&(n[0]!=='business'||famAdmin())).map(n=>n[0]);
const VI23=()=>`{"op":"edit_account","account":"","new_name":"","type":"","apr":0,"limit":0,"min_payment":0}  (only the fields that change)
{"op":"delete_account","account":""}
{"op":"transfer","from":"","to":"","amount":0,"date":"YYYY-MM-DD","note":""}  (money between their own accounts, and every payment on a credit card or loan listed in accounts. Leave "from" as "" if they did not say)
{"op":"edit_goal","goal":"","new_name":"","target":0,"saved":0,"by":"YYYY-MM"}  (only the fields that change)
{"op":"delete_goal","goal":""}
{"op":"edit_recurring","name":"<existing recurring item>","new_name":"","amount":0,"frequency":"monthly|yearly","day":1}  (only the fields that change)
{"op":"delete_recurring","name":""}
{"op":"add_holding","ticker":"","name":"","shares":0,"price":0,"account":""}
{"op":"delete_pay","name":""}
{"op":"day_off","date":"YYYY-MM-DD"}
More rules:
- A new debt (a card, a loan, money they owe someone) is add_account with type "credit" or "loan" and balance = what they owe, as a positive number, plus apr, limit and min_payment if they said them.
- Paying a debt is transfer, never add_transaction. Buying something with a card is add_transaction on that card.
- Money lost (stolen, a bet, a fine, sold at a loss for cash) is add_transaction with direction "out". An investment that went down is set_price or set_balance.
- Delete only when they clearly ask for it.
"say": your spoken answer to them, plain and short (under 60 words, ${LANG==='fr'?'in Canadian French':'in the language they used'}). Answer questions from CONTEXT numbers only; if the number is not there, say so. When ops is not empty, say what you put up for review and never claim it is saved. Ask one short question if a key detail is missing. "" if there is nothing to add.
"acts": things to do right now that save nothing. Use [] unless they ask for one:
{"act":"open","page":"${viPages().join('|')}"}
{"act":"month","month":"YYYY-MM"}  (show that month)
{"act":"undo"}  (only when they ask to undo)
{"act":"simulate","add_income":[{"name":"","amount":0,"per":"week|two_weeks|month|year"}],"remove_income":[""],"extra_hours_per_week":0,"wage_change_per_hour":0,"share_percent":0,"monthly_costs":0,"extra_monthly_costs":0,"targets":["<debt or goal name, or all debts, or all goals>"],"custom_name":"","custom_amount":0,"reset":false}  (a "what if" on the Simulate page; include only what they said. An imagined or possible income is add_income here; income they really have is set_pay. Never turn a what-if into an op.)`;
function viCtx23(){const c={};try{const mk=ym=>{const s=mStats(ym);return{month:ym,income:Math.round(s.inc),spending:Math.round(s.spend),topCategories:Object.entries(s.by||{}).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>cOf(k).name+' '+Math.round(v))}};
  c.netWorth=Math.round(nwSeries().at(-1).v);c.months=[CUR,addM(CUR,-1)].map(mk);if(SEL!==CUR&&SEL!==addM(CUR,-1))c.months.push(mk(SEL));
  c.debts=debts().map(d=>({name:d.name,owed:R2(d.bal),apr:d.apr,min:d.min}));c.goalDetails=S.goals.map(g=>({name:g.name,target:+g.target||0,saved:R2(gSaved(g)),by:g.date?g.date.slice(0,7):null}));
  c.recurringDetails=S.recurM.slice(0,60).map(r=>({name:r.name,amount:r.amt,freq:r.freq,day:r.day}));c.budgets=Object.entries(S.bud[SEL]||{}).filter(([,v])=>v>0).slice(0,40).map(([k,v])=>cOf(k).name+' '+v);
  const p=ppEnd('next');if(p){const q=payPreview(p);c.nextPayday={date:p,payArriving:Math.round(q.pay),billsBefore:Math.round(-q.bills),expectedChequing:Math.round(q.after)}}
  const W=simW();c.simulation={extraIncome:simInc23(W),extraHours:+W.xh||0,wageChange:+W.xr||0,share:+W.share,monthlyCosts:Math.round(simCost(W)),result:simSay(W)}}catch(e){console.error(e)}return c}
/* the pending list in words, so a correction can be applied to the whole list */
const viPend=ops=>ops.map((o,i)=>{const f=(OPS[o.op]||[,,[]])[2],ref=o.tx&&Object.keys(UI.vi.refs).find(k=>UI.vi.refs[k]===o.tx);return{n:i+1,op:o.op,...(ref?{ref}:{}),ticked:!!o.on,...Object.fromEntries(f.filter(([k])=>k!=='tx'&&o[k]!==''&&o[k]!=null).map(([k,,t])=>[k,t==='num'?+o[k]||0:['text','date','month','time','pdate'].includes(t)?o[k]:fval(o,k,t)]))}});
const viTalk=()=>{const v=UI.vi,h=v.hist.slice(-4);return(h.length?`EARLIER IN THIS TALK (for "it", "that one", "also"): ${JSON.stringify(h)}\n`:'')+(v.fixing?`WAITING FOR THEIR OK (not saved yet): ${JSON.stringify(viPend(v.fixing))}\nWhat they say now corrects that list. Return the COMPLETE list as ops in the shapes above: unchanged items again exactly, changed items corrected, dropped items left out, new items added. No acts.\n`:'')};

/* ---- things that happen at once ---- */
const PAGEW={dashboard:/^(home|overview|dashboard|aper[cç]u|accueil)$/,accounts:/^(accounts?|comptes?)$/,transactions:/^(transactions?)$/,budget:/^(budgets?)$/,family:/^(family|famille)$/,familyview:/^(family overview|aper[cç]u familial)$/,cashflow:/^(cash ?flow|reports?|cash ?flow (?:and|&) reports?|flux|rapports?)$/,recurring:/^(recurring|bills?|subscriptions?|recurring (?:and|&) bills|factures?|r[eé]currents?|abonnements?)$/,goals:/^(goals?|objectifs?)$/,simulate:/^(simulat(?:e|ion|or)|simuler)$/,debt:/^(debts?|debt payoff|payoff|dettes?)$/,invest:/^(investments?|investing|stocks|placements?)$/,plan:/^(retirement|fire|plan|retirement (?:and|&) fire|retraite)$/,assistant:/^(ask ai|chat|assistant)$/,setup:/^(setup|settings?|setup (?:and|&) data|param[eè]tres?|r[eé]glages?)$/,business:/^(business|entreprise)$/};
const viPage=p=>{p=lc0(p).replace(/^(?:the|my|la|le|les|mes|mon|ma)\s+/,'').replace(/\s+(?:page|tab|screen|section)$/,'');const all=viPages();return all.includes(p)?p:all.find(k=>PAGEW[k]&&PAGEW[k].test(p))||''};
const pageName=k=>T((NAV.find(n=>n[0]===k)||['',k])[1]);
const perMonth={week:52/12,two_weeks:26/12,month:1,year:1/12};
function viActs(acts,said){const done=[];(Array.isArray(acts)?acts:[]).slice(0,6).forEach(a=>{if(!a||typeof a!=='object')return;
 if(a.act==='open'){const p=viPage(a.page);if(!p)return;if(route()!==p)location.hash=p;done.push(L(`Opened ${pageName(p)}.`,`${pageName(p)} est ouvert.`))}
 else if(a.act==='month'){const m=String(a.month||'');if(/^\d{4}-(0[1-9]|1[0-2])$/.test(m)&&m<=addM(CUR,1)&&m>=months()[0]){SEL=m;MEMO={};done.push(L(`Showing ${mLab(m,{month:'long',year:'numeric'})}.`,`Affichage : ${mLab(m,{month:'long',year:'numeric'})}.`))}else done.push(L('There is nothing for that month.','Il n’y a rien pour ce mois.'))}
 else if(a.act==='undo'){if(!/\b(undo|take (?:that|it) back|revert|annul\w*|d[eé]fai\w*)\b/i.test(said))return;if(UNDO.length){A.undo();done.push(L('Undone.','Annulé.'))}else done.push(L('There is nothing to undo.','Il n’y a rien à annuler.'))}
 else if(a.act==='simulate'){const r=simApply(a);if(r){if(route()!=='simulate')location.hash='simulate';done.push(r)}}});return done}
/* ---- the simulation: imagined income, and what-ifs by voice ---- */
const incKey=()=>'mhap-siminc-'+UID;
function simInc23(W){if(W.incFor!==UID){W.incFor=UID;let x=[];try{x=JSON.parse(localStorage.getItem(incKey())||'[]')}catch(e){}W.inc=(Array.isArray(x)?x:[]).filter(i=>i&&pos(i.amt)>0).slice(0,12).map(i=>({n:String(i.n||'').slice(0,40),amt:R2(pos(i.amt))}))}return W.inc||[]}
const incSave=W=>{try{localStorage.setItem(incKey(),JSON.stringify(W.inc||[]))}catch(e){}};
const incAdd=(W,n,amt)=>{const l=simInc23(W);n=String(n||'').replace(/\s+/g,' ').trim().slice(0,40)||L('Extra income','Revenu de plus');amt=R2(pos(amt));if(!amt)return'';const o=l.find(i=>lc0(i.n)===lc0(n));if(o)o.amt=amt;else if(l.length<12)l.push({n,amt});incSave(W);return n};
const _si23=simInc;simInc=function(from,to,W,B){const r=_si23(from,to,W,B),x=W.noInc?0:sum(simInc23(W).map(i=>i.amt))*(dDiff(from,to)+1)/dim(from.slice(0,7));return x?{...r,take:r.take+x}:r};
function simSay(W){if(!Object.entries(W.pick||{}).some(([,v])=>v)){const m=simMonths(W,2)[1];return L(`That leaves about ${f0(m.spare)} a month after costs.`,`Il reste environ ${f0(m.spare)} par mois après les dépenses.`)}
 const r=simRun(W);if(!r)return'';return r.never?L('At that pace it never gets there.','À ce rythme, ce n’est jamais atteint.'):L(`Done by ${doneLab(r.m)}, in ${monLen(r.m)}${r.interest>.5?`, with ${f0(r.interest)} of interest`:''}.`,`Terminé en ${doneLab(r.m)}, dans ${monLen(r.m)}${r.interest>.5?`, avec ${f0(r.interest)} d’intérêts`:''}.`)}
function simApply(a){const W=simW(),clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,+v||0)),has=k=>a[k]!=null&&a[k]!==''&&Number.isFinite(+a[k]),miss=[];simInc23(W);
 if(a.reset===true){Object.assign(W,{share:100,xh:0,xr:0,cost:'',pick:{},cname:'',camt:'',inc:[]});incSave(W)}
 (Array.isArray(a.remove_income)?a.remove_income:[]).forEach(n=>{const o=pickOne(W.inc.map(i=>({name:i.n,i})),n);if(o)W.inc=W.inc.filter(i=>i!==o.i)});incSave(W);
 (Array.isArray(a.add_income)?a.add_income:[]).slice(0,8).forEach(i=>{if(!i||!perMonth[i.per]){if(i&&i.name)miss.push(L(`how often ${i.name} pays`,`la fréquence de ${i.name}`));return}if(!incAdd(W,i.name,pos(i.amount)*perMonth[i.per]))miss.push(L(`the amount for ${i.name||'that income'}`,`le montant de ${i.name||'ce revenu'}`))});
 if(has('extra_hours_per_week'))W.xh=clamp(a.extra_hours_per_week,0,60);if(has('wage_change_per_hour'))W.xr=clamp(a.wage_change_per_hour,-50,200);if(has('share_percent')&&+a.share_percent>0)W.share=clamp(a.share_percent,0,100);
 if(has('monthly_costs')&&+a.monthly_costs>0)W.cost=String(R2(pos(a.monthly_costs)));if(has('extra_monthly_costs')&&+a.extra_monthly_costs)W.cost=String(R2(Math.max(0,simCost(W)+(+a.extra_monthly_costs))));
 (Array.isArray(a.targets)?a.targets:[]).forEach(t=>{const s=lc0(t);if(/^all (?:my )?debts?$|^toutes? (?:mes|les) dettes$/.test(s))debts().forEach(d=>{W.pick['d:'+d.id]=true});else if(/^all (?:my )?goals?$|^tous (?:mes|les) objectifs$/.test(s))S.goals.forEach(g=>{W.pick['g:'+g.id]=true});
  else{const d=pickOne(debts(),t),g=d?null:pickOne(S.goals,t);if(d)W.pick['d:'+d.id]=true;else if(g)W.pick['g:'+g.id]=true;else if(s)miss.push(String(t).slice(0,40))}});
 if(has('custom_amount')&&pos(a.custom_amount)>0){W.cname=String(a.custom_name||'').slice(0,40);W.camt=String(R2(pos(a.custom_amount)));W.pick.c=true}
 return L('Simulation updated. ','Simulation mise à jour. ')+simSay(W)+(miss.length?' '+L(`I couldn’t use: ${miss.join(', ')}.`,`Je n’ai pas pu utiliser : ${miss.join(', ')}.`):'')}
const _sc23=simCtl;simCtl=function(W){const l=simInc23(W);return _sc23(W).replace('<div class="seg" role="group"',()=>`<div class="siminc"><h3>${esc(L('Imagined income','Revenu imaginé'))}</h3>${l.length?`<div class="list">${l.map((i,k)=>`<div class="li"><span>${esc(i.n)} <span class="mute sm">${esc(f2(i.amt))} ${esc(L('a month','par mois'))}</span></span><span class="row"><button class="btn sm" data-a="increal" data-i="${k}">${esc(L('Make it real','Rendre réel'))}</button><button class="btn sm" data-a="incdel" data-i="${k}" aria-label="${esc(L('Remove','Retirer'))} ${esc(i.n)}">${esc(L('Remove','Retirer'))}</button></span></div>`).join('')}</div>`:''}<div class="row siminp"><input id="incn" placeholder="${esc(L('Side gig, rent…','Petit boulot, loyer…'))}" aria-label="${esc(L('Income name','Nom du revenu'))}" maxlength="40"><input id="inca" type="number" min="0" step="any" inputmode="decimal" placeholder="${esc(L('After tax, a month','Net par mois'))}" aria-label="${esc(L('Amount a month after tax','Montant net par mois'))}"><button class="btn" data-a="incadd">${esc(L('Add','Ajouter'))}</button></div><p class="mute sm">${esc(L('Only for this simulation, and only on this device.','Seulement pour cette simulation, sur cet appareil.'))}</p></div><div class="seg" role="group"`)};
A.incadd=()=>{const W=simW();if(incAdd(W,$('#incn').value,$('#inca').value))render();else toast(L('Add an amount first.','Ajoutez d’abord un montant.'))};
A.incdel=el=>{const W=simW();simInc23(W).splice(+el.dataset.i,1);incSave(W);render()};
A.increal=el=>{const i=simInc23(simW())[+el.dataset.i];if(!i)return;UI.vi.fixing=null;UI.vi.said='';UI.vi.summary='';UI.vi.unclear=[];UI.vi.edit=false;UI.prov='';UI.vi.ops=viResolve([{op:'set_pay',name:i.n,fixed_amount_per_paycheque:i.amt,pay_frequency:'monthly'}]);UI.vi.real={ops:UI.vi.ops,n:i.n};viModal()};

/* ---- the answer under the bar ---- */
const readOn=()=>{try{return localStorage.getItem('mhap-visay')==='1'}catch(e){return false}};
function viReply(text,talked){UI.vi.reply=String(text||'').trim().slice(0,700);const b=$('#visay');if(b)b.outerHTML=sayBox();if(talked!==false&&UI.vi.reply&&readOn())say(UI.vi.reply)}
const sayBox=()=>{const v=UI.vi;return`<div id="visay" class="visay" data-notr role="status"${v.reply?'':' hidden'}><p>${esc(v.reply)}</p><div class="row"><button class="btn sm" data-a="saytog" aria-pressed="${readOn()}">${readOn()?'🔊 '+esc(L('Reads aloud','Lecture à voix haute')):'🔇 '+esc(L('Read aloud','Lire à voix haute'))}</button><button class="btn sm" data-a="saycl">${esc(L('Close','Fermer'))}</button></div></div>`};
A.saytog=()=>{const on=!readOn();try{localStorage.setItem('mhap-visay',on?'1':'0')}catch(e){}if(!on&&window.speechSynthesis)speechSynthesis.cancel();viReply(UI.vi.reply)};
A.saycl=()=>{if(window.speechSynthesis)speechSynthesis.cancel();UI.vi.hist=[];viReply('')};
const _vb23=viBar;viBar=function(r){return _vb23(r).replace(/<\/section>$/,()=>sayBox()+'</section>')};
/* after the AI answers: true = nothing to review, so no review screen */
function viGot(r,said){const v=UI.vi,was=v.fixing;v.fixing=null;
 if(was){if(!v.ops.length){v.ops=was;v.note=String((r&&r.say)||'')||L('I couldn’t apply that. The list is unchanged.','Je n’ai pas pu l’appliquer. La liste n’a pas changé.')}else v.note=String((r&&r.say)||'').slice(0,300);v.text='';v.fixT='';viModal();return true}
 const done=viActs(r&&r.acts,said),txt=[String((r&&r.say)||'').trim(),...done].filter(Boolean).join(' ');
 v.hist.push({they:said.slice(0,600),you:(txt||v.summary).slice(0,400)});v.hist=v.hist.slice(-6);v.note='';if(!v.ops.length&&!txt)return false;
 if(!v.ops.length){v.text='';render()}viReply([txt,!v.ops.length&&v.unclear.length?L('I wasn’t sure about: ','Je n’étais pas sûr de : ')+v.unclear.join('; ')+'.':''].filter(Boolean).join(' '));return!v.ops.length}
/* simple commands work at once, with or without the AI */
function viQuick(said){const s=said.trim().replace(/[.!?]+$/,'');let m;
 if(/^(?:please )?(?:undo|undo (?:that|it|the last (?:one|change))|annuler?|annule [cç]a)$/i.test(s))return{acts:[{act:'undo'}]};
 if((m=s.match(/^(?:please |can you )?(?:open|go to|show me|show|take me to|ouvre|va [aà]|vas [aà]|montre(?:-moi)?)\s+(.{2,40})$/i))&&viPage(m[1]))return{acts:[{act:'open',page:viPage(m[1])}]};return null}
const _lv23=localVi;localVi=function(said){
 /* "I owe 2,000 on my Visa" without the AI: a new debt */
 const m=said.match(/^(?:i (?:now )?owe|add (?:a )?(?:new )?debt(?: of)?|new debt(?: of)?|je dois)\s+\$?\s*([\d., ]*\d)\s*(?:\$|dollars?|bucks)?\s+(?:on|to|for|sur|à|pour)\s+(?:my |the |ma |mon |la |le )?(.{2,40}?)[.!]?$/i);
 if(m&&!pick(S.accounts,m[2])){const card=/visa|master|amex|credit|card|carte/i.test(m[2]),amt=lpAmounts(m[1])[0];if(amt){const v=UI.vi;v.summary='';v.unclear=[];v.ops=viResolve([{op:'add_account',name:m[2].replace(/^./,c=>c.toUpperCase()),type:card?'credit':'loan',balance:amt}]);v.edit=false;v.busy=false;UI.prov=L('this device (no AI)','cet appareil (sans IA)');viModal();return}}
 _lv23(said)};
const _go23=A.vigo;A.vigo=async function(){const ta=$('#vit');if(ta&&!UI.vi.fixing)UI.vi.text=ta.value;if(UI.vi.busy)return;UI.vi.note='';
 if(DICT&&DICT.active()){UI.vi.auto=false;try{await DICT.stop()}catch(e){}}
 const said=UI.vi.text.trim();UI.vi.said=said;if(said&&!UI.vi.img&&!UI.vi.fixing){const q=viQuick(said);if(q){UI.vi.ops=[];UI.vi.unclear=[];UI.vi.summary='';viGot(q,said);return}}
 return _go23.apply(this,arguments)};

/* ---- fix the review list by talking ---- */
const _vm23=viModal;viModal=function(){_vm23();const v=UI.vi,box=$('#modal .mbox'),foot=$('#modal .mfoot,#modal .bfoot');if(!box||!foot||!v.ops.length)return;
 if(!isT('donna')||v.edit)v.ops.forEach((o,i)=>{if(!V23.includes(o.op)&&!(o.op==='add_account'&&LIAB.has(o.type)))return;if(v.edit)return;const c=$$('#modal .vop')[i],p=c&&c.querySelector('p');if(p&&!opBad(o)){const s=document.createElement('p');s.className='vsay';s.textContent=opSentence(o)+(o.on?'':' '+L('(not ticked: press Edit, then Keep)','(non coché : Modifier, puis Garder)'));p.replaceWith(s)}});
 const d=document.createElement('div');d.className='vifixrow';d.setAttribute('data-notr','');d.innerHTML=`${v.note?`<p class="note">${esc(v.note)}</p>`:''}<div class="row">${DICT?`<button class="mic" id="fixmic" data-a="fixmic" aria-label="${esc(L('Say what to fix','Dites quoi corriger'))}">${MIC}</button>`:''}<input id="vifix" value="${esc(v.fixT)}" autocomplete="off" aria-label="${esc(L('Say or type what to fix','Dites ou écrivez quoi corriger'))}" placeholder="${esc(L('Not right? “Make that 45”','Pas exact ? « Mets plutôt 45 »'))}"><button class="btn" data-a="vifix" id="vifixb">${esc(L('Fix it','Corriger'))}</button></div>`;foot.before(d)};
const YES=/^(?:yes|yep|yeah|ok|okay|correct|that.?s right|looks good|confirm|save|oui|c.?est (?:bon|exact)|enregistre)(?:[\s,]+(?:yes|save|confirm|it|them|all|please|that.?s right|looks good|everything|oui|tout|enregistre))*$/i,NOPE=/^(?:no[\s,]+)?(?:cancel|never ?mind|forget it|stop|annule(?:r)?|laisse tomber)(?: (?:it|that|all|everything|tout))?$/i;
A.vifix=async()=>{const v=UI.vi,i=$('#vifix');if(v.busy)return;if(DICT&&DICT.active()&&v.tgt==='fix'){v.auto=false;await DICT.stop()}const s=String(i?i.value:v.fixT).trim().replace(/[.!]+$/,'');v.tgt='';if(!s)return;
 if(YES.test(s)){v.fixT='';if($('#modal [data-a=viok]:not([disabled])'))A.viok();return}if(NOPE.test(s)){v.fixT='';A.vicancel();return}
 if(!AI){v.fixT=s;v.note=L('Fixing by voice needs the AI, which isn’t available right now. Press Edit to change it.','La correction vocale nécessite l’IA, non disponible pour l’instant. Appuyez sur Modifier.');viModal();return}
 const b=$('#vifixb');if(b){b.disabled=true;b.textContent=L('Working…','En cours…')}v.fixT=s;v.fixing=v.ops;v.text=s;await A.vigo()};
A.fixmic=async()=>{const v=UI.vi;if(!DICT)return;if(DICT.active()){if(v.tgt==='fix')A.vifix();return}v.tgt='fix';v.fixT='';const i=$('#vifix');if(i)i.value='';DICT.start().catch(()=>{v.tgt='';toast(L('Couldn’t start listening. Try again, or type instead.','Impossible d’écouter. Réessayez ou écrivez.'))})};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='vifix'){e.preventDefault();A.vifix()}});
document.addEventListener('input',e=>{if(e.target.id==='vifix')UI.vi.fixT=e.target.value});
/* a stopped mic when the review closes; streams made real leave the what-if list */
const stopFix=()=>{if(DICT&&DICT.active()&&UI.vi.tgt==='fix'){UI.vi.auto=false;DICT.stop()}UI.vi.tgt='';UI.vi.fixT='';UI.vi.note=''};
const _vk23=A.viok;A.viok=function(...a){const v=UI.vi,n=v.ops.filter(o=>o.on&&!opBad(o)).length,rl=v.real&&v.real.ops===v.ops&&n?v.real.n:'';stopFix();if(n)v.hist.push({they:'(pressed save)',you:`saved ${n}`});if(rl){const W=simW();W.inc=simInc23(W).filter(i=>i.n!==rl);incSave(W)}v.real=null;const r=_vk23.apply(this,a);if(n)viReply(L(`Saved ${n} change${n>1?'s':''}.`,`${n} changement${n>1?'s':''} enregistré${n>1?'s':''}.`));return r};
const _vc23=A.vicancel;A.vicancel=function(...a){stopFix();UI.vi.real=null;viReply('');return _vc23.apply(this,a)};

/* ---- the mic: talk as long as you like, tap again when done ---- */
const _wi23=wire;wire=function(d){_wi23(d);const v=UI.vi,put=t=>{const c=$('#chatq');if(v.tgt==='fix'){v.fixT=(v.fixT+' '+t).trim();const i=$('#vifix');if(i)i.value=v.fixT}else if(c)c.value=(c.value+' '+t).trim()};
 d.onFinal(({text})=>{if(v.tgt){put(text.trim());return}let t=v.text;if(!t.trim())text=text.replace(/^\s+/,'');v.text=t+text;v.partial='';const ta=$('#vit');if(ta){ta.value=v.text;grow(ta)}const p=$('#vip');if(p)p.textContent=v.listening?viHear():''});
 d.onPartial(({text})=>{v.partial=v.tgt?'':text;const p=$('#vip');if(p&&!v.tgt)p.textContent=text||(v.listening?viHear():'')});
 d.onState(({state,reason})=>{v.listening=state!=='idle';paintMic();[$('#fixmic'),$('#chatmic')].forEach(b=>{if(b)b.classList.toggle('on',v.listening)});const p=$('#vip');if(p&&!v.tgt&&!v.busy)p.textContent=v.listening?viHear():'';
  if(state==='idle'&&reason==='unavailable'){DICT=null;render()}else if(state==='idle'&&reason==='not_granted')toast('Microphone access is off for this page. You can type instead.')})};
const viHear=()=>L('Listening. Take your time, then tap the mic again when you’re done.','J’écoute. Prenez votre temps, puis touchez encore le micro quand vous avez fini.');
const _mi23=A.vimic;A.vimic=async()=>{if(!DICT)return;const v=UI.vi;if(DICT.active()){await DICT.stop();if(v.text.trim()&&!v.busy)A.vigo();return}v.tgt='';if(window.speechSynthesis)speechSynthesis.cancel();return _mi23()};
/* the same mic in Ask AI */
const _va23=V.assistant;V.assistant=function(){return _va23().replace(/(<form data-form="chat"[^>]*>)/,(x)=>x+(DICT?`<button type="button" class="mic" id="chatmic" data-a="chatmic" aria-label="${esc(L('Speak','Parler'))}">${MIC}</button>`:''))};
A.chatmic=async()=>{const v=UI.vi;if(!DICT)return;if(DICT.active()){await DICT.stop();v.tgt='';const f=$('#chatmic').closest('form'),i=f.querySelector('[name=q]');if(i&&i.value.trim())f.requestSubmit();return}v.tgt='chat';if(window.speechSynthesis)speechSynthesis.cancel();DICT.start().catch(()=>{v.tgt='';toast(L('Couldn’t start listening. Try again, or type instead.','Impossible d’écouter. Réessayez ou écrivez.'))})};
