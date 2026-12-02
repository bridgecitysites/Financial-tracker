# Rank menu: choose what moves the rank, side ladder, goal pace, all three themes, desktop and phone.
import os,pathlib;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio
from playwright.async_api import async_playwright
U='file://'+ROOT+'/index.html'
async def closeall(pg):
    for _ in range(4):
        if await pg.is_hidden('#modal'):return
        await pg.locator('#modal [data-a=close], #modal [data-a=amen]').first.click();await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1300,'height':900})
        mock=open(HERE+'/sbmock.js').read()
        await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
        await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(U);await pg.wait_for_timeout(600)
        await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(800)
        await pg.evaluate("location.hash='accounts'");await pg.wait_for_timeout(300)
        for nm,ty,bal in [('Chequing','checking','2000'),('Savings','savings','1500')]:
            await pg.click('[data-a=addacc]');await pg.fill('input[name=name]',nm);await pg.select_option('form[data-form=acc] select[name=type]',ty);await pg.fill('input[name=bal]',bal);await pg.click('form[data-form=acc] button.p');await pg.wait_for_timeout(400)
        await pg.fill('#vit','Got paid 2450 and paid the wifi 80');await pg.click('#vigo');await pg.wait_for_timeout(500);await pg.click('[data-a=viok]');await pg.wait_for_timeout(600)
        for th in ['aniki','prio','donna']:
            await pg.select_option('#themesel',th);await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(2400);await closeall(pg)
            await pg.click('.rkbtn');await pg.wait_for_timeout(500)
            print(th,'menu modes:',await pg.locator('#modal .rk-m').count(),'| ladder items:',await pg.locator('#modal .rk-lad li').count(),'| apex fx:',await pg.locator('#modal .rk-lad li.apex .rk-fx').count())
            await pg.screenshot(path=f'r_{th}_menu_auto.png')
            await pg.click('#modal .rk-m:has([value=goal])');await pg.fill('#modal input[name=target]','2000');await pg.wait_for_timeout(300)
            print(th,'preview:',(await pg.inner_text('#modal .rk-prev')).replace('\n',' | ')[:200])
            await pg.click('#modal .rk-m:has([value=saved])');await pg.fill('#modal input[name=top_saved]','3000');await pg.wait_for_timeout(300)
            print(th,'saved preview:',(await pg.inner_text('#modal .rk-prev')).replace('\n',' | ')[:160])
            await pg.click('#modal .rk-m:has([value=goal])');await pg.click('#modal .rk-chk');await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'r_{th}_menu_goal.png')
            await pg.click('#modal form[data-form=rankcfg] button.p');await pg.wait_for_timeout(1600);await closeall(pg)
            card={'aniki':'.hud','prio':'.blood','donna':'.seed'}[th]
            print(th,'card:',(await pg.inner_text(card+' .rkrow, '+card+' .rkline')).replace('\n',' | ')[:220])
            await pg.locator(card).screenshot(path=f'r_{th}_card.png')
            # back to the game's own rules for the next theme
            await pg.click('.rkbtn');await pg.wait_for_timeout(300);await pg.click('#modal .rk-m:has([value=auto])');await pg.click('#modal form[data-form=rankcfg] button.p');await pg.wait_for_timeout(1200);await closeall(pg)
        # phone
        m=await ctx.new_page();m.on('pageerror',lambda e:errs.append(str(e)));await m.set_viewport_size({'width':390,'height':844});await m.goto(U+'#dashboard');await m.wait_for_timeout(2400);await closeall(m)
        await m.click('.rkbtn');await m.wait_for_timeout(400);await m.click('#modal .rk-m:has([value=goal])');await m.wait_for_timeout(300)
        print('phone width:',await m.evaluate('document.documentElement.scrollWidth'),'modal overflow:',await m.evaluate("(()=>{const b=document.querySelector('#modal .mbox');return b.scrollWidth-b.clientWidth})()"))
        await m.screenshot(path='r_m_menu.png',full_page=False)
        await m.evaluate("document.querySelector('#modal .rk-lad').scrollIntoView()");await m.wait_for_timeout(300);await m.screenshot(path='r_m_ladder.png')
        print('errors',errs);await b.close()
asyncio.run(main())
