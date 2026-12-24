/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Backtest of the rules (route 'backtest'). PHAROS Public Beta 1.0. Plain JS, no build step.
// Computation module (window.BT, btRule) and a view (backtestView). Everything is computed from REG, ENG, PD, FCD, CAP and FC_FIT on file.
window.BTV = window.BTV || { sel: null };
(function () {
  if (!window.ENG || !window.REG || !window.PD) return;
  const E = ENG, R = REG.o, STEP = 0.25, CUT = 0.20, RECALL = 0.80, MIN_IND = 3;
  const byId = {}; R.forEach((o, i) => { byId[o.id] = i; });
  const runOf = {}; E.runs.forEach(r => { runOf[r.l.id] = r; });
  const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'), pc = v => Math.round(v * 100) + '%';
  const nm = l => l.n.replace(/ \(.*\)/, '');
  const regLine = l => R[byId['line:' + l.id]];
  const code = s => { const m = String(s).match(/\((TP-[A-Z0-9-]+)\)/); return m ? m[1] : null; };

  // ---------- independent records ----------
  // narrow points: registry gates links onto bill lines, plus the words each narrow point's own record names
  const gatedBy = {}; REG.l.forEach(k => { if (k[2] !== 'gates') return; const from = R[k[0]], to = R[k[1]]; if (!to || !String(to.id).startsWith('line:')) return; (gatedBy[from.id] = gatedBy[from.id] || new Set()).add(to.id.slice(5)); });
  const NP = {
    'bn:capital-to-first-launch': { re: /development cost/i, words: 'development cost carried per flight' },
    'bn:engine-test': { re: /hot-fire|static fire|acceptance firing|engine test/i, words: 'hot-fire and acceptance' },
    'bn:skilled-workforce': { re: /crew|workforce|launch control|range, tracking/i, words: 'propulsion, test and range people' },
    'bn:export-control-flow-down': { re: /valve|avionic|pressuri/i, words: 'US-origin valves, avionics, pressurisation' },
    'bn:hot-section-metal-am': { re: /printed|turbine|housing|gas generator/i, goods: 1, words: 'printed turbine, housings, gas generator' },
    'bn:powders-and-forgings': { re: /powder|forging|billet|feedstock|superalloy/i, goods: 1, words: 'superalloy and titanium powders, forgings' },
    'bn:turbopump-seals': { re: null, words: 'the part codes its record names' },
    'bn:cryogenic-bearings': { re: /cryogenic bearing/i, words: 'cryogenic bearings' },
    'bn:black-sheep-plant-printed-turbopump-scenario': { re: null, words: 'the part codes its record names' },
    'bn:turbopump-design-and-test': { re: /turbopump/i, words: 'turbopump design and qualification' }
  };
  const npName = id => (R[byId[id]] || { n: id }).n;
  // a line is named by a narrow point when the registry links it, when its name carries the words the record names (goods only where the record is about parts), or when it carries a part code the record cites
  const npLines = id => { const s = new Set(gatedBy[id] || []), np = NP[id] || {}, cites = String((R[byId[id]] || {}).d || '').match(/TP-\d{3}/g) || [];
    E.lines.forEach(l => { if (np.re && np.re.test(l.n) && (!np.goods || l.kind === 'good')) s.add(l.id); const c = code(l.n); if (c && cites.includes(c)) s.add(l.id); });
    return Array.from(s).filter(x => E.byId[x] && E.byId[x].l); };
  // capital model lines that name parts (an independent record of where qualification and long-lead money goes)
  const fidL = (window.CAP && CAP.fidLines) || [], fidQual = fidL.find(x => /qualification/i.test(x[0])), fidLong = fidL.find(x => /long-lead/i.test(x[0]));
  // registry part extras by part code: market and lead months
  const partX = {}; R.forEach(o => { if (o.t === 'part' && o.x && !String(o.id).startsWith('line:')) { const c = code(o.n); if (c) partX[c] = o.x; } });
  const xFor = l => { const c = code(l.n); return (c && partX[c]) || (regLine(l) || {}).x || {}; };

  // ---------- parametric copy of the engine, checked against ENG ----------
  const P0 = { humLab: 0.5, humTop: 0.02, qual: 0.2, econ: 0.05, clrHome: 1, clrCa: 3 };
  const has = (l, n) => l.cd.some(c => c[0] === n), top = l => l.m / PD.bills[l.bill].top;
  const TESTS = {
    fin: () => l => has(l, 'Capital to first orbit') || (l.b && l.b.profile === 'insurance'),
    infra: () => l => has(l, 'Large engine test') || l.cd.some(c => c[2] === 'facility'),
    hum: P => l => has(l, 'Test, build and flight workforce') || (l.b && l.b.labour >= P.humLab && top(l) >= P.humTop && /integrat|assembl|operation|campaign|crew|engineering|management|software|range|ground/i.test(l.n) && !/^launch/i.test(l.n)),
    tech: () => l => l.b && (l.b.profile === 'software' || l.b.profile === 'electronic') && (l.k === 'us' || l.k === 'of'),
    foreign: () => l => l.k === 'us' || l.k === 'of',
    nosrc: () => l => l.k === 'un',
    nocand: () => l => l.cd.length > 0 && !l.cd.some(c => c[1] === 'ca' || c[1] === 'al'),
    one: () => l => l.cd.filter(c => c[2] === 'company').length === 1,
    qual: P => l => l.b && l.b.test_qa >= P.qual,
    econ: P => l => top(l) >= P.econ && l.k !== 'ca' && l.k !== 'un',
    permit: () => l => l.k === 'us'
  };
  function run(P) {
    const hits = {}, cases = new Set(), flagged = new Set(); Object.keys(TESTS).forEach(k => hits[k] = new Set());
    const fns = {}; Object.keys(TESTS).forEach(k => fns[k] = TESTS[k](P));
    E.lines.forEach(l => { const rs = Object.keys(fns).filter(k => fns[k](l)); if (!rs.length) return; rs.forEach(k => hits[k].add(l.id)); flagged.add(l.id);
      const annual = top(l) * PD.demand[l.bill], home = l.cd.some(c => (c[1] === 'ca' || c[1] === 'al') && c[2] === 'company');
      const cleared = (annual < P.clrHome && (home || l.k === 'ca' || l.k === 'al')) || (l.k === 'ca' && annual < P.clrCa); if (!cleared) cases.add(l.id); });
    return { hits, cases, flagged };
  }
  const base = run(P0);
  const sameAsEngine = E.rules.every(r => { const a = base.hits[r.id], b = E.runs.filter(x => x.rs.includes(r)).map(x => x.l.id); return a && a.size === b.length && b.every(id => a.has(id)); }) && base.cases.size === E.cases.length && E.cases.every(r => base.cases.has(r.l.id));
  const diff = (a, b) => { let n = 0; a.forEach(x => { if (!b.has(x)) n++; }); b.forEach(x => { if (!a.has(x)) n++; }); return n; };

  // ---------- C. threshold sensitivity ----------
  const THR = [
    { id: 'clrHome', name: 'Clear a small line with a home source', what: 'under C$1M a year at stake', rule: 'clear', fmt: v => 'C$' + v.toFixed(2) + 'M' },
    { id: 'clrCa', name: 'Clear a Canadian-sourced line', what: 'under C$3M a year at stake', rule: 'clear', fmt: v => 'C$' + v.toFixed(2) + 'M' },
    { id: 'humLab', name: 'Mostly labour: labour share', what: 'labour at least 50% of cost', rule: 'hum', fmt: pc },
    { id: 'humTop', name: 'Mostly labour: size of line', what: 'at least 2% of its bill', rule: 'hum', fmt: v => (v * 100).toFixed(1) + '%' },
    { id: 'qual', name: 'Test and inspection share', what: 'at least 20% of cost', rule: 'qual', fmt: pc },
    { id: 'econ', name: 'Large line bought outside Canada', what: 'at least 5% of its bill', rule: 'econ', fmt: pc }
  ];
  THR.forEach(t => {
    const b0 = t.rule === 'clear' ? base.cases : base.hits[t.rule];
    t.moves = [-1, 1].map(s => { const P = Object.assign({}, P0); P[t.id] = P0[t.id] * (1 + s * STEP); const r = run(P), set = t.rule === 'clear' ? r.cases : r.hits[t.rule];
      return { dir: s < 0 ? 'down' : 'up', to: t.fmt(P[t.id]), changed: diff(b0, set), cases: diff(base.cases, r.cases) }; });
    t.base = b0.size; t.worst = Math.max(t.moves[0].changed, t.moves[1].changed); t.share = t.base ? t.worst / t.base : (t.worst ? 1 : 0);
    t.sensitive = t.share > CUT;
  });
  // forecast verdict thresholds (FC_FIT), when the forecast module is loaded
  const FIT = [];
  if (window.FC_FIT && typeof fcFit === 'function' && window.FCD) {
    const T = window.FC_FIT, keep = Object.assign({}, T), verdicts = () => FCD.d.map(s => fcFit(s).v);
    const v0 = verdicts();
    [['ca', 'Canadian share target', 'strategy target, 70%'], ['sole', 'Sole-source signal', 'sole-source at least 50% of value'], ['hhi', 'Concentration signal', 'HHI at least 0.25'], ['rewin', 'Same firm again signal', 'at least 50% re-won'], ['signals', 'Signals that read as incumbent', '2 of 3 signals'], ['growth', 'Gap multiple', 'more than 1.5 times today\'s take']].forEach(a => {
      const moves = [-1, 1].map(s => { const v = a[0] === 'signals' ? keep.signals + s : keep[a[0]] * (1 + s * STEP); T[a[0]] = v; const vs = verdicts(); Object.assign(T, keep);
        return { dir: s < 0 ? 'down' : 'up', to: a[0] === 'signals' ? String(v) : (v < 1 ? (a[0] === 'hhi' ? v.toFixed(3) : pc(v)) : v.toFixed(2)), changed: vs.filter((x, i) => x !== v0[i]).length, streams: FCD.d.filter((s, i) => vs[i] !== v0[i]).map(s => s.s) }; });
      const worst = Math.max(moves[0].changed, moves[1].changed);
      FIT.push({ id: a[0], name: a[1], what: a[2], rule: 'fit', moves, base: v0.length, worst, share: worst / v0.length, sensitive: worst / v0.length > CUT });
    });
    Object.assign(T, keep);
  }

  // ---------- A. each rule against independent evidence ----------
  const RNAME = {}; E.rules.forEach(r => RNAME[r.id] = r.name);
  const cnstr = (ids, bnNames) => new Set(ids.filter(id => E.byId[id].cd.some(c => bnNames.includes(c[0]))));
  const EV = {
    fin: () => { const ids = npLines('bn:capital-to-first-launch'); return { ids, by: cnstr(ids, [npName('bn:capital-to-first-launch')]), evidence: 'the named narrow point "' + npName('bn:capital-to-first-launch') + '" (registry links and the words its record names: ' + NP['bn:capital-to-first-launch'].words + ')' }; },
    infra: () => { const ids = npLines('bn:engine-test'); return { ids, by: cnstr(ids, [npName('bn:engine-test')]), evidence: 'the named narrow point "' + npName('bn:engine-test') + '" (registry links and the words its record names: ' + NP['bn:engine-test'].words + ')' }; },
    hum: () => { const ids = npLines('bn:skilled-workforce'); return { ids, by: cnstr(ids, [npName('bn:skilled-workforce')]), evidence: 'the named narrow point "' + npName('bn:skilled-workforce') + '" (registry links and the words its record names: ' + NP['bn:skilled-workforce'].words + ')' }; },
    permit: () => { const ids = npLines('bn:export-control-flow-down').filter(id => !/licensing and export permits/i.test(E.byId[id].n)); return { ids, by: new Set(), evidence: 'the named narrow point "' + npName('bn:export-control-flow-down') + '", whose record names ' + NP['bn:export-control-flow-down'].words + ' (the permit service line itself is left out)' }; },
    foreign: () => { const ids = Array.from(new Set(npLines('bn:hot-section-metal-am').concat(npLines('bn:powders-and-forgings')))); return { ids, by: new Set(), evidence: 'two named narrow points on foreign control: "' + npName('bn:hot-section-metal-am') + '" (every hot section has a US-controlled firm among its named candidates) and "' + npName('bn:powders-and-forgings') + '"' }; },
    nosrc: () => { const ids = npLines('bn:turbopump-seals'); return { ids, by: new Set(), evidence: 'the named narrow point "' + npName('bn:turbopump-seals') + '", whose record says no source is on record in the reference model' }; },
    nocand: () => { const ids = Array.from(new Set(npLines('bn:cryogenic-bearings').concat(npLines('bn:black-sheep-plant-printed-turbopump-scenario')))); return { ids, by: new Set(), evidence: 'the named narrow points "' + npName('bn:cryogenic-bearings') + '" and "' + npName('bn:black-sheep-plant-printed-turbopump-scenario') + '", whose records say no Canadian-controlled source was found' }; },
    one: () => { const ids = E.lines.filter(l => xFor(l).market === 'single').map(l => l.id), on = E.lines.filter(l => xFor(l).market).map(l => l.id); return { ids, by: new Set(), scope: new Set(on), evidence: 'registry parts whose market is recorded as a single source (' + on.length + ' bill lines carry a market record)' }; },
    qual: () => { const ids = Array.from(new Set(npLines('bn:turbopump-design-and-test').concat(fidQual ? E.lines.filter(l => /powder|bearing|\bseal/i.test(l.n)).map(l => l.id) : []))); return { ids, by: new Set(), evidence: 'the named narrow point "' + npName('bn:turbopump-design-and-test') + '"' + (fidQual ? ' and the capital model line "' + fidQual[0] + '" (C$' + fidQual[1] + 'M to the investment decision)' : '') }; }
  };
  const NOT = {
    tech: 'No independent record ties software or electronics lines to foreign control. The segment export records (for example avionics, EAR and ITAR exposure) are not linked to bill lines, and the trade file holds national import patterns for a product class, not where a line is bought.',
    econ: 'No independent record says where a bill line is bought. The trade file holds national imports and exports for each product class, which tests the class and not the line, so it was not used.'
  };
  const rules = {};
  E.rules.forEach(r => {
    const th = THR.filter(t => t.rule === r.id), sens = th.length ? { thresholds: th.map(t => ({ name: t.name, what: t.what, moves: t.moves, sensitive: t.sensitive })), sensitive: th.some(t => t.sensitive) } : { thresholds: [], sensitive: false, note: 'no numeric threshold: the rule reads categories on the line' };
    if (!EV[r.id]) { rules[r.id] = { tested: false, hits: 0, misses: 0, falseAlarms: 0, recall: null, precision: null, evidence: 'not tested', missed: [], sens, pass: false, note: NOT[r.id] }; return; }
    const ev = EV[r.id](), hs = base.hits[r.id], exp = new Set(ev.ids), ind = ev.ids.filter(id => !ev.by.has(id));
    const hitL = ind.filter(id => hs.has(id)), missL = ind.filter(id => !hs.has(id)), byHit = ev.ids.filter(id => ev.by.has(id) && hs.has(id));
    const scope = ev.scope || null, fa = Array.from(hs).filter(id => !exp.has(id) && (!scope || scope.has(id)));
    const recall = ind.length ? hitL.length / ind.length : null, precision = (hitL.length + byHit.length + fa.length) ? (hitL.length + byHit.length) / (hitL.length + byHit.length + fa.length) : null;
    const thin = ind.length < MIN_IND, pass = !thin && recall >= RECALL && !sens.sensitive;
    let note = thin ? `Evidence too thin to pass: ${pl(ind.length, 'independent line')}, the bar is ${MIN_IND}.` : recall >= RECALL ? (sens.sensitive ? 'Recall clears the bar but the threshold is sensitive.' : 'Recall clears the bar and the threshold is stable.') : `Recall ${pc(recall)} is under the ${pc(RECALL)} bar.`;
    if (byHit.length) note += ` ${pl(byHit.length, 'hit')} not counted: the line names the narrow point the rule reads, so it agrees by construction.`;
    if (r.id === 'foreign') { const cc = R.filter(o => o.cc && o.t === 'company'); cc.forEach(o => { const key = o.n.replace(/ \(.*\)/, ''), ls = E.lines.filter(l => l.cd.some(c => c[0].startsWith(key))), fl = ls.filter(l => hs.has(l.id)); note += ` Control change on file: ${key}, ${String(o.cc).split(' · ')[0]}; named as a possible source on ${pl(ls.length, 'line')}, flagged on ${fl.length}. The rule reads only the source of record, which on ${ls.length === 1 ? 'that line' : 'each'} is another firm, and no rule reads control changes.`; }); }
    if (r.id === 'nocand' && missL.length) { const none = missL.filter(id => !E.byId[id].cd.length).length; if (none) note += ` The rule fires only when firms are named; ${none} of the missed lines name${none === 1 ? 's' : ''} none.`; }
    if (r.id === 'nosrc' && missL.length) { const kn = { ca: 'Canada', al: 'an allied country', us: 'the United States', of: 'another foreign country' }, srcd = missL.filter(id => E.byId[id].k !== 'un'); if (srcd.length) note += ` The two records disagree: ${srcd.length === missL.length ? 'every missed line' : pl(srcd.length, 'missed line')} carries a source of record (${Array.from(new Set(srcd.map(id => kn[E.byId[id].k]))).join(', ')}) where the narrow point says none.`; }
    if (r.id === 'one') note += ' Lines without a market record are not counted either way.';
    rules[r.id] = { tested: true, hits: hitL.length, misses: missL.length, falseAlarms: fa.length, recall, precision, evidence: ev.evidence, missed: missL.map(id => nm(E.byId[id])), missedIds: missL, hitIds: hitL, faIds: fa, byConstruction: byHit.length, independent: ind.length, sens, pass, note };
  });
  // consistency (not evidence): the line's source of record against the registry's "source today"
  const ST = { canada: 'ca', us: 'us', other: 'of', middle_power: 'al', gap: 'un' }; let stN = 0, stA = 0; const stOff = [];
  E.lines.forEach(l => { const o = regLine(l), s = o && o.x && o.x.source_today; if (!s) return; stN++; if (ST[s] === l.k) stA++; else stOff.push(nm(l)); });

  // ---------- the case-clearing rule against independent evidence ----------
  const allNP = new Set(); Object.keys(NP).forEach(id => npLines(id).forEach(x => allNP.add(x)));
  const longLead = l => { const lm = xFor(l).lead_months; return Array.isArray(lm) && lm[1] >= 12; };
  const cleared = E.runs.filter(r => r.cleared), riskOf = r => { const w = []; if (allNP.has(r.l.id)) w.push('touches a named narrow point'); if (longLead(r.l)) w.push('long lead, up to ' + xFor(r.l).lead_months[1] + ' months'); return w; };
  const falseClr = cleared.filter(r => riskOf(r).length).map(r => ({ id: r.l.id, name: nm(r.l), why: riskOf(r).join('; '), annual: r.annual }));
  const flaggedRisk = E.runs.filter(r => riskOf(r).length);
  // contract history: when a clear rests on a named Canadian or allied firm, does any such firm hold a federal award on record?
  const key = s => String(s || '').replace(/\s*\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const regFirm = n => { const a = key(n); if (a.length < 4) return null; return R.find(o => o.t === 'company' && (key(o.n) === a || (key(o.n).startsWith(a + ' ') && a.includes(' ')) || (a.startsWith(key(o.n) + ' ') && key(o.n).includes(' ')))) || null; };
  const onHome = cleared.filter(r => r.annual < 1 && r.l.k !== 'ca' && r.l.k !== 'al');
  const noAward = onHome.filter(r => !r.l.cd.some(c => (c[1] === 'ca' || c[1] === 'al') && c[2] === 'company' && (o => o && o.m && ((o.m.dnd_n || 0) + (o.m.fed_other_n || 0)) > 0)(regFirm(c[0]))));
  const clearing = { cleared: cleared.length, flagged: E.runs.length, riskFlagged: flaggedRisk.length, falseClears: falseClr.length, falseClearList: falseClr, rate: flaggedRisk.length ? falseClr.length / flaggedRisk.length : 0,
    evidence: 'named narrow points (registry links and their own words)' + (fidLong ? ', the capital model line "' + fidLong[0] + '"' : '') + ' and registry lead times of 12 months or more',
    onHome: onHome.length, onHomeNoAward: noAward.length, onHomeNoAwardList: noAward.map(r => nm(r.l)),
    sens: THR.filter(t => t.rule === 'clear').map(t => ({ name: t.name, what: t.what, moves: t.moves, sensitive: t.sensitive })),
    pass: falseClr.length === 0 && !THR.some(t => t.rule === 'clear' && t.sensitive) };

  // ---------- B. forecast hold-out on the award history ----------
  const q = (a, p) => { const s = a.slice().sort((x, y) => x - y), i = (s.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
  let forecast = { tested: false, note: 'No award history on file.' };
  if (window.FCD) {
    const Y = FCD.years, last = Y[Y.length - 1], hold = (s, k) => { const tr = s.v.slice(0, k), a = s.v[k]; return { p10: q(tr, 0.1), p50: q(tr, 0.5), p90: q(tr, 0.9), naive: tr[tr.length - 1], actual: a }; };
    const streams = FCD.d.map(s => { const h = hold(s, Y.length - 1); return { name: s.s, full: s.n, p10: h.p10, p50: h.p50, p90: h.p90, naive: h.naive, actual: h.actual, inBand: h.actual >= h.p10 && h.actual <= h.p90, err: h.actual > 0 ? Math.abs(h.p50 - h.actual) / h.actual : null, errNaive: h.actual > 0 ? Math.abs(h.naive - h.actual) / h.actual : null }; });
    const errs = streams.map(s => s.err).filter(x => x != null), errsN = streams.map(s => s.errNaive).filter(x => x != null);
    const sumP = streams.reduce((a, s) => a + s.p50, 0), sumA = streams.reduce((a, s) => a + s.actual, 0);
    let rollN = 0, rollIn = 0; const rollYears = Y.slice(-3); rollYears.forEach(y => { const k = Y.indexOf(y); FCD.d.forEach(s => { const h = hold(s, k); rollN++; if (h.actual >= h.p10 && h.actual <= h.p90) rollIn++; }); });
    const fy = y => 'FY' + y + '-' + String(y + 1).slice(2);
    const resolved = (FCD.calls || []).filter(c => c.r != null);
    forecast = { tested: true, held: fy(last), trainedOn: fy(Y[0]) + ' to ' + fy(Y[Y.length - 2]), method: 'base rate: the median and the 10th to 90th percentile of each stream\'s yearly awards in the earlier years', streams,
      medianErr: q(errs, 0.5), medianErrNaive: q(errsN, 0.5), totalErr: sumA ? (sumP - sumA) / sumA : null, inBand: streams.filter(s => s.inBand).length,
      rolling: { years: rollYears.map(fy).join(', '), n: rollN, inBand: rollIn },
      brier: resolved.length ? null : 'None of the ' + (FCD.calls || []).length + ' named calls has resolved: the earliest opens in 2027 Q1, so no Brier score can be computed yet.',
      verdict: 'Not run: the verdict reads shares pooled since FY2019-20 (Canadian share, sole-source, concentration, re-wins), and no year-by-year split of those shares is on file, so the verdict cannot be recomputed on data up to the prior year.',
      model: 'The published forecast (FY2027-28 onward, 4,000 simulated years) cannot itself be held out: its simulation inputs are not on file and none of its years has happened. The hold-out tests a base-rate stand-in on the same award history.',
      fit: FIT.map(t => ({ name: t.name, what: t.what, moves: t.moves, sensitive: t.sensitive })) };
  }
  const ids = E.rules.map(r => r.id), tested = ids.filter(i => rules[i].tested), passN = ids.filter(i => rules[i].pass).length;
  const weakest = tested.slice().sort((a, b) => (rules[a].recall == null ? 2 : rules[a].recall) - (rules[b].recall == null ? 2 : rules[b].recall) || rules[b].misses - rules[a].misses)[0];
  window.BT = { rules, forecast, clearing, thresholds: THR.map(t => ({ id: t.id, name: t.name, what: t.what, rule: t.rule, moves: t.moves, base: t.base, sensitive: t.sensitive })).concat(FIT.map(t => ({ id: t.id, name: t.name, what: t.what, rule: 'fit', moves: t.moves, base: t.base, sensitive: t.sensitive }))),
    passRule: `A rule passes when it is tested on at least ${MIN_IND} bill lines that independent evidence names (not counting lines that name the narrow point the rule reads), catches at least ${pc(RECALL)} of them, and no numeric threshold it uses is sensitive. A threshold is sensitive when moving it ${pc(STEP)} either way changes more than ${pc(CUT)} of what it decides. Hits outside the evidence are listed, not counted against the rule, because the evidence lists are not complete.`,
    consistency: { lines: stN, agree: stA, off: stOff, note: 'The source of record on each line matches the registry\'s "source today" on ' + stA + ' of ' + stN + ' lines. It is the same record, so this is a consistency check, not evidence.' },
    engineMatch: sameAsEngine, passN, weakest, financing: window.CAP && CAP.fid ? 'Not run: no status is on file for any of the ' + CAP.fid.length + ' financing-gate criteria, so there is nothing to score.' : 'Not run: no financing-gate record is loaded.',
    as_of: (REG.as_of || PD.as_of || '') };
  window.btRule = function (id) {
    const b = BT.rules[id]; if (!b) return 'No backtest for this rule.';
    if (!b.tested) return 'Not tested: ' + b.note.split('. ')[0].replace(/\.$/, '') + '.';
    return `Tested against ${b.evidence.split(' (')[0].replace(/^the /, '')}: ${b.independent} independent line${b.independent === 1 ? '' : 's'}, flags ${b.hits}, misses ${b.misses}${b.misses ? ' (' + b.missed.slice(0, 2).join(', ') + (b.missed.length > 2 ? ' and ' + (b.missed.length - 2) + ' more' : '') + ')' : ''}; ${b.pass ? 'passes' : 'does not pass'}.`;
  };

  // ---------- view ----------
  const short = (s, n) => { s = String(s); return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; };
  const money = m => m >= 1000 ? 'C$' + (m / 1000).toFixed(1) + 'B' : 'C$' + (m >= 10 ? Math.round(m) : m.toFixed(1)) + 'M';
  function backtestView() {
    const B = BT, F = B.forecast, rs = E.rules;
    if (!BTV.sel || !(B.rules[BTV.sel] || BTV.sel === 'clear')) BTV.sel = B.weakest || rs[0].id;
    const wk = B.rules[B.weakest], wkName = B.weakest ? RNAME[B.weakest] : '';
    const head = `${B.passN} of ${rs.length} rules pass a backtest on independent evidence; the weakest is "${short(wkName, 44)}" (catches ${wk ? wk.hits + ' of ' + wk.independent : 'none'})${F.tested ? `, and a hold-out of ${F.held} misses by a median ${pc(F.medianErr)} across ${F.streams.length} streams` : ''}.`;
    // pane 1: rules
    const rowH = 34, row = (id, label, b, y, scale) => { const on = BTV.sel === id, sc = v => v * scale;
      const chip = b.pass ? 'pass' : !b.tested ? 'open' : b.independent < MIN_IND && id !== 'clear' ? 'thin' : 'fail';
      let s = `<g data-bt-rule="${id}" style="cursor:pointer"><rect x="0" y="${y - 4}" width="540" height="${rowH - 2}" fill="${on ? '#F4F2ED' : '#fff'}"/>${on ? `<rect x="0" y="${y - 4}" width="3" height="${rowH - 2}" fill="#47657A"/>` : ''}<text x="14" y="${y + 9}" font-size="12" font-weight="${on ? 700 : 600}" fill="#051C2C">${esc(short(label, 62))}</text>`;
      if (!b.tested) s += `<text x="14" y="${y + 24}" font-size="10.5" fill="#5B646A">no independent record on file</text><text x="262" y="${y + 24}" font-size="11" fill="#5B646A">not tested</text>`;
      else { const wh = sc(b.hits), wm = sc(b.misses), sub = b.sub || (b.independent + ' in evidence' + (b.byConstruction ? ' · ' + b.byConstruction + ' by construction' : '') + (b.falseAlarms ? ' · ' + b.falseAlarms + ' outside' : ''));
        s += `<text x="14" y="${y + 24}" font-size="10.5" fill="#3E4A52">${esc(short(sub, 42))}</text>`;
        s += `<rect x="262" y="${y + 14}" width="${Math.max(b.hits ? 2 : 0, wh).toFixed(1)}" height="12" rx="2" fill="#47657A"/><rect x="${(262 + wh).toFixed(1)}" y="${y + 14}" width="${Math.max(b.misses ? 2 : 0, wm).toFixed(1)}" height="12" rx="2" fill="#fff" stroke="#051C2C" stroke-width="1.4" stroke-dasharray="3 2"/>`;
        s += `<text x="${(268 + wh + wm).toFixed(1)}" y="${y + 24}" font-size="11" fill="#051C2C">${b.lab || b.hits + ' caught · ' + b.misses + ' missed'}</text>`; }
      s += `<g transform="translate(482,${y - 2})"><rect width="46" height="17" rx="4" fill="${b.pass ? '#E2DED3' : '#fff'}" stroke="${b.pass ? '#051C2C' : '#051C2C'}" ${b.pass ? '' : 'stroke-dasharray="3 2"'}/><text x="23" y="12" text-anchor="middle" font-size="10.5" font-weight="700" fill="${b.pass ? '#051C2C' : '#051C2C'}">${chip}</text></g></g>`;
      return s; };
    const mx = Math.max(1, ...rs.map(r => { const b = B.rules[r.id]; return b.tested ? b.hits + b.misses : 0; })), sc1 = 100 / mx;
    let g = '';
    rs.forEach((r, k) => { g += row(r.id, r.name, B.rules[r.id], 10 + k * rowH, sc1); });
    const C0 = B.clearing, yc = 10 + rs.length * rowH + 4;
    g += `<line x1="14" y1="${yc - 6}" x2="526" y2="${yc - 6}" stroke="#DAD5C8"/>`;
    g += row('clear', 'Case clearing: lines with risk evidence kept as cases', { tested: true, hits: C0.riskFlagged - C0.falseClears, misses: C0.falseClears, independent: C0.riskFlagged, pass: C0.pass, sub: C0.riskFlagged + ' flagged lines carry risk evidence', lab: (C0.riskFlagged - C0.falseClears) + ' kept · ' + C0.falseClears + ' cleared' }, yc + 2, 100 / Math.max(1, C0.riskFlagged));
    const svgH = yc + rowH + 8;
    const S = BTV.sel === 'clear' ? null : B.rules[BTV.sel];
    let det;
    if (BTV.sel === 'clear') det = `<div style="font-size:12.5px;font-weight:700;color:#051C2C">Case clearing clears ${pl(C0.falseClears, 'line')} that independent evidence marks as risky</div><div style="font-size:11.5px;color:#3E4A52;margin-top:3px;line-height:1.38">Tested against ${esc(C0.evidence)}. ${C0.falseClears ? 'Cleared anyway: ' + esc(C0.falseClearList.slice(0, 6).map(x => x.name).join(', ')) + (C0.falseClears > 6 ? ', and ' + (C0.falseClears - 6) + ' more' : '') + '.' : ''} Contract history: ${C0.onHome} clears of lines not sourced in Canada or an allied country rest on a named Canadian or allied firm; on ${C0.onHomeNoAward} of them no such firm holds a federal award on record.</div>`;
    else if (!S.tested) det = `<div style="font-size:12.5px;font-weight:700;color:#051C2C">${esc(RNAME[BTV.sel])}: not tested</div><div style="font-size:11.5px;color:#3E4A52;margin-top:3px;line-height:1.38">${esc(S.note)}</div><div style="margin-top:8px"><span class="btn gh" data-bt-open="${BTV.sel}" style="padding:5px 12px;font-size:12px">Open the rule</span></div>`;
    else det = `<div style="font-size:12.5px;font-weight:700;color:#051C2C">${esc(short(RNAME[BTV.sel], 60))}: ${S.recall == null ? 'no independent line' : pc(S.recall) + ' caught'}</div><div style="font-size:11.5px;color:#3E4A52;margin-top:3px;line-height:1.38">Tested against ${esc(short(S.evidence, 210))}. ${S.misses ? '<b style="color:#051C2C">Missed:</b> ' + esc(S.missed.slice(0, 5).join(', ')) + (S.missed.length > 5 ? ', and ' + (S.missed.length - 5) + ' more' : '') + '. ' : 'No miss. '}${esc(short(S.note, 260))}</div><div style="margin-top:7px"><span class="btn gh" data-bt-open="${BTV.sel}" style="padding:5px 12px;font-size:12px">Open the rule</span></div>`;
    const p1 = `<div class="ph"><span class="h">Rules against independent evidence</span><span style="font-size:11.5px;color:#3E4A52;margin-left:auto">click a rule</span></div>
      <svg width="540" height="${svgH}" style="display:block;margin-top:6px">${g}</svg>
      <div style="display:flex;gap:14px;padding:0 14px;font-size:10.5px;color:#3E4A52;align-items:center"><span><svg width="12" height="10"><rect width="12" height="10" rx="2" fill="#47657A"/></svg> caught</span><span><svg width="12" height="10"><rect x=".7" y=".7" width="10.6" height="8.6" rx="2" fill="#fff" stroke="#051C2C" stroke-dasharray="3 2"/></svg> missed</span><span>thin: fewer than ${MIN_IND} independent lines</span><span>open: not tested</span></div>
      <div style="margin:8px 14px 0;padding:9px 12px;background:#F8F7F3;border-radius:6px">${det}</div>`;
    // pane 2: forecast hold-out
    let p2;
    if (F.tested) {
      const vals = F.streams.flatMap(s => [s.p10, s.p90, s.actual, s.p50]).filter(v => v > 0), lo = Math.pow(10, Math.floor(Math.log10(Math.min(...vals)))), hi = Math.pow(10, Math.ceil(Math.log10(Math.max(...vals))));
      const X0 = 150, X1 = 440, X = v => X0 + (X1 - X0) * (Math.log10(Math.max(v, lo)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo));
      let h = ''; const top0 = 30, rh = 26;
      for (let p = lo; p <= hi * 1.001; p *= 10) h += `<line x1="${X(p).toFixed(1)}" y1="${top0 - 8}" x2="${X(p).toFixed(1)}" y2="${top0 + F.streams.length * rh}" stroke="#ECE9E1"/><text x="${X(p).toFixed(1)}" y="${top0 - 12}" text-anchor="middle" font-size="9.5" fill="#5B646A" class="mono">${money(p).replace('C$', '')}</text>`;
      F.streams.forEach((s, i) => { const y = top0 + i * rh + 10;
        h += `<text x="12" y="${y + 4}" font-size="11.5" fill="#051C2C" font-weight="600">${esc(short(s.name, 22))}</text>`;
        h += `<rect x="${X(s.p10).toFixed(1)}" y="${y - 5}" width="${Math.max(2, X(s.p90) - X(s.p10)).toFixed(1)}" height="10" rx="2" fill="#F4F2ED" stroke="#47657A"/><line x1="${X(s.p50).toFixed(1)}" y1="${y - 7}" x2="${X(s.p50).toFixed(1)}" y2="${y + 7}" stroke="#051C2C" stroke-width="2.2"/>`;
        h += s.actual > 0 ? `<circle cx="${X(s.actual).toFixed(1)}" cy="${y}" r="4.6" fill="${s.inBand ? '#E2DED3' : '#fff'}" stroke="#051C2C" stroke-width="1.8"/>` : '';
        h += `<text x="${X1 + 12}" y="${y + 4}" font-size="10.5" fill="#3E4A52">${s.err == null ? '' : 'off ' + pc(s.err)}</text>`; });
      p2 = `<div class="ph"><span class="h">Forecast hold-out</span><span style="font-size:11.5px;color:#3E4A52;margin-left:auto">${F.held} predicted from ${F.trainedOn}</span></div>
      <div style="padding:8px 14px 0;font-size:12px;color:#051C2C;line-height:1.38;font-weight:600">${F.inBand} of ${F.streams.length} streams landed inside the 10-to-90 band; the median miss on the middle value is ${pc(F.medianErr)} (last year's value as the guess: ${pc(F.medianErrNaive)}). Over the last three years held out in turn, ${F.rolling.inBand} of ${F.rolling.n} landed in the band.</div>
      <svg width="500" height="${30 + F.streams.length * rh + 4}" style="display:block;margin-top:6px">${h}</svg>
      <div style="display:flex;gap:12px;padding:0 14px;font-size:10.5px;color:#3E4A52;align-items:center;flex-wrap:wrap"><span><svg width="18" height="10"><rect y="1" width="18" height="8" rx="2" fill="#F4F2ED" stroke="#47657A"/></svg> 10th to 90th percentile of earlier years</span><span><svg width="6" height="12"><line x1="3" y1="0" x2="3" y2="12" stroke="#051C2C" stroke-width="2.2"/></svg> median</span><span><svg width="10" height="10"><circle cx="5" cy="5" r="3.8" fill="#E2DED3"/></svg> actual, inside</span><span><svg width="10" height="10"><circle cx="5" cy="5" r="3.6" fill="#fff" stroke="#051C2C" stroke-width="1.5"/></svg> outside</span><span>C$ a year, log scale</span></div>
      <div style="padding:8px 14px 0;font-size:11px;color:#3E4A52;line-height:1.38">${esc(F.model)}<br><b style="color:#051C2C">Named calls:</b> ${esc(F.brier || '')}<br><b style="color:#051C2C">Verdict stability:</b> ${esc(F.verdict)}</div>`;
    } else p2 = `<div class="ph"><span class="h">Forecast hold-out</span></div><div style="padding:12px 14px;font-size:12.5px;color:#3E4A52">Not run: no award history is loaded.</div>`;
    // pane 3: threshold sensitivity
    const TH = B.thresholds, mm = Math.max(1, ...TH.map(t => Math.max(t.moves[0].changed, t.moves[1].changed))), bw = v => v / mm * 52;
    const CXc = 163; let s3 = `<text x="${CXc + 73}" y="12" text-anchor="end" font-size="10" fill="#5B646A">lower</text><text x="${CXc + 81}" y="12" font-size="10" fill="#5B646A">higher</text>`;
    let yy = 24; let grp = '';
    TH.forEach(t => { const g2 = t.rule === 'clear' ? 'Case clearing · cases that move' : t.rule === 'fit' ? 'Forecast verdict · streams that flip, of 14' : 'Rule thresholds · lines that move';
      if (g2 !== grp) { grp = g2; s3 += `<text x="0" y="${yy + 10}" font-size="10.5" font-weight="700" fill="#3E4A52">${g2.toUpperCase()}</text>`; yy += 18; }
      const d = t.moves[0].changed, u = t.moves[1].changed;
      s3 += `<text x="0" y="${yy + 9}" font-size="11" fill="#051C2C" font-weight="600">${esc(short(t.name, 27))}</text><text x="0" y="${yy + 21}" font-size="9.5" fill="#5B646A">${esc(short(t.what, 30))}</text>`;
      s3 += `<rect x="${(CXc + 75 - bw(d)).toFixed(1)}" y="${yy + 3}" width="${bw(d).toFixed(1)}" height="11" rx="2" fill="${t.sensitive ? '#051C2C' : '#47657A'}"/><rect x="${CXc + 79}" y="${yy + 3}" width="${bw(u).toFixed(1)}" height="11" rx="2" fill="${t.sensitive ? '#051C2C' : '#47657A'}"/><line x1="${CXc + 77}" y1="${yy}" x2="${CXc + 77}" y2="${yy + 17}" stroke="#9A9A9A"/>`;
      s3 += `<text x="${(CXc + 71 - bw(d)).toFixed(1)}" y="${yy + 12}" text-anchor="end" font-size="10.5" fill="#051C2C">${d}</text><text x="${(CXc + 83 + bw(u)).toFixed(1)}" y="${yy + 12}" font-size="10.5" fill="#051C2C">${u}</text>`;
      s3 += `<text x="370" y="${yy + 12}" text-anchor="end" font-size="10.5" font-weight="700" fill="${t.sensitive ? '#051C2C' : '#051C2C'}">${t.sensitive ? 'sensitive' : 'stable'}</text>`;
      yy += 30; });
    const nSens = TH.filter(t => t.sensitive).length;
    const p3 = `<div class="ph"><span class="h">Threshold sensitivity</span><span style="font-size:11.5px;color:#3E4A52;margin-left:auto">moved 25% each way</span></div>
      <div style="padding:8px 14px 0;font-size:12px;color:#051C2C;line-height:1.38;font-weight:600">${nSens ? pl(nSens, 'threshold') + ' of ' + TH.length + ' ' + (nSens === 1 ? 'is' : 'are') + ' sensitive: ' + esc(TH.filter(t => t.sensitive).map(t => t.name).slice(0, 3).join('; ')) + '.' : 'All ' + TH.length + ' thresholds are stable.'} Sensitive means the move changes more than 20% of what the threshold decides; the signal count moves by one.</div>
      <svg width="372" height="${yy + 4}" style="display:block;margin:8px 0 0 14px">${s3}</svg>
      <div style="padding:6px 14px 0;font-size:11px;color:#3E4A52;line-height:1.38">${rs.filter(r => !THR.some(t => t.rule === r.id)).length} rules have no numeric threshold; they read categories on the line. ${esc(B.financing)}</div>`;
    window.LIVE = 1;
    const h = `${topbar('Watchtower')}
  <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:12px;padding:0 20px;border-bottom:1px solid #DAD5C8"><span data-go="watchtower" style="cursor:pointer;color:#051C2C;font-weight:600;font-size:12.5px;white-space:nowrap">Watchtower</span><span style="color:#9A9A9A">›</span><b class="h" style="font-size:15px;min-width:0;line-height:1.25">${esc(head)}</b></div>
  <div class="pane" style="left:0;top:110px;width:540px;bottom:26px;border-top:0;overflow:hidden">${p1}<div style="position:absolute;left:14px;right:14px;bottom:8px;font-size:10.5px;color:#5B646A;line-height:1.35">Pass: at least ${MIN_IND} independent lines, ${pc(RECALL)} of them caught, no sensitive threshold. Hits outside the evidence are not held against a rule, as the evidence lists are not complete. Source of record against the registry: ${B.consistency.agree} of ${B.consistency.lines} agree, the same record, so not evidence.</div></div>
  <div class="pane vr" style="left:540px;top:110px;width:500px;bottom:26px;border-top:0;overflow:hidden">${p2}</div>
  <div class="pane vr" style="left:1040px;top:110px;width:400px;bottom:26px;border-top:0;overflow:hidden">${p3}</div>
  ${foot(12, 'Backtest of the rules', 'RFI 2.2(c) sensing rules, 2.2(d) predictive analytics, Annex A Q16 trainable rules')}`;
    window.LIVE = 0; return h;
  }
  window.backtestView = backtestView;
  window.HOOKS = window.HOOKS || [];
  HOOKS.push((ev, q) => { let n;
    if ((n = q('[data-bt-open]'))) { window.RR = window.RR || { id: null, done: {} }; RR.id = n.dataset.btOpen; go('rule'); return true; }
    if ((n = q('[data-bt-rule]'))) { BTV.sel = n.dataset.btRule; render(); return true; }
    return false; });
  if (typeof ROUTES !== 'undefined' && !ROUTES.some(r => r[0] === 'backtest')) ROUTES.push(['backtest', 'Backtest of the rules', backtestView]);
})();
