/* ---------- Ask AI as a real conversation (extra19) ----------
   Before: one question in, one answer out, and the chat could only read your numbers.
   Now: you can just tell it things ("I make $20 an hour, about 30 hours a week"). It answers like a person,
   asks one short follow-up when a key detail is missing, and offers changes. The offers use the SAME review
   screen as the voice bar: nothing is saved until you press Confirm, and Undo works as usual.
   What it remembers lives in S.me (saved with your account): your pay and a short list of facts you can delete.
   New ops: remember, set_pay, edit_recurring. Everything else reuses the existing ops. */
/* ---- pay sources: S.me.pay = [{id,name,kind:'hourly'|'fixed',rate,hours,amount,freq,next,net,tax}] ---- */
const MEPAY={weekly:'weekly',biweekly:'every 2 weeks',semimonthly:'twice a month',monthly:'monthly'};
const MEPAYFR={weekly:'chaque semaine',biweekly:'aux 2 semaines',semimonthly:'deux fois par mois',monthly:'chaque mois'};
const payFreqLab=f=>LANG==='fr'?(MEPAYFR[f]||''):(MEPAY[f]||'');
const PERIODS={weekly:1,biweekly:2,semimonthly:52/24,monthly:52/12};
const dDiff=(a,b)=>Math.round((Date.UTC(+b.slice(0,4),+b.slice(5,7)-1,+b.slice(8,10))-Date.UTC(+a.slice(0,4),+a.slice(5,7)-1,+a.slice(8,10)))/864e5);
const isDate=d=>/^\d{4}-\d\d-\d\d$/.test(String(d||''));
const strN=v=>pos(v)?String(Math.round(pos(v)*100)/100):'';
const meOf=()=>S.me||{};
const meFacts=()=>Array.isArray(meOf().facts)?meOf().facts:[];
function meEnsure(st){st.me=st.me&&typeof st.me==='object'?st.me:{};if(!Array.isArray(st.me.facts))st.me.facts=[];if(!Array.isArray(st.me.pay))st.me.pay=[];
 if(st.me.wage&&st.me.wage.rate&&!st.me.pay.length){const w=st.me.wage;st.me.pay.push({id:uid(),name:'Job',kind:'hourly',rate:pos(w.rate),hours:pos(w.hours),amount:0,freq:w.freq||'biweekly',next:'',net:pos(w.net)||0,tax:0})}delete st.me.wage;return st.me}
const payList=st=>{const me=(st||S).me||{};if(Array.isArray(me.pay)&&me.pay.length)return me.pay;if(me.wage&&me.wage.rate)return[{id:'w',name:'Job',kind:'hourly',rate:pos(me.wage.rate),hours:pos(me.wage.hours),amount:0,freq:me.wage.freq||'biweekly',next:'',net:pos(me.wage.net)||0,tax:0}];return[]};
const payMissing=s=>{const m=[];if(s.kind==='fixed'?!(pos(s.amount)>0):!(pos(s.rate)>0&&pos(s.hours)>0))m.push(s.kind==='fixed'||(pos(s.amount)>0&&!(pos(s.rate)>0))?L('the amount','le montant'):pos(s.rate)>0?L('hours per week','les heures par semaine'):L('hourly rate and hours per week','le taux horaire et les heures par semaine'));if(!PERIODS[s.freq])m.push(L('how often you are paid','la fréquence de paie'));if(!isDate(s.next))m.push(L('the next payday','la prochaine paie'));return m};
const payReady=s=>!payMissing(s).length;
const payGross=s=>s.kind==='fixed'?pos(s.amount):Math.round(pos(s.rate)*pos(s.hours)*(PERIODS[s.freq]||0)*100)/100;
function payNet(s){const g=payGross(s);if(pos(s.net))return{gross:g,take:pos(s.net),basis:'takehome'};if(pos(s.tax)&&pos(s.tax)<100)return{gross:g,take:Math.round(g*(1-pos(s.tax)/100)*100)/100,basis:'taxpct'};return{gross:g,take:g,basis:'gross'}}
/* every payday of one source between from and to (inclusive). next is the next payday the person gave; earlier ones are not invented, later ones follow the schedule */
function payDates(s,from,to){const a=s.next;if(!isDate(a)||!PERIODS[s.freq]||from>to)return[];const out=[];
 if(s.freq==='weekly'||s.freq==='biweekly'){const step=s.freq==='weekly'?7:14;let d=a;if(d<from)d=addD(d,Math.ceil(dDiff(d,from)/step)*step);for(let i=0;d<=to&&i<400;i++,d=addD(d,step))out.push(d)}
 else{const start=a>from?a:from,d1=+a.slice(8),days=s.freq==='monthly'?[d1]:[...new Set([d1,d1<=15?d1+15:d1-15])].sort((x,y)=>x-y);let ym=ymOf(start);
  for(let i=0;i<30&&ym<=ymOf(to);i++,ym=addM(ym,1))days.forEach(d=>{const dt=ym+'-'+pad(Math.min(d,dim(ym)));if(dt>=start&&dt<=to&&dt>=a)out.push(dt)})}
 return out}
const payDesc=s=>[s.kind==='fixed'?(pos(s.amount)>0?f2(pos(s.amount)):''):pos(s.rate)>0?`${f2(pos(s.rate))} ${L('an hour','l’heure')}${pos(s.hours)>0?` × ${pos(s.hours)} ${L('h a week','h par semaine')}`:''}`:'',payFreqLab(s.freq)].filter(Boolean).join(', ')||L('details not set','détails non définis');

