/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Open issues by lens, rolled up for the Macro view. Computed from the registry's named narrow points and the engine's cases.
window.ISS = { seat: null, sel: null };
const SEATS7 = ['Governance and project management', 'Science and engineering', 'Operations and supply chain', 'Legal and regulatory', 'Trade and cooperation', 'Humans and Productivity', 'Capital and commercial'];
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
    ['bn:skilled-workforce', 'Humans and Productivity', r => has(r, 'hum'), 'cases'],
    ['bn:capital-to-first-launch', 'Capital and commercial', r => has(r, 'fin'), 'capital'],
    ['bn:export-control-flow-down', 'Legal and regulatory', r => has(r, 'permit'), 'cases'],
    ['bn:ownership-blind-spot', 'Legal and regulatory', r => r.l.k === 'un' && r.l.cd.length === 0, 'cases']];
  const out = defs.map(d => { const o = REG.o.find(x => x.id === d[0]) || { n: d[0], d: '' }, cs = ENG.cases.filter(d[2]), bills = {}; cs.forEach(r => bills[r.bill.id] = (bills[r.bill.id] || 0) + r.annual);
    return { id: d[0], title: o.n, desc: o.d || '', seat: d[1], cases: cs, annual: cs.reduce((a, r) => a + r.annual, 0), bills, go: d[3], note: '' }; });
  const by = id => out.find(x => x.id === id);
  if (REG.wf) by('bn:skilled-workforce').note = `The workforce model needs ${Math.round(REG.wf.need).toLocaleString('en-CA')} people by 2035 and is ${Math.round(REG.wf.gap).toLocaleString('en-CA')} short.`;
  // LEGISinfo, read 22 Dec 2026: second reading 26 Nov 2026, then to the transport committee; no committee activity shown.
  out.push({ id: 'gov:law', title: 'Canadian Space Launch Act, not law yet', desc: 'Bill C-28 would require a permit to launch or re-enter and a certificate for the launch site. It passed second reading on 26 November 2026 and is with the House transport committee.', seat: 'Legal and regulatory', cases: [], annual: 0, bills: { mlv: 1 }, go: 'legal', note: 'Still to come: the committee, third reading, the Senate and royal assent.' });
  if (window.CAP) { by('bn:capital-to-first-launch').note = `Budget C$${CAP.budget.toLocaleString('en-CA')}M, all of it still to raise. A first test flight in 2030 lands in ${pctOdds(CAP.attempt['2030'])} of simulated programmes.`;
    out.push({ id: 'gov:fid', title: 'Gates to the final investment decision', desc: `${CAP.fid.length} criteria must be met before the decision: ${CAP.fid.slice(0, 3).join('; ')}, and ${CAP.fid.length - 3} more.`, seat: 'Governance and project management', cases: [], annual: 0, bills: { mlv: 1 }, go: 'capital', note: `No status is on file for any of the ${CAP.fid.length} criteria, so all read as open.` }); }
  if (window.FC_SHIFT) out.push({ id: 'gov:shift', title: 'Awards that must move to Canadian-controlled firms', desc: FC_SHIFT.sentence, seat: 'Governance and project management', cases: [], annual: 0, bills: {}, go: 'forecast', note: '' });
  // red first, then amber, then green, and within a colour the most money; the ones no part waits on come last
  out.sort((a, b) => !!b.cases.length - !!a.cases.length || (a.cases.length ? SGN.RK[SGN.group(a.cases)] - SGN.RK[SGN.group(b.cases)] : 0) || b.annual - a.annual);
  return issuesAll.c = out;
}
function issuesFor(seat) { return issuesAll().filter(i => i.seat === seat); }
function primeGap(seat) { return issuesFor(seat)[0]; }
// compact graph for the Macro dashboard pane: each seat, its prime gap, the 2030 objective
const issSg = i => SGN.group(i.cases || []);
function issuesMini(w, h) {
  const rows = SEATS7.map(s => [s, primeGap(s)]), dy = (h - 20) / rows.length, mx = Math.max(1, ...rows.map(r => r[1] ? r[1].annual : 0)), th = p => 3 + Math.min(dy * .7, 34) * Math.sqrt((p.annual || 0) / mx), T = rows.reduce((a, r) => a + (r[1] ? th(r[1]) : 0), 0), GX = w - 96; let g = '', dots = '', o = h / 2 - T / 2;
  rows.forEach((r, i) => { const y = 14 + dy * (i + .5) - 4, p = r[1];
    if (p) { const t = th(p), y2 = o + t / 2; o += t; g += band(232, y, 296, y, t, t, SGN[issSg(p)][0], .32) + band(w - 206, y, GX, y2, t, t, SGN[issSg(p)][0], .22); dots += pulse(curve(w - 206, y, GX, y2), '#051C2C', 3, i * .4, 2.6); }
    const pt = p ? p.title.replace(/Capital to .*orbit/, 'Capital to launch') : '';
    g += `<g data-iss-seat="${r[0]}" style="cursor:pointer"><rect x="0" y="${y - dy / 2 + 1}" width="${w - 210}" height="${dy - 2}" fill="#fff" fill-opacity="0"/><text x="222" y="${y + 4}" text-anchor="end" font-size="12.5" fill="#051C2C" font-weight="600">${r[0]}</text>${p ? `<rect x="227" y="${y - th(p) / 2}" width="5" height="${th(p)}" fill="${SGN[issSg(p)][0]}"/><rect x="296" y="${y - th(p) / 2}" width="5" height="${th(p)}" fill="${SGN[issSg(p)][0]}"/><text x="310" y="${y - 1}" font-size="12.5" fill="#051C2C" font-weight="600">${esc(pt.length > 30 ? pt.slice(0, 29).trim() + '…' : pt)}</text><text x="310" y="${y + 13}" font-size="11" fill="#3E4A52">${p.cases.length ? 'C$' + p.annual.toFixed(0) + 'M a year' : 'not costed yet'}</text>` : `<text x="310" y="${y + 4}" font-size="12" fill="#9A9A9A">no open issue found by today's rules</text>`}</g>`; });
  g += `<rect x="${GX}" y="${h / 2 - T / 2}" width="6" height="${T}" fill="#47657A"/><text x="${GX + 14}" y="${h / 2 - 3}" font-size="12.5" font-weight="600" fill="#051C2C">Medium</text><text x="${GX + 14}" y="${h / 2 + 12}" font-size="12.5" font-weight="600" fill="#051C2C">Earth orbit</text><text x="${GX + 14}" y="${h / 2 + 27}" font-size="11.5" fill="#3E4A52">by 2030</text>` + dots;
  return `<svg width="${w}" height="${h}" style="display:block">${g}</svg>`;
}
function issuesView() {
  const all = issuesAll(), seat = ISS.seat, sel = all.find(i => i.id === ISS.sel) || (window.issuesTop && issuesTop(seat)) || (seat && primeGap(seat)) || all[0];
  const BN = { mlv: 'MLV', escpp: 'ESCP-P', tundra: 'NordSpace Tundra', wayfinder: 'NordSpace Wayfinder' }, bills = Object.keys(BN);
  const ex = extraH(), SP = 1 + ex / 640, sy = i => 100 + i * 96 * SP, iy = i => 80 + i * (600 * SP / Math.max(1, all.length - 1)), by = i => 170 + i * 150 * SP;
  const short = (s, n) => s.length > n ? CUT(s, n) : s, two = (s, n) => { if (s.length <= n) return [s]; const i = s.lastIndexOf(' ', n); return [s.slice(0, i), short(s.slice(i + 1), n)]; };
  const hd = (x, t) => `<text x="${x}" y="38" font-size="12.5" font-weight="600" fill="#3E4A52" text-anchor="middle">${t}</text>`, mx = Math.max(1, ...all.map(i => i.annual)), bh = it => 4 + 32 * Math.sqrt((it.annual || 0) / mx), so = {}, bo = {};
  let g = `<text x="470" y="16" font-size="14" font-weight="600" fill="#051C2C" text-anchor="middle">Every lens holds something the launch is waiting on</text>` + hd(200, 'Lens that owns it') + hd(580, 'Open issue') + hd(880, 'Programme it holds up'), dots = '';
  const sh = s => issuesFor(s).reduce((a, i) => a + bh(i), 0), bw = (it, b) => 2 + (bh(it) - 2) * Math.min(1, it.bills[b] / (it.annual || 1)), bt = b => all.reduce((a, it) => a + (it.bills[b] ? bw(it, b) : 0), 0);
  all.forEach((it, i) => { const si = SEATS7.indexOf(it.seat), on = it === sel, dim = seat && it.seat !== seat && !on, h = bh(it), y1 = sy(si) - sh(it.seat) / 2 + (so[si] = (so[si] || 0) + h) - h / 2;
    g += `<g opacity="${dim ? .3 : 1}">${band(241, y1, 452, iy(i), h, h, on ? '#051C2C' : '#D5DDE6', on ? .5 : .55)}</g>`; if (on) dots += pulse(curve(241, y1, 452, iy(i)), '#051C2C', 3, 0, 3);
    bills.forEach((b, bi) => { if (!it.bills[b]) return; const w = bw(it, b), y2 = by(bi) - bt(b) / 2 + (bo[b] = (bo[b] || 0) + w) - w / 2; g += `<g opacity="${dim ? .25 : 1}">${band(706, iy(i), 838, y2, w, w, on ? '#051C2C' : '#E2DED3', on ? .5 : .4)}</g>`; if (on) dots += pulse(curve(706, iy(i), 838, y2), '#051C2C', 2.4, 1 + bi * .3, 3); }); });
  SEATS7.forEach((s, i) => { const n = issuesFor(s).length, h = Math.max(6, sh(s)), t = two(s, 24), y0 = sy(i) - (t.length - 1) * 8; g += `<g data-iss-seat="${s}" style="cursor:pointer"><rect x="20" y="${sy(i) - 34}" width="222" height="68" fill="#fff" fill-opacity="0"/><rect x="235" y="${sy(i) - h / 2}" width="6" height="${h}" fill="${s === seat ? '#051C2C' : '#051C2C'}"/>${t.map((x, k) => `<text x="225" y="${y0 + k * 16 - 2}" text-anchor="end" font-size="13" font-weight="600" fill="#051C2C">${esc(x)}</text>`).join('')}<text x="225" y="${y0 + t.length * 16 - 2}" text-anchor="end" font-size="11.5" fill="#3E4A52">${n ? n + ' open issue' + (n > 1 ? 's' : '') : 'none found today'}</text></g>`; });
  all.forEach((it, i) => { const on = it === sel, dim = seat && it.seat !== seat && !on, y = iy(i), h = bh(it);
    g += `<g data-iss="${it.id}" style="cursor:pointer" opacity="${dim ? .35 : 1}"><rect x="452" y="${y - 22}" width="254" height="44" fill="${on ? '#F4F2ED' : '#fff'}"/><rect x="452" y="${y - h / 2}" width="5" height="${h}" fill="${on ? '#051C2C' : '#051C2C'}"/><rect x="701" y="${y - h / 2}" width="5" height="${h}" fill="#47657A"/><text x="468" y="${y - 2}" font-size="13" font-weight="600" fill="${on ? '#051C2C' : '#051C2C'}">${esc(short(it.title, 32))}</text><text x="468" y="${y + 14}" font-size="11.5" fill="#3E4A52">${it.cases.length ? it.cases.length + (it.cases.length > 1 ? ' cases' : ' case') + ' · C$' + it.annual.toFixed(1) + 'M a year' : 'no case yet, see the note'}</text></g>`; });
  bills.forEach((b, bi) => { const h = Math.max(6, bt(b)); g += `<rect x="838" y="${by(bi) - h / 2}" width="6" height="${h}" fill="#47657A"/><text x="854" y="${by(bi) - 1}" font-size="13" font-weight="600" fill="#051C2C">${BN[b]}</text><text x="854" y="${by(bi) + 15}" font-size="11.5" fill="#3E4A52">${ENG.fmt(PD.bills[b].top)}</text>`; });
  g += dots + credit(1020, 756 + ex);
  const tot = ENG.cases.reduce((a, r) => a + r.annual, 0), big = all[0], rows = SGN.rank(sel.cases).slice(0, 6).map(x => `<div data-case="${x.l.id}" style="padding:7px 18px;cursor:pointer;line-height:1.25;border-bottom:1px solid #F4F2ED"><b style="font-weight:600;color:#051C2C;font-size:12.5px">${short(x.l.n, 44)}</b><br><span style="font-size:11.5px;color:#3E4A52">${x.call[0]} · ${x.bill.name} · C$${x.annual.toFixed(1)}M a year</span></div>`).join('');
  const board = SEAT_ROUTE[sel.seat], isObj = REG.o.some(o => o.id === sel.id);
  window.LIVE = 1;
  const h = `${topbar('Home', seat || undefined)}
  <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:12px;padding:0 20px;border-bottom:1px solid #DAD5C8"><b class="h" style="font-size:17px">${seat ? `${seat}: ${issuesFor(seat).length ? 'the prime gap is ' + (primeGap(seat).id === 'gov:law' ? 'the ' + primeGap(seat).title : primeGap(seat).title.toLowerCase()) : 'no open issue found by today’s rules'}.` : (z => `${ENG.cases.length} decisions hold up the launch. ${z[0]} acts first, with ${z[1]}.`)(Object.entries(ENG.cases.reduce((a, r) => { a[r.seat] = (a[r.seat] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1])[0])}</b><span style="flex:1"></span>${seat ? '<span class="btn gh" data-iss-seat="">All lenses</span>' : ''}${fedchip('Pharos public node')}</div>
  <div class="pane" style="left:0;top:110px;width:1040px;bottom:26px;border-top:0">${issuesTree(seat, sel, 726 + ex)}<div style="position:absolute;left:20px;bottom:8px;font-size:12px;color:#3E4A52">Most urgent first. One decision can sit under two issues; all of them together hold C$${tot >= 1000 ? (tot / 1000).toFixed(1) + "B" : tot.toFixed(0) + "M"} a year.</div></div>
  <div class="pane vr" style="left:1040px;top:110px;width:400px;bottom:26px;border-top:0;overflow:hidden">${issueSide(sel)}</div>
  ${foot(21, 'Open issues by lens', 'RFI 2.2(c) sensing, 2.2(e) mitigation options, Annex A Q1 overview, Q5 Annex B risks, Q10 dashboards by role')}`;
  window.LIVE = 0; return h;
}
HOOKS.push((ev, q) => { let n;
  if ((n = q('[data-iss-obj]'))) { window.OBJ = window.OBJ || {}; OBJ.id = n.dataset.issObj; go('object'); return true; }
  if ((n = q('[data-iss]'))) { ISS.sel = n.dataset.iss; go('issues'); return true; }
  if ((n = q('[data-iss-seat]'))) { ISS.seat = n.dataset.issSeat || null; ISS.sel = null; go('issues'); return true; }
  return false; });
