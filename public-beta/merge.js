/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// One organization, one record. Bodies that reached the registry from several stores are joined here, before anything else reads it,
// and carry the short names people type. Links move with them; nothing is dropped.
(function () {
  // An association does not recover a launcher's development cost: the source named there was a mistake (22 Dec 2026).
  if (window.PD) PD.bills.tundra.lines.forEach(l => { if (l.id === 'nt-4.5') l.cd = l.cd.filter(c => c[0] !== 'Launch Canada'); });
  { const o = REG.o.find(x => /STDP C\$350K/.test(x.d || '')); if (o) o.d = o.d.replace('STDP C$350K', 'C$325,623 to 31 Dec 2027'); }
  { const a = REG.o.findIndex(x => x.id === 'e:0726'); REG.l = REG.l.filter(l => !(l[0] === a && /^Development cost recovery/.test(REG.o[l[1]].n))); }
  const M = [
    { id: 'reg:sh-3', n: 'Defence Research and Development Canada (DRDC) / IDEaS', in: ['e:0747'], al: ['DRDC', 'IDEaS', 'Defence R&D Canada', 'Innovation for Defence Excellence and Security'] },
    { id: 'reg:sh-1', n: 'Department of National Defence (DND)', in: ['e:0921', 'e:0748'], al: ['DND', 'National Defence', 'Minister of National Defence', 'ADM(Mat)'] },
    { id: 'reg:sh-2', n: '3 Canadian Space Division (3 CSD)', in: ['e:0718', 'prog:ctx-3csd'], al: ['3 CSD', '3CSD', 'Canadian Space Division', 'Three Canadian Space Division'] },
    { id: 'e:0746', n: 'Canadian Space Agency (CSA)', in: [], al: ['CSA', 'Space Technology Development Program'] },
    { id: 'reg:sh-9', n: 'Innovation, Science and Economic Development Canada (ISED)', in: [], al: ['ISED', 'Industry Canada'] },
    { id: 'reg:sh-65', n: 'National Research Council Canada (NRC)', in: ['e:0912'], al: ['NRC', 'IRAP', 'DI Assist', 'Drone Innovation Hub'] },
    { id: 'reg:sh-13', n: 'Business Development Bank of Canada (BDC)', in: ['e:0094'], al: ['BDC', 'StrongNorth fund', 'Defence Platform'] },
    { id: 'reg:sh-66', n: 'Export Development Canada (EDC)', in: [], al: ['EDC'] },
    { id: 'reg:sh-11', n: 'Global Affairs Canada (GAC)', in: [], al: ['GAC'] },
    { id: 'e:0754', n: 'Public Services and Procurement Canada (PSPC)', in: [], al: ['PSPC'] },
    { id: 'e:0719', n: 'Defence Investment Agency (DIA)', in: [], al: ['DIA'] },
    { id: 'rt:infrastructure-bank', n: 'Canada Infrastructure Bank (CIB)', in: [], al: ['CIB'] }];
  const at = id => REG.o.findIndex(o => o.id === id), to = {};
  REG.alias = {};
  M.forEach(m => { const k = at(m.id); if (k < 0) return; const o = REG.o[k]; o.was = o.n; o.n = m.n; o.t = 'government body'; o.al = m.al.concat(o.was);
    m.in.forEach(id => { const j = at(id); if (j < 0) return; const x = REG.o[j]; to[j] = k; REG.alias[id] = m.id; o.al.push(x.n); o.s = [...new Set((o.s || []).concat(x.s || []))]; o.ns = (o.ns || 1) + (x.ns || 1); o.tg = [...new Set((o.tg || []).concat(x.tg || []))]; if (!o.g) o.g = x.g; if (x.m) o.m = Object.assign({}, x.m, o.m); }); });
  // Launch the North is run through IDEaS, as the DRDC record itself states
  ['prog:b26-25', 'reg:prog-launch-the-north'].forEach(id => { const a = at('reg:sh-3'), b = at(id); if (a >= 0 && b >= 0) REG.l.push([a, b, 'funds', 'R']); });
  const keep = REG.o.map((_, i) => !(i in to)), nw = []; let n = 0; keep.forEach((k, i) => { nw[i] = k ? n++ : -1; });
  const f = i => nw[i in to ? to[i] : i], seen = new Set();
  REG.l = REG.l.map(l => [f(l[0]), f(l[1])].concat(l.slice(2))).filter(l => { const k = l.slice(0, 3).join('|'); if (l[0] === l[1] || seen.has(k)) return false; seen.add(k); return true; });
  REG.o = REG.o.filter((_, i) => keep[i]);
})();
