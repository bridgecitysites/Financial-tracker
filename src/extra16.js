/* ---------- Voice input, part two: change or delete a logged transaction, create or change a category ----------
   The AI sees your recent transactions with short refs (t0, t1...) so it can point at the exact one you mean,
   and returns edit_transaction / delete_transaction / add_category / edit_category alongside the other ops.
   Everything still goes through the same review screen before it is saved, and Undo works as usual. */
UI.vi.refs={};
/* the transactions the AI can see: this month, the month on screen, and the last 60 days (up to 150, newest first) */
function viTxCtx(){const lim=addD(TODAY,-60),seen=new Set(),out=[];UI.vi.refs={};
 S.tx.filter(t=>t.d>=lim||ymOf(t.d)===SEL||ymOf(t.d)===CUR).slice(0,150).forEach(t=>{if(seen.has(t.id))return;seen.add(t.id);const ref='t'+out.length;UI.vi.refs[ref]=t.id;
  out.push({ref,date:t.d,merchant:t.merch,amount:Math.round(t.amt*100)/100,category:cOf(t.cat).name,account:(ACC()[t.acct]||{}).name||'',note:t.note||''})});return out}
const viNewCats=()=>(UI.vi.ops||[]).filter(o=>o.op==='add_category'&&o.on);
const viCatName=id=>{const n=viNewCats().find(o=>o.id===id);return n?n.name:null};
const _vr16=viResolve;viResolve=function(raw){raw=Array.isArray(raw)?raw:[];
 /* new categories first, so later ops in the same sentence can file things under them */
 const made=[];raw.forEach(o=>{if(o&&o.op==='add_category'){const name=String(o.name||'').trim().slice(0,40);if(!name)return;const ex=pick(S.cats,name);
  if(ex&&lc0(ex.name)===lc0(name))return;made.push({op:'add_category',id:'c'+uid(),name,group:GROUPS[o.group]?o.group:'flex',budget:o.budget!=null?pos(o.budget):0,on:true})}});
 const tmp=made.map(m=>({id:m.id,name:m.name,group:m.group}));S.cats.push(...tmp);MEMO.cat=null;
 let base;try{base=_vr16(raw)}finally{tmp.forEach(t=>{const i=S.cats.indexOf(t);if(i>=0)S.cats.splice(i,1)});MEMO.cat=null}
 const find=o=>{const id=UI.vi.refs[String(o.ref||'')];let t=id&&S.tx.find(x=>x.id===id);
  if(!t&&o.match&&typeof o.match==='object'){const m=o.match;t=S.tx.find(x=>(!m.merchant||lc0(x.merch).includes(lc0(m.merchant)))&&(!m.amount||Math.abs(Math.abs(x.amt)-pos(m.amount))<.01)&&(!m.date||x.d===m.date))}return t||null};
 const extra=[];raw.forEach(o=>{if(!o||typeof o!=='object')return;
  if(o.op==='edit_transaction'){const t=find(o);if(!t){extra.push({op:o.op,tx:'',date:TODAY,dir:'out',amount:pos(o.amount),merchant:'',acct:'',cat:'',note:'',chg:[],on:true});return}
   const acc=o.account?pick(S.accounts,o.account):null,cat=o.category?(pick(S.cats,o.category)||(made.find(m=>lc0(m.name)===lc0(o.category)))):null;
   const x={op:o.op,tx:t.id,date:o.date?isoD(o.date):t.d,dir:o.direction==='in'||o.direction==='out'?o.direction:(t.amt>=0?'in':'out'),amount:o.amount!=null&&o.amount!==''?pos(o.amount):Math.abs(t.amt),
    merchant:o.merchant?String(o.merchant).slice(0,80):t.merch,acct:acc?acc.id:t.acct,cat:cat?cat.id:t.cat,note:o.note!=null?String(o.note).slice(0,140):(t.note||''),on:true};
   x.chg=['date','dir','amount','merchant','acct','cat','note'].filter(k=>{const was={date:t.d,dir:t.amt>=0?'in':'out',amount:Math.abs(t.amt),merchant:t.merch,acct:t.acct,cat:t.cat,note:t.note||''}[k];return String(was)!==String(x[k])});extra.push(x)}
  else if(o.op==='delete_transaction'){const t=find(o);extra.push({op:o.op,tx:t?t.id:'',on:true})}
  else if(o.op==='edit_category'){const c=pick(S.cats,o.category);extra.push({op:o.op,cat:c?c.id:'',name:String(o.new_name||(c&&c.name)||'').trim().slice(0,40),group:GROUPS[o.group]?o.group:(c?c.group:'flex'),on:true})}});
 return[...made,...base,...extra]};
