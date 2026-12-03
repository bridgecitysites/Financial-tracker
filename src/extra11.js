/* ---------- Family settings: its own page, with the people in the family and every way to add more ----------
   A family has no size limit: anyone with the invite code joins. This page keeps the code in view (it used to vanish
   once a second person joined), adds an invite link, a share button and a one-step email to several people, lets
   the person who started the family remove members, and holds the shared settings that used to sit at the bottom
   of the Family page. Each person still makes their own account, so their own money stays private. */
const JOINQ=(()=>{try{return(new URLSearchParams(location.search).get('join')||'').trim().toUpperCase().slice(0,12)}catch(e){return''}})();
const famLink=()=>{const u=new URL(location.href);u.hash='';u.search='';u.searchParams.set('join',FAM.code||'');return u.toString()};
const famMsg=()=>L(`Join our family on MHAP Financials: ${famLink()}\nSign up, open Family and choose Join with a code. Our code is ${FAM.code}.\nYour own accounts and budgets stay private. Only what you log in Family is shared.`,
 `Rejoignez notre famille sur MHAP Financials : ${famLink()}\nInscrivez-vous, ouvrez Famille et choisissez Rejoindre avec un code. Notre code est ${FAM.code}.\nVos comptes et budgets restent privés. Seul ce que vous inscrivez dans Famille est partagé.`);
const famOwner=()=>!!FAM.owner&&FAM.owner===UID;
const famEmails=s=>[...new Set(String(s||'').split(/[\s,;]+/).map(x=>x.trim().toLowerCase()).filter(x=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)))];

V.famsettings=()=>{if(!famOK())return famGate();const f=fm(),ids=mids(),sh=shares();
 const who=i=>`<div class="li"><span>${av(i)}</span><span><b>${esc(nmY(i))}</b><div class="sub">${esc(L(`${pct(sh[i]||0)} of shared costs`,`${pct(sh[i]||0)} des coûts partagés`))}${FAM.owner===i?' · '+esc(L('started the family','a créé la famille')):''}</div></span>
  <span class="row">${i===UID?`<button class="btn sm danger" data-a="famleave">${esc(L('Leave family','Quitter la famille'))}</button>`:famOwner()?`<button class="btn sm danger" data-a="famremove" data-id="${esc(i)}">${esc(L('Remove','Retirer'))}</button>`:''}</span></div>`;
 return`<div class="vh"><div><h1>${esc(L('Family settings','Paramètres familiaux'))}</h1><p class="mute">${esc(L('Who is in the family, how to add more people, and how shared costs, bills and goals work.','Qui fait partie de la famille, comment ajouter des personnes et comment fonctionnent les coûts, factures et objectifs partagés.'))}</p></div><a class="btn" href="#family">${esc(L('Back to Family','Retour à Famille'))}</a></div>
<div class="grid g2">
 <section class="card" id="fampeople"><h2>${esc(L(`People in ${f.name}`,`Membres de ${f.name}`))} (${ids.length})</h2><div class="list">${ids.map(who).join('')}</div>
  <p class="mute sm">${esc(L('There is no limit on how many people can join.','Il n’y a pas de limite au nombre de personnes qui peuvent se joindre.'))}${famOwner()?'':' '+esc(L('Only the person who started the family can remove someone.','Seule la personne qui a créé la famille peut retirer quelqu’un.'))}</p></section>
 <section class="card" id="famadd"><h2>${esc(L('Add people','Ajouter des personnes'))}</h2>
  <p>${esc(L('Invite code','Code d’invitation'))} <b class="famcode">${esc(FAM.code||'')}</b> <button class="btn sm" data-a="copycode">${esc(L('Copy code','Copier le code'))}</button></p>
  <div class="row"><button class="btn sm" data-a="famcopymsg">${esc(L('Copy invite message','Copier le message d’invitation'))}</button><button class="btn sm" data-a="famcopylink">${esc(L('Copy invite link','Copier le lien d’invitation'))}</button>${navigator.share?`<button class="btn sm" data-a="famshare">${esc(L('Share invite','Partager l’invitation'))}</button>`:''}</div>
  <form data-form="faminv" style="display:grid;gap:10px;margin-top:14px"><label>${esc(L('Invite several people by email','Inviter plusieurs personnes par courriel'))}<textarea name="emails" rows="3" required placeholder="ana@example.com, sam@example.com"></textarea></label>
   <button class="btn p">${esc(L('Write the invite email','Rédiger le courriel d’invitation'))}</button><p class="mute sm" id="faminvout"></p></form>
  <p class="mute sm">${esc(L('Each person makes their own account and joins with the code or link, so their own money stays private. Children without an account go under Kids on the Family page.','Chaque personne crée son propre compte et se joint avec le code ou le lien, donc son argent reste privé. Les enfants sans compte vont sous Enfants dans la page Famille.'))}</p></section>
</div>
${FAMSET_BODY(f,ids)}`};

