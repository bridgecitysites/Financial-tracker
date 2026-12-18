/* ---------- Ask AI as a real conversation (extra19) ----------
   Before: one question in, one answer out, and the chat could only read your numbers.
   Now: you can just tell it things ("I make $20 an hour, about 30 hours a week"). It answers like a person,
   asks one short follow-up when a key detail is missing, and offers changes. The offers use the SAME review
   screen as the voice bar: nothing is saved until you press Confirm, and Undo works as usual.
   What it remembers lives in S.me (saved with your account): your pay and a short list of facts you can delete.
   New ops: remember, set_pay, edit_recurring. Everything else reuses the existing ops. */
const MEPAY=['weekly','biweekly','semimonthly','monthly'];
const meOf=()=>S.me||{};
const meMonthly=w=>w&&pos(w.rate)&&pos(w.hours)?Math.round(pos(w.rate)*pos(w.hours)*52/12*100)/100:0;
const meFacts=()=>Array.isArray(meOf().facts)?meOf().facts:[];
function meEnsure(st){st.me=st.me&&typeof st.me==='object'?st.me:{};if(!Array.isArray(st.me.facts))st.me.facts=[];return st.me}

/* ---- the three new ops ---- */
Object.assign(OPS,{
 remember:['About you','Remember this',[['note','What to remember','text']]],
 set_pay:['About you','Your pay',[['rate','Hourly rate','num'],['hours','Hours per week','num'],['freq','Paid (weekly, biweekly, semimonthly, monthly)','text'],['net','Take-home per paycheque (optional)','text']]],
 edit_recurring:['Recurring & bills','Change a recurring amount',[['rid','Item','rec'],['amount','New amount','num']]]});
const _vr19=viResolve;viResolve=function(raw){raw=Array.isArray(raw)?raw:[];const mine=[];const rest=[];
 raw.forEach(o=>{if(o&&typeof o==='object'&&['remember','set_pay','edit_recurring'].includes(o.op))mine.push(o);else rest.push(o)});
 const base=_vr19(rest),extra=[];
 mine.forEach(o=>{
  if(o.op==='remember'){const note=String(o.note||o.fact||'').replace(/\s+/g,' ').trim().slice(0,200);if(!note)return;
   if(meFacts().some(f=>lc0(f.t)===lc0(note)))return;extra.push({op:o.op,note,on:true})}
  else if(o.op==='set_pay'){const f=String(o.pay_frequency||o.frequency||'').toLowerCase().replace(/[^a-z]/g,'');
   extra.push({op:o.op,rate:pos(o.hourly_rate!=null?o.hourly_rate:o.rate),hours:pos(o.hours_per_week!=null?o.hours_per_week:o.hours),freq:MEPAY.includes(f)?f:'',net:o.take_home_per_paycheque!=null&&pos(o.take_home_per_paycheque)?String(pos(o.take_home_per_paycheque)):'',on:true})}
  else if(o.op==='edit_recurring'){const r=pick(S.recurM,o.name);extra.push({op:o.op,rid:r?r.id:'',amount:pos(o.amount),on:true})}});
 return[...base,...extra]};
const _ob19=opBad;opBad=function(o){
 if(o.op==='remember')return String(o.note||'').trim()?'':L('Add a note','Ajoutez une note');
 if(o.op==='set_pay')return pos(o.rate)>0?(pos(o.hours)>0?'':L('Add the hours per week','Ajoutez les heures par semaine')):L('Add an hourly rate','Ajoutez un taux horaire');
 if(o.op==='edit_recurring')return S.recurM.some(r=>r.id===o.rid)?(pos(o.amount)>0?'':L('Add an amount','Ajoutez un montant')):L('Pick the recurring item','Choisissez l’élément récurrent');
 return _ob19(o)};