/* ---- the new ops ---- */
Object.assign(OPS,{
 remember:['About you','Remember this',[['note','What to remember','text']]],
 set_pay:['About you','Pay source',[['name','Name','text'],['rate','Hourly rate','text'],['hours','Hours per week','text'],['amount','Fixed amount per paycheque','text'],['freq','Paid','pfreq'],['next','Next payday','pdate'],['net','Take-home per paycheque (optional)','text'],['tax','Estimated tax % (optional)','text']]],
 edit_recurring:['Recurring & bills','Change a recurring amount',[['rid','Item','rec'],['amount','New amount','num']]]});
const _vr19=viResolve;viResolve=function(raw){raw=Array.isArray(raw)?raw:[];const mine=[];const rest=[];
 raw.forEach(o=>{if(o&&typeof o==='object'&&['remember','set_pay','edit_recurring'].includes(o.op))mine.push(o);else rest.push(o)});
 const base=_vr19(rest),extra=[];
 mine.forEach(o=>{
  if(o.op==='remember'){const note=String(o.note||o.fact||'').replace(/\s+/g,' ').trim().slice(0,200);if(!note)return;
   if(meFacts().some(f=>lc0(f.t)===lc0(note)))return;extra.push({op:o.op,note,on:true})}
  else if(o.op==='set_pay'){const f=String(o.pay_frequency||o.frequency||'').toLowerCase().replace(/[^a-z]/g,'');const fixed=o.fixed_amount_per_paycheque!=null?o.fixed_amount_per_paycheque:o.amount;
   extra.push({op:o.op,name:String(o.name||'Job').replace(/\s+/g,' ').trim().slice(0,40)||'Job',rate:strN(o.hourly_rate!=null?o.hourly_rate:o.rate),hours:strN(o.hours_per_week!=null?o.hours_per_week:o.hours),amount:strN(fixed),freq:PERIODS[f]?f:'',next:isDate(o.next_payday)?o.next_payday:payRoll(o.last_payday,PERIODS[f]?f:''),net:strN(o.take_home_per_paycheque),tax:pos(o.tax_percent)>0&&pos(o.tax_percent)<100?String(Math.round(pos(o.tax_percent)*10)/10):'',on:true})}
  else if(o.op==='edit_recurring'){const r=pick(S.recurM,o.name);extra.push({op:o.op,rid:r?r.id:'',amount:pos(o.amount),on:true})}});
 return[...base,...extra]};
/* a pay date from an old stub rolls forward by the pay frequency to the next payday from today (twice a month can't be rolled reliably, so it stays empty) */
function payRoll(last,f){if(!isDate(last)||!f||f==='semimonthly')return'';let d=last;for(let i=0;i<600&&d<TODAY;i++)d=f==='weekly'?addD(d,7):f==='biweekly'?addD(d,14):(()=>{const ym=addM(d.slice(0,7),1);return ym+'-'+pad(Math.min(+last.slice(8),dim(ym)))})();return d>=TODAY?d:''}
const payHas=o=>payList(S).find(s=>lc0(s.name)===lc0(o.name));
const _ob19=opBad;opBad=function(o){
 if(o.op==='remember')return String(o.note||'').trim()?'':L('Add a note','Ajoutez une note');
 if(o.op==='set_pay'){if(!String(o.name||'').trim())return L('Add a name','Ajoutez un nom');
  if(!(pos(o.rate)>0||pos(o.hours)>0||pos(o.amount)>0||PERIODS[o.freq]||isDate(o.next)||pos(o.net)>0||pos(o.tax)>0))return L('Add some pay details: a rate, hours, an amount or a schedule','Ajoutez des détails : un taux, des heures, un montant ou un calendrier');
  if(o.freq&&!PERIODS[o.freq])return L('Pick how often you are paid','Choisissez la fréquence de paie');if(o.next&&!isDate(o.next))return L('Use a date for the next payday','Utilisez une date pour la prochaine paie');return''}
 if(o.op==='edit_recurring')return S.recurM.some(r=>r.id===o.rid)?(pos(o.amount)>0?'':L('Add an amount','Ajoutez un montant')):L('Pick the recurring item','Choisissez l’élément récurrent');
 return _ob19(o)};
const _fv19=fval;fval=function(o,k,t){if(t==='rec'){const r=S.recurM.find(x=>x.id===o[k]);return r?r.name:L('Not found','Introuvable')}
 if(t==='pfreq')return payFreqLab(o[k])||'—';if(t==='pdate')return isDate(o[k])?dLab(o[k]):L('Not set','Non défini');return _fv19(o,k,t)};
const _fi19=finput;finput=function(o,i,k,t){const a=`id="vo-${i}-${k}" data-vo="${i}|${k}"`;
 if(t==='rec')return`<select ${a}><option value="">${esc(L('Choose','Choisir'))}</option>${S.recurM.map(r=>`<option value="${esc(r.id)}"${r.id===o[k]?' selected':''}>${esc(r.name)}</option>`).join('')}</select>`;
 if(t==='pfreq')return`<select ${a}><option value="">${esc(L('Choose','Choisir'))}</option>${Object.keys(PERIODS).map(f=>`<option value="${f}"${f===o[k]?' selected':''}>${esc(payFreqLab(f))}</option>`).join('')}</select>`;
 if(t==='pdate')return`<input type="date" ${a} value="${esc(isDate(o[k])?o[k]:'')}">`;return _fi19(o,i,k,t)};