A.famcopymsg=async()=>{try{await navigator.clipboard.writeText(famMsg());toast(L('Invite message copied. Paste it in a text or email.','Message d’invitation copié. Collez-le dans un texto ou un courriel.'))}catch(e){toast(famMsg())}};
A.famcopylink=async()=>{try{await navigator.clipboard.writeText(famLink());toast(L('Invite link copied.','Lien d’invitation copié.'))}catch(e){toast(famLink())}};
A.famshare=async()=>{try{await navigator.share({title:L('Join our family','Rejoignez notre famille'),text:famMsg()})}catch(e){}};
FM.faminv=fd=>{const em=famEmails(fd.get('emails')),out=$('#faminvout');
 if(!em.length){toast(L('Add at least one email address.','Ajoutez au moins une adresse courriel.'));return}
 const url='mailto:?bcc='+encodeURIComponent(em.join(','))+'&subject='+encodeURIComponent(L('Join our family on MHAP Financials','Rejoignez notre famille sur MHAP Financials'))+'&body='+encodeURIComponent(famMsg());
 if(out)out.innerHTML=`${esc(L(`Ready for ${em.length} ${em.length===1?'person':'people'}.`,`Prêt pour ${em.length} personne${em.length===1?'':'s'}.`))} <a id="faminvgo" href="${esc(url)}">${esc(L('Open the email','Ouvrir le courriel'))}</a>`;
 const a=$('#faminvgo');if(a&&!window.__noMailto)a.click()};
A.famleave=()=>confirmM(L('Leave this family? Your entries stay with the family, and you can rejoin with the code.','Quitter cette famille? Vos entrées restent avec la famille et vous pourrez revenir avec le code.'),L('Leave','Quitter'),async()=>{
 const{error}=await SB.from('family_members').delete().eq('family_id',FAM.fid).eq('user_id',UID);
 if(error){famErr(error);return}FAM.fid=null;FAM.main=null;FAM.members={};FAM.ready=false;location.hash='family';famLoad();toast(L('You left the family.','Vous avez quitté la famille.'))});
A.famremove=el=>{const id=el.dataset.id,n=nm(id);confirmM(L(`Remove ${n} from the family? Their past entries stay. They can rejoin with the code.`,`Retirer ${n} de la famille? Ses entrées passées restent. Cette personne peut revenir avec le code.`),L('Remove','Retirer'),async()=>{
 const{error}=await SB.rpc('remove_member',{fid:FAM.fid,uid:id});
 if(error){toast(/function|schema cache|does not exist/i.test(error.message||'')?L('Removing members needs the latest database update: run supabase/setup.sql in the Supabase SQL editor once.','Retirer des membres demande la dernière mise à jour de la base : exécutez supabase/setup.sql une fois dans l’éditeur SQL de Supabase.'):(error.message||L('Couldn’t remove them just now.','Impossible de retirer cette personne pour l’instant.')));return}
 await famReload();toast(L(`${n} was removed.`,`${n} a été retiré.`))})};
/* an invite link opens straight on the Join form */
let _joinGo=false;const _fsD2=decor2;decor2=function(r){_fsD2(r);if(JOINQ&&!_joinGo&&mode==='db'&&FAM.ready&&!FAM.fid&&r!=='family'){_joinGo=true;location.hash='family'}};

