/* ---------- Rapho: pick your own moon-leap figure from your device ----------
   A web page can't open a C:\... path on your computer, so Setup now has a "Choose a picture" button instead of
   a path box. The picture is shrunk, can have its light background made see-through (so a dark silhouette on
   parchment becomes just the figure), is trimmed to the figure, and is kept on this device (mhap-rapho-sil). */
let RSCLR=true;try{RSCLR=localStorage.getItem('mhap-rapho-silclear')!=='0'}catch(e){}
function rsPickUI(r){if(r!=='setup'||curTheme()!=='rapho')return;let lab=$('.rpset .rpsil');if(!lab||lab.dataset.pick)return;const dv=document.createElement('div');dv.className='rpsil';lab.replaceWith(dv);lab=dv;lab.dataset.pick='1';
 lab.innerHTML=`<span>${esc(L('Your own figure for the moon leap','Votre propre personnage pour le saut de lune'))}</span>
  <input type="file" id="rpsilfile" accept="image/*">
  <label class="rpclr"><input type="checkbox" id="rpsilclr"${RSCLR?' checked':''}> ${esc(L('Make the background see-through','Rendre le fond transparent'))}</label>
  <small class="mute">${esc(L('Pick a picture from your computer or phone. It stays on this device.','Choisissez une image sur votre ordinateur ou votre téléphone. Elle reste sur cet appareil.'))}</small>`;
 const save=$('.rpset [data-a=rpsilsave]');if(save)save.remove();
 const h=$('.rpset .rpsil')&&$('.rpset .rpsil').previousElementSibling;if(h&&h.classList.contains('hint'))h.textContent=L('The moon leap uses our drummer, or a figure you choose here.','Le saut de lune utilise notre tambour, ou un personnage choisi ici.')}
function rsLoadFile(file){return new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=no;fr.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>ok(im);im.src=fr.result};fr.readAsDataURL(file)})}
/* light parchment -> transparent, dark ink -> solid ink; then trim to the figure */
function rsCutout(im,clear){const M=600,s=Math.min(1,M/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*s)),h=Math.max(1,Math.round(im.height*s));
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);if(!clear)return c.toDataURL('image/png');
 const d=x.getImageData(0,0,w,h),p=d.data,N=w*h,A=new Float32Array(N),lab=new Int32Array(N);
 for(let k=0;k<N;k++){const i=k*4,lum=.299*p[i]+.587*p[i+1]+.114*p[i+2];A[k]=Math.max(0,Math.min(1,(170-lum)/110))*(p[i+3]/255)}
 /* dark areas that touch the edge are the paper's shadowed corners, not the figure: flood them away */
 const st=[];const push=k=>{if(lab[k]===0&&A[k]>.3){lab[k]=-1;st.push(k)}};
 for(let i=0;i<w;i++){push(i);push((h-1)*w+i)}for(let j=0;j<h;j++){push(j*w);push(j*w+w-1)}
 while(st.length){const k=st.pop(),px=k%w,py=(k-px)/w;if(px>0)push(k-1);if(px<w-1)push(k+1);if(py>0)push(k-w);if(py<h-1)push(k+w)}
 /* group what is left and drop specks */
 const sizes=[0];let n=0;for(let k=0;k<N;k++){if(lab[k]!==0||A[k]<.35)continue;n++;let cnt=0;st.push(k);lab[k]=n;
  while(st.length){const q=st.pop();cnt++;const qx=q%w,qy=(q-qx)/w;for(const z of[qx>0?q-1:-1,qx<w-1?q+1:-1,qy>0?q-w:-1,qy<h-1?q+w:-1])if(z>=0&&lab[z]===0&&A[z]>=.35){lab[z]=n;st.push(z)}}sizes.push(cnt)}
 const big=Math.max(0,...sizes),keep=sizes.map(v=>v>=Math.max(30,big*.02));let x0=w,y0=h,x1=-1,y1=-1;
 for(let k=0;k<N;k++){const i=k*4,ok=lab[k]>0&&keep[lab[k]];p[i]=26;p[i+1]=12;p[i+2]=44;p[i+3]=ok?Math.round(A[k]*255):0;
  if(ok){const px=k%w,py=(k-px)/w;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}}
 x.putImageData(d,0,0);if(x1<0)return c.toDataURL('image/png');
 const pad=8;x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(w-1,x1+pad);y1=Math.min(h-1,y1+pad);
 const t=document.createElement('canvas');t.width=x1-x0+1;t.height=y1-y0+1;t.getContext('2d').drawImage(c,x0,y0,t.width,t.height,0,0,t.width,t.height);return t.toDataURL('image/png')}
async function rsUseFile(file){if(!file||!/^image\//.test(file.type||'image/')){toast(L('That isn’t a picture.','Ce n’est pas une image.'));return}
 try{const im=await rsLoadFile(file),url=rsCutout(im,RSCLR);RSIL=url;try{localStorage.setItem('mhap-rapho-sil',url)}catch(e){toast(L('That picture is too big to keep. Try a smaller one.','Cette image est trop grande. Essayez-en une plus petite.'));return}
  const pv=$('.rpprev');if(pv)pv.innerHTML=rsFig('rs-prev');toast(L('Your figure is set. Play the moon leap to see it.','Votre personnage est prêt. Jouez le saut de lune pour le voir.'))}
 catch(e){toast(L('Couldn’t read that picture. Try a PNG or JPG.','Impossible de lire cette image. Essayez un PNG ou un JPG.'))}}
document.addEventListener('change',e=>{const el=e.target;if(!el)return;
 if(el.id==='rpsilfile'&&el.files&&el.files[0]){rsUseFile(el.files[0]);UI.rsLast=el.files[0]}
 else if(el.id==='rpsilclr'){RSCLR=el.checked;try{localStorage.setItem('mhap-rapho-silclear',RSCLR?'1':'0')}catch(x){}if(UI.rsLast)rsUseFile(UI.rsLast)}});
const _pkD2=decor2;decor2=function(r){_pkD2(r);rsPickUI(r)};
