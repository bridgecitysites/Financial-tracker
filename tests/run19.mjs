// Simulate tab (extra22): shifts said to the voice bar fill the calendar; pay, monthly hours, paycheques and a
// debt payoff come out of the schedule. Uses rapho's real Dec 26 - Jan 10 schedule as the spoken input.
// node tests/run19.mjs (Playwright for Node; set CHROME if it has no bundled browser). Prints "errors []" when clean.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = import.meta.dirname, ROOT = path.dirname(HERE), OUT = path.join(HERE, 'out'); fs.mkdirSync(OUT, { recursive: true });
const mock = fs.readFileSync(path.join(HERE, 'sbmock.js'), 'utf8'), wait = (ms) => new Promise(r => setTimeout(r, ms));
const S = (date, start, end) => ({ op: 'add_shift', date, start, end });
const SHIFTS = [S('2026-12-26', '9 a.m.', '5:30 p.m.'), S('2026-12-27', '10am', '6:30pm'), S('2026-12-30', '10:00', '18:00'), S('2027-01-01', '11:00', '18:30'), S('2027-01-02', '11:00', '18:30'),
  S('2027-01-03', '12:00', '19:30'), S('2027-01-05', '14:00', '21:30'), S('2027-01-06', '13:00', '21:30'), S('2027-01-08', '09:00', '17:30'), S('2027-01-09', '11:00', '19:30'), S('2027-01-10', '12:00', '19:30'),
  S('2027-01-10', '12:00', '19:30') /* said twice: dropped */, S('2027-01-12', '09:00', '') /* no end: flagged */];
const REPLY = { summary: 'Your shifts, your pay and the student loan.', unclear: [], ops: [...SHIFTS,
  { op: 'set_pay', name: 'Job', hourly_rate: 20, pay_frequency: 'biweekly', next_payday: '2027-01-08' },
  { op: 'add_account', name: 'University loan', type: 'loan', balance: 5000, apr: 5, min_payment: 100 }] };
