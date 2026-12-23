# Business tab: owner-only page fed by the Studio app's totals-only summary file (docs/business-tab.md)
import os,pathlib,json,hashlib,copy,datetime as dt;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio
from playwright.async_api import async_playwright
OWNER='munuange@gmail.com';UID='11111111-1111-4111-8111-111111111111'
bad=[]
def chk(name,ok):
    print(('ok   ' if ok else 'FAIL ')+name)
    if not ok:bad.append(name)
T=dt.date.today()
def ym(n):
    t=T.year*12+T.month-1+n;return f"{t//12}-{t%12+1:02d}"
def seal(o):  # the same canonical JSON as the app: keys sorted, no spaces, non-ASCII kept
    o=copy.deepcopy(o);o.pop('sha256',None)
    o['sha256']=hashlib.sha256(json.dumps(o,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()).hexdigest();return o
def sample(asof=T,made=None):
    return seal({'format':'mhap-business','version':1,'source':'Bridge City Studio','currency':'CAD','asOf':asof.isoformat(),'made':(made or dt.datetime.now(dt.timezone.utc)).strftime('%Y-%m-%dT%H:%M:%SZ'),
      'now':{'bank':4321.5,'owed':2600,'overdue':650,'pstOwing':120.25,'gstOwing':210.75,'mrr':300,'personalGap':85.5},
      'ytd':{'year':T.year,'income':18250,'costs':6125.5,'profit':12124.5},
      'months':[{'ym':ym(-i),'income':1500+i,'costs':400+i,'profit':1100,'cashIn':1200,'cashOut':450} for i in range(14)],
      'forecast':[{'ym':ym(i+1),'in':1800,'out':700,'end':4321+i*1100} for i in range(12)],
      'transfers':[{'d':T.replace(day=1).isoformat(),'kind':'to-personal','amount':1500},{'d':T.replace(day=1).isoformat(),'kind':'to-business','amount':200},{'d':f"{T.year-1}-06-01",'kind':'to-personal','amount':999}],
      'findings':[{'level':'warn','text':'One invoice is 30 days late. Call Jane at jane@shop.ca or 306-555-0199.'},{'level':'good','text':'Costs are under budget this month.'}],
      'clients':[{'name':'Secret Client','email':'x@y.com'}]})
def write(name,o):
    p=HERE+'/out/'+name;open(p,'w',encoding='utf-8').write(o if isinstance(o,str) else json.dumps(o,ensure_ascii=False));return p
async def page(p,email):
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':1300,'height':1000})
    mock=open(HERE+'/sbmock.js').read()
    await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
    await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    await ctx.add_init_script(f"localStorage.setItem('SBMOCK_EMAIL','{email}');localStorage.setItem('mhap-rapho-open','off')")
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file://'+ROOT+'/index.html');await pg.wait_for_timeout(700)
    await pg.fill('input[name=email]',email);await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(1000)
    return b,pg,errs
async def imp(pg,path,wait=700):
    await pg.set_input_files('#bizfile',path);await pg.wait_for_timeout(wait)
mockdb=lambda pg:pg.evaluate("JSON.parse(localStorage.getItem('SBMOCK')||'{}')")
async def bizrow(pg):
    db=await mockdb(pg);r=[x for x in db.get('user_data',[]) if x['doc']=='biz'];return r[0]['body'] if r else None
async def main():
    async with async_playwright() as p:
        # someone else's login: no menu item, page locked
        b,pg,errs=await page(p,'marcus@example.com')
        chk('other login has no Business menu item',await pg.evaluate("!document.querySelector('#nav a[href=\"#business\"]')"))
        await pg.evaluate("location.hash='business'");await pg.wait_for_timeout(400)
        t=await pg.inner_text('#view');chk('other login sees "Not available"','Not available' in t and not await pg.query_selector('#bizfile'))
        chk('no page errors (other login)',not errs);await b.close()

        b,pg,errs=await page(p,OWNER)
        chk('owner has the Business menu item',await pg.evaluate("!!document.querySelector('#nav a[href=\"#business\"]')"))
        await pg.evaluate("location.hash='business'");await pg.wait_for_timeout(400)
        chk('empty state explains Export for MHAP','Export for MHAP' in await pg.inner_text('#view'))
        chk('default is the private account row',await pg.evaluate("document.querySelector('[data-a=bizwhere][data-w=account]').getAttribute('aria-pressed')")=='true')
        # independent check: the Python hash equals the page's hash
        s=sample();chk('page hash matches an independent SHA-256',await pg.evaluate("o=>MHAPBIZ.hash(o)",s)==s['sha256'])
        # refused files
        tam=copy.deepcopy(s);tam['now']['bank']=999999
        for name,body,word in [('tampered',tam,'changed or damaged'),('notjson','hello','isn’t JSON'),('wrongformat',seal({'format':'other','version':1}),'isn’t a Studio summary'),('usd',seal({**{k:v for k,v in s.items() if k!='sha256'},'currency':'USD'}),'Canadian dollars'),('newer',seal({**{k:v for k,v in s.items() if k!='sha256'},'version':2}),'newer Studio app')]:
            await imp(pg,write(name+'.json',body),500);toast=await pg.evaluate("(document.querySelector('#toast')||document.body).innerText")
            chk(f'refuses {name} file',word in toast and await bizrow(pg) is None)
        # a good file
        await imp(pg,write('good.json',s))
        v=await pg.inner_text('#view');body=await bizrow(pg)
        chk('good file saved to the account row',body is not None and body['now']['bank']==4321.5)
        chk('bank, clients owe, taxes, profit shown','$4,322' in v and '$2,600' in v and '$331' in v and '$12,125' in v)
        chk('12 months shown, newest first',await pg.evaluate("document.querySelectorAll('#bizmonths tbody tr').length")==12)
        chk('12-month forecast shown',await pg.evaluate("document.querySelectorAll('#bizfc tbody tr').length")==12)
        chk('draws counted for this year only','$1,500' in await pg.inner_text('#bizyou') and '$999' not in await pg.inner_text('#bizyou'))
        cfo=await pg.inner_text('#bizcfo')
        chk('contact details scrubbed from CFO lines','jane@shop.ca' not in cfo and '555-0199' not in cfo and '[removed]' in cfo and 'Costs are under budget' in cfo)
        chk('unknown fields (client list) dropped','clients' not in body and 'Secret Client' not in json.dumps(body))
        st=await pg.evaluate(f"localStorage.getItem('mhap-cache-{UID}')")
        chk('business numbers are not in the personal data (S)','4321.5' not in st and 'mhap-business' not in st)
        core=[x for x in (await mockdb(pg))['user_data'] if x['doc']=='core']
        chk('core document does not contain the business numbers',not core or 'mhap-business' not in json.dumps(core[0]['body']))
        await pg.evaluate("location.hash='assistant'");await pg.wait_for_timeout(400)
        await pg.evaluate("r=>{window.__chatReplies=[r]}",json.dumps({'reply':'ok','summary':'','ops':[],'unclear':[]}))
        await pg.fill('#chatq','How is the studio doing?');await pg.click('#chatgo');await pg.wait_for_timeout(900)
        ctxj=await pg.evaluate("window.__chatPrompt||''")
        chk('Ask AI context does not contain the business numbers',len(ctxj)>100 and '4321' not in ctxj and 'mhap-business' not in ctxj)
        # a personal save does not delete the biz row
        await pg.evaluate("location.hash='setup'");await pg.wait_for_timeout(300)
        await pg.fill('[data-greet2]','Hi');await pg.dispatch_event('[data-greet2]','change');await pg.wait_for_timeout(1800)
        core=[x for x in (await mockdb(pg))['user_data'] if x['doc']=='core']
        chk('the personal save happened, without the business numbers',core and core[0]['body']['s'].get('greet')=='Hi' and 'mhap-business' not in json.dumps(core[0]['body']) and '4321.5' not in json.dumps(core[0]['body']))
        chk('a personal save keeps the business row',await bizrow(pg) is not None)
        # reload: comes back from the account row
        await pg.reload();await pg.wait_for_timeout(2000);await pg.evaluate("location.hash='business'");await pg.wait_for_timeout(700)
        chk('after reload the numbers come back from the account','$4,322' in await pg.inner_text('#view'))
        # older file asks first
        old=sample(made=dt.datetime(2020,1,1,tzinfo=dt.timezone.utc));old['now']['bank']=1;old=seal(old)
        await imp(pg,write('old.json',old),500)
        chk('an older file asks before replacing','older' in await pg.inner_text('#modal'))
        await pg.click('#modal [data-a=close]');await pg.wait_for_timeout(300)
        chk('cancel keeps the newer numbers',(await bizrow(pg))['now']['bank']==4321.5)
        # switch to this device only: moves it and deletes the account copy
        await pg.click('[data-a=bizwhere][data-w=device]');await pg.wait_for_timeout(600)
        dev=await pg.evaluate(f"localStorage.getItem('mhap-biz-{UID}')")
        chk('switching to device moves the numbers here',dev and json.loads(dev)['now']['bank']==4321.5 and await bizrow(pg) is None)
        chk('still shown from the device','$4,322' in await pg.inner_text('#view'))
        await pg.click('[data-a=bizwhere][data-w=account]');await pg.wait_for_timeout(600)
        chk('switching back moves it to the account row',await bizrow(pg) is not None and not await pg.evaluate(f"localStorage.getItem('mhap-biz-{UID}')"))
        # stale warning
        await imp(pg,write('stale.json',sample(asof=T-dt.timedelta(days=60))))
        chk('stale warning after 35 days','days old' in await pg.inner_text('#view'))
        # remove
        await pg.click('[data-a=bizdel]');await pg.wait_for_timeout(300);await pg.click('#modal [data-a=cfm]');await pg.wait_for_timeout(700)
        chk('remove clears the account row and the device',await bizrow(pg) is None and not await pg.evaluate(f"localStorage.getItem('mhap-biz-{UID}')") and 'No Studio numbers yet' in await pg.inner_text('#view'))
        # phone More sheet
        await pg.set_viewport_size({'width':390,'height':844});await pg.evaluate("localStorage.setItem('mhap-layout','phone')");await pg.reload();await pg.wait_for_timeout(1300)
        has_more=await pg.query_selector('[data-a=more]')
        if has_more:
            await pg.click('[data-a=more]');await pg.wait_for_timeout(400)
            chk('phone More sheet lists Business for the owner',await pg.evaluate("!!document.querySelector('#modal [data-k=business]')"))
        else:chk('phone More sheet button exists',False)
        await pg.screenshot(path='business-phone.png')
        chk('no page errors (owner)',not errs);print('errors',errs);await b.close()
    print('FAILED',bad) if bad else print('all passed')
asyncio.run(main())
