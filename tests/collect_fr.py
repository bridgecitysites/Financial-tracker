import os,pathlib;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio,json
from playwright.async_api import async_playwright
JS="""()=>{const out=new Set();const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest('script,style,svg'))continue;const t=n.nodeValue.replace(/\\s+/g,' ').trim();if(t&&/[A-Za-z]/.test(t))out.add(t)}
document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(e=>['placeholder','aria-label','title'].forEach(a=>{const v=e.getAttribute(a);if(v&&/[A-Za-z]/.test(v))out.add('@'+v)}));
document.querySelectorAll('svg text').forEach(e=>{const t=e.textContent.trim();if(/[A-Za-z]/.test(t))out.add(t)});return[...out]}"""
views=['dashboard','accounts','transactions','budget','family','familyview','cashflow','recurring','goals','debt','invest','plan','assistant','setup']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1300,'height':900});mock=open(HERE+'/sbmock.js').read()
        await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
        await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await ctx.add_init_script("localStorage.setItem('mhap-lang','fr')");pg=await ctx.new_page();S=set();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file://'+ROOT+'/index.html');await pg.wait_for_timeout(700)
        for m in ['in','up','reset']:
            await pg.evaluate(f"UI&&0") if False else None
        S.update(await pg.evaluate(JS))
        for v in ['up','reset']:
            await pg.click(f'[data-a=authmode][data-v={v}]');await pg.wait_for_timeout(150);S.update(await pg.evaluate(JS));await pg.click('[data-a=authmode][data-v=in]')
        await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(900)
        # family gate before creating
        await pg.evaluate("location.hash='family'");await pg.wait_for_timeout(300);S.update(await pg.evaluate(JS))
        await pg.fill('form[data-form=famnew] input[name=nick]','Marcus');await pg.click('form[data-form=famnew] button');await pg.wait_for_timeout(800)
        # add data: accounts of several types, goal, holding, recurring, credit, watch
        async def modal(a,fills,sel=None):
            await pg.click(f'[data-a={a}]');await pg.wait_for_timeout(200);S.update(await pg.evaluate(JS))
            for k,v in fills.items():await pg.fill(k,v)
            if sel:
                for k,v in sel.items():await pg.select_option(k,v)
            await pg.click('#modal button.btn.p');await pg.wait_for_timeout(400)
        await pg.evaluate("location.hash='accounts'");await pg.wait_for_timeout(200)
        await modal('addacc',{'input[name=name]':'Chequing','input[name=bal]':'3000'})
        await modal('addacc',{'input[name=name]':'Visa','input[name=bal]':'800','input[name=limit]':'5000','input[name=apr]':'20','input[name=min]':'50'},{'select[name=type]':'credit'})
        await modal('addacc',{'input[name=name]':'TFSA','input[name=bal]':'0'},{'select[name=type]':'invest'})
        await pg.evaluate("location.hash='invest'");await pg.wait_for_timeout(200)
        await modal('addhold',{'input[name=tick]':'VFV','input[name=sh]':'10','input[name=price]':'150','input[name=cost]':'120'})
        await pg.evaluate("location.hash='goals'");await pg.wait_for_timeout(200)
        await modal('addgoal',{'input[name=name]':'Car','input[name=target]':'5000'})
        await pg.evaluate("location.hash='recurring'");await pg.wait_for_timeout(200)
        await modal('addrec',{'input[name=name]':'Netflix','input[name=amt]':'20'})
        await pg.evaluate("location.hash='transactions'");await pg.wait_for_timeout(200)
        await modal('addtx',{'input[name=amt]':'45','input[name=merch]':'Costco'})
        await pg.click('[data-a=import]');await pg.wait_for_timeout(200);S.update(await pg.evaluate(JS));await pg.click('#modal [data-a=close]')
        await pg.click('[data-a=etx]');await pg.wait_for_timeout(200);S.update(await pg.evaluate(JS));await pg.click('#modal [data-a=close]')
        await pg.check('[data-selall]');await pg.wait_for_timeout(200);S.update(await pg.evaluate(JS))
        await pg.click('[data-a=ttab][data-v=rules]');await pg.wait_for_timeout(200);S.update(await pg.evaluate(JS));await pg.click('[data-a=ttab][data-v=list]')
        await pg.fill('#vit','x');await pg.click('#vigo');await pg.wait_for_timeout(500);S.update(await pg.evaluate(JS));await pg.click('[data-a=viedit]');await pg.wait_for_timeout(200);S.update(await pg.evaluate(JS));await pg.click('[data-a=vicancel]')
        for v in views:
            await pg.evaluate(f"location.hash='{v}'");await pg.wait_for_timeout(400)
            for d in await pg.query_selector_all('details'):await d.evaluate('e=>e.open=true')
            S.update(await pg.evaluate(JS))
        await pg.evaluate("location.hash='assistant'");await pg.wait_for_timeout(300)
        await pg.click('[data-a=askq]');await pg.wait_for_timeout(800);S.update(await pg.evaluate(JS))
        json.dump(sorted(S),open('strings_fr.json','w'),indent=0,ensure_ascii=False);print('errors',errs)
        print(len(S));await b.close()
asyncio.run(main())
