# Ask AI as a conversation: it remembers what you tell it and offers changes through the review screen
import os,pathlib,json;HERE=str(pathlib.Path(__file__).resolve().parent);ROOT=str(pathlib.Path(HERE).parent);os.makedirs(HERE+"/out",exist_ok=True);os.chdir(HERE+"/out")
import asyncio
from playwright.async_api import async_playwright
KEY="mhap-cache-11111111-1111-4111-8111-111111111111"
bad=[]
def chk(name,ok):
    print(('ok   ' if ok else 'FAIL ')+name)
    if not ok:bad.append(name)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1300,'height':900})
        mock=open(HERE+'/sbmock.js').read()
        await ctx.route('**/supabase.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
        await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file://'+ROOT+'/index.html');await pg.wait_for_timeout(700)
        await pg.fill('input[name=email]','marcus@example.com');await pg.fill('input[name=pw]','password123');await pg.click('form[data-form=signin] button.p');await pg.wait_for_timeout(1000)
        await pg.evaluate("location.hash='assistant'");await pg.wait_for_timeout(400)
        state=lambda:pg.evaluate(f"JSON.parse(localStorage.getItem('{KEY}')||'{{}}')")
        async def say(reply,text):
            await pg.evaluate("r=>{window.__chatReplies=(window.__chatReplies||[]);window.__chatReplies.push(r)}",reply)
            await pg.fill('#chatq',text);await pg.click('#chatgo');await pg.wait_for_timeout(900)
        chk('example chip about pay is offered','I make $22 an hour' in await pg.inner_text('#qchips'))
        chk('card says nothing known yet','Nothing yet' in await pg.inner_text('#mecard'))
        # 1. tell it your pay: it answers, asks, and offers two changes
        await say({'reply':'$20 x 30 hours is about $2,600 a month before tax. Is that before or after tax, and how often are you paid?','summary':'Remember your pay','ops':[{'op':'set_pay','name':'Job','hourly_rate':20,'hours_per_week':30,'pay_frequency':'biweekly'},{'op':'remember','note':'Works about 30 hours a week'}],'unclear':[]},'I make $20 an hour, around 30 hours a week')
        chk('reply is shown in the chat','about $2,600 a month' in await pg.inner_text('#chat'))
        m=await pg.inner_text('#modal');chk('review screen lists 2 changes','Review 2 changes' in m and 'Pay source' in m and 'Remember this' in m)
        chk('nothing saved before confirming',not (await state()).get('me'))
        pr=await pg.evaluate('window.__chatPrompt')
        chk('prompt carries their data and names',all(k in pr for k in ['"aboutYou"','"names"','"netWorth"','set_pay','"payPreview"']) and 'THEM: I make $20 an hour' in pr)
        await pg.click('[data-a=viok]');await pg.wait_for_timeout(700)
        s=await state();w=((s.get('me') or {}).get('pay') or [{}])[0]
        chk('pay saved after confirm',w.get('rate')==20 and w.get('hours')==30 and w.get('freq')=='biweekly' and len(s['me']['facts'])==1)
        chk('chat notes the save','Saved 2 changes' in await pg.inner_text('#chat'))
        card=await pg.inner_text('#mecard');chk('card shows pay and fact','$20.00' in card and 'every 2 weeks' in card and 'Works about 30 hours a week' in card)
        # 2. answer the question: it now knows the pay and offers a recurring paycheque
        await say({'reply':'Thanks. I put your expected paycheque up for review.','summary':'Expected pay','ops':[{'op':'add_recurring','name':'Paycheque','direction':'in','amount':1950,'frequency':'monthly','day':15,'category':'Salary'}],'unclear':[]},'about 1950 a month after tax')
        pr=await pg.evaluate('window.__chatPrompt');chk('second turn knows the pay and history','"paySources"' in pr and '"hourlyRate":20' in pr and 'YOU: $20 x 30' in pr and 'THEM: about 1950' in pr)
        await pg.click('[data-a=viok]');await pg.wait_for_timeout(700)
        r=[x for x in (await state())['recurM'] if x['name']=='Paycheque']
        chk('expected paycheque added as money in',len(r)==1 and r[0]['amt']==1950)
        # 3. change it
        await say({'reply':'Updated.','summary':'New amount','ops':[{'op':'edit_recurring','name':'Paycheque','amount':2100}],'unclear':[]},'actually it is 2100')
        chk('review names the item','Paycheque' in await pg.inner_text('#modal'))
        await pg.click('[data-a=viok]');await pg.wait_for_timeout(700)
        r=[x for x in (await state())['recurM'] if x['name']=='Paycheque'];chk('amount edited, still money in',len(r)==1 and r[0]['amt']==2100)
        # 4. plain question: no review screen
        await say({'reply':'You have not logged much yet.','summary':'','ops':[],'unclear':[]},'how am I doing?')
        chk('plain question opens no review screen',not await pg.is_visible('#modal .vops'))
        # 5. a model that ignores the JSON format still gets shown, no crash
        await say('Sure, happy to help with that.','hello')
        chk('non-JSON reply shown as plain text','happy to help' in await pg.inner_text('#chat'))
        # 6. cancel offers nothing
        await say({'reply':'Want me to note that?','summary':'x','ops':[{'op':'remember','note':'Rent is 900 a month'}],'unclear':[]},'my rent is 900')
        await pg.click('[data-a=vicancel]');await pg.wait_for_timeout(500)
        chk('cancel saves nothing',len((await state())['me']['facts'])==1 and 'No changes were made' in await pg.inner_text('#chat'))
        # 7. a broken offer is flagged and cannot be confirmed
        await say({'reply':'ok','summary':'x','ops':[{'op':'set_pay','name':'X','hourly_rate':0,'hours_per_week':10,'pay_frequency':'weekly'},{'op':'edit_recurring','name':'Does not exist','amount':5}],'unclear':[]},'bad')
        chk('broken offers flagged, confirm disabled',await pg.evaluate("document.querySelector('[data-a=viok]').disabled") and 'Add an hourly rate and hours' in await pg.inner_text('#modal'))
        await pg.click('[data-a=vicancel]');await pg.wait_for_timeout(300)
        # 8. duplicate fact is not offered twice
        await say({'reply':'ok','summary':'x','ops':[{'op':'remember','note':'works about 30 hours a week'}],'unclear':[]},'again')
        chk('duplicate fact not offered again',not await pg.is_visible('#modal .vops'))
        # 9. forget buttons
        await pg.click('[data-a=mefact]');await pg.wait_for_timeout(400)
        chk('forget a fact',len((await state())['me']['facts'])==0)
        await pg.click('[data-a=mepay]');await pg.wait_for_timeout(400)
        chk('forget pay',len(((await state())['me'] or {}).get('pay') or [])==0)
        # 10. AI offline keeps the page working
        await pg.evaluate("window.__aifail=429");await pg.fill('#chatq','hi');await pg.click('#chatgo');await pg.wait_for_timeout(700)
        chk('rate limit message',"Lots of questions" in await pg.inner_text('#chat'))
        await pg.screenshot(path='chat16.png')
        print('errors',errs)
        if errs:bad.append('page errors')
        await b.close()
    print('\nALL PASSED' if not bad else '\nFAILED: '+', '.join(bad))
asyncio.run(main())
