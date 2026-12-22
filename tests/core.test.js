const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

const S = C.mergeSettings({});
const acc = { id: 'a1', type: 'prop', size: 10000, dailyPct: 5, totalPct: 10, payoutPct: 2, resetTz: 'Europe/Berlin' };
const H = 3600000, T0 = Date.UTC(2026, 2, 16, 9); // Monday
const trade = (o = {}) => ({ id: 't', accountId: 'a1', symbol: 'EURUSD', dir: 'long', entry: 1.1, sl: 1.095, tp: 1.11, lot: 0.1, pipSize: 0.0001, pipValue: 10, status: 'closed', exit: 1.11, entryTime: T0, exitTime: T0 + H, ...o });
const item = o => { const t = trade(o); return { t, c: C.calcTrade(t, acc) }; };
// a closed trade with the given net result, in money; risk is always 50
const res = (id, net, exitTime, o = {}) => item({ id, netOverride: net, entryTime: exitTime - H, exitTime, ...o });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

test('a number is read the same way in every common spelling, ambiguous ones are refused', () => {
  for (const [s, v] of [['1234,5', 1234.5], ['1 234,5', 1234.5], ['1,234.56', 1234.56], ['1.234,56', 1234.56], ['−2,5', -2.5], ['0,125', 0.125]]) assert.equal(C.num(s), v, s);
  for (const s of ['100,000', '5%', '1/2', 'abc', '']) assert.equal(C.num(s), null, s);
});

test('risk, result and R of a long and a short trade, after costs', () => {
  const l = item({ commission: 0.7, swap: 0.3 }).c;
  near(l.risk, 50); near(l.riskPct, 0.5); near(l.rrPlan, 2); near(l.gross, 100); near(l.net, 99); near(l.R, 1.98);
  const s = item({ dir: 'short', sl: 1.105, tp: 1.09, exit: 1.105 }).c;
  near(s.gross, -50); near(s.R, -1);
  near(item({ netOverride: 80 }).c.net, 80);
});

test('swap nights: Wednesday counts three, weekends none, New York summer time is followed', () => {
  const d = (day, h) => Date.UTC(2026, 6, day, h); // July 2026, rollover at 21:00 UTC
  assert.equal(C.swapNights(d(6, 20), d(6, 22)), 1);
  assert.equal(C.swapNights(d(6, 10), d(6, 20)), 0);
  assert.equal(C.swapNights(d(8, 20), d(8, 22)), 3);
  assert.equal(C.swapNights(d(10, 22), d(13, 20)), 0);
  assert.equal(C.swapNights(d(6, 20), d(13, 20)), 7);
  assert.equal(C.swapNights(d(8, 20), d(8, 22), -1), 1);
});

test('daily and total limits of a prop account', () => {
  const day = 24 * H;
  const p = C.propState(acc, [res('1', -300, T0), res('2', -250, T0 + day), res('3', -100, T0 + day + H)], S, T0 + day + 2 * H, []);
  near(p.bal, 9350); near(p.dLoss, 350); near(p.dLeft, 150); near(p.dPct, 70); assert.equal(p.dLvl, 'warn');
  near(p.tLoss, 650); near(p.tLeft, 350); assert.equal(p.dTrades, 3); assert.equal(p.events.length, 0);
  const b = C.propState(acc, [res('1', -300, T0), res('2', -200, T0 + H)], S, T0 + 2 * H, []);
  assert.equal(b.dLvl, 'breach'); assert.deepEqual(b.events.map(e => e.type), ['daily']);
});

test('the daily limit resets at midnight of the server, not of the user', () => {
  const eve = Date.UTC(2026, 2, 16, 22, 30), late = Date.UTC(2026, 2, 16, 23, 30); // 23:30 and 00:30 in Berlin
  near(C.propState(acc, [res('1', -300, eve)], S, late, []).dLoss, 0);
  assert.equal(C.propState(acc, [], S, eve, []).nextReset, Date.UTC(2026, 2, 16, 23));
});

test('drawdown is measured from the peak', () => {
  const pts = C.curve([1, 2, -1, -1.5, 1].map((r, i) => res(String(i), r * 50, T0 + i * H)), 'R');
  const d = C.ddInfo(pts, T0 + 9 * H);
  near(d.maxDD, 2.5); near(d.cur, 1.5);
});

test('summary: win rate skips breakeven, expectancy and profit factor', () => {
  const s = C.summary([100, -50, 0, 50].map((v, i) => res(String(i), v, T0 + i * H)), 'net');
  near(s.wr, 200 / 3); near(s.expR, 0.5); near(s.pf, 3); near(s.total, 100);
});

test('backtest: R from prices, drawdown and the honest verdict', () => {
  near(C.btR('short', 100, 110, 80), 2); assert.equal(C.btR('long', 100, 100, 120), null);
  const s = C.btStats([1, -1, -1, 2]);
  near(s.total, 1); near(s.maxDD, 2); assert.equal(s.maxLoss, 2); assert.equal(s.ddRecover, 4); assert.equal(s.verdict, 'early');
  assert.equal(C.btStats(Array.from({ length: 40 }, (_, i) => (i % 2 ? 1.05 : -1))).verdict, 'unproven');
  assert.equal(C.btStats(Array.from({ length: 40 }, (_, i) => (i % 4 ? 1 : -1))).verdict, 'edge');
});

test('periods and weeks use the time zone of the user', () => {
  const sunNight = Date.UTC(2026, 2, 15, 20); // Monday 01:00 at UTC+5
  assert.equal(C.dayKeyLocal(sunNight, 5), '2026-03-16');
  assert.equal(C.weekKey(sunNight, 5), Date.UTC(2026, 2, 16));
  assert.deepEqual(C.periodRange('month', null, null, sunNight, 5), { from: Date.UTC(2026, 1, 28, 19), to: Date.UTC(2026, 2, 31, 19) });
});
