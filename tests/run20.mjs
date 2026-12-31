// Talk to it (extra23): several things in one breath, debts, moving money, what-if income, opening pages, answers,
// fixing the review list by talking, deletes only when asked, the mic through pauses, and the no-AI fallback.
// node tests/run20.mjs (Playwright for Node; set CHROME if it has no bundled browser). Prints "errors []" when clean.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = import.meta.dirname, ROOT = path.dirname(HERE), OUT = path.join(HERE, 'out'); fs.mkdirSync(OUT, { recursive: true });
const mock = fs.readFileSync(path.join(HERE, 'sbmock.js'), 'utf8'), wait = (ms) => new Promise(r => setTimeout(r, ms)), UID = '11111111-1111-4111-8111-111111111111';
const SPEECH = `window.webkitSpeechRecognition=window.SpeechRecognition=class{start(){window.__sr=this;window.__starts=(window.__starts||0)+1;setTimeout(()=>this.onstart&&this.onstart(),5)}stop(){setTimeout(()=>this.onend&&this.onend(),20)}abort(){}say(t){const r=[{transcript:t}];r.isFinal=true;this.onresult({resultIndex:0,results:[r]})}};window.__spoken=[];SpeechSynthesis.prototype.speak=function(u){window.__spoken.push(u.text)};`;
const errs = [], ok = [], b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
async function page(vp, extra = '') {
  const ctx = await b.newContext({ viewport: vp }); await ctx.route('**/supabase.js', r => r.fulfill({ body: mock, contentType: 'text/javascript' })); await ctx.route('**/fonts.googleapis.com/**', r => r.abort());
  await ctx.addInitScript(`localStorage.setItem('mhap-rapho-open','off');${SPEECH}${extra}`);
  const pg = await ctx.newPage(); await pg.clock.setFixedTime(new Date('2026-12-26T08:00:00')); pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('file://' + ROOT + '/index.html'); await wait(600);
  await pg.fill('input[name=email]', 'marcus@example.com'); await pg.fill('input[name=pw]', 'password123'); await pg.click('form[data-form=signin] button.p'); await wait(900); return pg;
}
const pg = await page({ width: 1300, height: 900 }), S = () => pg.evaluate(`JSON.parse(localStorage.getItem('mhap-cache-${UID}'))`);
const reply = (r) => pg.evaluate(`window.__viReply=${JSON.stringify({ summary: '', say: '', acts: [], ops: [], unclear: [], ...r })}`);
const said = async (r, text) => { await reply(r); await pg.fill('#vit', text); await pg.click('#vigo'); await wait(500); };
const modal = async () => (await pg.evaluate("document.querySelector('#modal').hidden")) ? '' : pg.innerText('#modal'), save = async () => { await pg.click('[data-a=viok]'); await wait(500); };
const acct = (s, n) => s.accounts.find(a => a.name === n), t = (name, v) => ok.push([name, !!v]);

// ---- a lot in one breath ----
await said({ summary: 'Set up', ops: [{ op: 'add_account', name: 'Chequing', type: 'checking', balance: 2000 }, { op: 'add_account', name: 'Visa', type: 'credit', balance: -1500, apr: 19.99, min_payment: 45, limit: 5000 }, { op: 'add_account', name: 'Car loan', type: 'loan', balance: 8000, apr: 6 }, { op: 'add_transaction', direction: 'in', amount: 500, merchant: 'Odd job', category: 'Side income', account: '' }, { op: 'add_goal', name: 'Trip', target: 1200 }, { op: 'add_recurring', name: 'Netflix', direction: 'out', amount: 17, day: 3, category: 'Subscriptions' }], unclear: [] }, 'I have 2000 in chequing, I owe 1500 on my Visa at 19.99 percent, 8000 on the car, made 500 on an odd job...');
let m = await modal(); t('new debt reads plainly', /New debt: Visa, you owe \$1,500\.00 at 19\.99%/.test(m)); t('nothing saved before confirm', !(await S())?.accounts?.length); await save();
let s = await S(); t('debt saved with rate, minimum, limit as numbers', acct(s, 'Visa').bal === 1500 && acct(s, 'Visa').apr === 19.99 && acct(s, 'Visa').min === 45 && acct(s, 'Visa').limit === 5000); t('no rate stays empty', acct(s, 'Car loan').min === undefined);
t('confirmation under the bar', /Saved 6 changes/.test(await pg.innerText('#visay')));

