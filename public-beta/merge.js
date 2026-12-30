/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// One organization, one record. Bodies that reached the registry from several stores are joined here, before anything else reads it,
// and carry the short names people type. Links move with them; nothing is dropped.
(function () {
  // An association does not recover a launcher's development cost: the source named there was a mistake (22 Dec 2026).
  if (window.PD) PD.bills.tundra.lines.forEach(l => { if (l.id === 'nt-4.5') l.cd = l.cd.filter(c => c[0] !== 'Launch Canada'); });
  { const o = REG.o.find(x => /STDP C\$350K/.test(x.d || '')); if (o) o.d = o.d.replace('STDP C$350K', 'C$325,623 to 31 Dec 2027'); }
  { const o = REG.o.find(x => x.id === 'reg:fac'); if (o && /space R&$/.test(o.d || '')) o.d = o.d.replace(/a space R&$/, 'a space R&D and manufacturing hall, and a workforce training and simulation facility.'); } // the record on file is cut short; its parts are named in their own records
  { const a = REG.o.findIndex(x => x.id === 'e:0726'); REG.l = REG.l.filter(l => !(l[0] === a && /^Development cost recovery/.test(REG.o[l[1]].n))); }
  // Launch Canada bears first on workforce training, second on the turbopump (TLS, 30 Dec 2026). Its training programme is a public record (600+ students at the 2026 challenge; C$1.2M IDEaS "Launch the North", SpaceQ, Aug 2026), so that link is a supply of people, graded Reported, not Speculative; the turbopump links keep their own grades.
  { const a = REG.o.findIndex(x => x.id === 'e:0726'); REG.l.forEach(l => { if (l[0] === a && l[3] === 'S' && /^Workforce training and simulation/.test(REG.o[l[1]].n)) { l[2] = 'supplies'; l[3] = 'R'; } }); }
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
    { id: 'rt:infrastructure-bank', n: 'Canada Infrastructure Bank (CIB)', in: [], al: ['CIB'] },
    { id: 'e:0008', n: 'NorthStar Earth & Space Inc.', t: 'company', in: ['e:r-northstar-earth-and-space-inc'], al: ['NorthStar', 'NSTR'] },
    { id: 'e:0236', n: 'The Boeing Company', t: 'company', in: ['e:1043'], al: ['Boeing'] },
    { id: 'e:0749', n: 'Natural Resources Canada (NRCan)', in: ['co:nrcan'], al: ['NRCan'] },
    { id: 'reg:sh-20', n: 'Government of Quebec', in: ['e:0904'], al: [] },
    { id: 'reg:sh-75', n: 'Government of Saskatchewan', in: ['e:0905'], al: [] },
    { id: 'reg:sh-18', n: 'Government of Nova Scotia', in: ['co:ns'], al: [] },
    { id: 'reg:sh-73', n: 'Government of Alberta', in: ['co:goa'], al: [] },
    { id: 'reg:sh-47', n: 'NATO STARLIFT', in: ['prog:ctx-starlift'], al: ['STARLIFT'] },
    { id: 'reg:reg-c28', n: 'Bill C-28, Canadian Space Launch Act', t: 'policy', in: ['prog:ctx-c28', 'reg:ind-bill_c28_status'], al: ['C-28', 'Canadian Space Launch Act'] },
    { id: 'reg:prog-escp-p', n: 'ESCP-P, Enhanced Satellite Communications Project (Polar)', t: 'programme', in: ['reg:escp-p'], al: ['ESCP-P'] },
    { id: 'prog:ctx-csfund', n: 'Canada Strong Fund (proposed)', t: 'programme', in: ['reg:sh-69'], al: ['Canada Strong Fund'] },
    { id: 'co:tahltan', n: 'Tahltan Nation (Tahltan Central Government)', in: ['rt:tahltan-nation'], al: ['Tahltan Nation'] },
    { id: 'co:nisgaa', n: "Nisga'a Nation (Nisga'a Lisims Government)", in: ['rt:nisga-a-nation'], al: ["Nisga'a Nation"] },
    { id: 'e:r-teaching-science-and-technology-inc', n: 'Teaching Science & Technology Inc', t: 'company', in: ['e:r-teaching-science-technology-inc'], al: [] },
    { id: 'e:1313', n: 'Industries Océan Inc.', t: 'company', in: ['e:1312'], al: [] },
    { id: 'e:1798', n: 'The Goodyear Tire & Rubber Company', t: 'company', in: ['e:1799', 'e:1797'], al: ['Goodyear'] },
    { id: 'e:1677', n: 'S.C.A Shipping Consultants', t: 'company', in: ['e:1699'], al: [] }].concat(window.SCHM || []);
  // A country's trade record is the country, not a company. The one filed as "FIN" also carried the budget lines of Canada's finance department (also FIN): those move to a record of their own.
  const at0 = id => REG.o.findIndex(o => o.id === id), CN = { BGR: 'Bulgaria', BHR: 'Bahrain', CHL: 'Chile', COL: 'Colombia', EGY: 'Egypt', FIN: 'Finland', GRC: 'Greece', HKG: 'Hong Kong', HUN: 'Hungary', IRN: 'Iran', ISL: 'Iceland', ISR: 'Israel', KAZ: 'Kazakhstan', KWT: 'Kuwait', LVA: 'Latvia', NCL: 'New Caledonia', NGA: 'Nigeria', PHL: 'Philippines', PNG: 'Papua New Guinea', PRT: 'Portugal', ROU: 'Romania', SVK: 'Slovakia', SVN: 'Slovenia', TKM: 'Turkmenistan', UKR: 'Ukraine', UZB: 'Uzbekistan', ZAF: 'South Africa', ZWE: 'Zimbabwe' };
  { const f = at0('e:0855'), n = REG.o.length; let c = 0; REG.l.forEach(l => { if (l[0] === f && /^prog:/.test(REG.o[l[1]].id)) { l[0] = n; c++; } });
    if (c) REG.o.push({ id: 'gov:fin', t: 'government body', n: 'Department of Finance Canada', d: 'Federal department. Lead or co-lead on Budget 2026 measures.', k: 'ca', c: 'CA', cb: 'Federal department', a: '2026-11-04', s: [], ns: 1, tg: [], al: ['Finance Canada'] }); }
  REG.o.filter(o => /^Country as an exporter in the Atlas/.test(o.d || '')).concat(REG.o.filter(o => o.id === 'e:0813')).forEach(o => {
    const n = o.id === 'e:0813' ? 'South Korea' : CN[o.n] || o.n, j = REG.o.find(x => x.t === 'jurisdiction' && x.n === n), d = 'Country. Trade figures are from the Atlas of Economic Complexity, 2024.' + (o.id === 'e:0813' ? ' Classified information agreement with Canada, Feb 2026.' : '');
    if (j) { const m = M.find(x => x.id === j.id); j.d = /^Control class/.test(j.d || '') || o.id === 'e:0813' ? d : j.d + ' Trade figures are from the Atlas of Economic Complexity, 2024.'; m ? m.in.push(o.id) : M.push({ id: j.id, n, t: 'jurisdiction', in: [o.id], al: [] }); }
    else { o.al = (o.al || []).concat(o.n); o.n = n; o.t = 'jurisdiction'; o.d = d; } });
  const at = id => REG.o.findIndex(o => o.id === id), to = {};
  REG.alias = {};
  M.forEach(m => { const k = at(m.id); if (k < 0) return; const o = REG.o[k]; o.was = o.n; o.n = m.n; o.t = m.t || 'government body'; o.al = m.al.concat(o.was);
    m.in.forEach(id => { const j = at(id); if (j < 0) return; const x = REG.o[j]; to[j] = k; REG.alias[id] = m.id; o.al.push(x.n); o.s = [...new Set((o.s || []).concat(x.s || []))]; o.ns = (o.ns || 1) + (x.ns || 1); o.tg = [...new Set((o.tg || []).concat(x.tg || []))]; if (!o.g) o.g = x.g; if (!o.d) o.d = x.d; if ((!o.k || o.k === 'un') && x.k && x.k !== 'un') { o.k = x.k; o.cb = x.cb; } if (x.m) o.m = Object.assign({}, x.m, o.m); }); });
  // Launch the North is run through IDEaS, as the DRDC record itself states
  ['prog:b26-25', 'reg:prog-launch-the-north'].forEach(id => { const a = at('reg:sh-3'), b = at(id); if (a >= 0 && b >= 0) REG.l.push([a, b, 'funds', 'R']); });
  const keep = REG.o.map((_, i) => !(i in to)), nw = []; let n = 0; keep.forEach((k, i) => { nw[i] = k ? n++ : -1; });
  const f = i => nw[i in to ? to[i] : i], seen = new Set();
  REG.l = REG.l.map(l => [f(l[0]), f(l[1])].concat(l.slice(2))).filter(l => { const k = l.slice(0, 3).join('|'); if (l[0] === l[1] || seen.has(k)) return false; seen.add(k); return true; });
  REG.o = REG.o.filter((_, i) => keep[i]);
})();
// two bills are one company's own workflows: shared screens list the others, and list these only while one of them is open (ownwork.js draws them on the company's page)
window.OWNW = { ids: { tundra: 1, wayfinder: 1 }, shown: (id, at) => !OWNW.ids[id] || id === at,
  // on a shared list, the shared programmes come first and one company's own work follows, in the same order as before
  last: (L, f) => L.filter(x => OWNW.shown(f(x))).concat(L.filter(x => !OWNW.shown(f(x)))) };
