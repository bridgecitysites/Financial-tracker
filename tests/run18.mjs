// Business tab (extra20): only the admin login sees it; the summary goes to the owner's private account row by default
// (user_data doc biz, never in S/core, never in the AI prompt) or, after the switch, this browser only.
// node tests/run18.mjs (uses Playwright for Node; set CHROME if it has no bundled browser). Prints "errors []" when clean.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = import.meta.dirname, ROOT = path.dirname(HERE), OUT = path.join(HERE, 'out'); fs.mkdirSync(OUT, { recursive: true });
const SUM = { kind: 'bridge-city-studio-summary', version: 1, business: 'Bridge City Studio', madeOn: '2026-12-23',
  yearToDate: { from: '2026-01-01', to: '2026-12-23', sales: 1725, costs: 86.08, profit: 1638.92 }, last12Months: { from: '2025-12-24', to: '2026-12-23', sales: 1725, costs: 86.08, profit: 1638.92 },
  months: [{ ym: '2026-11', sales: 850, costs: 0, profit: 850 }, { ym: '2026-12', sales: 875, costs: 86.08, profit: 788.92 }],
  cash: { inBooks: 1269.92, salesTaxOwed: 103.5, afterTax: 1166.42, runwayMonths: 'growing', window: 'x' }, owedToStudio: { total: 792.5, late: 265 }, owedToGovernment: { pst: 103.5, gst: 0 },
  monthly: { carePlans: 95, repeatingBills: 18 }, personalAccount: 380, nextTaxDates: [{ date: '2027-02-01', what: 'PST return for 2026Q4', amount: 103.5 }, { date: '2027-04-30', what: 'Call Jane at jane@shop.ca or 306-555-0199', amount: null }], findings: { act: 1, watch: 1, good: 2, missing: 0 } };
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(SUM)); fs.writeFileSync(path.join(OUT, 'bad.json'), '{"kind":"other"}'); fs.writeFileSync(path.join(OUT, 'old.json'), JSON.stringify({ ...SUM, madeOn: '2026-01-02', cash: { ...SUM.cash, inBooks: 1 } }));
const mock = fs.readFileSync(path.join(HERE, 'sbmock.js'), 'utf8'), wait = (ms) => new Promise(r => setTimeout(r, ms));
async function run(email, admin) {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), ctx = await b.newContext({ viewport: { width: 1300, height: 900 } });
  await ctx.route('**/supabase.js', r => r.fulfill({ body: mock, contentType: 'text/javascript' })); await ctx.route('**/fonts.googleapis.com/**', r => r.abort());
  await ctx.addInitScript(`localStorage.setItem('SBMOCK_EMAIL','${email}');localStorage.setItem('mhap-rapho-open','off')`);
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('file://' + ROOT + '/index.html'); await wait(700);
  await pg.fill('input[name=email]', email); await pg.fill('input[name=pw]', 'password123'); await pg.click('form[data-form=signin] button.p'); await wait(1000);
  const has = () => pg.evaluate("Object.keys(localStorage).some(k=>k.startsWith('mhap-biz-')&&!k.startsWith('mhap-biz-where-'))");
  const link = await pg.evaluate("!!document.querySelector('#nav a[href=\"#business\"]')"); await pg.evaluate("location.hash='business'"); await wait(500);
  let txt = await pg.innerText('#view'); const ok = [];
  if (admin) {
    ok.push(['nav link', link], ['empty state', txt.includes('No summary yet')]);
    await pg.setInputFiles('#bizfile', path.join(OUT, 'bad.json')); await wait(500); ok.push(['bad file refused', !(await has())]);
    await pg.setInputFiles('#bizfile', path.join(OUT, 'summary.json')); await wait(700); txt = await pg.innerText('#view');
    const db = async () => JSON.parse(await pg.evaluate("localStorage.getItem('SBMOCK')||'{}'")), row = async () => ((await db()).user_data || []).find(r => r.doc === 'biz');
    ok.push(['profit shown', /1,638\.92|1\s638,92/.test(txt)], ['tax date shown', txt.includes('2027-02-01')], ['default is the account row', !!(await row()) && !(await has())]);
    ok.push(['contact details scrubbed', !txt.includes('jane@shop.ca') && !txt.includes('555-0199') && txt.includes('[removed]')]);
    await pg.evaluate("location.hash='setup'"); await wait(300); await pg.fill('[data-greet2]', 'Hi'); await pg.dispatchEvent('[data-greet2]', 'change'); await wait(1800);
    const core = ((await db()).user_data || []).find(r => r.doc === 'core');
    ok.push(['personal save keeps biz out of core', core && core.body.s.greet === 'Hi' && !JSON.stringify(core.body).includes('bridge-city-studio-summary')], ['personal save keeps the biz row', !!(await row())]);
    await pg.evaluate("location.hash='assistant'"); await wait(400); await pg.evaluate("window.__chatReplies=[{reply:'ok',summary:'',ops:[],unclear:[]}]");
    await pg.fill('#chatq', 'How is the studio doing?'); await pg.click('#chatgo'); await wait(900);
    const pr = await pg.evaluate("window.__chatPrompt||''"); ok.push(['not in the Ask AI prompt', pr.length > 100 && !pr.includes('bridge-city-studio-summary') && !pr.includes('1638.92')]);
    await pg.reload(); await wait(2000); await pg.evaluate("location.hash='business'"); await wait(700); ok.push(['back after reload from the account', /1,638\.92/.test(await pg.innerText('#view'))]);
    await pg.setInputFiles('#bizfile', path.join(OUT, 'old.json')); await wait(500); ok.push(['older file asks first', (await pg.innerText('#modal')).includes('older')]);
    await pg.click('#modal [data-a=close]'); await wait(300); ok.push(['cancel keeps the newer one', (await row()).body.madeOn === '2026-12-23']);
    await pg.screenshot({ path: path.join(OUT, 'business.png'), fullPage: true });
    await pg.click('[data-a=bizwhere][data-w=device]'); await wait(600); ok.push(['switch to device moves it', (await has()) && !(await row()) && /1,638\.92/.test(await pg.innerText('#view'))]);
    await pg.click('[data-a=bizwhere][data-w=account]'); await wait(600); ok.push(['switch back to account', !!(await row()) && !(await has())]);
    await pg.click('[data-a=bizdel]'); await wait(300); await pg.click('#modal [data-a=cfm]'); await wait(700);
    ok.push(['removed from both', !(await row()) && (await pg.innerText('#view')).includes('No summary yet')]);
    await pg.setViewportSize({ width: 390, height: 844 }); await pg.evaluate("localStorage.setItem('mhap-layout','phone')"); await pg.reload(); await wait(1500);
    if (await pg.$('[data-a=more]')) { await pg.click('[data-a=more]'); await wait(400); ok.push(['phone More sheet has Business', await pg.evaluate("!!document.querySelector('#modal [data-k=business]')")]) } else ok.push(['phone More button', false]);
  } else ok.push(['no nav link', !link], ['page closed', txt.includes('Not available')], ['no file input', !(await pg.evaluate("!!document.querySelector('#bizfile')"))]);
  const bad = ok.filter(([, v]) => !v).map(([k]) => k); console.log(email, bad.length ? 'FAILED ' + bad.join(', ') : 'all ok'); console.log('  errors', JSON.stringify(errs)); await b.close();
  if (bad.length || errs.length) process.exitCode = 1;
}
await run('munuange@gmail.com', true); await run('marcus@example.com', false);
