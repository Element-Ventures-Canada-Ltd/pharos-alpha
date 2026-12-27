/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Galaxy, supply chain: an investigation that grows hop by hop. Public Beta 1.0
// State: window.GAL = { start, open: {}, sel, order: [], more: {}, off, want }
window.GAL = window.GAL || { start: 'b:mlv', open: { 'b:mlv': 1, 'b:mlv-1': 1, 'b:mlv-1.1': 1, 'b:mlv-1.1.1': 1, 'b:mlv-1.1.1.1': 1 }, sel: 'b:mlv-1.1.1.1', order: ['b:mlv', 'b:mlv-1', 'b:mlv-1.1', 'b:mlv-1.1.1', 'b:mlv-1.1.1.1'], more: {}, off: null, want: null };
const GX = (() => {
  const KN = { ca: 'Canada', al: 'an ally or middle power', us: 'the United States', of: 'another foreign country' };
  const STATED = { part_of: 1, supplies: 1, feeds: 1, funds: 1, gates: 1, owns: 1, child_of: 1 };
  const REL = { part_of: 'part of', child_of: 'part of', supplies: 'supplies', feeds: 'feeds', funds: 'funds', gates: 'gates', owns: 'owns', could_supply: 'named as a possible source', related: 'related to', staffs: 'staffs', located_at: 'located at' };
  const ICO = { company: 'company', part: 'part', 'material/input': 'material', system: 'system', mission: 'mission', 'government body': 'agency', jurisdiction: 'agency', person: 'person', 'occupation/crew': 'person', policy: 'rule', agreement: 'rule', programme: 'money', facility: 'company', bottleneck: 'test', indicator: 'eye', 'risk card': 'eye', service: 'check', 'chain role': 'out', project: 'bolt', segment: 'db', 'data source': 'db', milestone: 'check', 'mission area': 'mission', role: 'person', question: 'eye', workflow: 'bolt', decision: 'rule', event: 'clock', assumption: 'rule' };
  const PL = { company: 'companies', person: 'people', facility: 'facilities', policy: 'policies', 'material/input': 'materials', 'government body': 'government bodies', 'occupation/crew': 'occupations', 'bill line': 'bill lines', assembly: 'assemblies', jurisdiction: 'jurisdictions', 'chain role': 'chain roles', 'risk card': 'risk cards', 'data source': 'data sources', 'mission area': 'mission areas' };
  const pl = (t, n) => n === 1 ? t : (PL[t] || t + 's');
  const art = t => /^[aeiou]/i.test(t) ? 'an ' + t : 'a ' + t;
  const nm = s => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[.,]/g, '').replace(/\b(inc|ltd|limited|corp|corporation|co|llc|plc|ltee)\b/g, '').replace(/\s+/g, ' ').trim();
  let D = null;
  function data() {
    if (D) return D;
    const O = REG.o, deg = new Array(O.length).fill(0), adj = O.map(() => []);
    REG.l.forEach((l, j) => { deg[l[0]]++; deg[l[1]]++; adj[l[0]].push(j); adj[l[1]].push(j); });
    const byName = {}, pref = { company: 0, bottleneck: 0 };
    O.forEach((o, i) => { const k = nm(o.n); if (!(k in byName) || (o.t in pref && !(O[byName[k]].t in pref))) byName[k] = i; });
    const named = {}; let lines = 0; // registry index -> bill lines naming it
    for (const b of Object.values(PD.bills)) for (const l of b.lines) { lines++; for (const c of l.cd) { const i = byName[nm(c[0])]; if (i !== undefined) (named[i] = named[i] || []).push(l.id); } }
    const cases = {}; ENG.cases.forEach(r => { cases[r.l.id] = r; });
    const byType = {}; O.forEach((o, i) => { if (!byType[o.t] || deg[i] > deg[byType[o.t]]) byType[o.t] = i; });
    const picks = Object.values(byType).sort((a, b) => deg[b] - deg[a]).slice(0, 6);
    return (D = { O, deg, adj, byName, named, cases, lines, picks });
  }
  const bl = id => ENG.byId[id];
  const billOf = l => PD.bills[l.bill];
  // node description
  function info(key) {
    const d = data(), t = key[0], id = key.slice(2);
    if (t === 'b') {
      const l = bl(id), root = !l.p, kind = root ? 'bill' : l.l ? 'bill line' : 'assembly';
      const r = d.cases[id], ctl = l.k;
      const navy = !l.l && ctl === 'un';
      return { key, name: l.n, label: l.n.replace(/\s*\([^)]*[A-Z]+-\d[^)]*\)/g, ''), kind, k: ctl, col: navy ? '#051C2C' : null, i: root ? 'system' : 'part', red: !!r, sub: ENG.fmt(l.m) + (l.l ? ' a set' : ''), line: l };
    }
    if (t === 'r') {
      const o = d.O[+id], m = o.m || {};
      return { key, name: o.n, label: o.n, kind: o.t, k: o.k || 'un', i: ICO[o.t] || 'company', red: o.t === 'bottleneck', sub: m.gated_cad_year ? ENG.fmt(m.gated_cad_year) + ' gated' : o.t + ' · ' + d.deg[+id] + ' link' + (d.deg[+id] === 1 ? '' : 's'), ri: +id, o };
    }
    return { key, name: id, label: id, kind: 'firm', k: 'un', i: 'company', sub: 'not in the registry' };
  }
  // neighbours: dir 'u' = supplies or feeds this node (drawn to the left), 'd' = what this node goes into (right)
  function nbrs(key) {
    const d = data(), t = key[0], id = key.slice(2), out = [];
    if (t === 'b') {
      const l = bl(id);
      (l.ch || []).forEach(c => out.push({ key: 'b:' + c.id, dir: 'u', type: 'part_of', v: c.m }));
      l.cd.forEach(c => { const i = d.byName[nm(c[0])]; out.push({ key: i !== undefined ? 'r:' + i : 'f:' + c[0], dir: 'u', type: 'could_supply', v: i !== undefined ? val(i) : 0 }); });
      if (l.p) out.push({ key: 'b:' + l.p, dir: 'd', type: 'part_of', v: bl(l.p).m });
    } else if (t === 'r') {
      const i = +id;
      d.adj[i].forEach(j => { const l = REG.l[j], other = l[0] === i ? l[1] : l[0]; if (other === i) return; out.push({ key: 'r:' + other, dir: l[0] === i ? 'd' : 'u', type: l[2], say: l[4], v: val(other) }); });
      (d.named[i] || []).forEach(lid => out.push({ key: 'b:' + lid, dir: 'd', type: 'could_supply', v: 1e6 + bl(lid).m }));
    } else {
      for (const b of Object.values(PD.bills)) for (const l of b.lines) if (l.cd.some(c => c[0] === id)) out.push({ key: 'b:' + l.id, dir: 'd', type: 'could_supply', v: 1e6 + l.m });
    }
    const seen = {}, uniq = out.filter(n => { const k = n.key + n.dir; if (seen[k]) return false; seen[k] = 1; return true; });
    const grp = n => STATED[n.type] ? 0 : n.type === 'could_supply' ? 1 : 2;
    return uniq.sort((a, b) => grp(a) - grp(b) || b.v - a.v);
  }
  function val(i) { const d = data(), m = d.O[i].m; return m && m.gated_cad_year ? 1e6 + m.gated_cad_year : d.deg[i]; }
  // build the graph from the open set
  function graph() {
    const G = { nodes: {}, links: [], cols: {} };
    const add = (key, c, par, via) => { G.nodes[key] = { key, c, par, via, i: info(key) }; (G.cols[c] = G.cols[c] || []).push(key); };
    add(GAL.start, 0, null, null);
    const done = {}; let changed = true;
    while (changed) {
      changed = false;
      for (const k of GAL.order) {
        if (done[k] || !GAL.open[k] || !G.nodes[k]) continue;
        done[k] = 1; changed = true;
        const n = G.nodes[k], all = nbrs(k), cap = 8 + (GAL.more[k] || 0), take = all.slice(0, cap), rest = all.slice(cap);
        n.total = all.length;
        take.forEach(x => {
          const c = n.c + (x.dir === 'u' ? -1 : 1);
          if (!G.nodes[x.key]) add(x.key, c, k, x.say || REL[x.type]);
          const m = G.nodes[x.key];
          if (m.c === c) G.links.push(x.dir === 'u' ? { a: x.key, b: k, type: x.type, say: x.say } : { a: k, b: x.key, type: x.type, say: x.say });
        });
        ['u', 'd'].forEach(dir => {
          const r = rest.filter(x => x.dir === dir); if (!r.length) return;
          const cnt = {}; r.forEach(x => { const t = x.key[0] === 'b' ? (bl(x.key.slice(2)).l ? 'bill line' : 'assembly') : x.key[0] === 'r' ? data().O[+x.key.slice(2)].t : 'company'; cnt[t] = (cnt[t] || 0) + 1; });
          const parts = Object.entries(cnt).sort((a, b) => b[1] - a[1]), txt = parts.slice(0, 2).map(p => p[1] + ' ' + pl(p[0], p[1])).join(', ') + (parts.length > 2 ? ', others' : '');
          const sk = 's:' + k + ':' + dir, c = n.c + (dir === 'u' ? -1 : 1);
          G.nodes[sk] = { key: sk, c, par: k, stub: 1, i: { key: sk, label: 'and ' + r.length + ' more', name: 'and ' + r.length + ' more', sub2: txt } };
          (G.cols[c] = G.cols[c] || []).push(sk);
          G.links.push(dir === 'u' ? { a: sk, b: k, type: 'stub' } : { a: k, b: sk, type: 'stub' });
        });
      }
    }
    return G;
  }
  // text fitting
  let cx = null;
  function wid(s, f) { if (!cx) { try { cx = document.createElement('canvas').getContext('2d'); } catch (e) { cx = 0; } } if (!cx) return s.length * 6.2; cx.font = f; return cx.measureText(s).width * 1.04; }
  function fit(s, w, f) { if (wid(s, f) <= w) return s; let lo = 0, hi = s.length; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (wid(s.slice(0, m).trimEnd() + '…', f) <= w) lo = m; else hi = m - 1; } return s.slice(0, lo).trimEnd() + '…'; }
  function wrap2(s, w, f) {
    if (wid(s, f) <= w) return [s];
    const ws = s.split(' '); let a = '';
    for (let j = 0; j < ws.length; j++) { const t = a ? a + ' ' + ws[j] : ws[j]; if (wid(t, f) > w) { if (!a) return [fit(s, w, f)]; return [a, fit(ws.slice(j).join(' '), w, f)]; } a = t; }
    return [a];
  }
  const F1 = '600 11px "Schibsted Grotesk", system-ui, sans-serif', F2 = '500 9.5px "Schibsted Grotesk", system-ui, sans-serif';
  const CW = 160, KW = 122, KH = 50, GAPY = 60, TOP = 54;
  function layout(G, vis, x0) {
    const lastK = GAL.order.filter(k => GAL.open[k] && G.nodes[k]).pop(), ac = lastK ? G.nodes[lastK].c : 0, P = {}, an = Math.max(vis[0], Math.min(vis[1], ac)), cs = Object.keys(G.cols).map(Number).filter(c => c >= vis[0] && c <= vis[1]).sort((a, b) => Math.abs(a - an) - Math.abs(b - an) || a - b);
    const nb = {}; G.links.forEach(l => { (nb[l.a] = nb[l.a] || []).push(l.b); (nb[l.b] = nb[l.b] || []).push(l.a); });
    let maxY = 0; const avail = 620;
    cs.forEach(c => {
      const ks = G.cols[c].slice(), want = {};
      ks.forEach((k, j) => { const ys = (nb[k] || []).filter(o => P[o] && Math.abs(G.nodes[o].c - an) < Math.abs(c - an)).map(o => P[o].y); want[k] = ys.length ? ys.reduce((s, y) => s + y, 0) / ys.length + j * 0.001 : 1e5 + j; });
      ks.sort((a, b) => (G.nodes[a].stub ? 1 : 0) - (G.nodes[b].stub ? 1 : 0) || want[a] - want[b]);
      const stubsLast = ks; // stubs of the same parent sit after its neighbours
      const n = stubsLast.length, h = (n - 1) * GAPY;
      let ys;
      if (c === an || !stubsLast.some(k => want[k] < 1e5)) { const s = Math.max(TOP, TOP + (avail - h) / 2); ys = stubsLast.map((_, j) => s + j * GAPY); }
      else {
        const wk = stubsLast.map((k, j) => [k, j]).filter(x => want[x[0]] < 1e5), mean = wk.reduce((t, x) => t + want[x[0]] - x[1] * GAPY, 0) / wk.length;
        let s = Math.max(TOP, mean); if (s + h > TOP + avail && h <= avail) s = TOP + avail - h;
        ys = stubsLast.map((_, j) => s + j * GAPY);
      }
      stubsLast.forEach((k, j) => { P[k] = { y: ys[j], c }; maxY = Math.max(maxY, ys[j]); });
    });
    Object.keys(P).forEach(k => { const c = P[k].c; P[k].vis = true; P[k].x = x0 + (c - vis[0]) * CW + 19; });
    return { P, maxY };
  }
  function linkPath(p, q, type, hot, say) {
    const x1 = p.x + KW, y1 = p.y, x2 = q.x - 5, y2 = q.y, mx = (x1 + x2) / 2;
    const dash = type === 'could_supply', soft = type === 'related' || type === 'staffs' || type === 'located_at', stub = type === 'stub';
    const col = hot ? '#051C2C' : stub ? '#BDB8AB' : dash ? '#9A9A9A' : soft ? '#BDB8AB' : '#3E4A52';
    return `<path d="M${x1} ${y1}H${mx}V${y2}H${x2}" fill="none" stroke="${col}" stroke-width="${hot ? 1.9 : stub ? 1 : 1.3}" ${dash || stub ? 'stroke-dasharray="4 3"' : ''} marker-end="url(#ga-${hot ? 'h' : stub ? 's' : 'n'})"><title>${esc(say || REL[type] || 'more not shown')}</title></path>`;
  }
  function card(n, p, sel) {
    const i = n.i, x = p.x, y = p.y;
    if (n.stub) {
      const [a, b] = [fit(i.label, KW - 30, F1), fit(i.sub2, KW - 30, F2)];
      return `<g data-gal-more="${esc(n.par)}" style="cursor:pointer"><rect x="${x}" y="${y - KH / 2}" width="${KW}" height="${KH}" rx="${KH / 2}" fill="#FBFAF7" stroke="#BDB8AB" stroke-dasharray="3 3"/><text x="${x + 18}" y="${y - 5}" font-size="11" font-weight="600" fill="#051C2C">${esc(a)}</text><text x="${x + 18}" y="${y + 8}" font-size="9.5" fill="#3E4A52">${esc(b)}</text><text x="${x + 18}" y="${y + 19}" font-size="9.5" fill="#051C2C" font-weight="600">Show more</text><title>${esc(i.label + ': ' + i.sub2)}</title></g>`;
    }
    const open = GAL.open[n.key], lines = wrap2(i.label, KW - 46, F1), sub = fit(i.sub || '', KW - 46, F2);
    const ty = lines.length === 1 ? [y - 2] : [y - 8, y + 5];
    let g = `<g data-gal-node="${esc(n.key)}" style="cursor:pointer"><title>${esc(i.name)}</title><rect x="${x}" y="${y - KH / 2}" width="${KW}" height="${KH}" rx="${KH / 2}" fill="${sel ? '#F8F7F3' : '#fff'}" stroke="${sel ? '#051C2C' : '#DAD5C8'}" stroke-width="${sel ? 1.8 : 1}"/>`;
    if (open) g += `<rect x="${x + KW - 5}" y="${y - 10}" width="3" height="20" rx="1.5" fill="#051C2C"/>`;
    g += N(x + 18, y, { c: i.col ? undefined : i.k, col: i.col, i: i.i, s: 22, red: i.red });
    lines.forEach((ln, j) => { g += `<text x="${x + 35}" y="${ty[j]}" font-size="11" font-weight="600" fill="#051C2C">${esc(ln)}</text>`; });
    g += `<text x="${x + 35}" y="${(lines.length === 1 ? y + 11 : y + 17)}" font-size="9.5" fill="#3E4A52">${esc(sub)}</text></g>`;
    return g;
  }
  function ctlText(k) { return k && KN[k] ? 'controlled in ' + KN[k] : 'with who controls it not on record'; }
  function answer(n) {
    const i = n.i, d = data();
    if (n.stub) return `${i.label} not drawn: ${i.sub2}. Show more to draw the next eight.`;
    if (i.line) {
      const l = i.line, b = billOf(l), sh = l.m / b.top * 100, shs = sh.toFixed(sh < 1 ? 2 : 1) + '%', r = d.cases[l.id];
      let s;
      if (!l.p) s = `${b.name} totals ${ENG.fmt(b.top)} (${b.unit}) against a target of ${ENG.fmt(b.target)}, across ${b.lines.length} bill lines.`;
      else if (l.l) s = `${l.n} is a bill line in ${b.name} at ${ENG.fmt(l.m)} a set, ${shs} of the bill; its source on record is ${l.k === 'un' ? 'not on record' : ctlText(l.k)}, and ${l.cd.length ? l.cd.length + ' firm' + (l.cd.length === 1 ? ' is' : 's are') + ' named as possible sources' : 'no firm is named'}.`;
      else s = `${l.n} is an assembly in ${b.name} worth ${ENG.fmt(l.m)}, ${shs} of the bill, built from ${l.ch.length} line${l.ch.length === 1 ? '' : 's'}; ${l.k === 'un' ? 'who controls its source is not on record' : 'its source is ' + ctlText(l.k)}.`;
      if (r) s += ` The engine sent it to ${r.seat}: ${r.call[0]} ${r.call[1]}.`;
      return s;
    }
    if (i.o) {
      const o = i.o, m = o.m || {}, idx = i.ri, js = d.adj[idx].map(j => REG.l[j]);
      let s = `${o.n} is ${art(o.t)} ${ctlText(o.k)}.`;
      if (o.t === 'bottleneck') { const gs = js.filter(l => l[2] === 'gates' && l[0] === idx); s += gs.length ? ` It gates ${gs.length} object${gs.length === 1 ? '' : 's'}, including ${d.O[gs[0][1]].n}.` : ' No gated object is on record.'; }
      if (m.gated_cad_year) s += ` Gated value on record: ${ENG.fmt(m.gated_cad_year)} a year${m.lines_named ? ', named on ' + m.lines_named + ' bill lines' : ''}.`;
      const st = js.filter(l => STATED[l[2]]).length, cs = js.filter(l => l[2] === 'could_supply').length;
      s += ` It has ${js.length} link${js.length === 1 ? '' : 's'} on record${st || cs ? `: ${st} direct, ${cs} named as a possible source` : ''}.`;
      return s;
    }
    return `${i.name} is named on a bill line but is not in the registry.`;
  }
  function head(n) {
    const i = n.i, d = data();
    if (n.stub) return i.label;
    if (i.line) { const l = i.line, r = d.cases[l.id]; return `${i.label}: ${ENG.fmt(l.m)}${l.p ? ', source ' + (l.k === 'un' ? 'not on record' : ctlText(l.k)) : ' ' + billOf(l).tl.replace(/^C\$M /, '')}${r ? ', sent to ' + r.seat : ''}`; }
    if (i.o) { const o = i.o; return `${o.n}: ${art(o.t)} ${ctlText(o.k)}, ${d.deg[i.ri]} link${d.deg[i.ri] === 1 ? '' : 's'} on record`; }
    return i.name;
  }
  function trail(G, key) {
    const ch = []; let k = key, guard = 0;
    while (k && G.nodes[k] && guard++ < 50) { ch.unshift(k); k = G.nodes[k].par; }
    const show = ch.length > 5 ? [ch[0], null, ...ch.slice(-3)] : ch;
    return show.map((k, j) => {
      if (!k) return `<span style="color:#9A9A9A">… ${ch.length - 4} more</span>`;
      const n = G.nodes[k], via = j > 0 && n.via ? `<span style="color:#3E4A52;font-size:11px"> · ${esc(n.via)}</span>` : '';
      return `<div data-gal-node="${esc(k)}" style="cursor:pointer;padding:3px 0;display:flex;gap:6px;align-items:baseline"><span style="color:#9A9A9A;flex:none">${j ? '›' : '●'}</span><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><b style="font-weight:600;color:#051C2C">${esc(n.i.label)}</b>${via}</span></div>`;
    }).join('');
  }
  return { data, info, nbrs, graph, layout, linkPath, card, answer, head, trail, fit, CW, KW };
})();

