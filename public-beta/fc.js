/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Funding forecast (route 'forecast'). Reads window.FCD from fc_data.js:
// opportunity_model_20261219.json and radar_page/calls.js (Element Ventures model, 19 Dec 2026). Public Beta 1.0
window.FC = window.FC || { stream: 'Space', sel: null, year: 2027, watch: {} };
FC.watch = FC.watch || {};
(function () {
  const D = window.FCD; if (!D) return;
  const tot = D.shift.reduce((a, s) => a + s[2], 0), big = D.shift.slice().sort((a, b) => b[2] - a[2]);
  const sn = n => (D.d.find(x => x.n === n) || {}).s || n;
  window.FC_SHIFT = {
    value_b: Math.round(tot / 100) / 10,
    sentence: `To reach the 70% Canadian share target, about C$${(tot / 1000).toFixed(1)}B of the defence and space awards forecast for FY2027-28 to FY2030-31 (middle case) must move from foreign-controlled to Canadian-controlled firms, most of it in ${big[0][0].toLowerCase()} (C$${(big[0][2] / 1000).toFixed(1)}B) and in ${big[1][0].toLowerCase()} (C$${(big[1][2] / 1000).toFixed(1)}B).`
  };
})();

// Does the spend make sense? Element Ventures' objective-fit reading per technology stream.
// ca (70%) is the Defence Industrial Strategy target named in the brief; the other lines are Element Ventures thresholds.
window.FC_FIT = {
  ca: 0.70,        // Canadian-controlled share of award value the strategy targets
  sole: 0.50,      // sole-source share of value at or above this is an incumbent signal
  hhi: 0.25,       // Herfindahl-Hirschman index at or above this (a concentrated field) is an incumbent signal
  rewin: 0.50,     // share of C$1M+ contracts followed by a new award to the same firm: incumbent signal
  signals: 2,      // this many incumbent signals failing reads as "funds the incumbent"
  growth: 1.5      // Canadian-controlled firms needing more than this multiple of today's take to reach 70% reads as a gap
};