const _fv19=fval;fval=function(o,k,t){if(t==='rec'){const r=S.recurM.find(x=>x.id===o[k]);return r?r.name:L('Not found','Introuvable')}return _fv19(o,k,t)};
const _fi19=finput;finput=function(o,i,k,t){if(t==='rec'){const a=`id="vo-${i}-${k}" data-vo="${i}|${k}"`;return`<select ${a}><option value="">${esc(L('Choose','Choisir'))}</option>${S.recurM.map(r=>`<option value="${esc(r.id)}"${r.id===o[k]?' selected':''}>${esc(r.name)}</option>`).join('')}</select>`}return _fi19(o,i,k,t)};
const _ap19=applyPersonal;applyPersonal=function(st,ops){_ap19(st,ops);
 ops.filter(o=>o.on&&!opBad(o)).forEach(o=>{
  if(o.op==='remember'){const me=meEnsure(st);me.facts.push({id:uid(),t:String(o.note).slice(0,200),d:TODAY});if(me.facts.length>40)me.facts=me.facts.slice(-40)}
  else if(o.op==='set_pay'){const me=meEnsure(st);me.wage={rate:pos(o.rate),hours:pos(o.hours),freq:MEPAY.includes(o.freq)?o.freq:'',net:pos(o.net)||0,d:TODAY}}
  else if(o.op==='edit_recurring'){const r=st.recurM.find(x=>x.id===o.rid);if(r)r.amt=(r.amt<0?-1:1)*pos(o.amount)}})};
const _os19=opSentence;opSentence=function(o){switch(o.op){
 case'remember':return L(`I’ll remember: ${o.note}`,`Je retiendrai : ${o.note}`);
 case'set_pay':return L(`Your pay: ${f2(pos(o.rate))} an hour, ${pos(o.hours)} hours a week (about ${f2(meMonthly(o))} a month before tax)`,`Votre paie : ${f2(pos(o.rate))} l’heure, ${pos(o.hours)} heures par semaine (environ ${f2(meMonthly(o))} par mois avant impôt)`);
 case'edit_recurring':return L(`${fval(o,'rid','rec')} becomes ${f2(pos(o.amount))}`,`${fval(o,'rid','rec')} devient ${f2(pos(o.amount))}`)}return _os19(o)};

/* ---- what the chat is given on every turn ---- */
function chatCtx(){const c=JSON.parse(ctxJSON()),me=meOf(),w=me.wage;
 c.aboutYou={pay:w?{hourlyRate:w.rate,hoursPerWeek:w.hours,paid:w.freq||'unknown',takeHomePerPaycheque:w.net||null,expectedMonthlyBeforeTax:meMonthly(w),told:w.d}:null,notes:meFacts().map(f=>f.t)};
 c.names={accounts:S.accounts.map(a=>a.name),categories:S.cats.map(x=>x.name+' ('+x.group+')'),goals:S.goals.map(g=>g.name),yourRecurring:S.recurM.map(r=>({name:r.name,amount:r.amt,freq:r.freq}))};
 c.selectedMonth=SEL;return c}
