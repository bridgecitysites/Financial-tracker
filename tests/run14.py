# Compact Setup/Family settings, and family name editing only for the admin login (munuange@gmail.com)
import os,pathlib;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio
from playwright.async_api import async_playwright
async def run(p,email):
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':1300,'height':900})
    mock=open(HERE+'/sbmock.js').read()
    await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
    await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    await ctx.add_init_script(f"localStorage.setItem('SBMOCK_EMAIL','{email}')")
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file://'+ROOT+'/index.html');await pg.wait_for_timeout(700)
    await pg.fill('input[name=email]',email);await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(1000)
    await pg.evaluate("location.hash='family'");await pg.wait_for_timeout(400)
    await pg.fill('form[data-form=famnew] input[name=nick]','Marcus');await pg.click('form[data-form=famnew] button');await pg.wait_for_timeout(900)
    await pg.evaluate("location.hash='famsettings'");await pg.wait_for_timeout(600)
    n=await pg.evaluate("document.querySelectorAll('#fampeople [data-fname]').length")
    print(email,'name boxes:',n)
    if n:
        await pg.fill('#fampeople [data-fname]:nth-of-type(1)','x') if False else None
        boxes=await pg.query_selector_all('#fampeople [data-fname]')
        await boxes[1].fill('Auntie Ana');await boxes[1].dispatch_event('change');await pg.wait_for_timeout(700)
        print('  stored:',await pg.evaluate("JSON.stringify((JSON.parse(localStorage.getItem('SBMOCK')).families[0].settings||{}).names||{})"))
        await pg.evaluate("location.hash='family'");await pg.wait_for_timeout(500)
        print('  shown elsewhere:','Auntie Ana' in await pg.inner_text('#view'))
    await pg.evaluate("location.hash='setup'");await pg.wait_for_timeout(600)
    print('  setup height:',await pg.evaluate('document.documentElement.scrollHeight'),'appear full width:',await pg.evaluate("document.querySelector('#appear').parentElement.id==='view'||!document.querySelector('#appear').parentElement.classList.contains('grid')"))
    print('  errors',errs);await b.close()
async def main():
    async with async_playwright() as p:
        await run(p,'munuange@gmail.com');await run(p,'marcus@example.com')
asyncio.run(main())