/* the shared settings that used to sit at the bottom of the Family page */
const FAMSET_BODY=(f,ids)=>`<section class="card"><h2>Family settings</h2> <div class="fr"><label>Family name<input value="${esc(f.name)}" data-fs="name" maxlength="60"></label><label>Your name in the family<input value="${esc((FAM.members[UID]||{}).nick||'')}" data-me="nick" maxlength="40" placeholder="${esc(nm(UID))}"></label>
 <label>How costs are shared<select data-fs="split">${Object.entries(SPLITS).map(([k,l])=>`<option value="${k}"${f.split===k?' selected':''}>${l}</option>`).join('')}</select></label>
 ${f.split==='income'?`<label>Your monthly take-home income<input type="number" min="0" step="any" value="${(FAM.members[UID]||{}).income??''}" data-me="income"></label>`:''}</div>
 ${f.split==='income'?`<p class="mute sm">Each person pays the same percentage of their income. Your family can see the income you enter here. ${ids.filter(i=>+((FAM.members[i]||{}).income)>0).length} of ${ids.length} have entered theirs.</p>`:''}
 ${f.split==='custom'?`<div class="fr">${ids.map(i=>`<label>${esc(nmY(i))} %<input type="number" min="0" max="100" step="1" value="${+f.shares[i]||0}" data-fshare="${esc(i)}"></label>`).join('')}</div>`:''}
 </section>
<section class="card"><h2>Categories and monthly budgets</h2><div class="scroll"><table class="tbl"><thead><tr><th>Category</th><th class="hide-s">Group</th><th class="num">Monthly budget</th><th>Colour</th><th></th></tr></thead><tbody>${f.cats.map(c=>`<tr><td><input value="${esc(c.name)}" data-fc="${esc(c.id)}" data-k="name" aria-label="Category name" style="width:14em"></td><td class="hide-s mute">${esc(c.grp||'')}</td><td class="num"><input class="ti" type="number" min="0" step="any" value="${+c.budget||0}" data-fc="${esc(c.id)}" data-k="budget" aria-label="${esc(c.name)} budget"></td><td><input type="color" value="${col(c.color)}" data-fc="${esc(c.id)}" data-k="color" aria-label="Colour"></td><td class="num"><button class="btn sm danger" data-a="fcdel" data-id="${esc(c.id)}">Delete</button></td></tr>`).join('')}</tbody></table></div><p><button class="btn sm" data-a="fcadd">Add family category</button></p>
 </section>
<div class="grid g2"><section class="card"><h2>Shared bills</h2>${f.bills.map(b=>`<div class="li"><span class="d">Day ${+b.day||1}</span><span>${esc(b.name)}, ${f0(b.amt)}${b.payer?`, usually ${esc(nmY(b.payer))}`:''}</span><button class="btn sm" data-a="fbdel" data-id="${esc(b.id)}">Remove</button></div>`).join('')}
 <form data-form="fbill" class="fr"><label>Bill<input name="name" required maxlength="60"></label><label>Amount<input name="amt" type="number" min="0" step="any" required></label><label>Day of month<input name="day" type="number" min="1" max="31" value="1"></label><label>Category<select name="cat">${f.cats.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label><label>Usually paid by<select name="payer"><option value="">Whoever pays</option>${ids.map(i=>`<option value="${esc(i)}">${esc(nmY(i))}</option>`).join('')}</select></label><button class="btn">Add bill</button></form>
 </section>
<section class="card"><h2>Family goals</h2>${f.goals.map(g=>`<div class="li"><span class="d">${f0(g.target)}</span><span>${esc(g.name)}</span><button class="btn sm" data-a="fgdel" data-id="${esc(g.id)}">Remove</button></div>`).join('')}
 <form data-form="fgoal" class="fr"><label>Goal<input name="name" required maxlength="60"></label><label>Target<input name="target" type="number" min="1" step="any" required></label><label>Target month<input name="date" type="month"></label><button class="btn">Add goal</button></form></section></div>`;