Object.assign(OPS,{
 edit_transaction:['Transactions','Change transaction',[['tx','Transaction','tx'],['date','Date','date'],['dir','Money','dir'],['amount','Amount','num'],['merchant','Merchant','text'],['acct','Account','acct'],['cat','Category','cat'],['note','Note','text']]],
 delete_transaction:['Transactions','Delete transaction',[['tx','Transaction','tx']]],
 add_category:['Setup & data','New category',[['name','Name','text'],['group','Group','grp'],['budget','Budget this month','num']]],
 edit_category:['Setup & data','Change category',[['cat','Category','cat'],['name','Name','text'],['group','Group','grp']]]});
const _ob16=opBad;opBad=function(o){
 if(o.op==='edit_transaction'||o.op==='delete_transaction')return S.tx.some(t=>t.id===o.tx)?(o.op==='edit_transaction'&&!o.amount?L('Add an amount','Ajoutez un montant'):''):L('Couldn’t find that transaction. Pick it from the list','Transaction introuvable. Choisissez-la dans la liste');
 if(o.op==='add_category')return String(o.name||'').trim()?(S.cats.some(c=>lc0(c.name)===lc0(o.name))?L('That category already exists','Cette catégorie existe déjà'):''):L('Add a name','Ajoutez un nom');
 if(o.op==='edit_category')return!CAT()[o.cat]?L('Pick a category','Choisissez une catégorie'):!String(o.name||'').trim()?L('Add a name','Ajoutez un nom'):'';
 const b=_ob16(o);if(b&&o.cat&&viCatName(o.cat))return'';return b};   /* a category made in the same breath is fine */
