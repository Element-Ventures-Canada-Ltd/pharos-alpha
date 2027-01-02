/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// PHAROS Public Beta 1.0 rules and agent engine. Runs over every costed leaf line of every bill in PD.
(function () {
  const has = (l, n) => l.cd.some(c => c[0] === n), top = l => l.m / PD.bills[l.bill].top;
  const RULES = [
    { id: 'fin', seat: 'Capital and commercial', name: 'Rests on capital or insurance not yet placed', fam: 'Financial', test: l => has(l, 'Capital to first orbit') || (l.b && l.b.profile === 'insurance') },
    { id: 'infra', seat: 'Science and engineering', name: 'Depends on a shared test stand or facility', fam: 'Infrastructure', test: l => has(l, 'Large engine test') || l.cd.some(c => c[2] === 'facility') },
    { id: 'hum', seat: 'Humans and Productivity', name: 'Mostly labour: the work needs crews with a pathway', fam: 'Human capital', test: l => has(l, 'Test, build and flight workforce') || (l.b && l.b.labour >= 0.5 && top(l) >= 0.02 && /integrat|assembl|operation|campaign|crew|engineering|management|software|range|ground/i.test(l.n) && !/^launch/i.test(l.n)) },
    { id: 'tech', seat: 'Legal and regulatory', name: 'Software or electronics controlled outside Canada and its allies', fam: 'Technology and cyber', test: l => l.b && (l.b.profile === 'software' || l.b.profile === 'electronic') && ((l.loc || l.k) === 'us' || (l.loc || l.k) === 'of') },
    { id: 'foreign', name: 'Source controlled outside Canada and its allies', fam: 'Foreign ownership, control and influence', seat: 'Operations and supply chain', test: l => (l.loc || l.k) === 'us' || (l.loc || l.k) === 'of' },
    { id: 'nosrc', name: 'No source on record', fam: 'Manufacturing and supply', test: l => (l.loc || l.k) === 'un' },
    { id: 'nocand', name: 'Named candidates, none Canadian or allied', fam: 'Manufacturing and supply', test: l => l.cd.length > 0 && !l.cd.some(c => (c.loc || c[1]) === 'ca' || (c.loc || c[1]) === 'al') },
    { id: 'one', name: 'One named source only', fam: 'Manufacturing and supply', test: l => l.cd.filter(c => c[2] === 'company').length === 1 },
    { id: 'qual', seat: 'Science and engineering', name: 'Test and inspection is over a fifth of the cost', fam: 'Quality', test: l => l.b && l.b.test_qa >= 0.2 },
    { id: 'econ', seat: 'Trade and cooperation', name: 'A large line bought outside Canada', fam: 'Economic', test: l => top(l) >= 0.05 && (l.loc || l.k) !== 'ca' && (l.loc || l.k) !== 'un' },
    { id: 'permit', name: 'A US-origin line needs an export permit', fam: 'Compliance', test: l => (l.loc || l.k) === 'us' }
  ];
  const AG = { foreign: 'Ownership Investigator', nosrc: 'Source Investigator', nocand: 'Source Investigator', one: 'Source Investigator', permit: 'Permit Investigator', fin: 'Capital Investigator', infra: 'Capacity Investigator', hum: 'People Investigator', tech: 'Cyber Investigator', qual: 'Quality Investigator', econ: 'Trade Investigator' };
  const lines = [], byId = {};
  Object.values(PD.bills).forEach(b => { const kids = {}; b.lines.forEach(l => { l.bill = b.id; byId[l.id] = l; (kids[l.p] = kids[l.p] || []).push(l); }); b.kids = kids; b.lines.forEach(l => { l.ch = kids[l.id] || []; if (l.l) lines.push(l); }); });
  const SP = { fin: ['Partner', 'on capital: place the anchor offtake before the gate'], infra: ['Build', 'test capacity in Canada, or book the one stand now'], hum: ['Build', 'the crew: open a training intake for this work'] };
  const call = (l, rs) => { if (rs && SP[rs[0].id]) return SP[rs[0].id]; const ca = l.cd.find(c => (c.loc || c[1]) === 'ca' && c[2] === 'company'), al = l.cd.find(c => (c.loc || c[1]) === 'al'), any = l.cd.find(c => c[2] === 'company');
    if (ca) return ['Partner', 'with ' + ca[0]]; if (al) return ['Buy', 'from ' + al[0] + ', an allied source']; if (any) return ['Buy', 'a second quote beside ' + any[0]];
    if (l.kind !== 'good' || (l.loc || l.k) === 'un') return ['Build', 'capacity in Canada; no source is on record']; return ['Buy', 'from an allied source still to be named']; };
  const seat = (l, rs) => rs[0].seat && rs[0].seat !== 'Operations and supply chain' ? rs[0].seat : l.kind && l.kind !== 'good' && /test|qualif|hot-fire|acceptance|analys|design|engineering|certif/i.test(l.n) ? 'Science and engineering' : (rs[0].id === 'permit' ? 'Legal and regulatory' : 'Operations and supply chain');
  const runs = []; let flagsTotal = 0; const famHits = {};
  lines.forEach(l => { const rs = RULES.filter(r => r.test(l)); if (!rs.length) return; flagsTotal += rs.length; rs.forEach(r => famHits[r.fam] = (famHits[r.fam] || 0) + 1);
    const b = PD.bills[l.bill], share = l.m / b.top, hasHome = l.cd.some(c => ((c.loc || c[1]) === 'ca' || (c.loc || c[1]) === 'al') && c[2] === 'company');
    const annual = share * PD.demand[l.bill]; const cleared = (annual < 1 && (hasHome || (l.loc || l.k) === 'ca' || (l.loc || l.k) === 'al')) || ((l.loc || l.k) === 'ca' && annual < 3); const c = call(l, rs);
    runs.push({ l, rs, bill: b, share, annual, cleared, call: c, seat: seat(l, rs), why: cleared ? 'Canadian or allied source on record; a small line' : rs[0].name }); });
  runs.sort((a, b) => (a.cleared - b.cleared) || (((a.l.loc || a.l.k) === 'ca') - ((b.l.loc || b.l.k) === 'ca')) || (b.annual - a.annual));
  runs.forEach((r, i) => r.n = i + 1);
  const person = runs.filter(r => !r.cleared);
  const fmt = m => 'C$' + (m >= 1000 ? Math.round(m).toLocaleString('en-CA') : m >= 10 ? m.toFixed(1) : m.toFixed(2)) + 'M';
  window.ENG = { rules: RULES, lines, byId, runs, screened: lines.length, flagged: runs.length, flagsTotal, cleared: runs.length - person.length, person: person.length, cases: person, famHits, fmt,
    top3: person.slice(0, 3).map(r => [r.l.n, r.why + ' · ' + r.bill.name, r.call[0], r.call[1], r.seat, 'C$' + r.annual.toFixed(1) + 'M a year', r.l.k]) };
  // The same rules, call and seat, run on any list of lines (a person's own file). 'total' is the cost of the whole list; 'can' says which rules have the columns they need.
  window.ENG.check = (own, total, can) => { PD.bills['own-file'] = { id: 'own-file', name: 'Your file', top: total || 1, lines: [] }; try { return own.map(l => { l.bill = 'own-file'; const rs = RULES.filter(r => can(r.id, l) && r.test(l)); if (!rs.length) return { l, rs, cleared: false, clean: true }; const home = l.cd.some(c => ((c.loc || c[1]) === 'ca' || (c.loc || c[1]) === 'al') && c[2] === 'company') || (l.loc || l.k) === 'ca' || (l.loc || l.k) === 'al', cleared = l.m != null && ((l.m < 1 && home) || ((l.loc || l.k) === 'ca' && l.m < 3)); return { l, rs, cleared, clean: false, call: call(l, rs), seat: seat(l, rs), agent: AG[rs[0].id] }; }); } finally { delete PD.bills['own-file']; } };
  const hits = {}, topc = {}; RULES.forEach(r => { hits[r.name] = runs.filter(x => x.rs.includes(r)).map(x => x.cleared); const t = person.find(x => x.rs[0] === r); if (t) topc[r.name] = t.l.n.replace(/ \(.*\)/, ''); }); window.ENG.hits = hits; window.ENG.topc = topc;
  // rows for the Cases screen (same shape as the design's RUNS)
  window.ENG.rows = runs.slice(0, 5).concat(runs.filter(r => r.cleared).slice(0, 4)).slice(0, 9).map((r, i) => [AG[r.rs[0].id] + ' ' + String(r.n).padStart(2, '0'), r.rs[0].name, r.l.n, r.bill.name + ' · ' + fmt(r.l.m), r.l.cd.slice(0, 3).map(c => c[1]).concat([r.l.k]), r.cleared ? -1 : Math.min(3, r.l.cd.length), r.cleared ? r.why : r.call[0] + ' ' + r.call[1], '', i === 0 ? 'watch' : (r.cleared ? 'clr' : 'per'), r.l.id]);
})();