const CHATSYS=()=>`You are the MHAP chat assistant inside MHAP Financials, the user's personal finance tracker. This is a real conversation, not a search box: they may ask questions OR just tell you things about their money (pay, hours, rent, debts, plans, family situation). Be warm, plain and concrete with THEIR numbers (currency ${S.cur}). Today is ${TODAY}.
Reply with ONLY JSON: {"reply":"","summary":"","ops":[],"unclear":[]}
- reply: what you say back. Plain text, under 150 words, no headings, tables or bold. Short paragraphs or lines starting with "- ".
- ops: changes you offer to make. The app shows every op on a review screen and saves nothing until the person confirms, so never say anything is already saved; say you've put it up for review.
- summary: one short sentence describing the offered changes (empty when ops is empty).
- unclear: things you could not place.
When they tell you something that matters later, do three things: (1) acknowledge it and say what it means in numbers, for example "$20 x 30 hours is about $2,600 a month before tax"; (2) offer ops so the app remembers it and adjusts their plan; (3) if one key detail is missing (before or after tax, how often they are paid, hours per week), ask ONE short question in reply and offer only what you are sure of for now.
Ops you may offer (names exactly as in names; amounts are positive numbers):
{"op":"set_pay","hourly_rate":0,"hours_per_week":0,"pay_frequency":"weekly|biweekly|semimonthly|monthly","take_home_per_paycheque":0}  (their hourly pay; leave out fields they have not said)
{"op":"remember","note":"short fact about them, one line"}  (lasting facts only: job, schedule, rent, partner's income, plans. Not questions, and nothing already in aboutYou.notes)
{"op":"add_recurring","name":"Paycheque","direction":"in","amount":0,"frequency":"monthly","day":1,"category":"Salary","account":""}  (expected pay for the forecast; use take-home if known, otherwise ask first. If names.yourRecurring already has it, use edit_recurring instead)
{"op":"edit_recurring","name":"<existing item in names.yourRecurring>","amount":0}
{"op":"set_budget","category":"","amount":0,"month":"YYYY-MM"}
{"op":"add_goal","name":"","target":0,"by":"YYYY-MM"}
{"op":"add_to_goal","goal":"","amount":0}
{"op":"add_transaction","date":"YYYY-MM-DD","direction":"out"|"in","amount":0,"merchant":"","account":"","category":"","sure":true}
{"op":"set_balance","account":"","balance":0}
{"op":"add_account","name":"","type":"checking|savings|credit|invest|retire|crypto|property|vehicle|loan|other","balance":0}
{"op":"add_category","name":"","group":"income|fixed|flex|nonmonthly|savings|transfer","budget":0}
{"op":"set_plan","field":"age|retire|life|spend|contrib|ret|vol|infl|swr","value":0}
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
  const ops=viResolve(r&&r.ops);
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
QS.splice(0,QS.length,'I make $20 an hour, about 30 hours a week','Where did my money go last month?','Which subscriptions could I cut?','Can I afford a $2,000 trip in March?');
function meCard(){const me=meOf(),w=me.wage,fs=meFacts();
 const pay=w?`<p><b>${esc(L('Pay','Paie'))}:</b> ${esc(f2(w.rate))} ${esc(L('an hour','l’heure'))}, ${esc(String(w.hours))} ${esc(L('hours a week','heures par semaine'))}${w.freq?`, ${esc(L('paid '+w.freq,'paie '+w.freq))}`:''}${w.net?`, ${esc(L('take-home','net'))} ${esc(f2(w.net))}`:''}. <span class="mute">${esc(L('About','Environ'))} ${esc(f2(meMonthly(w)))} ${esc(L('a month before tax.','par mois avant impôt.'))}</span> <button class="btn sm" data-a="mepay">${esc(L('Forget my pay','Oublier ma paie'))}</button></p>`:'';
 const list=fs.length?`<ul>${fs.map(f=>`<li>${esc(f.t)} <button class="btn sm" data-a="mefact" data-id="${esc(f.id)}" aria-label="${esc(L('Forget this','Oublier ceci'))}">${esc(L('Forget','Oublier'))}</button></li>`).join('')}</ul>`:'';
 return`<section class="card" id="mecard"><h2>${esc(L('What I know about you','Ce que je sais de vous'))}</h2>${pay||list?pay+list:`<p class="mute">${esc(L('Nothing yet. Tell me things like your pay, hours or rent in the chat and I’ll offer to remember them. You approve each one.','Rien pour l’instant. Dites-moi votre paie, vos heures ou votre loyer dans le clavardage et j’offrirai de les retenir. Vous approuvez chaque élément.'))}</p>`}<p class="mute sm">${esc(L('Saved with your account, and only used to answer you. Delete anything here at any time.','Enregistré avec votre compte et utilisé seulement pour vous répondre. Supprimez ce que vous voulez à tout moment.'))}</p></section>`}
const _va19=V.assistant;V.assistant=function(){let h=_va19();
 h=h.replace('placeholder="Ask about spending, budgets, goals or debt"',`placeholder="${esc(L('Tell me about your money, or ask anything','Parlez-moi de votre argent, ou posez une question'))}"`)
  .replace('Answers come from the numbers in this tracker, including your recent transactions. It\'s a helper, not a licensed financial adviser.',esc(L('Ask questions, or just tell me things like your pay or hours. I’ll answer from your numbers and offer changes you can review. It’s a helper, not a licensed financial adviser.','Posez des questions ou dites-moi simplement votre paie ou vos heures. Je réponds à partir de vos chiffres et j’offre des changements à réviser. C’est un assistant, pas un conseiller financier agréé.')));
 return h+meCard()};
A.mefact=el=>commit(()=>{const me=meEnsure(S);me.facts=me.facts.filter(f=>f.id!==el.dataset.id)});
A.mepay=()=>commit(()=>{const me=meEnsure(S);delete me.wage});
