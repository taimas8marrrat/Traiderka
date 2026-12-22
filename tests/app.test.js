// Opens the real app in a browser with made-up data.
const fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const T0 = Date.UTC(2026, 2, 16, 9), H = 3600000;
const ACC = { kind: 'account', id: 'a1', name: 'Demo', type: 'broker', size: 10000, currency: 'USD', createdAt: 1 };
const ASSET = { kind: 'asset', id: 's1', accountId: 'a1', symbol: 'EURUSD', pipSize: 0.0001, pipValue: 10, commission: 0, swapLong: 0, swapShort: 0, createdAt: 1 };
const trade = (id, o = {}) => ({ kind: 'trade', id, accountId: 'a1', assetId: 's1', symbol: 'EURUSD', dir: 'long', entry: 1.1, sl: 1.095, tp: 1.11, lot: 0.1, pipSize: 0.0001, pipValue: 10, entryTime: T0, setupId: '', links: {}, status: 'closed', exit: 1.11, exitTime: T0 + H, commission: 1, swap: 0, netOverride: null, createdAt: 1, ...o });

let server, browser, url;
before(async () => {
  server = http.createServer((q, r) => {
    const f = path.join(ROOT, q.url === '/' ? 'index.html' : path.normalize(decodeURIComponent(q.url.split('?')[0])));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  url = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

async function open(t, docs) {
  const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = [];
  t.after(() => ctx.close());
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(url);
  await page.waitForFunction(() => window.TJ && TJ.S.loaded);
  await page.evaluate(async list => { for (const d of list) await TJLocal.db.doc(d.id).set(d); }, docs);
  await load(page);
  return { page, errors };
}
async function load(page) {
  await page.reload();
  await page.waitForFunction(() => window.TJ && TJ.S.loaded);
}
const stored = page => page.evaluate(() => TJLocal.db.loadAll());
const exportCsv = page => page.evaluate(() => { TJ.act['export-csv'](); const v = document.querySelector('#ex-t').value; TJ.closeTop(); return v; });
async function importText(page, text) {
  await page.evaluate(v => { TJ.act.import(); document.querySelector('#im-t').value = v; document.querySelector('#im-go').click(); }, text);
}
const confirmOk = (page, name) => page.getByRole('button', { name, exact: true }).last().click();

test('CSV export and import give the same trades, with a net result typed by hand', async t => {
  const { page, errors } = await open(t, [ACC, ASSET, trade('t1', { netOverride: 77.5 }), trade('t2', { entryTime: T0 + 60000 }), trade('t3', { entryTime: T0 + 120000, status: 'open', exit: undefined, exitTime: undefined })]);
  const csv = await exportCsv(page);
  await page.evaluate(() => TJ.del(['t1', 't2', 't3']));
  await importText(page, csv);
  await confirmOk(page, 'Import');
  await page.waitForFunction(() => TJ.S.trades.length === 3);
  const got = await page.evaluate(() => TJ.S.all.slice().sort((a, b) => a.t.entryTime - b.t.entryTime).map(x => [x.t.status, x.c.net, x.t.netOverride ?? null]));
  assert.deepEqual(got, [['closed', 77.5, 77.5], ['closed', 99, null], ['open', null, null]]);
  assert.deepEqual(errors, []);
});

test('a closed CSV trade without a valid exit is refused, not turned into an open one', async t => {
  const { page } = await open(t, [ACC, ASSET]);
  await importText(page, 'opened,closed,account,asset,direction,entry,sl,exit,lot,status\n2026-03-16T14:00,2026-03-16T15:00,Demo,EURUSD,long,1.1,1.095,oops,0.1,closed');
  await page.waitForFunction(() => document.querySelector('#f-err')?.textContent);
  assert.match(await page.locator('#f-err').textContent(), /no valid exit/);
  assert.equal(await page.evaluate(() => TJ.S.trades.length), 0);
});

test('a full backup restores every record', async t => {
  const { page } = await open(t, [ACC, ASSET, trade('t1', { netOverride: 5, plan: 'yes' })]);
  const json = await page.evaluate(() => { TJ.act['export-json'](); const v = document.querySelector('#ex-t').value; TJ.closeTop(); return v; });
  const was = (await stored(page)).sort((a, b) => a.id.localeCompare(b.id));
  await page.evaluate(() => TJ.del(['t1', 's1', 'a1']));
  await importText(page, json);
  await confirmOk(page, 'Import');
  await page.waitForFunction(() => TJ.S.trades.length === 1);
  await page.waitForTimeout(200);
  assert.deepEqual((await stored(page)).sort((a, b) => a.id.localeCompare(b.id)), was);
});

test('"Delete all data" leaves nothing, the old database included', async t => {
  const { page } = await open(t, [ACC, ASSET, trade('t1')]);
  await page.evaluate(doc => new Promise((ok, no) => {
    const r = indexedDB.open('trade-journal', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('docs').put(doc, doc.id);
    r.onsuccess = () => { r.result.close(); ok(); }; r.onerror = no;
  }), trade('old'));
  await page.evaluate(() => { TJ.act['wipe-all'](); });
  await confirmOk(page, 'Continue');
  await Promise.all([page.waitForEvent('load'), confirmOk(page, 'Delete everything')]);
  await page.waitForFunction(() => window.TJ && TJ.S.loaded);
  assert.equal((await stored(page)).length, 0);
  assert.deepEqual((await page.evaluate(() => indexedDB.databases())).map(d => d.name), ['traiderka']);
});

test('every screen opens without errors', async t => {
  const { page, errors } = await open(t, [ACC, ASSET, trade('t1'), trade('t2', { exit: 1.09, entryTime: T0 + H * 2, exitTime: T0 + H * 3 })]);
  const views = await page.evaluate(() => Object.keys(TJ.VIEWS));
  assert.ok(views.length > 4);
  for (const v of views) {
    await page.evaluate(h => { location.hash = h; }, v);
    await page.waitForFunction(h => TJ.S.route === h && document.querySelector('#view').textContent.trim().length > 20, v);
  }
  assert.deepEqual(errors, []);
});
