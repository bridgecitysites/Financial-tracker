/* ---------- speech: one reliable voice for everything that reads aloud ---------- */
const TTS={ok:'speechSynthesis' in window,voices:[],q:0,keep:0};
function ttsVoices(){if(!TTS.ok)return[];try{const v=speechSynthesis.getVoices();if(v&&v.length)TTS.voices=v}catch(e){}return TTS.voices}
if(TTS.ok){ttsVoices();try{speechSynthesis.addEventListener('voiceschanged',ttsVoices)}catch(e){try{speechSynthesis.onvoiceschanged=ttsVoices}catch(e2){}}}
function ttsPick(){const vs=ttsVoices(),want=LANG==='fr'?'fr':'en',c=vs.filter(v=>String(v.lang).toLowerCase().replace('_','-').startsWith(want));if(!c.length)return null;
 const pref=LANG==='fr'?['fr-ca','fr-fr']:['en-ca','en-us','en-gb'];
 const score=v=>{let s=pref.indexOf(String(v.lang).toLowerCase().replace('_','-'));if(s<0)s=9;if(/natural|neural|online|google|enhanced|premium/i.test(v.name))s-=3;if(v.localService)s-=.5;return s};
 return c.slice().sort((a,b)=>score(a)-score(b))[0]}
function ttsChunks(t){const out=[];String(t).replace(/\s+/g,' ').trim().split(/(?<=[.!?…:;])\s+/).forEach(s=>{while(s.length>170){let i=s.lastIndexOf(',',170);if(i<40)i=s.lastIndexOf(' ',170);if(i<40)i=170;out.push(s.slice(0,i+1).trim());s=s.slice(i+1).trim()}if(s)out.push(s)});const m=[];out.forEach(c=>{if(m.length&&m[m.length-1].length<28)m[m.length-1]+=' '+c;else m.push(c)});return m}
function ttsStop(){TTS.q++;clearInterval(TTS.keep);if(TTS.ok){try{speechSynthesis.cancel()}catch(e){}}const w=$('#ava');if(w)w.classList.remove('talk');AVS.talking=false;document.querySelectorAll('.rd-on').forEach(b=>b.classList.remove('rd-on'))}
/* say(text,{rate,pitch,start,end}) -> true when speech was started */
function say(text,o){o=o||{};text=String(text||'').replace(/^- /gm,'').replace(/[*_#`]/g,'').replace(/https?:\/\/\S+/g,'').trim();if(!text)return false;
 if(!TTS.ok){toast(L('This device can’t read aloud.','Cet appareil ne peut pas lire à voix haute.'));return false}
 ttsStop();const id=TTS.q,parts=ttsChunks(text);let started=false;
 setTimeout(()=>{if(id!==TTS.q)return;try{speechSynthesis.resume()}catch(e){}
  const v=ttsPick();parts.forEach((c,i)=>{const u=new SpeechSynthesisUtterance(c);if(v){u.voice=v;u.lang=v.lang}else u.lang=LANG==='fr'?'fr-CA':'en-CA';u.rate=o.rate||1;u.pitch=o.pitch||1;u.volume=1;
   if(i===0)u.onstart=()=>{started=true;o.start&&o.start()};
   if(i===parts.length-1)u.onend=()=>{if(id===TTS.q){clearInterval(TTS.keep);o.end&&o.end()}};
   u.onerror=e=>{if(id!==TTS.q)return;if(e&&(e.error==='interrupted'||e.error==='canceled'))return;clearInterval(TTS.keep);o.end&&o.end();if(e&&e.error==='not-allowed')toast(L('Tap the speaker button to let this page talk.','Touchez le bouton haut-parleur pour que la page puisse parler.'))};
   speechSynthesis.speak(u)});
  clearInterval(TTS.keep);TTS.keep=setInterval(()=>{if(id!==TTS.q||!speechSynthesis.speaking){clearInterval(TTS.keep);return}speechSynthesis.pause();speechSynthesis.resume()},9000);
  setTimeout(()=>{if(id===TTS.q&&!started&&!speechSynthesis.speaking&&!speechSynthesis.pending){o.end&&o.end();toast(L('This device has no voice installed for reading aloud. Check its text-to-speech settings.','Cet appareil n’a pas de voix installée pour la lecture. Vérifiez ses réglages de synthèse vocale.'))}},2500)},60);
 return true}
function avSay(text){if(!AVS.speak||!text)return;const v=avc().voice||{};say(text,{rate:v.rate,pitch:v.pitch,start:()=>{AVS.talking=true;const w=$('#ava');if(w)w.classList.add('talk')},end:()=>{AVS.talking=false;const w=$('#ava');if(w)w.classList.remove('talk')}})}
A.avread=el=>{const i=+el.dataset.i,t=i<0?avHello():(AVS.chat[i]||{}).content;if(!t)return;const on=el.classList.contains('rd-on');if(on){ttsStop();return}const v=avc().voice||{};
 const ok=say(t,{rate:v.rate,pitch:v.pitch,start:()=>{AVS.talking=true;const w=$('#ava');if(w)w.classList.add('talk');el.classList.add('rd-on')},end:()=>{AVS.talking=false;const w=$('#ava');if(w)w.classList.remove('talk');el.classList.remove('rd-on')}});if(ok)el.classList.add('rd-on')};
A.avtest=()=>{say(L('Hello! This is how I sound when I read to you.','Bonjour! Voici ma voix quand je vous lis quelque chose.'),{rate:(avc().voice||{}).rate,pitch:(avc().voice||{}).pitch})};
