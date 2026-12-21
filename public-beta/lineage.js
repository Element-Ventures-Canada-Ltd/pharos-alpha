/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Galaxy, data lineage (route 'lineage'): where every figure on a PHAROS screen comes from. Public Beta 1.0
// Reads REG, PD, ENG, TRADE, CAP, FCD, FC_FIT and issuesAll() when loaded. State: window.LIN = { sel }.
window.LIN = window.LIN || { sel: null };
const LX = (() => {
  let M = null;
  const FED = { pub: ['Pharos public node', '#00A9F4'], crc: ['Canada Rocket Company node', '#5F7A96'], nsv: ['NordSpace node', '#C9D6FF'], dnd: ['DND node', '#051C2C'] };
  const BILLFED = { mlv: 'crc', escpp: 'dnd', tundra: 'nsv', wayfinder: 'nsv' };
  const OWNER = { mlv: 'Canada Rocket Company', escpp: '3 Canadian Space Division', tundra: 'NordSpace Ventures', wayfinder: 'NordSpace Ventures' };
  const MON = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
  const iso = s => { if (!s) return ''; if (/^\d{4}-\d{2}/.test(s)) return s; const m = /(\d{1,2}) (\w{3})\w* (\d{4})/.exec(s); return m && MON[m[2]] ? `${m[3]}-${MON[m[2]]}-${m[1].padStart(2, '0')}` : ''; };
  const day = s => { if (!s) return ''; const p = s.split('-'); const mn = Object.keys(MON)[+p[1] - 1]; return p[2] ? `${+p[2]} ${mn} ${p[0]}` : `${mn} ${p[0]}`; };
  const n0 = v => Math.round(v).toLocaleString('en-CA');
  const pl = (n, a, b) => n0(n) + ' ' + (n === 1 ? a : (b || a + 's'));
  // registry source strings grouped into named sources
  const SG = [
    ['atlas', 'Harvard Atlas trade', /atlas of economic complexity|harvard growth lab/i],
    ['contracts', 'Federal contracts', /open\.canada\.ca|canadabuys|buyandsell|federal contracts and grants/i],
    ['ref', 'Reference models', /reference model|tp-mlv-ref|space-supply-chain-galaxy|INFER_|registry\.yaml|stress_|backbone registry|registry extract|registry records in this repository|core repository/i],
    ['work', 'Workforce sources', /workforce|occupation|job bank|job board|careers|COPS|OaSIS|roles file|WF-[A-Z]/i],
    ['gov', 'Government of Canada', /canada\.ca|gc\.ca|\.gov\.|gouv|drdc|parl\.ca|statcan|DND release/i],
    ['research', 'Pharos research', /element ventures|\bEV\b|intake|analyst|rocks to rockets|interim report|investment note|thesis|planning-grade/i],
    ['market', 'Market reports', /marketsandmarkets|sphericalinsights|gii\.tw|meticulous|marketresearch|marketpublishers|faxiang|brycetech|mordorintel|grandviewresearch/i],
    ['news', 'News and company pages', /^https?:|\b(spaceq|betakit|globenewswire|space\.com|newswire|company)\b/i],
    ['other', 'Other named sources', /./]];
  const grp = s => SG.find(g => g[2].test(s))[0];
  const TG = [
    ['co', 'Companies', 'company', ['company']],
    ['pt', 'Parts and materials', 'part', ['part', 'material/input', 'system']],
    ['pg', 'Programmes and projects', 'money', ['programme', 'project', 'mission', 'milestone', 'mission area']],
    ['gb', 'Government and policy', 'agency', ['government body', 'jurisdiction', 'policy', 'agreement']],
    ['pp', 'People and crews', 'person', ['person', 'occupation/crew']],
    ['cr', 'Chain roles and services', 'out', ['chain role', 'service', 'segment', 'facility']],
    ['np', 'Narrow points, signals', 'test', ['bottleneck', 'indicator', 'risk card', 'data source']]];
  const SCR = [['cases', 'Cases'], ['ops', 'Operations board'], ['cfo', 'CFO board'], ['capital', 'Capital to first orbit'], ['trade', 'Trade board'], ['forecast', 'Funding forecast'], ['issues', 'Open issues by seat'], ['macro', 'Macro dashboard'], ['galaxy', 'Galaxy, supply chain'], ['object', 'Object 360'], ['watchtower', 'Watchtower']];
  const COLS = ['Sources', 'Datasets and object types', 'Rules and models', 'Outputs', 'Screens that show them'];

  function build() {
    if (M) return M;
    const nodes = [], E = [], by = {};
    const add = o => { o.fed = o.fed || [['pub', 1]]; nodes.push(o); by[o.id] = o; return o; };
    const edge = (a, b, v, u) => { if (v > 0 && by[a] && by[b]) E.push({ a, b, v, u }); };
    const O = REG.o, bills = Object.values(PD.bills), runs = ENG.runs, cases = ENG.cases;
    // ---- column 0: sources
    const recG = {}, asG = {}, synG = {}, typeOfG = {}, oG = O.map(o => { const gs = [...new Set((o.s || []).map(grp))]; gs.forEach(g => { recG[g] = (recG[g] || 0) + 1; if (o.a && o.a > (asG[g] || '')) asG[g] = o.a; if ((o.s || []).some(s => /synthetic|tier S\b|modelled/i.test(s))) synG[g] = (synG[g] || 0) + 1; }); return gs; });
    const noSrc = O.filter(o => !(o.s || []).length).length;
    SG.forEach(g => { if (!recG[g[0]]) return; const at = g[0] === 'atlas';
      add({ id: 's:' + g[0], c: 0, name: g[1], i: 'db', kind: 'source', recs: recG[g[0]], asof: asG[g[0]], syn: synG[g[0]] || 0,
        sub: at && window.TRADE ? `${n0(recG[g[0]])} records, ${n0(TRADE.codes.length)} products` : `${n0(recG[g[0]])} records${asG[g[0]] ? ', ' + day(asG[g[0]]) : ''}` }); });
    bills.forEach(b => { const n = ENG.lines.filter(l => l.bill === b.id).length;
      add({ id: 's:bill:' + b.id, c: 0, name: b.name + ' bill', i: 'db', kind: 'bill', bill: b, fed: [[BILLFED[b.id], 1]], asof: PD.as_of, lines: n, sub: `${OWNER[b.id].replace(' Company', ' Co.')}, ${n} lines` }); });
    if (window.CAP) add({ id: 's:cap', c: 0, name: 'Capital model', i: 'money', kind: 'cap', asof: CAP.asat, sub: 'as of ' + day(CAP.asat) });
    const fcAs = window.FCD ? iso(FCD.src.model) : '';
    if (window.FCD) add({ id: 's:fcd', c: 0, name: 'Demand radar', i: 'eye', kind: 'fcd', fed: [['dnd', 1]], asof: fcAs, sub: `${FCD.d.length} streams, ${FCD.calls.length} calls` });
    // ---- column 1: datasets
    const tIdx = {}; TG.forEach(t => t[3].forEach(x => tIdx[x] = t[0]));
    const typeN = {}; O.forEach((o, i) => { const t = tIdx[o.t] || 'cr'; typeN[t] = (typeN[t] || 0) + 1; oG[i].forEach(g => { const k = g + '|' + t; typeOfG[k] = (typeOfG[k] || 0) + 1; }); });
    TG.forEach(t => { if (!typeN[t[0]]) return; const sub = {}; O.forEach(o => { if ((tIdx[o.t] || 'cr') === t[0]) sub[o.t] = (sub[o.t] || 0) + 1; });
      add({ id: 'd:' + t[0], c: 1, name: t[1], i: t[2], kind: 'type', n: typeN[t[0]], parts: sub, sub: n0(typeN[t[0]]) + ' registry records' }); });
    const lt = {}; REG.l.forEach(l => lt[l[2]] = (lt[l[2]] || 0) + 1);
    add({ id: 'd:links', c: 1, name: 'Registry links', i: 'out', kind: 'links', n: REG.l.length, parts: lt, sub: n0(REG.l.length) + ' links, ' + Object.keys(lt).length + ' kinds' });
    const lb = {}; ENG.lines.forEach(l => lb[l.bill] = (lb[l.bill] || 0) + 1);
    add({ id: 'd:lines', c: 1, name: 'Costed bill lines', i: 'part', kind: 'lines', n: ENG.lines.length, fed: Object.keys(lb).map(b => [BILLFED[b], lb[b]]), sub: `${ENG.screened} screened, ${ENG.flagged} flagged` });
    const hs = window.TRADE ? new Set(TRADE.lines.map(l => l[3])).size : 0;
    if (window.TRADE) add({ id: 'd:trade', c: 1, name: 'Trade products', i: 'material', kind: 'trade', n: TRADE.codes.length, hs, sub: `${n0(TRADE.codes.length)} products, ${TRADE.lines.length} lines mapped` });
    if (window.CAP) add({ id: 'd:capd', c: 1, name: 'Budget, stack and gates', i: 'money', kind: 'capd', sub: `C$${n0(CAP.budget)}M, ${CAP.fid.length} gates` });
    if (window.FCD) { add({ id: 'd:streams', c: 1, name: 'Spending streams', i: 'eye', kind: 'streams', fed: [['dnd', 1]], n: FCD.d.length, sub: `${FCD.d.length} streams, ${n0(FCD.meta.procurements)} awards` });
      add({ id: 'd:calls', c: 1, name: 'Upcoming calls', i: 'bolt', kind: 'calls', fed: [['dnd', 1]], n: FCD.calls.length, sub: `${FCD.calls.length} calls, C$${(FCD.calls.reduce((a, c) => a + c.v, 0) / 1000).toFixed(1)}B` }); }
    // ---- column 2: rules and models
    const fams = [...new Set(ENG.rules.map(r => r.fam))];
    const READS = { k: 'who controls the source', cd: 'the firms named on the line', b: 'the cost breakdown', m: 'the line value against the bill', n: 'the line name' };
    const FR = { Financial: ['cd', 'b'], Infrastructure: ['cd'], 'Human capital': ['cd', 'b', 'm', 'n'], 'Technology and cyber': ['b', 'k'], 'Foreign ownership, control and influence': ['k'], 'Manufacturing and supply': ['k', 'cd'], Quality: ['b'], Economic: ['m', 'k'], Compliance: ['k'] };
    const famRuns = {}, famCases = {};
    fams.forEach(f => { famRuns[f] = runs.filter(r => r.rs.some(x => x.fam === f)); famCases[f] = cases.filter(r => r.rs.some(x => x.fam === f)); });
    fams.slice().sort((a, b) => famRuns[b].length - famRuns[a].length).forEach(f => { const rl = ENG.rules.filter(r => r.fam === f), fb = {}; famRuns[f].forEach(r => fb[r.bill.id] = (fb[r.bill.id] || 0) + 1);
      add({ id: 'r:' + f, c: 2, name: f === 'Foreign ownership, control and influence' ? 'Foreign ownership and control' : f, full: f, i: 'rule', kind: 'fam', rules: rl, reads: (FR[f] || []).map(k => READS[k]), flagged: famRuns[f].length, cases: famCases[f].length,
        fed: Object.keys(fb).map(b => [BILLFED[b], fb[b]]), sub: `${pl(rl.length, 'rule')}, ${famRuns[f].length} lines flagged` }); });
    if (window.TRADE) add({ id: 'r:trade', c: 2, name: 'Trade supply rule', i: 'rule', kind: 'trule', sub: `${TRADE.lines.length} lines, ${hs} products` });
    if (window.CAP) add({ id: 'r:cap', c: 2, name: 'Capital model run', i: 'money', kind: 'cmodel', sub: `2030 attempt in ${Math.round(CAP.attempt['2030'] * 100)}% of runs` });
    const FF = window.FC_FIT, short = FF && window.FCD ? FCD.d.filter(x => x.ca != null && x.ca < FF.ca).length : 0;
    if (window.FCD) add({ id: 'r:fc', c: 2, name: 'Forecast verdict rule', i: 'rule', kind: 'frule', fed: [['dnd', 1]], short, sub: FF ? `${short} of ${FCD.d.length} under ${Math.round(FF.ca * 100)}% Canadian` : 'thresholds not loaded' });
    // ---- column 3: outputs
    const seats = {}; cases.forEach(r => (seats[r.seat] = seats[r.seat] || []).push(r));
    Object.keys(seats).sort((a, b) => seats[b].length - seats[a].length).forEach(s => { const sb = {}; seats[s].forEach(r => sb[r.bill.id] = (sb[r.bill.id] || 0) + 1);
      add({ id: 'o:' + s, c: 3, name: s, i: 'person', kind: 'seat', seat: s, list: seats[s], bills: sb, fed: Object.keys(sb).map(b => [BILLFED[b], sb[b]]), sub: `${seats[s].length} open cases, C$${seats[s].reduce((a, r) => a + r.annual, 0).toFixed(1)}M a year` }); });
    const ISS = typeof issuesAll === 'function' ? issuesAll() : null;
    if (ISS) { const ib = {}; ISS.forEach(i => Object.keys(i.bills).forEach(b => ib[b] = (ib[b] || 0) + 1));
      add({ id: 'o:issues', c: 3, name: 'Open issues', i: 'test', kind: 'issues', list: ISS, fed: [['pub', 1]], sub: `${ISS.length} issues across ${new Set(ISS.map(i => i.seat)).size} seats` }); }
    // ---- column 4: screens
    SCR.forEach(s => add({ id: 'v:' + s[0], c: 4, name: s[1], i: 'eye', kind: 'screen', route: s[0], sub: '' }));
    // ---- edges, every value counted from the data
    SG.forEach(g => { TG.forEach(t => edge('s:' + g[0], 'd:' + t[0], typeOfG[g[0] + '|' + t[0]] || 0, 'records'));
      edge('s:' + g[0], 'd:links', REG.l.filter(l => oG[l[0]].includes(g[0])).length, 'links'); });
    if (window.TRADE) edge('s:atlas', 'd:trade', TRADE.codes.length, 'products');
    bills.forEach(b => edge('s:bill:' + b.id, 'd:lines', lb[b.id] || 0, 'lines'));
    if (window.CAP) edge('s:cap', 'd:capd', CAP.fid.length, 'gates');
    if (window.FCD) { edge('s:fcd', 'd:streams', FCD.d.length, 'streams'); edge('s:fcd', 'd:calls', FCD.calls.length, 'calls'); }
    fams.forEach(f => edge('d:lines', 'r:' + f, famRuns[f].length, 'lines flagged'));
    if (window.TRADE) { edge('d:lines', 'r:trade', TRADE.lines.filter(l => ENG.byId[l[0]]).length, 'lines mapped'); edge('d:trade', 'r:trade', hs, 'products read'); }
    if (window.CAP) edge('d:capd', 'r:cap', CAP.fid.length, 'gates read');
    if (window.FCD) edge('d:streams', 'r:fc', FCD.d.length, 'streams judged');
    fams.forEach(f => Object.keys(seats).forEach(s => edge('r:' + f, 'o:' + s, famCases[f].filter(r => r.seat === s).length, 'cases')));
    if (ISS) { fams.forEach(f => edge('r:' + f, 'o:issues', ISS.filter(i => i.cases.some(r => r.rs.some(x => x.fam === f))).length, 'issues'));
      if (window.CAP) edge('r:cap', 'o:issues', ISS.filter(i => i.go === 'capital').length, 'issues');
      if (window.FC_SHIFT) edge('d:streams', 'o:issues', ISS.filter(i => i.go === 'forecast').length, 'issues');
      edge('d:np', 'o:issues', ISS.filter(i => O.some(o => o.id === i.id)).length, 'issues named in the registry');
      edge('o:issues', 'v:issues', ISS.length, 'issues'); edge('o:issues', 'v:macro', ISS.length, 'issues'); }
    Object.keys(seats).forEach(s => { edge('o:' + s, 'v:cases', seats[s].length, 'cases'); if (s === 'Operations and supply chain') edge('o:' + s, 'v:ops', seats[s].length, 'cases'); });
    fams.forEach(f => edge('r:' + f, 'v:watchtower', famRuns[f].length, 'lines backtested'));
    if (window.TRADE) edge('r:trade', 'v:trade', TRADE.lines.length, 'lines');
    if (window.CAP) { edge('r:cap', 'v:capital', CAP.fid.length, 'gates'); edge('r:cap', 'v:cfo', Object.keys(PD.anchor || {}).length, 'scenarios'); }
    if (window.FCD) { edge('r:fc', 'v:forecast', FCD.d.length, 'streams'); edge('d:calls', 'v:forecast', FCD.calls.length, 'calls'); edge('d:calls', 'v:capital', FCD.calls.length, 'calls'); }
    TG.forEach(t => { edge('d:' + t[0], 'v:galaxy', typeN[t[0]] || 0, 'records'); edge('d:' + t[0], 'v:object', typeN[t[0]] || 0, 'records'); });
    edge('d:links', 'v:galaxy', REG.l.length, 'links');
    edge('d:lines', 'v:galaxy', ENG.lines.length, 'lines'); edge('d:lines', 'v:ops', ENG.lines.length, 'lines');
    // screens subtitle: how many sources feed them (filled after tracing helpers exist)
    const out = {}, inn = {}; nodes.forEach(n => { out[n.id] = []; inn[n.id] = []; }); E.forEach(e => { out[e.a].push(e); inn[e.b].push(e); });
    M = { nodes, E, by, out, inn, noSrc, OWNER, BILLFED, seats };
    nodes.filter(n => n.kind === 'screen').forEach(n => { const up = trace(n.id).up, src = [...up].filter(k => by[k].c === 0).length; n.srcs = src; n.sub = src ? `${pl(src, 'source')} upstream` : 'no lineage on file'; });
    // drop screens with no lineage at all
    return M;
  }
  function trace(id, tv) {
    const ok = e => !tv || tv(e)[0] > 0;
    const m = M, up = new Set(), dn = new Set(), st = [id];
    while (st.length) { const k = st.pop(); m.inn[k].forEach(e => { if (ok(e) && !up.has(e.a)) { up.add(e.a); st.push(e.a); } }); }
    st.push(id); while (st.length) { const k = st.pop(); m.out[k].forEach(e => { if (ok(e) && !dn.has(e.b)) { dn.add(e.b); st.push(e.b); } }); }
    return { up, dn };
  }
  const latest = ids => ids.map(k => M.by[k].asof || '').filter(Boolean).sort().pop() || '';
  function defSel() { const s = Object.keys(M.seats).sort((a, b) => M.seats[b].length - M.seats[a].length)[0]; return 'o:' + s; }
  // the finding for the current selection, answer first
  function finding(n, T) {
    const m = M, total = ENG.cases.length, srcs = [...T.up].filter(k => m.by[k].c === 0), lat = latest(srcs.concat([n.id]));
    const big = (arr, f) => arr.slice().sort((a, b) => f(b) - f(a))[0];
    if (n.kind === 'seat') { const bb = big(Object.keys(n.bills), b => n.bills[b]), fe = big(m.inn[n.id], e => e.v);
      return `${n.list.length} of ${total} open cases go to the ${n.seat} seat; ${n.bills[bb]} start in the ${PD.bills[bb].name} bill (${FED[m.BILLFED[bb]][0]}) and ${fe.v} were raised by ${m.by[fe.a].name.toLowerCase()} rules.`; }
    if (n.kind === 'fam') { const fe = big(m.out[n.id].filter(e => m.by[e.b].kind === 'seat'), e => e.v);
      return `${n.full} rules flagged ${n.flagged} of ${ENG.screened} bill lines; ${n.cases} became open cases${fe ? ', most for the ' + m.by[fe.b].seat + ' seat (' + fe.v + ')' : ''}.`; }
    if (n.kind === 'bill') { const rs = ENG.runs.filter(r => r.bill === n.bill);
      return `The ${n.bill.name} bill from ${m.OWNER[n.bill.id]} lives in the ${FED[m.BILLFED[n.bill.id]][0]}: ${n.lines} costed lines, ${rs.length} flagged by a rule and ${rs.filter(r => !r.cleared).length} open cases.`; }
    if (n.kind === 'source') return `${n0(n.recs)} registry records cite ${n.name.toLowerCase().replace('harvard', 'Harvard').replace('government of canada', 'Government of Canada').replace('pharos', 'Pharos')}${n.asof ? ', latest ' + day(n.asof) : ''}; they feed the Galaxy and Object 360, not the rules engine, which reads bill lines only.`;
    if (n.kind === 'type') return `${n0(n.n)} registry records are ${n.name.toLowerCase()}, drawn from ${pl(m.inn[n.id].length, 'named source')}; they show on the Galaxy and Object 360.`;
    if (n.kind === 'links') { const top = big(Object.keys(n.parts), k => n.parts[k]); return `${n0(n.n)} links join the registry records; the largest kind is ${top.replace('_', ' ')} with ${n0(n.parts[top])}${top === 'could_supply' ? ', each a firm named as a possible source, not a supplier' : ''}.`; }
    if (n.kind === 'lines') return `${ENG.screened} costed bill lines from ${Object.keys(PD.bills).length} bills were screened by ${ENG.rules.length} rules; ${ENG.flagged} were flagged and ${ENG.cases.length} are open cases waiting on a person.`;
    if (n.kind === 'trade' || n.kind === 'trule') return `The trade supply rule reads ${TRADE.lines.length} bill lines mapped to ${n0(M.by['d:trade'].hs)} Atlas products (data year ${TRADE.meta.year}) to say where each line is bought, and feeds the Trade board.`;
    if (n.kind === 'cap' || n.kind === 'capd' || n.kind === 'cmodel') return `The capital model, as of ${day(CAP.asat)}, sets a C$${n0(CAP.budget)}M budget with C$${n0(CAP.committed)}M committed; a first test flight in 2030 lands in ${Math.round(CAP.attempt['2030'] * 100)}% of simulated programmes.`;
    if (n.kind === 'fcd' || n.kind === 'streams' || n.kind === 'frule') return window.FC_FIT ? `${M.by['r:fc'].short} of ${FCD.d.length} defence and space spending streams fall short of the ${Math.round(FC_FIT.ca * 100)}% Canadian share target, read from ${n0(FCD.meta.procurements)} federal awards, ${FCD.meta.fy_range}.` : `${FCD.d.length} spending streams are read from ${n0(FCD.meta.procurements)} federal awards; the verdict thresholds are not loaded on this page.`;
    if (n.kind === 'calls') { const c = big(FCD.calls, x => x.v); return `${FCD.calls.length} upcoming calls worth C$${(FCD.calls.reduce((a, x) => a + x.v, 0) / 1000).toFixed(1)}B are on the demand radar; the largest is the ${c.t} at C$${n0(c.v)}M.`; }
    if (n.kind === 'issues') { const i = n.list[0]; return `${n.list.length} open issues roll up the cases and models; the largest, ${i.title.toLowerCase()}, holds C$${i.annual.toFixed(1)}M a year of cases.`; }
    if (n.kind === 'screen') { const nr = [...T.up].filter(k => m.by[k].c === 2).length; return n.srcs ? `${n.name} draws on ${pl(n.srcs, 'source')} ${nr ? 'through ' + pl(nr, 'rule or model', 'rules or models') : 'directly, with no rule or model in between'}; the latest data on file is ${day(lat)}.` : `${n.name} has no lineage on file in this build.`; }
    return n.name;
  }
  // value of an edge on the traced path: case flows are narrowed to the selected family, bill, seat or source
  function restrict(S) {
    const m = M; let F = null;
    if (S.kind === 'fam') F = c => c.rs.some(x => x.fam === S.full);
    if (S.kind === 'bill') F = c => c.bill.id === S.bill.id;
    if (S.kind === 'seat') F = c => c.seat === S.seat;
    const famOf = id => m.by[id].full, K = id => m.by[id].kind;
    return e => {
      const a = m.by[e.a], b = m.by[e.b];
      if (S.kind === 'source' && a.kind === 'type' && (b.id === 'v:galaxy' || b.id === 'v:object')) { const se = m.out[S.id].find(x => x.b === a.id); return [se ? se.v : 0, 'records']; }
      if (S.kind === 'source' && a.kind === 'links' && b.id === 'v:galaxy') { const se = m.out[S.id].find(x => x.b === a.id); return [se ? se.v : 0, 'links']; }
      if (!F) return [e.v, e.u];
      if (a.kind === 'fam' && b.kind === 'seat') return [ENG.cases.filter(c => F(c) && c.seat === b.seat && c.rs.some(x => x.fam === a.full)).length, 'cases'];
      if (a.kind === 'seat' && b.kind === 'screen') return [ENG.cases.filter(c => F(c) && c.seat === a.seat).length, 'cases'];
      if (a.kind === 'fam' && b.kind === 'issues') return [b.list.filter(i => i.cases.some(c => F(c) && c.rs.some(x => x.fam === a.full))).length, 'issues'];
      if (a.kind === 'issues' && b.kind === 'screen') return [a.list.filter(i => i.cases.some(F)).length, 'issues'];
      if (a.kind === 'fam' && b.id === 'v:watchtower') return [ENG.runs.filter(c => F(c) && c.rs.some(x => x.fam === a.full)).length, e.u];
      if (S.kind === 'seat' && a.kind === 'lines' && b.kind === 'fam') return [ENG.cases.filter(c => F(c) && c.rs.some(x => x.fam === b.full)).length, 'cases'];
      if (S.kind === 'seat' && a.kind === 'bill' && b.kind === 'lines') return [ENG.cases.filter(c => F(c) && c.bill.id === a.bill.id).length, 'cases'];
      if (S.kind === 'fam' && a.kind === 'bill' && b.kind === 'lines') return [ENG.runs.filter(c => F(c) && c.bill.id === a.bill.id).length, 'lines flagged'];
      if (S.kind === 'bill' && a.kind === 'lines' && b.kind === 'screen') return [ENG.lines.filter(l => l.bill === S.bill.id).length, 'lines'];
      if (S.kind === 'bill' && (a.kind === 'lines' && b.kind === 'trule' || a.kind === 'trule' && b.kind === 'screen')) return [TRADE.lines.filter(l => l[1] === S.bill.id && (a.kind === 'trule' || ENG.byId[l[0]])).length, a.kind === 'trule' ? 'lines' : 'lines mapped'];
      if (S.kind === 'bill' && a.kind === 'trade' && b.kind === 'trule') return [new Set(TRADE.lines.filter(l => l[1] === S.bill.id).map(l => l[3])).size, e.u];
      if (S.kind === 'bill' && a.kind === 'lines' && b.kind === 'fam') return [ENG.runs.filter(c => F(c) && c.rs.some(x => x.fam === b.full)).length, 'lines flagged'];
      return [e.v, e.u];
    };
  }
  return { build, trace, latest, defSel, finding, restrict, FED, COLS, day, n0, pl };
})();

