/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// PHAROS Public Beta 1.0 Return from taking part (route 'alpha', state window.ALP) and alphaFor(seat) for the Home seat tiles.
// Alpha: the return a participant earns from taking part, above its hurdle rate. Computed only from what is on file:
// CAP (capital model extract), PD bills and demand, ENG runs and cases, REG.wf, FC_SHIFT. Modelled figures, not investment advice.
window.ALP = window.ALP || { p: null, h: 0.15, s: 0.4, f: 6, layer: 4, firm: 0, seat: undefined };
const ALPM = (function () {
  const HOUSE = { h: 0.15, s: 0.4 };
  // Supplier planning rule: investment a course needs, as a multiple of annual line value, with a floor (C$M).
  const MULT = { Build: [4, 8, 2, 6], Partner: [0.4, 1.5, 0.3, 1], Buy: [0.25, 0.9, 0.2, 0.6] };
  const HORIZON = 10; // years, stated planning horizon for the break-even margin
  const M = m => { const a = Math.abs(m), s = m < 0 ? '\u2212' : ''; if (a < 0.005) return 'C$0'; return s + 'C$' + (a >= 1000 ? (a / 1000).toFixed(1) + 'B' : a >= 100 ? Math.round(a).toLocaleString('en-CA') + 'M' : a >= 10 ? a.toFixed(1) + 'M' : a.toFixed(2) + 'M'); };
  const pc = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
  const pts = x => (x < 0 ? '\u2212' : '+') + Math.abs(Math.round(x * 1000) / 10).toFixed(1) + ' points';
  const ann = l => l.m / PD.bills[l.bill].top * PD.demand[l.bill];
  const caseOf = () => { const o = {}; ENG.cases.forEach(r => o[r.l.id] = r); return o; };
  const runOf = () => { const o = {}; ENG.runs.forEach(r => o[r.l.id] = r); return o; };
  const has = (r, id) => r.rs.some(x => x.id === id);
  const key = v => String(v);
  // ---- prime and capital stack, straight from the capital model grids
  function prime(h, s, f) {
    const e = CAP.at95[`${key(s)}|${f}`], eq = e ? e.eq : null;
    const price = f2 => CAP.anchor[`${key(s)}|${f2}|${key(h)}`];
    return { eq, npv: e ? e.npv : null, alpha: eq == null ? null : eq - h, price8: price(8), price, eqF: k => (CAP.at95[`${key(s)}|${k}`] || {}).eq,
      pirrPar: CAP.parity.pirr, pirrRec: CAP.rec.pirr, recPrice: CAP.rec.price };
  }
  const LAYN = s => /grant/i.test(s) ? 'Government grants and contracts' : /Infrastructure Bank/i.test(s) ? 'Infrastructure Bank junior debt' : /^Infrastructure equity/i.test(s) ? 'Infrastructure equity' : /^Senior/i.test(s) ? 'Senior bank debt' : /^Growth/i.test(s) ? 'Growth and defence equity' : /^Strategic/i.test(s) ? 'Strategic and engine partner' : s.split(':')[0];
  function layers(h, s, f) {
    const st = CAP.stack[key(s)] || CAP.stack['0.4'], P = prime(h, s, f);
    const dscr = (s === 0.4 && f === 6) ? CAP.parity.dscr : null;
    return st.src.map((x, i) => {
      const m = String(x[4]).match(/^(\d+)(?:-(\d+))?%/), req = m ? [m[1] / 100, (m[2] || m[1]) / 100] : null;
      let kind, earned = null, note;
      if (/grant/i.test(x[0])) { kind = 'grant'; earned = 0; note = 'Earns no financial return by design: paid on gates, non-dilutive. Its return is fiscal (see Government).'; }
      else if (/debt/i.test(x[0])) { kind = 'debt'; earned = req ? req[0] : null; note = `Earns its ${req ? pc(req[0]).replace('.0', '') + ' to ' + pc(req[1]).replace('.0', '') : ''} coupon when serviced. ${dscr ? 'Minimum debt cover on file for this case: ' + dscr.toFixed(2) + 'x.' : 'Debt cover for this case is not on file (on file only for 40% public, six flights).'}`; }
      else if (/^Infrastructure equity/i.test(x[0])) { kind = 'infra'; note = 'InfraCo\u2019s equity return is not on file in the capital model extract, so its alpha is not computed.'; }
      else { kind = 'equity'; earned = P.eq; note = `Earns the private equity return after the waterfall at the C$95M parity price with ${f} anchor flights a year (capital model grid).`; }
      const bar = req ? req[0] : h, alpha = earned == null ? null : earned - bar;
      return { i, name: LAYN(x[0]), full: x[0], pub: x[1] === 'public', amt: x[2], into: x[3], terms: x[4], req, kind, earned, note, bar, alpha, vsH: earned == null ? null : earned - h };
    });
  }
  // ---- suppliers named on bill lines
  function firms() {
    const F = {};
    ENG.lines.forEach(l => l.cd.forEach(c => { if (c[2] !== 'company') return; const f = F[c[0]] = F[c[0]] || { n: c[0], k: c[1], v: 0, ls: [] }; if (!f.ls.includes(l)) { f.v += ann(l); f.ls.push(l); } }));
    return Object.values(F).sort((a, b) => b.v - a.v);
  }
  function supplier(f, h) {
    const R = runOf();
    const rows = f.ls.map(l => { const r = R[l.id], course = r ? r.call[0] : 'Buy', mu = MULT[course] || MULT.Buy, a = ann(l);
      return { l, a, course, flagged: !!r, lo: Math.max(mu[2], mu[0] * a), hi: Math.max(mu[3], mu[1] * a) }; }).sort((x, y) => y.a - x.a);
    const R0 = rows.reduce((s, x) => s + x.a, 0), lo = rows.reduce((s, x) => s + x.lo, 0), hi = rows.reduce((s, x) => s + x.hi, 0);
    const crf = h / (1 - Math.pow(1 + h, -HORIZON));
    return { f, rows, rev: R0, lo, hi, pbLo: lo / R0, pbHi: hi / R0, mLo: lo * crf / R0, mHi: hi * crf / R0, crf };
  }
  // ---- government: Canadian-controlled content per public dollar, as impact.js defines it
  function billShares() {
    const cases = ENG.cases, land = new Set(cases.filter(r => r.call[0] === 'Build' || r.call[0] === 'Partner').map(r => r.l.id));
    return Object.values(PD.bills).map(b => { const ls = b.lines.filter(l => l.l), tot = ls.reduce((a, l) => a + l.m, 0), ca = ls.filter(l => l.k === 'ca').reduce((a, l) => a + l.m, 0), mv = ls.filter(l => l.k !== 'ca' && land.has(l.id)).reduce((a, l) => a + l.m, 0);
      return { b, tot, t: ca / tot, a: (ca + mv) / tot, d: PD.demand[b.id] }; });
  }
  function gov(s) {
    const bs = billShares(), D = bs.reduce((a, x) => a + x.d, 0), today = bs.reduce((a, x) => a + x.d * x.t, 0) / D, after = bs.reduce((a, x) => a + x.d * x.a, 0) / D;
    const st = CAP.stack[key(s)] || CAP.stack['0.4'];
    const target = bs.reduce((a, x) => a + (x.b.top - x.b.target) / x.b.top * x.d, 0);
    const offer = ENG.cases.reduce((a, r) => a + (r.l.c ? (r.l.m - r.l.c[0]) / r.bill.top * PD.demand[r.bill.id] : 0), 0);
    return { bs, D, today, after, goc: st.goc, priv: st.priv, lev: st.priv / st.goc, target, offer, shift: window.FC_SHIFT ? FC_SHIFT.value_b : null, upside: CAP.parity.tiers.split_goc + (CAP.rec.goc_up || 0) };
  }
  // ---- one number per function seat
  function alphaFor(seat) {
    const S = window.ALP || {}, h = S.h || HOUSE.h, s = S.s || HOUSE.s, cs = ENG.cases, sum = a => a.reduce((x, r) => x + r.annual, 0);
    if (seat === 'Operations and supply chain') { const mine = cs.filter(r => r.seat === seat && r.l.c), v = mine.reduce((a, r) => a + (r.l.m - r.l.c[0]) / r.bill.top * PD.demand[r.bill.id], 0);
      return { label: 'Cost-down on its open cases', value: M(v) + ' a year', basis: `${mine.length} open cases, each to the low end of its should-cost range, at the demand on file` }; }
    if (seat === 'Human capital and IP') { const w = cs.filter(r => has(r, 'hum'));
      return { label: 'People short, and lines waiting on crews', value: REG.wf.gap.toLocaleString('en-CA') + ' people', basis: `short of ${REG.wf.need.toLocaleString('en-CA')} needed by 2035; ${M(sum(w))} a year on ${w.length} open lines that wait on crews` }; }
    if (seat === 'Trade and cooperation') { const w = cs.filter(r => ['al', 'us', 'of'].includes(r.l.k) && (r.call[0] === 'Build' || r.call[0] === 'Partner'));
      return { label: 'Bought outside Canada that the calls would move', value: M(sum(w)) + ' a year', basis: `${w.length} open lines sourced abroad with a Build or Partner call` }; }
    if (seat === 'Legal and regulatory') { const w = cs.filter(r => has(r, 'permit'));
      return { label: 'Value held behind export permits', value: M(sum(w)) + ' a year', basis: `${w.length} open US-origin lines that need an export permit` }; }
    if (seat === 'Science and engineering') { const w = cs.filter(r => has(r, 'infra'));
      return { label: 'Value waiting on test capacity', value: M(sum(w)) + ' a year', basis: `${w.length} open lines that depend on a shared test stand or facility` }; }
    if (seat === 'Governance and project management') { const v = window.FC_SHIFT ? FC_SHIFT.value_b : null;
      return { label: 'Awards that must move', value: v == null ? 'not on file' : 'C$' + v + 'B', basis: v == null ? 'the funding forecast is not on file' : 'FY2027-28 to FY2030-31 awards, middle case, to reach the 70% Canadian share target' }; }
    const P = prime(h, s, 6);
    return { label: `Private equity return against the ${pc(h).replace('.0', '')} hurdle`, value: P.alpha == null ? 'not on file' : pts(P.alpha), basis: `${P.eq == null ? 'return not on file' : pc(P.eq)} at the C$95M parity price, six anchor flights, ${Math.round(s * 100)}% public (capital model)` };
  }
  const MP = m => 'C$' + m.toFixed(1) + 'M';
  return { MP, HOUSE, MULT, HORIZON, M, pc, pts, ann, caseOf, runOf, has, prime, layers, firms, supplier, billShares, gov, alphaFor };
})();
function alphaFor(seat) { return ALPM.alphaFor(seat); }

