/* Traiderka: weekly review. Guess first, then see the numbers (retrieval and self-calibration), then write one focus for next week.
   One review per calendar week (Monday to Sunday, your time zone), saved as a 'review' doc so it travels with backups. */
(function () {
  'use strict';
  const TJ = window.TJ, C = TJ.C, S = TJ.S, A = TJ.act, esc = TJ.esc, toast = TJ.toast;
  const { rf } = TJ;
  const WEEK = 7 * 86400000;
  const off = () => S.settings.tzOffset;
  const fmtDay = ms => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const reviews = () => (S.reviews || []).slice().sort((a, b) => b.week - a.week);
  const reviewOf = wk => (S.reviews || []).find(r => r.week === wk);

  /* The week to review: last week. Its start in local-midnight UTC ms (as C.weekKey returns) and its closed live trades. */
  function lastWeek() {
    const thisWk = C.weekKey(Date.now(), off()), wk = thisWk - WEEK;
    const active = new Set(S.accounts.filter(a => !a.archived).map(a => a.id));
    const list = S.all.filter(x => active.has(x.t.accountId) && x.t.status === 'closed' && C.weekKey(x.t.exitTime, off()) === wk).sort((a, b) => a.t.exitTime - b.t.exitTime);
    return { wk, list };
  }
  /* What actually happened that week. */
  function actual(list) {
    const r = list.reduce((s, x) => s + (x.c.R || 0), 0);
    const ec = C.errorCost(list), worst = ec.rows.find(o => o.sumR < 0);
    const bySetup = [...C.groupBy(list.filter(x => x.t.setupId), x => x.t.setupId).entries()].map(([id, a]) => ({ id, r: a.reduce((s, x) => s + (x.c.R || 0), 0), n: a.length })).sort((a, b) => b.r - a.r);
    const best = bySetup.find(o => o.r > 0);
    return { r, n: list.length, err: worst ? worst.id : '', errR: worst ? worst.sumR : 0, setup: best ? best.id : '', setupR: best ? best.r : 0 };
  }

  /* Dashboard: an invitation card for last week, and the focus you wrote, shown all this week. */
  TJ.reviewHtml = function () {
    if (!S.accounts.length) return '';
    const { wk, list } = lastWeek(), done = reviewOf(wk);
    let h = '';
    if (done && done.lesson) h += `<section class="card focus"><div class="kicker">Your focus this week</div><p class="focus-t">${esc(done.lesson)}</p></section>`;
    else if (!done && list.length) h += `<section class="card review-cta"><div><b>Weekly review</b><div class="mut">${list.length} trade${list.length === 1 ? '' : 's'} last week. Guess first, then see the numbers. About 2 minutes.</div></div><button class="btn primary" data-act="review-open">Start</button></section>`;
    return h;
  };

  function opts(list, cur, none) { return `<option value="">${none}</option>` + list.filter(x => !x.archived).map(x => `<option value="${esc(x.id)}"${x.id === cur ? ' selected' : ''}>${esc(x.name)}</option>`).join(''); }

  A['review-open'] = () => {
    const { wk, list } = lastWeek();
    if (!list.length) { toast('No closed trades last week.'); return; }
    const range = `${fmtDay(wk)} – ${fmtDay(wk + 6 * 86400000)}`;
    const m = TJ.modal(`<div class="mh"><h2>Weekly review</h2><button class="btn ghost sm" data-act="close-modal">Close</button></div>
      <div id="rv-body"><p class="mut" style="margin-top:0">${esc(range)}. Answer from memory first. Guessing before you look is what makes the numbers stick.</p>
      <div class="form">
        <div class="field full"><label for="rv-r">Your result last week, in R</label><input id="rv-r" class="num" inputmode="decimal" autocomplete="off" placeholder="For example −1.5 or 3"></div>
        <div class="field full"><label for="rv-err">Your costliest mistake</label><select id="rv-err">${opts(S.settings.errors, '', 'No mistakes')}</select></div>
        <div class="field full"><label for="rv-su">Your best setup</label><select id="rv-su">${opts(S.settings.setups, '', 'No winning setup')}</select></div>
      </div></div>
      <div class="mf" id="rv-mf"><button class="btn primary" id="rv-go">Show the numbers</button></div>`, { wide: true, noFocus: false });
    const q = s => m.el.querySelector(s);
    q('#rv-go').addEventListener('click', () => {
      const raw = q('#rv-r').value.trim().replace(',', '.').replace('−', '-');
      const pr = raw === '' ? null : Number(raw);
      if (raw !== '' && !isFinite(pr)) { toast('Enter a number of R, or leave it empty.'); return; }
      const guess = { r: pr, err: q('#rv-err').value, setup: q('#rv-su').value }, a = actual(list);
      const rOk = pr != null && Math.abs(pr - a.r) <= Math.max(1, Math.abs(a.r) * 0.25);
      const row = (label, g, f, ok) => `<tr style="cursor:default"><td><b>${label}</b><br>${ok ? '<span class="pill ok">Match</span>' : '<span class="pill warn">Different</span>'}</td><td data-l="Your guess">${g}</td><td data-l="The numbers">${f}</td></tr>`;
      const hits = [rOk, guess.err === a.err, guess.setup === a.setup].filter(Boolean).length;
      const past = reviews().filter(r => r.hits != null), avg = past.length ? past.reduce((s, r) => s + r.hits, 0) / past.length : null;
      q('#rv-body').innerHTML = `<p style="margin-top:0"><b>${hits} of 3 match.</b> ${hits === 3 ? 'You see your week clearly.' : 'A gap is useful: it shows what to watch more closely.'}${avg != null ? ` Your average so far: ${avg.toFixed(1)} of 3.` : ''}</p>
        <div class="tblw"><table class="ct"><thead><tr><th class="nosort"></th><th class="nosort">Your guess</th><th class="nosort">The numbers</th></tr></thead><tbody>
        ${row('Result', pr == null ? '—' : rf(pr), `${rf(a.r)} over ${a.n} trade${a.n === 1 ? '' : 's'}`, rOk)}
        ${row('Costliest mistake', esc(guess.err ? TJ.errorName(guess.err) : 'No mistakes'), esc(a.err ? `${TJ.errorName(a.err)}, ${rf(a.errR)}` : 'No error tags'), guess.err === a.err)}
        ${row('Best setup', esc(guess.setup ? TJ.setupName(guess.setup) : 'No winning setup'), esc(a.setup ? `${TJ.setupName(a.setup)}, ${rf(a.setupR)}` : 'No winning setup'), guess.setup === a.setup)}
        </tbody></table></div>
        <div class="field full" style="margin-top:14px"><label for="rv-l">One focus for this week</label><input id="rv-l" maxlength="200" autocomplete="off" placeholder="If 2 losses in a row, then I stop for the day"><span class="hint">An "if…, then…" sentence works best. It shows on your dashboard all week.</span></div>`;
      q('#rv-mf').innerHTML = '<button class="btn primary" id="rv-save">Save review</button>';
      q('#rv-save').addEventListener('click', async () => {
        const doc = { kind: 'review', id: 'rv_' + wk, week: wk, predR: pr, predErr: guess.err, predSetup: guess.setup, actR: Math.round(a.r * 100) / 100, actErr: a.err, actSetup: a.setup, hits, lesson: q('#rv-l').value.trim().slice(0, 200), createdAt: Date.now() };
        if (await TJ.put(doc)) { TJ.closeTop(); toast('Review saved'); }
      });
      const l = q('#rv-l'); if (l) l.focus();
    });
  };
})();

