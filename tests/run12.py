import os,pathlib;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio
from playwright.async_api import async_playwright
U='file://'+ROOT+'/index.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1300,'height':900})
        mock=open(HERE+'/sbmock.js').read()
        await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
        await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await ctx.add_init_script("""try{const u='11111111-1111-4111-8111-111111111111';
          localStorage.setItem('mhap-vtier-'+u,'99');
          localStorage.setItem('mhap-bless-'+u,JSON.stringify(['tree0','tree1','tree2','tree3','tree4','tree5','tree6','tree7','tree8','tree9','tree10','love','joy','peace','patience','gentleness','goodness','faith','meekness','self-control','servant']));
          localStorage.setItem('mhap-rapho-sun-'+u,'1');}catch(e){}""")
        pg=await ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
        played=[]
        await pg.add_init_script("window.__snd=[];const A=window.Audio;window.Audio=function(s){window.__snd.push(s);return{play(){return Promise.resolve()},pause(){},preload:'',volume:1,currentTime:0}}")
        await pg.goto(U);await pg.wait_for_timeout(700)
        await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123')
        await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(900)
        await pg.evaluate("location.hash='accounts'");await pg.wait_for_timeout(300)
        await pg.click('[data-a=addacc]');await pg.fill('input[name=name]','Chequing');await pg.fill('input[name=bal]','3000')
        await pg.click('form[data-form=acc] button.p');await pg.wait_for_timeout(500)
        await pg.select_option('#themesel','rapho');await pg.wait_for_timeout(600)
        print('mode:',await pg.get_attribute('html','data-mode'))
        # the moon leap plays on switching into the theme
        print('leap on switch:',await pg.evaluate("!!document.querySelector('#rpleap')"))
        print('leap plays drums:',[s for s in await pg.evaluate("window.__snd") if 'drums' in s])
        print('leap caption:',(await pg.inner_text('#rpleap .rl-cap')).strip() if await pg.evaluate("!!document.querySelector('#rpleap')") else '-')
        print('figure in leap:',await pg.evaluate("!!document.querySelector('#rpleap .rl-fig svg, #rpleap .rl-fig img')"))
        await pg.click('.rl-skip');await pg.wait_for_timeout(500)
        print('leap closed:',not await pg.evaluate("!!document.querySelector('#rpleap')"))
        # the crest
        print('crest moon+figure:',await pg.evaluate("(()=>{const s=document.querySelector('.brand svg');return !!(s&&s.querySelector('circle')&&s.querySelector('.rb-fig'))})()"))
        # the manga page
        print('panel gutters on body:',await pg.evaluate("getComputedStyle(document.body).backgroundImage.split('gradient').length-1"))
        # a beat lands when money moves
        await pg.evaluate("location.hash='transactions'");await pg.wait_for_timeout(400)
        await pg.evaluate("window.__snd.length=0")
        await pg.fill('#vit','Got paid 2400 salary');await pg.click('#vigo');await pg.wait_for_timeout(600)
        await pg.click('[data-a=viok]');await pg.wait_for_timeout(500)
        print('sun beat word:',await pg.evaluate("(()=>{const w=document.querySelector('#rpfx .rp-word');return w?w.className+':'+w.textContent:'none'})()"))
        print('sun puffs:',await pg.evaluate("document.querySelectorAll('#rpfx .rp-pomf i').length"))
        await pg.wait_for_timeout(1200)
        # a plain expense through the form: that one must land as a Blade beat
        await pg.click('[data-a=addtx]');await pg.wait_for_timeout(400)
        await pg.evaluate("document.querySelector('form[data-form=tx] [name=dir][value=out]').checked=true")
        await pg.fill('form[data-form=tx] [name=amt]','72')
        await pg.fill('form[data-form=tx] [name=merch]','Groceries')
        await pg.click('form[data-form=tx] button.p');await pg.wait_for_timeout(500)
        print('blade beat word:',await pg.evaluate("(()=>{const w=document.querySelector('#rpfx .rp-word');return w?w.className+':'+w.textContent:'none'})()"))
        print('blade impact frame:',await pg.evaluate("!!document.querySelector('#rpfx .rp-hit')"))
        print('entry sounds:',await pg.evaluate("window.__snd"))
        await pg.wait_for_timeout(900)
        # Setup controls
        await pg.evaluate("location.hash='setup'");await pg.wait_for_timeout(500)
        print('setup block:',await pg.evaluate("!!document.querySelector('.rpset')"),'buttons:',await pg.evaluate("document.querySelectorAll('.rpset [data-a=rpfxset]').length"))
        await pg.evaluate("document.querySelector('[data-a=rpfxset][data-k=blade]').click()");await pg.wait_for_timeout(300)
        print('style now:',await pg.evaluate("localStorage.getItem('mhap-rapho-fx')"))
        await pg.fill('#rpsilin','assets/brand/rapho-parchment.svg')
        await pg.evaluate("document.querySelector('[data-a=rpsilsave]').click()");await pg.wait_for_timeout(400)
        print('own picture stored:',await pg.evaluate("localStorage.getItem('mhap-rapho-sil')"))
        print('crest uses image:',await pg.evaluate("!!document.querySelector('.brand svg image')"))
        await pg.evaluate("document.querySelector('[data-a=rpsilclear]').click()");await pg.wait_for_timeout(400)
        print('back to ours:',await pg.evaluate("localStorage.getItem('mhap-rapho-sil')"),'svg figure:',await pg.evaluate("!!document.querySelector('.brand .rb-fig g, .brand .rb-fig path, .brand .rb-fig circle')"))
        await pg.screenshot(path='rapho_db.png')
        await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(400)
        print('errors',errs)
        await b.close()
asyncio.run(main())
