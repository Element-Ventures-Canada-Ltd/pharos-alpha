/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Sources and federation, computed from the data on file. Public Beta 1.0
// State: window.FED = { dial: { group: 'nothing'|'measures'|'records' } } for the Canada Rocket Company node.
window.FED = window.FED || { dial: { name: 'measures', cost: 'measures', ctrl: 'measures', cand: 'measures', mix: 'nothing', lev: 'nothing', rules: 'measures' } };
const FX = (() => {
  let D = null;
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? (+m[3]) + ' ' + MO[+m[2] - 1] + ' ' + m[1] : (s ? String(s).slice(0, 4) : 'no date'); };
  const n0 = x => Math.round(x).toLocaleString('en-CA');
  const pc = x => (x * 100).toFixed(x < 0.1 ? 1 : 0) + '%';
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  const noEV = s => s.replace(/\bEV\b/g, 'Pharos');
  // Named source groups: each REG source string lands in one group.
  const DEPT = { 'department-national-defence': 'National Defence releases', 'air-force': 'National Defence releases', 'privy-council': 'Major Projects Office', 'natural-resources-canada': 'Natural Resources Canada', 'innovation-science-economic-development': 'Innovation, Science and Economic Development', 'space-agency': 'Canadian Space Agency' };
  function group(s) {
    if (/synthetic/i.test(s)) return 'Synthetic workforce dataset';
    if (/Atlas of Economic Complexity|Harvard Growth Lab/i.test(s)) return 'Harvard Atlas, trade by product';
    if (/search\.open\.canada\.ca\/contracts|proactive disclosure/i.test(s)) return 'Federal contracts over C$10,000';
    if (/search\.open\.canada\.ca/i.test(s)) return 'Open Government records';
    if (/SOI reference model|tp-mlv-ref|INFER_CRC_BOM|registry\.yaml|stress_mlv/i.test(s)) return 'Reference bills and models';
    if (/budget\.canada\.ca/i.test(s)) return 'Federal Budget 2026';
    if (/workforce|occupation|careers page|job board|COPS|OaSIS|roles file/i.test(s)) return 'Workforce data and job postings';
    if (/Element Ventures|\bEV\b|ev-operations/.test(s)) return 'Pharos research and intake';
    if (/ised-isde\.canada\.ca/i.test(s)) return 'Corporations Canada';
    if (/DRDC/.test(s)) return 'DRDC report';
    const m = /^https?:\/\/([^/]+)(\/[^?#]*)?/i.exec(s);
    if (m) {
      const host = m[1].replace(/^www\./, '');
      if (host === 'canada.ca') { const seg = ((m[2] || '').split('/')[2]) || ''; return DEPT[seg] || 'Government of Canada pages'; }
      return host;
    }
    return cut(noEV(s.split(/[,;(]/)[0].trim()), 34);
  }
  function data() {
    if (D) return D;
    const O = REG.o, groups = {};
    let unsourced = 0;
    O.forEach(o => {
      const ss = o.s || []; if (!ss.length) { unsourced++; return; }
      const seen = {}; ss.forEach(s => { const g = group(String(s)); if (seen[g]) return; seen[g] = 1; const G = groups[g] = groups[g] || { n: g, c: 0, a: '' }; G.c++; if (o.a && o.a > G.a) G.a = o.a; });
    });
    const gl = Object.values(groups).sort((a, b) => b.c - a.c);
    const types = {}; O.forEach(o => types[o.t] = (types[o.t] || 0) + 1);
    const tl = Object.entries(types).sort((a, b) => b[1] - a[1]);
    const synth = O.filter(o => (o.s || []).some(s => /synthetic/i.test(s))).length;
    const asOfMax = O.reduce((m, o) => o.a && o.a > m ? o.a : m, '');
    // bill lines per node; node ownership follows the instance mapping used across the app
    const OWN = { mlv: 'crc', escpp: 'dnd', tundra: 'nsv', wayfinder: 'nsv' };
    const lines = { crc: [], dnd: [], nsv: [] }, runs = { crc: [], dnd: [], nsv: [] };
    ENG.lines.forEach(l => lines[OWN[l.bill]] && lines[OWN[l.bill]].push(l));
    ENG.runs.forEach(r => runs[OWN[r.bill.id]] && runs[OWN[r.bill.id]].push(r));
    const fams = []; ENG.rules.forEach(r => { if (!fams.includes(r.fam)) fams.push(r.fam); });
    const hits = {}; Object.keys(runs).forEach(k => { const h = {}; runs[k].forEach(r => r.rs.forEach(x => h[x.fam] = (h[x.fam] || 0) + 1)); hits[k] = h; });
    const dnd = O.filter(o => o.m && o.m.dnd_cad);
    const dndCad = dnd.reduce((s, o) => s + o.m.dnd_cad, 0);
    const dndLatest = dnd.reduce((m, o) => (o.m.top || []).reduce((mm, t) => t[0] > mm ? t[0] : mm, m), '');
    return (D = { O, gl, tl, synth, unsourced, asOfMax, lines, runs, fams, hits, dnd, dndCad, dndLatest, OWN });
  }
  // Field groups on bill lines and what each dial position sends to the hub.
  const GROUPS = [
    { id: 'name', lab: 'Line name and place in the bill', f: ['name', 'parent'] },
    { id: 'cost', lab: 'Should-cost and range', f: ['cost', 'cost range'] },
    { id: 'ctrl', lab: 'Who controls the source', f: ['control'] },
    { id: 'cand', lab: 'Firms named on the line', f: ['named firms'] },
    { id: 'mix', lab: 'Cost make-up', f: ['cost make-up'] },
    { id: 'lev', lab: 'Levers on file', f: ['levers'] },
    { id: 'rules', lab: 'Rule results', f: ['rules fired'] }
  ];
  const KN = { ca: 'Canada', al: 'allied', us: 'United States', of: 'other foreign', un: 'not on record' };
  function measures(id, L, R) {
    const tot = L.reduce((s, l) => s + l.m, 0);
    if (id === 'name') { const g = L.filter(l => l.kind === 'good').length; return [['costed lines', n0(L.length)], ['goods / services', g + ' / ' + (L.length - g)]]; }
    if (id === 'cost') { const b = PD.bills.mlv, r = b.lines[0].c; return [['bill total', ENG.fmt(tot) + ' a flight'], ['range on file', r ? ENG.fmt(r[0]) + ' to ' + ENG.fmt(r[1]) : 'not on file']]; }
    if (id === 'ctrl') { const by = {}; L.forEach(l => by[l.k] = (by[l.k] || 0) + l.m); return ['ca', 'al', 'us', 'of', 'un'].map(k => ['cost, ' + KN[k], pc((by[k] || 0) / tot)]); }
    if (id === 'cand') { const names = {}; L.forEach(l => l.cd.forEach(c => { if (c[2] === 'company') names[c[0]] = 1; })); return [['lines naming a Canadian firm', n0(L.filter(l => l.cd.some(c => c[1] === 'ca' && c[2] === 'company')).length)], ['lines naming no firm', n0(L.filter(l => !l.cd.some(c => c[2] === 'company')).length)], ['distinct firms named', n0(Object.keys(names).length)]]; }
    if (id === 'mix') { const W = L.filter(l => l.b), w = W.reduce((s, l) => s + l.m, 0), av = k => W.reduce((s, l) => s + l.m * (l.b[k] || 0), 0) / (w || 1); return [['labour share, cost-weighted', pc(av('labour'))], ['test and inspection share', pc(av('test_qa'))]]; }
    if (id === 'lev') { const c = {}; L.forEach(l => (l.lv || []).forEach(v => c[v] = (c[v] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => ['lines with lever "' + e[0].toLowerCase() + '"', n0(e[1])]); }
    if (id === 'rules') { const h = {}; R.forEach(r => r.rs.forEach(x => h[x.fam] = (h[x.fam] || 0) + 1)); return Object.entries(h).sort((a, b) => b[1] - a[1]).map(e => ['hits, ' + e[0].toLowerCase(), n0(e[1])]); }
    return [];
  }
  function cell(id, l, R) {
    if (id === 'name') return cut(l.n, 30);
    if (id === 'cost') return ENG.fmt(l.m);
    if (id === 'ctrl') return KN[l.k];
    if (id === 'cand') { const c = l.cd.filter(x => x[2] === 'company'); return c.length ? cut(c[0][0], 18) + (c.length > 1 ? ' +' + (c.length - 1) : '') : 'no firm named'; }
    if (id === 'mix') return l.b ? 'labour ' + pc(l.b.labour || 0) : 'no make-up';
    if (id === 'lev') return (l.lv || []).length + ' levers';
    if (id === 'rules') { const r = R.find(x => x.l === l); return r ? r.rs.length + ' rule' + (r.rs.length > 1 ? 's' : '') : 'no rule'; }
    return '';
  }
  // What the hub receives from the Canada Rocket Company node at the current dial.
  function crossing() {
    const d = data(), L = d.lines.crc, R = d.runs.crc, dial = FED.dial;
    const rec = GROUPS.filter(g => dial[g.id] === 'records'), mea = GROUPS.filter(g => dial[g.id] === 'measures');
    const mv = []; mea.forEach(g => measures(g.id, L, R).forEach(m => mv.push([g.id].concat(m))));
    const fields = rec.reduce((s, g) => s + g.f.length, 0);
    const rows = rec.length ? L.slice().sort((a, b) => b.m - a.m) : [];
    return { L, R, rec, mea, mv, fields, rows, lines: rows.length };
  }
  return { data, GROUPS, measures, cell, crossing, fd, n0, pc, cut };
})();

function fedView() {
  const d = FX.data(), X = FX.crossing(), dial = FED.dial, fd = FX.fd, n0 = FX.n0, cut = FX.cut;
  const totCrc = X.L.reduce((s, l) => s + l.m, 0), caShare = X.L.filter(l => l.k === 'ca').reduce((s, l) => s + l.m, 0) / totCrc;
  const crcHits = Object.values(d.hits.crc).reduce((s, v) => s + v, 0), crcFams = Object.keys(d.hits.crc).length;
  // answer first
  let ans;
  if (X.lines) ans = `${n0(X.lines)} Canada Rocket Company bill lines cross to the hub with ${X.fields} field${X.fields === 1 ? '' : 's'} each, so the hub sees line-level rows, not only measures.`;
  else if (!X.mv.length) ans = `Nothing leaves the Canada Rocket Company node: all ${n0(X.L.length)} bill lines stay there, and the hub's combined picture rests on the DND and NordSpace measures only.`;
  else {
    const bits = [];
    if (dial.ctrl === 'measures') bits.push(`${FX.pc(caShare)} of the MLV bill cost is Canadian-controlled`);
    if (dial.rules === 'measures') bits.push(`the bill drew ${crcHits} rule hits across ${crcFams} Annex B families`);
    ans = `All ${n0(X.L.length)} Canada Rocket Company bill lines stay in its node; the hub still learns ${X.mv.length} measures${bits.length ? ', including that ' + bits.join(' and that ') : ''}.`;
  }
  // ---- left pane: sources feeding the public node
  const top = d.gl.slice(0, 10), rest = d.gl.slice(10);
  const restC = rest.reduce((s, g) => s + g.c, 0), restA = rest.reduce((m, g) => g.a > m ? g.a : m, '');
  const HUBY = 104; // centre of the public node, in the shared SVG band
  let gl = '';
  const rowY = i => 24 + i * 47;
  top.concat(rest.length ? [{ n: 'and ' + rest.length + ' more sources', c: restC, a: restA, more: 1 }] : []).forEach((g, i) => {
    const y = rowY(i);
    gl += L(266, y, 330, HUBY, { col: g.n === 'Synthetic workforce dataset' ? '#C9CED6' : '#AEB8C4', dash: g.n === 'Synthetic workforce dataset' || g.more });
    gl += `<rect x="18" y="${y - 14}" width="28" height="28" rx="7" fill="${g.more ? '#fff' : '#E8F1FD'}" ${g.more ? 'stroke="#9A9A9A" stroke-dasharray="3 3"' : ''}/>`;
    gl += `<g transform="translate(23,${y - 9}) scale(.9)"><path d="${IC.db}" fill="none" stroke="${g.more ? '#7A7A7A' : '#2251FF'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    gl += `<text x="56" y="${y - 2}" font-size="12.5" font-weight="600" fill="#051C2C">${esc(cut(g.n, 31))}</text>`;
    gl += `<text x="56" y="${y + 13}" font-size="11" fill="#4D4D4D">${n0(g.c)} records · latest ${fd(g.a)}${g.n === 'Synthetic workforce dataset' ? ' · synthetic' : ''}</text>`;
  });
  const leftNote = `${n0(d.synth)} records rest on a synthetic workforce dataset and are marked as such; ${n0(d.unsourced)} of ${n0(d.O.length)} registry records carry no source string yet. A record citing several sources counts once under each.`;

  // ---- middle pane: federation map
  const dash = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill || '#fff'}" stroke="#8FB0FF" stroke-dasharray="5 4" stroke-width="1.3"/>`;
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 11.5}" fill="${o.c || '#4D4D4D'}" font-weight="${o.b ? 600 : 500}"${o.a ? ` text-anchor="${o.a}"` : ''}>${esc(s)}</text>`;
  const T = window.TRADE, F = window.FCD;
  const tTypes = d.tl.slice(0, 2).map(t => n0(t[1]) + ' ' + (t[0] === 'company' ? 'companies' : t[0] === 'material/input' ? 'materials' : t[0] + 's')).join(', ');
  let g = '';
  // hub
  g += dash(18, 8, 318, 196, '#F7FAFF');
  g += `<g transform="translate(32,22)">${ico('db', '#2251FF', 18).replace('<svg', '<svg x="0" y="0"')}</g>`;
  g += tx(58, 36, 'Pharos public node', { fs: 14, b: 1, c: '#051C2C' });
  g += tx(58, 52, 'public records and Pharos analysis; the hub');
  g += tx(32, 78, `Registry: ${n0(d.O.length)} objects, ${n0(REG.l.length)} links`, { b: 1, c: '#051C2C' });
  g += tx(32, 93, cut(`${tTypes}, and ${d.tl.length - 2} more types`, 52));
  g += tx(32, 108, `as of ${fd(REG.as_of)}`);
  g += tx(32, 130, T ? `Trade: ${n0(T.codes.length)} product classes, ${T.lines.length} bill lines mapped` : 'Trade data not loaded on this page', { b: 1, c: '#051C2C' });
  g += tx(32, 145, T ? `Atlas trade year ${T.meta.year}` : '');
  g += tx(32, 167, F ? `Funding forecast: ${n0(F.meta.procurements)} procurements` : 'Funding forecast not loaded on this page', { b: 1, c: '#051C2C' });
  g += tx(32, 182, F ? `${F.d.length} domains, ${F.calls.length} named calls` : '');
  // firm nodes
  const NODES = [
    { k: 'crc', n: 'Canada Rocket Company node', y: 8, h: 124 },
    { k: 'dnd', n: 'DND node', y: 140, h: 124 },
    { k: 'nsv', n: 'NordSpace node', y: 272, h: 112 }
  ];
  const ctrlBar = (L, x, y, w) => { const by = {}, t = L.reduce((s, l) => s + l.m, 0); L.forEach(l => by[l.k] = (by[l.k] || 0) + l.m); let o = '', cx = x; ['ca', 'al', 'us', 'of', 'un'].forEach(k => { const ww = w * (by[k] || 0) / t; if (ww <= 0) return; o += `<rect x="${cx}" y="${y}" width="${Math.max(ww - 1, 0.5)}" height="7" fill="${k === 'un' ? '#fff' : C[k]}" ${k === 'un' ? 'stroke="#9A9A9A" stroke-dasharray="2 2" stroke-width=".8"' : ''}/>`; cx += ww; }); return o; };
  const sendLab = k => {
    if (k !== 'crc') { const f = Object.keys(d.hits[k]).length; return [f + ' measures', '0 lines']; }
    if (X.lines) return [n0(X.lines) + ' lines', X.fields + ' fields each'];
    return [X.mv.length ? X.mv.length + ' measures' : 'nothing', '0 lines'];
  };
  NODES.forEach(nd => {
    const x = 452, w = 254, Lk = d.lines[nd.k], gd = Lk.filter(l => l.kind === 'good').length, cy = nd.y + nd.h / 2, s = sendLab(nd.k);
    const live = nd.k !== 'crc' || X.mv.length || X.lines;
    g += L(336, nd.k === 'crc' ? 70 : nd.k === 'dnd' ? 106 : 142, x, cy, { col: nd.k === 'crc' && X.lines ? '#051C2C' : '#2251FF', w: nd.k === 'crc' && X.lines ? 2.6 : undefined, w: live ? 1.8 : 1, dash: !live });
    g += tx(396, (nd.k === 'crc' ? 70 : nd.k === 'dnd' ? 106 : 142) / 2 + cy / 2 - 6, s[0], { fs: 10.5, a: 'middle', c: '#051C2C', b: 1 }).replace('<text', '<text paint-order="stroke" stroke="#fff" stroke-width="3.5"');
    g += tx(396, (nd.k === 'crc' ? 70 : nd.k === 'dnd' ? 106 : 142) / 2 + cy / 2 + 7, s[1], { fs: 10.5, a: 'middle' }).replace('<text', '<text paint-order="stroke" stroke="#fff" stroke-width="3.5"');
    g += dash(x, nd.y, w, nd.h);
    g += `<g transform="translate(${x + 12},${nd.y + 12})">${ico('lock', '#2251FF', 15)}</g>`;
    g += tx(x + 34, nd.y + 25, nd.n, { fs: 13, b: 1, c: '#051C2C' });
    const bills = nd.k === 'crc' ? 'MLV bill' : nd.k === 'dnd' ? 'ESCP-P bill' : 'Tundra and Wayfinder bills';
    g += tx(x + 12, nd.y + 46, `${bills}: ${Lk.length} costed lines`, { b: 1, c: '#051C2C' });
    g += tx(x + 12, nd.y + 61, `${gd} goods, ${Lk.length - gd} services · as of ${fd(PD.as_of)}`);
    g += ctrlBar(Lk, x + 12, nd.y + 69, w - 24);
    if (nd.k === 'crc') { g += tx(x + 12, nd.y + 94, `${d.runs.crc.length} lines flagged by the rules, run here`); g += tx(x + 12, nd.y + 109, 'share dial set below, field by field'); }
    if (nd.k === 'dnd') { g += tx(x + 12, nd.y + 94, `awards to ${d.dnd.length} firms, ${ENG.fmt(d.dndCad / 1e6)}`); g += tx(x + 12, nd.y + 109, cut(`${REG.fc.length} planned calls, last award ${fd(d.dndLatest)}`, 44)); }
    if (nd.k === 'nsv') { g += tx(x + 12, nd.y + 94, `${d.runs.nsv.length} lines flagged by the rules, run here`); }
  });
  // rules travel down, updates screened
  g += `<g transform="translate(26,222)">${ico('rule', '#051C2C', 16)}</g>`;
  g += tx(50, 235, `${ENG.rules.length} rules go out to every node`, { b: 1, c: '#051C2C' });
  g += tx(50, 250, 'each node runs them on its own lines');
  g += `<g transform="translate(26,272)">${ico('eye', '#051C2C', 16)}</g>`;
  g += tx(50, 285, 'Each update is screened before merge', { b: 1, c: '#051C2C' });
  g += tx(50, 300, 'Planned: checks shown at right');
  g += `<g transform="translate(26,322)">${ico('out', '#051C2C', 16)}</g>`;
  g += tx(50, 335, 'Up: measures and rule results only', { b: 1, c: '#051C2C' });
  g += tx(50, 350, 'records cross only where the owner sets records');
  g += tx(452, 400, 'Bars: bill cost by who controls the source', { fs: 10.5 });

  // dial
  const POS = ['nothing', 'measures', 'records'];
  const rows = FX.GROUPS.map(G => `<div style="display:flex;align-items:center;height:29px;border-bottom:1px solid #F0F0F0"><span style="flex:1;min-width:0;font-size:12.5px;color:#051C2C;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${G.lab}</span><span style="display:flex;gap:3px">${POS.map(p => `<span data-fed-dial="${G.id}:${p}" style="cursor:pointer;font-size:11.5px;padding:2px 7px;border-radius:4px;border:1px solid ${dial[G.id] === p ? '#2251FF' : '#D9D9D9'};background:${dial[G.id] === p ? '#2251FF' : '#fff'};color:${dial[G.id] === p ? '#fff' : '#4D4D4D'}">${p}</span>`).join('')}</span></div>`).join('');
  let prev;
  if (X.lines) {
    prev = `<div style="font-size:12px;color:#4D4D4D;margin:4px 0 6px">First rows the hub would see, largest lines first (click to open):</div>` + X.rows.slice(0, 3).map((l, i) => `<div data-fed-line="${l.id}" style="cursor:pointer;font-size:11.5px;color:#051C2C;padding:3px 0;border-bottom:1px solid #F0F0F0;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${dial.name === 'records' ? '' : 'line ' + (i + 1) + ' · '}${X.rec.map(G => esc(FX.cell(G.id, l, X.R))).join(' · ')}</div>`).join('') + (X.mv.length ? `<div style="font-size:11.5px;color:#4D4D4D;margin-top:5px">plus ${X.mv.length} measures from the fields set to measures</div>` : '');
  } else if (X.mv.length) {
    const shown = X.mv.slice(0, 8);
    prev = `<div style="font-size:12px;color:#4D4D4D;margin:4px 0 6px">What the hub receives, in full${X.mv.length > 8 ? ' (first 8)' : ''}:</div>` + shown.map(m => `<div style="display:flex;gap:8px;font-size:11.5px;padding:2px 0;border-bottom:1px solid #F4F4F4"><span style="flex:1;min-width:0;color:#4D4D4D;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m[1])}</span><b class="mono" style="color:#051C2C;font-size:11.5px">${esc(m[2])}</b></div>`).join('') + (X.mv.length > 8 ? `<div style="font-size:11.5px;color:#4D4D4D;margin-top:4px">and ${X.mv.length - 8} more measures</div>` : '');
  } else prev = `<div style="font-size:12.5px;color:#4D4D4D;margin-top:8px;line-height:1.45">The hub receives nothing from this node. Its lines, costs and names stay inside it.</div>`;

  // ---- right pane: what the hub learns
  const rIn = dial.rules !== 'nothing';
  const NK = [['crc', 'Canada Rocket Company', '#051C2C'], ['dnd', 'DND', '#2251FF'], ['nsv', 'NordSpace', '#8FB0FF']];
  const used = NK.filter(n => n[0] !== 'crc' || rIn);
  const fam = d.fams.map(f => ({ f, v: used.map(n => d.hits[n[0]][f] || 0) })).filter(x => x.v.some(v => v)).sort((a, b) => b.v.reduce((s, v) => s + v, 0) - a.v.reduce((s, v) => s + v, 0));
  const mx = Math.max(1, ...fam.map(x => x.v.reduce((s, v) => s + v, 0)));
  const FN = { 'Foreign ownership, control and influence': 'Foreign ownership, control', 'Manufacturing and supply': 'Manufacturing and supply' };
  let rb = '';
  fam.forEach((x, i) => {
    const y = 14 + i * 25; let cx = 168; const sum = x.v.reduce((s, v) => s + v, 0);
    rb += `<text x="0" y="${y + 9}" font-size="11.5" fill="#051C2C">${esc(cut(FN[x.f] || x.f, 27))}</text>`;
    x.v.forEach((v, j) => { const w = 160 * v / mx; if (w > 0) rb += `<rect x="${cx}" y="${y}" width="${Math.max(w - 1, 1)}" height="12" rx="2" fill="${used[j][2]}"/>`; cx += w; });
    rb += `<text x="${cx + 6}" y="${y + 10}" class="m" font-size="11" fill="#051C2C">${sum}</text>`;
  });
  const per = used.map(n => Object.values(d.hits[n[0]]).reduce((s, v) => s + v, 0)), hubT = fam.reduce((s, x) => s + x.v.reduce((a, b) => a + b, 0), 0);
  const legend = used.map(n => `<span style="display:inline-flex;align-items:center;gap:4px;margin-right:10px"><span style="width:10px;height:10px;border-radius:2px;background:${n[2]}"></span>${n[1]}</span>`).join('');
  const lineCross = rIn && dial.rules === 'records' ? d.lines.crc.length : 0;
  // update screening: computed facts per node
  const rate = k => d.runs[k].length / d.lines[k].length;
  const scr = NK.map(n => {
    const k = n[0], others = used.filter(o => o[0] !== k).map(o => rate(o[0])), lo = others.length ? Math.min(...others) : 0, hi = others.length ? Math.max(...others) : 1, r = rate(k), ok = r >= lo * 0.5 && r <= hi * 1.5;
    const off = k === 'crc' && !rIn, size = Object.keys(d.hits[k]).length;
    const rowsIn = k === 'crc' && dial.rules === 'records';
    return `<div style="padding:6px 0;border-bottom:1px solid #F0F0F0;font-size:11.5px;line-height:1.4"><b style="color:#051C2C;font-size:12px">${n[1]} update</b>${off ? '<div style="color:#4D4D4D">no update: rule results set to nothing</div>' : `<div style="color:#4D4D4D">size: ${size} family counts${rowsIn ? ` plus ${d.lines.crc.length} line rows` : ', no line rows'} · ${rowsIn ? 'carries records, held for the owner' : 'shape matches measures only'}</div><div style="color:#4D4D4D">flag rate ${FX.pc(r)} of ${d.lines[k].length} lines; other nodes ${FX.pc(lo)} to ${FX.pc(hi)}: <b style="color:#051C2C">${ok ? 'within the expected range' : 'outside the expected range'}</b></div>`}</div>`;
  }).join('');

  window.LIVE = 1;
  const h = `${topbar('Sources')}
  <div style="position:absolute;left:0;right:0;top:52px;height:66px;padding:10px 20px 0;border-bottom:1px solid #D9D9D9"><div style="display:flex;align-items:center;gap:12px"><b class="h" style="font-size:17px">End-to-end federated architecture</b><span class="chip c-run">4 nodes, computed from the data on file</span></div><div style="font-size:13.5px;color:#051C2C;margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ans)}</div></div>
  <div class="pane" style="left:0;top:118px;width:330px;bottom:26px;border-top:0"><div class="ph"><span class="h">Sources feeding the public node</span></div><svg width="330" height="${rowY(10) + 26}" style="display:block">${gl}</svg><div style="padding:6px 16px 0;font-size:11.5px;color:#4D4D4D;line-height:1.4">${leftNote}</div></div>
  <div class="pane vr" style="left:330px;top:118px;width:720px;bottom:26px;border-top:0"><div class="ph"><span class="h">Federation map</span><span style="font-size:12px;color:#4D4D4D">data stays in the node that owns it</span></div><svg width="720" height="408" style="display:block">${g}</svg>
   <div style="position:absolute;left:16px;right:16px;top:446px;bottom:8px;border-top:1px solid #D9D9D9;display:flex;gap:18px;padding-top:8px">
    <div style="width:372px;flex:none"><div style="display:flex;align-items:center;gap:6px;height:26px"><span class="lab" style="flex:1">Canada Rocket Company shares</span><span style="font-size:11px;color:#4D4D4D">all:</span>${POS.map(p => `<span data-fed-all="${p}" style="cursor:pointer;font-size:11px;color:#2251FF;font-weight:600">${p}</span>`).join('')}</div>${rows}</div>
    <div style="flex:1;min-width:0"><div class="lab" style="height:26px;display:flex;align-items:center">What the hub receives now</div><div style="font-size:13px;color:#051C2C;font-weight:600">${X.lines ? `${n0(X.lines)} lines and ${X.fields} line fields cross` : '0 lines cross'}${X.mv.length ? ` · ${X.mv.length} measures` : ''}</div>${prev}</div>
   </div></div>
  <div class="pane vr" style="left:1050px;top:118px;width:390px;bottom:26px;border-top:0"><div class="ph"><span class="h">What the hub learns without seeing records</span></div>
   <div style="padding:10px 16px 0"><div class="lab">Rule hits by Annex B family, combined at the hub</div><div style="font-size:11px;color:#4D4D4D;margin-top:5px">${legend}</div></div>
   <svg width="390" height="${fam.length * 25 + 12}" style="display:block;margin-left:16px">${rb}</svg>
   <div style="padding:2px 16px 0;font-size:12px;color:#051C2C;line-height:1.45">Hub total <b class="mono">${hubT}</b> = ${per.map((p, i) => `<b class="mono">${p}</b> ${used[i][1]}`).join(' + ')}${hubT === per.reduce((s, v) => s + v, 0) ? ', the sum of the node measures.' : '.'} Lines crossed to build it: <b class="mono" style="color:#051C2C">${lineCross}</b>.${rIn ? '' : ' Canada Rocket Company sends no rule results at this setting.'} DND and NordSpace are shown at measures; only the Canada Rocket Company dial is set here.</div>
   <div style="padding:12px 16px 0;display:flex;align-items:center;gap:8px"><span class="lab">Update screening at the hub</span><span class="chip c-clr">Planned</span></div>
   <div style="padding:0 16px">${scr}</div>
   <div style="position:absolute;left:16px;right:16px;bottom:10px;font-size:11px;color:#4D4D4D;line-height:1.4">${ico('lock', '#4D4D4D', 11)} Sealing on every crossing: hybrid classical plus NIST post-quantum keys and signatures. Planned.</div></div>
  ${foot(13, 'Sources and federation', 'Annex A Q7 sources, provenance and refresh, Q9 new feeds, Q14 data and digital sovereignty, Q15 security, RFI 2.2(g) DND keeps its data')}`;
  window.LIVE = 0; return h;
}

HOOKS.push((ev, q) => {
  let n = q('[data-fed-dial]');
  if (n) { const [k, p] = n.dataset.fedDial.split(':'); FED.dial[k] = p; render(); return true; }
  n = q('[data-fed-all]');
  if (n) { FX.GROUPS.forEach(G => FED.dial[G.id] = n.dataset.fedAll); render(); return true; }
  n = q('[data-fed-line]');
  if (n) { openLine(n.dataset.fedLine); return true; }
  return false;
});
