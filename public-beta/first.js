/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// The one thing to get done by Monday, for one seat or across all seats.
// Rule: of everything the 2030 launch waits on, take the piece that has to be started soonest; where two share a month, the one that carries more money a year.
window.FIRST = (function () {
  const HC = 'Human capital and IP', CA = 'Capital and commercial', GV = 'Governance and project management', OP = 'Operations and supply chain';
  const ORDER = [OP, 'Science and engineering', HC, CA, 'Legal and regulatory', 'Trade and cooperation', GV], now = () => LEAD.today, mth = t => LEAD.fmtT(t);
  const low = s => s[0].toLowerCase() + s.slice(1);
  const RULE = 'Of everything the 2030 launch waits on, Pharos takes the piece that has to be started soonest. If two fall in the same month, the one that carries more money a year goes first.';
  const gone = () => new Set([].concat(OPS.ledger.map(x => x.id), (window.CWB && CWB.rows || []).map(x => x.id), Object.keys(window.CASE && CASE.sent || {})));
  // every dated thing this seat could start, soonest first. Training seats are left out unless asked for: Home does not show them.
  function list(s, train) {
    const D = gone(), L = ENG.cases.filter(r => !r.cleared && !D.has(r.l.id) && /^(mlv|escpp)/.test(r.l.id) && (r.seat === s || issuesFor(s).some(i => i.cases.includes(r)))).map(r => { const o = (LEAD.by[r.l.id] || {}).order_by, x = MON.of(r, s); return o == null ? null : { s, id: r.l.id, start: o - 8, due: o, v: r.annual, t: x.t.replace(/^Ask .+? for a quote on /, 'Get a quote for '), why: x.wait, go: 'case', b: 'Open the step' }; }).filter(Boolean);
    if (train && s === HC && window.trainFam) trainFam().L.forEach(f => { const st = Math.round(f.start * 12), hired = (TRN.hired || []).some(h => h[0] === 'fam:' + f.id); if (!hired) L.push({ s, id: 'fam:' + f.id, start: st, due: st, v: f.cost, t: `Fund ${f.n} training seats for the ${low(f.t).replace(/ and /, ' and ')}`, why: `These crews need ${f.mu ? Math.round(f.ms) : 34} months to train, even with simulation. Start later than ${mth(st)} and they are not ready for the 2030 launch. The seat count is a Pharos training model estimate.`, go: 'training', b: 'Open the training plan' }); });
    if (s === CA && window.CAP) L.push({ s, id: 'cap', start: 2027 * 12 + 5, due: 2027 * 12 + 11, v: 505, t: 'Put the first C$505M in front of a funder', why: 'It pays for the design work before anything is built. Without a yes by the end of 2027, the engine is not ordered in time for 2030.', go: 'watchtower', b: 'See the money, step by step' });
    return L.sort((a, b) => Math.max(a.start, now()) - Math.max(b.start, now()) || a.due - b.due || b.v - a.v);
  }
  function of(seat, train) {
    if (seat && seat !== GV) return list(seat, train)[0] || null;
    const all = ORDER.map(s => s === GV ? null : list(s)[0]).filter(Boolean).sort((a, b) => a.due - b.due || b.v - a.v), x = all[0]; if (!x) return null;
    return seat === GV ? Object.assign({}, x, { t: 'Name one owner: ' + low(x.t), own: x.s, s: GV, of: x.s }) : Object.assign({ own: x.s }, x);
  }
  // Launch odds from the capital model of 21 Dec 2026 (200,000 runs).
  const ODDS = [['first try in 2030', 22], ['medium orbit by end 2031', 41], ['medium orbit by end 2032', 81]];
  return { of, list, RULE, mth, ODDS };
})();
