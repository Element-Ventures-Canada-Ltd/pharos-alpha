/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// PHAROS Public Beta 1.0 Products: discover and install. Everything is derived from PD, ENG, REG, TRADE, CAP and FCD.
window.PRD = window.PRD || { sel: 'sb:training', fams: {}, bill: null, pub: [], inst: {}, n: 0 };
(function () {
  const NAVY = '#051C2C', BLUE = '#051C2C', PALE = '#E8F1FD', SLATE = '#4D4D4D';
  const SHORT = { 'Foreign ownership, control and influence': 'Foreign ownership and control', 'Technology and cyber': 'Technology and cyber', 'Manufacturing and supply': 'Manufacturing and supply' };
  const fshort = f => SHORT[f] || f;
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  const wrap = (s, n, k = 2) => { const w = s.split(' '), out = []; let cur = ''; w.forEach(x => { if ((cur + ' ' + x).trim().length > n && cur) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }); if (cur) out.push(cur); if (out.length > k) { const r = out.slice(0, k); r[k - 1] = cut(out.slice(k - 1).join(' '), n); return r; } return out; };
  const num = x => Number(x).toLocaleString('en-CA');
  const BOARDS = [
    ['training', 'Workforce accreditation', 'Workforce accreditation and simulation (E-File): 22 launch occupations, competencies, scenarios', ['reg'], ['Human capital and IP']],
    ['cyber', 'Space cyber security', 'Space cyber security: mission assurance, ground segment, recovery from compromise; a cyber range cuts workforce-days lost to cyber events 36% (118,744 to 75,510 over 10 years, Rocks to Rockets 50 model)', ['reg'], ['Legal and regulatory', 'Operations and supply chain']],
    ['atlas', 'Sovereign Capability Atlas', 'Sovereign Capability Atlas: awards read by residency and by control', ['reg'], ['Governance and project management', 'Legal and regulatory']],
    ['blacksheep', 'Black Sheep plant', 'Black Sheep plant: printed turbopump, lights-out (scenario)', ['bills', 'cap'], ['Capital and commercial', 'Operations and supply chain']],
    ['legal', 'Laws and permits', 'Laws linked to the matters, organizations and parts they touch', ['reg', 'rules'], ['Legal and regulatory']],
    ['science', 'Technology readiness', 'Seven technologies against the test each one still needs', ['bills', 'reg'], ['Science and engineering']],
    ['stake', 'Stakeholders', 'Who decides, who buys and who holds the work', ['reg'], ['Governance and project management']],
    ['ops', 'Operations and supply chain', 'Operations and supply chain board', ['bills', 'rules'], ['Operations and supply chain']],
    ['cfo', 'CFO board', 'CFO board', ['bills'], ['Capital and commercial']],
    ['capital', 'Capital to first orbit', 'Capital to first orbit', ['cap', 'reg', 'fcd'], ['Capital and commercial']],
    ['trade', 'Trade and cooperation', 'Trade and cooperation board', ['bills', 'reg', 'trade'], ['Trade and cooperation']],
    ['forecast', 'Funding forecast', 'Funding forecast', ['fcd'], ['Governance and project management']],
    ['issues', 'Open issues by seat', 'Open issues by seat', ['bills', 'reg', 'cap', 'rules'], null],
    ['galaxy', 'Galaxy', 'Galaxy, supply chain', ['bills', 'reg'], ['Macro view, all seats']],
    ['watchtower', 'Watchtower', 'Watchtower', ['rules'], ['Macro view, all seats']]];
  const MACRO = 'Macro view, all seats';
  const mode = (a, d) => { const m = {}; a.forEach(x => x && (m[x] = (m[x] || 0) + 1)); const k = Object.keys(m).sort((p, q) => m[q] - m[p])[0]; return k || d; };

  function model() {
    const E = ENG, fams = [];
    E.rules.forEach(r => { let f = fams.find(x => x.name === r.fam); if (!f) fams.push(f = { name: r.fam, rules: [] }); f.rules.push(r); });
    const ruleRuns = r => E.runs.filter(x => x.rs.some(y => y.id === r.id));
    fams.forEach(f => {
      f.id = 'rp:' + f.name; f.kind = 'rp';
      f.items = f.rules.map(r => { const rr = ruleRuns(r); return { r, flagged: rr.length, seat: r.seat || mode(rr.map(x => x.seat), null) }; });
      const ids = {}; f.items.forEach(i => ruleRuns(i.r).forEach(x => ids[x.l.id] = 1)); f.flagged = Object.keys(ids).length;
      f.seats = [...new Set(f.items.map(i => i.seat).filter(Boolean))];
    });
    const regT = {}; REG.o.forEach(o => regT[o.t] = (regT[o.t] || 0) + 1);
    const regTop = Object.entries(regT).sort((a, b) => b[1] - a[1]);
    const bills = Object.values(PD.bills);
    const data = bills.map(b => ({ id: 'dp:' + b.id, key: 'bills', kind: 'dp', bill: b, name: (b.product || b.name) + ', ' + num(b.lines.length) + ' lines', title: 'Bill of materials: ' + (b.product || b.name) }));
    data.push({ id: 'dp:reg', key: 'reg', kind: 'dp', name: 'Registry, ' + num(REG.o.length) + ' objects', title: 'Registry of objects and links' });
    data.push({ id: 'dp:trade', key: 'trade', kind: 'dp', name: 'Trade data, ' + num(TRADE.lines.length) + ' lines', title: 'Trade data' });
    data.push({ id: 'dp:cap', key: 'cap', kind: 'dp', name: 'Capital model, ' + CAP.stages.length + ' stages', title: 'Capital model' });
    data.push({ id: 'dp:fcd', key: 'fcd', kind: 'dp', name: 'Forecast calls, ' + FCD.calls.length, title: 'Funding forecast data' });
    const boards = BOARDS.map(b => ({ id: 'sb:' + b[0], kind: 'sb', route: b[0], name: b[1], title: b[2], reads: b[3], seats: b[4] || [...new Set(E.runs.map(x => x.seat).filter(Boolean))] }));
    return { fams, boards, data, regTop, regT, bills };
  }
  function readNode(M, k) {
    const E = ENG, tl = M.bills.reduce((a, b) => a + b.lines.length, 0);
    return ({
      bills: { t: '4 bills, ' + num(tl) + ' lines', sub: M.bills.map(b => b.name).join(', '), i: 'part', dp: M.data.filter(d => d.key === 'bills').map(d => d.id) },
      reg: { t: 'Registry, ' + num(REG.o.length) + ' objects', sub: num(REG.l.length) + ' links between them', i: 'company', dp: ['dp:reg'] },
      trade: { t: 'Trade data', sub: num(TRADE.lines.length) + ' lines, ' + num(TRADE.n.length) + ' products, ' + Object.keys(TRADE.cty).length + ' countries', i: 'db', dp: ['dp:trade'] },
      cap: { t: 'Capital model', sub: CAP.stages.length + ' stages, ' + CAP.fidLines.length + ' fidelity lines', i: 'money', dp: ['dp:cap'] },
      fcd: { t: 'Forecast calls', sub: FCD.calls.length + ' calls on file', i: 'bolt', dp: ['dp:fcd'] },
      rules: { t: 'Rule results', sub: E.flagged + ' of ' + E.screened + ' lines flagged', i: 'rule', dp: [] }
    })[k];
  }
  const hot = (to, g) => to ? `<g data-${to[0].replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${esc(to[1])}" style="cursor:pointer">${g}</g>` : g;
  function all(M) { return [].concat(M.fams, M.boards, M.data, PRD.pub); }
  const find = (M, id) => all(M).find(p => p.id === id) || M.fams[0];
  const isInst = p => p.kind === 'pp' ? !!PRD.inst[p.id] : true;

  // what a product brings: list of {t, sub, i, seats}, seats list, board names
  function capRules(a) { if (a.length <= 5) return a; const r = a.slice(0, 5), more = a.slice(5); r.push({ t: 'and ' + more.length + ' more rules', to: ['go', 'rules'], sub: more.reduce((x, y) => x + parseInt(y.sub), 0) + ' lines flagged by them', i: 'rule', seats: [...new Set(more.flatMap(m => m.seats))] }); return r; }
  function brings(M, p) {
    const E = ENG;
    if (p.kind === 'rp') {
      const b = capRules(p.items.map(i => ({ t: i.r.name, to: ['pathRule', i.r.id], sub: i.flagged + ' of ' + E.screened + ' lines flagged', i: 'rule', seats: i.seat ? [i.seat] : [] })));
      return { head: 'Rules and data it brings', it: b.concat([{ t: 'Screens ' + E.screened + ' bill lines', to: ['pathWatch', p.items[0].r.id], sub: p.flagged + ' lines flagged by this family', i: 'db', seats: p.seats }]), out: p.seats, outHead: 'Seats that own it', noSeat: p.items.filter(i => !i.seat).length };
    }
    if (p.kind === 'pp') {
      const b = capRules(p.items.map(i => ({ t: i.r.name, to: ['pathRule', i.r.id], sub: i.flagged + ' lines flagged on ' + p.bill.name, i: 'rule', seats: i.seat ? [i.seat] : [] })));
      return { head: 'Rules and data it brings', it: b.concat([{ t: p.bill.name + ' bill, ' + num(p.bill.lines.length) + ' lines', to: ['opsBillGo', p.bill.id], sub: p.flagged + ' lines flagged by these rules', i: 'part', seats: p.seats }]), out: p.seats, outHead: 'Seats that would use it', noSeat: 0 };
    }
    if (p.kind === 'sb') {
      const rn = p.reads.map(k => Object.assign({ seats: [], to: k === 'rules' ? ['go', 'rules'] : ['prd', readNode(M, k).dp[0]] }, readNode(M, k)));
      return { head: 'Data it reads', it: [{ t: 'Screen: ' + p.title, to: ['go', p.route], sub: 'opens at its own route', i: 'eye', seats: p.seats }].concat(rn), out: p.seats, outHead: 'Seats that use it' };
    }
    // data pack
    const rd = M.boards.filter(b => b.reads.includes(p.key));
    let it;
    if (p.key === 'bills') { const b = p.bill, fl = E.runs.filter(r => r.bill.id === b.id).length; it = [{ t: num(b.lines.length) + ' lines in the bill', sub: 'bill value ' + E.fmt(b.top), i: 'part' }, { t: fl + ' lines flagged', sub: 'by ' + E.rules.length + ' rules in ' + M.fams.length + ' families', i: 'rule' }]; }
    else if (p.key === 'reg') it = M.regTop.slice(0, 5).map(x => ({ t: num(x[1]) + ' ' + (x[0] === 'company' ? 'companies' : x[0]), sub: 'objects of this type', i: x[0] === 'company' ? 'company' : x[0] === 'part' ? 'part' : x[0] === 'person' ? 'person' : 'db' })).concat([{ t: 'and ' + (M.regTop.length - 5) + ' more types', sub: num(REG.l.length) + ' links in all', i: 'db' }]);
    else if (p.key === 'trade') it = [{ t: num(TRADE.lines.length) + ' bill lines mapped', sub: 'to product classes', i: 'part' }, { t: num(TRADE.n.length) + ' products', sub: 'year ' + TRADE.meta.year, i: 'db' }, { t: Object.keys(TRADE.cty).length + ' countries', sub: 'Canada imports by partner', i: 'agency' }];
    else if (p.key === 'cap') it = [{ t: CAP.stages.length + ' stages', sub: 'to ' + cut(CAP.object.replace(/^Programme: /, ''), 30), i: 'system' }, { t: CAP.fidLines.length + ' fidelity lines', sub: 'as at ' + CAP.asat, i: 'money' }];
    else it = [{ t: FCD.calls.length + ' forecast calls', sub: 'graded each quarter', i: 'bolt' }, { t: FCD.years.length + ' years in view', sub: String(FCD.years[0]) + ' to ' + FCD.years[FCD.years.length - 1], i: 'db' }];
    const dest = p.key === 'bills' ? ['opsBillGo', p.bill.id] : ['go', { reg: 'constellation', trade: 'trade', cap: 'capital', fcd: 'forecast' }[p.key]];
    return { head: 'What it holds', it: it.map(x => Object.assign({ seats: [], to: dest }, x)), out: rd.map(b => b.name), outTo: rd.map(b => ['prd', b.id]), outHead: 'Seat boards that read it', boards: true, noSeat: 0 };
  }
  function related(M, p) {
    if (p.kind === 'sb') return p.reads.flatMap(k => M.data.filter(d => d.key === k).map(d => d.id));
    if (p.kind === 'dp') return M.boards.filter(b => b.reads.includes(p.key)).map(b => b.id);
    if (p.kind === 'pp') return M.fams.filter(f => p.fams.includes(f.name)).map(f => f.id).concat('dp:' + p.bill.id);
    return [];
  }
  const KIND = { rp: 'Rule pack', sb: 'Seat board', dp: 'Data pack', pp: 'Partner product' };

  function view() {
    const M = model(), E = ENG, seat = window.SEAT || 'Macro view, all seats';
    const p = find(M, PRD.sel); if (PRD.sel !== p.id) PRD.sel = p.id;
    const rel = related(M, p), B = brings(M, p), pubN = PRD.pub.length;
    const instN = M.fams.length + M.boards.length + M.data.length + PRD.pub.filter(isInst).length;
    const total = M.fams.length + M.boards.length + M.data.length + pubN;
    // finding
    const find1 = `${instN} products are installed in this instance: ${M.fams.length} rule packs that screen ${E.screened} bill lines, ${M.boards.length} seat boards and ${M.data.length} data packs. All are published by Pharos${pubN ? '; ' + pubN + ' outside ' + (pubN === 1 ? 'product was' : 'products were') + ' published this session and ' + (pubN === 1 ? 'is' : 'are') + ' not reviewed by Pharos' : '; no outside firm has published yet'}.`;
    // ---------- left: catalogue map
    const rowY = i => 54 + i * 30;
    let g = '';
    const hit = (id, x, y, w, inner) => `<g data-prd="${id}" style="cursor:pointer"><rect x="${x}" y="${y - 14}" width="${w}" height="28" rx="6" fill="${PRD.sel === id ? PALE : rel.includes(id) ? '#F3F7FE' : 'transparent'}" ${PRD.sel === id ? `stroke="${BLUE}" stroke-width="1.4"` : ''}/>${inner}</g>`;
    const nodeRow = (p2, x, y, w, i, o = {}) => hit(p2.id, x - 12, y, w, N(x + 2, y, Object.assign({ col: NAVY, i, s: 20, t: [cut(o.label || p2.name, o.n || 29)], side: 'r', fs: 11.5 }, o.n2 || {})));
    const head = (x, y, t, n) => `<text x="${x}" y="${y}" class="l" font-size="11" fill="${SLATE}" font-weight="600" letter-spacing=".8">${t.toUpperCase()} · ${n}</text><line x1="${x}" y1="${y + 8}" x2="${x + 190}" y2="${y + 8}" stroke="#D9D9D9"/>`;
    g += head(22, 26, 'Rule packs', M.fams.length);
    M.fams.forEach((f, i) => g += nodeRow(f, 30, rowY(i), 196, 'rule', { label: fshort(f.name) }));
    const py = rowY(M.fams.length) + 20;
    g += head(22, py, 'Published by outside firms', pubN);
    if (!pubN) g += `<text x="22" y="${py + 28}" font-size="11.5" fill="${SLATE}">None yet.</text><text x="22" y="${py + 44}" font-size="11.5" fill="${SLATE}">Publish one on the right.</text>`;
    PRD.pub.slice(0, 5).forEach((q, i) => g += hit(q.id, 18, py + 32 + i * 30, 196, N(32, py + 32 + i * 30, { c: isInst(q) ? undefined : 'un', col: isInst(q) ? SLATE : undefined, i: 'rule', s: 20, t: [cut(q.short, 28)], side: 'r', fs: 11.5 })));
    if (pubN > 5) g += `<text x="22" y="${py + 32 + 5 * 30 + 4}" font-size="11.5" fill="${SLATE}">and ${pubN - 5} more</text>`;
    // boards sit under the seat that uses them, in the order of the seat switch; the acting seat comes first and boards for everyone come last
    const ORDER = ['Operations and supply chain', 'Capital and commercial', 'Governance and project management', 'Science and engineering', 'Legal and regulatory', 'Trade and cooperation', 'Human capital and IP'], mineS = ORDER.includes(seat) ? seat : null;
    g += head(226, 26, 'Seat boards', M.boards.length); let by = 50;
    (mineS ? [mineS] : []).concat(ORDER.filter(s => s !== mineS), 'Every seat').forEach(s => { const L = M.boards.filter(b => (b.route !== 'issues' && ORDER.includes(b.seats[0]) ? b.seats[0] : 'Every seat') === s); if (!L.length) return;
      g += `<text data-prd-seat x="226" y="${by}" font-size="12" font-weight="600" fill="${s === mineS ? BLUE : SLATE}">${s.replace(' and project management', '')}${s === mineS ? ', your seat' : ''}</text>`; by += 19;
      L.forEach(b => { g += nodeRow(b, 234, by, 196, b.route === 'galaxy' ? 'mission' : b.route === 'watchtower' ? 'eye' : b.route === 'capital' || b.route === 'cfo' ? 'money' : 'system', { n: 27 }); by += 27; }); by += 9; });
    const dy = by + 14;
    g += head(226, dy, 'Data packs', M.data.length);
    M.data.forEach((d, i) => g += nodeRow(d, 234, dy + 28 + i * 28, 196, d.key === 'bills' ? 'part' : d.key === 'reg' ? 'company' : d.key === 'cap' ? 'money' : d.key === 'fcd' ? 'bolt' : 'db', { n: 29 }));
    const ly = Math.max(740, dy + 28 + M.data.length * 28 + 14);
    g += `<g transform="translate(22,${ly})"><rect x="0" y="-9" width="10" height="10" rx="2.5" fill="#8FB0FF"/><text x="16" y="0" font-size="11" fill="${SLATE}">published by Pharos, installed</text><rect x="206" y="-9" width="10" height="10" rx="2.5" fill="#fff" stroke="#9A9A9A" stroke-dasharray="2 2"/><text x="222" y="0" font-size="11" fill="${SLATE}">outside firm, not installed</text></g>`;
    const left = `<div class="pane" style="left:0;top:110px;width:430px;bottom:26px;border-top:0;overflow:auto"><div class="ph"><span class="h">Catalogue</span><span style="font-size:12px;color:${SLATE}">${total} products, grouped by kind</span></div><svg width="430" height="${ly + 16}" style="display:block">${g}</svg></div>`;
    // ---------- middle: selected product page
    const rows = B.it.length, pitch = Math.min(64, 380 / Math.max(rows, 1)), y0 = Math.max(52, 200 - (rows - 1) * pitch / 2), midY = y0 + (rows - 1) * pitch / 2;
    const outs = B.out.length ? B.out : [], op = Math.min(78, 360 / Math.max(outs.length, 1)), oy0 = midY - (outs.length - 1) * op / 2;
    let h = `<text x="50" y="18" text-anchor="middle" class="l" font-size="10.5" fill="${SLATE}">Product</text><text x="205" y="18" class="l" font-size="10.5" fill="${SLATE}">${B.head}</text><text x="490" y="18" class="l" font-size="10.5" fill="${SLATE}">${B.outHead}</text>`;
    const pos = {}; outs.forEach((s, i) => pos[s] = oy0 + i * op);
    B.it.forEach((x, i) => { const y = y0 + i * pitch; h += L(66, midY, 190, y, { col: BLUE, w: 1.6 }); (x.seats || []).forEach(s => { if (pos[s] !== undefined) h += L(410, y, 474, pos[s], { dash: 0, w: 1 }); }); });
    B.it.forEach((x, i) => { const y = y0 + i * pitch; h += hot(x.to, N(205, y, { col: NAVY, i: x.i, s: 26, t: wrap(x.t, 31), side: 'r', fs: 11.5, sub: cut(x.sub, 34) })); });
    outs.forEach((s, i) => { const y = oy0 + i * op; h += hot(B.outTo ? B.outTo[i] : ['seatTile', s], N(490, y, { col: BLUE, i: B.boards ? 'system' : 'person', s: 30, t: wrap(s, 18, 3), side: 'r', fs: 11.5 })); });
    if (!outs.length) h += `<text x="490" y="${midY}" font-size="11.5" fill="${SLATE}">No seat is named for it.</text>`;
    h += `<g data-popen="${p.id}" style="cursor:pointer">` + N(50, midY, { col: p.kind === 'pp' ? '#6B6B6B' : NAVY, c: p.kind === 'pp' && !isInst(p) ? 'un' : undefined, i: p.kind === 'rp' || p.kind === 'pp' ? 'rule' : p.kind === 'sb' ? 'system' : 'db', s: 40, halo: 1, t: [], side: 'b' }) + '</g>';
    const svgH = Math.max(y0 + (rows - 1) * pitch + 50, 400);
    const inst = isInst(p), partner = p.kind === 'pp';
    const desc = p.kind === 'rp' ? `${p.rules.length} rule${p.rules.length === 1 ? ' that screens' : 's that screen'} ${E.screened} bill lines and flag ${p.flagged}. ${p.seats.length ? 'Owned by ' + p.seats.join(' and ') + '.' : ''}`
      : p.kind === 'sb' ? `Opens the ${p.title} screen. It reads ${p.reads.map(k => readNode(M, k).t.toLowerCase()).join(', ')}.`
      : p.kind === 'dp' ? `Data on file in this instance: ${B.it.map(x => x.t).slice(0, 3).join(', ')}.`
      : `A screen of ${p.fams.map(fshort).join(', ')} on the ${p.bill.name} bill. It flags ${p.flagged} lines. Published by an outside firm, entered by ${p.by}; not reviewed by Pharos.`;
    const unc = B.noSeat ? `${B.noSeat} of its rules ${B.noSeat === 1 ? 'has' : 'have'} no owning seat on file; the cases they raise go to the seat on the case.` : (p.kind === 'dp' || p.kind === 'sb' ? 'Version history and install counts are not in the data yet.' : '');
    const btn = partner ? `<span class="btn ${inst ? 'gh' : ''}" data-pinst="${p.id}">${inst ? 'Remove' : 'Install'}</span>` : `<span class="chip" style="background:#F0F0F0;color:${SLATE}">✓ Installed</span>`;
    const mid = `<div class="pane vr" style="left:430px;top:110px;width:640px;bottom:26px;border-top:0"><div class="ph"><span class="h">${KIND[p.kind]}</span><span style="font-size:12px;color:${SLATE}">what it installs and who uses it</span></div>
      <div style="padding:14px 22px 0"><div style="display:flex;align-items:center;gap:12px"><b class="h" style="font-size:21px;line-height:1.2;flex:1">${esc(p.kind === 'rp' ? fshort(p.name) + ' rules' : p.kind === 'pp' ? p.name : p.title || p.name)}</b>${btn}<span class="btn" data-popen="${p.id}">Open</span></div>
      <div style="margin:5px 0 4px;font-size:12px;color:${SLATE};display:flex;gap:8px;align-items:center">Published by ${partner ? 'an outside firm' : '<b style="color:#051C2C">Pharos</b>'} ${partner ? `<span class="chip" style="background:#FFF4D6;color:#6B4A00">not reviewed by Pharos</span>` : ''} ${inst ? '<span class="chip c-clr">installed</span>' : '<span class="chip" style="background:#F0F0F0;color:#4D4D4D">not installed</span>'}</div>
      <div style="font-size:13.5px;color:#051C2C;line-height:1.45;max-width:590px">${esc(desc)}</div></div>
      <svg width="640" height="${svgH}" style="display:block;margin-top:8px">${h}</svg>
      <div style="padding:2px 22px;font-size:12px;color:${SLATE};line-height:1.4">${esc(unc)}</div></div>`;
    // ---------- right: publish
    const famChip = f => { const on = PRD.fams[f.name]; return `<span data-pfam="${esc(f.name)}" style="cursor:pointer;display:inline-flex;margin:0 6px 6px 0;padding:4px 9px;border-radius:14px;font-size:12px;font-weight:600;border:1px solid ${on ? BLUE : '#D9D9D9'};background:${on ? '#C9D6FF' : '#fff'};color:${on ? '#051C2C' : NAVY}">${esc(fshort(f.name))}</span>`; };
    const billChip = b => { const on = PRD.bill === b.id; return `<span data-pbill="${b.id}" style="cursor:pointer;display:inline-flex;margin:0 6px 6px 0;padding:4px 9px;border-radius:14px;font-size:12px;font-weight:600;border:1px solid ${on ? BLUE : '#D9D9D9'};background:${on ? '#C9D6FF' : '#fff'};color:${on ? '#051C2C' : NAVY}">${esc(b.name)}</span>`; };
    const pf = M.fams.filter(f => PRD.fams[f.name]), pb = PD.bills[PRD.bill], ready = pf.length && pb;
    const gen = ready ? genName(pf, pb) : '';
    const right = `<div class="pane vr" style="left:1070px;top:110px;width:370px;bottom:26px;border-top:0"><div class="ph"><span class="h">Publish a product</span></div>
      <div style="padding:14px 20px"><div style="font-size:13.5px;color:#051C2C;line-height:1.45">Outside firms may publish a product here. ${pubN ? pubN + ' published this session, none reviewed by Pharos.' : 'No outside firm has published yet.'}</div>
      <div style="margin:12px 0 4px;font-size:12px;color:${SLATE}">Acting as <b style="color:#051C2C">${esc(seat)}</b></div>
      <div class="lab" style="margin:12px 0 6px">1. Pick one or more rule families</div>${M.fams.map(famChip).join('')}
      <div class="lab" style="margin:10px 0 6px">2. Pick one bill</div>${M.bills.map(billChip).join('')}
      <div class="lab" style="margin:10px 0 4px">3. Name, made from the picks</div><div style="font-size:13px;color:${ready ? '#051C2C' : '#9A9A9A'};min-height:36px;line-height:1.35;font-weight:600">${ready ? esc(gen) : 'Pick a family and a bill.'}</div>
      <div style="margin-top:12px;display:flex;gap:10px;align-items:center"><span class="btn" data-ppub="1" style="${ready ? '' : 'background:#D9D9D9;color:#6B6B6B;cursor:default'}">Publish</span><span style="font-size:11.5px;color:${SLATE};line-height:1.35">It appears in the catalogue at once, marked not reviewed by Pharos. Kept for this session only.</span></div></div></div>`;
    window.LIVE = 1;
    const out = `${topbar('Products')}
    <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;padding:0 24px;border-bottom:1px solid #D9D9D9;gap:18px"><div style="flex:none"><b class="h" style="font-size:17px">Discover and install PHAROS products</b></div><div style="font-size:13.5px;color:#051C2C;line-height:1.35">${esc(find1)}</div></div>
    ${left}${mid}${right}${foot(3, 'Products, discover and install', 'Annex A Q9 customisation, new feeds and defined metrics, RFI 2.2(f) refreshes, Q16 trainable AI')}`;
    window.LIVE = 0; return out;
  }
  function genName(pf, pb) {
    const n = pf.map(f => fshort(f.name)); const lead = n.length <= 2 ? n.join(' and ') : n[0] + ' and ' + (n.length - 1) + ' more families';
    return lead + ' screen for ' + pb.name;
  }
  window.productsView = view;
  HOOKS.push((ev, q) => {
    let n;
    if ((n = q('[data-prd]'))) { PRD.sel = n.dataset.prd; render(); return true; }
    if ((n = q('[data-pfam]'))) { const k = n.dataset.pfam; PRD.fams[k] = !PRD.fams[k]; render(); return true; }
    if ((n = q('[data-pbill]'))) { PRD.bill = PRD.bill === n.dataset.pbill ? null : n.dataset.pbill; render(); return true; }
    if ((n = q('[data-pinst]'))) { const id = n.dataset.pinst; PRD.inst[id] = !PRD.inst[id]; toast(PRD.inst[id] ? 'Installed. Not reviewed by Pharos.' : 'Removed from this instance.'); render(); return true; }
    if (q('[data-ppub]')) {
      const M = model(), pf = M.fams.filter(f => PRD.fams[f.name]), pb = PD.bills[PRD.bill];
      if (!pf.length || !pb) { toast('Pick at least one rule family and a bill first.'); return true; }
      const E = ENG, rules = pf.flatMap(f => f.rules), items = pf.flatMap(f => f.items), runs = E.runs.filter(r => r.bill.id === pb.id && r.rs.some(x => rules.some(y => y.id === x.id)));
      items.forEach(i => { i.flagged = E.runs.filter(r => r.bill.id === pb.id && r.rs.some(x => x.id === i.r.id)).length; });
      const q2 = { short: (pf.length <= 2 ? pf.map(f => fshort(f.name)).join(' + ') : pf.length + ' families') + ' · ' + pb.name, id: 'pp:' + (++PRD.n), kind: 'pp', name: genName(pf, pb), fams: pf.map(f => f.name), bill: pb, items: items.map(i => Object.assign({}, i)), flagged: new Set(runs.map(r => r.l.id)).size, seats: [...new Set([window.SEAT || 'Macro view, all seats'].concat(items.map(i => i.seat).filter(Boolean)))], by: window.SEAT || 'Macro view, all seats' };
      PRD.pub.push(q2); PRD.inst[q2.id] = false; PRD.sel = q2.id; PRD.fams = {}; PRD.bill = null; toast('Published. Marked not reviewed by Pharos.'); render(); return true;
    }
    if ((n = q('[data-popen]'))) {
      const M = model(), p = find(M, n.dataset.popen);
      if (p.kind === 'rp') { RR.id = p.items[0].r.id; go('rule'); }
      else if (p.kind === 'sb') go(p.route);
      else if (p.kind === 'pp') { if (!PRD.inst[p.id]) { toast('Install it first.'); return true; } window.OPS.bill = p.bill.id; window.OPS.sel = p.bill.lines[0].id; window.OPS.open = { [p.bill.lines[0].id]: 1 }; window.OPS.line = null; go('ops'); }
      else if (p.key === 'bills') { window.OPS.bill = p.bill.id; window.OPS.sel = p.bill.lines[0].id; window.OPS.open = { [p.bill.lines[0].id]: 1 }; window.OPS.line = null; go('ops'); }
      else go({ reg: 'galaxy', trade: 'trade', cap: 'capital', fcd: 'forecast' }[p.key]);
      return true;
    }
    return false;
  });
})();