const errs = [], ok = [];
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
async function page(vp) {
  const ctx = await b.newContext({ viewport: vp });
  await ctx.route('**/supabase.js', r => r.fulfill({ body: mock, contentType: 'text/javascript' })); await ctx.route('**/fonts.googleapis.com/**', r => r.abort());
  await ctx.addInitScript(`localStorage.setItem('mhap-rapho-open','off')`);
  const pg = await ctx.newPage(); await pg.clock.setFixedTime(new Date('2026-12-26T08:00:00')); pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('file://' + ROOT + '/index.html'); await wait(700);
  await pg.fill('input[name=email]', 'marcus@example.com'); await pg.fill('input[name=pw]', 'password123'); await pg.click('form[data-form=signin] button.p'); await wait(1000);
  return pg;
}
const pg = await page({ width: 1300, height: 900 });
ok.push(['nav link', await pg.evaluate("!!document.querySelector('#nav a[href=\"#simulate\"]')")]);
await pg.evaluate(`window.__viReply=${JSON.stringify(REPLY)}`);
await pg.fill('#vit', 'My schedule for the next week is as followed: 26, 9 a.m., 5:30 p.m., 27, 10 a.m., 6:30 p.m. ...'); await pg.click('#vigo'); await wait(800);
const modal = await pg.innerText('#modal'), prompt = await pg.evaluate('window.__viPrompt||""');
ok.push(['12 shifts on review (duplicate dropped)', (modal.match(/Work shift/g) || []).length === 12], ['missing end flagged', modal.includes('Add a start and end time')], ['prompt knows add_shift', !prompt || prompt.includes('add_shift')]);
await pg.click('[data-a=viok]'); await wait(900);
await pg.evaluate("location.hash='simulate'"); await wait(700);
const cal = async () => pg.evaluate("[...document.querySelectorAll('#simcal .sd.wk')].map(b=>+b.querySelector('b').textContent)");
ok.push(['December shifts on the calendar', JSON.stringify(await cal()) === '[26,27,30]']);
const dec26 = await pg.innerText('#simcal [data-d="2026-12-26"]'); ok.push(['day shows hours and pay', /8\.5 h/.test(dec26) && /170/.test(dec26)]);
await pg.click('[data-a=simym][data-v="1"]'); await wait(300); ok.push(['January shifts', JSON.stringify(await cal()) === '[1,2,3,5,6,8,9,10]']);
await pg.screenshot({ path: path.join(OUT, 'simulate-calendar.png'), fullPage: true });
// month table: Dec 25 h; Jan 63 h entered + 21 days x 5.5 h (88 h over 16 days, the average after the last shift) = 178.5
const rows = await pg.evaluate("[...document.querySelectorAll('#simout tbody tr')].map(r=>[...r.cells].map(c=>c.textContent))");
ok.push(['Dec hours 25', rows[0] && rows[0][1] === '25'], ['Jan hours 178.5', rows[1] && rows[1][1] === '178.5'], ['Jan take-home 3,570', rows[1] && /3,570/.test(rows[1][2])]);
// the loan: costs set to 2,000 a month, all spare money to it
await pg.fill('[data-sim=cost]', '2000'); await pg.check('[data-simt^="d:"]'); await wait(300);
let res = await pg.innerText('#simres'); ok.push(['payoff date shown', /Done by \w+ 20\d\d/.test(res)], ['interest shown', /Interest paid/.test(res)]);
// independent check of the first full month: Jan take-home 3,570 - 2,000 = 1,570 spare; Dec: 25 h x 20 = 500 - 2000*6/31 = 112.90
const r2 = await pg.evaluate("[...document.querySelectorAll('#simout tbody tr')].slice(0,2).map(r=>[...r.cells].map(c=>c.textContent))");
ok.push(['Dec put toward loan', r2[0] && r2[0][5].endsWith('113') && r2[0][6].endsWith('4,908')], ['Jan put toward loan', r2[1] && r2[1][5].endsWith('1,570')]);
await pg.evaluate("const e=document.querySelector('#sim-xh');e.value=5;e.dispatchEvent(new Event('input',{bubbles:true}))"); await wait(300);
res = await pg.innerText('#simres'); ok.push(['what-if compares', /sooner than now|longer than now/.test(res) || !/what-if/.test(res)]);
await pg.click('[data-a=simview][data-v=pay]'); await wait(300); const pay = await pg.innerText('#simout'); ok.push(['paycheque view', /Jan 8/.test(pay) && /Hours worked/.test(pay)]);
await pg.click('[data-a=simview][data-v=chart]'); await wait(300); ok.push(['chart view', await pg.evaluate("!!document.querySelector('#simout svg.simch polyline')")]);
await pg.screenshot({ path: path.join(OUT, 'simulate-results.png'), fullPage: true });
// tap a day to add a shift, then the usual week
await pg.click('[data-a=simym][data-v="0"]'); await wait(200); await pg.click('#simcal [data-d="2026-12-29"]'); await wait(200);
await pg.fill('#modal input[name=s]', '09:00'); await pg.fill('#modal input[name=e]', '13:00'); await pg.click('#modal button.p'); await wait(500);
ok.push(['tapped day saved', JSON.stringify(await cal()) === '[26,27,29,30]']);
await pg.evaluate("document.querySelector('#simweek').open=true"); await pg.fill('#simweek input[name=mons]', '09:00'); await pg.fill('#simweek input[name=mone]', '17:00'); await pg.click('#simweek button.p'); await wait(500);
await pg.click('[data-a=simym][data-v="1"]'); await wait(300); ok.push(['usual Mondays filled in', (await cal()).includes(18) && (await cal()).includes(25)]);
await wait(2000); const saved = await pg.evaluate("localStorage.getItem('SBMOCK')||''"); ok.push(['schedule saved with the account', saved.includes('2026-12-29') && saved.includes('"mon"')]);
// a photo of an old pay stub: rate, frequency, tax % and the next payday worked out from the stub's pay date
fs.writeFileSync(path.join(OUT, 'stub.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'));
await pg.evaluate(`window.__viReply=${JSON.stringify({ summary: 'From your pay stub.', unclear: [], ops: [{ op: 'set_pay', name: 'Job', hourly_rate: 21.5, pay_frequency: 'biweekly', last_payday: '2026-11-27', tax_percent: 18.43, hours_per_week: 32 }] })}`);
const fc = pg.waitForEvent('filechooser'); await pg.click('[data-a=receipt]'); await (await fc).setFiles(path.join(OUT, 'stub.png')); await wait(1200);
const sp = await pg.evaluate('window.__viPrompt||""'), sm = await pg.innerText('#modal');
ok.push(['photo prompt reads pay stubs', !sp || sp.includes('IF IT IS A PAY STUB')], ['review shows tax %', /18\.4/.test(sm)], ['next payday rolled to Jan 8', /Jan 8/.test(sm)]);
await pg.click('[data-a=viok]'); await wait(2500); const s2 = await pg.evaluate("localStorage.getItem('SBMOCK')||''");
ok.push(['stub saved to pay source', s2.includes('"rate":21.5') && s2.includes('"tax":18.4') && s2.includes('"next":"2027-01-08"')]);
// phone
const ph = await page({ width: 390, height: 844 }); await ph.evaluate("location.hash='simulate'"); await wait(700);
ok.push(['phone: no sideways scroll', await ph.evaluate('document.documentElement.scrollWidth<=innerWidth+1')]); await ph.screenshot({ path: path.join(OUT, 'simulate-phone.png'), fullPage: true });
const bad = ok.filter(([, v]) => !v).map(([k]) => k); console.log(bad.length ? 'FAILED ' + bad.join(', ') : 'all ok', ok.length, 'checks'); console.log('  errors', JSON.stringify(errs)); await b.close();
if (bad.length || errs.length) process.exitCode = 1;