const _ap19=applyPersonal;applyPersonal=function(st,ops){_ap19(st,ops);
 ops.filter(o=>o.on&&!opBad(o)).forEach(o=>{
  if(o.op==='remember'){const me=meEnsure(st);if(/^schedule\b/i.test(String(o.note)))me.facts=me.facts.filter(f=>!/^schedule\b/i.test(f.t));me.facts.push({id:uid(),t:String(o.note).slice(0,200),d:TODAY});if(me.facts.length>40)me.facts=me.facts.slice(-40)}
  else if(o.op==='set_pay'){const me=meEnsure(st);let s=me.pay.find(x=>lc0(x.name)===lc0(o.name));if(!s){s={id:uid(),name:o.name,kind:'hourly',rate:0,hours:0,amount:0,freq:'',next:'',net:0,tax:0};me.pay.push(s)}
   if(pos(o.rate)>0)s.rate=pos(o.rate);if(pos(o.hours)>0)s.hours=pos(o.hours);if(pos(o.amount)>0)s.amount=pos(o.amount);s.kind=pos(s.amount)>0&&!(pos(s.rate)>0)?'fixed':'hourly'
   if(PERIODS[o.freq])s.freq=o.freq;if(isDate(o.next))s.next=o.next;if(pos(o.net)>0)s.net=pos(o.net);if(pos(o.tax)>0&&pos(o.tax)<100)s.tax=pos(o.tax)}
  else if(o.op==='edit_recurring'){const r=st.recurM.find(x=>x.id===o.rid);if(r)r.amt=(r.amt<0?-1:1)*pos(o.amount)}})};
const _os19=opSentence;opSentence=function(o){switch(o.op){
 case'remember':return L(`I’ll remember: ${o.note}`,`Je retiendrai : ${o.note}`);
 case'set_pay':{const hrs=pos(o.rate)>0&&pos(o.hours)>0,t=hrs?`${f2(pos(o.rate))} ${L('an hour','l’heure')}, ${pos(o.hours)} ${L('hours a week','heures par semaine')}`:pos(o.amount)>0?f2(pos(o.amount)):L('updated details','détails mis à jour');
  return L(`Pay source “${o.name}”: ${t}${o.freq?', paid '+payFreqLab(o.freq):''}${isDate(o.next)?', next payday '+dLab(o.next):''}${pos(o.tax)>0?', about '+pos(o.tax)+'% tax':''}`,`Source de paie « ${o.name} » : ${t}${o.freq?', '+payFreqLab(o.freq):''}${isDate(o.next)?', prochaine paie le '+dLab(o.next):''}${pos(o.tax)>0?', environ '+pos(o.tax)+' % d’impôt':''}`)}
 case'edit_recurring':return L(`${fval(o,'rid','rec')} becomes ${f2(pos(o.amount))}`,`${fval(o,'rid','rec')} devient ${f2(pos(o.amount))}`)}return _os19(o)};

/* ---- the payday preview engine: your pay sources + your recurring bills + your chequing balance ---- */
UI.pp=UI.pp||{h:'next',date:''};
function ppEnd(h){if(h==='1w')return addD(TODAY,7);if(h==='2w')return addD(TODAY,14);if(h==='1m'){const ym=addM(CUR,1);return ym+'-'+pad(Math.min(DAY,dim(ym)))}
 if(h==='custom')return isDate(UI.pp.date)&&UI.pp.date>TODAY?UI.pp.date:addD(TODAY,30);
 const ds=payList(S).filter(payReady).flatMap(s=>payDates(s,TODAY,addD(TODAY,400))).sort();return ds[0]||null}
function payPreview(end){const after=addD(TODAY,1),cash=sum(S.accounts.filter(a=>a.type==='checking').map(aBase)),ev=[];
 payList(S).filter(payReady).forEach(s=>{const n=payNet(s);payDates(s,TODAY,end).forEach(d=>{if(S.tx.some(t=>t.d===d&&t.amt>0&&lc0(t.merch).includes(lc0(s.name))))return;ev.push({d,kind:'pay',label:s.name,amt:n.take,gross:n.gross,basis:n.basis})})});
 const rec=recurring().filter(r=>!r.ign);rec.filter(r=>r.amt<0).forEach(r=>occ(r,after,end).forEach(d=>ev.push({d,kind:'bill',label:r.name,amt:toB(r.amt,(ACC()[r.acct]||{}).cur)})));
 ev.sort((x,y)=>x.d.localeCompare(y.d)||(x.kind==='pay'?-1:1));let b=cash;ev.forEach(e=>{b+=e.amt;e.bal=b});
 const pay=sum(ev.filter(e=>e.kind==='pay').map(e=>e.amt)),bills=sum(ev.filter(e=>e.kind==='bill').map(e=>e.amt));
 const avgSp=sum([1,2,3].map(k=>mStats(addM(CUR,-k)).spend))/3,recExp=sum(rec.filter(r=>r.amt<0&&EXP.has(cOf(r.cat).group)).map(r=>-monthlyOf(r))),days=Math.max(0,dDiff(TODAY,end)),spend=Math.max(0,avgSp-recExp)/30.4*days;
 return{end,days,cash,events:ev,pay,bills,spend,after:cash+pay+bills,afterSpend:cash+pay+bills-spend,nw:nwSeries().at(-1).v,hasAcct:S.accounts.some(a=>a.type==='checking'),incomplete:payList(S).filter(s=>!payReady(s)).map(s=>({name:s.name,missing:payMissing(s)}))}}