function fcFit(S) {
  const T = FC_FIT, pct = x => Math.round(x * 100) + '%';
  const money = m => m >= 1000 ? `C$${(m / 1000).toFixed(1)}B` : `C$${m >= 10 ? Math.round(m) : m.toFixed(1)}M`;
  const floor = T.ca / T.growth, mult = S.ca > 0 ? T.ca / S.ca : null;
  const hh = S.hh == null ? null : (S.hh < T.hhi && S.hh.toFixed(2) === T.hhi.toFixed(2)) ? S.hh.toFixed(3) : S.hh.toFixed(2);
  const tests = [
    { k: 'ca', name: 'Canadian share', st: S.ca == null ? 'none' : S.ca >= T.ca ? 'pass' : 'fail', fig: S.ca == null ? '' : `${pct(S.ca)} vs ${pct(T.ca)}` },
    { k: 'sole', name: 'Sole-source', st: S.nc == null ? 'none' : S.nc >= T.sole ? 'fail' : 'pass', fig: S.nc == null ? '' : `${pct(S.nc)} of value`, v: S.nc, line: T.sole,
      say: `${pct(S.nc)} of value is sole-sourced`, flip: `sole-source under ${pct(T.sole)} (now ${pct(S.nc)})`, rise: `sole-source rises to ${pct(T.sole)} (now ${pct(S.nc)})` },
    { k: 'hhi', name: 'Concentration', st: S.hh == null ? 'none' : S.hh >= T.hhi ? 'fail' : 'pass', fig: hh == null ? '' : `HHI ${hh}`, v: S.hh, line: T.hhi,
      say: `the field is concentrated (HHI ${hh})`, flip: `HHI under ${T.hhi.toFixed(2)} (now ${hh})`, rise: `HHI rises to ${T.hhi.toFixed(2)} (now ${hh})` },
    { k: 'rewin', name: 'Same firm again', st: S.ret == null ? 'none' : S.ret >= T.rewin ? 'fail' : 'pass', fig: S.ret == null ? '' : `${pct(S.ret)} re-won`, v: S.ret, line: T.rewin,
      say: `${pct(S.ret)} of C$1M+ contracts went back to the same firm`, flip: `re-wins under ${pct(T.rewin)} (now ${pct(S.ret)})`, rise: `re-wins rise to ${pct(T.rewin)} (now ${pct(S.ret)})` },
    { k: 'cap', name: 'Capacity', st: 'none' },
    { k: 'cost', name: 'Should-cost', st: 'none' },
    { k: 'time', name: 'Timing', st: 'none' }
  ];
  const inc = tests.filter(t => ['sole', 'hhi', 'rewin'].includes(t.k));
  const fails = inc.filter(t => t.st === 'fail'), passes = inc.filter(t => t.st === 'pass');
  const caShort = S.ca != null && S.ca < T.ca, isGap = S.ca != null && S.ca < floor;
  const v = fails.length >= T.signals ? 'incumbent' : isGap ? 'gap' : 'objective';
  const and = (a, c = 'and') => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ` ${c} ` + a[a.length - 1];
  const move = S.gap > 0 ? `we estimate ${money(S.gap)} of awards to FY2030-31 has to move` : '';
  let say, change;
  if (v === 'incumbent') {
    say = `We read this as funding the incumbent: ${and(fails.map(t => t.say))}` + (caShort ? `; Canadian-controlled firms hold only ${pct(S.ca)}.` : '.');
    const need = fails.length - T.signals + 1;
    change = `It reads as funding the objective once ${need === 1 ? (fails.length === 1 ? 'this' : 'either of these') : need === fails.length ? 'all of these' : 'any two of these'} ${need === 1 ? 'moves' : 'move'}: ${and(fails.map(t => t.flip), need === 1 ? 'or' : 'and')}` + (isGap ? `; at ${pct(S.ca)} Canadian share it would then read as a gap.` : '.');
  } else if (v === 'gap') {
    say = `We read this as funding a gap nobody on the record fills: Canadian-controlled firms hold ${pct(S.ca)} of value, so reaching ${pct(T.ca)} means they must win ${mult.toFixed(1)} times today's take` + (move ? `; ${move}.` : '.');
    change = `A Canadian-controlled share above ${pct(floor)} (now ${pct(S.ca)}) moves this to funding the objective.`;
  } else {
    const sp = inc[0].st === 'pass', hp = inc[1].st === 'pass';
    const open = sp && hp ? `competition is open (${pct(S.nc)} sole-sourced, HHI ${hh})` : sp ? `most value is competed (${pct(S.nc)} sole-sourced)` : hp ? `the field is spread (HHI ${hh})` : 'competition data is thin';
    const watch = fails.length ? ` Watch point: ${fails.map(t => t.say).join('; ')}.` : '';
    say = caShort
      ? `We read this as funding the objective, short of the target: ${open}, but Canadian-controlled firms hold ${pct(S.ca)}` + (move ? `, so ${move} to reach ${pct(T.ca)}.` : '.')
      : `We read this as funding the objective: Canadian-controlled firms hold ${pct(S.ca)} of value and ${open}.` + watch;
    const need = T.signals - fails.length, near = passes.slice().sort((a, b) => b.v / b.line - a.v / a.line).slice(0, need);
    change = near.length === need ? `It turns to funding the incumbent if ${need === 1 ? near[0].rise : 'both ' + and(near.map(t => t.rise))}` : 'Too few incumbent tests have data to turn this reading';
    change += caShort ? `; a Canadian share under ${pct(floor)} (now ${pct(S.ca)}) makes it a gap.` : '.';
  }
  const word = { objective: 'objective', incumbent: 'incumbent', gap: 'gap' }[v];
  const long = { objective: 'funds the objective', incumbent: 'funds the incumbent', gap: 'funds a gap nobody fills' }[v];
  const how = `How we read it: incumbent if ${T.signals} of: sole-source ≥${pct(T.sole)}, HHI ≥${T.hhi.toFixed(2)}, re-wins ≥${pct(T.rewin)}; else a gap if Canadian share is under ${pct(floor)}; else the objective. ${pct(T.ca)} is the strategy target; the other lines are ours.`;
  return { v, word, long, tests, say, change, how };
}

// Small verdict mark: a word in a shape, never a colour alone.
function fcMark(f, fs) {
  fs = fs || 10;
  const st = { objective: 'color:#051C2C;border:1px solid #051C2C;background:#fff', incumbent: 'color:#051C2C;border:1px solid #051C2C;background:#C9D6FF', gap: 'color:#051C2C;border:1px dashed #051C2C;background:#fff' }[f.v];
  return `<span data-fc-verdict="${f.v}" title="Our reading: ${f.long}" style="display:inline-block;flex:none;font-size:${fs}px;font-weight:700;line-height:1;padding:1px 4px 2px;border-radius:3px;white-space:nowrap;text-transform:none;letter-spacing:0;vertical-align:1px;${st}">${f.word}</span>`;
}

