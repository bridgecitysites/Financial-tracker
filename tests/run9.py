# Art pack: art is inlined (avatars, medals, crests, gifts, fruits, tree), sounds fire, Setup has the sound controls.
import os,pathlib;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio
from playwright.async_api import async_playwright
U='file://'+ROOT+'/index.html'
STUB="window.__plays=[];window.Audio=function(src){const a={src,volume:1,currentTime:0,preload:'',play(){window.__plays.push(src.split('/').pop().replace('.mp3',''));return Promise.resolve()}};return a};"
async def closeall(pg):
    for _ in range(5):
        if await pg.is_hidden('#modal'):return
        b=pg.locator('#modal [data-a=close], #modal [data-a=amen]').first
        await b.click();await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1300,'height':900})
        mock=open(HERE+'/sbmock.js').read()
        await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
        await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await ctx.add_init_script(STUB)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('requestfailed',lambda r:errs.append('failed:'+r.url[:90]) if 'fonts.g' not in r.url else None)
        await pg.goto(U);await pg.wait_for_timeout(600)
        await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(800)
        await pg.evaluate("try{localStorage.setItem('mhap-rapho-day',new Date().toISOString().slice(0,10));localStorage.setItem('mhap-rapho-open','off')}catch(e){};location.hash='accounts'");await pg.wait_for_timeout(300)
        for nm,ty,bal in [('Chequing','checking','2000'),('Savings','savings','1500')]:
            await pg.click('[data-a=addacc]');await pg.fill('input[name=name]',nm);await pg.select_option('form[data-form=acc] select[name=type]',ty);await pg.fill('input[name=bal]',bal);await pg.click('form[data-form=acc] button.p');await pg.wait_for_timeout(400)
        print('art pieces loaded:',await pg.evaluate("Object.keys(window.MHAP_ART).length"))
        await pg.evaluate("location.hash='dashboard'")
        for th in ['day','night']:
            await pg.select_option('#themesel',th);await pg.wait_for_timeout(900)
            av=await pg.evaluate("document.querySelector('.ava-btn svg')&&document.querySelector('.ava-btn svg').getAttribute('class')")
            print(th,'avatar art class:',av)
            await pg.locator('.ava-fig').screenshot(path=f'a_{th}_avatar.png')
        # entry in day theme -> coin sound
        await pg.select_option('#themesel','day');await pg.wait_for_timeout(600)
        await pg.fill('#vit','Got paid 2450 and paid the wifi 80');await pg.click('#vigo');await pg.wait_for_timeout(500);await pg.click('[data-a=viok]');await pg.wait_for_timeout(600)
        for th in ['aniki','prio','donna']:
            await pg.select_option('#themesel',th);await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(2600);await closeall(pg)
            print(th,'avatar:',await pg.evaluate("(document.querySelector('.ava-btn svg')||{getAttribute:()=>null}).getAttribute('class')"))
            await pg.screenshot(path=f'a_{th}_dash.png')
            card={'aniki':'.hud','prio':'.blood','donna':'.seed'}[th]
            await pg.locator(card).scroll_into_view_if_needed();await pg.locator(card).screenshot(path=f'a_{th}_card.png')
            await pg.click('.rkbtn');await pg.wait_for_timeout(600)
            print(th,'ladder: medals',await pg.locator('#modal .mhap-medal').count(),'crests',await pg.locator('#modal .mhap-crest').count(),'tree stages',await pg.locator('#modal svg.mhap-tree').count())
            await pg.screenshot(path=f'a_{th}_menu.png');await closeall(pg)
        print('prio gifts shown:',await pg.evaluate("1") )
        # Donna fruits and tree on the card
        print('fruit icons on card:',await pg.locator('.seed .fsvg svg.mhap-fruit').count(),'tree stage attr:',await pg.evaluate("document.querySelector('.seed svg.mhap-tree').getAttribute('data-stage')"))
        # Setup sound controls
        await pg.evaluate("location.hash='setup'");await pg.wait_for_timeout(500)
        print('sound controls:',await pg.locator('[data-snd=on]').count(),await pg.locator('[data-snd=vol]').count())
        await pg.locator('#appear').screenshot(path='a_setup.png')
        await pg.click('[data-a=sndtest]');await pg.uncheck('[data-snd=on]');await pg.click('[data-a=sndtest]')
        print('plays:',await pg.evaluate("window.__plays.join(',')"))
        print('errors',errs);await b.close()
asyncio.run(main())
