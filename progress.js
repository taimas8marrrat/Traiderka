/* Traiderka: My progress. Process first (plan, stop loss, risk limit, daily stop, journal), honest results with sample size,
   this month vs last month on discipline and drawdown only, a calm pause after a losing run, and a private share card.
   No leaderboards, no streak rewards, no celebrations. Everything is computed on this device and nothing is sent. */
(function () {
  'use strict';
  const TJ = window.TJ, C = TJ.C, S = TJ.S, A = TJ.act, esc = TJ.esc, toast = TJ.toast;
  const { rf, money } = TJ;
  const DAY = 86400000, MOVED_SL = 'er1', SL_SLACK = 1.1;
  const t_ = s => (window.TJLang && TJLang.t ? TJLang.t(s) : s);
  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    del: k => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  const K18 = 'traiderka-18', KTILT = 'traiderka-tilt';
  const off = () => S.settings.tzOffset;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pct = (a, b) => (b > 0 ? (a / b) * 100 : null);
  const pc = v => (v == null ? '—' : Math.round(v) + '%');

  /* ---------- data ---------- */
  const live = () => { const act = new Set(S.accounts.filter(a => !a.archived).map(a => a.id)); return S.all.filter(x => act.has(x.t.accountId)); };
  function monthStart(ms, add) {
    const p = C.localParts(ms, off());
    return Date.UTC(p.y, p.m - 1 + (add || 0), 1) - off() * 3600000;
  }
  const monthLabel = ms => { const p = C.localParts(ms, off()); return `${MON[p.m - 1]} ${p.y}`; };

  /* Process and result for trades entered in [from, to). */
  function measure(all, from, to) {
    const list = all.filter(x => x.t.entryTime >= from && x.t.entryTime < to);
    const done = list.filter(C.isDone).sort(C.byExit);
    const marked = list.filter(x => (x.t.plan || '') !== ''), yes = marked.filter(x => x.t.plan === 'yes');
    const slOk = done.filter(x => x.c.R >= -SL_SLACK - 1e-9 && x.t.errorId !== MOVED_SL);
    const withRisk = list.filter(x => x.c.riskPct > 0), riskOk = withRisk.filter(x => !(x.rk && x.rk.overLimit));
    const full = list.filter(x => x.t.setupId && (x.t.plan || '') !== '');
    const lim = S.settings.maxLossDayR, days = new Map();
    done.forEach(x => { const k = C.dayKeyLocal(x.t.exitTime, off()); days.set(k, (days.get(k) || 0) + x.c.R); });
    const dayOk = lim > 0 ? [...days.values()].filter(r => r >= -lim - 1e-9).length : null;
    const pts = done.length ? C.curve(done, 'R') : null;
    const sm = C.summary(done, 'net');
    const wR = done.filter(x => x.c.net > 0).map(x => x.c.R), lR = done.filter(x => x.c.net < 0).map(x => x.c.R);
    const avg = a => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null);
    const fees = new Map();
    done.forEach(x => { const cur = (S.accMap.get(x.t.accountId) || {}).currency || 'USD'; fees.set(cur, (fees.get(cur) || 0) + (x.t.commission || 0) + (x.t.swap || 0)); });
    return {
      n: list.length, closed: done.length,
      plan: { v: pct(yes.length, marked.length), a: yes.length, b: marked.length },
      sl: { v: pct(slOk.length, done.length), a: slOk.length, b: done.length },
      risk: { v: pct(riskOk.length, withRisk.length), a: riskOk.length, b: withRisk.length },
      days: { v: dayOk == null ? null : pct(dayOk, days.size), a: dayOk, b: days.size, off: !(lim > 0) },
      journal: { v: pct(full.length, list.length), a: full.length, b: list.length },
      dd: pts ? C.ddInfo(pts, Date.now()).maxDD : null,
      sm, avgWinR: avg(wR), avgLossR: avg(lR), fees
    };
  }

  /* ---------- screen ---------- */
  S.progPer = 'this';
  const PROC = [
    ['plan', 'Trades by plan', 'Marked "Followed your plan: yes" at entry.'],
    ['sl', 'Stop loss kept', 'Loss no bigger than 1.1R and no "Moved SL" tag.'],
    ['risk', 'Risk within limit', 'Risk per trade at or below the account limit.'],
    ['days', 'Daily loss stop kept', 'Days that did not go past your daily loss stop.'],
    ['journal', 'Journal complete', 'Trade has a setup and a plan mark.']
  ];
  /* Change vs last month as shown on screen, with an arrow and a sign so color is never the only cue. */
  function delta(cur, prev, lowerBetter, unit) {
    if (cur == null || prev == null) return 'No data to compare';
    const d = Math.round((cur - prev) * (unit === 'R' ? 10 : 1)) / (unit === 'R' ? 10 : 1);
    if (Math.abs(d) < (unit === 'R' ? 0.05 : 0.5)) return 'Same as last month';
    const better = lowerBetter ? d < 0 : d > 0;
    const v = (d > 0 ? '+' : '−') + Math.abs(d).toFixed(unit === 'R' ? 1 : 0) + (unit === 'R' ? 'R' : ' pts');
    return `${better ? '↑' : '↓'} ${v} vs last month, ${better ? 'better' : 'worse'}`;
  }
  function tile(label, val, sub, sub2, hint) {
    return `<div class="tile pg"><span class="lb"><span>${esc(label)}</span></span><span class="v num">${esc(val)}</span><span class="sub">${esc(sub)}</span><span class="sub pg-d">${esc(sub2)}</span><span class="sub pg-h">${esc(hint)}</span></div>`;
  }
  function chart(all) {
    const now = Date.now(), cols = [];
    for (let i = 5; i >= 0; i--) { const a = monthStart(now, -i), b = monthStart(now, -i + 1), m = measure(all, a, b); cols.push({ l: MON[C.localParts(a + DAY, off()).m - 1], v: m.plan.v, b: m.plan.b }); }
    const W = 600, H = 220, L = 44, B = 30, T = 14, cw = (W - L - 8) / 6, y = v => T + (1 - v / 100) * (H - T - B);
    let g = `<svg viewBox="0 0 ${W} ${H}" class="pg-chart" role="img" aria-label="Trades by plan, percent of marked trades, last 6 months">`;
    [0, 50, 100].forEach(v => { g += `<line x1="${L}" x2="${W - 4}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" fill="var(--mut)" font-size="12">${v}%</text>`; });
    cols.forEach((c, i) => {
      const x = L + i * cw + cw * 0.2, w = cw * 0.6;
      if (c.v != null) g += `<rect x="${x}" y="${y(c.v)}" width="${w}" height="${Math.max(1, y(0) - y(c.v))}" rx="6" fill="var(--acc)" opacity="${i === 5 ? 1 : 0.55}"/><text x="${x + w / 2}" y="${y(c.v) - 6}" text-anchor="middle" fill="var(--tx)" font-size="13" font-weight="700">${Math.round(c.v)}%</text>`;
      else g += `<text x="${x + w / 2}" y="${y(0) - 8}" text-anchor="middle" fill="var(--mut)" font-size="13">—</text>`;
      g += `<text x="${x + w / 2}" y="${H - 10}" text-anchor="middle" fill="var(--mut)" font-size="12">${c.l}</text>`;
    });
    return g + '</svg>';
  }
  function progressView() {
    if (!S.accounts.length) return `<section class="card"><div class="empty"><b>Start with an account</b>Add a Prop or Broker account, then the assets you trade on it. Then log your first trade.<div style="margin-top:14px"><button class="btn primary" data-act="new-account">Add account</button></div></div></section>`;
    const all = live(), now = Date.now(), m0 = monthStart(now), m1 = monthStart(now, -1), mN = monthStart(now, 1);
    const cur = measure(all, m0, mN), prev = measure(all, m1, m0);
    let h = `<section class="verdict pg-top"><div class="kicker">My progress</div><h1>${pc(cur.plan.v)}</h1><p>${cur.plan.b ? 'of this month’s trades followed your plan' : 'Mark "Followed your plan" in the trade form to see this'}</p>
      <div class="pg-act"><button class="btn primary" data-act="prog-share">Share progress</button></div></section>`;
    h += `<section><div class="hd pg-hd"><h2 class="sh">Discipline, ${esc(monthLabel(now))}</h2><span class="mut">Compared with yourself only</span></div><div class="tiles">`;
    PROC.forEach(([k, label, hint]) => {
      const c = cur[k], p = prev[k];
      const sub = k === 'days' && c.off ? 'Set a daily loss stop in Settings' : c.b ? `${c.a} of ${c.b} ${k === 'days' ? 'days' : 'trades'}` : 'No trades yet';
      h += tile(label, pc(c.v), sub, k === 'days' && c.off ? '' : delta(c.v, p.v, false), hint);
    });
    h += tile('Max drawdown', cur.dd == null ? '—' : (cur.dd >= 0.05 ? '−' : '') + cur.dd.toFixed(1) + 'R', 'In R, closed trades this month', delta(cur.dd == null ? null : -cur.dd, prev.dd == null ? null : -prev.dd, false, 'R'), 'From the highest point of the month to the lowest after it.');
    h += '</div></section>';
    h += `<section class="card"><div class="hd"><h2>Trades by plan</h2><span class="mut">% of marked trades · last 6 months</span></div>${chart(all)}</section>`;
    // results
    const per = S.progPer, r = per === 'last' ? prev : per === 'all' ? measure(all, 0, Infinity) : cur;
    const sm = r.sm, min = S.settings.minSample, ccy = [...r.fees.keys()];
    const fees = ccy.length ? ccy.map(c => money(-r.fees.get(c), c)).join(' · ') : '—';
    const row = (l, v, note) => `<tr style="cursor:default"><td>${esc(l)}</td><td class="r num"><b>${v}</b></td><td class="mut">${esc(note || '')}</td></tr>`;
    h += `<section class="card"><div class="hd"><h2>Results</h2><div class="seg" role="group" aria-label="Period">${[['this', 'This month'], ['last', 'Last month'], ['all', 'All time']].map(([v, l]) => `<button data-act="prog-per" data-v="${v}" aria-pressed="${per === v}">${l}</button>`).join('')}</div></div>
      <p class="pg-n"><b>Based on ${sm.n} closed trade${sm.n === 1 ? '' : 's'}.</b>${sm.n < min ? ` <span class="pill warn">Little data, the conclusion is unreliable</span>` : ''}</p>
      <div class="tblw"><table class="pg-res"><tbody>
      ${row('Win rate', sm.wr == null ? '—' : Math.round(sm.wr) + '%', sm.wins + sm.losses ? `${sm.wins} win${sm.wins === 1 ? '' : 's'}, ${sm.losses} loss${sm.losses === 1 ? '' : 'es'}` : '')}
      ${row('Average win', r.avgWinR == null ? '—' : rf(r.avgWinR), 'Per winning trade, in R')}
      ${row('Average loss', r.avgLossR == null ? '—' : rf(r.avgLossR), 'Per losing trade, in R')}
      ${row('Expectancy', sm.expR == null ? '—' : rf(sm.expR), 'Average result per trade, in R')}
      ${row('Max drawdown', r.dd == null ? '—' : (r.dd >= 0.05 ? '−' : '') + r.dd.toFixed(1) + 'R', 'In R')}
      ${row('Commission and swap', fees, 'Already included in the results')}
      </tbody></table></div><p class="hint">Win rate alone says little. Read it with the average win and loss. Results are after commission and swap.</p></section>`;
    h += `<section class="card pg-priv"><div class="hd"><h2>Privacy</h2></div><p>Your data stays in this browser. Nothing is sent anywhere. No broker is connected.</p><div class="pg-act"><button class="btn danger" data-act="wipe-all">Delete all data</button></div></section>`;
    h += '<p class="advice-note">This is analytics of your trades, not a recommendation. For adults 18+. Most day traders lose money. Trade only what you can afford to lose.</p>';
    return h;
  }
  TJ.VIEWS.progress = progressView;
  A['prog-per'] = el => { S.progPer = el.dataset.v; TJ.render(); };

  /* ---------- first-run warning (18+) ---------- */
  TJ.progressDashHtml = () => (ls.get(K18) ? '' : `<section class="card warn18"><div><b>For adults 18+</b><p>Most day traders lose money. Trade only what you can afford to lose.</p></div><button class="btn" data-act="ack-18">I understand</button></section>`);
  A['ack-18'] = () => { ls.set(K18, '1'); TJ.render(); };
  TJ.progressReset = () => { ls.del(K18); ls.del(KTILT); };

  /* ---------- tilt pause ---------- */
  function tiltState() {
    const s = S.settings, key = C.dayKeyLocal(Date.now(), off());
    const today = live().filter(x => C.isDone(x) && C.dayKeyLocal(x.t.exitTime, off()) === key).sort(C.byExit);
    let run = 0;
    for (let i = today.length - 1; i >= 0 && today[i].c.net < 0; i--) run++;
    const r = today.reduce((q, x) => q + (x.c.R || 0), 0);
    const stop = s.maxLossDayR > 0 && r <= -s.maxLossDayR + 1e-9;
    const losses = s.tiltLosses > 0 && run >= s.tiltLosses;
    return { on: stop || losses, stop, run, r, id: `${key}|${stop ? 'stop' : run}` };
  }
  const readTilt = () => { try { return JSON.parse(ls.get(KTILT)) || {}; } catch (e) { return {}; } };
  const hhmm = ms => { const p = C.localParts(ms, off()); return `${String(p.h).padStart(2, '0')}:${String(p.mi).padStart(2, '0')}`; };
  function planList() {
    const su = S.settings.setups.filter(x => !x.archived && (x.rules || []).length);
    if (!su.length) return '<p class="mut">Your setups have no entry rules yet. Add them on the Setups screen.</p>';
    return su.map(x => `<h3 class="sh">${esc(x.name)}</h3><ul class="rules-l">${x.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>`).join('');
  }
  const prevNew = A['new-trade'];
  A['new-trade'] = (el, e) => {
    if (S.route === 'bt') return prevNew && prevNew(el, e);
    const s = S.settings, st = readTilt(), now = Date.now();
    if (s.tiltLockMin > 0 && st.until > now) {
      TJ.modal(`<div class="mh"><h2>Paused</h2><button class="btn ghost sm" data-act="close-modal">Close</button></div><p class="pg-calm">Add trade is paused until ${hhmm(st.until)}, as you set in Settings.</p><p class="mut">You can turn the lock off in Settings, Discipline.</p>${planList()}<div class="mf"><button class="btn primary" data-act="close-modal">OK</button></div>`);
      return;
    }
    const ts = tiltState();
    if (!ts.on || st.id === ts.id) return prevNew && prevNew(el, e);
    const lock = s.tiltLockMin > 0;
    const until = lock ? now + s.tiltLockMin * 60000 : 0;
    ls.set(KTILT, JSON.stringify({ id: ts.id, until }));
    const why = ts.stop ? `The daily loss stop is reached: ${rf(ts.r)}.` : `${ts.run} losses in a row today.`;
    const m = TJ.modal(`<div class="mh"><h2>Time for a pause</h2><button class="btn ghost sm" data-act="close-modal">Close</button></div>
      <p class="pg-calm">${esc(why)}</p><p>A short break and a look at your plan help more than the next trade.</p>
      ${lock ? `<p class="mut">Add trade is paused until ${hhmm(until)}, as you set in Settings.</p>` : ''}
      <h3 class="sh">Your plan</h3>${planList()}
      <div class="mf">${lock ? '<button class="btn primary" data-act="close-modal">OK</button>' : '<button class="btn" id="tl-go">Continue to the form</button><button class="btn primary" data-act="close-modal">Take a pause</button>'}</div>`, { noFocus: true });
    const go = m.el.querySelector('#tl-go');
    if (go) go.addEventListener('click', () => { m.close(); if (prevNew) prevNew(el, e); });
  };

  /* ---------- share card ---------- */
  const CW = 1080, CH = 1080, FONT = '"Inter","Segoe UI",Helvetica,Arial,sans-serif';
  function shareLines() {
    const all = live(), now = Date.now(), from = now - 30 * DAY, m = measure(all, from, now + 1), out = [];
    const overs = all.filter(x => x.rk && x.rk.overLimit).map(x => x.t.entryTime);
    const first = all.length ? Math.min(...all.map(x => x.t.entryTime)) : null;
    if (first != null) {
      const since = overs.length ? Math.max(...overs) : first;
      const d = Math.min(30, Math.floor((now - since) / DAY));
      if (d >= 1) out.push({ id: 'norisk', text: `${d} day${d === 1 ? '' : 's'} without breaking the risk limit` });
    }
    if (m.plan.b) out.push({ id: 'plan', text: `${Math.round(m.plan.v)}% of trades by plan` });
    if (m.risk.b) out.push({ id: 'risk', text: `${Math.round(m.risk.v)}% of trades within the risk limit` });
    if (m.sl.b) out.push({ id: 'sl', text: `Stop loss kept in ${Math.round(m.sl.v)}% of trades` });
    if (!m.days.off && m.days.b) out.push({ id: 'days', text: `Daily loss stop kept ${m.days.a} of ${m.days.b} days` });
    if (m.journal.b) out.push({ id: 'journal', text: `Journal complete for ${Math.round(m.journal.v)}% of trades` });
    return { lines: out, n: m.n };
  }
  function wrapText(g, text, maxW) {
    const words = text.split(' '), rows = [];
    let line = '';
    words.forEach(w => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { rows.push(line); line = w; } else line = t; });
    if (line) rows.push(line);
    return rows;
  }
  function drawCard(cv, picked, n, nick) {
    const g = cv.getContext('2d'), M = 90;
    cv.width = CW; cv.height = CH;
    g.fillStyle = '#07080a'; g.fillRect(0, 0, CW, CH);
    g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 1;
    for (let x = 0; x < CW; x += 64) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, CH); g.stroke(); }
    for (let y = 0; y < CH; y += 64) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(CW, y + 0.5); g.stroke(); }
    g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    g.fillStyle = '#3b82f6'; g.font = `700 30px ${FONT}`;
    g.fillText(t_('MY TRADING PROCESS').toUpperCase(), M, M + 40);
    g.fillStyle = '#a1a1ab'; g.font = `500 30px ${FONT}`;
    g.fillText(t_(`Last 30 days · ${n} trades`), M, M + 90);
    let y = M + 210;
    if (!picked.length) { g.fillStyle = '#a1a1ab'; g.font = `600 44px ${FONT}`; g.fillText(t_('Nothing selected'), M, y); }
    picked.forEach(p => {
      g.font = `800 58px ${FONT}`;
      const rows = wrapText(g, t_(p.text), CW - M * 2 - 50);
      g.fillStyle = '#3b82f6'; g.beginPath(); g.arc(M + 12, y - 20, 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff';
      rows.forEach((r, i) => g.fillText(r, M + 50, y + i * 68));
      y += rows.length * 68 + 44;
    });
    g.fillStyle = '#a1a1ab'; g.font = `500 26px ${FONT}`;
    g.fillText(t_('Analytics of my own trades. Not a recommendation.'), M, CH - M - 50);
    g.fillStyle = '#fff'; g.font = `700 30px ${FONT}`;
    g.fillText(nick ? nick + ' · Traiderka' : 'Traiderka', M, CH - M);
  }
  A['prog-share'] = () => {
    const { lines, n } = shareLines();
    if (!lines.length) { toast('Log a few trades first. The card shows your process.'); return; }
    const m = TJ.modal(`<div class="mh"><h2>Share progress</h2><button class="btn ghost sm" data-act="close-modal">Close</button></div>
      <p class="mut" style="margin-top:0">Private by default. Pick what to show. No amounts, balance, tickers or name unless you add them. The image is made on this device. Nothing is posted.</p>
      <div class="pg-picks">${lines.map(l => `<label class="chk"><input type="checkbox" data-pick="${l.id}"> <span>${esc(l.text)}</span></label>`).join('')}</div>
      <div class="form"><div class="field full"><label for="pg-nick">Name or nickname (optional)</label><input id="pg-nick" maxlength="30" autocomplete="off" placeholder="Leave empty to stay anonymous"></div></div>
      <div class="pg-prevh"><b>This is what others will see</b><button class="btn ghost sm" id="pg-hide">Hide all</button></div>
      <img id="pg-img" alt="Share card preview" class="pg-img">
      <div class="mf"><button class="btn" data-act="close-modal">Close</button><button class="btn" id="pg-send" hidden>Share</button><button class="btn primary" id="pg-save">Save image</button></div>`, { wide: true, noFocus: true });
    const q = s => m.el.querySelector(s), cv = document.createElement('canvas');
    const picked = () => lines.filter(l => q(`[data-pick="${l.id}"]`).checked);
    const redraw = () => { const p = picked(); drawCard(cv, p, n, q('#pg-nick').value.trim().slice(0, 30)); q('#pg-img').src = cv.toDataURL('image/png'); q('#pg-save').disabled = !p.length; q('#pg-send').disabled = !p.length; };
    m.el.addEventListener('change', redraw); q('#pg-nick').addEventListener('input', redraw);
    q('#pg-hide').addEventListener('click', () => { m.el.querySelectorAll('[data-pick]').forEach(c => { c.checked = false; }); q('#pg-nick').value = ''; redraw(); });
    const blob = () => new Promise(res => cv.toBlob(res, 'image/png'));
    q('#pg-save').addEventListener('click', async () => {
      if (!TJ.downloads) { toast('Saving is unavailable here. Press and hold the image to save it.'); return; }
      const b = await blob();
      if (!b) { toast('Could not build the image.'); return; }
      try { await TJ.downloads.save({ filename: 'traiderka-progress.png', data: b }); toast('Image saved'); } catch (e) { if (!e || e.code !== 'declined') toast('Could not save the image.'); }
    });
    if (navigator.canShare && window.File) {
      const sb = q('#pg-send'); sb.hidden = false;
      sb.addEventListener('click', async () => {
        const b = await blob(); if (!b) return;
        const f = new File([b], 'traiderka-progress.png', { type: 'image/png' });
        if (!navigator.canShare({ files: [f] })) { toast('Sharing is unavailable here. Save the image instead.'); return; }
        try { await navigator.share({ files: [f] }); } catch (e) { /* cancelled */ }
      });
    }
    redraw();
  };
})();
