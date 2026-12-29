/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Threads: the open cases that matter for the section you are in, what is open in the middle, and the seat you are acting for.
// Measure, evaluate, learn: what is at stake now, what was decided and how it compared, and what that teaches. No supplier result is on file yet, and the panel says so.
window.THR = (function () {
  const OP = 'Operations and supply chain', LG = 'Legal and regulatory', SC = 'Science and engineering', HC = 'Humans and Productivity', CA = 'Capital and commercial', TR8 = 'Trade and cooperation', GV = 'Governance and project management';
  const has = (c, ...r) => c.rs.some(x => r.includes(x.id)), un = c => c.l.k === 'un', away = c => c.l.k === 'us' || c.l.k === 'of', clean = t => String(t).replace(/ \(.*\)/, ''), low = s => clean(s).toLowerCase();
  const lead = c => (window.LEAD && LEAD.by[c.l.id]) || null, due = c => { const l = lead(c); return !l || l.order_by == null ? '' : (l.order_by < LEAD.today ? 'was due ' : 'order by ') + LEAD.fmtT(l.order_by); };
  // what each seat answers for on a case, whoever holds the case itself
  const MINE = { [OP]: c => c.seat === OP, [LG]: c => c.seat === LG || has(c, 'permit') || un(c), [SC]: c => c.seat === SC || has(c, 'infra', 'qual', 'tech'), [HC]: c => c.seat === HC || has(c, 'hum'), [CA]: c => c.seat === CA || has(c, 'fin', 'econ'), [TR8]: c => away(c) || has(c, 'permit', 'econ', 'foreign'), [GV]: () => true };
  // the next step, in that seat's own work
  const call = c => c.call[0] + ' ' + c.call[1];
  const STEP = {
    [LG]: c => has(c, 'permit') ? 'Confirm the export permit path' : un(c) ? 'Find out who controls the source' : 'Check ownership and control',
    [SC]: c => has(c, 'infra') ? 'Book or build the test time' : has(c, 'tech') ? 'Test an allied alternative' : has(c, 'qual') ? 'Agree the test and inspection plan' : call(c),
    [HC]: c => has(c, 'hum') ? 'Name the crew and open a training intake' : 'Check who can do this work',
    [CA]: c => has(c, 'fin') ? 'Place the capital or the insurance' : 'Price the move to a Canadian source',
    [TR8]: c => has(c, 'permit') ? 'Compare a source that needs no permit' : 'Find an allied or Canadian source',
    [GV]: c => 'Name an owner and a date' };
  const seatNow = () => { const s = window.SEAT; if (s && !/^Macro view/.test(s)) return s; return (typeof SEATED !== 'undefined' && SEATED[cur()[0]]) || null; };
  const iss = id => issuesAll().find(i => i.id === id), money = (a, b) => b.annual - a.annual, soon = (a, b) => ((lead(a) || {}).order_by || 1e9) - ((lead(b) || {}).order_by || 1e9) || money(a, b);
  // one case for each bottleneck, largest first
  const spread = L => { const seen = new Set(), top = [], rest = []; L.slice().sort(money).forEach(c => { const i = issuesAll().find(i => i.cases.includes(c)), k = i ? i.id : 'none'; (seen.has(k) ? rest : (seen.add(k), top)).push(c); }); return top.concat(rest); };

  // the section and what is open in it: heading, which cases, in what order
  function lens() {
    const r = cur()[0], byI = i => ({ t: i.title, f: c => i.cases.includes(c), pick: 1 }), rec = id => { const o = REG.o.find(x => x.id === id); if (!o) return null; const i = iss(o.id); if (i) return byI(i); const k = low(o.n); return { t: 'Lines that name it', f: c => c.l.cd.some(d => low(d[0]) === k) || low(c.l.n) === k, pick: 1 }; };
    if (r === 'home' || r === 'record' || r === 'path' || r === 'macro' || r === 'horizon') return { t: 'Where to start', order: spread };
    if (r === 'watchtower') { const i = iss(WTB.sel); return WTB.mode === 'lines' && i ? byI(i) : WTB.mode === 'time' ? { t: 'Must be ordered first', order: L => L.slice().sort(soon), date: 1 } : WTB.mode === 'gap' ? { t: 'Waiting on money', f: c => has(c, 'fin', 'infra', 'econ') } : { t: 'Holding up the most spending' }; }
    if (r === 'issues') { const i = iss(ISS.sel); return i ? byI(i) : { t: 'One from each bottleneck', order: spread }; }
    if (r === 'constellation' && CON.mode === 'value' && !CON.sel) return REGV.scope();
    if (r === 'constellation') return (CON.sel && rec(CON.sel)) || { t: 'Missing a link: no supplier on record', f: c => !c.l.cd.some(d => d[2] === 'company') };
    if (r === 'object' && window.RISK && OBJ.id) { const i = REG.o.findIndex(o => o.id === OBJ.id); if (i >= 0) { const L = RISK.of(i).L; return { t: 'Open cases for ' + clean(REG.o[i].n), f: c => L.includes(c), pick: 1 }; } }
    if (r === 'object') return rec(OBJ.id) || { t: 'Where to start', order: spread };
    if (r === 'run' || r === 'case') { const i = issuesAll().find(x => x.cases.some(c => c.l.id === CASE.id)); return i ? { t: 'Same bottleneck: ' + i.title, f: c => i.cases.includes(c) && c.l.id !== CASE.id, pick: 1 } : { t: 'Next to decide' }; }
    if (r === 'rule' && RR.id) return { t: 'Raised by this rule', f: c => has(c, RR.id), pick: 1 };
    if (r === 'rules' || r === 'backtest') return { t: 'Several rules agree', order: L => L.slice().sort((a, b) => b.rs.length - a.rs.length || money(a, b)) };
    if (r === 'ops') return { t: PD.bills[OPS.bill].name + ' bill', f: c => c.bill.id === OPS.bill, pick: 1 };
    if (r === 'instance' && PD.bills[OBJ.inst]) return { t: PD.bills[OBJ.inst].name, f: c => c.bill.id === OBJ.inst, pick: 1 };
    if (r === 'galaxy' || r === 'lineage') return { t: 'Missing a link: no supplier on record', f: c => !c.l.cd.some(d => d[2] === 'company') };
    if (r === 'impact' && window.TOC && TOC.view && TOC.at !== 'world') { const V = TOC.view(); return { t: V.d.t, f: c => V.d.C.includes(c), pick: 1 }; }
    if (r === 'impact') return { t: 'What the launch waits on' };
    if (r === 'alpha' || r === 'cfo') return { t: 'Biggest effect if decided' };
    if (r === 'cases' && window.DECS && TODO.d) { const d = DECS.by(TODO.d); return { t: d.t, f: c => d.C.includes(c), pick: 1 }; }
    if (r === 'cases' || r === 'late' || r === 'quarters') return { t: 'Must be ordered first', order: L => L.slice().sort(soon), date: 1 };
    if (r === 'sources') return { t: 'Who controls the source is not known', f: c => un(c) || has(c, 'nosrc') };
    if (r === 'training' || (r === 'products' && PRD.mode === 'one' && /training/.test(PRD.sel || ''))) return { t: 'Waiting on trained crews', f: c => has(c, 'hum') };
    if (r === 'cyber') return { t: 'Software and electronics from abroad', f: c => has(c, 'tech') };
    if (r === 'products') { const p = PRD.mode === 'one' && PALL().find(x => x.id === PRD.sel); return p && p.f ? { t: 'Work for: ' + p.n, f: p.f } : { t: 'Work the products take on' }; }
    if (r === 'trade') { const h = window.TRADE && TR.sel && new Set(TRADE.lines.filter(l => l[2] === TR.sel || l[3] === TR.sel).map(l => l[0])); return h && h.size && ENG.cases.some(c => h.has(c.l.id)) ? { t: 'Lines in the class you picked', f: c => h.has(c.l.id), pick: 1 } : { t: 'Bought outside Canada and its allies', f: away }; }
    if (r === 'legal') return { t: 'Needs a permit or an owner check', f: c => has(c, 'permit') || un(c) };
    if (r === 'science') return { t: 'Waiting on a test', f: c => has(c, 'infra', 'qual', 'tech') };
    if (r === 'capital') return { t: 'Waiting on money', f: c => has(c, 'fin', 'econ', 'infra') };
    if (r === 'stake' || r === 'forecast') return { t: 'Needs an owner and a date', order: spread };
    return { t: 'Largest open cases' };
  }
  const done = c => (window.CASE && CASE.sent[c.l.id]) || CWB.rows.some(x => x.id === c.l.id) || OPS.ledger.some(x => x.id === c.l.id);
  // the full reading for the current screen
  function read() {
    const L = lens(), S = seatNow(), pool = ENG.cases.filter(c => !L.f || L.f(c)), mine = S && MINE[S] ? pool.filter(MINE[S]) : pool, use = mine.length ? mine : pool, open = use.filter(c => !done(c));
    const other = S && !mine.length && pool.length ? 'None of these is yours yet. Shown for reference.' : '', act = S && mine.length ? S : null, dec = use.filter(done), rows = dec.map(c => CWB.rows.find(x => x.id === c.l.id)).filter(Boolean), same = rows.filter(x => { const c = ENG.cases.find(y => y.l.id === x.id); return c && x.call.startsWith(c.call[0]); }).length;
    // governance also carries the gates and the shift in awards, which no single part stands for
    const gates = S === GV && !L.pick ? issuesAll().filter(i => i.seat === GV) : [];
    return { t: L.t, seat: S, other, gates, here: L.order ? L.order(open) : SGN.rank(open), date: L.date, value: open.reduce((a, c) => a + c.annual, 0), decided: dec.length, rows: rows.length, same,
      next: c => (window.MON ? MON.of(c, act).t : act && STEP[act] ? STEP[act](c) : call(c)), due };
  }
  return { read, lens, MINE, STEP, seatNow };
})();
