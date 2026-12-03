# Rapho theme (two forms, 11 ranks, sounds, cursors) and the phone layout.
import os,pathlib;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio
from playwright.async_api import async_playwright
U='file://'+ROOT+'/index.html'
STUB="window.__plays=[];window.Audio=function(src){return{src,volume:1,currentTime:0,preload:'',play(){window.__plays.push(src.split('/').pop().replace('.mp3',''));return Promise.resolve()}}};"
async def boot(ctx):
    mock=open(HERE+'/sbmock.js').read()
    await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
    await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    await ctx.add_init_script(STUB)
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U);await pg.wait_for_timeout(600)
    await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(800)
    return pg,errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1300,'height':900});pg,errs=await boot(ctx)
        await pg.evaluate("try{localStorage.setItem('mhap-rapho-day',new Date().toISOString().slice(0,10));localStorage.setItem('mhap-rapho-open','off')}catch(e){};location.hash='accounts'");await pg.wait_for_timeout(300)
        for nm,ty,bal in [('Chequing','checking','2000'),('Savings','savings','1500')]:
            await pg.click('[data-a=addacc]');await pg.fill('input[name=name]',nm);await pg.select_option('form[data-form=acc] select[name=type]',ty);await pg.fill('input[name=bal]',bal);await pg.click('form[data-form=acc] button.p');await pg.wait_for_timeout(300)
        await pg.evaluate("location.hash='dashboard'")
        await pg.select_option('#themesel','rapho');await pg.wait_for_timeout(1500)
        print('rapho mode:',await pg.evaluate("document.documentElement.dataset.mode"),'| plays:',await pg.evaluate("window.__plays"))
        print('card:',await pg.locator('.hud.rph b').first.inner_text(),'| form:',await pg.get_attribute('.hud.rph','data-form'),'| avatar class:',await pg.evaluate("document.querySelector('.ava-btn svg').getAttribute('class')"))
        print('cursor css:',await pg.evaluate("getComputedStyle(document.body).cursor.slice(0,45)"))
        await pg.fill('#vit','Got paid 2450 and paid the wifi 80');await pg.click('#vigo');await pg.wait_for_timeout(500);await pg.click('[data-a=viok]');await pg.wait_for_timeout(1500)
        print('plays after entry:',await pg.evaluate("window.__plays.slice(-4)"))
        print('rank after income:',await pg.locator('.hud.rph b').first.inner_text(),'| form:',await pg.get_attribute('.hud.rph','data-form'),'| html.rp-sun:',await pg.evaluate("document.documentElement.classList.contains('rp-sun')"),'| avatar:',await pg.evaluate("document.querySelector('.ava-btn svg').getAttribute('class')"))
        await pg.screenshot(path='r_after.png')
        await pg.evaluate("document.querySelector('[data-a=rankcfg]').click()");await pg.wait_for_timeout(500)
        print('ladder items:',await pg.locator('.rk-lad li').count(),'emblems:',await pg.locator('.rk-lad li .mhap-medal').count())
        await pg.keyboard.press('Escape');await pg.evaluate("document.querySelector('#modal [data-a=close]')&&document.querySelector('#modal [data-a=close]').click()")
        # donna tree: 11 steps
        await pg.select_option('#themesel','donna');await pg.wait_for_timeout(1800)
        for _ in range(4):
            if await pg.is_hidden('#modal'):break
            await pg.locator('#modal [data-a=close], #modal [data-a=amen]').first.click();await pg.wait_for_timeout(300)
        print('donna steps in track:',await pg.locator('.stk li').count())
        await ctx.close()
        # phone layout
        ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg,e2=await boot(ctx);errs+=e2
        print('phone class:',await pg.evaluate("document.documentElement.classList.contains('phone')"),'| tabbar visible:',await pg.is_visible('#tabbar'),'| tabs:',await pg.locator('#tabbar > *').count(),'| sidebar hidden:',not await pg.is_visible('#nav'))
        print('page width ok:',await pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        await pg.evaluate("document.querySelector('[data-a=more]').click()");await pg.wait_for_timeout(400)
        print('more sheet items:',await pg.locator('.mgrid button').count())
        await pg.evaluate("document.querySelector('[data-a=laydesk]').click()");await pg.wait_for_timeout(400)
        print('desktop forced:',await pg.evaluate("document.querySelector('meta[name=viewport]').content"),'| phone class:',await pg.evaluate("document.documentElement.classList.contains('phone')"))
        await pg.evaluate("document.querySelector('#deskpill').click()");await pg.wait_for_timeout(300)
        print('back to phone:',await pg.evaluate("document.documentElement.classList.contains('phone')"))
        print('errors',errs);await b.close()
asyncio.run(main())