const PPH=[['next','Next payday','Prochaine paie'],['1w','1 week','1 semaine'],['2w','2 weeks','2 semaines'],['1m','1 month','1 mois']];
function ppAll(){return PPH.map(([h])=>{const end=ppEnd(h);return end?{h,...payPreview(end)}:{h,end:null}})}

/* ---- what the chat is given on every turn ---- */
function chatCtx(){const c=JSON.parse(ctxJSON());
 c.aboutYou={paySources:payList(S).map(s=>{const n=payNet(s);return{name:s.name,type:s.kind,hourlyRate:s.kind==='hourly'?s.rate:null,hoursPerWeek:s.kind==='hourly'?s.hours:null,paid:s.freq,nextPayday:s.next||null,missing:payMissing(s).length?payMissing(s):null,perPaycheque:n.take,perPaycheque_basis:n.basis==='gross'?'before tax (no take-home given)':n.basis==='taxpct'?'estimated after tax':'take-home'}}),notes:meFacts().map(f=>f.t)};
 c.payPreview=ppAll().filter(p=>p.end).map(p=>({when:p.h==='next'?'next payday':p.h,date:p.end,chequingNow:Math.round(p.cash),payArriving:Math.round(p.pay),recurringBillsDue:Math.round(-p.bills),expectedChequing:Math.round(p.after),paydays:p.events.filter(e=>e.kind==='pay').map(e=>e.label+' '+e.d)}));
 c.names={accounts:S.accounts.map(a=>a.name),categories:S.cats.map(x=>x.name+' ('+x.group+')'),goals:S.goals.map(g=>g.name),yourRecurring:S.recurM.map(r=>({name:r.name,amount:r.amt,freq:r.freq}))};
 c.selectedMonth=SEL;return c}
const CHATSYS=()=>`You are the MHAP chat assistant inside MHAP Financials, the user's personal finance tracker. This is a real conversation, not a search box: they may ask questions OR just tell you things about their money (pay, hours, rent, debts, plans, family situation). Be warm, plain and concrete with THEIR numbers (currency ${S.cur}). Today is ${TODAY}.
Reply with ONLY JSON: {"reply":"","summary":"","acts":[],"ops":[],"unclear":[]}
- reply: what you say back. Plain text, under 150 words, no headings, tables or bold. Short paragraphs or lines starting with "- ".
- ops: changes you offer to make. The app shows every op on a review screen and saves nothing until the person confirms, so never say anything is already saved; say you've put it up for review.
- summary: one short sentence describing the offered changes (empty when ops is empty).
- unclear: things you could not place.
When they tell you something that matters later, do three things: (1) acknowledge it and say what it means in numbers, for example "$20 x 30 hours is about $2,600 a month before tax"; (2) offer ops so the app remembers it; (3) if a pay source has "missing" details in aboutYou, or a key detail is unknown (how often they are paid, hours per week, the date of the NEXT payday, before or after tax), ask ONE short question in reply and offer only what you are sure of for now. Pay sources feed the app's Payday preview (Cash flow & reports page): use payPreview to answer "what will I have at my next payday, in a week, in two weeks, in a month?" with their numbers and mention the preview shows each payday and bill. Pay is not a transaction and not a recurring item: use set_pay.
Ops you may offer (names exactly as in names; amounts are positive numbers):
{"op":"set_pay","name":"Job","hourly_rate":0,"hours_per_week":0,"fixed_amount_per_paycheque":0,"pay_frequency":"weekly|biweekly|semimonthly|monthly","next_payday":"YYYY-MM-DD","take_home_per_paycheque":0,"tax_percent":0,"last_payday":"YYYY-MM-DD"}  (a pay source; offer it even if only part is known, and the app will say what is missing. Hourly work: hourly_rate + hours_per_week. A side gig that pays a set amount: fixed_amount_per_paycheque and its own name. NEVER guess the frequency, hours or the next payday: leave out anything they have not said, then ask for it. Use the same name again to update a source)
{"op":"remember","note":"short fact about them, one line"}  (lasting facts only: job, schedule, rent, partner's income, plans. Not questions, and nothing already in aboutYou.notes)
{"op":"edit_recurring","name":"<existing item in names.yourRecurring>","amount":0}
{"op":"add_shift","date":"YYYY-MM-DD","start":"HH:MM","end":"HH:MM"}  (a work shift on a date they gave with start and end times; it fills their Simulate calendar. Never guess a time)
{"op":"week_day","day":"mon|tue|wed|thu|fri|sat|sun","start":"HH:MM","end":"HH:MM"}  (a shift they work every week)
{"op":"set_budget","category":"","amount":0,"month":"YYYY-MM"}
{"op":"add_goal","name":"","target":0,"by":"YYYY-MM"}
{"op":"add_to_goal","goal":"","amount":0}
{"op":"add_transaction","date":"YYYY-MM-DD","direction":"out"|"in","amount":0,"merchant":"","account":"","category":"","sure":true}
{"op":"set_balance","account":"","balance":0}
{"op":"add_account","name":"","type":"checking|savings|credit|invest|retire|crypto|property|vehicle|loan|other","balance":0}
{"op":"add_category","name":"","group":"income|fixed|flex|nonmonthly|savings|transfer","budget":0}
{"op":"set_plan","field":"age|retire|life|spend|contrib|ret|vol|infl|swr","value":0}
${VI23().replace(/\n"say":[\s\S]*?\n(?="acts")/,"\n")}
Rules: plain questions get ops []. Never invent an amount. Do not offer the same thing twice in a row. If they sound stressed about money, be kind and brief before anything else. For tax, legal or investment questions give the general picture and say a professional can confirm specifics. They can fix or delete anything you remember on this page.${LANG==='fr'?'\nThey may write French or English. Answer in Canadian French. Keep category, account and goal names exactly as in names.':''}`;

