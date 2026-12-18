# Payday preview: pay sources + recurring bills + chequing balance -> what to expect at the next payday, 1 week, 2 weeks, 1 month
import os,pathlib,json,datetime as dt,calendar;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio
from playwright.async_api import async_playwright
KEY="mhap-cache-11111111-1111-4111-8111-111111111111"
bad=[]
def chk(name,ok):
    print(('ok   ' if ok else 'FAIL ')+name)
    if not ok:bad.append(name)
T=dt.date.today();D=lambda n:T+dt.timedelta(days=n)
def month_end(n):  # same day next month, clamped (the app's "1 month")
    y,m=T.year+(T.month)//12,(T.month%12)+1;return dt.date(y,m,min(T.day,calendar.monthrange(y,m)[1]))
def sched(first,step,end):
    out=[];d=first
    while d<=end:
        out.append(d);d+=dt.timedelta(days=step)
    return out
RENT_DAY=D(20).day
def rent_hits(end):
    n=0;y,m=T.year,T.month
    for _ in range(3):
        d=dt.date(y,m,min(RENT_DAY,calendar.monthrange(y,m)[1]))
        if T<d<=end:n+=1
        y,m=(y+1,1) if m==12 else (y,m+1)
    return n
def expect(end,job_take=1320.0,gig_take=100.0):
    pay=len([d for d in sched(D(5),14,end)])*job_take+len(sched(D(2),7,end))*gig_take
    bills=-600.0*rent_hits(end);return pay,bills,1000+pay+bills