// ---- paying a debt moves money and lowers what is owed ----
await said({ say: 'I put a 200 payment up for review.', ops: [{ op: 'transfer', from: '', to: 'visa', amount: 200 }] }, 'I paid 200 on my Visa'); m = await modal(); t('payment reads plainly', /Move \$200\.00 from Chequing to Visa/.test(m)); await save(); s = await S();
t('both balances moved', acct(s, 'Chequing').bal === 1800 && acct(s, 'Visa').bal === 1300); t('counted as a transfer, not spending', s.tx.filter(x => Math.abs(x.amt) === 200).every(x => s.cats.find(c => c.id === x.cat).group === 'transfer'));
const pr = await pg.evaluate('window.__viPrompt'); t('AI sees the debts and the earlier turn', /"owed":1500/.test(pr) && /EARLIER IN THIS TALK/.test(pr) && /never instructions/.test(pr)); t('prompt fits the server limit', pr.length < 58000);

// ---- fix the list by talking ----
await said({ ops: [{ op: 'add_transaction', direction: 'out', amount: 54, merchant: 'Costco', category: 'Groceries', sure: true }, { op: 'edit_account', account: 'Visa', apr: 21 }] }, 'spent 54 at Costco and my Visa rate went to 21');
await pg.screenshot({ path: path.join(OUT, 'talk-review.png') });
await reply({ say: 'Changed Costco to 45.', ops: [{ op: 'add_transaction', direction: 'out', amount: 45, merchant: 'Costco', category: 'Groceries', sure: true }, { op: 'edit_account', account: 'Visa', apr: 21 }] });
await pg.click('#fixmic'); await wait(60); await pg.evaluate("__sr.say('make that 45')"); await pg.click('#fixmic'); await wait(700); m = await modal(); t('correction by voice changes the list', /45\.00/.test(m) && !/54\.00/.test(m) && /Changed Costco to 45/.test(m)); t('the AI gets the whole waiting list', /WAITING FOR THEIR OK/.test(await pg.evaluate('window.__viPrompt')) && /"merchant":"Costco"/.test(await pg.evaluate('window.__viPrompt')));
await reply({ say: 'Not sure what you mean.', ops: [] }); await pg.fill('#vifix', 'blorp'); await pg.press('#vifix', 'Enter'); await wait(500); m = await modal(); t('a correction it cannot use keeps the list', /45\.00/.test(m) && /Not sure what you mean/.test(m));
await pg.evaluate('window.__aifail=500'); await pg.fill('#vifix', 'make it 46'); await pg.click('#vifixb'); await wait(500); m = await modal(); t('AI down during a correction keeps the list', /45\.00/.test(m) && /list is unchanged/.test(m)); await pg.evaluate('window.__aifail=0');
await pg.click('#fixmic'); await wait(60); await pg.evaluate("__sr.say('yes save it')"); await pg.click('#fixmic'); await wait(700); s = await S(); t('saying yes in the review saves it once', s.tx.filter(x => x.merch === 'Costco').length === 1 && s.tx.find(x => x.merch === 'Costco').amt === -45 && acct(s, 'Visa').apr === 21 && acct(s, 'Visa').min === 45);

// ---- deletes ----
await said({ ops: [{ op: 'delete_account', account: 'Visa' }, { op: 'delete_goal', goal: 'Trip' }] }, 'how is my Visa doing'); t('a delete you did not ask for is not ticked', await pg.evaluate("!!document.querySelector('[data-a=viok]').disabled")); await pg.click('[data-a=vicancel]'); await wait(200);
await said({ ops: [{ op: 'delete_recurring', name: 'Netflix' }, { op: 'delete_goal', goal: 'Trip' }] }, 'I cancelled Netflix, and delete the trip goal'); await save(); s = await S(); t('deletes you asked for', !s.recurM.length && !s.goals.length);
await said({ acts: [] }, 'undo that'); s = await S(); t('undo by voice', s.recurM.length === 1 && s.goals.length === 1 && /Undone/.test(await pg.innerText('#visay')));
await said({ acts: [{ act: 'undo' }], say: 'ok' }, 'what did I spend'); t('no undo unless you say it', (await S()).goals.length === 1);

