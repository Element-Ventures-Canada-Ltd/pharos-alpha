/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// The decision colour of one costed line, and the reason in words. This is the only place the rule is written; every screen reads it from here.
//   control  Canada or an ally: go. The United States: pay attention. Any other country: stop.
//   supply   go needs suppliers under two governments. Every supplier under the United States, or nobody who can do it: stop. A Canadian supplier that has not flown, or is not under contract: pay attention. Signed and not yet delivering: a green ring.
//   timing   no supplier has given a delivery date yet, so timing stays not known. It turns red only when our plan says the order is already late.
// The colour is the worst of the three. Not known is never red. Money sets size and order, never the colour.
(function () {
  const co = r => (r.l.cd || []).filter(c => c[2] === 'company'), bn = (r, n) => (r.l.cd || []).some(c => c[2] === 'bottleneck' && (!n || c[0] === n));
  // read by hand from the records, each with its reason
  const EX = { 'mlv-1.3.1': ['none', 'none', 'Our records disagree on who controls it'], 'mlv-1.1.1.1.13': ['go', 'wait', 'The makers on record are all abroad'], 'mlv-1.1.1.1.14': ['go', 'wait', 'The makers on record are all abroad'], 'mlv-1.1.1.1.16': ['go', 'wait', 'The makers on record are all abroad'], 'escpp-1.7': ['go', 'wait', 'The option is not taken up'] };
  const CTL = { ca: 'go', al: 'go', us: 'wait', of: 'stop' };
  let GV; const gov = c => { if (!GV) { GV = {}; REG.o.forEach(o => { if (o.t === 'company') { const k = ORGX.key(o.n); GV[k] = GV[k] || o.c; } }); } return c[1] === 'un' ? null : c[1] === 'ca' ? 'CA' : c[1] === 'us' ? 'US' : GV[ORGX.key(c[0])] || c[0]; };
  const D = window.DECIDE = { co, gov, govs: r => new Set(co(r).map(gov).filter(Boolean)) };
  // [control, supply, reason]
  D.read = r => { const i = r.l.id, k = r.l.k, c = CTL[k] || 'none', F = co(r), G = D.govs(r);
    if (EX[i]) return EX[i];
    if (bn(r, 'Large engine test')) return [c, 'stop', 'Nobody can do it today'];
    if (c === 'none') return ['none', F.length ? 'wait' : 'none', 'Who controls it is not known'];
    if (bn(r)) return [c, 'wait', 'It waits on money or crew'];
    if (!F.length) return ['none', 'none', 'No supplier on record'];
    if (k !== 'ca' && k !== 'al' && G.size === 1 && G.has('CA')) return ['none', 'none', 'Our records disagree on who controls it'];
    if (k === 'of') return ['stop', G.size > 1 ? 'go' : 'wait', 'Another country controls today’s source'];
    if (k === 'us') return G.size > 1 ? ['wait', 'go', 'US control, with a supplier under another government'] : ['wait', 'stop', 'Every supplier on record is under US control'];
    if (k === 'al') return G.size > 1 ? ['go', 'go', 'Suppliers under two governments or more'] : ['go', 'wait', 'Every supplier is under one allied government'];
    if (/^escpp-(1|3\.2)/.test(i)) return ['go', 'ring', 'Canadian and signed, not yet delivering'];
    if (/^escpp-2/.test(i)) return ['go', 'wait', 'Canadian, not under contract'];
    return ['go', 'wait', 'Canadian, not yet flown or qualified']; };
  D.late = r => { const x = window.LEAD && LEAD.by[r.l.id]; return !!x && x.order_by != null && x.order_by < LEAD.today; };
  // the colour before anyone decides: not known wins over amber, because half a reading is not a reading
  D.of = r => { const [c, s] = D.read(r); return D.late(r) || c === 'stop' || s === 'stop' ? 'stop' : c === 'none' || s === 'none' ? 'none' : c === 'wait' || s === 'wait' ? 'wait' : s; };
  D.why = r => D.late(r) ? 'The order is late' : D.read(r)[2];
  // yearly spend by colour, every costed supply line once
  D.spend = () => { const v = { stop: 0, wait: 0, ring: 0, go: 0, none: 0 }, R = {}; ENG.runs.forEach(r => { R[r.l.id] = r; }); ENG.lines.forEach(l => { v[SGN.of(R[l.id] || { l, rs: [] })] += (l.m || 0) / PD.bills[l.bill].top * PD.demand[l.bill]; }); return v; };
  let M = {}, K = ''; SGN.of = r => { if (SGN.decided(r)) return 'go'; const k = ENG.runs.length + ':' + LEAD.today; if (k !== K) { K = k; M = {}; } return M[r.l.id] || (M[r.l.id] = D.of(r)); }; (window.FRESH || []).push(() => { M = {}; });
})();
