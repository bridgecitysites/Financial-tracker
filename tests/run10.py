# Voice: the assistant reads its greeting and answers, per-answer buttons work, the voice test works (speechSynthesis is stubbed).
import os,pathlib;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio
from playwright.async_api import async_playwright
U='file://'+ROOT+'/index.html'
STUB="""window.__say=[];(function(){let sp=false;const ss={speaking:false,pending:false,getVoices(){return[{name:'Google US English',lang:'en-US',localService:false},{name:'Fr',lang:'fr-CA',localService:true}]},cancel(){this.speaking=false},resume(){},pause(){},addEventListener(){},speak(u){window.__say.push({t:u.text,lang:u.lang,voice:u.voice&&u.voice.name,rate:u.rate,pitch:u.pitch});this.speaking=true;setTimeout(()=>{u.onstart&&u.onstart();setTimeout(()=>{this.speaking=false;u.onend&&u.onend()},50)},10)}};Object.defineProperty(window,'speechSynthesis',{value:ss,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t};})();"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1300,'height':900})
        mock=open(HERE+'/sbmock.js').read()
        await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
        await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await ctx.add_init_script(STUB)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(U);await pg.wait_for_timeout(600)
        await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(800)
        await pg.evaluate("try{localStorage.setItem('mhap-rapho-day',new Date().toISOString().slice(0,10));localStorage.setItem('mhap-rapho-open','off')}catch(e){};location.hash='dashboard'");await pg.wait_for_timeout(500)
        await pg.click('.ava-btn',force=True);await pg.wait_for_timeout(500)
        s=await pg.evaluate("window.__say");print('greeting spoken:',len(s)>0,s[:1])
        await pg.fill('#ava textarea','Can I afford a 600 dollar ring?');await pg.click('.ava-send');await pg.wait_for_timeout(1200)
        n=await pg.evaluate("window.__say.length");print('answer spoken (chunks so far):',n)
        await pg.evaluate("window.__say.length=0");btns=pg.locator('.ava-rd');print('read buttons:',await btns.count())
        await btns.last.click();await pg.wait_for_timeout(500);s=await pg.evaluate("window.__say");print('read button speaks:',len(s)>0,s[0]['voice'] if s else None)
        await pg.screenshot(path='v_panel.png')
        await pg.evaluate("window.__say.length=0");await pg.evaluate("location.hash='setup'");await pg.wait_for_timeout(400)
        await pg.evaluate("document.querySelector('[data-a=avtest]').click()");await pg.wait_for_timeout(500);print('voice test speaks:',len(await pg.evaluate("window.__say"))>0)
        print('errors',errs);await b.close()
asyncio.run(main())