/* Rule recall: before trading, recall one setup's entry rules from memory, then reveal and self-check.
   Spaced repetition (Leitner boxes): remembered moves the setup to a longer gap (1, 3, 7, 14 days), missed brings it back tomorrow.
   Kept on this device in localStorage. Skippable for the day; nothing is locked or lost. */
(function () {
  'use strict';
  const TJ = window.TJ, S = TJ.S, A = TJ.act, esc = TJ.esc, C = TJ.C;
  const KEY = 'traiderka-recall', GAPS = [1, 3, 7, 14];
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* ignore */ } };
  const today = () => C.dayKeyLocal(Date.now(), S.settings.tzOffset);
  const addDays = (key, n) => { const d = new Date(key + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  let open = false;

  function dueSetup() {
    const st = load(), t = today();
    if (st._day === t) return null;
    const withRules = S.settings.setups.filter(s => !s.archived && (s.rules || []).length);
    const due = withRules.filter(s => !st[s.id] || st[s.id].due <= t);
    if (!due.length) return null;
    const used = id => S.all.filter(x => x.t.setupId === id).length;
    return due.sort((a, b) => ((st[a.id] || {}).box || 0) - ((st[b.id] || {}).box || 0) || used(b.id) - used(a.id))[0];
  }
  TJ.recallHtml = function () {
    if (!S.accounts.length) return '';
    const s = dueSetup();
    if (!s) return '';
    const n = s.rules.length;
    if (!open) return `<section class="card review-cta"><div><b>Before you trade: ${esc(s.name)}</b><div class="mut">Recall its ${n} entry rule${n === 1 ? '' : 's'} from memory, then check. 30 seconds.</div></div><div style="display:flex;gap:8px"><button class="btn ghost" data-act="recall-skip">Not today</button><button class="btn primary" data-act="recall-show" data-id="${esc(s.id)}">Show rules</button></div></section>`;
    return `<section class="card"><div class="hd"><h2>${esc(s.name)}: entry rules</h2></div><ol class="rules-l">${s.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" data-act="recall-res" data-id="${esc(s.id)}" data-ok="0">Missed some</button><button class="btn primary" data-act="recall-res" data-id="${esc(s.id)}" data-ok="1">Remembered all</button></div></section>`;
  };
  A['recall-show'] = () => { open = true; TJ.render(); };
  A['recall-skip'] = () => { const st = load(); st._day = today(); save(st); open = false; TJ.render(); };
  A['recall-res'] = el => {
    const st = load(), id = el.dataset.id, ok = el.dataset.ok === '1', t = today();
    const box = ok ? Math.min(GAPS.length - 1, ((st[id] || {}).box ?? -1) + 1) : 0;
    st[id] = { box, due: addDays(t, ok ? GAPS[box] : 1) };
    st._day = t; save(st); open = false;
    TJ.toast(ok ? `Good. ${GAPS[box] === 1 ? 'Again tomorrow' : `Again in ${GAPS[box]} days`}.` : 'Fine. It comes back tomorrow.');
    TJ.render();
  };
})();
