/* ---------- phone: soft page transition and back to the top on every page change ---------- */
let _phLast='';const _phD2=decor2;decor2=function(r){_phD2(r);if(!document.documentElement.classList.contains('phone')||r===_phLast)return;_phLast=r;
 const v=$('#view');if(!v)return;v.classList.remove('phin');void v.offsetWidth;v.classList.add('phin');setTimeout(()=>v.classList.remove('phin'),400);
 try{window.scrollTo({top:0,behavior:'instant'})}catch(e){window.scrollTo(0,0)}};
