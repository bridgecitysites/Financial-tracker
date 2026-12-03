/* ---------- A greeting on Overview for every theme (Donna Kiclaire keeps her own "Mbote" card) ----------
   The name is saved with your account (S.greet), so it follows you to every device; each person picks their own.
   Setup > Appearance: "Name used in greetings". Empty falls back to your family nickname, then your email name. */
const greetName2=()=>{let g=String(S.greet||'').trim();if(!g)g=String(((FAM.members||{})[UID]||{}).nick||'').trim();
 if(!g&&USER&&USER.email){g=USER.email.split('@')[0].replace(/[._-]+/g,' ').trim();g=g.charAt(0).toUpperCase()+g.slice(1)}return g||L('friend','ami')};
function greetLine(m,n){const h=new Date().getHours(),part=h<12?0:h<18?1:2;
 const G={
  day:[[[`Good morning, ${n}!`,`Bonjour, ${n}!`],[`Good afternoon, ${n}!`,`Bon après-midi, ${n}!`],[`Good evening, ${n}!`,`Bonsoir, ${n}!`]][part],['Here is where your money stands today.','Voici où en est votre argent aujourd’hui.']],
  night:[[`Hey ${n}.`,`Salut ${n}.`],['Lights low, numbers clear. Here is your day at a glance.','Lumière tamisée, chiffres clairs. Voici votre journée en un coup d’œil.']],
  aniki:[[`Welcome back, ${n}.`,`Bon retour, ${n}.`],['The battle begins. Guard your gold and push your lane.','La bataille commence. Protégez votre or et poussez votre ligne.']],
  prio:[[`Good evening, ${n}.`,`Bonsoir, ${n}.`],['The night is quiet and the ledger is yours alone. Shall we begin?','La nuit est calme et le registre n’appartient qu’à vous. Commençons-nous?']],
  rapho:(()=>{let f='blade';try{f=rphForm()}catch(e){}return f==='sun'
   ?[[`Set sail, ${n}!`,`En mer, ${n}!`],['The drums are beating and the next island is in sight.','Les tambours battent et la prochaine île est en vue.']]
   :[[`Steady, ${n}.`,`Du calme, ${n}.`],['Blades sharp, course set. One clean habit at a time.','Lames affûtées, cap fixé. Une bonne habitude à la fois.']]})()};
 const g=G[m]||G.day;return[L(...g[0]),L(...g[g.length-1])]}
function greetCard(){const m=curTheme();if(m==='donna')return'';const[a,b]=greetLine(m,greetName2());
 return`<section class="card greetc" data-notr data-t="${esc(m)}"><p class="greet"><b>${esc(a)}</b> <span>${esc(b)}</span></p></section>`}
function greetPaint(r){if(r!=='dashboard'||mode!=='db'||curTheme()==='donna'||$('#view .greetc'))return;const v=$('#view');if(!v)return;
 /* placed after every other decoration has run, so it always sits first, right under the voice-input bar */
 queueMicrotask(()=>{if($('#view .greetc'))return;const vi=v.querySelector(':scope > .vi');vi?vi.insertAdjacentHTML('afterend',greetCard()):v.insertAdjacentHTML('afterbegin',greetCard())})}
function greetSetup(r){if(r!=='setup'||$('[data-greet2]'))return;const ap=$('#appear');if(!ap)return;const d=ap.querySelector('[data-greet]');
 const html=`<label class="greet2" data-notr>${esc(L('Name used in greetings (every theme except Donna Kiclaire)','Nom utilisé dans les salutations (tous les thèmes sauf Donna Kiclaire)'))}<input data-greet2 maxlength="40" value="${esc(String(S.greet||''))}" placeholder="${esc(greetName2())}"></label>`;
 const lab=d&&d.closest('label');if(lab)lab.insertAdjacentHTML('beforebegin',html);else ap.insertAdjacentHTML('beforeend',html)}
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.hasAttribute||!el.hasAttribute('data-greet2'))return;
 S.greet=el.value.trim().slice(0,40);touch();toast(L('Greeting updated.','Salutation mise à jour.'))});
const _grD2=decor2;decor2=function(r){_grD2(r);greetPaint(r);greetSetup(r)};