function lineageView() {
  const m = LX.build(), FED = LX.FED;
  if (!LIN.sel || !m.by[LIN.sel]) LIN.sel = LX.defSel();
  const sel = m.by[LIN.sel], tv = LX.restrict(sel), T = LX.trace(LIN.sel, tv), on = k => k === LIN.sel || T.up.has(k) || T.dn.has(k);
  const eOn = e => (e.a === LIN.sel || T.up.has(e.a)) && (e.b === LIN.sel || T.up.has(e.b)) || (e.a === LIN.sel || T.dn.has(e.a)) && (e.b === LIN.sel || T.dn.has(e.b));
  // layout
  const GW = 1110, BW = 178, BH = 36, X0 = 14, ST = (GW - 2 * X0 - BW) / 4, TOP = 30, BOT = 650, pos = {};
  for (let c = 0; c < 5; c++) { const col = m.nodes.filter(n => n.c === c), k = col.length, pitch = Math.min(60, (BOT - TOP - BH) / Math.max(1, k - 1)), y0 = TOP + (BOT - TOP - BH - pitch * (k - 1)) / 2;
    col.forEach((n, i) => pos[n.id] = [X0 + c * ST, y0 + i * pitch]); }
  const fit = (s, px, fs) => { const mx = Math.floor(px / (fs * (fs > 11 ? 0.53 : 0.5))); return s.length > mx ? s.slice(0, mx - 1).trim() + '…' : s; };
  let g = `<defs><marker id="lin-a" viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="7" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0.5L8 4L0 7.5z" fill="#9AA6B2"/></marker><marker id="lin-b" viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="8" markerHeight="8" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0.5L8 4L0 7.5z" fill="#2251FF"/></marker></defs>`;
  LX.COLS.forEach((c, i) => g += `<text x="${X0 + i * ST}" y="16" font-family="Sofia Sans Condensed" font-weight="600" letter-spacing="1" font-size="10.5" fill="#4D4D4D">${c.toUpperCase()}</text>`);
  const W = v => Math.min(5, 1 + 1.05 * Math.log10(v + 1));
  // edges: dim first, traced on top
  const path = e => { const a = pos[e.a], b = pos[e.b], x1 = a[0] + BW, y1 = a[1] + BH / 2, x2 = b[0] - 2, y2 = b[1] + BH / 2, mx = x1 + Math.max(24, (x2 - x1) / 2); return [`M${x1} ${y1}C${mx} ${y1},${x2 - Math.max(24, (x2 - x1) / 2)} ${y2},${x2} ${y2}`, x1, y1, x2, y2]; };
  const lit = m.E.filter(eOn), dim = m.E.filter(e => !eOn(e));
  dim.forEach(e => { const p = path(e); g += `<path d="${p[0]}" fill="none" stroke="#C3CBD3" stroke-opacity=".45" stroke-width="${W(e.v).toFixed(2)}" marker-end="url(#lin-a)"/>`; });
  const labs = [];
  lit.forEach(e => { const p = path(e), v = tv(e)[0]; if (!v) return; g += `<path d="${p[0]}" fill="none" stroke="#2251FF" stroke-width="${(W(v) + 0.4).toFixed(2)}" marker-end="url(#lin-b)"/>`; });
  const into = {}; lit.forEach(e => { const v = tv(e)[0]; if (v) (into[e.b] = into[e.b] || []).push(e); });
  // the count sits by the arrow head, or by the source when many links meet one node
  const busy = lit.length > 30;
  lit.forEach(e => { const v = tv(e)[0]; if (!v || busy && e.a !== LIN.sel && e.b !== LIN.sel) return; const p = path(e), t = LX.n0(v), tw = t.length * 6 + 4, atSrc = into[e.b].length > 3; let x = atSrc ? p[1] + 4 + tw / 2 : p[3] - 6 - tw / 2, y = (atSrc ? p[2] : p[4]) - 4;
    // place the count just before the arrow head; nudge if it collides
    let k = 0; while (k < 6 && labs.some(l => Math.abs(l[0] - x) < (l[2] + tw) / 2 && Math.abs(l[1] - y) < 11)) { k++; y += k % 2 ? -11 * k : 11 * k; }
    if (k < 6) { labs.push([x, y, tw]); g += `<text x="${x}" y="${y}" text-anchor="middle" font-family="IBM Plex Mono" font-size="10" fill="#2251FF" paint-order="stroke" stroke="#fff" stroke-width="3.5">${t}</text>`; } });
  // nodes
  m.nodes.forEach(n => { const [x, y] = pos[n.id], lt = on(n.id), isSel = n.id === LIN.sel, rule = n.c === 2, scr = n.c === 4, out = n.c === 3;
    const tot = n.fed.reduce((a, f) => a + f[1], 0); let band = '', yy = y;
    if (!scr) n.fed.forEach(f => { const h = BH * f[1] / tot; band += `<rect x="${x}" y="${yy.toFixed(1)}" width="7" height="${h.toFixed(1)}" fill="${FED[f[0]][1]}"/>`; yy += h; });
    const fill = scr ? '#F5F6F8' : '#fff', stroke = isSel ? '#2251FF' : rule ? '#051C2C' : '#D9D9D9';
    g += `<g data-lin-node="${esc(n.id)}" style="cursor:pointer" opacity="${lt ? 1 : 0.32}"><title>${esc(n.name)}</title>${isSel ? `<rect x="${x - 4}" y="${y - 4}" width="${BW + 8}" height="${BH + 8}" rx="9" fill="#E8F1FD"/>` : ''}
    <clipPath id="lc-${n.c}-${m.nodes.indexOf(n)}"><rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="6"/></clipPath>
    <rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="6" fill="${fill}"/><g clip-path="url(#lc-${n.c}-${m.nodes.indexOf(n)})">${scr ? '' : band}</g>
    <rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="6" fill="none" stroke="${stroke}" stroke-width="${isSel ? 2 : rule ? 1.1 : 1}"/>
    <g transform="translate(${x + (scr ? 8 : 13)},${y + 11}) scale(.7)"><path d="${IC[n.i] || IC.db}" fill="none" stroke="#051C2C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>
    <text x="${x + (scr ? 26 : 31)}" y="${y + 15}" font-size="12" font-weight="600" fill="#051C2C">${esc(fit(n.name, BW - (scr ? 30 : 36), 12))}</text>
    <text x="${x + (scr ? 26 : 31)}" y="${y + 29}" font-size="10.5" fill="#4D4D4D">${esc(fit(n.sub, BW - (scr ? 30 : 36), 10.5))}</text></g>`; });
  // legend strip
  const cnt = k => m.nodes.filter(n => n.fed.some(f => f[0] === k) && n.c < 4).length;
  const leg = Object.keys(FED).map(k => `<span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap"><span style="width:12px;height:12px;border-radius:3px;background:${FED[k][1]}"></span>${FED[k][0]} <span class="mono" style="color:#6B6B6B;font-size:11px">${cnt(k)}</span></span>`).join('');
  // chain of custody
  const ids = [...T.up, LIN.sel, ...T.dn], byCol = c => ids.filter(k => m.by[k].c === c).map(k => m.by[k]);
  const edgeIn = n => m.inn[n.id].filter(eOn).reduce((a, e) => a + tv(e)[0], 0);
  const unit = (u, v) => v === 1 ? ({ cases: 'case', records: 'record', links: 'link', lines: 'line', issues: 'issue', calls: 'call', streams: 'stream', gates: 'gate', scenarios: 'scenario', products: 'product' })[u] || u.replace(/^lines /, 'line ').replace(/^issues /, 'issue ').replace(/^streams /, 'stream ').replace(/^products /, 'product ').replace(/^gates /, 'gate ') : u;
  const STEP = ['Where it starts', 'What it becomes', 'Rules and models that read it', 'What they raise', 'Where you see it'];
  // exact counts where summing links would count a case, line or record twice
  const F = sel.kind === 'fam' ? r => r.rs.some(x => x.fam === sel.full) : sel.kind === 'bill' ? r => r.bill.id === sel.bill.id : sel.kind === 'seat' ? r => r.seat === sel.seat : () => true;
  const exact = n => { const es = m.inn[n.id].filter(e => eOn(e) && tv(e)[0]); if (es.length < 2) return null;
    if (n.kind === 'seat') { const v = ENG.cases.filter(r => F(r) && r.seat === n.seat).length; return LX.n0(v) + ' ' + unit('cases', v); }
    if (n.kind === 'issues') { const v = n.list.filter(i => i.cases.some(F) || !i.cases.length && es.some(e => !m.by[e.a].full)).length; return LX.n0(v) + ' ' + unit('issues', v); }
    if (n.id === 'v:watchtower') { const v = ENG.runs.filter(F).length; return LX.n0(v) + ' ' + unit('lines backtested', v); }
    if (new Set(es.map(e => tv(e)[1])).size > 1 || n.kind === 'type' || n.kind === 'links') return n.sub || 'several kinds of record';
    return null; };
  const say = (n, c) => {
    if (n.kind === 'fam') { const ie = n.id !== LIN.sel && m.inn[n.id].find(e => eOn(e) && tv(e)[0]), v = ie ? edgeIn(n) : n.flagged; return `${n.full}: ${LX.n0(v)} ${unit(ie ? tv(ie)[1] : 'lines flagged', v)}. Reads ${n.reads.join(', ')}.`; }
    if (n.kind === 'bill') return `${n.bill.name} bill: ${n.lines} costed lines from ${m.OWNER[n.bill.id]}, in the ${FED[m.BILLFED[n.bill.id]][0]}.`;
    if (n.kind === 'source') return `${n.name}: ${LX.n0(n.recs)} records${n.asof ? ', latest ' + LX.day(n.asof) : ''}${n.syn ? ' (' + n.syn + ' cite a synthetic or modelled source)' : ''}.`;
    if (n.kind === 'cap') return `Capital model as of ${LX.day(n.asof)}.`;
    if (n.kind === 'fcd') return `Demand radar: ${FCD.meta.source.replace(/\s*\(open\.canada\.ca\).*/, '')}, model of ${LX.day(n.asof)}.`;
    const ex = exact(n); if (ex && n.id !== LIN.sel) return `${n.name}: ${ex}.`;
    if (n.kind === 'screen') { const v = c > 0 ? edgeIn(n) : 0; const es = m.inn[n.id].filter(e => eOn(e) && tv(e)[0]); return `${n.name}${v && n.id !== LIN.sel && es.length ? ', ' + LX.n0(v) + ' ' + unit(tv(es[0])[1], v) : ''}.`; }
    if (c > 0 && n.id !== LIN.sel) { const es = m.inn[n.id].filter(e => eOn(e) && tv(e)[0]), v = es.reduce((a, e) => a + tv(e)[0], 0); if (v && es.length) return `${n.name}: ${LX.n0(v)} ${unit(tv(es[0])[1], v)}.`; }
    return `${n.name}: ${n.sub}.`;
  };
  let sn = 0; const steps = [0, 1, 2, 3, 4].map(c => { const ns = byCol(c); if (!ns.length) return ''; sn++; const rows = ns.slice(0, 3).map(n => `<div style="margin-top:2px${n.id === LIN.sel ? ';color:#2251FF;font-weight:600' : ''}">${esc(say(n, c))}</div>`).join('') + (ns.length > 3 ? `<div style="color:#6B6B6B;margin-top:2px">and ${ns.length - 3} more</div>` : '');
    return `<div style="display:flex;gap:10px;padding:0 16px 10px"><span class="mono" style="flex:none;width:20px;height:20px;border-radius:50%;background:#051C2C;color:#fff;font-size:10.5px;display:flex;align-items:center;justify-content:center">${sn}</span><div style="font-size:12px;color:#051C2C;line-height:1.35;min-width:0"><span class="lab">${STEP[c]}</span>${rows}</div></div>`; }).join('');
  const srcIds = [...T.up].concat([LIN.sel]).filter(k => m.by[k].c === 0), lat = LX.latest(srcIds);
  const scrs = sel.kind === 'screen' ? [sel] : byCol(4).sort((a, b) => edgeIn(b) - edgeIn(a));
  const acts = [];
  if (scrs[0]) acts.push(`<span class="btn" data-go="${scrs[0].route}" style="justify-content:center">Go to ${esc(scrs[0].name)} ${ico('out', '#fff', 13)}</span>`);
  if (sel.kind === 'fam') acts.push(`<span class="btn gh" data-go="rule" style="justify-content:center">Open the rule review</span>`);
  const more = scrs.slice(1, 4).map(s => `<span data-go="${s.route}" style="cursor:pointer;color:#2251FF;font-weight:600">${esc(s.name)}</span>`).join(' · ');
  const head = LX.finding(sel, T);
  window.LIVE = 1;
  const h = `${topbar('Galaxy')}
  <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:10px;padding:0 20px;border-bottom:1px solid #D9D9D9"><span class="lab" style="flex:none">Galaxy</span><span class="chip c-src" data-go="galaxy" style="padding:5px 10px;cursor:pointer;flex:none">Supply chain</span><span class="chip" style="padding:5px 10px;background:#051C2C;color:#fff;flex:none">Data lineage</span>
   <b class="h" style="font-size:14px;line-height:1.3;min-width:0;max-height:38px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;margin-left:6px">${esc(head)}</b><span style="flex:1"></span>${fedchip('Pharos public node')}</div>
  <div class="pane" style="left:0;top:110px;width:${GW}px;bottom:26px;border-top:0"><div class="ph"><span class="h">Lineage</span><span style="font-size:12px;color:#4D4D4D;white-space:nowrap">${m.nodes.length} named nodes, ${m.E.length} links, counts on the traced path · click any node to trace it</span></div>
   <svg width="${GW}" height="${BOT + 12}" style="display:block">${g}</svg>
   <div style="position:absolute;left:16px;right:16px;bottom:8px;font-size:11.5px;color:#4D4D4D;line-height:1.4"><div style="display:flex;gap:18px;align-items:center;flex-wrap:nowrap"><span class="lab" style="flex:none">Where the data lives</span>${leg}</div>
   <div style="margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">The band shows the federation node the data lives in, split by share for mixed nodes. It is not the control colour used elsewhere for who controls a firm. ${LX.n0(m.noSrc)} registry records cite no source and are left out of the source column.</div></div></div>
  <div class="pane vr" style="left:${GW}px;top:110px;right:0;bottom:26px;border-top:0;overflow:hidden"><div class="ph"><span class="h">Chain of custody</span>${lat ? `<span class="chip c-run">latest ${LX.day(lat)}</span>` : ''}</div>
   <div style="padding:10px 16px 8px"><div style="font-size:15px;font-weight:700;color:#051C2C;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(sel.kind === 'fam' ? sel.full : sel.name)}</div><div style="font-size:11.5px;color:#4D4D4D;margin-top:2px">${esc(LX.COLS[sel.c])} · ${sel.c >= 3 ? 'draws on data in ' + esc([...new Set([...T.up].filter(k => m.by[k].c === 0).map(k => FED[m.by[k].fed[0][0]][0]))].join(', ') || 'no node on file') : 'lives in ' + esc([...new Set(sel.fed.map(f => FED[f[0]][0]))].join(', '))}</div></div>
   <div style="max-height:572px;overflow:hidden">${steps}</div>
   <div style="position:absolute;left:16px;right:16px;bottom:14px;display:flex;flex-direction:column;gap:7px">${more ? `<div style="font-size:12px;color:#4D4D4D;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Also on ${more}</div>` : ''}${acts.join('')}</div></div>
  ${foot(5, 'Galaxy, data lineage', 'Annex A Q7 sources, provenance and refresh, Q14 data and digital sovereignty, Q9 new feeds, Q20 data into DND systems')}`;
  window.LIVE = 0;
  return h;
}
HOOKS.push((ev, q) => { const n = q('[data-lin-node]'); if (!n) return false; LIN.sel = n.dataset.linNode; render(); return true; });
