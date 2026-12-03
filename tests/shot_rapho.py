# Screenshots of the Rapho theme in Blade and Sun form (not a pass/fail test). Output: tests/out/rp-*.png
import os,sys,pathlib;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio
from playwright.async_api import async_playwright
U='file://'+ROOT+'/index.html'
W=int(os.environ.get('W','1300'));H=int(os.environ.get('H','900'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':H})
        mock=open(HERE+'/sbmock.js').read()
        await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
        await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await ctx.add_init_script("""try{const u='11111111-1111-4111-8111-111111111111';
          localStorage.setItem('mhap-vtier-'+u,'99');localStorage.setItem('mhap-rapho-day','2999-01-01');
          localStorage.setItem('mhap-rapho-open','off');
          localStorage.setItem('mhap-rapho-sun-'+u,'1');}catch(e){}""")
        pg=await ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(U);await pg.wait_for_timeout(700)
        await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123')
        await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(900)
        await pg.evaluate("location.hash='accounts'");await pg.wait_for_timeout(300)
        await pg.click('[data-a=addacc]');await pg.fill('input[name=name]','Chequing');await pg.fill('input[name=bal]','3000')
        await pg.click('form[data-form=acc] button.p');await pg.wait_for_timeout(500)
        await pg.select_option('#themesel','rapho');await pg.wait_for_timeout(900)
        await pg.evaluate("document.querySelectorAll('#rpleap,#rpopen').forEach(e=>e.remove())")
        await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(700)
        await pg.screenshot(path='rp-blade.png')
        await pg.evaluate("location.hash='transactions'");await pg.wait_for_timeout(400)
        await pg.fill('#vit','Got paid 2400 salary');await pg.click('#vigo');await pg.wait_for_timeout(600)
        await pg.click('[data-a=viok]');await pg.wait_for_timeout(1500)
        await pg.evaluate("document.querySelectorAll('#rpleap,#rpopen').forEach(e=>e.remove())")
        await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(900)
        await pg.evaluate("document.querySelectorAll('#rpleap,#rpopen').forEach(e=>e.remove())")
        await pg.screenshot(path='rp-sun.png')
        await pg.evaluate("location.hash='budget'");await pg.wait_for_timeout(700)
        await pg.screenshot(path='rp-sun-budget.png')
        await pg.evaluate("location.hash='setup'");await pg.wait_for_timeout(700)
        await pg.screenshot(path='rp-sun-setup.png')
        await pg.click('[data-a=ropentest]')
        for t,n in ((900,'a'),(1500,'b'),(1250,'c'),(1100,'d')):
            await pg.wait_for_timeout(t);await pg.screenshot(path=f'rp-open-{n}.png')
        print('errors',errs)
        await b.close()
asyncio.run(main())
