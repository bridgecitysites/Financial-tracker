(()=>{const K='SBMOCK';const db=JSON.parse(localStorage.getItem(K)||'{"user_data":[],"families":[],"family_members":[],"family_entries":[]}');const save=()=>localStorage.setItem(K,JSON.stringify(db));
const me={id:'11111111-1111-4111-8111-111111111111',email:localStorage.getItem('SBMOCK_EMAIL')||'marcus@example.com'};let listeners=[];let signed=localStorage.getItem('SBSIGNED')==='1';
function Q(t){let rows=()=>db[t],filters=[],op='select',payload=null,single=false,ord=null,lim=null,conflict=null;
 const api={select(){return api},eq(c,v){filters.push(r=>r[c]===v);return api},in(c,v){filters.push(r=>v.includes(r[c]));return api},order(c,o){ord=[c,o&&o.ascending===false];return api},limit(n){lim=n;return api},maybeSingle(){single=true;return api},
  upsert(p,o){op='upsert';payload=p;conflict=(o&&o.onConflict||'id').split(',');return api},insert(p){op='insert';payload=p;return api},update(p){op='update';payload=p;return api},delete(){op='delete';return api},
  then(res,rej){try{let r=rows().filter(x=>filters.every(f=>f(x)));let out;
   if(op==='select'){if(ord)r=[...r].sort((a,b)=>(a[ord[0]]>b[ord[0]]?1:-1)*(ord[1]?-1:1));if(lim)r=r.slice(0,lim);out={data:single?(r[0]||null):JSON.parse(JSON.stringify(r)),error:null}}
   else if(op==='upsert'){payload.forEach(p=>{const i=db[t].findIndex(x=>conflict.every(c=>x[c]===p[c]));if(i>=0)db[t][i]=p;else db[t].push(p)});save();out={data:null,error:null}}
   else if(op==='insert'){[].concat(payload).forEach(p=>db[t].push(Object.assign({id:crypto.randomUUID()},p)));save();bump();out={data:null,error:null}}
   else if(op==='update'){r.forEach(x=>Object.assign(x,payload));save();bump();out={data:null,error:null}}
   else if(op==='delete'){db[t]=db[t].filter(x=>!r.includes(x));save();bump();out={data:null,error:null}}
   res(out)}catch(e){rej(e)}}};return api}
let chans=[];function bump(){setTimeout(()=>chans.forEach(c=>c()),20)}
window.supabase={createClient(){return{
 auth:{onAuthStateChange(f){listeners.push(f);setTimeout(()=>f('INITIAL_SESSION',signed?{user:me}:null),10);return{data:{subscription:{unsubscribe(){}}}}},
  signInWithPassword:async({email,password})=>{if(password!=='password123')return{error:{message:'Invalid login credentials'}};signed=true;localStorage.setItem('SBSIGNED','1');listeners.forEach(f=>f('SIGNED_IN',{user:me}));return{error:null,data:{session:{user:me}}}},
  signUp:async()=>({error:null,data:{session:null}}),signOut:async()=>{signed=false;localStorage.removeItem('SBSIGNED');listeners.forEach(f=>f('SIGNED_OUT',null))},resetPasswordForEmail:async()=>({error:null}),updateUser:async()=>({error:null})},
 from:t=>Q(t),
 rpc:async(name,args)=>{if(name==='create_family'){const f={id:crypto.randomUUID(),name:args.fname,settings:{},invite_code:'AB12CD34',created_by:me.id};db.families.push(f);db.family_members.push({family_id:f.id,user_id:me.id,nick:'',income:null,joined_at:new Date().toISOString()});
   const sis='22222222-2222-4222-8222-222222222222';db.family_members.push({family_id:f.id,user_id:sis,nick:'Ana',income:3000,joined_at:'2026-12-02'});db.family_entries.push({id:crypto.randomUUID(),family_id:f.id,user_id:sis,d:'2026-12-01',amt:900,kind:'expense',cat:'rent',goal:null,to_user:null,note:'half of rent'});save();return{data:f,error:null}}
   if(name==='remove_member'){db.family_members=db.family_members.filter(x=>!(x.family_id===args.fid&&x.user_id===args.uid));save();bump();return{data:null,error:null}}
   if(name==='join_family')return{data:null,error:{message:'No family has that invite code'}};},
 channel(){const c={on(){return c},subscribe(){chans.push(()=>{});return c}};return c},removeChannel(){},
 functions:{invoke:async(n,{body})=>{window.__claude=(window.__claude||0)+1;if(window.__aifail)return{data:null,error:{message:'busy',context:{status:window.__aifail}}};let q=body.messages[0].content;if(Array.isArray(q)){window.__img=q.some(p=>p.type==='image_url');q=q.map(p=>p.text||'').join(' ')}if(/MHAP chat assistant/.test(q)){window.__chatPrompt=q;window.__chatCalls=(window.__chatCalls||0)+1;const r=(window.__chatReplies||[]).shift();if(r)return{data:{provider:'Test',text:typeof r==='string'?r:JSON.stringify(r)},error:null}}if(/edits for their finance app/.test(q)){window.__viPrompt=q;if(window.__viReply)return{data:{provider:'Test',text:JSON.stringify(window.__viReply)},error:null}}if(/edits for their finance app/.test(q))return{data:{provider:'Groq',text:'```json\n'+JSON.stringify({summary:'Paycheck and Wi-Fi.',ops:[{op:'add_transaction',direction:'in',amount:2450,merchant:'Paycheck',category:'Salary',date:'2026-12-01'},{op:'family_payment',amount:80,category:'Internet & Wi-Fi',date:'2026-12-01'},{op:'add_transaction',direction:'out',amount:20,merchant:"McDonald's",category:'Dining out',sure:false,date:'2026-12-01'}],unclear:[]})+'\n```'},error:null};return{data:{text:'You spent $0 so far.'},error:null}}}
}}};})();