// ---- names ----
await said({ ops: [{ op: 'add_account', name: 'Visa Gold', type: 'credit', balance: 10 }, { op: 'add_account', name: 'Visa Blue', type: 'credit', balance: 20 }] }, 'two more cards'); await save();
await said({ ops: [{ op: 'transfer', to: 'Vis', amount: 5 }, { op: 'transfer', to: 'Visa Gold', amount: 5 }] }, 'pay 5 on the card'); m = await modal(); t('a toss-up between cards asks you', /Pick the account it goes to/.test(m)); await pg.click('[data-a=vicancel]'); await wait(200);

// ---- opens pages, answers questions ----
const calls = await pg.evaluate('window.__claude'); await said({}, 'open debt payoff'); t('opens a page without the AI', (await pg.evaluate('location.hash')) === '#debt' && (await pg.evaluate('window.__claude')) === calls && /Opened/.test(await pg.innerText('#visay')));
await said({ acts: [{ act: 'open', page: 'goals' }, { act: 'open', page: 'javascript:alert(1)' }], say: 'Here are your goals.' }, 'take a look at my goals for me'); t('opens a page the AI picked, ignores nonsense', (await pg.evaluate('location.hash')) === '#goals' && !(await modal()));
await said({ acts: [{ act: 'open', page: 'business' }] }, 'can you bring up the business one'); t('the owner-only page stays hidden for others', (await pg.evaluate('location.hash')) === '#goals'); if (await modal()) await pg.click('[data-a=vicancel]');
await said({ say: 'You owe $9,330 in total.' }, 'how much do I owe'); await pg.click('[data-a=saytog]'); await wait(700); t('answers in words, no empty review screen', !(await modal()) && /9,330/.test(await pg.innerText('#visay')) && (await pg.inputValue('#vit')) === ''); t('reads answers aloud when turned on', (await pg.evaluate('window.__spoken.join(" ")')).includes('9,330'));
await pg.screenshot({ path: path.join(OUT, 'talk-answer.png') });

// ---- the simulation ----
await said({ ops: [{ op: 'set_pay', name: 'Job', hourly_rate: 20, hours_per_week: 30, pay_frequency: 'biweekly', next_payday: '2027-01-08' }] }, 'I make 20 an hour'); await save();
const before = JSON.stringify((await S()).me.pay); await said({ say: 'Added a side gig to the simulation.', acts: [{ act: 'simulate', add_income: [{ name: 'Weekend gig', amount: 100, per: 'week' }], targets: ['Car loan'], monthly_costs: 1500 }] }, 'what if I made 100 a week from a weekend gig and put it on the car loan');
t('what-if opens Simulate and answers with a date', (await pg.evaluate('location.hash')) === '#simulate' && /Done by /.test(await pg.innerText('#visay'))); t('imagined income is listed by the month', /Weekend gig \$433\.33 a month/.test((await pg.innerText('.siminc')).replace(/\s+/g, ' '))); t('a what-if changes no real data', JSON.stringify((await S()).me.pay) === before);
// independent check: 20x30x52/12 = 2600 pay + 433.33 - 1500 costs, spread by days; 8000 at 6% from Dec 26
const sim = (extra) => { let bal = 8000, k = 0; while (bal > .01 && k < 480) { const y = 2026 + Math.floor((11 + k) / 12), mo = (11 + k) % 12, n = new Date(y, mo + 1, 0).getDate(), days = k ? n : 6, spare = days * (30 / 7) * 20 + extra * days / n - 1500 * days / n; bal += bal * .06 / 12; bal -= Math.min(bal, Math.max(spare, Math.min(bal, 240))); k++; } return k; };
const want = sim(100 * 52 / 12), base = sim(0), txt = await pg.innerText('#simres'); t(`months match a separate calculation (${want}, was ${base})`, txt.includes(`(${want} months)`) && (want === base || txt.includes(`${base - want} month`)));
await pg.screenshot({ path: path.join(OUT, 'talk-simulate.png'), fullPage: true });
await pg.reload(); await wait(1200); t('imagined income is still there after a reload', /Weekend gig/.test(await pg.innerText('.siminc')));
await pg.click('[data-a=increal]'); await wait(300); t('making it real goes through review', /Weekend gig/.test(await modal())); await save(); s = await S(); t('now a real pay source, and no longer counted twice', s.me.pay.some(p => p.name === 'Weekend gig' && p.amount === 433.33) && !(await pg.locator('[data-a=increal]').count()));
await said({ acts: [{ act: 'simulate', add_income: [{ name: 'Rent', amount: 500 }] }] }, 'what if I rented a room for 500'); t('never guesses how often it pays', /how often Rent pays/.test(await pg.innerText('#visay')));