(function () {
  const H = window.HOOKS = window.HOOKS || [];
  H.push((ev, q) => {
    let n;
    if ((n = q('[data-alp-p]'))) { ALP.p = n.dataset.alpP; render(); return true; }
    if ((n = q('[data-alp-h]'))) { ALP.h = +n.dataset.alpH; render(); return true; }
    if ((n = q('[data-alp-s]'))) { ALP.s = +n.dataset.alpS; render(); return true; }
    if ((n = q('[data-alp-f]'))) { ALP.f = +n.dataset.alpF; render(); return true; }
    if ((n = q('[data-alp-layer]'))) { ALP.layer = +n.dataset.alpLayer; render(); return true; }
    if ((n = q('[data-alp-firm]'))) { ALP.firm = +n.dataset.alpFirm; render(); return true; }
    if ((n = q('[data-alp-line]'))) { openLine(n.dataset.alpLine); return true; }
    return false;
  });
})();

function alphaView() {
  const A = ALPM, S = ALP, M = A.M, pc = A.pc, pts = A.pts, h = S.h, s = S.s;
  const pc0 = x => pc(x).replace('.0%', '%');
  const short = (t, n) => { t = String(t); return t.length > n ? t.slice(0, n - 1).trim() + '…' : t; };
  const wrap = (t, n, max = 2) => { const w = String(t).split(' '), o = []; let c = ''; w.forEach(x => { if ((c + ' ' + x).trim().length > n && c) { o.push(c); c = x; } else c = (c + ' ' + x).trim(); }); if (c) o.push(c); if (o.length > max) { o.length = max; o[max - 1] = short(o[max - 1] + ' …', n); } return o.map(x => short(x, n)); };
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" fill="${o.c || '#051C2C'}" text-anchor="${o.a || 'start'}" font-weight="${o.w || 500}" ${o.cl ? `class="${o.cl}"` : ''} paint-order="stroke" stroke="#fff" stroke-width="${o.sw == null ? 3 : o.sw}">${esc(t)}</text>`;
  const lab = (x, y, t, o = {}) => T(x, y, t, Object.assign({ fs: 10.5, c: '#4D4D4D', cl: 'l', sw: 0 }, o));
  // default participant from the acting seat
  const SEATMAP = { 'Capital and commercial': 'prime', 'Operations and supply chain': 'supplier', 'Trade and cooperation': 'supplier', 'Science and engineering': 'supplier', 'Governance and project management': 'gov', 'Legal and regulatory': 'gov', 'Human capital and IP': 'gov' };
  if (S.seat !== (window.SEAT || null) || !S.p) { S.seat = window.SEAT || null; S.p = SEATMAP[S.seat] || 'prime'; }
  const P0 = [['prime', 'The prime'], ['investor', 'An investor, by layer'], ['supplier', 'A supplier on the bill'], ['gov', 'The Government (DND as buyer)']];
  const pill = (attr, v, label, on) => `<span class="pill" ${attr}="${v}" style="cursor:pointer;padding:4px 10px;${on ? 'background:#C9D6FF;border-color:#051C2C;color:#051C2C;font-weight:600' : ''}">${esc(label)}</span>`;
  const FIRMS = A.firms(), topF = FIRMS.slice(0, 8); if (S.firm >= topF.length) S.firm = 0;
  const CS = A.caseOf(), cases = ENG.cases;
  const RULES = [], ACT = [];
  let head = '', left = '', leftTitle = '', row2 = '', movesTitle = 'What moves it', moves = '', action = '', primary = 'cfo';
  let rip = { from: '', lines: [], exclude: null, gov: false };
  const mlvCases = cases.filter(r => r.bill.id === 'mlv').map(r => r.l);
  const hasPrice = CAP.anchor[`${s}|8|${h}`] != null;

  if (S.p === 'prime' || S.p === 'investor') {
    row2 = `<span class="lab">${S.p === 'prime' ? 'Anchor flights a year at the C$95M parity price' : 'Flights at C$95M'}</span>${[3, 6, 8].map(f => pill('data-alp-f', f, f + (f === 6 && S.p === 'prime' ? ' (parity case)' : ''), S.f === f)).join('')}`;
  }
  if (S.p === 'prime') {
    const P = A.prime(h, s, S.f), inst = 'Canada Rocket Company';
    head = P.eq == null ? `The equity return for ${inst} at this mix is not on file.` : `${inst} on the MLV bill earns ${pc(P.eq)} on private equity at the C$95M parity price with ${S.f} anchor flights a year: alpha ${pts(P.alpha)} against the ${pc0(h)} hurdle.${hasPrice ? ` At ${A.MP(P.price8)} a flight for eight flights, alpha reaches zero.` : ` The price that earns ${pc0(h)} is not on file.`}`;
    leftTitle = 'Return build-up against the hurdle';
    // bars: equity IRR at 3/6/8 flights, toll, then project IRR parity and toll
    const bars = [[`3 flights at C$95M`, P.eqF(3), 'eq', 3], [`6 flights at C$95M`, P.eqF(6), 'eq', 6], [`8 flights at C$95M`, P.eqF(8), 'eq', 8], [hasPrice ? `8 flights at ${A.MP(P.price8)}` : 'Price for the hurdle', hasPrice ? h : null, 'toll'], ['Parity, six at C$95M', P.pirrPar, 'pirr'], [`Toll, eight at ${A.MP(P.recPrice)}`, P.pirrRec, 'pirr']];
    const top = Math.max(0.2, h + 0.03), Y = v => 300 - v / top * 240, bw = 44, X = i => 24 + i * 60 + (i >= 4 ? 14 : 0);
    const neg = Math.max(0, ...bars.map(b => b[1] < 0 ? Y(b[1]) - 300 : 0)); // a loss hangs under the line, so the names move down
    let g = lab(20, 26, 'Private equity IRR after the waterfall') + lab(278, 26, 'Project IRR, 40% public');
    [0.05, 0.1, 0.15, 0.2].filter(v => v <= top).forEach(v => { g += `<line x1="16" x2="384" y1="${Y(v)}" y2="${Y(v)}" stroke="#EEF0F2"/>`; });
    g += `<line x1="16" x2="384" y1="${Y(0)}" y2="${Y(0)}" stroke="#4D4D4D"/>`;
    bars.forEach((b, i) => { const x = X(i), v = b[1], on = b[2] === 'eq' && b[3] === S.f;
      if (v == null) g += `<rect x="${x}" y="${Y(h)}" width="${bw}" height="${Y(0) - Y(h)}" fill="#fff" stroke="#9A9A9A" stroke-dasharray="3 3"/>` + T(x + bw / 2, Y(h) - 6, 'not on file', { fs: 10, a: 'middle', c: '#4D4D4D' });
      else g += `<rect x="${x}" y="${Math.min(Y(v), Y(0))}" width="${bw}" height="${Math.max(1, Math.abs(Y(0) - Y(v)))}" fill="${on ? '#051C2C' : b[2] === 'toll' ? '#8FB0FF' : b[2] === 'pirr' ? '#9AA6B2' : '#C9D6FF'}"/>` + T(x + bw / 2, Math.min(Y(v), Y(0)) - 6, pc(v), { fs: 11, a: 'middle', w: 700, cl: 'm', c: on ? '#051C2C' : '#051C2C' });
      wrap(b[0], 11, 3).forEach((t, k) => { g += T(x + bw / 2, 318 + neg + k * 12, t, { fs: 10, a: 'middle', c: on ? '#051C2C' : '#4D4D4D', w: on ? 600 : 500, sw: 0 }); }); });
    g += `<line x1="16" x2="384" y1="${Y(h)}" y2="${Y(h)}" stroke="#051C2C" stroke-width="1.6" stroke-dasharray="6 4"/>` + T(20, Y(h) - 5, `hurdle ${pc0(h)}`, { fs: 11, w: 700 });
    if (P.eq != null) { const i = [3, 6, 8].indexOf(S.f), x = X(i) + bw + 4; g += `<path d="M${x} ${Y(P.eq)}h5V${Y(h)}h-5" fill="none" stroke="#051C2C" stroke-width="1.2"/>` + T(20, 384 + neg, `Alpha at ${S.f} flights: ${pts(P.alpha)}`, { fs: 15, w: 700, c: '#051C2C', sw: 0 }) + T(20, 402 + neg, `${pc(P.eq)} earned less the ${pc0(h)} hurdle, private equity after the waterfall`, { fs: 11, c: '#4D4D4D', sw: 0 }); }
    g += `<line x1="270" x2="270" y1="40" y2="350" stroke="#D9D9D9"/>`;
    left = `<svg width="400" height="412" style="display:block">${g}</svg>`;
    RULES.push(`Alpha = private equity IRR after the waterfall minus the hurdle. The hurdle applies to equity, as in the waterfall on file (${CAP.tiers.join('; ')}).`,
      `Equity IRR at C$95M by public share and flights, and the anchor price that earns 12% or 15%, are read from the capital model grid as at ${CAP.asat}. An 18% price is not in the grid.`,
      `Project IRR (unlevered, after tax) is on file for two cases only, both at 40% public.`);
    const tor = CAP.tornado.slice().sort((a, b) => (b.up - b.down) - (a.up - a.down)).slice(0, 5), mx = Math.max(...tor.map(t => Math.max(t.up, -t.down))), ax = 200, k = 150 / mx;
    let tg = lab(0, 12, 'NPV at FID moves, C$M (capital model tornado)');
    tor.forEach((t, i) => { const y = 24 + i * 34, dw = -t.down * k, uw = t.up * k; tg += T(0, y + 9, short(t.name, 34), { fs: 11, sw: 0 });
      if (dw) tg += `<rect x="${ax - dw}" y="${y + 14}" width="${dw}" height="10" fill="#9AA6B2"/>` + T(ax - dw - 3, y + 23, M(t.down), { fs: 9.5, a: 'end', c: '#4D4D4D', cl: 'm', sw: 0 });
      if (uw) tg += `<rect x="${ax}" y="${y + 14}" width="${uw}" height="10" fill="#8FB0FF"/>` + T(ax + uw + 3, y + 23, '+' + M(t.up), { fs: 9.5, c: '#051C2C', cl: 'm', sw: 0 }); });
    tg += `<line x1="${ax}" x2="${ax}" y1="34" y2="${24 + tor.length * 34}" stroke="#4D4D4D"/>`;
    const prices = [3, 6, 8].map(f => [f, P.price(f)]);
    moves = `<svg width="370" height="${30 + tor.length * 34}" style="display:block">${tg}</svg>
      <div style="font-size:12px;color:#051C2C;line-height:1.45;margin-top:8px"><span class="lab">Anchor price that earns ${pc0(h)}, ${pc0(s)} public</span><br>${prices.some(p => p[1] != null) ? prices.map(p => `${p[0]} flights: <b class="mono">${p[1] != null ? A.MP(p[1]) : 'not on file'}</b>`).join(' · ') : 'Not in the capital model grid for this hurdle.'}</div>`;
    const nm = n => (n < 0 ? '\u2212' : '') + 'C$' + Math.abs(n).toLocaleString('en-CA') + 'M';
    moves += `<div style="font-size:12px;color:#051C2C;line-height:1.45;margin-top:10px"><span class="lab">Measures on file, 40% public</span><br>NPV at FID: <b class="mono">${nm(CAP.parity.npv)}</b> at parity, <b class="mono">${nm(CAP.rec.npv)}</b> at the toll. Payback year ${CAP.parity.pay} at parity, ${CAP.rec.payback} at the toll.</div>`;
    action = hasPrice ? `Price the anchor as a toll at <b>${A.MP(P.price8)}</b> a flight for eight flights a year; at C$95M every flight case stays below the hurdle.` : `The grid gives no anchor price for a ${pc0(h)} return. Set the hurdle at 12% or 15% to read one, or ask the capital model for it.`;
    primary = 'cfo';
    rip = { from: inst, lines: mlvCases, exclude: inst };
  }
  if (S.p === 'investor') {
    const LY = A.layers(h, s, S.f); if (S.layer >= LY.length) S.layer = 0; const z = LY[S.layer];
    const PL = n => ({ 'Government grants and contracts': 'Grants', 'Infrastructure Bank junior debt': 'Junior debt', 'Infrastructure equity': 'Infrastructure equity', 'Senior bank debt': 'Senior debt', 'Growth and defence equity': 'Growth equity', 'Strategic and engine partner': 'Strategic partner' })[n] || short(n, 18);
    row2 += `<span style="width:10px"></span><span class="lab">Layer</span>${LY.map(x => pill('data-alp-layer', x.i, PL(x.name), x.i === S.layer)).join('')}`;
    const reqT = z.req ? (z.req[0] === z.req[1] ? pc0(z.req[0]) : pc0(z.req[0]) + ' to ' + pc0(z.req[1])) : null;
    if (z.kind === 'equity') head = `${z.name} (${M(z.amt)} into ${z.into}) earns ${pc(z.earned)} at C$95M with ${S.f} flights against ${reqT ? 'a required ' + reqT + ' on file' : 'the ' + pc0(h) + ' hurdle (no required return on file)'}: alpha ${pts(z.alpha)}.`;
    else if (z.kind === 'debt') head = `${z.name} (${M(z.amt)} into ${z.into}) earns its ${reqT} coupon when serviced: alpha zero on its own terms, ${pts(z.vsH)} against the ${pc0(h)} hurdle.`;
    else if (z.kind === 'grant') head = `${z.name} (${M(z.amt)} at ${pc0(s)} public) earns no financial return by design; what it buys is a fiscal return, shown under The Government.`;
    else head = `${z.name} puts ${M(z.amt)} into ${z.into} for a ${reqT} target; its earned return is not on file, so its alpha is not computed.`;
    leftTitle = 'Required and earned, by layer';
    const X0 = 140, XW = 210, top = 0.27, X = v => X0 + v / top * XW;
    let g = lab(0, 18, 'Required (band) and earned (bar), this case');
    [0, 0.1, 0.2].forEach(v => { g += `<line x1="${X(v)}" x2="${X(v)}" y1="30" y2="${30 + LY.length * 48}" stroke="#EEF0F2"/>` + T(X(v), 44 + LY.length * 48, pc0(v), { fs: 9.5, a: 'middle', c: '#9A9A9A', cl: 'm', sw: 0 }); });
    g += `<rect x="-14" y="${32 + S.layer * 48}" width="400" height="44" fill="#E8F1FD"/>`;
    g += `<line x1="${X(h)}" x2="${X(h)}" y1="28" y2="${30 + LY.length * 48}" stroke="#051C2C" stroke-width="1.4" stroke-dasharray="5 4"/>` + T(X(h), 26, `hurdle ${pc0(h)}`, { fs: 10.5, a: 'middle', w: 700 });
    LY.forEach((x, i) => { const y = 34 + i * 48, on = i === S.layer;
      g += `<g data-alp-layer="${i}" style="cursor:pointer"><rect x="-14" y="${y - 2}" width="400" height="44" fill="transparent"/>`;
      wrap(x.name, 21, 2).forEach((t, k2) => { g += T(4, y + 14 + k2 * 13, t, { fs: 11, w: on ? 700 : 500, sw: 0 }); });
      g += T(4, y + 40, M(x.amt) + ' · ' + (x.pub ? 'public' : 'private'), { fs: 9.5, c: '#4D4D4D', sw: 0 });
      if (x.req) g += `<rect x="${X(x.req[0])}" y="${y + 4}" width="${Math.max(3, X(x.req[1]) - X(x.req[0]))}" height="12" fill="#C9D6FF"/>` + T(X(x.req[1]) + 4, y + 14, x.req[0] === x.req[1] ? pc0(x.req[0]) : pc0(x.req[0]) + '-' + pc0(x.req[1]), { fs: 9.5, c: '#4D4D4D', cl: 'm', sw: 3 });
      else g += T(X0, y + 14, 'no required return on file', { fs: 10, c: '#4D4D4D', sw: 3 });
      if (x.earned != null) g += `<rect x="${X0}" y="${y + 21}" width="${Math.max(2, X(x.earned) - X0)}" height="12" fill="${on ? '#051C2C' : '#051C2C'}"/>` + T(X(x.earned) + 4, y + 31, pc(x.earned) + (x.alpha != null && x.kind === 'equity' ? ' · alpha ' + pts(x.alpha) : ''), { fs: 9.5, c: on ? '#051C2C' : '#051C2C', w: 600, cl: 'm', sw: 3 });
      else g += `<rect x="${X0}" y="${y + 21}" width="60" height="12" fill="#fff" stroke="#9A9A9A" stroke-dasharray="3 3"/>` + T(X0 + 66, y + 31, 'earned return not on file', { fs: 9.5, c: '#4D4D4D', sw: 3 });
      g += '</g>'; });
    left = `<svg width="400" height="${52 + LY.length * 48}" style="display:block"><g transform="translate(14,0)">${g}</g></svg>`;
    RULES.push('Alpha for a layer = what it earns minus the low end of its required return on file; with no required return on file, minus the selected hurdle.', 'Equity layers earn the private equity IRR after the waterfall from the capital model grid. Debt earns its coupon when serviced. Grants earn nothing by design.', `Layer sizes are the capital stack on file at ${pc0(s)} Government of Canada share.`);
    movesTitle = 'What moves this layer';
    const amtAt = v => (CAP.stack[String(v)].src[z.i] || [0, 0, 0])[2], sh = Object.keys(CAP.stack).map(Number).sort(), mx = Math.max(...sh.map(amtAt));
    let sg = lab(0, 12, `${short(z.name, 30)}, C$M, by public share`);
    sh.forEach((v, i) => { const a = amtAt(v), hh = mx ? a / mx * 70 : 0, x = 10 + i * 70, on = v === s;
      sg += `<rect x="${x}" y="${100 - hh}" width="40" height="${Math.max(1, hh)}" fill="${on ? '#051C2C' : '#C9D6FF'}"/>` + T(x + 20, 96 - hh, M(a), { fs: 9.5, a: 'middle', cl: 'm', sw: 0 }) + T(x + 20, 116, pc0(v), { fs: 10, a: 'middle', c: '#4D4D4D', sw: 0 }); });
    const eqs = [3, 6, 8].map(f => [f, (CAP.at95[`${s}|${f}`] || {}).eq]);
    moves = `<svg width="370" height="124" style="display:block">${sg}</svg><div style="font-size:12px;color:#051C2C;line-height:1.45;margin-top:6px">${esc(z.note)}</div><div style="font-size:12px;color:#051C2C;line-height:1.45;margin-top:6px"><span class="lab">Equity return by anchor flights, ${pc0(s)} public</span><br>${eqs.map(e => `${e[0]} flights: <b class="mono">${e[1] != null ? pc(e[1]) : 'not on file'}</b>`).join(' · ')}</div>`;
    action = z.kind === 'equity' ? `Commit on a priced anchor, not at parity: eight flights at ${hasPrice ? A.MP(CAP.anchor[`${s}|8|${h}`]) : 'a price not on file'} brings equity to the ${pc0(h)} hurdle.` : z.kind === 'debt' ? 'Debt clears on cover, not on alpha: test the case on minimum debt cover in the capital model.' : z.kind === 'grant' ? 'Judge this layer on the fiscal return: open Impact for Canadian-controlled content per public dollar.' : 'Ask the capital model for the InfraCo equity return before sizing this layer.';
    primary = 'capital';
    const vehicle = l => { let p = ENG.byId[l.p], top = l; while (p && p.p) { top = p; p = ENG.byId[p.p]; } return top; };
    const infra = l => /Launch operations/i.test(vehicle(l).n) || (CS[l.id] && A.has(CS[l.id], 'infra'));
    rip = { from: z.name, lines: mlvCases.filter(l => z.into === 'InfraCo' ? infra(l) : !infra(l)), exclude: null };
    RULES.push(`Ripple: VehicleCo money runs to the MLV vehicle lines; InfraCo money to lines under Launch operations or that depend on a shared test stand.`);
  }
  if (S.p === 'supplier') {
    const f = topF[S.firm], X = A.supplier(f, h);
    row2 = `<span class="lab">Firm named on bill lines</span>${topF.map((x, i) => pill('data-alp-firm', i, short(x.n.replace(/\s*\(.*\)/, ''), 22), i === S.firm)).join('')}`;
    const yr = v => v >= 10 ? Math.round(v) : v.toFixed(1);
    head = `${short(f.n, 48)} is named on ${X.rows.length} line${X.rows.length === 1 ? '' : 's'} worth ${M(X.rev)} a year if it wins them all; the courses need ${M(X.lo)} to ${M(X.hi)}, paid back in ${yr(X.pbLo)} to ${yr(X.pbHi)} years of line revenue. Margin is not on file, so alpha is not computed.`;
    leftTitle = 'Payback in years of line revenue';
    const rows = X.rows.slice(0, 7), raw = Math.max(...rows.map(r => r.hi / r.a), X.pbHi), stepY = raw <= 2 ? 0.5 : raw <= 5 ? 1 : raw <= 12 ? 2 : 5, mxY = Math.ceil(raw * 1.15 / stepY) * stepY, X0 = 196, XW = 140, PX = v => X0 + Math.min(v, mxY) / mxY * XW;
    let g = lab(0, 18, 'Each line: investment its course needs ÷ line revenue');
    Array.from({ length: Math.round(mxY / stepY) + 1 }, (_, k) => +(k * stepY).toFixed(1)).filter((v, k, a) => k % Math.ceil(a.length / 5) === 0).forEach(v => { g += `<line x1="${PX(v)}" x2="${PX(v)}" y1="28" y2="${44 + (rows.length + 1) * 40}" stroke="#EEF0F2"/>` + T(PX(v), 58 + (rows.length + 1) * 40, v + ' yr', { fs: 9.5, a: 'middle', c: '#9A9A9A', cl: 'm', sw: 0 }); });
    const rowG = (y, name, sub, lo, hi, bold, id) => `<g ${id ? `data-alp-line="${id}" style="cursor:pointer"` : ''}>${T(0, y + 12, short(name, 28), { fs: 11, w: bold ? 700 : 600, sw: 0 })}${T(0, y + 26, short(sub, 36), { fs: 9.5, c: '#4D4D4D', sw: 0 })}<rect x="${PX(lo)}" y="${y + 6}" width="${Math.max(3, PX(hi) - PX(lo))}" height="14" fill="${bold ? '#051C2C' : '#8FB0FF'}"/>${T(Math.min(PX(hi) + 4, 346), y + 17, yr(lo) + '-' + yr(hi), { fs: 9.5, cl: 'm', c: '#051C2C', sw: 3 })}</g>`;
    g += rowG(30, 'All lines named', `${M(X.rev)} a year · ${M(X.lo)} to ${M(X.hi)}`, X.pbLo, X.pbHi, 1);
    rows.forEach((r, i) => { g += rowG(30 + (i + 1) * 40, r.l.n, `${r.course}${r.flagged ? '' : ' (no flag)'} · ${M(r.a)} a year`, r.lo / r.a, r.hi / r.a, 0, r.l.id); });
    if (X.rows.length > rows.length) g += T(0, 46 + (rows.length + 1) * 40, `and ${X.rows.length - rows.length} more line${X.rows.length - rows.length > 1 ? 's' : ''}`, { fs: 10.5, c: '#4D4D4D', sw: 0 });
    left = `<svg width="400" height="${66 + (rows.length + 1) * 40}" style="display:block"><g transform="translate(14,0)">${g}</g></svg>`;
    RULES.push('Planning rule, not a quote: investment = annual line value times Build 4 to 8 (floor C$2M to C$6M), Partner 0.4 to 1.5 (floor C$0.3M to C$1M), Buy 0.25 to 0.9 (floor C$0.2M to C$0.6M).', 'The course is the engine\u2019s call on each line; a line the engine did not flag is treated as Buy. Revenue assumes the firm wins every line it is named on.', `Margin is not on file (the should-cost carries overhead and margin together). To clear ${pc0(h)} over ${A.HORIZON} years it would need ${pc0(X.mLo)} to ${pc0(X.mHi)} of line revenue.`);
    movesTitle = 'What moves it';
    moves = `<div style="font-size:12px;color:#051C2C;line-height:1.45"><span class="lab">Margin needed to earn ${pc0(h)} over ${A.HORIZON} years</span><div class="mono" style="font-size:20px;color:#051C2C;font-weight:600;margin:2px 0">${pc0(X.mLo)} to ${pc0(X.mHi)}</div>of line revenue, on the planning rule. ${X.mLo > 1 ? 'Above 100%: the courses cost more than the lines can repay in that time.' : X.mHi < 0.3 ? 'Within reach for most manufacturers if the lines are won.' : 'Possible on the low case; the high case needs a larger share of the lines.'}</div>
      <div class="lab" style="margin-top:12px">Its largest lines, by the call</div>${X.rows.slice(0, 4).map(r => `<div data-alp-line="${r.l.id}" style="cursor:pointer;padding:5px 0;border-bottom:1px solid #F0F0F0;font-size:12px;line-height:1.3"><b style="color:#051C2C;font-weight:600">${esc(short(r.l.n, 44))}</b><br><span style="color:#4D4D4D">${r.course} · ${M(r.a)} a year · ${PD.bills[r.l.bill].name}</span></div>`).join('')}`;
    action = `Win the largest line first: ${esc(short(X.rows[0].l.n, 40))} carries ${pc0(X.rows[0].a / X.rev)} of the revenue on file. Open it on the Operations board.`;
    primary = 'ops';
    rip = { from: f.n, lines: f.ls, exclude: f.n };
  }
  if (S.p === 'gov') {
    const G = A.gov(s), c = x => 'C$' + x.toFixed(2);
    head = `For the Government, ${c(G.today)} of every dollar spent on the four bills on file goes to Canadian-controlled firms today and ${c(G.after)} after the calls; the capital model gives no IRR for the public layer, so this is a fiscal return, not an IRR.`;
    leftTitle = 'What the public share buys';
    const BW = 360, bar = (y, segs) => { let x = 0; return segs.map(q => { const w = q[0] * BW, o = `<rect x="${20 + x}" y="${y}" width="${Math.max(0, w - 1)}" height="20" fill="${q[1]}" ${q[2] ? 'stroke="#051C2C" stroke-dasharray="3 2"' : ''}/>`; x += w; return o; }).join(''); };
    let g = lab(20, 18, 'Each dollar spent on the four bills, by demand on file');
    g += bar(30, [[G.today, '#051C2C'], [G.after - G.today, '#C9D6FF', 1], [1 - G.after, '#E3E6EA']]);
    g += T(20, 66, `${c(G.today)} Canadian-controlled today`, { fs: 11, w: 600, sw: 0 }) + T(20, 80, `+${c(G.after - G.today)} if the Build and Partner calls land · ${c(1 - G.after)} stays abroad or unsourced`, { fs: 10, c: '#4D4D4D', sw: 0 });
    g += lab(20, 114, `Capital at ${pc0(s)} public`);
    const tot = G.goc + G.priv; g += bar(124, [[G.goc / tot, '#051C2C'], [G.priv / tot, '#8FB0FF']]);
    g += T(20, 160, `${M(G.goc)} public brings ${M(G.priv)} private: ${c(G.lev)} per public dollar`, { fs: 11, w: 600, sw: 0 }) + T(20, 174, `Public upside above the hurdle on file: ${M(G.upside)} in both modelled cases`, { fs: 10, c: '#4D4D4D', sw: 0 });
    g += lab(20, 208, 'Cost-down against target price, a year');
    const mxC = Math.max(G.target, G.offer); g += `<rect x="20" y="218" width="${G.target / mxC * BW}" height="16" fill="#9AA6B2"/><rect x="20" y="240" width="${G.offer / mxC * BW}" height="16" fill="#8FB0FF"/>`;
    g += T(24, 230, `Target asks ${M(G.target)}`, { fs: 10.5, c: '#fff', w: 600, sw: 0 }) + T(G.offer / mxC * BW > 170 ? 24 : 26 + G.offer / mxC * BW, 252, `Open cases offer ${M(G.offer)}`, { fs: 10.5, c: G.offer / mxC * BW > 170 ? '#fff' : '#051C2C', w: 600, sw: 0 });
    g += lab(20, 290, 'Awards that must move to Canadian-controlled firms');
    g += T(20, 314, G.shift == null ? 'Not on file' : `C$${G.shift}B over FY2027-28 to FY2030-31`, { fs: 15, w: 700, cl: 'm', sw: 0 });
    left = `<svg width="400" height="330" style="display:block">${g}</svg>`;
    RULES.push('Canadian-controlled content as Impact defines it: share of each bill\u2019s leaf-line cost with a Canadian-controlled source today; after the calls adds lines with a Build or Partner call. Weighted by each bill\u2019s demand on file.', 'Cost-down: the bills\u2019 top price less target price, at demand; the cases offer the gap to the low end of each should-cost range.', 'The grants layer is 0% and non-dilutive; the public share above the 15% tier is C$0 in both modelled cases, so no public IRR is given.');
    movesTitle = 'Bill by bill';
    moves = `<div class="lab">Canadian-controlled share by cost, today to after the calls</div>` + G.bs.map(x => `<div style="padding:6px 0;border-bottom:1px solid #F0F0F0"><div style="display:flex;justify-content:space-between;font-size:12px"><b style="color:#051C2C">${esc(x.b.name)}</b><span style="color:#4D4D4D">${M(x.d)} a year</span></div><svg width="370" height="16" style="display:block;margin-top:3px"><rect x="0" y="2" width="260" height="11" fill="#E3E6EA"/><rect x="0" y="2" width="${x.a * 260}" height="11" fill="#C9D6FF" stroke="#051C2C" stroke-dasharray="3 2"/><rect x="0" y="2" width="${x.t * 260}" height="11" fill="#8FB0FF"/><text x="368" y="12" font-size="10.5" class="m" fill="#051C2C" text-anchor="end">${Math.round(x.t * 100)}% to ${Math.round(x.a * 100)}%</text></svg></div>`).join('');
    action = `Back the Build and Partner calls: they move ${c(G.after - G.today)} of every dollar on the bills to Canadian-controlled firms. Open Impact for the calls by seat.`;
    primary = 'impact';
    rip = { from: 'DND as buyer', lines: cases.filter(r => r.call[0] !== 'Buy').map(r => r.l), exclude: null, gov: true };
  }

  // ---- ripple graph
  const RG = (function () {
    const Ls = rip.lines, v = A.ann, W = 640, XS = [62, 188, 314, 440, 566];
    const depthAnc = l => { const ch = [l]; let p = ENG.byId[l.p]; while (p) { ch.unshift(p); p = ENG.byId[p.p]; } return ch.length > 3 ? ch[2] : ch[Math.max(1, ch.length - 2)] || l; };
    const sumBy = (arr, kf, vf) => { const o = {}; arr.forEach(x => { const k = kf(x); if (k == null) return; o[k] = (o[k] || 0) + vf(x); }); return o; };
    const lines = Ls.slice().sort((a, b) => v(b) - v(a)), sl = lines.slice(0, 4);
    const asv = sumBy(Ls, l => depthAnc(l).id, v), asm = Object.keys(asv).sort((a, b) => asv[b] - asv[a]).slice(0, 4).map(id => ENG.byId[id]);
    const fv = {}, fk = {}; Ls.forEach(l => l.cd.forEach(c => { if (c[2] !== 'company' || c[0] === rip.exclude) return; fv[c[0]] = (fv[c[0]] || 0) + v(l); fk[c[0]] = c[1]; }));
    const fl = Object.keys(fv).sort((a, b) => fv[b] - fv[a]).slice(0, 4);
    const rc = Ls.map(l => CS[l.id]).filter(Boolean);
    const sv = sumBy(rc, r => r.seat, r => r.annual), seats = Object.keys(sv).sort((a, b) => sv[b] - sv[a]).slice(0, 5);
    const bs = A.billShares(), bv = sumBy(Ls, l => l.bill, v), billsT = Object.keys(bv).sort((a, b) => bv[b] - bv[a]).slice(0, rip.gov ? 2 : 2);
    const hum = rc.filter(r => A.has(r, 'hum'));
    const nat = billsT.map(id => { const x = bs.find(q => q.b.id === id); return { id: 'b:' + id, t: ['Canadian-controlled', short('share of ' + x.b.name, 20)], sub: `${Math.round(x.t * 100)}% today, ${Math.round(x.a * 100)}% after`, bill: id }; });
    if (hum.length) nat.push({ id: 'people', t: ['People short', 'by 2035'], sub: `${REG.wf.gap.toLocaleString('en-CA')} of ${REG.wf.need.toLocaleString('en-CA')}` });
    const ys = (n, i) => { const top = 66, bot = 470, sp = n > 1 ? Math.min(118, (bot - top) / (n - 1)) : 0, start = n > 1 ? (top + bot) / 2 - sp * (n - 1) / 2 : (top + bot) / 2; return start + i * sp; };
    const P = {}; const put = (k, col, arr, idf) => arr.forEach((x, i) => P[k + idf(x)] = [XS[col], ys(arr.length, i)]);
    put('l:', 0, sl, l => l.id); put('a:', 1, asm, a => a.id); put('f:', 2, fl, f => f); put('s:', 3, seats, s2 => s2); put('n:', 4, nat, n => n.id);
    let g = ['Its lines', 'What they feed', 'Other firms named', 'Seats that own the cases', 'National measures'].map((t, i) => lab(XS[i], 22, t, { a: 'middle', fs: 10 })).join('');
    const inc = {}; const E = [];
    const edge = (a, b, val, labTxt) => { if (!P[a] || !P[b] || !(val > 0)) return; E.push([a, b, val, labTxt]); if (!inc[b] || inc[b][2] < val) inc[b] = [a, b, val, labTxt]; };
    const mm = x => 'C$' + (x >= 100 ? Math.round(x).toLocaleString('en-CA') : x.toFixed(1)) + 'M';
    sl.forEach(l => edge('l:' + l.id, 'a:' + depthAnc(l).id, v(l), mm(v(l))));
    asm.forEach(a => fl.forEach(f => { const ls = Ls.filter(l => depthAnc(l) === a && l.cd.some(c => c[0] === f)); edge('a:' + a.id, 'f:' + f, ls.reduce((s2, l) => s2 + v(l), 0), ls.length + ' line' + (ls.length > 1 ? 's' : '')); }));
    fl.forEach(f => seats.forEach(st => { const n = rc.filter(r => r.seat === st && r.l.cd.some(c => c[0] === f)).length; edge('f:' + f, 's:' + st, n, n + ' case' + (n > 1 ? 's' : '')); }));
    seats.forEach(st => { nat.forEach(n => { if (n.bill) { const w = rc.filter(r => r.seat === st && r.bill.id === n.bill && r.call[0] !== 'Buy'); edge('s:' + st, 'n:' + n.id, w.reduce((a2, r) => a2 + r.annual, 0), mm(w.reduce((a2, r) => a2 + r.annual, 0))); }
      if (n.id === 'people') { const w = hum.filter(r => r.seat === st); edge('s:' + st, 'n:people', w.reduce((a2, r) => a2 + r.annual, 0), w.length + ' crew line' + (w.length > 1 ? 's' : '')); }
}); });
    const mxv = Math.max(1, ...E.map(e => e[2]));
    E.forEach(e => { const [x1, y1] = P[e[0]], [x2, y2] = P[e[1]], best = inc[e[1]] === e || inc[e[1]][0] === e[0];
      g += `<path d="M${x1 + 15} ${y1}L${x2 - 19} ${y2}" fill="none" stroke="${best ? '#051C2C' : '#AEB8C4'}" stroke-opacity="${best ? 0.8 : 0.7}" stroke-width="${best ? 1.8 : 1.1}" marker-end="url(#alp-ar${best ? 'b' : ''})"/>`; });
    Object.values(inc).forEach(e => { const [x2, y2] = P[e[1]]; if (e[3]) g += T(x2 - 22, y2 - 8, e[3], { fs: 9.5, a: 'end', c: '#051C2C', w: 600, sw: 3 }); });
    sl.forEach(l => { const [x, y] = P['l:' + l.id]; g += `<g data-alp-line="${l.id}" style="cursor:pointer">${N(x, y, { c: l.k, i: partIcon(l), s: 26, t: wrap(l.n.replace(/ \(.*\)/, ''), 18), fs: 10.5, sub: M(v(l)) + ' a year' })}</g>`; });
    asm.forEach(a => { const [x, y] = P['a:' + a.id]; g += N(x, y, { col: '#051C2C', i: 'system', s: 26, t: [short(a.n.replace(/ \(.*\)/, ''), 19), short(PD.bills[a.bill].name, 19)], fs: 10.5, sub: M(asv[a.id]) + ' a year' }); });
    fl.forEach(f => { const [x, y] = P['f:' + f]; g += N(x, y, { c: fk[f], i: 'company', s: 26, t: wrap(f.replace(/\s*\(.*\)/, ''), 18), fs: 10.5, sub: M(fv[f]) + ' of these lines' }); });
    seats.forEach(st => { const [x, y] = P['s:' + st]; g += N(x, y, { col: '#051C2C', i: 'person', s: 26, t: wrap(st, 18), fs: 10.5, sub: M(sv[st]) + ' a year' }); });
    nat.forEach(n => { const [x, y] = P['n:' + n.id]; g += N(x, y, { col: '#051C2C', i: n.id === 'people' ? 'person' : 'agency', s: 26, t: n.t, fs: 10.5, sub: n.sub }); });
    const more = [lines.length > 4 ? `and ${lines.length - 4} more lines` : '', Object.keys(fv).length > 4 ? `and ${Object.keys(fv).length - 4} more firms` : ''];
    if (more[0]) g += T(XS[0], 528, more[0], { fs: 10, a: 'middle', c: '#4D4D4D', sw: 0 });
    if (more[1]) g += T(XS[2], 528, more[1], { fs: 10, a: 'middle', c: '#4D4D4D', sw: 0 });
    if (!fl.length) g += T(XS[2], 268, 'No other firm named', { fs: 11, a: 'middle', c: '#4D4D4D', sw: 0 });
    if (!seats.length) g += T(XS[3], 268, 'No open case', { fs: 11, a: 'middle', c: '#4D4D4D', sw: 0 });
    const defs = `<defs><marker id="alp-ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="#AEB8C4"/></marker><marker id="alp-arb" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="#051C2C"/></marker></defs>`;
    return { svg: `<svg width="${W}" height="540" style="display:block">${defs}${g}</svg>`, n: Ls.length, cases: rc.length };
  })();

  const pillsP = P0.map(p => pill('data-alp-p', p[0], p[1], S.p === p[0])).join('');
  const pillsH = [0.12, 0.15, 0.18].map(x => pill('data-alp-h', x, pc0(x) + (x === A.HOUSE.h ? ' house' : ''), h === x)).join('');
  const pillsS = Object.keys(CAP.stack).map(Number).sort().map(x => pill('data-alp-s', x, pc0(x) + (x === A.HOUSE.s ? ' house' : ''), s === x)).join('');
  const links = [['cfo', 'CFO board'], ['capital', 'Capital to first orbit'], ['ops', 'Operations board'], ['impact', 'Impact']];
  window.LIVE = 1;
  const html = `${topbar('Impact')}
  <div style="position:absolute;left:0;right:0;top:52px;height:74px;padding:9px 20px 0;border-bottom:1px solid #D9D9D9"><div class="h" style="font-size:17px;line-height:1.28;max-width:1400px;max-height:44px;overflow:hidden">${esc(head)}</div><div style="font-size:12px;color:#4D4D4D;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Alpha is the return a participant earns from taking part, above its hurdle rate. Computed only from what is on file. House view: ${pc0(A.HOUSE.h)} hurdle, ${pc0(A.HOUSE.s)} Government of Canada share; each organisation sets its own below.</div></div>
  <div style="position:absolute;left:0;right:0;top:126px;height:36px;display:flex;align-items:center;gap:6px;padding:0 20px;border-bottom:1px solid #ECECEC;white-space:nowrap"><span class="lab">Participant</span>${pillsP}<span style="flex:1"></span><span class="lab">Hurdle</span>${pillsH}<span style="width:12px"></span><span class="lab">Public share</span>${pillsS}</div>
  <div style="position:absolute;left:0;right:0;top:162px;height:34px;display:flex;align-items:center;gap:6px;padding:0 20px;border-bottom:1px solid #D9D9D9;white-space:nowrap;overflow:hidden">${row2 || `<span style="font-size:12px;color:#4D4D4D">${S.p === 'gov' ? 'The Government\u2019s return reads off the four bills on file, the capital stack at the selected public share and the funding forecast.' : ''}</span>`}</div>
  <div class="pane" style="left:0;top:196px;width:400px;bottom:26px;border-top:0"><div class="ph"><span class="h">${leftTitle}</span><span class="chip c-src">modelled</span></div><div style="padding:8px 0 0">${left}</div>
   <div style="position:absolute;left:14px;right:14px;bottom:8px;font-size:11px;color:#4D4D4D;line-height:1.38"><span class="lab">Rules used</span>${RULES.map(r => `<div style="margin-top:3px">${esc(r)}</div>`).join('')}</div></div>
  <div class="pane vr" style="left:400px;top:196px;width:640px;bottom:26px;border-top:0"><div class="ph"><span class="h">Ripple effect</span><span style="font-size:12px;color:#4D4D4D;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">how ${esc(short(rip.from, 34))}\u2019s decision travels · ${RG.n} lines, ${RG.cases} open cases</span></div>${RG.svg}
   <div style="position:absolute;left:16px;right:16px;bottom:8px;font-size:11px;color:#4D4D4D;line-height:1.35">Firms are named as possible sources, not stated suppliers. Labels: C$ a year of bill lines, or counts; blue is the largest link into each node. Jobs and GDP multipliers per dollar are not on file; none is applied.</div></div>
  <div class="pane vr" style="left:1040px;top:196px;width:400px;bottom:26px;border-top:0"><div class="ph"><span class="h">${movesTitle}</span></div><div style="padding:10px 16px 0">${moves}</div>
   <div style="position:absolute;left:16px;right:16px;bottom:10px"><span class="lab">The action</span><div style="font-size:12.5px;color:#051C2C;line-height:1.4;margin:3px 0 8px">${action}</div>
   <div style="display:flex;flex-wrap:wrap;gap:6px">${links.map(k => `<span class="btn ${k[0] === primary ? '' : 'gh'}" data-go="${k[0]}" style="padding:5px 10px;font-size:12px">${k[1]}</span>`).join('')}</div>
   <div style="font-size:10.5px;color:#6B6B6B;margin-top:7px">Modelled figures, not investment advice. Capital model as at ${CAP.asat}.</div></div></div>
  ${foot(12, 'Return from taking part', 'RFI 2.2(d) likelihood, impact and scenarios, Annex A Q9 DND-defined metrics')}`;
  window.LIVE = 0; return html;
}
if (typeof ROUTES !== 'undefined' && !ROUTES.some(r => r[0] === 'alpha')) { ROUTES.push(['alpha', 'Return from taking part', alphaView]); if (location.hash === '#alpha' && typeof render === 'function') render(); }
