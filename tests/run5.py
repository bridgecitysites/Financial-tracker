import os,pathlib;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio,json
from playwright.async_api import async_playwright
U='file://'+ROOT+'/index.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1300,'height':900},accept_downloads=True)
        mock=open(HERE+'/sbmock.js').read()
        await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
        await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await ctx.add_init_script("try{localStorage.setItem('mhap-rapho-day',new Date().toISOString().slice(0,10));localStorage.setItem('mhap-rapho-open','off')}catch(e){};try{const u='11111111-1111-4111-8111-111111111111';localStorage.setItem('mhap-vtier-'+u,'99');localStorage.setItem('mhap-bless-'+u,JSON.stringify(['tree0','tree1','tree2','tree3','tree4','tree5','tree6','tree7','tree8','tree9','tree10','love','joy','peace','patience','gentle','good','faith','meek','temper','servant']))}catch(e){}")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
        await pg.goto(U);await pg.wait_for_timeout(700)
        await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(800)
        await pg.evaluate("location.hash='accounts'");await pg.wait_for_timeout(300);await pg.click('[data-a=addacc]');await pg.fill('input[name=name]','Chequing');await pg.fill('input[name=bal]','2000');await pg.click('form[data-form=acc] button.p');await pg.wait_for_timeout(400)
        await pg.evaluate("location.hash='family'");await pg.wait_for_timeout(400)
        await pg.fill('form[data-form=famnew] input[name=nick]','Marcus');await pg.click('form[data-form=famnew] button');await pg.wait_for_timeout(800)
        # AI flow with 3 changes
        await pg.fill('#vit','Got paid 2450 and paid the wifi 80');await pg.click('#vigo');await pg.wait_for_timeout(500);await pg.click('[data-a=viok]');await pg.wait_for_timeout(600)
        # offline reader
        await pg.evaluate("window.__aifail=503");await pg.evaluate("location.hash='transactions'");await pg.wait_for_timeout(300)
        await pg.fill('#vit',"Yesterday I spent 62 on gas and 40 at the pharmacy, got paid 1,250.50 on Friday");await pg.click('#vigo');await pg.wait_for_timeout(500)
        print('local reader modal:',(await pg.inner_text('#modal'))[:400].replace('\n',' | '))
        await pg.click('[data-a=viok]');await pg.wait_for_timeout(400)
        print('vi bar after AI off:',await pg.inner_text('#vip'))
        # split
        await pg.evaluate("location.hash='transactions'");await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('[data-a=etx]').click()");await pg.wait_for_timeout(300)
        await pg.click('[data-a=splittx]');await pg.wait_for_timeout(300)
        amts=await pg.query_selector_all('input[name=samt]');tot=await amts[0].input_value();print('split total',tot)
        await amts[0].fill(str(float(tot)-10));await amts[1].fill('10');await pg.wait_for_timeout(200);print('split left:',await pg.inner_text('#spleft'))
        await pg.click('#spok');await pg.wait_for_timeout(500);print('toast:',await pg.inner_text('#toast'))
        # themes
        for th in ['aniki','prio','donna','night','day']:
            await pg.select_option('#themesel',th);await pg.wait_for_timeout(500)
            for r in ['dashboard','family','goals','setup','transactions','cashflow','budget']:
                await pg.evaluate(f"location.hash='{r}'");await pg.wait_for_timeout(350)
                if r in('dashboard','family','setup','goals'):await pg.screenshot(path=f't_{th}_{r}.png',full_page=(r!='dashboard'))
        await pg.select_option('#themesel','aniki');await pg.wait_for_timeout(300)
        await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(300);await pg.click('body');await pg.keyboard.press('w');await pg.wait_for_timeout(300);print('hotkey W ->',await pg.evaluate('location.hash'))
        # kids & challenge (aniki)
        await pg.evaluate("location.hash='family'");await pg.wait_for_timeout(300)
        await pg.fill('form[data-form=kidadd] input[name=name]','Nia');await pg.fill('form[data-form=kidadd] input[name=allow]','5');await pg.click('form[data-form=kidadd] button');await pg.wait_for_timeout(500)
        await pg.fill('form[data-form=choreadd] input[name=name]','Dishes');await pg.fill('form[data-form=choreadd] input[name=pay]','2');await pg.click('form[data-form=choreadd] button');await pg.wait_for_timeout(500)
        await pg.click('[data-a=choredone]');await pg.wait_for_timeout(400);await pg.click('[data-a=kidallow]');await pg.wait_for_timeout(400)
        print('kid card:',(await pg.inner_text('#kids'))[:160].replace('\n',' | '))
        await pg.evaluate("location.hash='goals'");await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('#chal details').open=true");await pg.select_option('form[data-form=chaladd] select[name=type]','w52');await pg.click('form[data-form=chaladd] button');await pg.wait_for_timeout(400)
        await pg.click('[data-a=chalw52]');await pg.wait_for_timeout(300)
        await pg.select_option('form[data-form=chaladd] select[name=type]','nospend') if await pg.query_selector('#chal details[open]') else None
        print('chal:',(await pg.inner_text('#chal'))[:200].replace('\n',' | '))
        # recap, ics, csv
        await pg.evaluate("location.hash='cashflow'");await pg.wait_for_timeout(300);await pg.click('[data-a=recap]');await pg.wait_for_timeout(300);print('recap:',(await pg.inner_text('#modal'))[:200].replace('\n',' | '));await pg.screenshot(path='t_recap.png');await pg.click('[data-a=close]')
        await pg.evaluate("location.hash='setup'");await pg.wait_for_timeout(300)
        async with pg.expect_download() as d: await pg.click('[data-a=csvtx]')
        dl=await d.value;print('csv:',open(await dl.path(),encoding='utf-8-sig').read()[:200].replace('\r\n',' / '))
        await pg.evaluate("location.hash='recurring'");await pg.wait_for_timeout(300)
        # donna big review
        await pg.select_option('#themesel','donna');await pg.wait_for_timeout(300);await pg.evaluate("window.__aifail=0");await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(300)
        await pg.fill('#vit','Got paid 2450 and paid the wifi 80');await pg.click('#vigo');await pg.wait_for_timeout(600);await pg.screenshot(path='t_donna_review.png',full_page=False)
        print('donna review:',(await pg.inner_text('#modal'))[:300].replace('\n',' | '));await pg.click('[data-a=vicancel]')
        m=await ctx.new_page();m.on('pageerror',lambda e:errs.append(str(e)));await m.set_viewport_size({'width':390,'height':844})
        for th in ['donna','aniki','prio']:
            await m.evaluate(f"localStorage.setItem('mhap-mode','{th}')") if th!='donna' else None
            await m.goto(U+'#dashboard');await m.evaluate(f"localStorage.setItem('mhap-mode','{th}')");await m.reload();await m.wait_for_timeout(900)
            print(th,'mobile width',await m.evaluate('document.documentElement.scrollWidth'));await m.screenshot(path=f't_m_{th}.png')
        # french donna
        await m.evaluate("localStorage.setItem('mhap-lang','fr');localStorage.setItem('mhap-mode','donna')");await m.reload();await m.wait_for_timeout(900)
        await m.fill('#vit',"Hier j'ai dépensé 20 $ chez McDonald's et 14,50 à l'épicerie");await m.evaluate("window.__aifail=503");await m.click('#vigo');await m.wait_for_timeout(600)
        print('FR local:',(await m.inner_text('#modal'))[:400].replace('\n',' | '));await m.screenshot(path='t_m_fr_review.png')
        print('errors',errs);await b.close()
asyncio.run(main())
