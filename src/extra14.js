/* ---------- Compact Setup and Family settings, and family name editing for the family's admin login ----------
   Layout only: cards in a two-column grid no longer stretch to the tallest one, Appearance spans the width with
   the themes in one row and its options in columns, and the category tables flow into two columns on wide
   screens (CSS in themes.css, keyed on #view[data-page]). */
const FAM_ADMIN='munuange@gmail.com';
const famAdmin=()=>!!(USER&&String(USER.email||'').toLowerCase()===FAM_ADMIN);
function compactPage(r){const v=$('#view');if(!v)return;v.dataset.page=r;if(mode!=='db')return;
 if(r==='setup'){const ap=$('#appear'),up=$('#updset');
  if(ap&&!ap.dataset.cx){ap.dataset.cx='1';const g=ap.parentElement;
   if(up&&g&&g.classList.contains('grid')){g.insertBefore(up,ap);g.after(ap)}  /* data + updates side by side, Appearance full width below */
   const th=ap.querySelector('.themes');if(th){const more=document.createElement('div');more.className='ap-more';let n=th.nextSibling;
    while(n){const nx=n.nextSibling;more.appendChild(n);n=nx}ap.appendChild(more)}}}
 if(r==='famsettings'&&famAdmin())famNameInputs()}
/* family names: the admin login can rename anyone; everyone sees the new name. Saved in the family's shared settings. */
function famNameInputs(){$$('#fampeople .li').forEach((li,k)=>{if(li.querySelector('[data-fname]'))return;const id=mids()[k];if(!id)return;
 const b=li.querySelector('b');if(!b)return;const cur=String(((fm().names||{})[id])||'').trim()||nm(id);
 b.outerHTML=`<input class="fname" data-fname="${esc(id)}" value="${esc(cur)}" maxlength="40" aria-label="${esc(L('Name shown for this person','Nom affiché pour cette personne'))}">`});
 const p=$('#fampeople');if(p&&!p.querySelector('.fadm'))p.insertAdjacentHTML('beforeend',`<p class="mute sm fadm">${esc(L('Only your login can change these names. Everyone in the family sees the new names.','Seule votre connexion peut changer ces noms. Toute la famille voit les nouveaux noms.'))}</p>`)}
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.hasAttribute||!el.hasAttribute('data-fname')||!famAdmin())return;
 const id=el.dataset.fname,v=el.value.trim().slice(0,40);
 writeFam(m=>{m.names=m.names&&typeof m.names==='object'?m.names:{};if(v)m.names[id]=v;else delete m.names[id]});
 toast(v?L(`Name changed to ${v}.`,`Nom changé pour ${v}.`):L('Name reset.','Nom réinitialisé.'))});
const _cxD2=decor2;decor2=function(r){_cxD2(r);compactPage(r)};