function galaxyView() {
  const d = GX.data();
  if (!GAL.start || !(GAL.start[0] === 'b' ? ENG.byId[GAL.start.slice(2)] : GAL.start[0] === 'r' ? d.O[+GAL.start.slice(2)] : 1)) Object.assign(GAL, { start: 'b:mlv', open: { 'b:mlv': 1 }, order: ['b:mlv'], sel: 'b:mlv', more: {}, off: null });
  GAL.more = GAL.more || {}; GAL.order = GAL.order || [GAL.start];
  const G = GX.graph();
  if (!G.nodes[GAL.sel]) GAL.sel = GAL.start;
  const cs = Object.keys(G.cols).map(Number), minC = Math.min(...cs), maxC = Math.max(...cs), span = maxC - minC + 1;
  let off = minC;
  if (span > 5) {
    off = GAL.off == null ? -2 : GAL.off;
    if (GAL.want && G.nodes[GAL.want]) {
      const n = G.nodes[GAL.want], kids = Object.values(G.nodes).filter(m => m.par === GAL.want && !m.stub);
      const u = kids.filter(m => m.c < n.c).length, w = kids.filter(m => m.c > n.c).length;
      const nc = n.c < 0 ? (u ? n.c - 1 : n.c + 1) : n.c > 0 ? (w ? n.c + 1 : n.c - 1) : (u >= w ? n.c - 1 : n.c + 1);
      if (nc < off) off = nc; if (nc > off + 4) off = nc - 4;
      if (n.c < off) off = n.c; if (n.c > off + 4) off = n.c - 4;
    }
    off = Math.max(minC, Math.min(maxC - 4, off));
    GAL.off = off;
  }
  GAL.want = null;
  const nv = Math.min(5, span), vis = [off, off + nv - 1], x0 = Math.round((800 - nv * GX.CW) / 2);
  const { P, maxY } = GX.layout(G, vis, x0);
  const H = Math.max(640, maxY + 40), sel = G.nodes[GAL.sel];
  const trailSet = {}; { let k = GAL.sel; while (k && G.nodes[k]) { trailSet[k] = 1; k = G.nodes[k].par; } }
  let svg = `<defs>${[['n', '#3E4A52'], ['h', '#051C2C'], ['s', '#BDB8AB']].map(m => `<marker id="ga-${m[0]}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0.5L8 4L0 7.5z" fill="${m[1]}"/></marker>`).join('')}</defs>`;
  for (let c = vis[0]; c <= vis[1]; c++) {
    const x = x0 + (c - vis[0]) * GX.CW + 19, t = c === 0 ? 'Start' : c < 0 ? (-c) + ' hop' + (c < -1 ? 's' : '') + ' upstream' : c + ' hop' + (c > 1 ? 's' : '') + ' downstream';
    svg += `<text x="${x}" y="20" font-size="12" fill="#3E4A52" font-weight="600">${t}</text>`;
  }
  G.links.forEach(l => { const p = P[l.a], q = P[l.b]; if (!p || !q || !p.vis || !q.vis) return; svg += GX.linkPath(p, q, l.type, trailSet[l.a] && trailSet[l.b], l.say); });
  Object.values(G.nodes).forEach(n => { const p = P[n.key]; if (p && p.vis) svg += GX.card(n, p, n.key === GAL.sel); });
  const leftOff = vis[0] - minC, rightOff = maxC - vis[1];
  const offTxt = [leftOff ? `${leftOff} column${leftOff > 1 ? 's' : ''} off to the left` : '', rightOff ? `${rightOff} off to the right` : ''].filter(Boolean).join(' · ');
  const nn = Object.values(G.nodes).filter(n => !n.stub).length;
  // left rail
  const startRow = (key, name, sub, ic, col) => `<div data-gal-start="${esc(key)}" style="display:flex;gap:9px;align-items:center;padding:6px 14px;cursor:pointer;${GAL.start === key ? 'background:#F4F2ED' : ''}">${ico(ic, col, 15)}<div style="min-width:0;line-height:1.2"><div style="font-weight:600;color:#051C2C;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(name)}</div><div style="font-size:11px;color:#3E4A52;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(sub)}</div></div></div>`;
  const bills = Object.values(PD.bills).filter(b => OWNW.shown(b.id)).map(b => startRow('b:' + b.lines[0].id, b.name, ENG.fmt(b.top) + ' · ' + b.lines.length + ' bill lines', 'system', '#051C2C')).join('');
  const regs = d.picks.map(i => { const o = d.O[i]; return startRow('r:' + i, o.n, o.t + ' · ' + d.deg[i] + ' links', ({ company: 'company', part: 'part', 'material/input': 'material', person: 'person', 'government body': 'agency', 'chain role': 'out', 'occupation/crew': 'person' })[o.t] || 'db', o.k && C[o.k] && o.k !== 'un' ? C[o.k] : '#3E4A52'); }).join('');
  const here = GAL.sel !== GAL.start && sel && !sel.stub ? `<div style="padding:6px 14px 2px"><span class="btn gh" data-gal-start="${esc(GAL.sel)}" style="width:100%;justify-content:center;padding:6px 0;font-size:12px">Start from ${esc(GX.fit(sel.i.label, 150, '600 12px "Schibsted Grotesk", sans-serif'))}</span></div>` : '';
  const legend = `<svg width="232" height="138" style="display:block;margin:4px 14px 0">${[['ca', 'Canada', 0, 0], ['of', 'Other foreign', 0, 18], ['un', 'Not on record', 0, 36], ['al', 'Ally or middle power', 100, 0], ['us', 'United States', 100, 18]].map(k => `<g transform="translate(${k[2]},${k[3]})">${k[0] === 'un' ? '<rect x="0" y="0" width="12" height="12" rx="3" fill="#fff" stroke="#9A9A9A" stroke-dasharray="2 2"/>' : `<rect width="12" height="12" rx="3" fill="${C[k[0]]}"/>`}<text x="18" y="10.5" font-size="11" fill="#3E4A52">${k[1]}</text></g>`).join('')}
    <g transform="translate(100,36)"><rect width="12" height="12" rx="3" fill="#051C2C"/><text x="18" y="10.5" font-size="11" fill="#3E4A52">Bill assembly</text></g>
    <path d="M0 66H28" stroke="#3E4A52" stroke-width="1.3" marker-end="url(#gl-a)"/><text x="38" y="70" font-size="11" fill="#3E4A52">direct: part of, supplies, feeds,</text><text x="38" y="83" font-size="11" fill="#3E4A52">funds, gates, owns</text>
    <path d="M0 100H28" stroke="#9A9A9A" stroke-width="1.3" stroke-dasharray="4 3" marker-end="url(#gl-a)"/><text x="38" y="104" font-size="11" fill="#3E4A52">named as a possible source</text>
    <rect x="2" y="118" width="16" height="16" rx="5" fill="none" stroke="#051C2C" stroke-width="2"/><text x="38" y="130" font-size="11" fill="#3E4A52">sent to a person, or a bottleneck</text>
    <defs><marker id="gl-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0.5L8 4L0 7.5z" fill="#3E4A52"/></marker></defs></svg>`;
  const holds = `The Galaxy holds ${d.O.length.toLocaleString('en-CA')} entities joined by ${REG.l.length.toLocaleString('en-CA')} links, and ${d.lines} bill lines across ${Object.keys(PD.bills).length} bills.`;
  // right panel
  const si = sel.i, isLine = !!si.line, r = isLine ? d.cases[si.line.id] : null, nAll = sel.stub ? 0 : GX.nbrs(GAL.sel).length;
  const kn = { ca: 'Canada', al: 'Ally or middle power', us: 'United States', of: 'Other foreign', un: 'Not on record' };
  const facts = sel.stub ? [] : [
    ['What it is', isLine ? (si.kind === 'bill' ? 'A bill of materials, ' + si.line.n : si.kind + ' in ' + PD.bills[si.line.bill].name) : si.kind],
    ['Who controls it', kn[si.k] || 'Not on record'],
    isLine ? ['Should-cost', ENG.fmt(si.line.m) + (si.line.c ? ' (' + ENG.fmt(si.line.c[0]) + ' to ' + ENG.fmt(si.line.c[1]) + ')' : '')] : si.o ? ['Source', PUBSRC.text(si.o)] : null,
    ['Neighbours', nAll + (nAll ? (GAL.open[GAL.sel] ? ', drawn' : ', not drawn yet') : '')]].filter(Boolean)
    .map(f => `<div style="padding:7px 18px;border-bottom:1px solid #F4F2ED"><span class="lab">${f[0]}</span><div style="font-size:13px;color:#051C2C;font-weight:600;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f[1])}</div></div>`).join('');
  const acts = [];
  if (!sel.stub && nAll) acts.push(`<span class="btn" data-gal-exp="${esc(GAL.sel)}" style="justify-content:center">${GAL.open[GAL.sel] ? 'Collapse this hop' : 'Expand one hop'}</span>`);
  if (sel.stub) acts.push(`<span class="btn" data-gal-more="${esc(sel.par)}" style="justify-content:center">Show eight more</span>`);
  if (isLine && si.line.p) acts.push(`<span class="btn gh" data-gal-line="${esc(si.line.id)}" style="justify-content:center">Open the bill line</span>`);
  if (r) acts.push(`<span class="btn gh" data-case="${esc(si.line.id)}" style="justify-content:center;border-color:#051C2C;color:#051C2C">Open the case</span>`);
  if (si.o) acts.push(`<span class="btn gh" data-gal-obj="${si.ri}" style="justify-content:center">Open the object</span>`);
  window.LIVE = 1;
  const h = `${topbar('Entity 360')}
  <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:12px;padding:0 20px;border-bottom:1px solid #DAD5C8"><span data-go="object" role="button" tabindex="0" style="color:#051C2C;font-weight:600;font-size:12.5px;flex:none;cursor:pointer">Entity 360</span><span style="color:#9A9A9A">›</span><b class="h" style="font-size:16px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(GX.head(sel))}</b><span style="flex:1"></span>${fedchip('Pharos public node')}</div>
  <div class="pane" style="left:0;top:110px;width:260px;bottom:26px;border-top:0;overflow:hidden"><div class="ph"><span class="h">Start from</span></div>
   <div style="padding:6px 0 2px"><div class="lab" style="padding:2px 14px 2px">Bills</div>${bills}<div class="lab" style="padding:8px 14px 2px">Most connected in the registry</div>${regs}${here}</div>
   <div class="ph" style="border-top:1px solid #DAD5C8;margin-top:6px"><span class="h">Legend</span></div>${legend}
   <div style="padding:8px 14px;font-size:12px;color:#3E4A52;line-height:1.4">${holds}</div></div>
  <div class="pane vr" style="left:260px;top:110px;width:800px;bottom:26px;border-top:0"><div class="ph"><span class="h">Investigation</span><span class="pill" data-go="lineage" style="cursor:pointer;flex:none;padding:2px 10px;font-size:12px">Data lineage ›</span><span style="font-size:12px;color:#3E4A52;white-space:nowrap">${nn} named node${nn === 1 ? '' : 's'}, ${span} column${span === 1 ? '' : 's'}${offTxt ? ' · ' + offTxt : ''}</span><span style="flex:1"></span>${span > 5 ? `<span class="btn gh" data-gal-pan="-1" style="padding:3px 9px;font-size:12px;${leftOff ? '' : 'opacity:.4'}">‹</span><span class="btn gh" data-gal-pan="1" style="padding:3px 9px;font-size:12px;${rightOff ? '' : 'opacity:.4'}">›</span>` : ''}<span class="btn gh" data-gal-fit="1" style="padding:3px 10px;font-size:12px">Fit</span></div>
   <div id="gal-ws" style="position:absolute;left:0;right:0;top:34px;bottom:28px;overflow-y:auto;overflow-x:hidden"><svg width="800" height="${H}" style="display:block">${svg}</svg></div>
   <div style="position:absolute;left:20px;right:20px;bottom:6px;font-size:11.5px;color:#3E4A52;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Arrows run from the source to what it goes into. Click to select, click again to expand one hop: the eight largest by value.</div></div>
  <div class="pane vr" style="left:1060px;top:110px;width:380px;bottom:26px;border-top:0;overflow:hidden"><div class="ph"><span class="h">Selected</span>${r ? '<span class="chip" style="background:#F4F2ED;color:#051C2C">case with a person</span>' : si.red ? '<span class="chip" style="background:#F4F2ED;color:#051C2C">bottleneck</span>' : ''}</div>
   <div style="padding:14px 18px 10px"><div style="font-size:16px;font-weight:700;color:#051C2C;line-height:1.25;max-height:40px;overflow:hidden">${esc(si.name)}</div><div class="ser" style="font-size:15px;color:#051C2C;line-height:1.42;margin-top:8px;max-height:192px;overflow:hidden">${esc(GX.answer(sel))}</div></div>
   ${facts}
   <div style="padding:10px 18px 4px"><span class="lab">Trail from the start</span><div style="font-size:12.5px;margin-top:4px;line-height:1.3">${GX.trail(G, GAL.sel)}</div></div>
   <div style="position:absolute;left:18px;right:18px;bottom:16px;display:flex;flex-direction:column;gap:8px">${acts.join('')}</div></div>
  ${foot(4, 'Entity 360, supply chain trace', 'RFI 2.2(b) multi-tier mapping, Annex A Q3 tier depth, Q4 mapping by item')}`;
  window.LIVE = 0;
  return h;
}

