// Business tab (extra20): only the admin login sees it; the summary file stays in this browser, never in the account data.
// node tests/run18.mjs (uses Playwright for Node; set CHROME if it has no bundled browser). Prints "errors []" when clean.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = import.meta.dirname, ROOT = path.dirname(HERE), OUT = path.join(HERE, 'out'); fs.mkdirSync(OUT, { recursive: true });
const SUM = { kind: 'bridge-city-studio-summary', version: 1, business: 'Bridge City Studio', madeOn: '2026-12-23',
  yearToDate: { from: '2026-01-01', to: '2026-12-23', sales: 1725, costs: 86.08, profit: 1638.92 }, last12Months: { from: '2025-12-24', to: '2026-12-23', sales: 1725, costs: 86.08, profit: 1638.92 },
  months: [{ ym: '2026-11', sales: 850, costs: 0, profit: 850 }, { ym: '2026-12', sales: 875, costs: 86.08, profit: 788.92 }],
  cash: { inBooks: 1269.92, salesTaxOwed: 103.5, afterTax: 1166.42, runwayMonths: 'growing', window: 'x' }, owedToStudio: { total: 792.5, late: 265 }, owedToGovernment: { pst: 103.5, gst: 0 },
  monthly: { carePlans: 95, repeatingBills: 18 }, personalAccount: 380, nextTaxDates: [{ date: '2027-02-01', what: 'PST return for 2026Q4', amount: 103.5 }], findings: { act: 1, watch: 1, good: 2, missing: 0 } };
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(SUM)); fs.writeFileSync(path.join(OUT, 'bad.json'), '{"kind":"other"}');
const mock = fs.readFileSync(path.join(HERE, 'sbmock.js'), 'utf8'), wait = (ms) => new Promise(r => setTimeout(r, ms));
async function run(email, admin) {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), ctx = await b.newContext({ viewport: { width: 1300, height: 900 } });
  await ctx.route('**/supabase.js', r => r.fulfill({ body: mock, contentType: 'text/javascript' })); await ctx.route('**/fonts.googleapis.com/**', r => r.abort());
  await ctx.addInitScript(`localStorage.setItem('SBMOCK_EMAIL','${email}');localStorage.setItem('mhap-rapho-open','off')`);
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('file://' + ROOT + '/index.html'); await wait(700);
  await pg.fill('input[name=email]', email); await pg.fill('input[name=pw]', 'password123'); await pg.click('form[data-form=signin] button.p'); await wait(1000);
  const has = () => pg.evaluate("Object.keys(localStorage).some(k=>k.startsWith('mhap-biz-'))");
  const link = await pg.evaluate("!!document.querySelector('#nav a[href=\"#business\"]')"); await pg.evaluate("location.hash='business'"); await wait(500);
  let txt = await pg.innerText('#view'); const ok = [];
  if (admin) {
    ok.push(['nav link', link], ['empty state', txt.includes('No summary yet')]);
    await pg.setInputFiles('#bizfile', path.join(OUT, 'bad.json')); await wait(500); ok.push(['bad file refused', !(await has())]);
    await pg.setInputFiles('#bizfile', path.join(OUT, 'summary.json')); await wait(700); txt = await pg.innerText('#view');
    ok.push(['profit shown', /1,638\.92|1\s638,92/.test(txt)], ['tax date shown', txt.includes('2027-02-01')], ['kept in this browser', await has()]);
    ok.push(['not in account data', !(await pg.evaluate("localStorage.getItem('SBMOCK')||''")).includes('bridge-city-studio-summary')]);
    await pg.screenshot({ path: path.join(OUT, 'business.png'), fullPage: true });
    await pg.click('[data-a=bizdel]'); await wait(500); ok.push(['removed', !(await has())]);
  } else ok.push(['no nav link', !link], ['page closed', txt.includes('Not available')], ['no file input', !(await pg.evaluate("!!document.querySelector('#bizfile')"))]);
  const bad = ok.filter(([, v]) => !v).map(([k]) => k); console.log(email, bad.length ? 'FAILED ' + bad.join(', ') : 'all ok'); console.log('  errors', JSON.stringify(errs)); await b.close();
  if (bad.length || errs.length) process.exitCode = 1;
}
await run('munuange@gmail.com', true); await run('marcus@example.com', false);