/* ---- the conversation ---- */
ask=async function(q){q=String(q||'').trim();if(!q||UI.busy||!AI)return;
 UI.chat.push({role:'user',content:q});const last={role:'assistant',content:'',pending:true};UI.chat.push(last);UI.busy=true;render();
 const hist=UI.chat.filter(m=>m!==last&&!m.note&&m.content).slice(-14).map(m=>({role:m.role,content:m.content}));while(hist.length&&hist[0].role!=='user')hist.shift();
 hist[0]={role:'user',content:CHATSYS()+'\n\nDATA (JSON):\n'+JSON.stringify(chatCtx())+'\n\nCONVERSATION (latest message last):\n'+hist.map(m=>(m.role==='user'?'THEM: ':'YOU: ')+m.content).join('\n')};
 hist.length=1;
 UI.ctrl=new AbortController();let offered=null;
 try{const r=await AI.json(hist,{signal:UI.ctrl.signal,cache:false});
  last.content=String((r&&r.reply)||'').trim()||L('I’m here. Tell me more, or ask me anything about your money.','Je suis là. Dites-m’en plus, ou posez-moi une question sur votre argent.');
  UI.vi.said=q;const ops=viResolve(r&&r.ops),did=viActs(r&&r.acts,q);if(did.length)last.content+='\n\n'+did.join(' ');
  if(ops.length){offered={ops,summary:String((r&&r.summary)||'').slice(0,300),unclear:(Array.isArray(r&&r.unclear)?r.unclear:[]).map(x=>String(x).slice(0,140)).slice(0,6)}}}
 catch(e){const code=e&&e.code;if(code==='not_granted'||code==='sampling_disabled'){AI=null;last.content='Ask AI isn\'t set up for this app yet.'}else if(code==='rate_limited')last.content='Lots of questions at once. Try again in a minute.';
  else if(code==='invalid_json'&&e.text)last.content=String(e.text).replace(/<think>[\s\S]*?<\/think>/g,'').replace(/^```(?:json)?|```$/g,'').trim().slice(0,900);
  else if(e&&e.name==='AbortError')last.content=last.content||'Stopped.';else last.content=last.content||'Something went wrong reaching the AI. Try again.'}
 last.pending=false;UI.busy=false;
 if(offered){UI.vi.ops=offered.ops;UI.vi.summary=offered.summary;UI.vi.unclear=offered.unclear;UI.vi.edit=false;UI.chatOps=UI.vi.ops;
  UI.chat.push({role:'assistant',note:true,content:L(`I put ${offered.ops.length} change${offered.ops.length>1?'s':''} up for review. Nothing is saved until you confirm.`,`J’ai mis ${offered.ops.length} changement${offered.ops.length>1?'s':''} en révision. Rien n’est enregistré avant votre confirmation.`)})}
 render();if(offered)viModal()};
const _vk19=A.viok;A.viok=function(...a){const mine=UI.chatOps&&UI.vi.ops===UI.chatOps,n=mine?UI.vi.ops.filter(o=>o.on&&!opBad(o)).length:0;_vk19.apply(this,a);
 if(mine&&n){UI.chatOps=null;UI.chat.push({role:'assistant',note:true,content:L(`Saved ${n} change${n>1?'s':''}. Undo in the top bar reverses them.`,`${n} changement${n>1?'s':''} enregistré${n>1?'s':''}. Annuler dans la barre du haut les défait.`)});if(route()==='assistant')paintChat()}};
const _vc19=A.vicancel;A.vicancel=function(...a){const mine=UI.chatOps&&UI.vi.ops===UI.chatOps;_vc19.apply(this,a);
 if(mine){UI.chatOps=null;const tt=$('#toast');if(tt)tt.hidden=true;UI.chat.push({role:'assistant',note:true,content:L('No changes were made.','Aucun changement.')});if(route()==='assistant')paintChat()}};

/* ---- the page: friendlier prompt, new example chips, and "what I know about you" ---- */
QS.splice(0,QS.length,'I make $22 an hour, 30 hours a week, paid every 2 weeks','Where did my money go last month?','Which subscriptions could I cut?','Can I afford a $2,000 trip in March?');
function meCard(){const ps=payList(S),fs=meFacts();
 const pay=ps.length?`<p><b>${esc(L('How you are paid','Votre paie'))}</b> <a class="btn sm" href="#cashflow">${esc(L('Payday preview','Aperçu de paie'))}</a></p><ul>${ps.map(x=>`<li>${esc(x.name)}: ${esc(payDesc(x))}${isDate(x.next)?`, ${esc(L('next payday','prochaine paie'))} ${esc(dLab(x.next))}`:`, <span class="mute">${esc(L('next payday not set','prochaine paie non définie'))}</span>`} <button class="btn sm" data-a="mepay" data-id="${esc(x.id)}">${esc(L('Forget','Oublier'))}</button></li>`).join('')}</ul>`:'';
 const list=fs.length?`<p><b>${esc(L('Notes','Notes'))}</b></p><ul>${fs.map(f=>`<li>${esc(f.t)} <button class="btn sm" data-a="mefact" data-id="${esc(f.id)}" aria-label="${esc(L('Forget this','Oublier ceci'))}">${esc(L('Forget','Oublier'))}</button></li>`).join('')}</ul>`:'';
 return`<section class="card" id="mecard"><h2>${esc(L('What I know about you','Ce que je sais de vous'))}</h2>${pay||list?pay+list:`<p class="mute">${esc(L('Nothing yet. Tell me how you are paid (rate, hours, how often, next payday) or other things like rent, and I’ll offer to remember them. You approve each one.','Rien pour l’instant. Dites-moi comment vous êtes payé (taux, heures, fréquence, prochaine paie) ou d’autres choses comme le loyer, et j’offrirai de les retenir. Vous approuvez chaque élément.'))}</p>`}<p class="mute sm">${esc(L('Saved with your account, and only used to answer you. Delete anything here at any time.','Enregistré avec votre compte et utilisé seulement pour vous répondre. Supprimez ce que vous voulez à tout moment.'))}</p></section>`}