const txLabel=t=>t?`${dLab(t.d)} · ${t.merch} · ${t.amt<0?'−':'+'}${f2(Math.abs(t.amt))}`:L('Not found','Introuvable');
const _fv16=fval;fval=function(o,k,t){if(t==='tx')return txLabel(S.tx.find(x=>x.id===o[k]));if(t==='grp')return GROUPS[o[k]]||'';if(t==='cat'&&viCatName(o[k]))return viCatName(o[k])+' '+L('(new)','(nouvelle)');return _fv16(o,k,t)};
const _fi16=finput;finput=function(o,i,k,t){const a=`id="vo-${i}-${k}" data-vo="${i}|${k}"`,v=o[k];
 if(t==='tx'){const ids=Object.values(UI.vi.refs);if(v&&!ids.includes(v))ids.unshift(v);return`<select ${a}><option value="">${esc(L('Choose','Choisir'))}</option>${ids.map(id=>S.tx.find(x=>x.id===id)).filter(Boolean).map(tx=>`<option value="${esc(tx.id)}"${tx.id===v?' selected':''}>${esc(txLabel(tx))}</option>`).join('')}</select>`}
 if(t==='grp')return`<select ${a}>${Object.entries(GROUPS).map(([g,l])=>`<option value="${g}"${g===v?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
 if(t==='cat'){const extra=viNewCats().map(n=>`<option value="${esc(n.id)}"${n.id===v?' selected':''}>${esc(n.name)} ${esc(L('(new)','(nouvelle)'))}</option>`).join('');const h=_fi16(o,i,k,t);return extra?h.replace('</select>',extra+'</select>'):h}
 return _fi16(o,i,k,t)};
/* show only what actually changes on an edit card */
const _vm16=viModal;viModal=function(){_vm16();if(UI.vi.edit)return;UI.vi.ops.forEach((o,i)=>{if(o.op!=='edit_transaction'||!o.chg)return;const card=$$('#modal .vop')[i];const p=card&&card.querySelector('p');if(!p)return;
 const F=OPS.edit_transaction[2],keep=F.filter(([k])=>k==='tx'||o.chg.includes(k));p.innerHTML=keep.map(([k,l,t])=>`<span class="mute">${esc(l)}</span> ${esc(fval(o,k,t))}`).join(' &nbsp; ')+(o.chg.length?'':` <span class="mute">${esc(L('(nothing changes)','(aucun changement)'))}</span>`)})};
const _ap16=applyPersonal;applyPersonal=function(st,ops){const ok=ops.filter(o=>o.on&&!opBad(o));
 ok.filter(o=>o.op==='add_category').forEach(o=>{if(st.cats.some(c=>c.id===o.id))return;st.cats.push({id:o.id,name:o.name,group:o.group,color:PAL[st.cats.length%PAL.length],roll:false,annual:0});
  if(o.budget>0){st.bud[SEL]=st.bud[SEL]||{};st.bud[SEL][o.id]=o.budget}});
 _ap16(st,ops);
 const acc=id=>st.accounts.find(a=>a.id===id),adj=(t,s)=>{const a=acc(t.acct);if(!a||(HOLD.has(a.type)&&st.holdings.some(h=>h.acct===a.id)))return;a.bal=Math.round(((+a.bal||0)+(LIAB.has(a.type)?-1:1)*t.amt*s)*100)/100};
 ok.forEach(o=>{
  if(o.op==='edit_transaction'){const t=st.tx.find(x=>x.id===o.tx);if(!t)return;adj(t,-1);const catCh=t.cat!==o.cat;
   t.d=o.date;t.amt=(o.dir==='in'?1:-1)*pos(o.amount);t.merch=o.merchant||t.merch;t.acct=o.acct;t.cat=o.cat;t.note=o.note||'';if(catCh){t.review=false;t.sug=''}adj(t,1);st.tx.sort((a,b)=>String(b.d).localeCompare(String(a.d)))}
  else if(o.op==='delete_transaction'){const t=st.tx.find(x=>x.id===o.tx);if(!t)return;adj(t,-1);st.tx=st.tx.filter(x=>x.id!==o.tx)}
  else if(o.op==='edit_category'){const c=st.cats.find(x=>x.id===o.cat);if(c){c.name=o.name||c.name;c.group=o.group||c.group}}});
 if(st===S)MEMO.cat=null};
const _os16=opSentence;opSentence=function(o){const t=S.tx.find(x=>x.id===o.tx);switch(o.op){
 case'edit_transaction':return L(`Change ${txLabel(t)}: `,`Modifier ${txLabel(t)} : `)+(o.chg||[]).map(k=>`${T(OPS.edit_transaction[2].find(f=>f[0]===k)[1]).toLowerCase()} ${fval(o,k,OPS.edit_transaction[2].find(f=>f[0]===k)[2])}`).join(', ');
 case'delete_transaction':return L(`Delete ${txLabel(t)}`,`Supprimer ${txLabel(t)}`);
 case'add_category':return L(`New category: ${o.name} (${GROUPS[o.group]})`,`Nouvelle catégorie : ${o.name} (${T(GROUPS[o.group])})`);
 case'edit_category':return L(`Category ${cOf(o.cat).name} becomes ${o.name} (${GROUPS[o.group]})`,`La catégorie ${cOf(o.cat).name} devient ${o.name} (${T(GROUPS[o.group])})`)}return _os16(o)};
