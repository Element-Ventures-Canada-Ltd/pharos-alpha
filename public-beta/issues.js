/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Open issues by seat, rolled up for the Macro view. Computed from the registry's named narrow points and the engine's cases.
window.ISS = { seat: null, sel: null };
const SEATS7 = ['Governance and project management', 'Science and engineering', 'Operations and supply chain', 'Legal and regulatory', 'Trade and cooperation', 'Human capital and IP', 'Capital and commercial'];
const SEAT_ROUTE = { 'Operations and supply chain': 'ops', 'Capital and commercial': 'cfo', 'Trade and cooperation': 'trade', 'Governance and project management': 'forecast' };
function issuesAll() {
  if (issuesAll.c) return issuesAll.c;
  const O = 'Operations and supply chain', has = (r, id) => r.rs.some(x => x.id === id), nm = r => r.l.n;
  const defs = [
    ['bn:hot-section-metal-am', O, r => /turbine|blisk|nozzle|housing|gas generator|chamber|injector|print/i.test(nm(r)), 'ops'],
    ['bn:cryogenic-bearings', O, r => /bearing/i.test(nm(r)), 'ops'],
    ['bn:turbopump-seals', O, r => /seal/i.test(nm(r)), 'ops'],
    ['bn:powders-and-forgings', 'Trade and cooperation', r => /powder|forging|superalloy|titanium|alloy|fibre|resin/i.test(nm(r)), 'trade'],
    ['bn:turbopump-design-and-test', 'Science and engineering', r => /turbopump/i.test(nm(r)) && /test|qualif|design/i.test(nm(r)), 'cases'],
    ['bn:engine-test', 'Science and engineering', r => has(r, 'infra'), 'cases'],
    ['bn:skilled-workforce', 'Human capital and IP', r => has(r, 'hum'), 'cases'],
    ['bn:capital-to-first-launch', 'Capital and commercial', r => has(r, 'fin'), 'capital'],
    ['bn:export-control-flow-down', 'Legal and regulatory', r => has(r, 'permit'), 'cases'],
    ['bn:ownership-blind-spot', 'Legal and regulatory', r => r.l.k === 'un' && r.l.cd.length === 0, 'cases']];
  const out = defs.map(d => { const o = REG.o.find(x => x.id === d[0]) || { n: d[0], d: '' }, cs = ENG.cases.filter(d[2]), bills = {}; cs.forEach(r => bills[r.bill.id] = (bills[r.bill.id] || 0) + r.annual);
    return { id: d[0], title: o.n, desc: o.d || '', seat: d[1], cases: cs, annual: cs.reduce((a, r) => a + r.annual, 0), bills, go: d[3], note: '' }; });
  const by = id => out.find(x => x.id === id);
  if (REG.wf) by('bn:skilled-workforce').note = `The workforce model needs ${Math.round(REG.wf.need).toLocaleString('en-CA')} people by 2035 and is ${Math.round(REG.wf.gap).toLocaleString('en-CA')} short.`;
  if (window.CAP) { by('bn:capital-to-first-launch').note = `Budget C$${CAP.budget.toLocaleString('en-CA')}M, of which C$${(CAP.budget - CAP.committed).toLocaleString('en-CA')}M is still to raise. A 2030 first attempt lands in ${Math.round(CAP.attempt['2030'] * 100)}% of simulated programmes.`;
    out.push({ id: 'gov:fid', title: 'Gates to the final investment decision', desc: `${CAP.fid.length} criteria must be met before the decision: ${CAP.fid.slice(0, 3).join('; ')}, and ${CAP.fid.length - 3} more.`, seat: 'Governance and project management', cases: [], annual: 0, bills: { mlv: 1 }, go: 'capital', note: `No status is on file for any of the ${CAP.fid.length} criteria, so all read as open.` }); }
  if (window.FC_SHIFT) out.push({ id: 'gov:shift', title: 'Awards that must move to Canadian-controlled firms', desc: FC_SHIFT.sentence, seat: 'Governance and project management', cases: [], annual: 0, bills: {}, go: 'forecast', note: '' });
  out.sort((a, b) => b.annual - a.annual);
  return issuesAll.c = out;
}
function issuesFor(seat) { return issuesAll().filter(i => i.seat === seat); }
function primeGap(seat) { return issuesFor(seat)[0]; }
// compact graph for the Macro dashboard pane: each seat, its prime gap, the 2030 objective
function issuesMini(w, h) {
  const rows = SEATS7.map(s => [s, primeGap(s)]), dy = (h - 30) / rows.length; let g = '';
  rows.forEach((r, i) => { const y = 24 + i * dy, p = r[1];
    g += `<g data-iss-seat="${r[0]}" style="cursor:pointer"><rect x="0" y="${y - 14}" width="${w}" height="${dy - 2}" fill="#fff" opacity="0"/><circle cx="14" cy="${y}" r="5" fill="#051C2C"/><text x="28" y="${y + 4}" font-size="12.5" fill="#051C2C" font-weight="600">${r[0]}</text>`;
    if (p) g += `${L(250, y, 300, y)}<rect x="${300}" y="${y - 6}" width="12" height="12" rx="2" transform="rotate(45 306 ${y})" fill="#D0021B"/><text x="322" y="${y + 4}" font-size="12.5" fill="#051C2C">${esc(p.title.length > 24 ? p.title.slice(0, 23) + '…' : p.title)}</text><text x="${w - 150}" y="${y + 4}" text-anchor="end" class="m" font-size="11" fill="#4D4D4D">${p.cases.length ? 'C$' + p.annual.toFixed(0) + 'M a year' : ''}</text>${L(w - 142, y, w - 92, h / 2, { red: 1, w: 1.2 })}`;
    else g += `<text x="322" y="${y + 4}" font-size="12" fill="#9A9A9A">no open issue found by today's rules</text>`;
    g += '</g>'; });
  g += N(w - 70, h / 2, { col: '#051C2C', i: 'mission', s: 38, red: 1, t: ['Orbit by 2030'] });
  return `<svg width="${w}" height="${h}" style="display:block">${g}</svg>`;
}
function issuesView() {
  const all = issuesAll(), seat = ISS.seat, sel = all.find(i => i.id === ISS.sel) || (seat && primeGap(seat)) || all[0];
  const BN = { mlv: 'MLV', escpp: 'ESCP-P', tundra: 'NordSpace Tundra', wayfinder: 'NordSpace Wayfinder' }, bills = Object.keys(BN);
  const sy = i => 110 + i * 92, iy = i => 72 + i * (610 / Math.max(1, all.length - 1)), by = i => 190 + i * 150;
  const short = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s, two = (s, n) => { if (s.length <= n) return [s]; const i = s.lastIndexOf(' ', n); return [s.slice(0, i), short(s.slice(i + 1), n)]; };
  let g = `<text x="200" y="40" class="l" font-size="10.5" fill="#4D4D4D" text-anchor="middle">Seat that owns it</text><text x="470" y="40" class="l" font-size="10.5" fill="#4D4D4D" text-anchor="middle">Open issue</text><text x="870" y="40" class="l" font-size="10.5" fill="#4D4D4D" text-anchor="middle">Programme it holds up</text>`;
  all.forEach((it, i) => { const si = SEATS7.indexOf(it.seat), on = it === sel, dim = seat && it.seat !== seat && !on;
    g += L(236, sy(si), 452, iy(i), { col: on ? '#2251FF' : '#AEB8C4', w: on ? 2.2 : 1.2 });
    bills.forEach((b, bi) => { if (it.bills[b]) g += `<g opacity="${dim ? .25 : 1}">${L(704, iy(i), 838, by(bi), { red: 1, w: on ? 2.6 : Math.max(1, Math.min(2.2, it.bills[b] / 40)) })}</g>`; }); });
  SEATS7.forEach((s, i) => { const n = issuesFor(s).length; g += `<g data-iss-seat="${s}" style="cursor:pointer">${N(218, sy(i), { col: s === seat ? '#2251FF' : '#051C2C', i: 'person', s: 32, t: two(s, 22), side: 'l', sub: n ? n + ' open issue' + (n > 1 ? 's' : '') : 'none found today', subc: n ? '#4D4D4D' : '#9A9A9A' })}</g>`; });
  all.forEach((it, i) => { const on = it === sel, dim = seat && it.seat !== seat && !on, y = iy(i);
    g += `<g data-iss="${it.id}" style="cursor:pointer" opacity="${dim ? .35 : 1}"><rect x="${452}" y="${y - 22}" width="252" height="44" rx="8" fill="${on ? '#E8F1FD' : '#fff'}" stroke="${on ? '#2251FF' : '#D9D9D9'}"/><rect x="${466}" y="${y - 7}" width="14" height="14" rx="2" transform="rotate(45 473 ${y})" fill="#D0021B"/><text x="492" y="${y - 3}" font-size="12.5" font-weight="600" fill="#051C2C">${esc(short(it.title, 31))}</text><text x="492" y="${y + 13}" class="m" font-size="10.5" fill="#4D4D4D">${it.cases.length ? it.cases.length + (it.cases.length > 1 ? ' cases' : ' case') + ' · C$' + it.annual.toFixed(1) + 'M a year' : 'no case yet · see the note'}</text></g>`; });
  bills.forEach((b, bi) => { g += N(860, by(bi), { col: '#051C2C', i: 'system', s: 38, t: [BN[b]], side: 'r', sub: ENG.fmt(PD.bills[b].top) }); });
  const tot = ENG.cases.reduce((a, r) => a + r.annual, 0), big = all[0], rows = sel.cases.slice().sort((a, b) => b.annual - a.annual).slice(0, 6).map(x => `<div data-case="${x.l.id}" style="padding:7px 18px;cursor:pointer;line-height:1.25;border-bottom:1px solid #F0F0F0"><b style="font-weight:600;color:#051C2C;font-size:12.5px">${short(x.l.n, 44)}</b><br><span style="font-size:11.5px;color:#4D4D4D">${x.call[0]} · ${x.bill.name} · C$${x.annual.toFixed(1)}M a year</span></div>`).join('');
  const board = SEAT_ROUTE[sel.seat], isObj = REG.o.some(o => o.id === sel.id);
  window.LIVE = 1;
  const h = `${topbar('Home', seat || undefined)}
  <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:12px;padding:0 20px;border-bottom:1px solid #D9D9D9"><span data-go="macro" style="cursor:pointer;color:#2251FF;font-weight:600;font-size:12.5px">Macro dashboard</span><span style="color:#9A9A9A">›</span><b class="h" style="font-size:17px">${seat ? `${seat}: ${issuesFor(seat).length ? 'the prime gap is ' + primeGap(seat).title.toLowerCase() : 'no open issue found by today’s rules'}.` : `${all.length} open issues sit across the seven seats. The largest is ${big.title.toLowerCase()}, with C$${big.annual.toFixed(0)}M a year behind it.`}</b><span style="flex:1"></span>${seat ? '<span class="btn gh" data-iss-seat="">All seats</span>' : ''}${fedchip('Pharos public node')}</div>
  <div class="pane" style="left:0;top:110px;width:1040px;bottom:26px;border-top:0"><svg width="1040" height="764" style="display:block">${g}</svg><div style="position:absolute;left:20px;bottom:8px;font-size:12px;color:#4D4D4D">A case can sit under more than one issue. All open cases together hold C$${tot.toFixed(0)}M a year. Red lines run to the programmes whose bill lines carry the issue.</div></div>
  <div class="pane vr" style="left:1040px;top:110px;width:400px;bottom:26px;border-top:0"><div class="ph"><span class="h">The issue</span><span class="chip c-vio">${sel.seat}</span></div>
   <div style="padding:14px 18px 10px"><b class="h" style="font-size:17px;line-height:1.25;display:block">${sel.title}</b><div style="font-size:13px;color:#051C2C;line-height:1.45;margin-top:6px">${sel.cases.length ? `${sel.cases.length} open case${sel.cases.length > 1 ? 's' : ''} carry it, with C$${sel.annual.toFixed(1)}M a year at stake.` : 'No bill line carries a case for it yet.'} ${sel.note}</div><div style="font-size:12.5px;color:#4D4D4D;line-height:1.45;margin-top:8px">${esc(short(sel.desc, 230))}</div></div>
   ${rows ? '<div class="ph" style="border-top:1px solid #ECECEC"><span class="h">Largest cases under it</span></div>' + rows : ''}
   <div style="position:absolute;left:18px;right:18px;bottom:16px;display:flex;gap:8px"><span class="btn" data-go="${sel.go}" style="flex:1;justify-content:center;padding:9px 0">Work the issue</span>${isObj ? `<span class="btn gh" data-iss-obj="${sel.id}" style="padding:9px 12px">Open the object</span>` : ''}${board && board !== sel.go ? `<span class="btn gh" data-go="${board}" style="padding:9px 12px">Seat board</span>` : ''}</div></div>
  ${foot(21, 'Open issues by seat', 'RFI 2.2(c) sensing, 2.2(e) mitigation options, Annex A Q1 overview, Q5 Annex B risks, Q10 dashboards by role')}`;
  window.LIVE = 0; return h;
}
HOOKS.push((ev, q) => { let n;
  if ((n = q('[data-iss-obj]'))) { window.OBJ = window.OBJ || {}; OBJ.id = n.dataset.issObj; go('object'); return true; }
  if ((n = q('[data-iss]'))) { ISS.sel = n.dataset.iss; go('issues'); return true; }
  if ((n = q('[data-iss-seat]'))) { ISS.seat = n.dataset.issSeat || null; ISS.sel = null; go('issues'); return true; }
  return false; });