const _va19=V.assistant;V.assistant=function(){let h=_va19();
 h=h.replace('placeholder="Ask about spending, budgets, goals or debt"',`placeholder="${esc(L('Tell me about your money, or ask anything','Parlez-moi de votre argent, ou posez une question'))}"`)
  .replace('Answers come from the numbers in this tracker, including your recent transactions. It\'s a helper, not a licensed financial adviser.',esc(L('Ask questions, or just tell me things like your pay or hours. I’ll answer from your numbers and offer changes you can review. It’s a helper, not a licensed financial adviser.','Posez des questions ou dites-moi simplement votre paie ou vos heures. Je réponds à partir de vos chiffres et j’offre des changements à réviser. C’est un assistant, pas un conseiller financier agréé.')));
 return h+meCard()};
A.mefact=el=>commit(()=>{const me=meEnsure(S);me.facts=me.facts.filter(f=>f.id!==el.dataset.id)});
A.mepay=el=>commit(()=>{const me=meEnsure(S);me.pay=me.pay.filter(x=>x.id!==el.dataset.id)});

/* ---- Payday preview (on Cash flow & reports) and pay sources ---- */
const sgn=v=>(v<0?'−':'+')+f2(Math.abs(v));
function ppDetail(p,h){const lab=PPH.find(x=>x[0]===h),name=h==='custom'?L('Chosen date','Date choisie'):L(lab[1],lab[2]);
 const notes=[];p.incomplete.forEach(x=>notes.push(L(`${x.name} is not counted yet: add ${x.missing.join(' and ')}.`,`${x.name} n’est pas encore compté : ajoutez ${x.missing.join(' et ')}.`)));
 if(!p.hasAcct)notes.push(L('You have no chequing account yet, so the balance starts at $0. Add one under Accounts.','Vous n’avez pas encore de compte chèques, donc le solde part de 0 $. Ajoutez-en un dans Comptes.'));
 if(payList(S).filter(payReady).some(s=>payNet(s).basis==='gross'))notes.push(L('Pay is shown before tax for sources with no take-home amount or tax % set. Edit the source to make it match what lands in your account.','La paie est affichée avant impôt pour les sources sans montant net ni taux d’impôt. Modifiez la source pour qu’elle corresponde à ce qui entre dans votre compte.'));
 notes.push(L('Bills are your recurring items. Pay dated today counts unless you already logged it.','Les factures sont vos éléments récurrents. La paie datée d’aujourd’hui compte, sauf si vous l’avez déjà inscrite.'));
 const rows=p.events.length?p.events.map(e=>`<tr><td>${esc(dLab(e.d))}</td><td>${esc(e.label)} <span class="mute sm">${e.kind==='pay'?esc(L('pay','paie')):esc(L('bill','facture'))}</span></td><td class="num ${e.amt<0?'neg':'pos'}">${esc(sgn(e.amt))}</td><td class="num">${esc(f2(e.bal))}</td></tr>`).join(''):`<tr><td colspan="4" class="mute">${esc(L('Nothing arrives or is due in this window.','Rien n’arrive et rien n’est dû dans cette période.'))}</td></tr>`;
 return`<div class="grid g3 pptiles"><div class="card"><small>${esc(L('Chequing today','Chèques aujourd’hui'))}</small><b>${esc(f2(p.cash))}</b></div><div class="card"><small>${esc(L('Pay arriving','Paie à venir'))}</small><b class="pos">${esc(sgn(p.pay))}</b></div><div class="card"><small>${esc(L('Bills due','Factures dues'))}</small><b class="neg">${esc(p.bills?sgn(p.bills):f2(0))}</b></div></div>
 <p class="ppres"><b>${esc(name)}</b> · ${esc(dLab(p.end))}: ${esc(L('expected chequing balance','solde chèques prévu'))} <b>${esc(f2(p.after))}</b> <span class="mute">(${esc(L('about','environ'))} ${esc(f2(p.afterSpend))} ${esc(L('after typical everyday spending','après les dépenses courantes habituelles'))}) · ${esc(L('net worth','valeur nette'))} ${esc(f0(p.nw))} → ${esc(f0(p.nw+p.pay+p.bills))}</span></p>
 <div class="scroll"><table class="tbl"><thead><tr><th>${esc(L('Date','Date'))}</th><th>${esc(L('What','Quoi'))}</th><th class="num">${esc(L('Amount','Montant'))}</th><th class="num">${esc(L('Chequing after','Chèques après'))}</th></tr></thead><tbody>${rows}</tbody></table></div><p class="mute sm">${notes.map(esc).join(' ')}</p>`}