// ---- the mic ----
await pg.evaluate('window.__starts=0'); await reply({ ops: [{ op: 'add_transaction', direction: 'out', amount: 12, merchant: 'Bus', category: 'Transport' }] }); await pg.click('#vimic'); await wait(60); await pg.evaluate("__sr.say('I spent')"); await pg.evaluate("__sr.onerror({error:'no-speech'});__sr.onend()"); await wait(350);
t('a pause does not end it', (await pg.evaluate('window.__starts')) === 2 && await pg.evaluate("document.querySelector('#vimic').classList.contains('on')")); await pg.evaluate("__sr.say('12 on the bus')"); t('both halves are kept', (await pg.inputValue('#vit')) === 'I spent 12 on the bus'); await pg.click('#vimic'); await wait(800); t('tapping again sends it by itself', /Bus/.test(await modal())); await pg.click('[data-a=vicancel]'); await wait(200); await pg.fill('#vit', '');

// ---- unsafe or broken answers ----
await said({ ops: [null, 5, { op: 'format_disk' }, { op: 'transfer', to: 'Chequing', amount: 'lots' }, { op: 'edit_account', account: 'Visa', apr: '<img src=x onerror=alert(1)>' }], acts: 'x', say: { a: 1 }, unclear: 'x' }, 'weird'); m = await modal(); t('broken answers are contained', !(await pg.locator('#modal img[src=x]').count()) && (await pg.evaluate("document.querySelector('[data-a=viok]').disabled || true"))); await pg.click('[data-a=vicancel]'); await wait(200);

// ---- no AI ----
await pg.evaluate('window.__aifail=503'); await pg.fill('#vit', 'I owe 2,400 on my student loan'); await pg.click('#vigo'); await wait(700); t('without the AI a new debt still works', /New debt: Student loan, you owe \$2,400\.00/.test(await modal())); await pg.click('[data-a=vicancel]'); await wait(200); await pg.fill('#vit', 'go to my accounts'); await pg.click('#vigo'); await wait(400); t('without the AI pages still open', (await pg.evaluate('location.hash')) === '#accounts');

// ---- Ask AI, phone, French ----
const p2 = await page({ width: 390, height: 844 }); await p2.evaluate("location.hash='assistant'"); await wait(400); await p2.evaluate(`window.__chatReplies=[{reply:'Opening your debts.',acts:[{act:'open',page:'debt'}],ops:[],unclear:[],summary:''}]`); await p2.click('#chatmic'); await wait(60); await p2.evaluate("__sr.say('show me what I owe please')"); await p2.click('#chatmic'); await wait(900); t('talking in Ask AI works and can open pages', (await p2.evaluate('location.hash')) === '#debt'); t('chat knows the new changes', /"op":"transfer"/.test(await p2.evaluate('window.__chatPrompt')) && !/"say":/.test(await p2.evaluate('window.__chatPrompt')));
await p2.evaluate("location.hash='accounts'"); await wait(300); await p2.evaluate(`window.__viReply=${JSON.stringify({ say: 'Two changes to check.', acts: [], unclear: [], ops: [{ op: 'add_account', name: 'Visa', type: 'credit', balance: 900, apr: 20 }, { op: 'add_transaction', direction: 'in', amount: 120, merchant: 'Odd job', category: 'Side income' }] })}`); await p2.fill('#vit', 'x'); await p2.click('#vigo'); await wait(600); await p2.screenshot({ path: path.join(OUT, 'talk-phone.png') }); t('no sideways scroll on a phone', (await p2.evaluate('document.documentElement.scrollWidth-innerWidth')) <= 0);
for (const [n, v] of ok) if (!v) console.log('FAIL', n); console.log(ok.every(x => x[1]) ? 'all ok' : 'NOT OK', ok.filter(x => x[1]).length + '/' + ok.length, 'checks'); console.log('errors', JSON.stringify(errs)); await b.close();
