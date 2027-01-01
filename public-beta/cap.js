/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Capital to first orbit: the programme object "Canadian medium launch, first orbital attempt Q4 2030" for the
// Capital and commercial seat. Reads window.CAP (cap_data.js, extract of the capital gap model). Public Beta 1.0
window.CP = window.CP || { tab: 'gap', sel: null, share: 0.4, flights: 8, hurdle: 0.15 };
(function () {
  const H = window.HOOKS = window.HOOKS || [];
  const lv = () => { const k = Object.keys(CAP.anchor).map(s => s.split('|').map(Number)); const u = i => [...new Set(k.map(a => a[i]))].sort((a, b) => a - b); return { share: u(0), flights: u(1), hurdle: u(2) }; };
  H.push((ev, q) => {
    let n = q('[data-cp-tab]'); if (n) { CP.tab = n.dataset.cpTab; CP.sel = null; render(); return true; }
    n = q('[data-cp-lever]'); if (n) { const k = n.dataset.cpLever, v = lv()[k], i = v.indexOf(CP[k]); CP[k] = v[(i + 1) % v.length]; render(); return true; }
    n = q('[data-cp-sel]'); if (n) { CP.sel = CP.sel === n.dataset.cpSel ? null : n.dataset.cpSel; render(); return true; }
    n = q('[data-cp-obj]'); if (n) { window.OBJ = window.OBJ || {}; OBJ.id = n.dataset.cpObj; go('object'); return true; }
    n = q('[data-cp-propose]'); if (n) { toast('Proposed to the ledger. Preview only: someone in a different lens would approve it.'); return true; }
    return false;
  });
})();
// ---- FID criteria: status rules over the registry (window.REG), the capital model (window.CAP) and named calls (window.FCD)
// Status rule: Met = a signed instrument is on record. In progress = a named counterparty and a dated public step are on record. Open = neither.
const FID_RULE_LINE = 'Met: a signed instrument is on record. In progress: a named counterparty and a dated public step are on record. Open: neither.';
// Keywords, one readable constant per criterion. Names are matched on the registry name; text on name plus description.
const FID_KW = {
  equity: { name: ['Export Development Canada', 'Canada Infrastructure Bank', 'Business Development Bank', 'Canada Growth Fund', 'Canada Strong Fund'], link: /space|launch|pad|defence/i, signed: /(equity|subscription|term sheet)[^.]*\b(signed|executed)\b|\bsigned\b[^.]*(equity|subscription)/i, closes: 'a signed equity commitment or term sheet for FID 1 at the agreed minimum return, from investors the registry names, with Canada Infrastructure Bank, Export Development Canada or the Business Development Bank of Canada alongside' },
  heritage: { name: /propulsion|rocket|\bengines?\b|orbex|orbital express/i, skip: /spaceport|southern launch/i, signed: /licen[cs]e[^.]*(signed|granted)|(signed|granted)[^.]*licen[cs]e|heritage[^.]*signed/i, step: /licen[cs]e|heritage|partner|agreement|signed/i, closes: 'a signed licence for engine heritage from an allied, non-US engine firm, written to sit outside US re-export control' },
  test: { name: /test (stand|complex|cent(re|er)|facilit)|static fire|hot-fire/i, text: /hot-fire|test stand|static fire|engine test|propulsion test/i, signed: /(signed|awarded)[^.]*(fixed-price|test complex)|test complex[^.]*(signed|awarded)/i, closes: 'a fixed-price contract for the engine test complex, let to a named operator, with the shared test plan co-funded' },
  anchor: { who: /3 Canadian Space Division|DND \/ ADM|Department of National Defence|Canadian Space Agency \(|UK Space Agency|NATO STARLIFT/i, buyer: /3 CSD|DND|DIA|DRDC/i, call: /launch|rocketry|starlift/i, signed: /anchor letter|(letter|agreement)[^.]*\b8 flights|8 flights[^.]*(letter|agreement)/i, closes: 'a signed anchor letter from the Department of National Defence or 3 Canadian Space Division for 8 flights a year at a cost-of-service price, ideally with an allied buyer beside it' },
  site: { who: /^Transport Canada$|^Minister of National Defence$|^Department of National Defence \(DND\)$|^Royal Canadian Air Force|^Spaceport Nova Scotia$|^Atlantic Spaceport Complex$|^Maritime Launch Services|^Bill C-28|^Isar Aerospace/, licence: /^Bill C-28/, inForce: /royal assent|in force|came into force/i, siteDeal: /no public agreement/i, closes: 'Bill C-28 in force with a launch permit route for a medium launcher, and a signed site agreement with the pad rights holder naming this programme' },
  review: { name: /independent (technical )?(review|engineer)|technical reviewer|lender'?s engineer|technical assurance/i, signed: /(appointed|engaged|signed)/i, closes: 'a signed appointment of an independent technical reviewer, with a first report at the basis-of-design gate' }
};
const FID_DATE = /\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{4}\b|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{4}\b/;
const FID_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function fidFmtDate(a) { const m = String(a || '').match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{1,2}))?/); if (!m) return 'date not on file'; return (m[3] ? +m[3] + ' ' : '') + (m[2] ? FID_MON[+m[2] - 1] + ' ' : '') + m[1]; }
function fidEval() {
  if (window.__fidCache && window.__fidCache.n === REG.o.length) return window.__fidCache.r;
  const A = CAP, O = REG.o, nf = n => n.toLocaleString('en-CA');
  const nCo = O.filter(o => o.t === 'company').length, nFac = O.filter(o => o.t === 'facility').length, nGov = O.filter(o => o.t === 'government body').length;
  const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length > n) return CUT(s, n); return s.length >= 118 ? s.replace(/\s+\S*$/, '') + '…' : s; };
  const rec = o => `${o.n}: ${clip(o.d, 120)} (on record ${fidFmtDate(o.a)})`;
  const dated = o => FID_DATE.test(o.d || '');
  const stage = re => (A.stages.find(s => re.test(s[6])) || null);
  const gate = re => { const s = stage(re); return s ? `Capital model: stage ${s[0]}, ${s[1]} (${s[2]}), requires "${s[6].replace(/^FID \d: /, '')}"` : null; };
  const line = re => { const l = A.fidLines.find(x => re.test(x[0])); return l ? `Capital model: the budget to FID carries C$${l[1]}M for "${l[0].toLowerCase()}"` : null; };
  const uniq = (arr, f) => { const seen = {}; return arr.filter(o => { const k = f(o); if (seen[k]) return false; seen[k] = 1; return true; }); };
  const gov = ['government body', 'company', 'facility', 'agreement'];
  const call = c => `Named call: ${c.t}, ${c.b}, expected Q${String(c.q).split('.')[1]} ${String(c.q).split('.')[0]} (as at 19 Dec 2026, ${Math.round(c.p * 100)}% likely, C$${c.v}M)`;
  const out = [];
  const grade = (signed, cps, steps) => signed ? 'Met' : (cps.length && steps.length ? 'In progress' : 'Open');
  const add = (name, rule, r) => out.push(Object.assign({ name, rule }, r));

  // 1. Equity
  { const K = FID_KW.equity, re = new RegExp(K.name.join('|'), 'i');
    let cps = O.filter(o => gov.includes(o.t) && re.test(o.n));
    cps = uniq(cps.sort((a, b) => (dated(b) ? 1 : 0) - (dated(a) ? 1 : 0)), o => (K.name.find(k => new RegExp(k, 'i').test(o.n)) || o.n));
    const steps = cps.filter(o => dated(o) && K.link.test(o.d)), signed = cps.some(o => K.signed.test(o.d || ''));
    const ev = steps.map(rec);
    ev.push(`Capital model: no build money is committed against a C$${nf(A.budget)}M budget`);
    const rest = cps.filter(o => !steps.includes(o)); if (rest.length) ev.push(`Also named, no dated step toward this programme: ${rest.map(o => o.n).join('; ')}`);
    const g = gate(/FID 1/); if (g) ev.push(g.replace('requires', 'needs') + ' (' + A.stages[2][7] + ')');
    add(A.fid[0], 'Search government bodies and companies for named investors and public lenders (' + K.name.join(', ') + '). A dated step counts only if the record mentions space, launch, the pad or defence. Met needs a signed equity instrument.', { status: grade(signed, cps, steps), counterparties: cps, evidence: ev, closes: K.closes, searched: `searched ${nf(nGov)} government bodies and ${nf(nCo)} companies` }); }

  // 2. Engine heritage outside US re-export control
  { const K = FID_KW.heritage;
    const cps = O.filter(o => o.t === 'company' && o.k === 'al' && K.name.test(o.n) && !K.skip.test(o.n));
    const steps = cps.filter(o => dated(o) && K.step.test(o.d || '')), signed = cps.some(o => K.signed.test(o.d || ''));
    const ev = steps.map(rec);
    if (!steps.length) ev.push(`Searched ${nf(nCo)} companies: ${cps.length} allied, non-US propulsion or launch firms are named as possible sources, and none has a licence, partner agreement or dated step on record`);
    cps.forEach(o => ev.push(`${o.n}: ${clip(o.d, 100)} (on record ${fidFmtDate(o.a)}); named as a possible source only`));
    const g = gate(/heritage/i); if (g) ev.push(g); const l = line(/heritage/i); if (l) ev.push(l);
    add(A.fid[1], 'Search companies for allied-controlled (not US) firms whose name marks engine, propulsion or rocket work. A dated step needs a licence, heritage or agreement mention in the record. Met needs a signed licence.', { status: grade(signed, cps, steps), counterparties: cps, evidence: ev, closes: K.closes, searched: `searched ${nf(nCo)} companies` }); }

  // 3. Fixed-price test complex
  { const K = FID_KW.test, bn = O.find(o => o.t === 'bottleneck' && /Large engine test/i.test(o.n));
    const ops = O.filter(o => ['company', 'facility', 'government body'].includes(o.t) && (K.name.test(o.n) || (o.t !== 'company' && K.text.test(o.n + ' ' + (o.d || ''))))).filter(o => o.t !== 'company' || !/^e:/.test(o.id) || K.name.test(o.n));
    const steps = ops.filter(dated), signed = ops.some(o => K.signed.test(o.d || ''));
    const ind = O.find(o => o.t === 'indicator' && /test stand/i.test(o.n)), role = O.find(o => /^role:/.test(o.id) && /test stand/i.test(o.n));
    const diana = O.filter(o => o.t === 'facility' && /test centre/i.test(o.d || '')).length;
    const ev = [];
    if (bn) ev.push(rec(bn)); if (ind) ev.push(`${ind.n}: ${clip(ind.d, 110)} (on record ${fidFmtDate(ind.a)})`); if (role) ev.push(`${role.n}: ${clip(role.d, 100)} (on record ${fidFmtDate(role.a)})`);
    ev.push(`${diana} NATO DIANA test centres are on record; none states hot-fire capacity above 1 MN`);
    const l = line(/test complex/i); if (l) ev.push(l);
    const cps = (ops.length ? ops : []).concat(bn ? [bn] : []);
    add(A.fid[2], 'Search facilities, companies and government bodies for an operator whose name or record states hot-fire, test stand, static fire or engine test capacity. Met needs a signed fixed-price test contract. The "Large engine test" narrow point is shown as the open gap.', { status: grade(signed, ops, steps), counterparties: cps, evidence: ev, closes: K.closes, searched: `searched ${nf(nFac)} facilities and ${nf(nCo)} companies: no operator with stated large-engine test capacity and no instrument on record` }); }

  // 4. Anchor letter
  { const K = FID_KW.anchor;
    const cps = uniq(O.filter(o => o.t === 'government body' && K.who.test(o.n)), o => o.n.slice(0, 18));
    const calls = (window.FCD && FCD.calls || []).filter(c => K.buyer.test(c.b) && K.call.test(c.t));
    const regSteps = cps.filter(o => dated(o) && /STARLIFT|launch|flight|anchor/i.test(o.d || ''));
    const signed = cps.some(o => K.signed.test(o.d || ''));
    const ev = calls.map(call).concat(regSteps.map(rec));
    const ex = cps.filter(o => !regSteps.includes(o) && /Anchor Customer/i.test(o.d || '')); ex.forEach(o => ev.push(`${o.n}: ${clip(o.d, 90)} (on record ${fidFmtDate(o.a)}); a role on record, no letter`));
    const g = gate(/anchor/i); if (g) ev.push(g);
    add(A.fid[3], 'Search government bodies for the Department of National Defence, 3 Canadian Space Division, the Canadian Space Agency and allied buyers, and the funding forecast for named launch, rocketry and STARLIFT calls by those buyers. A dated step is a named call or a dated registry record. Met needs a signed anchor letter.', { status: grade(signed, cps, calls.concat(regSteps)), counterparties: cps, evidence: ev, closes: K.closes, searched: `searched ${nf(nGov)} government bodies and ${((window.FCD && FCD.calls) || []).length} named calls` }); }

  // 5. Launch licence pathway and site agreements
  { const K = FID_KW.site;
    const cps = uniq(O.filter(o => ['government body', 'company', 'facility', 'agreement'].includes(o.t) && K.who.test(o.n)), o => o.n.slice(0, 22));
    const lic = cps.find(o => K.licence.test(o.n)) || O.find(o => /^reg:reg-c28$/.test(o.id)), tc = O.find(o => o.n === 'Transport Canada');
    const licOn = [lic, tc].some(o => o && K.inForce.test(o.d || '')), siteNo = cps.some(o => K.siteDeal.test(o.d || ''));
    const steps = cps.filter(dated);
    const ev = [];
    if (tc) ev.push(rec(tc)); if (lic && lic !== tc) ev.push(rec(lic));
    const mnd = O.find(o => o.id === 'reg:sh-1'); if (mnd) ev.push(rec(mnd));
    cps.filter(o => ![tc, lic, mnd].includes(o) && (dated(o) || K.siteDeal.test(o.d || ''))).forEach(o => ev.push(rec(o)));
    ev.push(`National Defence rents the pad: C$${A.rent.total}M over ${A.rent.years} years`);
    const l = line(/Rights-holder/); if (l) ev.push(l);
    const signed = licOn && !siteNo && cps.some(o => /signed|agreement/i.test(o.d || '') && /programme|this launch/i.test(o.d || ''));
    add(A.fid[4], 'Search government bodies, companies and facilities for Transport Canada, the Department of National Defence, the pad host and Bill C-28. Met needs the licence law in force and a signed site agreement naming this programme.', { status: grade(signed, cps, steps), counterparties: cps, evidence: ev, closes: K.closes, searched: `searched ${nFac} facilities, ${nGov} government bodies and ${nf(nCo)} companies` }); }

  // 6. Independent technical reviewer
  { const K = FID_KW.review;
    const cps = O.filter(o => ['company', 'government body', 'facility'].includes(o.t) && K.name.test(o.n + ' ' + (o.d || ''))), steps = cps.filter(dated), signed = cps.some(o => K.signed.test(o.d || ''));
    const ev = cps.map(rec); const l = line(/reviewer/i); if (l) ev.push(l); const g = gate(/independent/i); if (g) ev.push(g);
    if (!cps.length) ev.unshift(`Searched ${nf(nCo)} companies, ${nGov} government bodies and ${nf(nFac)} facilities: no independent technical reviewer is named and no instrument is on record`);
    add(A.fid[5], 'Search companies, government bodies and facilities for an independent technical reviewer or lender\'s engineer. Met needs a signed appointment.', { status: grade(signed, cps, steps), counterparties: cps, evidence: ev, closes: K.closes, searched: `searched ${nf(nCo)} companies, ${nGov} government bodies and ${nf(nFac)} facilities` }); }

  window.__fidCache = { n: REG.o.length, r: out };
  return out;
}
window.capFidStatus = () => fidEval().map(r => ({ name: r.name, status: r.status, evidence: r.evidence.slice() }));
function capView() {
  const A = CAP, S = CP, W = 1040, SH = 678;
  const nf = (v, d) => Math.abs(v).toLocaleString('en-CA', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fm = (v, d) => { d = d == null ? (Number.isInteger(v) ? 0 : 1) : d; return (v < 0 ? '\u2212' : '') + 'C$' + nf(v, d) + 'M'; };
  const pc = x => (Math.round(x * 1000 + 1e-9) / 10).toFixed(1) + '%', pc0 = x => Math.round(x * 100) + '%';
  const xx = v => v.toFixed(2).replace(/0$/, '') + 'x';
  const short = (s, n) => s.length > n ? CUT(s, n) : s;
  const wrap = (s, n, max) => { const w = s.split(' '), out = []; let l = ''; w.forEach(x => { if ((l + ' ' + x).trim().length > n && l) { out.push(l); l = x; } else l = (l + ' ' + x).trim(); }); if (l) out.push(l); if (max && out.length > max) { out.length = max; out[max - 1] = short(out[max - 1] + ' …', n); } return out; };
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" fill="${o.c || '#051C2C'}" text-anchor="${o.a || 'start'}" ${o.w ? `font-weight="${o.w}"` : ''} ${o.cl ? `class="${o.cl}"` : ''} ${o.tr ? `transform="${o.tr}"` : ''}>${esc(s)}</text>`;
  const TL = (x, y, lines, o = {}) => lines.map((s, i) => T(x, y + i * (o.lh || (o.fs || 12) + 3), s, o)).join('');
  const lab = (x, y, s, o = {}) => T(x, y, s, Object.assign({ fs: 10.5, c: '#3E4A52', cl: 'l' }, o));
  const spread = (ys, gap, lo, hi) => { const o = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y); for (let k = 1; k < o.length; k++) o[k].y = Math.max(o[k].y, o[k - 1].y + gap); if (o.length && o[o.length - 1].y > hi) { o[o.length - 1].y = hi; for (let k = o.length - 2; k >= 0; k--) o[k].y = Math.min(o[k].y, o[k + 1].y - gap); } if (o.length && o[0].y < lo) o[0].y = lo; const r = []; o.forEach(e => r[e.i] = e.y); return r; };
  const key = s => String(s), st = A.stack[key(S.share)] || A.stack['0.4'];
  const toRaise = A.budget - A.committed, att = A.attempt;
  // share of simulated outcomes at or below the budget, interpolated inside the 250 bin
  const tot = A.hist ? A.hist.reduce((a, h) => a + h[1], 0) : A.runs, cov = !A.hist ? A.cover : A.hist.reduce((a, h) => a + (h[0] + 250 <= A.budget ? h[1] : h[0] < A.budget ? h[1] * (A.budget - h[0]) / 250 : 0), 0) / tot;
  const [p10, p50, p90, p99] = A.pct;
  const sel = S.sel ? S.sel.split(':') : null;
  let title = '', g = '', reading = '', decision = '', recs = [], selText = '';

  if (S.tab === 'gap') {
    const y = v => 640 - v * 600 / 8000;
    title = `Public money goes in first: ${fm(st.goc)} of ${fm(A.budget)}, and the budget covers about ${pc0(cov)} of simulated outcomes`;
    [0, 2000, 4000, 6000, 8000].forEach(v => { g += `<line x1="70" x2="1020" y1="${y(v)}" y2="${y(v)}" stroke="#F4F2ED"/>` + T(62, y(v) + 4, nf(v, 0), { fs: 10.5, c: '#3E4A52', a: 'end', cl: 'm' }); });
    g += T(62, 26, 'C$M', { fs: 10.5, c: '#3E4A52', a: 'end', cl: 'm' });
    g += lab(150, 24, 'Who pays, cheapest money at the bottom') + lab(600, 24, `What it could cost: ${nf(tot, 0)} simulated programmes`);
    const order = [0, 1, 3, 2, 5, 4].filter(i => st.src[i]), pubC = ['#051C2C', '#5C7CFF'], prvC = ['#051C2C', '#243F55', '#48627A', '#6E8698'];
    let acc = 0, pi = 0, vi = 0; const segs = order.map(i => { const s = st.src[i], a0 = acc; acc += s[2]; return { s, i, a0, a1: acc, col: s[1] === 'public' ? pubC[pi++ % 2] : prvC[vi++ % 4] }; });
    const ly = spread(segs.map(z => (y(z.a0) + y(z.a1)) / 2), 33, 56, 628);
    segs.forEach((z, k) => {
      const on = sel && sel[0] === 'src' && +sel[1] === z.i, dim = sel && sel[0] === 'src' && !on;
      g += `<rect data-cp-sel="src:${z.i}" x="150" y="${y(z.a1)}" width="70" height="${y(z.a0) - y(z.a1) - 1}" fill="${z.col}" opacity="${dim ? .35 : 1}" style="cursor:pointer"/>`;
      g += `<path d="M222 ${(y(z.a0) + y(z.a1)) / 2}L232 ${(y(z.a0) + y(z.a1)) / 2}L240 ${ly[k] - 4}L246 ${ly[k] - 4}" fill="none" stroke="#BDB8AB"/>`;
      g += `<g data-cp-sel="src:${z.i}" style="cursor:pointer">` + T(250, ly[k] - 6, short(z.s[0], 52), { fs: 11.5, w: 600, c: on ? '#051C2C' : '#051C2C' }) + T(250, ly[k] + 9, short(`${fm(z.s[2])} · ${z.s[4]} · ${z.s[3]}`, 60), { fs: 11, c: '#3E4A52' }) + '</g>';
    });
    const bx = 138, pubTop = y(st.goc);
    g += `<path d="M${bx + 6} ${y(0)}H${bx}V${pubTop + 2}H${bx + 6}M${bx + 6} ${pubTop - 2}H${bx}V${y(A.budget)}H${bx + 6}" fill="none" stroke="#3E4A52"/>`;
    g += T(bx - 6, (y(0) + pubTop) / 2, `Public ${pc0(st.goc / A.budget)} · ${fm(st.goc)}`, { fs: 11, a: 'middle', w: 600, c: '#051C2C', tr: `rotate(-90 ${bx - 6} ${(y(0) + pubTop) / 2})` });
    g += T(bx - 6, (pubTop + y(A.budget)) / 2, `Private ${pc0(st.priv / A.budget)} · ${fm(st.priv)}`, { fs: 11, a: 'middle', w: 600, tr: `rotate(-90 ${bx - 6} ${(pubTop + y(A.budget)) / 2})` });
    g += T(150, y(A.budget) - 8, `Budget ${fm(A.budget)}`, { fs: 12.5, w: 700 });
    // distribution on the same money axis
    const mx = A.hist ? Math.max(...A.hist.map(h => h[1])) : 1, x0 = 600, bl = 300;
    if (!A.hist) g += `<rect x="${x0}" y="${y(p90)}" width="${bl}" height="${y(p10) - y(p90)}" fill="#F4F2ED"/>`; // where the model gives a range, not every run
    (A.hist || []).forEach(h => {
      const t = y(h[0] + 250) + 1, b = y(h[0]) - 1, len = h[1] / mx * bl;
      if (h[0] + 250 <= A.budget) g += `<rect x="${x0}" y="${t}" width="${len}" height="${b - t}" fill="#47657A"/>`;
      else if (h[0] >= A.budget) g += `<rect x="${x0}" y="${t}" width="${len}" height="${b - t}" fill="#DAD5C8"/>`;
      else { const m = y(A.budget); g += `<rect x="${x0}" y="${t}" width="${len}" height="${m - t}" fill="#DAD5C8"/><rect x="${x0}" y="${m}" width="${len}" height="${b - m}" fill="#47657A"/>`; }
    });
    g += `<rect x="572" y="${y(p90)}" width="12" height="${y(p10) - y(p90)}" fill="#F4F2ED" stroke="#47657A"/><line x1="578" x2="578" y1="${y(p99)}" y2="${y(p90)}" stroke="#3E4A52"/><line x1="572" x2="584" y1="${y(p99)}" y2="${y(p99)}" stroke="#3E4A52"/><line x1="568" x2="588" y1="${y(p50)}" y2="${y(p50)}" stroke="#051C2C" stroke-width="2"/>`;
    g += `<line x1="140" x2="908" y1="${y(A.budget)}" y2="${y(A.budget)}" stroke="#051C2C" stroke-width="1.3" stroke-dasharray="5 3"/>`;
    if (!A.counted) g += `<line x1="590" x2="908" y1="${y(A.path2033)}" y2="${y(A.path2033)}" stroke="#9A9A9A" stroke-dasharray="2 3"/>`;
    const marks = [[p10, 'P10', '#3E4A52'], [p50, 'P50', '#051C2C'], [p90, 'P90', '#3E4A52'], [p99, 'P99', '#3E4A52'], [A.budget, 'Budget', '#051C2C']].concat(A.counted ? [] : [[A.path2033, '2033', '#3E4A52']]);
    const my = spread(marks.map(m => y(m[0]) + 4), 15, 40, 640);
    marks.forEach((m, i) => { if (m[1] !== 'Budget' && m[1] !== '2033') g += `<line x1="590" x2="910" y1="${y(m[0])}" y2="${y(m[0])}" stroke="#BDB8AB" stroke-dasharray="1 3"/>`; g += T(918, my[i], m[1], { fs: 11, w: 600, c: m[2] }) + T(1020, my[i], fm(m[0]), { fs: 11, a: 'end', c: m[2], cl: 'm' }); });
    g += T(600, 470, pc0(cov), { fs: 38, c: '#051C2C', cl: 'ser' }) + TL(690, 452, [`of simulated programmes finish within the ${fm(A.budget)}`, `budget. Planning to P50 needs ${fm(p50 - A.budget)} more;`, `holding to P90 needs ${fm(p90 - A.budget)} more.`], { fs: 12, c: '#3E4A52', lh: 16 });
    g += T(600, 512, A.counted ? 'Shaded band: P10 to P90. Whisker: to P99. Launch and test failures counted.' : 'Shaded band: P10 to P90. Whisker: to P99. Dotted: the 2033 path.', { fs: 11, c: '#3E4A52' });
    g += T(150, 664, `No build money is committed yet. Still to raise: ${fm(toRaise)}. The pad is rented, C$${A.rent.perYear}M a year.`, { fs: 12, c: '#3E4A52' });
    const src = i => st.src[i];
    reading = `Public money is ${fm(st.goc)} (${pc0(st.goc / A.budget)}), placed first through ${short(src(0)[0].replace('Government of Canada ', ''), 40)} at ${src(0)[4].split(' (')[0]} and junior debt from the Canada Infrastructure Bank at ${src(1)[4].split(',')[0]}. Private capital of ${fm(st.priv)} takes the rest, from senior debt at ${src(3)[4]} to growth equity at ${src(4)[4]}. The budget sits between P10 (${fm(p10)}) and P50 (${fm(p50)}).`;
    decision = `Plan to the P50 of ${fm(p50)} and hold standby to the P90 of ${fm(p90)}, a standby of ${fm(p90 - p50)}.`;
    recs = [[`Commit the public layer: ${fm(st.goc)}, of which ${fm(src(0)[2])} in grants into ${src(0)[3]} and ${fm(src(1)[2])} junior debt into ${src(1)[3]}.`, 'Government of Canada; Canada Infrastructure Bank'],
      [`Raise ${fm(st.priv)} private: ${fm(src(4)[2])} growth equity, ${fm(src(2)[2])} infrastructure equity, ${fm(src(5)[2])} strategic, ${fm(src(3)[2])} senior debt.`, 'Growth, infrastructure and strategic investors; Export Development Canada'],
      [`Hold a ${fm(p90 - p50)} overrun standby from P50 to P90, drawn only after the reserve.`, 'Government of Canada; Canada Infrastructure Bank'],
      [`Fund the ${fm(A.fidBudget)} budget to FID 1 in 2027.`, A.stages[2][7].replace(/,\s*[\d-]+x$|,\s*\d+%$/, '')]];
    if (sel && sel[0] === 'src') { const s = st.src[+sel[1]]; selText = `<b>${esc(s[0])}</b><br>${fm(s[2])} (${pc(s[2] / A.budget)} of the budget), ${s[1]}, into ${s[3]}. Cost: ${esc(s[4])}.`; }
  }

  if (S.tab === 'gates') {
    const cw = 143, X = i => 20 + cw * i, ret = w => { const m = w.match(/,\s*([\d-]+x|\d+%)$/); return m ? m[1] : null; };
    const endYear = w => /^Q1-Q2/.test(w) || /^Dec/.test(w) ? null : (w.match(/(\d{4})(?!.*\d{4})/) || [])[1];
    const cum = (o, yr) => Object.keys(o).filter(k => +k <= +yr).reduce((a, k) => a + o[k], 0);
    const fidN = A.stages.filter(s => /FID/.test(s[6])).length;
    const atRisk = A.stages.map(s => { const yr = endYear(s[2]); return yr ? { yr, sp: Math.round(cum(A.spend, yr)), eq: -cum(A.vehEq, yr) } : null; });
    const f2 = A.stages.findIndex(s => /^FID 2/.test(s[6])), f1 = A.stages.findIndex(s => /^FID 1/.test(s[6]));
        g += `<line x1="${X(0) + 18}" x2="${X(6) + 18}" y1="20" y2="20" stroke="#DAD5C8" stroke-width="2"/>`;
    A.stages.forEach((s, i) => {
      const x = X(i), done = /^Done/.test(s[6]), fid = /FID/.test(s[6]), on = sel && sel[0] === 'stage' && +sel[1] === i;
      if (fid) g += `<rect x="${x}" y="2" width="${cw - 6}" height="252" rx="6" fill="#F4F2ED"/>`;
      if (on) g += `<rect x="${x}" y="2" width="${cw - 6}" height="252" rx="6" fill="none" stroke="#051C2C" stroke-width="1.5"/>`;
      g += `<g data-cp-sel="stage:${i}" style="cursor:pointer"><rect x="${x}" y="2" width="${cw - 6}" height="252" fill="transparent"/>`;
      g += `<circle cx="${x + 18}" cy="20" r="11" fill="${done ? '#E2DED3' : '#fff'}" stroke="${done ? '#051C2C' : '#051C2C'}" stroke-width="1.5"/>` + T(x + 18, 24, String(s[0]), { fs: 11, a: 'middle', w: 600, c: done ? '#fff' : '#051C2C', cl: 'm' }) + `<text x="${x + 36}" y="24" font-size="11" fill="#3E4A52" paint-order="stroke" stroke="#fff" stroke-width="5">${esc(s[2])}</text>`;
      g += TL(x + 8, 50, wrap(s[1], 17, 2), { fs: 13, w: 700, lh: 16 });
      g += T(x + 8, 88, short(s[3], 22), { fs: 11, c: '#3E4A52' }) + T(x + 8, 102, s[4] + ' risk', { fs: 11, c: '#3E4A52' });
      g += lab(x + 8, 124, done ? 'Gate · met' : 'Gate · open', { c: done ? '#051C2C' : '#3E4A52' }) + TL(x + 8, 139, wrap(s[6], 23, 4), { fs: 11, lh: 14 });
      g += lab(x + 8, 206, short(s[5], 20)) + TL(x + 8, 221, wrap(s[7].replace(/,\s*([\d-]+x|\d+%)$/, ''), 21, 3), { fs: 11, c: '#3E4A52', lh: 14 }) + '</g>';
      const r = ret(s[7]);
      if (r && /%$/.test(r)) { const h = parseFloat(r) / 18 * 44; g += `<rect x="${x + 40}" y="${326 - h}" width="40" height="${h}" fill="#47657A"/>` + T(x + 60, 326 - h - 5, r, { fs: 12, a: 'middle', w: 700, cl: 'm' }); }
      else g += T(x + 60, 320, r ? r + ' multiple' : 'no outside money', { fs: 11.5, a: 'middle', w: r ? 700 : 500, c: r ? '#051C2C' : '#3E4A52' });
      const a = atRisk[i];
      if (a) { const k = 70 / A.budget, hs = a.sp * k, he = a.eq * k; g += `<rect x="${x + 30}" y="${442 - hs}" width="44" height="${hs}" fill="#C5CED6"/><rect x="${x + 30}" y="${442 - he}" width="44" height="${he}" fill="#47657A"/>` + T(x + 52, 442 - hs - 5, fm(a.sp), { fs: 10.5, a: 'middle', w: 600, cl: 'm' }) + T(x + 78, 442 - he + 4, fm(a.eq), { fs: 10.5, c: '#051C2C', cl: 'm' }); }
      else g += TL(x + 8, 424, i === 0 ? ['nothing spent yet'] : ['not on file mid-year;', `inside the ${fm(A.fidBudget)} to FID`], { fs: 10.5, c: '#3E4A52', lh: 13 });
    });
    g += `<line x1="20" x2="1020" y1="326" y2="326" stroke="#DAD5C8"/><line x1="20" x2="1020" y1="442" y2="442" stroke="#DAD5C8"/>`;
    g += lab(20, 270, 'Required return of the money that funds each stage');
    g += `<text x="20" y="352" font-size="10.5" class="l" fill="#3E4A52">Capital at risk when the gate is reached, 2030 path: <tspan fill="#8A99A6">programme spend to date</tspan> · <tspan fill="#051C2C">VehicleCo equity paid in</tspan></text>`;
    // FID criteria: status derived by the rules above, shown as a chain toward the FID 1 gate
    const FR = fidEval(), cnt = k => FR.filter(r => r.status === k).length, nMet = cnt('Met'), nIp = cnt('In progress'), nOp = cnt('Open');
    const sk = { 'Met': ['#051C2C', '#fff', '#051C2C'], 'In progress': ['#F4F2ED', '#051C2C', '#051C2C'], 'Open': ['#fff', '#3E4A52', '#9A9A9A'] };
    title = `${nIp} of ${FR.length} FID criteria are in progress and ${nMet ? nMet + ' ' + (nMet === 1 ? 'is' : 'are') : 'none is'} met; FID 1 stays closed until all ${FR.length} are met`;
    g += lab(20, 468, FID_RULE_LINE);
    g += `<line x1="58" x2="58" y1="486" y2="654" stroke="#9A9A9A" stroke-width="2"/>`;
    FR.forEach((r, i) => {
      const yy = 490 + i * 28, c = sk[r.status], on = sel && sel[0] === 'crit' && +sel[1] === i;
      g += `<rect data-cp-sel="crit:${i}" x="14" y="${yy - 14}" width="1012" height="28" rx="5" fill="${on ? '#F4F2ED' : 'transparent'}" style="cursor:pointer"/>`;
      g += `<g data-cp-sel="crit:${i}" style="cursor:pointer"><rect x="20" y="${yy - 10}" width="76" height="20" rx="4" fill="${c[0]}" stroke="${c[2]}"/>` + T(58, yy + 4, r.status, { fs: 11, a: 'middle', w: 600, c: c[1] }) + T(106, yy - 1, short(r.name, 56), { fs: 12.5, w: 600 }) + T(106, yy + 12, short(r.evidence[0] || '', 78), { fs: 10.5, c: '#3E4A52' }) + '</g>';
      const show = r.counterparties.slice(0, 3), more = r.counterparties.length - show.length;
      show.forEach((o, k) => {
        const x = 580 + k * 124, isB = o.t === 'bottleneck';
        g += `<g data-cp-obj="${esc(o.id)}" style="cursor:pointer"><rect x="${x - 10}" y="${yy - 12}" width="136" height="24" fill="transparent"/>` + N(x, yy, { c: o.k || 'un', i: o.t === 'facility' ? 'system' : o.t === 'bottleneck' ? 'bolt' : o.t === 'government body' ? 'agency' : 'company', s: 18, t: [short(o.n.replace(/\s*\(.*$/, ''), 15)], side: 'r', fs: 10.5, red: isB }) + '</g>';
      });
      if (more > 0) g += T(580 + 3 * 124, yy + 4, `and ${more} more`, { fs: 10.5, c: '#3E4A52' });
      if (!show.length) g += T(580, yy + 4, 'no counterparty on record', { fs: 10.5, c: '#3E4A52' });
    });
    g += `<rect x="20" y="654" width="76" height="20" rx="4" fill="#47657A"/>` + T(58, 668, 'FID 1', { fs: 11, a: 'middle', w: 700, c: '#fff' }) + T(106, 668, `${A.stages[f1][2]}: ${nMet} met, ${nIp} in progress, ${nOp} open. ${A.fid.length} criteria must be met before the decision.`, { fs: 11.5, c: '#051C2C', w: 600 });
    reading = `${A.stages.length} stages from ${A.stages[0][1].toLowerCase()} to ${A.stages[6][1].toLowerCase()}, with ${fidN} investment decisions. Risk moves from ${A.stages[1][4]} to ${A.stages[6][4]}, and each stage is funded by the investor class that prices that risk. By FID 2 (${A.stages[f2][2]}) ${fm(atRisk[f2].sp)} is spent, ${fm(atRisk[f2].eq)} of it VehicleCo equity. Required return falls from ${ret(A.stages[1][7])} to ${ret(A.stages[6][7])} as gates are passed. PHAROS reads the status of each FID criterion from the registry, the capital model and the named calls: ${nMet} met, ${nIp} in progress, ${nOp} open.`;
    if (sel && sel[0] === 'crit') { const r = FR[+sel[1]]; reading = ''; const ec = { 'Met': '#051C2C', 'In progress': '#051C2C', 'Open': '#3E4A52' }[r.status]; selText = `<b>${esc(r.name)}</b> <span style="color:${ec};font-weight:600">${esc(r.status)}</span><br><span style="font-size:11px"><b>Evidence</b></span>${r.evidence.map(e => `<div style="font-size:11px;line-height:1.35;margin-top:2px">${esc(e)}</div>`).join('')}<div style="font-size:11px;line-height:1.35;margin-top:4px"><b>Counterparties</b> ${r.counterparties.length ? esc(r.counterparties.map(o => o.n.replace(/\s*\(.*$/, '')).join('; ')) : 'none on record'}. ${esc(r.searched.charAt(0).toUpperCase() + r.searched.slice(1))}.</div><div style="font-size:11px;line-height:1.35;margin-top:4px"><b>Rule that fired</b> ${esc(r.rule)} Result: ${esc(r.status)}.</div><div style="font-size:11px;line-height:1.35;margin-top:4px"><b>What closes it</b> ${esc(r.closes)}.</div>`; }
    decision = `Take FID 1 in ${A.stages[f1][2]} only when all ${A.fid.length} criteria are binding.`;
    const fl = re => (A.fidLines.find(l => re.test(l[0])) || [0, 0])[1];
    recs = [[`Secure the anchor letter: ${A.fid.find(c => /anchor/i.test(c)).replace('Anchor letter: ', '').replace('/yr', ' a year')}, at a cost-of-service price.`, 'DND, Canadian Space Agency, allied buyer'],
      [`License engine heritage outside US re-export control by ${A.stages[1][2]} (${fm(fl(/heritage/))} in the budget to FID).`, 'Engine partner'],
      [`Let the test complex on a fixed-price contract before FID 1 (${fm(fl(/test complex/i))} for design and first works).`, 'Test complex contractor'],
      [`Sign site agreements at the pad (${fm(fl(/Rights-holder/))} budgeted) alongside the launch licence pathway (${fm(fl(/Launch licence/))}).`, 'Rights holders at the pad']];
    if (sel && sel[0] === 'stage') { const s = A.stages[+sel[1]], a = atRisk[+sel[1]]; selText = `<b>Stage ${s[0]}: ${esc(s[1])}</b>, ${esc(s[2])}<br>Estimate ${esc(s[3])}; ${esc(s[4])} risk; money: ${esc(s[5])}.<br>Gate: ${esc(s[6])}.<br>${a ? `Spent by then: ${fm(a.sp)}; VehicleCo equity ${fm(a.eq)}.` : 'Capital at this point is not on file.'}`; }
  }

  if (S.tab === 'returns') {
    const P = A.parity, R = A.rec, k8 = A.at95[`${key(0.4)}|8`], steps = A.bridge.map(b => [b[0], b[1]]);
    const bars = [];
    let run = 0; steps.forEach((b, i) => { if (i === 0) { bars.push({ n: b[0], a: 0, b: b[1], t: 1 }); run = b[1]; } else { bars.push({ n: b[0], a: run, b: run + b[1], v: b[1] }); run += b[1]; } });
    bars.push({ n: 'Parity case', a: 0, b: A.bridgeEnd, t: 1 });
    bars.push({ n: 'Eight anchor flights, not six', a: A.bridgeEnd, b: k8.npv, v: k8.npv - A.bridgeEnd });
    if (A.counted) { const lo = A.gridNpv + A.failNpv; bars.push({ n: `Anchor price to ${fm(A.gridPrice)} a flight`, a: k8.npv, b: A.gridNpv, v: A.gridNpv - k8.npv }, { n: 'Expected failures', a: A.gridNpv, b: lo, v: A.failNpv }, { n: `Price to ${fm(R.price)}`, a: lo, b: R.npv, v: R.npv - lo }); }
    else bars.push({ n: `Anchor price to ${fm(R.price)} a flight`, a: k8.npv, b: R.npv, v: R.npv - k8.npv });
    bars.push({ n: 'Price that earns 15%', a: 0, b: R.npv, t: 1, rec: 1 });
    title = `Priced as a toll, NPV at FID rises from ${fm(P.npv)} to ${fm(R.npv)} and private equity earns ${pc(R.eq_irr)}; at parity it earns ${pc(P.eq)}`;
    const lo = Math.min(...bars.map(b => Math.min(b.a, b.b))), y = v => 50 + (-v) * 180 / -lo, cw = Math.min(125, 1000 / bars.length);
    g += lab(20, 20, 'NPV at FID, C$M: from a 2033 launcher with no anchor to the price that earns 15%');
    g += `<line x1="20" x2="1020" y1="${y(0)}" y2="${y(0)}" stroke="#3E4A52"/>` + T(A.counted ? 40 : 1020, y(0) - 5, 'zero', { fs: 10.5, a: 'end', c: '#3E4A52' });
    bars.forEach((b, i) => {
      const x = 20 + i * cw + (cw - 70) / 2, t = Math.min(y(b.a), y(b.b)), bt = Math.max(y(b.a), y(b.b)), col = b.t ? (b.rec ? '#051C2C' : '#051C2C') : b.v > 0 ? '#47657A' : '#9A9A9A';
      g += `<rect x="${x}" y="${t}" width="70" height="${Math.max(1, bt - t)}" fill="${col}"/>`;
      if (i < bars.length - 1) g += `<line x1="${x + 70}" x2="${x + cw}" y1="${y(b.b)}" y2="${y(b.b)}" stroke="#9A9A9A" stroke-dasharray="2 2"/>`;
      g += T(x + 35, bt + 14, b.t ? fm(b.b) : (b.v > 0 ? '+' : '') + fm(b.v), { fs: 11.5, a: 'middle', w: 700, c: b.rec ? '#051C2C' : '#051C2C', cl: 'm' });
      g += TL(x + 35, 266, wrap(b.n, A.counted ? 16 : 20, A.counted ? 3 : 2), { fs: 11, a: 'middle', c: b.t ? '#051C2C' : '#3E4A52', w: b.t ? 600 : 500, lh: 13 });
    });
    // both cases, every measure
    const disc = (A.measures.find(m => /NPV at FID/.test(m)) || '').replace(/^NPV at FID\s*/, '').replace(/[()]/g, '');
    g += lab(20, 318, `Both cases · discount rate for NPV at FID: ${disc} · hurdle in the waterfall: ${A.tiers[2].replace('Up to ', '')}`);
    const ms = [['NPV at FID', fm(P.npv), fm(R.npv)], ['Project IRR', pc(P.pirr), pc(R.pirr)], ['Private equity IRR', pc(P.eq), pc(R.eq_irr)], ['ROIC', pc(P.roic), pc(R.roic || 0)], ['MOIC', xx(P.moic), xx(R.moic || 0)], ['Minimum DSCR', xx(P.dscr), xx(R.dscr || 0)], ['Payback', String(P.pay), String(R.payback)]].filter(m => !A.counted || !/ROIC|MOIC|DSCR/.test(m[0]));
    g += T(20, 362, A.counted ? 'Parity, no failures' : 'Parity, 6 at C$95M', { fs: 11.5, c: '#3E4A52', w: 600 }) + T(20, 386, `Price for 15%, 8 at ${fm(R.price)}`, { fs: 11.5, c: '#051C2C', w: 700 });
    ms.forEach((m, i) => { const x = 175 + i * 121; g += T(x, 340, m[0], { fs: 11, c: '#3E4A52' }) + T(x, 362, m[1], { fs: 15, c: '#3E4A52', cl: 'm' }) + T(x, 386, m[2], { fs: 15, w: 600, c: '#051C2C', cl: 'm' }); });
    g += `<line x1="20" x2="1020" y1="402" y2="402" stroke="#ECE9E1"/>`;
    // tornado
    const tor = A.tornado.slice().sort((a, b) => (b.up - b.down) - (a.up - a.down)), ax = 360, tk = 140 / Math.max(...tor.map(t => Math.max(t.up, -t.down)));
    const nm = s => s.split(' ').slice(0, 2).join(' ').toLowerCase();
    g += lab(20, 428, `What moves NPV at FID most: ${nm(tor[0].name)} and ${nm(tor[1].name)}`) + T(ax, 446, `parity case ${fm(P.npv)}`, { fs: 10.5, a: 'middle', c: '#3E4A52' });
    tor.forEach((t, i) => {
      const yy = 460 + i * 26, on = sel && sel[0] === 'tor' && +sel[1] === i, dw = -t.down * tk, uw = t.up * tk;
      g += `<g data-cp-sel="tor:${i}" style="cursor:pointer"><rect x="0" y="${yy - 3}" width="520" height="24" fill="${on ? '#F4F2ED' : 'transparent'}"/>` + T(ax - 150, yy + 13, t.name, { fs: 11.5, a: 'end', w: on ? 700 : 500 });
      if (dw) g += `<rect x="${ax - dw}" y="${yy + 1}" width="${dw}" height="16" fill="#9A9A9A"/>` + (dw > 44 ? T(ax - dw + 4, yy + 13, fm(t.down), { fs: 10, c: '#fff', cl: 'm' }) : T(ax - dw - 4, yy + 13, fm(t.down), { fs: 10, a: 'end', c: '#3E4A52', cl: 'm' }));
      if (uw) g += `<rect x="${ax}" y="${yy + 1}" width="${uw}" height="16" fill="#47657A"/>` + T(ax + uw + 4, yy + 13, '+' + fm(t.up), { fs: 10, c: '#051C2C', cl: 'm' });
      g += '</g>';
    });
    g += `<line x1="${ax}" x2="${ax}" y1="452" y2="${460 + tor.length * 26}" stroke="#3E4A52"/>`;
    // anchor price grid, exactly as the model gives it
    const V = Object.keys(A.anchor).map(s => s.split('|').map(Number)), shares = [...new Set(V.map(v => v[0]))].sort(), fls = [...new Set(V.map(v => v[1]))].sort((a, b) => a - b);
    const ap = (s, f, h) => A.anchor[`${key(s)}|${f}|${key(h)}`], all = Object.values(A.anchor), pmin = Math.min(...all, 95), pmax = Math.max(...all);
    const fx = f => 600 + (f - fls[0]) / (fls[fls.length - 1] - fls[0]) * 330, py = p => 640 - (p - pmin) / (pmax - pmin) * 170;
    const price = ap(S.share, S.flights, S.hurdle);
    g += lab(560, 428, `Anchor price for a ${pc(S.hurdle)} equity return, C$M a flight${A.counted ? ', if every flight succeeds' : ''}`);
    [100, 150, 200, 250].filter(p => p >= pmin && p <= pmax).forEach(p => { g += `<line x1="600" x2="930" y1="${py(p)}" y2="${py(p)}" stroke="#F4F2ED"/>` + T(592, py(p) + 4, String(p), { fs: 10.5, a: 'end', c: '#3E4A52', cl: 'm' }); });
    g += `<line x1="600" x2="930" y1="${py(95)}" y2="${py(95)}" stroke="#3E4A52" stroke-dasharray="4 3"/>` + T(604, py(95) + 13, 'parity price C$95M', { fs: 10.5, c: '#3E4A52' });
    fls.forEach(f => { g += T(fx(f), 660, f + (f === fls[fls.length - 1] ? ' flights a year' : ''), { fs: 11, a: f === fls[fls.length - 1] ? 'end' : 'middle', c: '#3E4A52' }); });
    const ends = spread(shares.map(s => py(ap(s, fls[fls.length - 1], S.hurdle)) + 4), 12, 440, 648);
    shares.forEach((s, j) => { const on = s === S.share; g += `<path d="${fls.map((f, i) => (i ? 'L' : 'M') + fx(f) + ' ' + py(ap(s, f, S.hurdle))).join('')}" fill="none" stroke="${on ? '#051C2C' : '#BDB8AB'}" stroke-width="${on ? 2.4 : 1.2}"/>` + T(938, ends[j], `${pc0(s)} public`, { fs: 10.5, c: on ? '#051C2C' : '#3E4A52', w: on ? 700 : 500 }); });
    const sx = fx(S.flights), sy = py(price);
    g += `<circle cx="${sx}" cy="${sy}" r="5" fill="#E2DED3" stroke="#fff" stroke-width="2"/>` + `<text x="${sx + (S.flights === fls[fls.length - 1] ? -10 : 10)}" y="${sy - 10}" font-size="13" font-weight="700" fill="#051C2C" class="m" text-anchor="${S.flights === fls[fls.length - 1] ? 'end' : 'start'}" paint-order="stroke" stroke="#fff" stroke-width="5">${fm(price)}</text>`;
    if (A.counted && S.share === .4 && S.flights === 8 && S.hurdle === .15) { const fy = py(R.price); g += `<circle cx="${sx}" cy="${fy}" r="5" fill="#051C2C" stroke="#fff" stroke-width="2"/>` + `<text x="${sx - 10}" y="${fy - 26}" font-size="13" font-weight="700" fill="#051C2C" text-anchor="end" paint-order="stroke" stroke="#fff" stroke-width="5">${fm(R.price)} counting failures</text>`; }
    const e95 = A.at95[`${key(S.share)}|${S.flights}`];
    reading = `With the Government of Canada at ${pc0(S.share)} and ${S.flights} anchor flights a year, private equity reaches the ${pc(S.hurdle)} hurdle at an anchor price of <b>${fm(price)}</b> a flight${A.counted ? ' if every flight succeeds' : ", as the model's grid gives it"}. At the C$95M parity price the same mix earns ${e95 && e95.eq != null ? pc(e95.eq) : 'a return that is not on file'}. ${A.counted ? `Counting failures, the recommended price is <b>${fm(R.price)}</b>: private equity earns ${pc(R.eq_irr)} and NPV at FID is ${fm(R.npv)}.` : `In the recommended case NPV at FID is still ${fm(R.npv)}: the case clears on the equity return, not on project NPV.`}${A.returnNote || ''}`;
    decision = `Price the anchor as a toll: ${fm(R.price)} a flight for eight flights a year, with the Government of Canada at 40% first-loss.`;
    recs = [[`Contract eight anchor flights a year at ${fm(R.price)} (house view: 40% public, 15% hurdle).`, 'DND, Canadian Space Agency, allied buyer'],
      [`Do not sell at parity (6 flights at C$95M): project IRR ${pc(P.pirr)}, equity ${pc(P.eq)}, NPV at FID ${fm(P.npv)}.`, 'Capital and commercial lens'],
      [`Write the waterfall: ${A.tiers.join('; ')}.`, 'Government of Canada; fund investors'],
      [`Report a quarterly NPV bridge against the two largest drivers: ${nm(tor[0].name)} (downside ${fm(-tor[0].down)}) and ${nm(tor[1].name)} (downside ${fm(-tor[1].down)}).`, 'Fund management, to the investors']];
    if (sel && sel[0] === 'tor') { const t = tor[+sel[1]]; selText = `<b>${esc(t.name)}</b><br>Upside ${t.up ? '+' + fm(t.up) : 'none'}; downside ${fm(t.down)} against the parity case of ${fm(P.npv)}.`; }
  }

  if (S.tab === 'factory') {
    const Vn = A.van, sd = Vn.std, vv = Vn.van, br = Vn.bridge, cost = c => +(c[1] + c[2]).toFixed(1);
    const rateReuse = br.filter(b => /Rate|Reusable/.test(b[0])).reduce((a, b) => a + b[1], 0), auto = br.filter(b => /Lights-out|Digital/.test(b[0])).reduce((a, b) => a + b[1], 0);
    title = `Lights-out cuts a flight from ${fm(br[0][1])} to ${fm(Vn.end)}, but for one launcher NPV at FID falls from ${fm(sd.npv)} to ${fm(vv.npv)}: it pays as a contract engine plant`;
    // per-flight bridge
    const bars = []; let run = 0; br.forEach((b, i) => { if (!i) { bars.push({ n: b[0], a: 0, b: b[1], t: 1 }); run = b[1]; } else { bars.push({ n: b[0], a: run, b: run + b[1], v: b[1] }); run += b[1]; } });
    bars.push({ n: 'Lights-out, 12 flights a year', a: 0, b: Vn.end, t: 1, rec: 1 });
    const top = Math.ceil(Math.max(...bars.map(b => Math.max(b.a, b.b))) / 25) * 25, y = v => 270 - v / top * 210, cw = 540 / bars.length;
    g += lab(20, 20, 'Cost per flight before the return on capital, C$M');
    g += `<line x1="20" x2="560" y1="270" y2="270" stroke="#3E4A52"/>`;
    bars.forEach((b, i) => {
      const x = 20 + i * cw + (cw - 40) / 2, t = Math.min(y(b.a), y(b.b)), bt = Math.max(y(b.a), y(b.b)), on = sel && sel[0] === 'vb' && +sel[1] === i;
      g += `<g data-cp-sel="vb:${i}" style="cursor:pointer"><rect x="${x}" y="${t}" width="40" height="${Math.max(1.5, bt - t)}" fill="${b.t ? (b.rec ? '#051C2C' : '#051C2C') : b.v < 0 ? '#47657A' : '#9A9A9A'}" ${on ? 'stroke="#051C2C" stroke-width="2"' : ''}/>`;
      g += T(x + 20, t - 6, b.t ? fm(b.b) : (b.v > 0 ? '+' : '') + b.v.toFixed(1), { fs: 11, a: 'middle', w: 700, c: b.rec ? '#051C2C' : '#051C2C', cl: 'm' });
      g += TL(x + 20, 287, wrap(b.n, 12, 4), { fs: 10.5, a: 'middle', c: b.t ? '#051C2C' : '#3E4A52', w: b.t ? 600 : 500, lh: 12.5 }) + '</g>';
      if (i < bars.length - 1) g += `<line x1="${x + 40}" x2="${x + cw}" y1="${y(b.b)}" y2="${y(b.b)}" stroke="#9A9A9A" stroke-dasharray="2 2"/>`;
    });
    // cost curves
    const fs = Vn.cs.map(c => c[0]), fx = f => 640 + (f - fs[0]) / (fs[fs.length - 1] - fs[0]) * 300, cy = v => 270 - v / top * 210;
    g += lab(600, 20, 'Cost per flight by flight rate, C$M');
    [25, 50, 75, 100].filter(v => v <= top).forEach(v => { g += `<line x1="640" x2="940" y1="${cy(v)}" y2="${cy(v)}" stroke="#F4F2ED"/>` + T(632, cy(v) + 4, String(v), { fs: 10.5, a: 'end', c: '#3E4A52', cl: 'm' }); });
    g += `<rect x="${fx(8)}" y="50" width="${fx(12) - fx(8)}" height="220" fill="#F8F7F3"/>` + TL(fx(10), 64, ['one launcher,', '8 to 12 a year'], { fs: 10.5, a: 'middle', c: '#3E4A52', lh: 12 });
    g += `<line x1="640" x2="940" y1="270" y2="270" stroke="#3E4A52"/>`;
    fs.forEach(f => { g += T(fx(f), 286, String(f), { fs: 10.5, a: 'middle', c: '#3E4A52', cl: 'm' }); });
    g += T(940, 302, 'flights a year', { fs: 10.5, a: 'end', c: '#3E4A52' });
    const ln = (cs, col, w) => `<path d="${cs.map((c, i) => (i ? 'L' : 'M') + fx(c[0]) + ' ' + cy(cost(c))).join('')}" fill="none" stroke="${col}" stroke-width="${w}"/>` + cs.map(c => `<circle cx="${fx(c[0])}" cy="${cy(cost(c))}" r="2.5" fill="${col}"/>`).join('');
    g += ln(Vn.cs, '#051C2C', 1.6) + ln(Vn.cv, '#051C2C', 2.4);
    const le = spread([cy(cost(Vn.cs[Vn.cs.length - 1])) + 4, cy(cost(Vn.cv[Vn.cv.length - 1])) + 4], 28, 40, 300);
    g += TL(948, le[0] - 6, ['Standard', fm(cost(Vn.cs[Vn.cs.length - 1]))], { fs: 11, w: 600, lh: 13 }) + TL(948, le[1] - 6, ['Lights-out', fm(cost(Vn.cv[Vn.cv.length - 1]))], { fs: 11, w: 600, c: '#051C2C', lh: 13 });
    // the option on the factory object
    g += `<line x1="20" x2="1020" y1="348" y2="348" stroke="#ECE9E1"/>` + lab(20, 372, 'The option on the factory object, same programme, same fund, eight anchor flights a year');
    const fact = (x, yy, o, c) => TL(x, yy, [`NPV at FID ${fm(o.npv)}`, `price for 15%: ${fm(o.price15)} a flight`, `project IRR ${pc(o.pirr)} · ROIC ${pc(o.roic)}`, `capital spent to 2031: ${fm(o.capex)}`], { fs: 11.5, c, lh: 15 });
    g += N(90, 470, { col: '#051C2C', i: 'company', s: 40, t: ['Standard factory'], side: 'b', fs: 12.5 }) + fact(40, 528, sd, '#3E4A52');
    g += L(118, 470, 372, 470, { col: '#9A9A9A', w: 1.6, lab: `+${fm(vv.capex - sd.capex)} capital` });
    g += `<path d="M366 465L374 470L366 475" fill="none" stroke="#9A9A9A" stroke-width="1.6"/>`;
    g += N(410, 470, { c: 'ca', i: 'company', s: 46, halo: 1, t: ['Vancouver lights-out factory'], side: 'b', fs: 12.5 }) + fact(340, 538, vv, '#051C2C');
    const P2 = A.vanPage;
    g += N(690, 430, { col: '#051C2C', i: 'money', s: 34, t: [`About ${fm(P2.margin)} a year of outside margin`], side: 'r', fs: 12 }) + T(713, 456, `roughly ${fm(P2.sales)} of engines, hot sections, turbopumps`, { fs: 11, c: '#3E4A52' });
    g += N(690, 540, { col: '#051C2C', i: 'system', s: 34, t: [`Or ${P2.flights} flights a year`], side: 'r', fs: 12 }) + T(713, 566, `lights-out cost ${fm(cost(Vn.cv.find(c => c[0] === P2.flights) || Vn.cv[Vn.cv.length - 1]))} a flight`, { fs: 11, c: '#3E4A52' });
    g += L(670, 430, 444, 462, { col: '#051C2C', w: 1.6, dash: 1 }) + L(670, 540, 444, 478, { col: '#051C2C', w: 1.6, dash: 1 });
    g += T(673, 610, `Either one lifts NPV at FID by about ${fm(P2.npvLift)}, above zero.`, { fs: 12, c: '#051C2C', w: 600 });
    g += T(20, 664, 'Outside-margin and flight-rate conditions, and the call, are stated in the model page; the JSON outputs carry the costs and returns.', { fs: 11, c: '#3E4A52' });
    reading = `Cost per flight falls ${fm(br[0][1] - Vn.end)}, but ${fm(-rateReuse)} of it is rate and reuse, which any factory gets; lights-out cells and the digital thread add ${fm(-auto)}. Built for one launcher, the extra ${fm(vv.capex - sd.capex)} of capital is not repaid: NPV at FID moves from ${fm(sd.npv)} to ${fm(vv.npv)} and the price for a 15% return rises from ${fm(sd.price15)} to ${fm(vv.price15)}.`;
    decision = `Approve it only as a contract engine and hot-section plant, with the medium launcher as its anchor customer; it is not a launch-only case.`;
    recs = [[`Do not approve a launch-only lights-out factory: ${fm(vv.npv - sd.npv)} NPV at FID and ${fm(vv.capex - sd.capex)} more capital.`, 'Capital and commercial lens'],
      [`Line up about ${fm(P2.sales)} a year of outside sales (about ${fm(P2.margin)} margin) before the factory decision.`, 'Light launchers, allied programmes, satellite makers'],
      [`Test the volume route: ${P2.flights} flights a year, at ${fm(cost(Vn.cv.find(c => c[0] === P2.flights) || Vn.cv[Vn.cv.length - 1]))} a flight.`, 'Anchor and commercial launch buyers']];
    if (sel && sel[0] === 'vb') { const b = bars[+sel[1]]; selText = `<b>${esc(b.n)}</b><br>${b.t ? fm(b.b) + ' a flight' : (b.v > 0 ? '+' : '') + fm(b.v) + ' a flight, to ' + fm(b.b)}.`; }
  }

  // ---- frame
  const pills = [['gap', 'The gap'], ['gates', 'Gates to FID'], ['returns', 'Returns'], ['factory', 'Factory option']].map(p => `<span data-cp-tab="${p[0]}" class="chip" style="cursor:pointer;font-size:12.5px;padding:6px 12px;${S.tab === p[0] ? 'background:#E2DED3;color:#051C2C' : 'background:#fff;color:#051C2C;border:1px solid #DAD5C8'}">${p[1]}</span>`).join('');
  const lever = (k, txt) => `<span data-cp-lever="${k}" class="btn gh" style="padding:5px 10px;font-size:12px">${txt} <span style="color:#051C2C">▸</span></span>`;
  const levers = S.tab === 'returns' || S.tab === 'gap' ? `<span style="font-size:11.5px;color:#3E4A52">House view, editable per organisation</span>${lever('share', `Government of Canada share <b>${pc0(S.share)}</b>`)}${S.tab === 'returns' ? lever('flights', `Anchor flights <b>${S.flights}</b> a year`) + lever('hurdle', `Hurdle <b>${pc(S.hurdle)}</b>`) : ''}` : '';
  const recH = recs.slice(0, 4).map((r, i) => `<div style="display:flex;gap:10px;padding:7px 0;border-top:${i ? '1px solid #F4F2ED' : '0'}"><span class="mono" style="flex:none;width:20px;height:20px;border-radius:50%;background:#E2DED3;color:#051C2C;font-size:11px;display:flex;align-items:center;justify-content:center">${i + 1}</span><div style="line-height:1.35"><div style="font-size:12.5px;color:#051C2C">${r[0]}</div><div style="font-size:11.5px;color:#3E4A52;margin-top:2px">${esc(r[1])}</div></div></div>`).join('');
  const obj = A.object.replace(/^Programme:\s*/, '');
  const ans = `${obj}: the budget is ${fm(A.budget)}, of which ${fm(toRaise)} is still to raise. A first test flight falls in 2030 in ${pctOdds(att['2030'])} of simulated programmes; the first mission to medium Earth orbit falls by the end of 2031 in ${pctOdds(A.meoOdds['2031'])}, and by 2032 in ${pctOdds(A.meoOdds['2032'])}. ${window.ODDS_IF || ''}`;
  const asat = new Date(A.asat + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  window.LIVE = 1;
  const h = `${topbar('Impact', 'Capital and commercial')}
  <div style="position:absolute;left:0;right:0;top:52px;height:74px;padding:10px 20px 0;border-bottom:1px solid #ECE9E1;display:flex;gap:24px">
   <div style="flex:1;min-width:0"><span class="lab">Programme object · ${esc(obj)}</span><div class="ser" style="font-size:19px;line-height:1.3;color:#051C2C;margin-top:3px">${esc(ans)}</div></div>
   <div style="flex:none;width:320px;display:flex;flex-direction:column;align-items:flex-end;gap:6px">${fedchip('Pharos public node')}<span style="font-size:11px;color:#3E4A52;white-space:nowrap">Model as at ${asat}</span></div></div>
  <div style="position:absolute;left:0;right:0;top:126px;height:40px;display:flex;align-items:center;gap:8px;padding:0 20px">${pills}<span style="flex:1"></span>${levers}</div>
  <div class="pane" style="left:0;top:166px;width:${W}px;bottom:26px"><div class="ph"><span class="h" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(title)}</span></div><svg width="${W}" height="${SH}" style="display:block">${g}</svg></div>
  <div class="pane vr" style="left:${W}px;top:166px;width:400px;bottom:26px"><div class="ph"><span class="h">The reading</span><span class="chip c-run">Capital and commercial</span></div>
   <div style="padding:10px 18px 0;font-size:12.5px;line-height:1.45;color:#051C2C">${reading}</div>
   ${selText ? `<div style="margin:8px 18px 0;padding:8px 10px;background:#F4F2ED;border-radius:6px;font-size:12px;line-height:1.4;color:#051C2C;max-height:${sel && sel[0] === 'crit' ? 450 : 220}px;overflow:auto">${selText}</div>` : ''}
   <div style="padding:10px 18px 0"><span class="lab">The decision</span><div style="font-size:13.5px;font-weight:600;color:#051C2C;line-height:1.35;margin-top:3px">${decision}</div></div>
   ${sel && sel[0] === 'crit' ? '' : `<div style="padding:10px 18px 0"><span class="lab">Recommendations the model supports</span><div style="margin-top:4px">${recH}</div></div>`}
   <div style="position:absolute;left:18px;right:18px;bottom:14px"><div style="font-size:11.5px;color:#3E4A52;margin-bottom:7px">Writes the decisions above to the ledger for this programme. Someone in a different lens approves them.</div><span class="btn" data-cp-propose style="display:flex;justify-content:center;padding:9px 0">Propose to the ledger</span></div></div>
  ${foot(19, 'Capital to first orbit', 'RFI 2.2(d) scenarios, Annex A Q12 predictive, Q13 mitigation advice, Annex B financial')}`;
  window.LIVE = 0; return h;
}