// The tests as a drawn strip of named marks.
function fcStrip(f) {
  const W = 364, glyph = (x, y, st) => st === 'pass' ? `<circle cx="${x}" cy="${y}" r="8" fill="#C9D6FF"/><path d="M${x - 4} ${y}l3 3 5-6" stroke="#fff" stroke-width="1.8" fill="none"/>`
    : st === 'fail' ? `<circle cx="${x}" cy="${y}" r="8" fill="#C9D6FF"/><path d="M${x - 3.5} ${y - 3.5}l7 7M${x + 3.5} ${y - 3.5}l-7 7" stroke="#fff" stroke-width="1.8"/>`
    : `<circle cx="${x}" cy="${y}" r="7.5" fill="#fff" stroke="#9A9A9A" stroke-dasharray="2.5 2"/><path d="M${x - 3} ${y}h6" stroke="#9A9A9A" stroke-width="1.5"/>`;
  const word = st => st === 'pass' ? 'pass' : st === 'fail' ? 'fail' : 'not tested';
  const col = st => st === 'pass' ? '#051C2C' : st === 'fail' ? '#051C2C' : '#6B6B6B';
  const r1 = f.tests.filter(t => !['cap', 'cost', 'time'].includes(t.k)), r2 = f.tests.filter(t => ['cap', 'cost', 'time'].includes(t.k));
  let g = '';
  const cw1 = W / Math.max(1, r1.length);
  if (r1.length) g += `<line x1="${cw1 / 2}" y1="11" x2="${W - cw1 / 2}" y2="11" stroke="#D9D9D9"/>`;
  r1.forEach((t, i) => { const x = cw1 * i + cw1 / 2;
    g += `<g data-fc-test="${t.k}">${glyph(x, 11, t.st)}<text x="${x}" y="33" text-anchor="middle" font-size="10.5" font-weight="700" fill="#051C2C">${esc(t.name)}</text><text x="${x}" y="46" text-anchor="middle" font-size="10.5" font-weight="700" fill="${col(t.st)}">${word(t.st)}</text><text x="${x}" y="59" text-anchor="middle" font-size="10.5" fill="${t.st === 'none' ? '#6B6B6B' : '#4D4D4D'}" ${t.st === 'none' ? '' : 'class="mono"'}>${t.st === 'none' ? 'no data on file' : esc(t.fig)}</text></g>`; });
  const y2 = r1.length ? 76 : 4, cw2 = W / Math.max(1, r2.length);
  r2.forEach((t, i) => { const x = cw2 * i;
    g += `<g data-fc-test="${t.k}">${glyph(x + 9, y2 + 9, 'none')}<text x="${x + 22}" y="${y2 + 7}" font-size="10.5" font-weight="700" fill="#051C2C">${esc(t.name)}</text><text x="${x + 22}" y="${y2 + 20}" font-size="10" fill="#6B6B6B">not tested:</text><text x="${x + 22}" y="${y2 + 32}" font-size="10" fill="#6B6B6B">no data on file</text></g>`; });
  return `<svg width="${W}" height="${y2 + (r2.length ? 38 : 0)}" style="display:block;margin-top:8px;overflow:visible">${g}</svg>`;
}