function ppCard(){const ps=payList(S);
 if(!ps.length)return`<section class="card" id="ppcard"><h2>${esc(L('Payday preview','Aperçu de paie'))}</h2><p>${esc(L('Tell me how you are paid and I will show what to expect at your next payday, in a week, in two weeks or in a month, next to your bills and balance. Add each pay source: your job (hourly rate, hours, how often, next payday) and any side gig. You can also just say it in the Ask AI chat.','Dites-moi comment vous êtes payé et je vous montrerai ce à quoi vous attendre à votre prochaine paie, dans une semaine, deux semaines ou un mois, avec vos factures et votre solde. Ajoutez chaque source : votre emploi (taux horaire, heures, fréquence, prochaine paie) et tout travail d’appoint. Vous pouvez aussi simplement le dire dans le clavardage Ask AI.'))}</p><p><button class="btn p" data-a="paysrc">${esc(L('Add a pay source','Ajouter une source de paie'))}</button></p></section>`;
 const h=UI.pp.h,end=ppEnd(h),all=ppAll();
 const chips=PPH.map(([k,en,fr])=>`<button class="chip btnchip${h===k?' on':''}" data-a="ppset" data-h="${k}" aria-pressed="${h===k}">${esc(L(en,fr))}</button>`).join('')+`<label class="ppd">${esc(L('or a date','ou une date'))} <input type="date" id="ppdate" min="${addD(TODAY,1)}" value="${esc(isDate(UI.pp.date)?UI.pp.date:'')}"></label>`;
 const cmp=`<div class="scroll"><table class="tbl"><thead><tr><th>${esc(L('Compare','Comparer'))}</th><th>${esc(L('Until','Jusqu’au'))}</th><th class="num">${esc(L('Pay in','Paie reçue'))}</th><th class="num">${esc(L('Bills out','Factures'))}</th><th class="num">${esc(L('Chequing then','Chèques alors'))}</th></tr></thead><tbody>${all.map(p=>{const lab=PPH.find(x=>x[0]===p.h);return p.end?`<tr><td>${esc(L(lab[1],lab[2]))}</td><td>${esc(dLab(p.end))}</td><td class="num pos">${esc(sgn(p.pay))}</td><td class="num neg">${esc(p.bills?sgn(p.bills):f2(0))}</td><td class="num"><b>${esc(f2(p.after))}</b></td></tr>`:`<tr><td>${esc(L(lab[1],lab[2]))}</td><td colspan="4" class="mute">${esc(L('Needs a complete pay source','Nécessite une source de paie complète'))}</td></tr>`}).join('')}</tbody></table></div>`;
 return`<section class="card" id="ppcard"><div class="ch"><h2>${esc(L('Payday preview','Aperçu de paie'))}</h2></div><p class="mute sm">${esc(L('What your chequing balance should look like if everything goes to plan. Based on what you entered, not your bank.','À quoi devrait ressembler votre solde chèques si tout se passe comme prévu. Basé sur ce que vous avez saisi, pas sur votre banque.'))}</p><div class="chips" style="align-items:center;flex-wrap:wrap">${chips}</div>${end?ppDetail(payPreview(end),h):`<p class="note">${esc(L('Fill in the missing details below to see this.','Complétez les détails manquants ci-dessous pour voir ceci.'))}</p>${payPreview(TODAY).incomplete.map(x=>`<p class="mute sm">${esc(L(`${x.name}: add ${x.missing.join(' and ')}.`,`${x.name} : ajoutez ${x.missing.join(' et ')}.`))}</p>`).join('')}`}<h3>${esc(L('Side by side','Côte à côte'))}</h3>${cmp}</section>`}
function paySrcCard(){const ps=payList(S);if(!ps.length)return'';
 return`<section class="card" id="pscard"><div class="ch"><h2>${esc(L('Pay sources','Sources de paie'))}</h2><button class="btn sm" data-a="paysrc">${esc(L('Add a pay source','Ajouter une source'))}</button></div><div class="scroll"><table class="tbl"><thead><tr><th>${esc(L('Name','Nom'))}</th><th>${esc(L('How you are paid','Paie'))}</th><th class="num">${esc(L('Each paycheque','Chaque paie'))}</th><th>${esc(L('Next payday','Prochaine paie'))}</th><th></th></tr></thead><tbody>${ps.map(s=>{const n=payNet(s);return`<tr><td>${esc(s.name)}</td><td>${esc(payDesc(s))}</td><td class="num">${payReady(s)?`${esc(f2(n.take))} <span class="mute sm">${esc(n.basis==='takehome'?L('take-home','net'):n.basis==='taxpct'?L('est. after tax','est. après impôt'):L('before tax','avant impôt'))}</span>`:`<span class="mute sm">${esc(L('add','ajoutez'))} ${esc(payMissing(s).join(', '))}</span>`}</td><td>${isDate(s.next)?esc(dLab(s.next)):`<span class="mute">${esc(L('not set','non définie'))}</span>`}</td><td><button class="btn sm" data-a="paysrcedit" data-id="${esc(s.id)}">${esc(L('Edit','Modifier'))}</button> <button class="btn sm" data-a="paysrcdel" data-id="${esc(s.id)}">${esc(L('Delete','Supprimer'))}</button></td></tr>`}).join('')}</tbody></table></div></section>`}