function galScroll() { const w = document.getElementById('gal-ws'); if (!w) return; const g = w.querySelector(`g[data-gal-node="${CSS.escape(GAL.sel)}"] rect`); if (!g) return; const y = +g.getAttribute('y'); if (y < w.scrollTop + 10 || y + 60 > w.scrollTop + w.clientHeight) w.scrollTop = Math.max(0, y - w.clientHeight / 2); }
const galRender = () => { render(); galScroll(); };
HOOKS.push((ev, q) => {
  let n;
  const toggle = k => { if (GAL.open[k]) delete GAL.open[k]; else { GAL.open[k] = 1; GAL.order = GAL.order.filter(x => x !== k).concat(k); GAL.want = k; } };
  if ((n = q('[data-gal-start]'))) { const k = n.dataset.galStart; Object.assign(GAL, { start: k, open: { [k]: 1 }, order: [k], sel: k, more: {}, off: null, want: null }); galRender(); return true; }
  if ((n = q('[data-gal-exp]'))) { toggle(n.dataset.galExp); galRender(); return true; }
  if ((n = q('[data-gal-more]'))) { const k = n.dataset.galMore; GAL.more[k] = (GAL.more[k] || 0) + 8; GAL.want = k; galRender(); return true; }
  if ((n = q('[data-gal-node]'))) { const k = n.dataset.galNode; if (GAL.sel === k && n.tagName.toLowerCase() === 'g') toggle(k); GAL.sel = k; galRender(); return true; }
  if ((n = q('[data-gal-fit]'))) { GAL.off = null; galRender(); return true; }
  if ((n = q('[data-gal-pan]'))) { GAL.off = (GAL.off == null ? -2 : GAL.off) + +n.dataset.galPan; galRender(); return true; }
  if ((n = q('[data-gal-line]'))) { openLine(n.dataset.galLine); return true; }
  if ((n = q('[data-gal-obj]'))) { window.OBJ = window.OBJ || {}; OBJ.id = REG.o[+n.dataset.galObj].id; go('object'); return true; }
  return false;
});
