# Full sweep: every page in every theme, desktop and phone, English and French. Fails on any page error,
# console error or missing local file. Run: CHROME=/usr/bin/google-chrome python3 tests/sweep.py
import os,pathlib;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio
from playwright.async_api import async_playwright
ROUTES=['dashboard','accounts','transactions','budget','family','familyview','cashflow','recurring','goals','debt','invest','plan','assistant','setup']
THEMES=['day','night','aniki','prio','donna','rapho']
U='11111111-1111-4111-8111-111111111111'
async def one(p,w,h,lang):
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':w,'height':h})
    mock=open(HERE+'/sbmock.js').read()
    await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
    await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    await ctx.add_init_script(f"""try{{localStorage.setItem('mhap-rapho-open','off');localStorage.setItem('mhap-rapho-day','2999-01-01');localStorage.setItem('mhap-vtier-{U}','99');
      localStorage.setItem('mhap-bless-{U}',JSON.stringify(['tree0','tree1','tree2','tree3','tree4','tree5','tree6','tree7','tree8','tree9','tree10','love','joy','peace','patience','gentle','good','faith','meek','temper','servant']));
      localStorage.setItem('mhap-lang','{lang}')}}catch(e){{}}""")
    pg=await ctx.new_page();errs=[];miss=set()
    pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    pg.on('console',lambda m:errs.append(m.text[:160]) if m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
    pg.on('requestfailed',lambda r:miss.add(r.url.replace('file://'+ROOT,'')) if r.url.startswith('file://') else None)
    await pg.goto('file://'+ROOT+'/index.html');await pg.wait_for_timeout(700)
    await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(1000)
    # some data so pages have something to draw
    await pg.evaluate("location.hash='family'");await pg.wait_for_timeout(400)
    if await pg.query_selector('form[data-form=famnew]'):
        await pg.fill('form[data-form=famnew] input[name=nick]','Marcus');await pg.click('form[data-form=famnew] button');await pg.wait_for_timeout(800)
    await pg.evaluate("location.hash='accounts'");await pg.wait_for_timeout(300)
    await pg.click('[data-a=addacc]');await pg.fill('input[name=name]','Chequing');await pg.fill('input[name=bal]','3000');await pg.click('form[data-form=acc] button.p');await pg.wait_for_timeout(400)
    await pg.fill('#vit','Got paid 2450 and paid the wifi 80');await pg.click('#vigo');await pg.wait_for_timeout(600)
    await pg.click('[data-a=viok]');await pg.wait_for_timeout(600)
    n=0;over=[]
    for th in THEMES:
        await pg.evaluate(f"localStorage.setItem('mhap-mode','{th}')");await pg.reload();await pg.wait_for_timeout(900)
        for r in ROUTES:
            await pg.evaluate(f"location.hash='{r}'");await pg.wait_for_timeout(260);n+=1
            await pg.evaluate("document.querySelectorAll('#rpopen,#rpleap,.ann').forEach(e=>e.remove());const m=document.querySelector('#modal');if(m&&!m.hidden){const c=m.querySelector('[data-a=amen],[data-a=close]');c&&c.click()}")
            sw=await pg.evaluate('document.documentElement.scrollWidth')
            if sw>w+2:over.append(f'{th}/{r}:{sw}')
            empty=await pg.evaluate("(document.querySelector('#view')||{}).innerText.trim().length")
            if empty<20:errs.append(f'empty page {th}/{r}')
    if w<500:
        await pg.click('#tabbar [data-a=more]');await pg.wait_for_timeout(400)
        if not await pg.query_selector('.mgrid button'):errs.append('More sheet empty')
    print(f'{w}x{h} {lang}: {n} pages, errors {errs[:6]}, missing files {sorted(miss)[:6]}, sideways scroll {over[:6]}')
    await b.close();return not errs and not miss and not over
async def main():
    async with async_playwright() as p:
        ok=[await one(p,1300,900,'en'),await one(p,390,844,'en'),await one(p,1300,900,'fr'),await one(p,390,844,'fr')]
        print('errors []' if all(ok) else 'errors [sweep found problems]')
asyncio.run(main())