money=lambda x:('-' if x<0 else '')+f"${abs(x):,.2f}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1300,'height':1000})
        mock=open(HERE+'/sbmock.js').read()
        await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
        await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file://'+ROOT+'/index.html');await pg.wait_for_timeout(700)
        await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(1000)
        state=lambda:pg.evaluate(f"JSON.parse(localStorage.getItem('{KEY}')||'{{}}')")
        async def voice(reply,text):
            await pg.evaluate(f"window.__viReply={json.dumps(reply)}");await pg.fill('#vit',text);await pg.click('#vigo');await pg.wait_for_timeout(800)
        await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(300)
        chk('dashboard has no pay card before any pay source','Next payday' not in await pg.inner_text('#view'))
        await voice({'summary':'x','ops':[{'op':'add_account','name':'Chequing','type':'checking','balance':1000},{'op':'add_recurring','name':'Rent','direction':'out','amount':600,'frequency':'monthly','day':RENT_DAY,'category':'Rent or mortgage'}],'unclear':[]},'set up')
        await pg.click('[data-a=viok]');await pg.wait_for_timeout(600)
        # the voice bar understands pay now (this was the "Nothing to change" case)
        await voice({'summary':'Your pay','ops':[{'op':'set_pay','name':'Job','hourly_rate':22,'hours_per_week':30,'pay_frequency':'biweekly','next_payday':D(5).isoformat()}],'unclear':[]},'I make $22 an hour, 30 hours a week, paid every 2 weeks, next payday in 5 days')
        m=await pg.inner_text('#modal');chk('voice bar offers a pay source (not "Nothing to change")','Pay source' in m and 'Nothing to change' not in m)
        await pg.click('[data-a=viok]');await pg.wait_for_timeout(600)
        s=await state();job=((s.get('me') or {}).get('pay') or [{}])[0]
        chk('voice pay saved with schedule',job.get('rate')==22 and job.get('hours')==30 and job.get('freq')=='biweekly' and job.get('next')==D(5).isoformat() and job.get('kind')=='hourly')
        # add a side gig through the form on the Cash flow page
        await pg.evaluate("location.hash='cashflow'");await pg.wait_for_timeout(500)
        chk('preview card is on Cash flow','Payday preview' in await pg.inner_text('#ppcard'))
        await pg.click('#pscard [data-a=paysrc]');await pg.wait_for_timeout(300)
        f='form[data-form=paysrc] '
        await pg.fill(f+'[name=name]','Side gig');await pg.select_option(f+'[name=kind]','fixed');await pg.fill(f+'[name=amount]','100');await pg.select_option(f+'[name=freq]','weekly');await pg.fill(f+'[name=next]',D(2).isoformat())
        await pg.click(f+'button.p');await pg.wait_for_timeout(500)
        s=await state();gig=[x for x in s['me']['pay'] if x['name']=='Side gig']
        chk('side gig saved as fixed weekly',len(gig)==1 and gig[0]['kind']=='fixed' and gig[0]['amount']==100 and gig[0]['freq']=='weekly')
        # numbers: compare table vs an independent calculation
        tbl=await pg.inner_text('#ppcard')
        for h,end in [('Next payday',D(2)),('1 week',D(7)),('2 weeks',D(14)),('1 month',month_end(1))]:
            pay,bills,after=expect(end);row=[r for r in tbl.split('\n') if r.startswith(h+'\t')]
            chk(f'compare row {h}: pay in {money(pay)}, bills {money(bills)}, chequing {money(after)}',bool(row) and money(after) in row[0] and ('+'+money(pay)) in row[0])
        det=await pg.inner_text('#ppcard .ppres');pay,bills,after=expect(D(2))
        chk('next payday is the side gig, 2 days away; expected '+money(after),money(after) in det and '+$100.00' in await pg.inner_text('#ppcard .pptiles'))
        await pg.click('[data-a=ppset][data-h="2w"]');await pg.wait_for_timeout(300)
        pay,bills,after=expect(D(14));det=await pg.inner_text('#ppcard .ppres')
        chk('2 weeks button: expected '+money(after),money(after) in det and money(pay) in (await pg.inner_text('#ppcard .pptiles')).replace('+',''))
        ev=await pg.inner_text('#ppcard table:first-of-type')
        chk('event list shows both sources with running balance','Job' in ev and 'Side gig' in ev)
        await pg.click('[data-a=ppset][data-h="1m"]');await pg.wait_for_timeout(300)
        pay,bills,after=expect(month_end(1));chk('1 month button includes the rent: expected '+money(after),money(after) in await pg.inner_text('#ppcard .ppres') and 'Rent' in await pg.inner_text('#ppcard table:first-of-type'))
        await pg.fill('#ppdate',D(9).isoformat());await pg.wait_for_timeout(400)
        pay,bills,after=expect(D(9));chk('custom date: expected '+money(after),money(after) in await pg.inner_text('#ppcard .ppres'))
        # take-home and tax %
        await pg.click('[data-a=paysrcedit]');await pg.wait_for_timeout(300);await pg.fill(f+'[name=net]','1000');await pg.click(f+'button.p');await pg.wait_for_timeout(500)
        await pg.click('[data-a=ppset][data-h="2w"]');await pg.wait_for_timeout(300)
        pay,bills,after=expect(D(14),job_take=1000.0);chk('take-home amount replaces gross: expected '+money(after),money(after) in await pg.inner_text('#ppcard .ppres'))
        eds=pg.locator('[data-a=paysrcedit]');await eds.nth(1).click();await pg.wait_for_timeout(300);await pg.fill(f+'[name=tax]','20');await pg.click(f+'button.p');await pg.wait_for_timeout(500)
        pay,bills,after=expect(D(14),job_take=1000.0,gig_take=80.0);chk('tax % applies to the side gig: expected '+money(after),money(after) in await pg.inner_text('#ppcard .ppres'))
        chk('pay sources table says which are before tax / after tax','take-home' in await pg.inner_text('#pscard') and 'after tax' in await pg.inner_text('#pscard'))
        # dashboard card
        await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(400)
        chk('dashboard shows the next payday card','Next payday' in await pg.inner_text('#ppmini'))
        # pay already logged today is not counted twice
        await pg.evaluate("location.hash='cashflow'");await pg.wait_for_timeout(300)
        await eds.nth(1).click();await pg.wait_for_timeout(300);await pg.fill(f+'[name=next]',T.isoformat());await pg.click(f+'button.p');await pg.wait_for_timeout(500)
        await pg.click('[data-a=ppset][data-h=next]');await pg.wait_for_timeout(300)
        chk('payday today counts when not yet logged','+$80.00' in await pg.inner_text('#ppcard .pptiles'))
        await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(300)
        await voice({'summary':'Got paid','ops':[{'op':'add_transaction','date':T.isoformat(),'direction':'in','amount':80,'merchant':'Side gig','category':'Side income','sure':True}],'unclear':[]},'got my side gig money');await pg.click('[data-a=viok]');await pg.wait_for_timeout(600)
        await pg.evaluate("location.hash='cashflow'");await pg.wait_for_timeout(400)
        chk('payday already logged is not counted again','+$0.00' in await pg.inner_text('#ppcard .pptiles'))
        # missing next date is called out, not guessed
        await pg.click('[data-a=paysrcedit]');await pg.wait_for_timeout(300);await pg.fill(f+'[name=next]','');await pg.click(f+'button.p');await pg.wait_for_timeout(500)
        chk('a source with no next payday is flagged, not guessed','not counted' in await pg.inner_text('#ppcard'))
        # delete
        await pg.locator('[data-a=paysrcdel]').nth(1).click();await pg.wait_for_timeout(300);await pg.click('[data-a=cfm]');await pg.wait_for_timeout(500)
        chk('delete a pay source',len((await state())['me']['pay'])==1)
        # the case from real use: "I'm currently making $22 an hour" and nothing else must still be saveable
        await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(300)
        await voice({'summary':'Updated your pay to $22 an hour.','ops':[{'op':'set_pay','name':'Job 1','hourly_rate':22}],'unclear':[]},"I'm currently making $22 an hour")
        chk('rate-only pay can be confirmed',not await pg.evaluate("document.querySelector('[data-a=viok]').disabled") and 'Pay source' in await pg.inner_text('#modal'))
        await pg.click('[data-a=viok]');await pg.wait_for_timeout(600)
        j=[x for x in (await state())['me']['pay'] if x['name']=='Job 1'];chk('rate-only pay saved, nothing guessed',len(j)==1 and j[0]['rate']==22 and not j[0]['freq'] and not j[0]['next'] and not j[0]['hours'])
        await pg.evaluate("location.hash='cashflow'");await pg.wait_for_timeout(400)
        card=await pg.inner_text('#ppcard');chk('preview says what is missing','Job 1' in card and 'hours per week' in card)
        chk('pay sources list says what to add','hours per week' in await pg.inner_text('#pscard'))
        # photo of a work schedule through the Receipt / schedule button
        import base64
        open('/tmp/sched.png','wb').write(base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='))
        await pg.evaluate("location.hash='dashboard'");await pg.wait_for_timeout(300)
        chk('button is labelled for receipts and schedules','schedule' in (await pg.get_attribute('[data-a=receipt]','aria-label')).lower())
        async def photo(reply):
            await pg.evaluate(f"window.__viReply={json.dumps(reply)}")
            async with pg.expect_file_chooser() as fc:
                await pg.click('[data-a=receipt]')
            await (await fc.value).set_files('/tmp/sched.png');await pg.wait_for_timeout(1200)
        await photo({'summary':'Schedule: about 24 hours a week.','ops':[{'op':'set_pay','name':'Job 1','hours_per_week':24},{'op':'remember','note':'Schedule: Mon 9-5, Tue 9-5, Thu 12-8 (about 24 h a week)'}],'unclear':[]})
        pr=await pg.evaluate('window.__viPrompt');chk('prompt tells the model about schedules and knows the pay source names','WORK SCHEDULE' in pr and '"paySources":[' in pr and '"Job 1"' in pr and await pg.evaluate('window.__img'))
        chk('schedule shown for review as pay hours plus a note','Pay source' in await pg.inner_text('#modal') and 'Remember this' in await pg.inner_text('#modal') and not await pg.evaluate("document.querySelector('[data-a=viok]').disabled"))
        await pg.click('[data-a=viok]');await pg.wait_for_timeout(600)
        s=await state();j=[x for x in s['me']['pay'] if x['name']=='Job 1'][0]
        chk('hours filled in from the schedule, rate kept, nothing guessed',j['hours']==24 and j['rate']==22 and not j['freq'])
        await photo({'summary':'New schedule','ops':[{'op':'remember','note':'Schedule: Mon-Fri 10-2 (about 20 h a week)'}],'unclear':[]});await pg.click('[data-a=viok]');await pg.wait_for_timeout(600)
        sf=[f for f in (await state())['me']['facts'] if f['t'].lower().startswith('schedule')]
        chk('a newer schedule replaces the old schedule note',len(sf)==1 and '10-2' in sf[0]['t'])
        await pg.screenshot(path='payday17.png',full_page=False)
        print('errors',errs)
        if errs:bad.append('page errors')
        await b.close()
    print('\nALL PASSED' if not bad else '\nFAILED: '+', '.join(bad))
asyncio.run(main())
