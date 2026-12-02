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
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(U);await pg.wait_for_timeout(600)
        await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(800)
        await pg.evaluate("location.hash='accounts'");await pg.wait_for_timeout(300);await pg.click('[data-a=addacc]');await pg.fill('input[name=name]','Chequing');await pg.fill('input[name=bal]','2000');await pg.click('form[data-form=acc] button.p');await pg.wait_for_timeout(400)
        await pg.fill('#vit','Got paid 2450 and paid the wifi 80');await pg.click('#vigo');await pg.wait_for_timeout(500);await pg.click('[data-a=viok]');await pg.wait_for_timeout(600)
        # Aniki
        await pg.select_option('#themesel','aniki');await pg.wait_for_timeout(2600)
        await pg.screenshot(path='n_aniki.png')
        print('aniki cursor:',(await pg.evaluate("getComputedStyle(document.body).cursor"))[:60])
        await pg.evaluate("location.hash='budget'");await pg.wait_for_timeout(900);await pg.screenshot(path='n_aniki_budget.png')
        # Prio: first visit shows the Dark Gift ceremony
        await pg.select_option('#themesel','prio');await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(2400)
        print('prio ceremony:',(await pg.inner_text('#modal'))[:160].replace('\n',' | '));await pg.screenshot(path='n_prio_cer.png')
        await pg.locator('#modal [data-a=close], #modal [data-a=amen]').first.click();await pg.wait_for_timeout(500)
        await pg.screenshot(path='n_prio_dash.png',full_page=True)
        print('prio avatar:',await pg.get_attribute('.ava-btn','aria-label'))
        # fund two goals -> 500+ years -> reveal
        for nm in ['Ring','Trip']:
            await pg.evaluate("location.hash='goals'");await pg.wait_for_timeout(400)
            await pg.click('[data-a=addgoal]');await pg.fill('form[data-form=goal] input[name=name]',nm);await pg.fill('form[data-form=goal] input[name=target]','100');await pg.fill('form[data-form=goal] input[name=saved]','100');await pg.click('form[data-form=goal] button.p');await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(700)
            if not await pg.is_hidden('#modal'):
                print('ceremony after',nm,':',(await pg.inner_text('#modal'))[:300].replace('\n',' | '));await pg.screenshot(path=f'n_prio_cer_{nm}.png');await pg.locator('#modal [data-a=close], #modal [data-a=amen]').first.click();await pg.wait_for_timeout(300)
        await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(1600)
        print('avatar now:',await pg.get_attribute('.ava-btn','aria-label'),'| cursor:',(await pg.evaluate("getComputedStyle(document.body).cursor"))[:50])
        # Donna
        await pg.select_option('#themesel','donna');await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(2000)
        print('donna intro:',(await pg.inner_text('#modal'))[:200].replace('\n',' | '));await pg.screenshot(path='n_donna_intro.png')
        await pg.locator('#modal [data-a=close], #modal [data-a=amen]').first.click();await pg.wait_for_timeout(400)
        print('greeting:',await pg.inner_text('.verse .greet'))
        await pg.screenshot(path='n_donna_dash.png',full_page=True)
        await pg.click('.fruitb >> nth=6');await pg.wait_for_timeout(300);print('faith fruit:',(await pg.inner_text('#modal'))[:200].replace('\n',' | '));await pg.locator('#modal [data-a=close], #modal [data-a=amen]').first.click()
        await pg.click('[data-a=versebook]');await pg.wait_for_timeout(300);print('verse book:',(await pg.inner_text('#modal'))[-120:].replace('\n',' | '));await pg.screenshot(path='n_donna_book.png');await pg.locator('#modal [data-a=close], #modal [data-a=amen]').first.click()
        print('donna cursor:',(await pg.evaluate("getComputedStyle(document.body).cursor"))[:50])
        m=await ctx.new_page();m.on('pageerror',lambda e:errs.append(str(e)));await m.set_viewport_size({'width':390,'height':844})
        for th in ['aniki','prio','donna']:
            await m.goto(U+'#dashboard');await m.evaluate(f"localStorage.setItem('mhap-mode','{th}')");await m.reload();await m.wait_for_timeout(1800)
            if not await m.is_hidden('#modal'):await m.locator('#modal [data-a=close], #modal [data-a=amen]').first.click();await m.wait_for_timeout(300)
            print(th,'mobile width',await m.evaluate('document.documentElement.scrollWidth'));await m.screenshot(path=f'n_m_{th}.png',full_page=True)
        await m.evaluate("localStorage.setItem('mhap-lang','fr')");await m.reload();await m.wait_for_timeout(1800)
        print('FR seed:',(await m.inner_text('.seed'))[:160].replace('\n',' | '))
        print('errors',errs);await b.close()
asyncio.run(main())