function paySrcModal(s){const n=!s;s=s||{name:'',kind:'hourly',rate:'',hours:'',amount:'',freq:'biweekly',next:'',net:'',tax:''};
 modal(`<h2>${esc(n?L('New pay source','Nouvelle source de paie'):L('Edit pay source','Modifier la source'))}</h2><form data-form="paysrc" data-id="${n?'':esc(s.id)}"><label>${esc(L('Name','Nom'))}<input name="name" required maxlength="40" value="${esc(s.name)}" placeholder="${esc(L('Job, Side gig…','Emploi, travail d’appoint…'))}"></label>
 <div class="fr"><label>${esc(L('Paid by','Paie'))}<select name="kind"><option value="hourly"${s.kind!=='fixed'?' selected':''}>${esc(L('The hour','L’heure'))}</option><option value="fixed"${s.kind==='fixed'?' selected':''}>${esc(L('A fixed amount','Montant fixe'))}</option></select></label>
 <label>${esc(L('Hourly rate','Taux horaire'))}<input name="rate" type="number" step="any" min="0" value="${esc(s.rate||'')}"></label><label>${esc(L('Hours per week','Heures par semaine'))}<input name="hours" type="number" step="any" min="0" value="${esc(s.hours||'')}"></label>
 <label>${esc(L('Fixed amount per paycheque','Montant fixe par paie'))}<input name="amount" type="number" step="any" min="0" value="${esc(s.amount||'')}"></label>
 <label>${esc(L('How often','Fréquence'))}<select name="freq">${Object.keys(PERIODS).map(f=>`<option value="${f}"${s.freq===f?' selected':''}>${esc(payFreqLab(f))}</option>`).join('')}</select></label><label>${esc(L('Next payday','Prochaine paie'))}<input name="next" type="date" value="${esc(isDate(s.next)?s.next:'')}"></label>
 <label>${esc(L('Take-home per paycheque (optional)','Net par paie (facultatif)'))}<input name="net" type="number" step="any" min="0" value="${esc(s.net||'')}"></label><label>${esc(L('Or estimated tax % (optional)','Ou impôt estimé % (facultatif)'))}<input name="tax" type="number" step="any" min="0" max="99" value="${esc(s.tax||'')}"></label></div>
 <p class="mute sm">${esc(L('Use hourly rate and hours for a job, or a fixed amount for something like a weekly side gig. Leave take-home and tax empty to see pay before tax.','Utilisez le taux horaire et les heures pour un emploi, ou un montant fixe pour un travail d’appoint hebdomadaire. Laissez net et impôt vides pour voir la paie avant impôt.'))}</p>
 <div class="mfoot"><button type="button" class="btn" data-a="close">${esc(L('Cancel','Annuler'))}</button><button class="btn p">${esc(L('Save','Enregistrer'))}</button></div></form>`)}
FM.paysrc=(fd,f)=>{const id=f.dataset.id,kind=fd.get('kind')==='fixed'?'fixed':'hourly',name=String(fd.get('name')||'').trim().slice(0,40),freq=String(fd.get('freq')||''),
  o={name,kind,rate:pos(fd.get('rate')),hours:pos(fd.get('hours')),amount:pos(fd.get('amount')),freq,next:isDate(fd.get('next'))?fd.get('next'):'',net:pos(fd.get('net')),tax:Math.min(99,pos(fd.get('tax')))};
 if(!name)return;if(!(o.rate>0||o.amount>0)){toast(L('Add an hourly rate or a fixed amount.','Ajoutez un taux horaire ou un montant fixe.'));return}
 closeM();commit(()=>{const me=meEnsure(S);if(id){const s=me.pay.find(x=>x.id===id);if(s)Object.assign(s,o)}else me.pay.push({id:uid(),...o})})};
A.paysrc=()=>paySrcModal();A.paysrcedit=el=>{const s=payList(S).find(x=>x.id===el.dataset.id);if(s){meEnsure(S);paySrcModal(S.me.pay.find(x=>x.id===s.id)||s)}};
A.paysrcdel=el=>{const s=payList(S).find(x=>x.id===el.dataset.id);if(!s)return;confirmM(L(`Delete the pay source “${s.name}”?`,`Supprimer la source de paie « ${s.name} » ?`),L('Delete','Supprimer'),()=>commit(()=>{const me=meEnsure(S);me.pay=me.pay.filter(x=>x.id!==el.dataset.id)}))};
A.ppset=el=>{UI.pp.h=el.dataset.h;render()};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='ppdate'){UI.pp.h='custom';UI.pp.date=e.target.value;render()}});
const _vcf19=V.cashflow;V.cashflow=function(){const h=_vcf19(),ins=ppCard()+paySrcCard(),i=h.indexOf('<section');return i>0?h.slice(0,i)+ins+h.slice(i):h+ins};
const _vd19=V.dashboard;V.dashboard=function(){const h=_vd19();if(!payList(S).length)return h;const end=ppEnd('next');if(!end)return h;const p=payPreview(end),i=h.indexOf('<section');
 const c=`<section class="card" id="ppmini"><div class="ch"><h2>${esc(L('Next payday','Prochaine paie'))}: ${esc(dLab(end))}</h2><a class="btn sm" href="#cashflow">${esc(L('Payday preview','Aperçu de paie'))}</a></div><p>${esc(L('Expect','Prévoyez'))} <b>${esc(sgn(p.pay))}</b>${p.bills?` ${esc(L('and bills of','et des factures de'))} <b>${esc(sgn(p.bills))}</b>`:''}, ${esc(L('leaving chequing around','pour un solde chèques d’environ'))} <b>${esc(f2(p.after))}</b>.</p></section>`;
 return i>0?h.slice(0,i)+c+h.slice(i):h+c};