function fcView() {
  const D = FCD, F = FC;
  const money = m => m >= 1000 ? `C$${(m / 1000).toFixed(m >= 10000 ? 0 : 1)}B` : `C$${m >= 10 ? Math.round(m) : m.toFixed(1)}M`;
  const pct = x => Math.round(x * 100) + '%';
  const fyl = y => `${y}-${String(y + 1).slice(2)}`;
  const ql = q => `${Math.floor(q)} Q${Math.round((q % 1) * 10)}`;
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  const tw = (s, fs) => s.length * fs * 0.54;
  const wrap = (s, n, max) => { const w = s.split(' '), out = []; let l = ''; w.forEach(x => { if ((l + ' ' + x).trim().length > n) { out.push(l.trim()); l = x; } else l += ' ' + x; }); if (l.trim()) out.push(l.trim()); if (max && out.length > max) { out.length = max; out[max - 1] = cut(out[max - 1] + ' …', n); } return out; };

  const S = D.d.find(x => x.n === F.stream) || D.d[0]; F.stream = S.n;
  const yrs = D.years, fy = S.f.map(r => r[0]);
  if (!fy.includes(F.year)) F.year = fy[0];
  const fr = S.f[fy.indexOf(F.year)];
  const calls = D.calls.map((c, i) => Object.assign({ i }, c)).filter(c => c.d === S.n);
  const nearest = calls.slice().sort((a, b) => a.q - b.q || b.p - a.p)[0];
  if (!calls.some(c => c.i === F.sel)) F.sel = nearest ? nearest.i : null;
  const C0 = F.sel == null ? null : Object.assign({ i: F.sel }, D.calls[F.sel]);

  // answer-first sentence
  const thr = fr[6] >= 0.2 ? ['C$1B', fr[6]] : fr[5] >= 0.2 ? ['C$100M', fr[5]] : ['C$10M', fr[4]];
  const FIT = fcFit(S), fits = {}; D.d.forEach(s => { fits[s.n] = fcFit(s); });
  const lead = thr[1] >= 0.05 ? `${S.s}: we put ${pct(thr[1])} on at least one award above ${thr[0]} in FY${fyl(F.year)}; ` : `${S.s}: only small awards are likely in FY${fyl(F.year)} (middle case ${money(fr[2])}); `;
  const tail = ` We read the spend as ${{ objective: 'funding the objective', incumbent: 'funding the incumbent', gap: 'funding a gap nobody fills' }[FIT.v]}.`;
  let answer = lead + (nearest ? `the nearest named call is ${cut(nearest.t, 40)} in ${ql(nearest.q)} at ${pct(nearest.p)}.` : 'no named call is on file for this stream yet.') + tail;
  if (answer.length > 150 && nearest) answer = lead + `the nearest named call opens ${ql(nearest.q)} at ${pct(nearest.p)}.` + tail;
  const afs = Math.min(19, Math.floor(1400 / (answer.length * 0.47) * 2) / 2);

  // ---------- left rail: streams with sparks ----------
  const spark = s => {
    const all = s.v.filter(v => v > 0).concat(s.f.map(r => r[1]).filter(v => v > 0), s.f.map(r => r[3]));
    const lo = Math.log10(Math.max(0.05, Math.min(...all))), hi = Math.log10(Math.max(...all)), y = v => 20 - 18 * (Math.log10(Math.max(v, 0.05)) - lo) / ((hi - lo) || 1);
    let g = s.v.map((v, i) => v > 0 ? `<rect x="${i * 5}" y="${y(v).toFixed(1)}" width="3.6" height="${(21 - y(v)).toFixed(1)}" fill="#8FB0FF" opacity=".8"/>` : '').join('');
    const fx = i => 62 + i * 8;
    g += `<path d="M${s.f.map((r, i) => fx(i) + ' ' + y(r[3]).toFixed(1)).join('L')}L${s.f.map((r, i) => fx(3 - i) + ' ' + y(s.f[3 - i][1]).toFixed(1)).join('L')}Z" fill="#E8F1FD" stroke="#8FB0FF" stroke-width=".8"/>`;
    g += `<path d="M${s.f.map((r, i) => fx(i) + ' ' + y(r[2]).toFixed(1)).join('L')}" fill="none" stroke="#051C2C" stroke-width="1.3"/>` + s.f.map((r, i) => `<circle cx="${fx(i)}" cy="${y(r[2]).toFixed(1)}" r="1.9" fill="#fff" stroke="#051C2C" stroke-width="1.1"/>`).join('');
    return `<svg width="90" height="22" style="flex:none;overflow:visible"><line x1="57.5" y1="0" x2="57.5" y2="22" stroke="#B3B3B3" stroke-dasharray="2 2"/>${g}</svg>`;
  };
  const rail = D.d.map(s => { const on = s.n === S.n, r = s.f[fy.indexOf(F.year)] || s.f[0];
    return `<div data-fc-stream="${esc(s.n)}" style="display:flex;align-items:center;gap:8px;height:30px;padding:0 12px 0 ${on ? 11 : 14}px;cursor:pointer;border-bottom:1px solid #F0F0F0;${on ? 'background:#E8F1FD;border-left:3px solid #051C2C' : ''}"><div style="flex:1;min-width:0;line-height:1.2"><div style="font-size:12.5px;font-weight:600;color:#051C2C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(s.s)}</div><div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#4D4D4D;white-space:nowrap;margin-top:1px"><span>${money(r[2])} in ${fyl(F.year).slice(2)}</span>${fcMark(fits[s.n], 9.5)}</div></div>${spark(s)}</div>`; }).join('');
  const shiftRows = D.shift.slice().sort((a, b) => b[2] - a[2]).map(w => { const on = w[0] === S.n;
    return `<div data-fc-stream="${esc(w[0])}" style="display:flex;align-items:center;gap:6px;height:17px;cursor:pointer;font-size:11px;color:#051C2C;${on ? 'font-weight:700' : ''}"><span style="width:104px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(sn(w[0]))}</span><svg width="84" height="12" style="flex:none"><rect x="0" y="3" width="84" height="6" rx="1" fill="#F0F0F0"/><rect x="0" y="3" width="${(84 * w[1]).toFixed(1)}" height="6" rx="1" fill="${on ? '#051C2C' : '#051C2C'}"/><line x1="${84 * 0.7}" y1="0" x2="${84 * 0.7}" y2="12" stroke="#051C2C" stroke-width="1.4"/></svg><span class="mono" style="width:22px;text-align:right;color:#4D4D4D;font-size:10.5px">${pct(w[1])}</span><span class="mono" style="flex:1;text-align:right;font-size:10.5px">${money(w[2])}</span></div>`; }).join('');
  function sn(n) { return (D.d.find(x => x.n === n) || {}).s || n; }

  // ---------- drawing 1: history and trajectory ----------
  const X0 = 58, SW = 36, slot = y => y - 2015, cx = y => X0 + slot(y) * SW + SW / 2;
  const PT = 66, PB = 246;
  const vals = S.v.filter(v => v > 0).concat(S.f.map(r => r[1]).filter(v => v > 0), S.f.map(r => r[3]));
  const lo = Math.pow(10, Math.floor(Math.log10(Math.min(...vals)))), hi = Math.pow(10, Math.ceil(Math.log10(Math.max(...vals))));
  const Y = v => PB - (PB - PT) * (Math.log10(Math.max(v, lo)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo));
  const last = S.v[S.v.length - 1], mx = Math.max(...S.v), imx = S.v.indexOf(mx);
  const title1 = `${money(last)} awarded in FY${fyl(yrs[yrs.length - 1])}; middle case ${money(fr[2])} in FY${fyl(F.year)}, with a 1-in-10 chance above ${money(fr[3])}`;
  let g = `<text x="20" y="22" font-size="13.5" font-weight="700" fill="#051C2C">${esc(cut(title1, 100))}</text><text x="20" y="40" font-size="11.5" fill="#4D4D4D">C$ millions a year, log scale (each gridline is ten times the one below). Filled bars: awards on record. Band: P10 to P90 forecast; line: P50.</text>`;
  const fs = F.year; g += `<rect x="${cx(fs) - SW / 2}" y="${PT - 8}" width="${SW}" height="${352 - PT + 8}" fill="#F5F6F8"/>`;
  for (let p = lo; p <= hi * 1.001; p *= 10) g += `<line x1="${X0}" y1="${Y(p)}" x2="${X0 + 16 * SW}" y2="${Y(p)}" stroke="#ECECEC"/><text x="${X0 - 6}" y="${Y(p) + 3.5}" text-anchor="end" font-size="10" fill="#6B6B6B" class="mono">${money(p).replace('C$', '')}</text>`;
  S.v.forEach((v, i) => { const x = cx(yrs[i]); g += v > 0 ? `<rect x="${x - 11}" y="${Y(v)}" width="22" height="${PB - Y(v)}" fill="#8FB0FF"/>` : `<text x="${x}" y="${PB - 4}" text-anchor="middle" font-size="9.5" fill="#6B6B6B">none</text>`; });
  const blab = (i, txt) => `<text x="${cx(yrs[i])}" y="${Y(S.v[i]) - 5}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="3">${txt}</text>`;
  if (imx !== S.v.length - 1) g += blab(imx, money(mx)); g += blab(S.v.length - 1, money(last));
  // divide
  const dx = cx(2026); g += `<line x1="${dx}" y1="${PT - 14}" x2="${dx}" y2="${PB}" stroke="#4D4D4D" stroke-dasharray="3 3"/><text x="${dx - 6}" y="${PT - 4}" text-anchor="end" font-size="10.5" font-weight="600" fill="#051C2C">Record</text><text x="${dx + 6}" y="${PT - 4}" font-size="10.5" font-weight="600" fill="#051C2C">Forecast</text><text x="${dx}" y="${PB + 30}" text-anchor="middle" font-size="9" fill="#6B6B6B">in progress</text>`;
  const fxs = S.f.map(r => cx(r[0]));
  g += `<path d="M${S.f.map((r, i) => fxs[i] + ' ' + Y(r[3]).toFixed(1)).join('L')}L${S.f.map((r, i) => fxs[3 - i] + ' ' + Y(S.f[3 - i][1]).toFixed(1)).join('L')}Z" fill="#E8F1FD" stroke="#8FB0FF" stroke-dasharray="4 3"/>`;
  g += `<path d="M${S.f.map((r, i) => fxs[i] + ' ' + Y(r[2]).toFixed(1)).join('L')}" fill="none" stroke="#051C2C" stroke-width="2"/>` + S.f.map((r, i) => `<circle cx="${fxs[i]}" cy="${Y(r[2])}" r="4.5" fill="#fff" stroke="#051C2C" stroke-width="2"/>`).join('');
  // right-end labels P90 / P50 / P10 at the last forecast year, spaced
  const lr = S.f[3], lx = fxs[3] + 26; let ly = [Y(lr[3]), Y(lr[2]), Y(lr[1])];
  for (let k = 1; k < 3; k++) if (ly[k] - ly[k - 1] < 13) ly[k] = ly[k - 1] + 13;
  [['P90', lr[3]], ['P50', lr[2]], ['P10', lr[1]]].forEach((a, k) => { g += `<text x="${lx}" y="${ly[k] + 4}" font-size="11" fill="${k === 1 ? '#051C2C' : '#4D4D4D'}" font-weight="${k === 1 ? 700 : 500}">${a[0]} ${money(a[1])}</text>`; });
  g += `<text x="${lx}" y="${Math.min(...ly) - 10}" font-size="10" fill="#6B6B6B">in FY${fyl(lr[0])}</text>`;
  // x labels
  for (let y = 2015; y <= 2030; y++) { if (y === 2026) { g += `<text x="${cx(y)}" y="${PB + 16}" text-anchor="middle" font-size="10" fill="#9A9A9A" class="mono">${fyl(y).slice(2)}</text>`; continue; }
    const f = fy.includes(y); g += `<text ${f ? `data-fc-year="${y}" style="cursor:pointer"` : ''} x="${cx(y)}" y="${PB + 16}" text-anchor="middle" font-size="10" fill="${f ? (y === fs ? '#051C2C' : '#051C2C') : '#4D4D4D'}" font-weight="${f ? 700 : 500}" class="mono">${fyl(y).slice(2)}</text>`; }
  g += `<text x="${X0}" y="${PB + 30}" font-size="9.5" fill="#6B6B6B">Fiscal years, April to March. Click a forecast year to read it.</text>`;
  // probability lines
  const P0 = 286, P1 = 346, PY = p => P1 - (P1 - P0) * p;
  g += `<text x="20" y="${P0 + 6}" font-size="12" font-weight="700" fill="#051C2C">Chance of at least one award above each size</text><text x="20" y="${P0 + 22}" font-size="11" fill="#4D4D4D">per forecast year, from 4,000 simulated years of awards.</text><text x="20" y="${P0 + 37}" font-size="11" fill="#4D4D4D">Odds rise with policy multipliers set in the Pharos view</text><text x="20" y="${P0 + 52}" font-size="11" fill="#4D4D4D">from the Defence Industrial Strategy and Budget 2025.</text>`;
  [0, 0.5, 1].forEach(p => { g += `<line x1="${fxs[0] - 14}" y1="${PY(p)}" x2="${fxs[3] + 14}" y2="${PY(p)}" stroke="#ECECEC"/><text x="${fxs[0] - 18}" y="${PY(p) + 3.5}" text-anchor="end" font-size="9.5" fill="#6B6B6B" class="mono">${pct(p)}</text>`; });
  const PL = [['above C$10M', 4, '#051C2C', ''], ['above C$100M', 5, '#051C2C', ''], ['above C$1B', 6, '#8FB0FF', '4 3']];
  const si = fy.indexOf(fs); let pl = PL.map(a => PY(S.f[3][a[1]]));
  const ord = [0, 1, 2].sort((a, b) => pl[a] - pl[b]); for (let k = 1; k < 3; k++) if (pl[ord[k]] - pl[ord[k - 1]] < 13) pl[ord[k]] = pl[ord[k - 1]] + 13;
  const over = Math.max(...pl) - 354; if (over > 0) pl = pl.map(v => v - over);
  PL.forEach((a, k) => { g += `<path d="M${S.f.map((r, i) => fxs[i] + ' ' + PY(r[a[1]]).toFixed(1)).join('L')}" fill="none" stroke="${a[2]}" stroke-width="1.8" ${a[3] ? `stroke-dasharray="${a[3]}"` : ''}/>` + S.f.map((r, i) => `<circle cx="${fxs[i]}" cy="${PY(r[a[1]])}" r="3" fill="#fff" stroke="${a[2]}" stroke-width="1.6"/>`).join('');
    g += `<text x="${fxs[3] + 26}" y="${pl[k] + 4}" font-size="11" fill="${a[2] === '#8FB0FF' ? '#4D4D4D' : a[2]}" font-weight="600">${a[0]}: ${pct(S.f[si][a[1]])}</text>`; });
  g += `<text x="${fxs[3] + 26}" y="${Math.min(...pl) - 10}" font-size="10" fill="#6B6B6B">in FY${fyl(fs)}</text>`;

  // ---------- drawing 2: named calls on a quarter timeline ----------
  const QX0 = 104, QS = 72, qx = q => QX0 + ((Math.floor(q) - 2027) * 4 + Math.round((q % 1) * 10) - 1) * QS, T0 = 58, T1 = 268, ty = p => T1 - (T1 - T0) * (p - 0.25) / 0.75;
  const rad = v => 4 + 2.6 * Math.log10(v);
  const top = calls.slice().sort((a, b) => b.p - a.p)[0];
  const title2 = calls.length ? `${calls.length} named call${calls.length > 1 ? 's' : ''} for ${S.s}; the most likely is ${cut(top.t, 40)} at ${pct(top.p)}` : `No named call is on file for ${S.s} yet`;
  let h2 = `<text x="20" y="22" font-size="14" font-weight="700" fill="#051C2C">${esc(cut(title2, 112))}</text><text x="20" y="40" font-size="11.5" fill="#4D4D4D">Each call placed by the quarter it is expected to open and by our probability. Size shows the estimated value. Hollow: forecast.</text>`;
  [0.25, 0.5, 0.75, 1].forEach(p => { h2 += `<line x1="${QX0 - 14}" y1="${ty(p)}" x2="${QX0 + 7 * QS + 40}" y2="${ty(p)}" stroke="#ECECEC"/><text x="${QX0 - 18}" y="${ty(p) + 3.5}" text-anchor="end" font-size="9.5" fill="#6B6B6B" class="mono">${pct(p)}</text>`; });
  for (let k = 0; k < 8; k++) { const q = 2027 + Math.floor(k / 4) + ((k % 4) + 1) / 10; h2 += `<line x1="${QX0 + k * QS}" y1="${T1}" x2="${QX0 + k * QS}" y2="${T1 + 4}" stroke="#9A9A9A"/><text x="${QX0 + k * QS}" y="${T1 + 17}" text-anchor="middle" font-size="10" fill="#4D4D4D" class="mono">${ql(q)}</text>`; }
  const boxes = [], marks = calls.map(c => ({ x: qx(c.q), y: ty(c.p), r: rad(c.v) }));
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const free = bx => bx.x >= 56 && bx.x + bx.w <= 756 && bx.y >= 46 && bx.y + bx.h <= T1 + 2 && !boxes.some(b => hit(b, bx)) && !marks.some(m => hit({ x: m.x - m.r, y: m.y - m.r, w: m.r * 2, h: m.r * 2 }, bx));
  calls.slice().sort((a, b) => b.p - a.p).forEach(c => {
    const m = { x: qx(c.q), y: ty(c.p), r: rad(c.v) }; let t = cut(c.t, 34), sub = `${pct(c.p)} · about ${money(c.v)}`;
    let w = Math.max(tw(t, 11.5), tw(sub, 10.5)) + 4, H = 27, pick = null;
    const tries = len => { t = cut(c.t, len); w = Math.max(tw(t, 11.5), tw(sub, 10.5)) + 4;
      const cands = [];
      [0, -16, 16, -30, 30, -44, 44, -58, 58].forEach(dy => { cands.push([m.x + m.r + 5 + (Math.abs(dy) > 16 ? 14 : 0), m.y - H / 2 + dy, dy]); cands.push([m.x - m.r - 5 - w - (Math.abs(dy) > 16 ? 14 : 0), m.y - H / 2 + dy, dy]); });
      for (const k of cands) { const bx = { x: k[0], y: k[1], w, h: H }; if (free(bx)) return [bx, k[2]]; } return null; };
    pick = tries(42) || tries(30) || tries(20);
    const on = c.i === F.sel, col = '#051C2C';
    h2 += `<g data-fc-sel="${c.i}" style="cursor:pointer"><circle cx="${m.x}" cy="${m.y}" r="${m.r + 6}" fill="transparent"/><circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="${on ? col : '#fff'}" stroke="${col}" stroke-width="2"/>`;
    if (pick) { const [bx, dy] = pick; if (Math.abs(dy) > 16) { const lx = bx.x > m.x ? bx.x - 2 : bx.x + bx.w + 2; h2 += `<path d="M${m.x + (lx > m.x ? m.r : -m.r)} ${m.y}L${lx} ${bx.y + H / 2}" stroke="#9A9A9A" stroke-width="1" fill="none"/>`; } h2 += `<text x="${bx.x + 2}" y="${bx.y + 11}" font-size="11.5" font-weight="${on ? 700 : 600}" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(t)}</text><text x="${bx.x + 2}" y="${bx.y + 24}" font-size="10.5" fill="#4D4D4D" paint-order="stroke" stroke="#fff" stroke-width="3">${sub}</text>`; boxes.push(bx); }
    h2 += `</g>`; boxes.push({ x: m.x - m.r, y: m.y - m.r, w: 2 * m.r, h: 2 * m.r });
  });
  if (!calls.length) h2 += `<text x="${QX0 + 3.5 * QS}" y="${ty(0.62)}" text-anchor="middle" font-size="13" fill="#4D4D4D">No named call is on file for this stream. The base-rate forecast above still applies.</text>`;
  h2 += `<text x="20" y="${T1 + 40}" font-size="10.5" fill="#6B6B6B">Quarters as in the named-call ledger; axis starts at 25%. The base-rate model does not see one-off programmes, so a named call overrides it.</text>`;

  // ---------- right panel ----------
  const fitBody = (lead) => `<div style="font-size:12.5px;line-height:1.4;color:#051C2C;font-weight:600">${lead}${esc(FIT.say)}</div>${fcStrip(FIT)}<div style="font-size:12px;color:#051C2C;margin-top:6px;line-height:1.36"><b>What would change it:</b> ${esc(FIT.change)}</div><div style="font-size:10.5px;color:#6B6B6B;margin-top:5px;line-height:1.32">${esc(FIT.how)} Shares of value since FY2019-20; re-wins: C$1M+ contracts ending FY2019-20 to FY2022-23, re-awarded to the same firm and buyer within two years.</div>`;
  const watched = C0 && F.watch[C0.i];
  const sec = (t, body, mt = 14) => `<div style="margin-top:${mt}px"><span class="lab">${t}</span><div style="font-size:12.5px;color:#051C2C;line-height:1.42;margin-top:3px">${body}</div></div>`;
  const right = C0 ? `<div style="padding:12px 18px 0">
    <span class="lab">Selected call · ${esc(S.s)}</span>
    <div class="h" style="font-size:17px;line-height:1.25;margin-top:3px">${esc(C0.t)}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;margin-top:10px">
      <div><span class="lab">Buyer</span><div style="font-size:12.5px;color:#051C2C;font-weight:600">${esc(C0.b)}</div></div>
      <div><span class="lab">When</span><div style="font-size:12.5px;color:#051C2C;font-weight:600">opens ${ql(C0.q)}</div></div>
      <div><span class="lab">Our probability</span><div style="display:flex;align-items:center;gap:6px"><svg width="92" height="12"><rect x="0" y="3" width="92" height="6" rx="1" fill="#E8F1FD"/><rect x="0" y="3" width="${92 * C0.p}" height="6" rx="1" fill="#8FB0FF"/></svg><b class="mono" style="font-size:12.5px;color:#051C2C">${pct(C0.p)}</b></div></div>
      <div><span class="lab">Estimated value</span><div style="font-size:12.5px;color:#051C2C;font-weight:600">about ${money(C0.v)}</div></div>
    </div>
    ${sec('So what', esc(C0.w), 12)}
    ${sec('How it resolves and is scored', `Yes if issued in ${ql(C0.q)}. Scored quarterly on the forecast ledger; no resolution test or past score is on file yet.`)}
    ${sec(`Does it make sense? ${fcMark(FIT, 9.5)}`, fitBody(''))}
  </div>
  <div style="position:absolute;left:18px;right:18px;bottom:14px"><span class="btn" data-fc-watch="${C0.i}" style="display:flex;justify-content:center;padding:9px 0;${watched ? 'background:#F0F0F0;color:#4D4D4D' : ''}">${watched ? 'On your watch list' : 'Watch this call'}</span></div>`
    : `<div style="padding:16px 18px"><span class="lab">${esc(S.s)}</span><div class="h" style="font-size:16px;margin-top:4px">No named call on file for this stream yet</div>${sec('Who buys', esc(S.b))}${sec('Why we expect this', esc(S.why))}${sec(`Does it make sense? ${fcMark(FIT, 9.5)}`, fitBody(''))}</div>`;

  window.LIVE = 1;
  const h = `${topbar('Impact', 'Governance and project management')}
  <div style="position:absolute;left:0;right:0;top:52px;height:62px;padding:9px 20px 0;border-bottom:1px solid #D9D9D9"><div class="ser" style="font-size:${afs}px;color:#051C2C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(answer)}</div><div style="font-size:11.5px;color:#4D4D4D;margin-top:3px">Source: ${esc(D.meta.source.replace(/ \(open\.canada\.ca\).*/, ''))}, ${esc(D.meta.fy_range)}, ${D.meta.procurements.toLocaleString('en-CA')} procurements. Forecasts and named calls are Pharos view probabilities, not commitments.</div></div>
  <div class="pane" style="left:0;top:114px;width:280px;bottom:26px;border-top:0"><div class="ph"><span class="h">Technology streams</span><span style="font-size:11px;color:#4D4D4D;margin-left:auto">record | forecast</span></div>${rail}
   <div style="padding:10px 14px 0;border-top:1px solid #D9D9D9"><span class="lab">The C$${FC_SHIFT.value_b}B shift</span><div style="font-size:11.5px;color:#051C2C;line-height:1.35;margin:3px 0 6px">${esc(FC_SHIFT.sentence)}</div>${shiftRows}<div style="font-size:10px;color:#6B6B6B;margin-top:3px">Bar: Canadian-controlled share by stream, red tick at 70%. The file holds no single national share.</div></div></div>
  <div class="pane vr" style="left:280px;top:114px;width:760px;bottom:26px;border-top:0"><div class="ph"><span class="h">History and trajectory</span><span style="font-size:12px;color:#4D4D4D">${esc(S.b)}</span></div><svg width="760" height="362" style="display:block">${g}</svg>
   <div class="ph" style="border-top:1px solid #D9D9D9"><span class="h">Named calls</span><span style="font-size:12px;color:#4D4D4D">click a call to read it</span></div><svg width="760" height="320" style="display:block">${h2}</svg></div>
  <div class="pane vr" style="left:1040px;top:114px;width:400px;bottom:26px;border-top:0"><div class="ph"><span class="h">The call</span>${C0 ? `<span class="chip c-run">${pct(C0.p)}</span>` : ''}<span style="margin-left:auto;display:flex;align-items:center;gap:6px;font-size:11px;color:#4D4D4D">stream reading ${fcMark(FIT, 10)}</span></div>${right}</div>
  ${foot(20, 'Funding forecast', 'RFI 2.2(d) predictive analytics, Annex A Q12 real-time and predictive, Annex B political and economic')}`;
  window.LIVE = 0; return h;
}

HOOKS.push((ev, q) => {
  let n = q('[data-fc-stream]');
  if (n) { FC.stream = n.getAttribute('data-fc-stream'); FC.sel = null; render(); return true; }
  n = q('[data-fc-sel]'); if (n) { FC.sel = +n.getAttribute('data-fc-sel'); render(); return true; }
  n = q('[data-fc-year]'); if (n) { FC.year = +n.getAttribute('data-fc-year'); render(); return true; }
  n = q('[data-fc-watch]'); if (n) { const i = +n.getAttribute('data-fc-watch'); FC.watch[i] = FCD.calls[i].t; render(); toast('Added to your watch list in this preview.'); return true; }
  return false;
});
