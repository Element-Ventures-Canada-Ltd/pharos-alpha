/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Forecast by fiscal quarter (route 'quarters'). Public Beta 1.0
// Reads FCD (fc_data.js, named calls and yearly forecast), REG (dated awards), CAP (stages, gates, attempt odds) and LEAD (milestones, if loaded).
// Quarter convention: the call ledger writes q as year.quarter and does not say which year. We read it as the calendar quarter
// (see QUARTER_EVIDENCE below) and show every quarter as a Government of Canada fiscal quarter (1 April to 31 March).
window.FCQ = window.FCQ || { stream: 'All streams', q: null };
(function () {
  const AX0 = 2027, NQ = 16;                                        // axis: calendar 2027 Q1 to 2030 Q4
  const MON = ['Jan-Mar', 'Apr-Jun', 'Jul-Sep', 'Oct-Dec'];
  const money = m => m >= 1000 ? `C$${(m / 1000).toFixed(m >= 10000 ? 0 : 1)}B` : m >= 100 ? `C$${Math.round(m)}M` : m >= 10 ? `C$${Math.round(m)}M` : m >= 1 ? `C$${m.toFixed(1)}M` : `C$${m.toFixed(2)}M`;
  const pct = x => Math.round(x * 100) + '%';
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  const colOf = (y, q) => (y - AX0) * 4 + (q - 1);
  const col = c => { const y = AX0 + Math.floor(c / 4), q = (c % 4) + 1, fs = q === 1 ? y - 1 : y, fq = q === 1 ? 4 : q - 1;
    return { c, y, q, fs, fq, fy: `FY${fs}-${String(fs + 1).slice(2)}`, fyl: `FY${fs}-${fs + 1}`, mon: MON[q - 1], cal: `${y} Q${q}`, label: `FY${fs}-${String(fs + 1).slice(2)} Q${fq}` }; };
  const COLS = Array.from({ length: NQ }, (_, c) => col(c));
  const QUARTER_EVIDENCE = 'The call ledger writes quarters as year.quarter and does not say whether the year is calendar or fiscal. We read them as calendar quarters: the Space Rocketry Challenge is dated 2027.1 and described as C$25M in 2026-27, and the IDEaS projects dated 2027.1 are "named in DND\'s 2026-27 plan", so 2027.1 is January to March 2027, the last quarter of FY2026-27. The radar page that holds the ledger also lays the quarters on a calendar-year axis.';

  // ---- model, computed once from the data on file ----
  let M = null;
  function model() {
    if (M) return M;
    const D = window.FCD, R = window.REG;
    const calls = (D ? D.calls : []).map((c, i) => Object.assign({ i, col: colOf(Math.floor(c.q + 1e-6), Math.round((c.q % 1) * 10)), ev: c.p * c.v }, c));
    // seasonality: distinct dated awards across every registry firm, by fiscal quarter of the award date
    const seen = {}, awards = []; let rows = 0;
    if (R) R.o.forEach(o => ((o.m && o.m.top) || []).forEach(r => { rows++; const k = r.join('|'); if (!seen[k] && /^\d{4}-\d{2}-\d{2}/.test(r[0])) { seen[k] = 1; awards.push(r); } }));
    const fqOf = d => { const m = +d.slice(5, 7); return m >= 4 && m <= 6 ? 0 : m <= 9 && m >= 7 ? 1 : m >= 10 ? 2 : 3; };
    const sc = [0, 0, 0, 0], sv = [0, 0, 0, 0]; let tv = 0, big = 0;
    awards.forEach(r => { const f = fqOf(r[0]); sc[f]++; sv[f] += r[1]; tv += r[1]; big = Math.max(big, r[1]); });
    const dates = awards.map(r => r[0]).sort();
    const seas = { n: awards.length, rows, shareV: sv.map(x => tv ? x / tv : 0), shareC: sc.map(x => awards.length ? x / awards.length : 0), cnt: sc, val: sv, tv, bigShare: tv ? big / tv : 0, from: dates[0], to: dates[dates.length - 1] };
    // financing stages and gates from CAP
    const stages = [], gates = [];
    const CP = window.CAP;
    if (CP && CP.stages) CP.stages.forEach(s => {
      const w = String(s[2]); let a = null, b = null, m;
      if ((m = w.match(/^Q([1-4])-Q([1-4]) (\d{4})$/))) { a = colOf(+m[3], +m[1]); b = colOf(+m[3], +m[2]); }
      else if ((m = w.match(/^(\d{4})-(\d{4})$/))) { a = colOf(+m[1], 1); b = colOf(+m[2], 4); }
      else if ((m = w.match(/^(\d{4})$/))) { a = colOf(+m[1], 1); b = colOf(+m[1], 4); }
      else if ((m = w.match(/^Q([1-4]) (\d{4})$/))) { a = b = colOf(+m[2], +m[1]); }
      if (a == null || b < 0 || a > NQ - 1) return;
      const st = { no: s[0], name: s[1], win: w, a: Math.max(0, a), b: Math.min(NQ - 1, b), cut: b > NQ - 1, kind: s[4], tranche: s[5], gate: s[6], who: s[7] };
      stages.push(st);
      const g = String(s[6]), gm = g.match(/Q([1-4]) (20\d\d)/);
      let c = gm ? colOf(+gm[2], +gm[1]) : st.b; const exact = !!gm;
      const label = (g.match(/^(.*?) Q[1-4] 20\d\d/) || [])[1] || g.split(/[:;]/)[0];
      if (s[6] === 'Done: this model') return;
      if (c >= 0 && c < NQ) gates.push({ c, exact, label: cut(label, 40), text: g, stage: st });
    });
    // programme milestones from the lead-time module, if loaded
    const ms = [], beyond = [];
    if (window.LEAD && LEAD.milestones) Object.keys(LEAD.milestones).forEach(k => {
      const m = LEAD.milestones[k], y = Math.floor(m.t / 12), q = Math.floor((m.t % 12) / 3) + 1, c = colOf(y, q);
      const bill = window.PD && PD.bills ? (Array.isArray(PD.bills) ? PD.bills.find(b => b.id === k) : PD.bills[k]) : null;
      const it = { key: k, c, what: m.what, when: m.when, from: m.from, modelled: m.modelled !== false && !/^on file/.test(m.from || ''), bill: bill ? bill.name : k };
      if (c >= 0 && c < NQ) ms.push(it); else beyond.push(it);
    });
    M = { calls, seas, stages, gates, ms, beyond, hasLead: !!(window.LEAD && LEAD.milestones) };
    return M;
  }

  const streams = () => window.FCD ? window.FCD.d : [];
  const sel = () => { const F = FCQ; return F.stream === 'All streams' ? null : streams().find(x => x.n === F.stream) || null; };
  const visCalls = () => { const m = model(), s = sel(); return s ? m.calls.filter(c => c.d === s.n) : m.calls; };
  function evByCol(list) { const e = new Array(NQ).fill(0), n = new Array(NQ).fill(0); list.forEach(c => { if (c.col >= 0 && c.col < NQ) { e[c.col] += c.ev; n[c.col]++; } }); return { e, n }; }
  // modelled quarterly split of the FY2027-28 P50 forecast, by the share of dated award value in each fiscal quarter
  function modelled() {
    const m = model(), D = window.FCD, s = sel();
    if (!D) return null;
    const rowOf = x => (x.f || []).find(r => r[0] === 2027);
    const p50 = s ? (rowOf(s) || [])[2] : D.d.reduce((a, x) => a + ((rowOf(x) || [])[2] || 0), 0);
    if (p50 == null || !m.seas.n) return null;
    return { p50, q: [1, 2, 3, 4].map(k => ({ c: k, v: p50 * m.seas.shareV[(k - 1) % 4] })) };   // cols 1..4 are FY2027-28 Q1..Q4
  }
  function best() {
    const { e } = evByCol(visCalls()); let b = -1, bv = 0;
    for (let c = 1; c <= 4; c++) if (e[c] > bv) { bv = e[c]; b = c; }
    return b < 0 ? null : b;
  }
  const curQ = () => FCQ.q != null ? FCQ.q : (best() != null ? best() : 1);

  function answer() {
    const b = best(), s = sel(), who = s ? (s.s || s.n) : 'across all streams';
    if (b == null) return `No named call is on file for ${s ? (s.s || s.n) : "any stream"} in FY2027-28, so the quarterly reading rests on the yearly forecast and the award seasonality alone.`;
    const list = visCalls().filter(c => c.col === b).sort((x, y) => y.ev - x.ev), tot = list.reduce((a, c) => a + c.ev, 0), k = COLS[b];
    const lead = list.slice(0, 2).map(c => cut(c.t, 38)).join(' and ');
    return `${k.fyl} ${'Q' + k.fq} (${k.mon} ${k.y}) carries the most expected award value ${s ? 'in ' + who : 'of any quarter'}: about ${money(tot)} from ${list.length} named call${list.length === 1 ? '' : 's'}, led by ${lead}${list.length > 2 ? ` and ${list.length - 2} more` : ''}.`;
  }

  // ---- drawing ----
  function view() {
    const m = model(), F = FCQ, D = window.FCD; F.stream = F.stream || 'All streams';
    if (F.stream !== 'All streams' && !streams().some(x => x.n === F.stream)) F.stream = 'All streams';
    const S = sel(), list = visCalls(), { e, n } = evByCol(list), mod = modelled(), sq = curQ();
    const W = 1010, X0 = 132, CW = 54, XE = X0 + CW * NQ, cx = c => X0 + c * CW + CW / 2;
    let g = '', y = 0;
    const TOPH = 66;
    // pass 1: lanes (heights known before drawing the column tints)
    // named calls, packed into rows
    const rowsC = [], plC = list.slice().sort((a, b) => a.col - b.col || b.ev - a.ev).map(c => {
      const r = 2.5 + 1.3 * Math.log10(Math.max(c.v, 1)), x = cx(c.col), txt = cut(`${c.t} · ${pct(c.p)}`, 30), w = txt.length * 5.3, fl = x + r + 6 + w > XE;
      const x0 = fl ? x - r - 6 - w : x - r, x1 = fl ? x + r : x + r + 6 + w;
      let row = 0; while ((rowsC[row] || []).some(o => x0 < o[1] && x1 > o[0])) row++; (rowsC[row] = rowsC[row] || []).push([x0, x1]);
      return { c, r, x, row, txt, fl };
    });
    const callRows = Math.max(1, rowsC.length), callH = callRows * 14.5 + 30;
    // gates
    const rowsG = [], plG = m.gates.map(gt => {
      const x = cx(gt.c), txt = gt.label, w = txt.length * 5.6, fl = x + 12 + w > XE, x0 = fl ? x - 12 - w : x - 7, x1 = fl ? x + 7 : x + 12 + w;
      let row = 0; while ((rowsG[row] || []).some(o => x0 < o[1] && x1 > o[0])) row++; (rowsG[row] = rowsG[row] || []).push([x0, x1]);
      return { gt, x, row, fl };
    });
    const gateH = 24 + Math.max(1, rowsG.length) * 16 + 4;
    const rowsM = [], plM = m.ms.map(it => {
      const x = cx(it.c), txt = cut(`${it.bill}: ${it.what}`, 40), w = txt.length * 5.4, fl = x + 12 + w > XE, x0 = fl ? x - 12 - w : x - 7, x1 = fl ? x + 7 : x + 12 + w;
      let row = 0; while ((rowsM[row] || []).some(o => x0 < o[1] && x1 > o[0])) row++; (rowsM[row] = rowsM[row] || []).push([x0, x1]);
      return { it, x, row, txt, fl };
    });
    const msH = 8 + Math.max(2, rowsM.length) * 16 + 20;
    const evH = 58, modH = 76;
    const yCalls = TOPH, yGate = yCalls + callH, yMs = yGate + gateH, yEv = yMs + msH, yMod = yEv + evH, H = yMod + modH + 4;
    // column tints: selected quarter, and quarters that carry a gate or milestone
    const gc = new Set(m.gates.map(x => x.c)); m.ms.forEach(x => gc.add(x.c));
    COLS.forEach(k => { const on = k.c === sq;
      if (on) g += `<rect x="${X0 + k.c * CW}" y="0" width="${CW}" height="${H}" fill="#E8F1FD"/>`;
      else if (k.c % 2) g += `<rect x="${X0 + k.c * CW}" y="${TOPH}" width="${CW}" height="${H - TOPH}" fill="#FAFBFD"/>`; });
    // fiscal-year band
    let fyRuns = []; COLS.forEach(k => { const l = fyRuns[fyRuns.length - 1]; if (l && l.fy === k.fyl) l.n++; else fyRuns.push({ fy: k.fyl, n: 1, c: k.c }); });
    fyRuns.forEach(r => { const x = X0 + r.c * CW, w = r.n * CW; g += `<rect x="${x + 1}" y="2" width="${w - 2}" height="17" rx="3" fill="${r.fy === 'FY2027-2028' ? '#051C2C' : '#D9E2EE'}"/><text x="${x + w / 2}" y="14.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="${r.fy === 'FY2027-2028' ? '#051C2C' : '#051C2C'}">${r.n < 3 ? r.fy.replace('FY20', 'FY').replace('-20', '-') : r.fy.replace('-20', '-')}${r.n < 4 ? (r.n === 1 ? '' : '') : ''}</text>`; });
    g += `<text x="12" y="14.5" font-size="10.5" fill="#4D4D4D">Fiscal year</text><text x="12" y="38" font-size="10.5" fill="#4D4D4D">Fiscal quarter</text><text x="12" y="50" font-size="10" fill="#6B6B6B">and its months</text>`;
    // quarter headers (click to select)
    COLS.forEach(k => { const x = X0 + k.c * CW, on = k.c === sq;
      g += `<g data-fcq-q="${k.c}" style="cursor:pointer"><rect x="${x}" y="22" width="${CW}" height="${H - 22}" fill="transparent"/><text x="${x + CW / 2}" y="35" text-anchor="middle" font-size="12" font-weight="700" fill="${on ? '#051C2C' : '#051C2C'}">Q${k.fq}</text><text x="${x + CW / 2}" y="48" text-anchor="middle" font-size="10" fill="#4D4D4D">${k.mon}</text><text x="${x + CW / 2}" y="60" text-anchor="middle" font-size="10" fill="#6B6B6B" class="mono">${k.y}</text></g>`;
      g += `<line x1="${x}" y1="22" x2="${x}" y2="${H - 4}" stroke="${k.fq === 1 ? '#9A9A9A' : '#E4E4E4'}"/>`; });
    g += `<line x1="${XE}" y1="22" x2="${XE}" y2="${H - 4}" stroke="#E4E4E4"/>`;
    // lane titles and separators
    const lane = (yy, hh, t1, t2) => `<line x1="8" y1="${yy}" x2="${XE}" y2="${yy}" stroke="#D9D9D9"/><text x="12" y="${yy + 16}" font-size="12" font-weight="700" fill="#051C2C">${t1}</text><text x="12" y="${yy + 29}" font-size="10" fill="#6B6B6B">${t2}</text>`;
    g += lane(yCalls, callH, 'Named calls', 'size is value, shade is odds');
    g += lane(yGate, gateH, 'Financing gates', 'to a 2030 first attempt');
    g += lane(yMs, msH, 'Programme milestones', 'from the lead-time rules');
    g += lane(yEv, evH, 'Expected value', 'of named calls, p times value');
    g += lane(yMod, modH, 'Modelled split', 'FY2027-28, P50 by season');
    // named calls
    if (!plC.length) g += `<text x="${X0 + 10}" y="${yCalls + 20}" font-size="11.5" fill="#6B6B6B">No named call on file for this stream.</text>`;
    plC.forEach(p => { const yy = yCalls + 14 + p.row * 14.5, c = p.c;
      g += `<g data-fcq-q="${c.col}" style="cursor:pointer"><title>${esc(c.t)}, ${pct(c.p)}, ${money(c.v)}</title><circle cx="${p.x}" cy="${yy}" r="${p.r}" fill="#C9D6FF" fill-opacity="${(0.2 + 0.8 * c.p).toFixed(2)}" stroke="#051C2C"/><text x="${p.fl ? p.x - p.r - 6 : p.x + p.r + 6}" text-anchor="${p.fl ? 'end' : 'start'}" y="${yy + 3.5}" font-size="10" fill="#222">${esc(p.txt)}</text></g>`; });
    // financing stages (bars) and gates (diamonds)
    const gyBase = yGate + 24;
    plG.forEach(p => { const yy = gyBase + p.row * 16 + 8, d = 6, gt = p.gt;
      g += `<g data-fcq-q="${gt.c}" style="cursor:pointer"><title>${esc(gt.text)}</title><path d="M${p.x} ${yy - d}L${p.x + d} ${yy}L${p.x} ${yy + d}L${p.x - d} ${yy}Z" fill="${gt.exact ? '#051C2C' : '#fff'}" stroke="#051C2C" stroke-width="1.5"/><text x="${p.fl ? p.x - 11 : p.x + 11}" text-anchor="${p.fl ? 'end' : 'start'}" y="${yy + 3.7}" font-size="10.5" fill="#051C2C" font-weight="600">${esc(gt.label)}</text></g>`; });
    // stage bars along the top of the gate lane
    m.stages.forEach(s => { const x = X0 + s.a * CW + 2, w = (s.b - s.a + 1) * CW - 4, fit = Math.max(3, Math.floor((w - 8) / 5.4));
      g += `<g><rect x="${x}" y="${yGate + 3}" width="${w}" height="15" rx="3" fill="#E8F1FD" stroke="#8FB0FF"/><text x="${x + 4}" y="${yGate + 14}" font-size="9.5" fill="#051C2C">${esc(cut(s.name, fit))}</text></g>`; });
    // programme milestones
    if (!m.hasLead) g += `<text x="${X0 + 70}" y="${yMs + 22}" font-size="11.5" fill="#6B6B6B">The lead-time module is not loaded, so no programme milestone is drawn here.</text>`;
    else if (!plM.length) g += `<text x="${X0 + 70}" y="${yMs + 22}" font-size="11.5" fill="#6B6B6B">No programme milestone on file falls between 2027 and 2030.</text>`;
    plM.forEach(p => { const yy = yMs + 10 + p.row * 16 + 4, it = p.it;
      g += `<g data-fcq-q="${it.c}" style="cursor:pointer"><title>${esc(it.bill + ': ' + it.what + ', ' + it.when + '. ' + (it.from || ''))}</title><rect x="${p.x - 5.5}" y="${yy - 5.5}" width="11" height="11" rx="2" fill="${it.modelled ? '#fff' : '#051C2C'}" stroke="#051C2C" stroke-width="1.5"/><text x="${p.fl ? p.x - 11 : p.x + 11}" text-anchor="${p.fl ? 'end' : 'start'}" y="${yy + 3.7}" font-size="10.5" fill="#222">${esc(p.txt)}</text></g>`; });
    if (window.CAP && CAP.attempt) g += `<text x="${XE - 4}" y="${yMs + msH - 6}" text-anchor="end" font-size="10.5" fill="#051C2C">Test flight odds on file: ${pct(CAP.attempt['2030'])} for 2030, ${pct(CAP.attempt['2031'])} for 2031</text>`;
    // expected-value bars
    const maxE = Math.max(...e, 0), last = Math.max(-1, ...list.map(c => c.col)), base = yEv + evH - 6, bh = evH - 26;
    COLS.forEach(k => { const x = X0 + k.c * CW + 10, w = CW - 20, v = e[k.c];
      if (v > 0) { const h = Math.max(2, v / maxE * bh);
        g += `<g data-fcq-q="${k.c}" style="cursor:pointer"><rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="${k.c === sq ? '#051C2C' : '#8FB0FF'}"/><text x="${x + w / 2}" y="${base - h - 3}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#051C2C">${money(v)}</text></g>`; }
      else if (k.c <= last || last < 0 && k.c < 5) g += `<text x="${x + w / 2}" y="${base - 3}" text-anchor="middle" font-size="9.5" fill="#6B6B6B">none</text>`; });
    g += `<line x1="${X0}" y1="${base}" x2="${XE}" y2="${base}" stroke="#9A9A9A"/>`;
    if (last >= 0 && last < NQ - 1) g += `<text x="${X0 + (last + 1) * CW + 8}" y="${base - 3}" font-size="10.5" fill="#6B6B6B">no named call on file after ${COLS[last].fq === 1 ? '' : ''}${COLS[last].cal}</text>`;
    // modelled split, with the seasonality it rests on
    const mb = yMod + modH - 6, mh = modH - 34, sh = m.seas.shareV;
    if (mod) { const maxM = Math.max(...mod.q.map(z => z.v), 1e-9);
      mod.q.forEach(z => { const k = COLS[z.c], x = X0 + z.c * CW + 10, w = CW - 20, h = Math.max(2, z.v / maxM * mh);
        g += `<g data-fcq-q="${z.c}" style="cursor:pointer"><rect x="${x}" y="${mb - h}" width="${w}" height="${h}" fill="#fff" stroke="#051C2C" stroke-dasharray="3 2" stroke-width="1.5"/><text x="${x + w / 2}" y="${mb - h - 3}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#051C2C">${money(z.v)}</text></g>`; });
      g += `<line x1="${X0 + CW}" y1="${mb}" x2="${X0 + 5 * CW}" y2="${mb}" stroke="#9A9A9A"/>`;
      g += `<text x="12" y="${yMod + 43}" font-size="10" fill="#4D4D4D">${S ? 'P50' : 'Sum of stream P50s'} ${money(mod.p50)}</text><text x="12" y="${yMod + 55}" font-size="10" fill="#6B6B6B">split by season (modelled)</text>`;
    } else g += `<text x="${X0 + 8}" y="${yMod + 22}" font-size="11.5" fill="#6B6B6B">No yearly forecast on file for this stream.</text>`;
    // seasonality strip, right of the split
    const sx = X0 + 5 * CW + 22, sw = XE - sx - 6, gw = sw / 4;
    g += `<text x="${sx}" y="${yMod + 12}" font-size="10.5" fill="#4D4D4D">Seasonality: share of award value (solid) and count (hollow), ${m.seas.n} dated awards</text>`;
    [0, 1, 2, 3].forEach(k => { const x = sx + k * gw, hv = sh[k] * (mh + 4) / 0.5, hc = m.seas.shareC[k] * (mh + 4) / 0.5;
      g += `<rect x="${x}" y="${mb - hv}" width="22" height="${hv}" fill="#8FB0FF"/><rect x="${x + 25}" y="${mb - hc}" width="22" height="${hc}" fill="#fff" stroke="#051C2C" stroke-width="1.5"/><text x="${x + 11}" y="${mb - hv - 3}" text-anchor="middle" font-size="9.5" fill="#051C2C">${pct(sh[k])}</text><text x="${x + 36}" y="${mb - hc - 3}" text-anchor="middle" font-size="9.5" fill="#051C2C">${pct(m.seas.shareC[k])}</text><text x="${x + 52}" y="${mb - 13}" font-size="10" fill="#051C2C" font-weight="600">Q${k + 1}</text><text x="${x + 52}" y="${mb - 3}" font-size="9.5" fill="#6B6B6B">${MON[(k + 1) % 4].replace('-', ' to ')}</text>`; });
    g += `<line x1="${sx}" y1="${mb}" x2="${XE - 6}" y2="${mb}" stroke="#9A9A9A"/>`;

    // ---- stream picker ----
    const hasCalls = {}; m.calls.forEach(c => hasCalls[c.d] = 1);
    const chip = (key, label, on, dim) => `<span data-fcq-stream="${esc(key).replace(/"/g, '&quot;')}" style="cursor:pointer;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:600;white-space:nowrap;border:1px solid ${on ? '#051C2C' : '#D9D9D9'};background:${on ? '#C9D6FF' : '#fff'};color:${on ? '#051C2C' : dim ? '#8A8A8A' : '#051C2C'}">${esc(label)}</span>`;
    const picker = chip('All streams', 'All streams', F.stream === 'All streams') + streams().map(s => chip(s.n, s.s || s.n, F.stream === s.n, !hasCalls[s.n])).join('');

    // ---- right panel: the selected quarter ----
    const K = COLS[sq], inQ = list.filter(c => c.col === sq).sort((a, b) => b.ev - a.ev);
    const fitOf = n => { const st = streams().find(x => x.n === n); if (!st || typeof fcFit !== 'function') return null; try { return fcFit(st); } catch (er) { return null; } };
    const callsHtml = inQ.length ? inQ.map(c => { const f = fitOf(c.d), st = streams().find(x => x.n === c.d);
      return `<div style="padding:9px 18px;border-bottom:1px solid #F0F0F0"><div style="display:flex;gap:8px;align-items:flex-start"><b style="font-size:13px;color:#051C2C;line-height:1.3;flex:1">${esc(c.t)}</b>${f && typeof fcMark === 'function' ? fcMark(f, 10) : ''}</div><div style="font-size:12px;color:#4D4D4D;margin-top:2px;line-height:1.35">${esc(c.b)} · ${esc(st ? st.s || st.n : c.d)}</div><div style="font-size:12px;color:#051C2C;margin-top:3px"><span class="mono">${pct(c.p)}</span> odds · <span class="mono">${money(c.v)}</span> value · expected <b class="mono">${money(c.ev)}</b></div></div>`; }).join('')
      : `<div style="padding:12px 18px;font-size:12.5px;color:#4D4D4D">No named call is on file for ${F.stream === 'All streams' ? 'this quarter' : 'this stream in this quarter'}.</div>`;
    const seen = {}, fits = inQ.filter(c => !seen[c.d] && (seen[c.d] = 1)).map(c => ({ c, f: fitOf(c.d) })).filter(x => x.f);
    const fitHtml = fits.length ? `<div style="padding:8px 18px 4px"><span class="lab">Pharos view of the stream${fits.length > 1 ? 's' : ''}</span>${fits.slice(0, 3).map(x => `<div style="font-size:12px;color:#222;margin-top:5px;line-height:1.4"><b>${esc((streams().find(s => s.n === x.c.d) || {}).s || x.c.d)}:</b> ${esc(x.f.say)}</div>`).join('')}${fits.length > 3 ? `<div style="font-size:11.5px;color:#6B6B6B;margin-top:4px">and ${fits.length - 3} more streams in this quarter</div>` : ''}</div>` : '';
    // what must be decided for 2030 this quarter
    const dec = [];
    m.gates.filter(x => x.c === sq).forEach(x => dec.push(`<div style="margin-top:7px"><b style="color:#051C2C">${esc(x.label)}</b> <span style="color:#4D4D4D">(${esc(x.stage.name)}, ${x.exact ? 'dated in the stage plan' : 'inside the window ' + esc(x.stage.win) + ', shown at its end'})</span><div style="font-size:12px;color:#222;margin-top:2px;line-height:1.4">${esc(x.text)}</div></div>`));
    if (m.gates.some(x => x.c === sq && /^FID 1/.test(x.text)) && window.CAP && CAP.fid) dec.push(`<div style="margin-top:7px;font-size:12px;color:#222;line-height:1.4"><b>Criteria on file for the first investment decision:</b> ${CAP.fid.map(esc).join('; ')}.</div>`);
    m.ms.filter(x => x.c === sq).forEach(x => dec.push(`<div style="margin-top:7px"><b style="color:#051C2C">${esc(x.bill)}: ${esc(x.what)}</b> <span style="color:#4D4D4D">(${esc(x.when)})</span><div style="font-size:12px;color:#4D4D4D;margin-top:2px;line-height:1.4">${esc(x.from || '')}</div></div>`));
    const act = m.stages.filter(s => s.a <= sq && s.b >= sq);
    const actHtml = act.length ? `<div style="font-size:12px;color:#222;margin-top:7px">Financing stage in progress: <b>${act.map(s => esc(s.name)).join(', ')}</b> (${act.map(s => esc(s.win)).join(', ')}).</div>` : '';
    const decHtml = dec.length ? dec.join('') : `<div style="font-size:12.5px;color:#4D4D4D;margin-top:7px">No financing gate or programme milestone on file falls in this quarter.</div>`;
    const modQ = mod && sq >= 1 && sq <= 4 ? mod.q.find(z => z.c === sq) : null;
    const sumE = e[sq];
    const seasNote = `Seasonality rests on ${m.seas.n} distinct dated awards (${m.seas.rows} rows across ${window.REG ? REG.o.filter(o => o.m && o.m.top && o.m.top.length).length : 0} registry firms, ${m.seas.from} to ${m.seas.to}). The largest single award is ${pct(m.seas.bigShare)} of the value, so the value split is lumpy; the count split is shown beside it. The yearly forecast is the P50 of the funding model.`;
    const right = `<div class="ph"><span class="h">${K.fyl} Q${K.fq}</span><span style="font-size:12px;color:#4D4D4D">${K.mon} ${K.y}, calendar ${K.cal}</span></div>
      <div style="padding:10px 18px 6px;font-size:12.5px;color:#051C2C;line-height:1.4">${inQ.length ? `<b>${inQ.length} named call${inQ.length === 1 ? '' : 's'}, expected value ${money(sumE)}.</b>` : '<b>No named call on file.</b>'}${modQ ? ` The modelled split of the yearly forecast puts ${money(modQ.v)} here (${pct(m.seas.shareV[sq - 1])} of the P50).` : sq >= 1 && sq <= 4 ? '' : ' The yearly forecast is split by quarter for FY2027-28 only.'}</div>
      ${callsHtml}${fitHtml}
      <div class="ph" style="border-top:1px solid #D9D9D9;margin-top:6px"><span class="h">What must be decided for 2030</span></div>
      <div style="padding:2px 18px 12px">${actHtml}${decHtml}</div>
      <div style="padding:6px 18px 10px;display:flex;gap:8px"><span class="btn" data-go="forecast">Open the funding forecast</span><span class="btn gh" data-go="capital">Open the capital gates</span></div>
      <div style="padding:8px 18px 16px;border-top:1px solid #ECECEC;font-size:11px;color:#4D4D4D;line-height:1.4"><b>Quarter convention.</b> Shown as Government of Canada fiscal quarters: FY2027-28 Q1 is April to June 2027, and calendar 2027 Q1 is the last quarter of FY2026-27. ${esc(QUARTER_EVIDENCE)}<br><br><b>Seasonality.</b> ${esc(seasNote)}</div>`;

    window.LIVE = 1;
    const h = `${topbar('Home')}
    <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;padding:0 20px;border-bottom:1px solid #D9D9D9"><b class="h" style="font-size:16.5px;line-height:1.3;max-width:1400px">${esc(answer())}</b></div>
    <div class="pane" style="left:0;top:110px;width:${W}px;bottom:26px;border-top:0;overflow:hidden"><div style="display:flex;flex-wrap:wrap;gap:4px;padding:6px 14px 6px;border-bottom:1px solid #ECECEC">${picker}</div>
      <svg width="${W}" height="${H}" style="display:block">${g}</svg>
      <div style="padding:2px 14px 0;font-size:11px;color:#4D4D4D;line-height:1.35"><b>Fiscal quarters shown</b> (1 April to 31 March); the call ledger's year.quarter is read as calendar. Evidence and the seasonality basis are in the right panel.</div></div></div>
    <div class="pane vr" style="left:${W}px;top:110px;width:${1440 - W}px;bottom:26px;border-top:0;overflow:auto">${right}</div>
    ${foot(21, 'Forecast by fiscal quarter', 'RFI 2.2(d) predictive analytics, Annex A Q12 real-time and predictive, Annex B political and economic')}`;
    window.LIVE = 0; return h;
  }

  window.fcqView = view;
  HOOKS.push((ev, q) => {
    let n;
    if ((n = q('[data-fcq-stream]'))) { FCQ.stream = n.dataset.fcqStream; FCQ.q = null; render(); return true; }
    if ((n = q('[data-fcq-q]'))) { FCQ.q = +n.dataset.fcqQ; render(); return true; }
    return false;
  });
  if (typeof ROUTES !== 'undefined' && !ROUTES.some(r => r[0] === 'quarters')) ROUTES.push(['quarters', 'Forecast by fiscal quarter', view]);
})();
