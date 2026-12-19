// Handling: Unclassified — public
// SPDX-License-Identifier: Apache-2.0
// PHAROS Open: the bill-of-materials workspace and the RFI coverage lens.
// Every good and service is a line with a should-cost range, where it can be sourced today, candidates from the
// registry and the cost-down levers that apply. A target price flows down the tree; levers and production rate
// recompute every line, roll-up and Canadian-content share live. Same safety rules as app.js: textContent only,
// https-only links, no network.
(() => {
  'use strict';
  const A = window.PHAROS_APP;
  if (!A) return;
  const { el, sv, store, link, D, BY, BLOC_COLOUR, BLOC_NAME, bloc, bpb, RENDER, state, annexB, ANNEX_B } = A;
  const B = D.bom;
  const LEV = Object.create(null);
  B.levers.forEach(l => { LEV[l.id] = l; });
  const SRC = {
    canada: { name: 'Canada · Build', c: '#2251FF' },
    middle_power: { name: 'Middle-power partner · Partner', c: '#00A9F4' },
    us: { name: 'United States · Buy', c: '#A8823C' },
    other: { name: 'Global market · Buy', c: '#D6C49B' },
    gap: { name: 'No source yet · Gap', c: '#7B2232' },
  };
  const SRC_ORDER = ['canada', 'middle_power', 'other', 'us', 'gap'];
  const SYS = Object.create(null);
  B.systems.forEach(s => {
    const by = Object.create(null), kids = Object.create(null);
    s.lines.forEach(l => { by[l.id] = l; (kids[l.parent] = kids[l.parent] || []).push(l); });
    SYS[s.id] = { s, by, kids, root: s.lines[0] };
  });
  const mid = r => (r[0] + r[1]) / 2;
  const uniq = a => [...new Set(a)];
  const LEARN = Math.log2(0.85);              // 85% learning curve per doubling of rate (EV planning assumption)
  const sel = Object.create(null);
  const focus = Object.create(null);
  let rfiSel = null;
  let hover = null;

  // ---------- settings per system, kept in this browser ----------
  function cfg(id) {
    const S = SYS[id];
    const c = store.get('bom.' + id, null) || {};
    return {
      target: c.target != null ? c.target : S.s.default_target,
      rate: c.rate != null ? c.rate : S.s.default_rate,
      lev: c.lev || {},
      open: c.open || [S.root.id].concat((S.kids[S.root.id] || []).map(l => l.id)),
    };
  }
  const save = (id, c) => store.set('bom.' + id, c);

  // ---------- the engine ----------
  function compute(id) {
    const S = SYS[id], c = cfg(id), out = Object.create(null), saved = Object.create(null);
    let rateDelta = 0;
    function leaf(l, inh) {
      const base = mid(l.cost);
      let v = base;
      if (S.s.default_rate && c.rate && c.rate !== S.s.default_rate) {
        const m = l.spread ? S.s.default_rate / c.rate : (l.kind === 'good' ? Math.pow(c.rate / S.s.default_rate, LEARN) : 1);
        v = base * m;
        rateDelta += base - v;
      }
      const act = uniq(inh.concat(c.lev[l.id] || []));
      let src = l.source_today;
      act.forEach(k => {
        const L = LEV[k];
        if (!L) return;
        const f = k === 'eliminate' ? 1 : (L.effect[0] + L.effect[1]) / 2;
        const d = v * f;
        v -= d;
        saved[k] = (saved[k] || 0) + d;
        if (k === 'make_ca') src = 'canada';
      });
      return (out[l.id] = { base, cur: v, src, act, mix: { [src]: v }, leaf: true });
    }
    function walk(l, inh) {
      const ch = S.kids[l.id];
      if (!ch) return leaf(l, inh);
      const nin = inh.concat(c.lev[l.id] || []);
      let b = 0, v = 0;
      const mix = {};
      ch.forEach(k => { const r = walk(k, nin); b += r.base; v += r.cur; for (const s in r.mix) mix[s] = (mix[s] || 0) + r.mix[s]; });
      const dom = Object.keys(mix).sort((x, y) => mix[y] - mix[x])[0] || 'gap';
      return (out[l.id] = { base: b, cur: v, src: dom, mix, act: c.lev[l.id] || [], leaf: false });
    }
    walk(S.root, []);
    const rb = out[S.root.id].base || 1;
    for (const k in out) out[k].tgt = c.target * out[k].base / rb;
    return { out, saved, rateDelta, c, total: out[S.root.id] };
  }
  const money = (id, v) => {
    if (v == null || isNaN(v)) return '–';
    if (SYS[id] && SYS[id].s.default_target < 1000) return Math.abs(v) < 0.9995 ? 'C$' + Math.round(v * 1000) + 'K' : 'C$' + v.toFixed(v < 10 ? 2 : 1) + 'M';
    return v >= 1000 ? 'C$' + (v / 1000).toFixed(2) + 'B' : 'C$' + Math.round(v) + 'M';
  };
  const pct = x => Math.round(x * 100) + '%';
  const leaves = id => SYS[id].s.lines.filter(l => !SYS[id].kids[l.id]);
  const pathOf = (id, lid) => { const p = []; let l = SYS[id].by[lid]; while (l) { p.unshift(l); l = SYS[id].by[l.parent]; } return p; };

  function pick(id, lid, opts = {}) {
    sel[id] = lid;
    state.sel = null;
    const l = SYS[id].by[lid];
    if (opts.focus !== false && l) focus[id] = SYS[id].kids[lid] ? lid : (l.parent || lid);
    if (l) {
      const c = cfg(id);
      pathOf(id, lid).forEach(p => { if (SYS[id].kids[p.id] && !c.open.includes(p.id)) c.open.push(p.id); });
      save(id, c);
    }
    A.render();
  }
  function setLever(id, lid, k, on) {
    const c = cfg(id);
    const cur = new Set(c.lev[lid] || []);
    on ? cur.add(k) : cur.delete(k);
    c.lev[lid] = [...cur];
    if (!c.lev[lid].length) delete c.lev[lid];
    save(id, c);
    A.render();
  }

  // ---------- navigator: the parts tree ----------
  function rail(nav, id) {
    const S = SYS[id], R0 = compute(id), c = R0.c;
    const rows = [];
    (function add(l, depth) {
      const kids = S.kids[l.id];
      const open = c.open.includes(l.id);
      const r = R0.out[l.id];
      const row = el('div', { class: 'navrow' + (sel[id] === l.id ? ' sel' : ''), role: 'treeitem', tabindex: '0', 'aria-expanded': kids ? String(open) : null,
        style: 'padding-left:' + (8 + depth * 14) + 'px', onclick: () => pick(id, l.id),
        onkeydown: e => { if (e.key === 'Enter') pick(id, l.id); } });
      const tw = el('span', { class: 'tw', text: kids ? (open ? '▾' : '▸') : '' });
      if (kids) tw.addEventListener('click', e => { e.stopPropagation(); c.open = open ? c.open.filter(x => x !== l.id) : c.open.concat(l.id); save(id, c); rail(nav, id); });
      row.append(tw, el('span', { class: 'dot', style: 'background:' + SRC[r.src].c + (r.cur === 0 ? ';opacity:.25' : '') }),
        el('span', { class: 'nm', text: l.name, title: l.name }), el('span', { class: 'ct', text: money(id, r.cur) }));
      rows.push(row);
      if (kids && open) kids.forEach(k => add(k, depth + 1));
    })(S.root, 0);
    nav.replaceChildren(el('div', { class: 'navhead' }, el('span', { text: 'Bill of materials' }), el('span', { text: S.s.unit.split(',')[0] })),
      el('div', { role: 'tree', 'aria-label': 'Bill of materials' }, rows));
  }

  // ---------- shared controls above every lens ----------
  function controls(c0, id) {
    const S = SYS[id], R0 = compute(id), c = R0.c;
    const tgt = el('input', { type: 'number', min: '0', step: S.s.default_target < 20 ? '0.5' : (S.s.default_target < 1000 ? '1' : '50'), 'aria-label': 'Target cost' });
    tgt.value = c.target;
    tgt.addEventListener('change', () => { const v = parseFloat(tgt.value); if (v >= 0) { c.target = v; save(id, c); A.render(); } });
    const kids = [el('label', {}, 'Target', tgt, el('span', { text: S.s.target_label || 'C$M' }))];
    if (S.s.default_rate) {
      const rate = el('select', { 'aria-label': S.s.rate_label || 'Rate' }, ...[1, 2, 4, 8, 12, 24].map(n => el('option', { value: n, selected: n === c.rate, text: n + ' a year' })));
      rate.addEventListener('change', () => { c.rate = +rate.value; save(id, c); A.render(); });
      kids.push(el('label', {}, 'Rate', rate));
    }
    if (S.s.recommendation) kids.push(el('button', { type: 'button', class: 'btn small primary', title: S.s.recommendation.title, onclick: () => applyRec(id) }, 'Apply PHAROS recommendation'));
    kids.push(el('button', { type: 'button', class: 'btn small', onclick: () => { store.set('bom.' + id, null); A.render(); } }, 'Reset levers'));
    const t = R0.total;
    const gap = t.cur - c.target;
    kids.push(el('div', { class: 'gauge' }, gaugeSvg(id, t.base, t.cur, c.target), el('span', {}, 'now ', el('b', { text: money(id, t.cur) }), ' · target ', el('b', { text: money(id, c.target) }),
      ' · ', el('b', { text: (gap > 0 ? money(id, gap) + ' to go' : 'on target'), style: 'color:' + (gap > 0 ? '#7B2232' : '#1F8A5B') }))));
    c0.append(el('div', { class: 'ctl' }, kids));
  }
  function applyRec(id) {
    const S = SYS[id], r = S.s.recommendation, c = cfg(id);
    c.target = r.target;
    if (S.s.default_rate && r.rate) c.rate = r.rate;
    c.lev = JSON.parse(JSON.stringify(r.levers));
    Object.keys(r.levers).forEach(lid => pathOf(id, lid).forEach(p => { if (S.kids[p.id] && !c.open.includes(p.id)) c.open.push(p.id); }));
    save(id, c);
    A.render();
  }
  function gaugeSvg(id, base, cur, target) {
    const W = 180, H = 14, mx = Math.max(base, cur, target) * 1.05 || 1, x = v => 2 + (W - 4) * v / mx;
    return sv('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Now against target' },
      sv('rect', { x: 2, y: 5, width: W - 4, height: 4, fill: '#E9E6DE', rx: 2 }),
      sv('rect', { x: 2, y: 5, width: Math.max(0, x(cur) - 2), height: 4, fill: '#051C2C', rx: 2 }),
      sv('line', { x1: x(base), x2: x(base), y1: 2, y2: 12, stroke: '#B3B3B3', 'stroke-width': 1.5 }),
      sv('line', { x1: x(target), x2: x(target), y1: 0, y2: 14, stroke: '#7B2232', 'stroke-width': 2 }));
  }
  function legendSrc() {
    return el('div', { class: 'keyrow' }, ...SRC_ORDER.map(k => el('span', {}, el('span', { class: 'dot', style: 'background:' + SRC[k].c }), SRC[k].name)));
  }
  const canvasW = c => Math.max(520, (c.clientWidth || 900) - 40);

  // ---------- lens: cost map (squarified treemap, two levels) ----------
  function worst(row, s) {
    const sum = row.reduce((a, b) => a + b.a, 0), mx = Math.max(...row.map(r => r.a)), mn = Math.min(...row.map(r => r.a));
    return Math.max(s * s * mx / (sum * sum), sum * sum / (s * s * mn));
  }
  function squarify(items, x, y, w, h) {
    const total = items.reduce((a, b) => a + b.v, 0);
    if (!total || w <= 0 || h <= 0) return [];
    let rest = items.filter(i => i.v > 0).sort((a, b) => b.v - a.v).map(i => Object.assign({}, i, { a: i.v * w * h / total }));
    const res = [];
    while (rest.length) {
      const s = Math.min(w, h);
      let row = [rest[0]], wv = worst(row, s), i = 1;
      while (i < rest.length) { const nr = row.concat(rest[i]), nw = worst(nr, s); if (nw > wv) break; row = nr; wv = nw; i++; }
      const sum = row.reduce((a, b) => a + b.a, 0);
      if (w >= h) { const cw = sum / h; let yy = y; row.forEach(r => { const ch = r.a / cw; res.push(Object.assign(r, { x, y: yy, w: cw, h: ch })); yy += ch; }); x += cw; w -= cw; }
      else { const rh = sum / w; let xx = x; row.forEach(r => { const cw = r.a / rh; res.push(Object.assign(r, { x: xx, y, w: cw, h: rh })); xx += cw; }); y += rh; h -= rh; }
      rest = rest.slice(row.length);
    }
    return res;
  }
  function crumb(c0, id) {
    const f = focus[id] || SYS[id].root.id;
    const p = pathOf(id, f);
    c0.append(el('div', { class: 'crumb' }, ...p.flatMap((l, i) => [i ? ' › ' : '', i < p.length - 1
      ? el('a', { href: '#', onclick: e => { e.preventDefault(); focus[id] = l.id; A.render(); } }, l.name) : el('b', { text: l.name })])));
  }
  RENDER.cost = c0 => {
    const id = state.system;
    controls(c0, id);
    crumb(c0, id);
    const S = SYS[id], R0 = compute(id), f = focus[id] || S.root.id;
    const W = canvasW(c0), H = Math.max(420, Math.min(640, Math.round(W * 0.62)));
    const svg = sv('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Cost map of ' + S.by[f].name + ': each block sized by its cost now' });
    const groups = squarify((S.kids[f] || [S.by[f]]).map(l => ({ l, v: R0.out[l.id].cur })), 0, 0, W, H);
    groups.forEach(g => {
      const gk = S.kids[g.l.id];
      const big = g.w > 120 && g.h > 70;
      if (gk && big) {
        const hd = 20;
        svg.append(sv('rect', { x: g.x + 1, y: g.y + 1, width: g.w - 2, height: hd, fill: '#051C2C' }));
        const hdr = sv('g', { class: 'cell' }, sv('title', {}, 'Open ' + g.l.name));
        hdr.append(sv('rect', { x: g.x + 1, y: g.y + 1, width: g.w - 2, height: hd, fill: 'transparent' }),
          sv('text', { x: g.x + 7, y: g.y + 15, fill: '#fff', 'font-size': 11.5, 'font-weight': 600 }, clip(g.l.name + ' · ' + money(id, R0.out[g.l.id].cur), g.w - 12, 11.5)));
        hdr.addEventListener('click', () => pick(id, g.l.id));
        svg.append(hdr);
        squarify((S.kids[g.l.id] || []).map(l => ({ l, v: R0.out[l.id].cur })).filter(k => k.v > 0), g.x + 1, g.y + hd + 1, g.w - 2, g.h - hd - 2).forEach(k => {
          const sub = S.kids[k.l.id];
          if (sub && k.w > 80 && k.h > 56) {
            // nested: the subsystem's own parts inside it, under a light label strip
            const sh = 15;
            svg.append(sv('rect', { x: k.x + 1, y: k.y + 1, width: k.w - 2, height: sh, fill: '#E9E6DE' }));
            const lab = sv('g', { class: 'cell' }, sv('title', {}, 'Open ' + k.l.name));
            lab.append(sv('rect', { x: k.x + 1, y: k.y + 1, width: k.w - 2, height: sh, fill: 'transparent' }),
              sv('text', { x: k.x + 5, y: k.y + 12, fill: '#051C2C', 'font-size': 10.5, 'font-weight': 600 }, clip(k.l.name + ' · ' + money(id, R0.out[k.l.id].cur), k.w - 10, 10.5)));
            lab.addEventListener('click', () => pick(id, k.l.id));
            svg.append(lab);
            squarify(under(id, k.l.id).map(l => ({ l, v: R0.out[l.id].cur })).filter(q => q.v > 0), k.x + 1, k.y + sh + 1, k.w - 2, k.h - sh - 2).forEach(q => svg.append(cellG(id, q, R0, true)));
          } else svg.append(cellG(id, k, R0, true));
        });
      } else svg.append(cellG(id, g, R0, false));
    });
    if (!groups.length) svg.append(sv('text', { x: 20, y: 40, fill: '#5E676D' }, 'Every line under this node has been removed by a lever.'));
    c0.append(svg, legendSrc(), el('p', { class: 'meta', text: 'Click a block to inspect it; click a dark header to open that branch. Size is cost now, after your levers and rate. ' + B.limit }));
  };
  // Every leaf (part or service) under a node, so the map always shows real lines, never a blended group colour.
  function under(id, lid) { const S = SYS[id], res = []; (function w(x) { const k = S.kids[x]; if (!k) { res.push(S.by[x]); return; } k.forEach(c => w(c.id)); })(lid); return res; }
  function clip(t, w, fs) { const n = Math.max(0, Math.floor(w / (fs * 0.56))); return t.length > n ? t.slice(0, Math.max(0, n - 1)) + '…' : t; }
  function cellG(id, k, R0, inner) {
    const r = R0.out[k.l.id];
    const g = sv('g', { class: 'cell' }, sv('title', {}, k.l.name + ': ' + money(id, r.cur) + ' now, target share ' + money(id, r.tgt)));
    const on = sel[id] === k.l.id;
    g.append(sv('rect', { x: k.x + 1, y: k.y + 1, width: Math.max(0, k.w - 2), height: Math.max(0, k.h - 2), fill: SRC[r.src].c, 'fill-opacity': inner ? 0.82 : 0.92,
      stroke: on ? '#051C2C' : '#fff', 'stroke-width': on ? 3 : 1 }));
    const light = ['other', 'middle_power'].includes(r.src);
    const ink = light ? '#051C2C' : '#fff';
    if (k.w > 54 && k.h > 26) {
      g.append(sv('text', { x: k.x + 6, y: k.y + 15, fill: ink, 'font-size': 11.5, 'font-weight': 600 }, clip(k.l.name, k.w - 10, 11.5)));
      if (k.h > 40) g.append(sv('text', { x: k.x + 6, y: k.y + 30, fill: ink, 'font-size': 11, 'font-family': 'IBM Plex Mono, Consolas, monospace' }, clip(money(id, r.cur) + (r.cur > r.tgt * 1.005 ? ' · +' + money(id, r.cur - r.tgt) + ' over target' : ' · on target'), k.w - 10, 11)));
    }
    g.addEventListener('click', () => pick(id, k.l.id, { focus: false }));
    g.addEventListener('dblclick', () => { if (SYS[id].kids[k.l.id]) { focus[id] = k.l.id; A.render(); } });
    return g;
  }

  // ---------- lens: cost-down (bridge, then every line against its target) ----------
  RENDER.down = c0 => {
    const id = state.system;
    controls(c0, id);
    const S = SYS[id], R0 = compute(id), c = R0.c, t = R0.total;
    const W = canvasW(c0), H = 300, P = { l: 56, r: 16, t: 26, b: 46 };
    const steps = [{ k: 'base', name: 'Planning midpoint', v: t.base, abs: true }];
    if (R0.rateDelta) steps.push({ k: 'rate', name: R0.rateDelta > 0 ? 'Production rate' : 'Lower rate', v: -R0.rateDelta });
    B.levers.forEach(L => { if (R0.saved[L.id]) steps.push({ k: L.id, name: L.name, v: -R0.saved[L.id] }); });
    steps.push({ k: 'now', name: 'Now', v: t.cur, abs: true });
    const mx = Math.max(t.base, c.target, t.cur) * 1.08;
    const y = v => P.t + (H - P.t - P.b) * (1 - v / mx);
    const bw = Math.min(70, (W - P.l - P.r) / steps.length * 0.62), gx = i => P.l + (i + 0.5) * (W - P.l - P.r) / steps.length;
    const svg = sv('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Cost bridge from the planning midpoint to now, against the target' });
    for (let i = 0; i <= 4; i++) { const v = mx * i / 4; svg.append(sv('line', { x1: P.l, x2: W - P.r, y1: y(v), y2: y(v), stroke: '#EEEBE4' }), sv('text', { x: P.l - 6, y: y(v) + 4, 'text-anchor': 'end', 'font-size': 10.5, fill: '#5E676D' }, money(id, v))); }
    let run = 0;
    steps.forEach((s, i) => {
      let y0, y1, fill;
      if (s.abs) { y0 = y(s.v); y1 = y(0); fill = '#051C2C'; run = s.v; }
      else { const a = run, b = run + s.v; y0 = y(Math.max(a, b)); y1 = y(Math.min(a, b)); fill = s.v < 0 ? '#00A9F4' : '#7B2232'; run = b; }
      svg.append(sv('rect', { x: gx(i) - bw / 2, y: y0, width: bw, height: Math.max(1, y1 - y0), fill }));
      svg.append(sv('text', { x: gx(i), y: y0 - 5, 'text-anchor': 'middle', 'font-size': 11, fill: '#1A1C1B', 'font-family': 'IBM Plex Mono, Consolas, monospace' }, (s.abs ? '' : (s.v < 0 ? '−' : '+')) + money(id, Math.abs(s.v))));
      const words = s.name.split(' ');
      words.reduce((acc, w) => { const last = acc[acc.length - 1]; if (last && (last + ' ' + w).length <= 13) acc[acc.length - 1] = last + ' ' + w; else acc.push(w); return acc; }, [])
        .slice(0, 3).forEach((ln, j) => svg.append(sv('text', { x: gx(i), y: H - P.b + 14 + j * 12, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#3E4A52' }, ln)));
    });
    svg.append(sv('line', { x1: P.l, x2: W - P.r, y1: y(c.target), y2: y(c.target), stroke: '#7B2232', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }),
      sv('text', { x: W - P.r, y: y(c.target) - 5, 'text-anchor': 'end', 'font-size': 11, fill: '#7B2232', 'font-weight': 600 }, 'Target ' + money(id, c.target)));
    S.s.benchmarks.forEach(bm => { if (bm.value < mx) svg.append(sv('line', { x1: P.l, x2: W - P.r, y1: y(bm.value), y2: y(bm.value), stroke: '#8FB0FF', 'stroke-dasharray': '2 3' }),
      sv('text', { x: P.l + 4, y: y(bm.value) - 4, 'font-size': 10.5, fill: '#2251FF' }, bm.name + ' ' + money(id, bm.value))); });
    c0.append(svg);
    // Every line against its share of the target: hollow = planning midpoint, solid = now, red tick = target share.
    const allLs = leaves(id).map(l => ({ l, r: R0.out[l.id] })).sort((a, b) => (b.r.cur - b.r.tgt) - (a.r.cur - a.r.tgt));
    const ls = allLs.length > 30 ? allLs.slice(0, 30) : allLs;
    const RH = 19, LW = Math.min(300, W * 0.36), H2 = ls.length * RH + 34, xm = Math.max(...ls.map(o => Math.max(o.r.base, o.r.cur))) * 1.05 || 1;
    const x = v => LW + 10 + (W - LW - 70) * v / xm;
    const s2 = sv('svg', { class: 'viz', viewBox: `0 0 ${W} ${H2}`, role: 'img', 'aria-label': 'Every line against its share of the target, largest gap first' });
    s2.append(sv('text', { x: 0, y: 14, 'font-size': 11, fill: '#5E676D' }, (allLs.length > ls.length ? 'The 30 parts furthest above their share of the target, of ' + allLs.length : 'Every line against its share of the target, largest gap first')),
      sv('text', { x: W - 4, y: 14, 'text-anchor': 'end', 'font-size': 11, fill: '#5E676D' }, 'gap'));
    ls.forEach((o, i) => {
      const yy = 30 + i * RH + RH / 2;
      const g = sv('g', { class: 'cell' }, sv('title', {}, o.l.name + ': midpoint ' + money(id, o.r.base) + ', now ' + money(id, o.r.cur) + ', target share ' + money(id, o.r.tgt)));
      if (sel[id] === o.l.id) g.append(sv('rect', { x: 0, y: yy - RH / 2, width: W, height: RH, fill: '#F4F2ED' }));
      g.append(sv('rect', { x: 0, y: yy - RH / 2, width: W, height: RH, fill: 'transparent' }),
        sv('text', { x: LW, y: yy + 4, 'text-anchor': 'end', 'font-size': 11.5, fill: o.r.cur === 0 ? '#B3B3B3' : '#1A1C1B' }, clip(o.l.name, LW, 11.5)),
        sv('line', { x1: x(0), x2: x(xm / 1.05), y1: yy, y2: yy, stroke: '#EEEBE4' }),
        sv('line', { x1: x(Math.min(o.r.base, o.r.cur)), x2: x(Math.max(o.r.base, o.r.cur)), y1: yy, y2: yy, stroke: '#00A9F4', 'stroke-width': 2 }),
        sv('line', { x1: x(o.r.tgt), x2: x(o.r.tgt), y1: yy - 6, y2: yy + 6, stroke: '#7B2232', 'stroke-width': 2 }),
        sv('circle', { cx: x(o.r.base), cy: yy, r: 4, fill: '#fff', stroke: '#5E676D', 'stroke-width': 1.3 }),
        sv('circle', { cx: x(o.r.cur), cy: yy, r: 4.5, fill: SRC[o.r.src].c }),
        sv('text', { x: W - 4, y: yy + 4, 'text-anchor': 'end', 'font-size': 10.5, 'font-family': 'IBM Plex Mono, Consolas, monospace', fill: o.r.cur > o.r.tgt ? '#7B2232' : '#1F8A5B' },
          (o.r.cur > o.r.tgt ? '+' : '−') + money(id, Math.abs(o.r.cur - o.r.tgt))));
      g.addEventListener('click', () => pick(id, o.l.id, { focus: false }));
      s2.append(g);
    });
    c0.append(s2, el('div', { class: 'keyrow' }, el('span', {}, '○ planning midpoint'), el('span', {}, '● now, coloured by source'), el('span', { style: 'color:#7B2232' }, '| share of target'),
      el('span', { text: 'Pick a line, then pull its levers in the inspector.' })));
  };

  // ---------- lens: Canadian content by value ----------
  // ---------- benchmarks: what every launcher charges per kg, and where this vehicle sits ----------
  RENDER.bench = c0 => {
    const id = state.system, S = SYS[id];
    controls(c0, id);
    const R0 = compute(id), c = R0.c, kg = S.s.payload_kg;
    if (!kg) return;
    const rows = (B.benchmarks_global || []).filter(b => b.per_kg).map(b => ({ name: b.name, sub: b.country, v: b.per_kg, col: SRC[b.bloc] ? SRC[b.bloc].c : '#5E676D', b }));
    const margin = 1.3;   // price = cost x 1.3, the margin behind PHAROS's targets
    rows.push({ name: S.s.name + ' now', sub: 'cost per kg at your levers', v: R0.total.cur * 1e6 / kg, col: '#051C2C', me: 'now' });
    rows.push({ name: S.s.name + ' at target', sub: 'price at target cost plus 30% margin', v: c.target * margin * 1e6 / kg, col: '#7B2232', me: 'tgt' });
    rows.sort((a, b) => a.v - b.v);
    const W = canvasW(c0), RH = 30, LW = Math.min(260, W * 0.34), H = rows.length * RH + 60;
    const lo = 1000, hi = 100000, x = v => LW + 16 + (W - LW - 40) * (Math.log10(Math.max(lo, Math.min(hi, v))) - 3) / 2;
    const svg = sv('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Launch price per kilogram to low Earth orbit, log scale' });
    svg.append(sv('text', { x: 0, y: 14, 'font-size': 11, fill: '#5E676D' }, 'Price per kg to low Earth orbit, C$, log scale'));
    [1000, 2000, 5000, 10000, 20000, 50000, 100000].forEach(t => svg.append(
      sv('line', { x1: x(t), x2: x(t), y1: 26, y2: H - 22, stroke: '#EEEBE4' }),
      sv('text', { x: x(t), y: H - 6, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#5E676D', 'font-family': 'IBM Plex Mono, Consolas, monospace' }, t >= 1000 ? (t / 1000) + 'k' : String(t))));
    rows.forEach((r, i) => {
      const yy = 38 + i * RH;
      const g = sv('g', { class: 'cell' }, sv('title', {}, r.name + ': C$' + Math.round(r.v).toLocaleString() + ' per kg' + (r.b ? '. ' + r.b.basis : '')));
      g.append(sv('text', { x: LW, y: yy, 'text-anchor': 'end', 'font-size': 12, fill: '#1A1C1B', 'font-weight': r.me ? 600 : 400 }, r.name),
        sv('text', { x: LW, y: yy + 12, 'text-anchor': 'end', 'font-size': 10, fill: '#5E676D' }, r.sub),
        sv('line', { x1: x(lo), x2: x(r.v), y1: yy + 2, y2: yy + 2, stroke: r.col, 'stroke-opacity': 0.35, 'stroke-width': 1.5 }),
        sv('circle', { cx: x(r.v), cy: yy + 2, r: r.me ? 7 : 5.5, fill: r.me === 'tgt' ? '#fff' : r.col, stroke: r.col, 'stroke-width': r.me === 'tgt' ? 2.5 : 0 }),
        sv('text', { x: x(r.v) + 11, y: yy + 6, 'font-size': 10.5, 'font-family': 'IBM Plex Mono, Consolas, monospace', fill: '#1A1C1B' }, 'C$' + Math.round(r.v).toLocaleString()));
      if (r.b && r.b.sources[0]) g.addEventListener('click', () => window.open(r.b.sources[0], '_blank', 'noopener'));
      svg.append(g);
    });
    c0.append(svg, el('div', { class: 'keyrow' }, el('span', { style: 'color:#2251FF' }, '● Canada'), el('span', { style: 'color:#00A9F4' }, '● Middle powers'), el('span', { style: 'color:#A8823C' }, '● United States'),
      el('span', {}, '● this vehicle now'), el('span', { style: 'color:#7B2232' }, '○ this vehicle at target price')),
      el('p', { class: 'meta', text: 'Payload basis: ' + (S.s.payload_basis || '') + '. Prices are list or reported figures at C$1.4213 per US$, C$1.62 per euro and C$0.0093 per yen (EV assumptions for euro and yen); payloads to low Earth orbit except Vega C and H3 (sun-synchronous). Click a launcher for its source.' }));
  };

  RENDER.content = c0 => {
    const id = state.system;
    controls(c0, id);
    const R0 = compute(id), t = R0.total, W = canvasW(c0);
    const share = k => (t.mix[k] || 0) / (t.cur || 1);
    const H = 92, svg = sv('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Share of cost now by where each line is sourced' });
    let x0 = 0;
    SRC_ORDER.forEach(k => {
      const w = share(k) * W;
      if (w <= 0) return;
      svg.append(sv('rect', { x: x0, y: 26, width: w, height: 30, fill: SRC[k].c }));
      if (w > 60) svg.append(sv('text', { x: x0 + 6, y: 46, fill: ['other', 'middle_power'].includes(k) ? '#051C2C' : '#fff', 'font-size': 12, 'font-weight': 600 }, pct(share(k))));
      x0 += w;
    });
    const m75 = W * 0.75;
    svg.append(sv('line', { x1: m75, x2: m75, y1: 14, y2: 66, stroke: '#051C2C', 'stroke-width': 2 }),
      sv('text', { x: m75, y: 11, 'text-anchor': 'middle', 'font-size': 11, fill: '#051C2C', 'font-weight': 600 }, '75% Canadian content'),
      sv('text', { x: 0, y: 82, 'font-size': 11, fill: '#3E4A52' }, 'Canada ' + pct(share('canada')) + ' of ' + money(id, t.cur) + ' · United States ' + pct(share('us')) + (share('us') > 0 ? ' (zero-US test fails)' : ' (zero-US test passes)')));
    c0.append(svg, legendSrc());
    const ls = leaves(id).map(l => ({ l, r: R0.out[l.id] })).filter(o => o.r.src !== 'canada' && o.r.cur > 0).sort((a, b) => b.r.cur - a.r.cur);
    const list = el('div', { class: 'list' });
    let cum = share('canada');
    ls.forEach(o => {
      cum += o.r.cur / (t.cur || 1);
      const can = SYS[id].by[o.l.id].levers.includes('make_ca');
      const on = (R0.c.lev[o.l.id] || []).includes('make_ca');
      list.append(el('div', { class: 'row', style: 'grid-template-columns:14px minmax(0,2.4fr) 90px 60px 70px 120px', onclick: () => pick(id, o.l.id, { focus: false }) },
        el('span', { class: 'dot', style: 'background:' + SRC[o.r.src].c }), el('span', { class: 'n', text: o.l.name }),
        el('span', { class: 'num', text: money(id, o.r.cur) }), el('span', { class: 'num meta', text: pct(o.r.cur / (t.cur || 1)) }),
        el('span', { class: 'num meta', title: 'Canadian share if this and every line above it were made in Canada', text: '→ ' + pct(cum) }),
        can ? el('button', { type: 'button', class: 'flip' + (on ? ' on' : ''), onclick: e => { e.stopPropagation(); setLever(id, o.l.id, 'make_ca', !on); } }, on ? 'Made in Canada' : 'Make in Canada')
          : el('span', { class: 'meta', text: 'not a make line' })));
    });
    c0.append(el('h2', { text: 'Lines not yet sourced in Canada, by value' }), list,
      el('p', { class: 'meta', text: 'The arrow column shows the Canadian share reached if this line and every line above it moved to Canada. Content is measured by value, not by counting companies.' }));
  };

  // ---------- lens: suppliers (parts on the left, candidates on the right) ----------
  RENDER.suppliers = c0 => {
    const id = state.system;
    controls(c0, id);
    const R0 = compute(id), W = canvasW(c0);
    const ls = leaves(id);
    const cand = [];
    ls.forEach(l => l.candidates.forEach(cid => { if (!cand.includes(cid)) cand.push(cid); }));
    const RH = 17, H = Math.max(ls.length, cand.length) * RH + 30;
    const lx = Math.min(300, W * 0.34), rx = W - Math.min(280, W * 0.32);
    const ly = i => 20 + i * (H - 30) / Math.max(1, ls.length - 1);
    const ry = i => 20 + i * (H - 30) / Math.max(1, cand.length - 1);
    const colourOf = cid => { if (SYS[cid]) return '#051C2C'; const o = BY[cid]; if (!o) return '#B3B3B3'; if (o.type === 'bottleneck') return '#B4541A'; if (!A.isOrg(o)) return '#5E676D'; return BLOC_COLOUR[bloc(o.jurisdiction)]; };
    const nameOf = cid => SYS[cid] ? SYS[cid].s.name + ' (open the system)' : (BY[cid] ? BY[cid].name : cid);
    const svg = sv('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Parts and the organisations that could supply them' });
    const links = sv('g', {});
    svg.append(links);
    ls.forEach((l, i) => l.candidates.forEach(cid => {
      const j = cand.indexOf(cid), hl = hover && (hover === l.id || hover === cid);
      links.append(sv('path', { d: `M${lx + 8},${ly(i)} C${(lx + rx) / 2},${ly(i)} ${(lx + rx) / 2},${ry(j)} ${rx - 8},${ry(j)}`, fill: 'none',
        stroke: hl ? colourOf(cid) : '#C9CED2', 'stroke-opacity': hover ? (hl ? 0.95 : 0.12) : 0.55, 'stroke-width': hl ? 2 : 1 }));
    }));
    ls.forEach((l, i) => {
      const r = R0.out[l.id];
      const g = sv('g', { class: 'cell' }, sv('title', {}, l.name + (l.candidates.length ? '' : ': no candidate on record')));
      g.append(sv('text', { x: lx, y: ly(i) + 4, 'text-anchor': 'end', 'font-size': 11, fill: l.candidates.length ? '#1A1C1B' : '#7B2232', 'font-weight': sel[id] === l.id ? 700 : 400 }, clip(l.name, lx, 11)),
        sv('circle', { cx: lx + 8, cy: ly(i), r: 4.5, fill: SRC[r.src].c }));
      g.addEventListener('mouseenter', () => { hover = l.id; redraw(); });
      g.addEventListener('mouseleave', () => { hover = null; redraw(); });
      g.addEventListener('click', () => pick(id, l.id, { focus: false }));
      svg.append(g);
    });
    cand.forEach((cid, j) => {
      const g = sv('g', { class: 'cell' }, sv('title', {}, nameOf(cid)));
      g.append(sv('circle', { cx: rx - 8, cy: ry(j), r: 5, fill: colourOf(cid) }),
        sv('text', { x: rx + 2, y: ry(j) + 4, 'font-size': 11, fill: '#1A1C1B' }, clip(nameOf(cid), W - rx - 4, 11)));
      g.addEventListener('mouseenter', () => { hover = cid; redraw(); });
      g.addEventListener('mouseleave', () => { hover = null; redraw(); });
      g.addEventListener('click', () => { if (SYS[cid]) { A.go('cost', { system: cid }); return; } if (BY[cid]) A.select(cid); });
      svg.append(g);
    });
    function redraw() { const c1 = document.getElementById('canvas'), st = c1.scrollTop; c1.replaceChildren(); RENDER.suppliers(c1); c1.scrollTop = st; }
    c0.append(svg, el('div', { class: 'keyrow' },
      ...['canada', 'middle', 'us', 'unknown'].map(k => el('span', {}, el('span', { class: 'dot', style: 'background:' + BLOC_COLOUR[k] }), BLOC_NAME[k])),
      el('span', {}, el('span', { class: 'dot', style: 'background:#B4541A' }), 'Bottleneck'),
      el('span', { style: 'color:#7B2232', text: 'Red part name: no candidate on record' })),
      el('p', { class: 'meta', text: 'Candidates are organisations with a public capability for the line, from the registry. A candidate is not a qualified or contracted supplier.' }));
  };

  // ---------- lens: RFI coverage wheel (Annex A outside, Annex B inside) ----------
  const RFI_STATUS = { Built: '#2251FF', Partial: '#00A9F4', Gap: '#7B2232', 'Not testable on a seat': '#C3C8CC' };
  const famOf = k => /^RFI-2\.1/.test(k) ? 'Sense, make sense, decide, act (s.2.1)' : /^RFI-2\.2/.test(k) ? 'Required capabilities (s.2.2)' : /^RFI-QA/.test(k) ? 'Annex A questions' : 'Annex B (s.2.3)';
  RENDER.rfi = c0 => {
    const items = D.rfi.items;
    const fams = [];
    items.forEach(it => { const f = famOf(it.key); let g = fams.find(x => x.f === f); if (!g) fams.push(g = { f, items: [] }); g.items.push(it); });
    const counts = Object.create(null);
    A.R.objects.forEach(o => { if (state.layers.has(o.layer)) annexB(o).forEach(t => { counts[t.c] = (counts[t.c] || 0) + 1; }); });
    const W = canvasW(c0), H = Math.min(820, Math.max(640, W * 0.8)), cx = W / 2, cy = H / 2, R2 = Math.min(W, H) / 2 - 125, R1 = R2 - 30, Q2 = R1 - 12, Q1 = Q2 * 0.58;
    const svg = sv('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'PHAROS coverage of DND RFI W6381-26-0024: Annex A outside, Annex B risk categories inside' });
    const arc = (r0, r1, a0, a1) => {
      const p = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)], lg = a1 - a0 > Math.PI ? 1 : 0;
      const [x0, y0] = p(r1, a0), [x1, y1] = p(r1, a1), [x2, y2] = p(r0, a1), [x3, y3] = p(r0, a0);
      return `M${x0},${y0} A${r1},${r1} 0 ${lg} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${lg} 0 ${x3},${y3} Z`;
    };
    const gapA = 0.05, total = items.length, span = 2 * Math.PI - gapA * fams.length;
    let a = -Math.PI / 2;
    fams.forEach(g => {
            g.items.forEach(it => {
        const da = span / total, a0 = a + 0.004, a1 = a + da - 0.004, am = (a0 + a1) / 2;
        const on = rfiSel && rfiSel.kind === 'a' && rfiSel.key === it.key;
        const seg = sv('path', { d: arc(R1, R2 + (on ? 8 : 0), a0, a1), fill: RFI_STATUS[it.status] || '#C3C8CC', stroke: on ? '#051C2C' : 'none', 'stroke-width': 2, class: 'cell' });
        seg.append(sv('title', {}, g.f + ' · ' + it.clause + ' · ' + it.requirement + ' · ' + it.status));
        seg.addEventListener('click', () => { rfiSel = { kind: 'a', key: it.key }; state.sel = null; A.render(); });
        svg.append(seg);
        const deg = am * 180 / Math.PI, flip = deg > 90 && deg < 270, lx = cx + (R2 + 12) * Math.cos(am), ly = cy + (R2 + 12) * Math.sin(am);
        svg.append(sv('text', { x: lx, y: ly, 'font-size': 10.5, fill: '#3E4A52', 'text-anchor': flip ? 'end' : 'start', 'dominant-baseline': 'middle',
          transform: `rotate(${flip ? deg - 180 : deg} ${lx} ${ly})` }, clip(it.requirement, 120, 10.5)));
        a += da;
      });
      a += gapA;
    });
    const mx = Math.max(1, ...Object.values(counts));
    Object.keys(ANNEX_B).forEach((k, i) => {
      const a0 = -Math.PI / 2 + i * 2 * Math.PI / 13 + 0.01, a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / 13 - 0.01, am = (a0 + a1) / 2, n = counts[k] || 0;
      const on = rfiSel && rfiSel.kind === 'b' && rfiSel.c === +k;
      const seg = sv('path', { d: arc(Q1, Q2, a0, a1), fill: '#051C2C', 'fill-opacity': 0.1 + 0.85 * Math.sqrt(n / mx), stroke: on ? '#2251FF' : '#fff', 'stroke-width': on ? 3 : 1, class: 'cell' });
      seg.append(sv('title', {}, 'Annex B ' + k + ' · ' + ANNEX_B[k] + ' · ' + n + ' records tagged'));
      seg.addEventListener('click', () => { rfiSel = { kind: 'b', c: +k }; state.sel = null; A.render(); });
      svg.append(seg, sv('text', { x: cx + (Q1 + Q2) / 2 * Math.cos(am), y: cy + (Q1 + Q2) / 2 * Math.sin(am), 'font-size': 11, 'font-weight': 600, fill: Math.sqrt(n / mx) > 0.45 ? '#fff' : '#051C2C', 'pointer-events': 'none', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, k));
    });
    svg.append(sv('text', { x: cx, y: cy - 6, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#051C2C' }, 'RFI ' + D.rfi.rfi),
      sv('text', { x: cx, y: cy + 12, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#5E676D' }, 'as at ' + D.rfi.as_of));
    c0.append(svg, el('div', { class: 'keyrow' }, ...Object.entries(RFI_STATUS).map(([k, v]) => el('span', {}, el('span', { class: 'dot', style: 'background:' + v }), k)),
      el('span', {}, el('span', { class: 'dot', style: 'background:#051C2C' }), 'Inner ring: Annex B categories, darker = more records tagged')),
      el('div', { class: 'keyrow' }, ...Object.keys(ANNEX_B).map(k => el('span', { text: k + ' ' + ANNEX_B[k] }))),
      el('p', { class: 'meta', text: D.rfi.limit + ' Source: ' + D.rfi.source + '. Inner ring: Annex B rule tags on registry records, a starting point for an analyst, not a finding.' }));
  };

  // ---------- inspector ----------
  function inspector(out) {
    if (state.system === 'eco') {
      if (state.view !== 'rfi' || !rfiSel || state.sel) return false;
      out.replaceChildren(...rfiInspector());
      return true;
    }
    const id = state.system;
    if (!SYS[id]) return false;
    if (state.sel && !sel[id]) return false;
    out.replaceChildren(...(sel[id] ? lineInspector(id, sel[id]) : systemInspector(id)));
    return true;
  }
  function systemInspector(id) {
    const S = SYS[id].s;
    const kids = [el('h1', { text: S.name })];
    if (S.recommendation) {
      const r = S.recommendation;
      kids.push(el('div', { class: 'rec' }, el('small', { text: 'PHAROS recommendation' }), el('b', { text: r.title }),
        el('ol', {}, ...r.why.map(w => el('li', { text: w }))),
        el('button', { type: 'button', class: 'btn small primary', onclick: () => applyRec(id) }, 'Apply it to the bill of materials')));
    }
    kids.push(el('p', { text: S.description }), el('p', { class: 'meta', text: 'Unit: ' + S.unit }));
    if (S.benchmarks.length) kids.push(el('h3', { text: 'Benchmarks' }));
    S.benchmarks.forEach(b => kids.push(el('div', { class: 'lev' }, el('div', {}, el('b', { text: b.name + ' · ' + money(id, b.value) }), el('small', { text: b.basis }), ...b.sources.map(u => el('small', {}, link(u)))))));
    kids.push(el('h3', { text: 'How to use it' }), el('ol', {},
      el('li', { text: 'Set a target. It flows down every line in proportion to its planning cost.' }),
      el('li', { text: 'Pick a line in the tree or on the map; its gap to target shows in the inspector.' }),
      el('li', { text: 'Pull levers on that line: remove, relax, redesign, make in Canada, second source, reuse, automate.' }),
      el('li', { text: 'Watch the roll-up, the bridge and Canadian content change. Your choices stay in this browser.' })));
    kids.push(el('p', { class: 'meta', text: B.limit }));
    return kids;
  }
  function rangeSvg(id, l, r) {
    const W = 300, H = 46, lo = Math.min(l.cost[0], r.cur, r.tgt), hi = Math.max(l.cost[1], r.cur, r.tgt) || 1, pad = (hi - lo) * 0.08 || hi * 0.1;
    const x = v => 8 + (W - 16) * (v - (lo - pad)) / ((hi + pad) - (lo - pad));
    return sv('svg', { class: 'rangebar', width: '100%', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Should-cost range, now and target share' },
      sv('rect', { x: x(l.cost[0]), y: 14, width: Math.max(2, x(l.cost[1]) - x(l.cost[0])), height: 10, fill: '#E9EEFF', stroke: '#8FB0FF' }),
      sv('line', { x1: x(r.tgt), x2: x(r.tgt), y1: 8, y2: 30, stroke: '#7B2232', 'stroke-width': 2 }),
      sv('circle', { cx: x(r.cur), cy: 19, r: 5.5, fill: SRC[r.src].c, stroke: '#fff', 'stroke-width': 1.5 }),
      sv('text', { x: x(l.cost[0]), y: 42, 'font-size': 10, fill: '#5E676D', 'text-anchor': 'middle' }, money(id, l.cost[0])),
      sv('text', { x: x(l.cost[1]), y: 42, 'font-size': 10, fill: '#5E676D', 'text-anchor': 'middle' }, money(id, l.cost[1])),
      sv('text', { x: x(r.tgt), y: 6, 'font-size': 10, fill: '#7B2232', 'text-anchor': 'middle' }, 'target'));
  }
  // Cost build-up: what is bought in, labour, test and quality, overhead and margin, summed over every part below.
  const BUILD = [['bought_in', 'Bought in', '#051C2C'], ['labour', 'Labour', '#2251FF'], ['test_qa', 'Test and quality', '#00A9F4'], ['overhead_margin', 'Overhead and margin', '#D6C49B']];
  function buildUp(id, lid, R0) {
    const tot = { bought_in: 0, labour: 0, test_qa: 0, overhead_margin: 0 }, profs = {};
    under(id, lid).forEach(l => { if (!l.build) return; const v = R0.out[l.id].cur; BUILD.forEach(([k]) => { tot[k] += v * l.build[k]; }); profs[l.build.profile] = (profs[l.build.profile] || 0) + v; });
    const sum = BUILD.reduce((a, [k]) => a + tot[k], 0);
    if (!sum) return [];
    const W = 300, H = 16;
    let x = 0;
    const svg = sv('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Cost build-up' });
    BUILD.forEach(([k, name, col]) => { const w = W * tot[k] / sum; svg.append(sv('rect', { x, y: 0, width: Math.max(0, w - 1), height: H, fill: col }, sv('title', {}, name + ' ' + money(id, tot[k])))); x += w; });
    const out = [el('h3', { text: 'Cost build-up' }), svg,
      el('div', { class: 'keyrow' }, ...BUILD.map(([k, name, col]) => el('span', {}, el('b', { text: '■ ', style: 'color:' + col }), name + ' ' + money(id, tot[k]) + ' · ' + pct(tot[k] / sum))))];
    const l = SYS[id].by[lid];
    if (l.build && B.build_profiles && B.build_profiles[l.build.profile]) {
      const P = B.build_profiles[l.build.profile];
      out.push(el('p', { class: 'meta', text: P.name + ': ' + P.basis + ' Shares are EV analysis.' }));
    }
    const ch = SYS[id].kids[lid];
    if (ch) {
      out.push(el('h3', { text: 'Built up from' }));
      const ul = el('ul', { class: 'src' });
      ch.slice().sort((a, b) => R0.out[b.id].cur - R0.out[a.id].cur).forEach(k => ul.append(el('li', {},
        el('a', { href: '#', onclick: e => { e.preventDefault(); pick(id, k.id); } }, k.name), ' · ' + money(id, R0.out[k.id].cur) + ' · ' + SRC[R0.out[k.id].src].name.split(' · ')[0])));
      out.push(ul);
    }
    return out;
  }
  function lineInspector(id, lid) {
    const S = SYS[id], l = S.by[lid], R0 = compute(id), r = R0.out[lid], c = R0.c;
    const kids = [];
    const p = pathOf(id, lid);
    kids.push(el('div', { class: 'crumb' }, ...p.slice(0, -1).flatMap((x, i) => [i ? ' › ' : '', el('a', { href: '#', onclick: e => { e.preventDefault(); pick(id, x.id); } }, x.name)])));
    kids.push(el('h1', { text: l.name }), el('div', {},
      el('span', { class: 'chip', text: l.kind === 'good' ? 'Good' : 'Service' }), el('span', { class: 'chip ' + l.layer, text: l.layer.replace('-', ' ') }),
      el('span', { class: 'chip', text: 'evidence: ' + l.evidence }), el('span', { class: 'chip', text: 'as at ' + l.as_of })));
    kids.push(rangeSvg(id, l, r));
    const kv = el('dl', { class: 'kv' });
    const add = (k, v) => { if (v != null && v !== '') kv.append(el('dt', { text: k }), el('dd', {}, v)); };
    add('Should-cost', money(id, l.cost[0]) + ' to ' + money(id, l.cost[1]) + ' (midpoint ' + money(id, r.base) + ')');
    add('Now', money(id, r.cur) + (r.cur !== r.base ? ' after levers and rate' : ''));
    add('Share of target', money(id, r.tgt));
    add('Gap', el('b', { text: (r.cur > r.tgt ? money(id, r.cur - r.tgt) + ' above' : money(id, r.tgt - r.cur) + ' below'), style: 'color:' + (r.cur > r.tgt ? '#7B2232' : '#1F8A5B') }));
    const srcNow = S.kids[lid] ? Object.keys(r.mix).sort((a, b) => r.mix[b] - r.mix[a]).map(k => SRC[k].name.split(' · ')[0] + ' ' + pct(r.mix[k] / (r.cur || 1))).join(', ') : SRC[r.src].name;
    add(S.kids[lid] ? 'Sourced from (by value)' : 'Sourced from', srcNow + (!S.kids[lid] && r.src !== l.source_today ? ' (today: ' + SRC[l.source_today].name + ')' : ''));
    if (l.qty) add('Quantity', String(l.qty));
    add('Unit', S.s.unit);
    kids.push(kv);
    kids.push(...buildUp(id, lid, R0));
    // Levers: the line's own, plus any pulled on a parent (which apply to every part below it).
    const inh = [];
    p.slice(0, -1).forEach(a => (c.lev[a.id] || []).forEach(k => inh.push({ k, from: a })));
    if (l.levers.length || inh.length) {
      kids.push(el('h3', { text: 'Cost-down levers' }));
      if (S.kids[lid] && l.levers.length) kids.push(el('p', { class: 'meta', text: 'A lever here applies to every part below this line.' }));
      l.levers.forEach(k => {
        const L = LEV[k], on = (c.lev[lid] || []).includes(k);
        const cb = el('input', { type: 'checkbox', 'aria-label': L.name });
        cb.checked = on;
        cb.addEventListener('change', () => setLever(id, lid, k, cb.checked));
        const eff = k === 'eliminate' ? 'removes the line' : 'removes ' + Math.round(L.effect[0] * 100) + '–' + Math.round(L.effect[1] * 100) + '% (midpoint used)';
        kids.push(el('label', { class: 'lev' }, cb, el('div', {}, el('b', { text: L.name }), el('small', { text: eff }), el('small', { text: L.basis }))));
      });
      inh.forEach(x => kids.push(el('div', { class: 'lev' }, el('span', { text: '↳' }), el('div', {}, el('b', { text: LEV[x.k].name }), el('small', {}, 'pulled on ', el('a', { href: '#', onclick: e => { e.preventDefault(); pick(id, x.from.id); } }, x.from.name))))));
    }
    if (l.candidates.length) {
      kids.push(el('h3', { text: 'Who could supply it' }));
      const ul = el('ul', { class: 'src' });
      l.candidates.forEach(cid => {
        if (SYS[cid]) { ul.append(el('li', {}, el('a', { href: '#', onclick: e => { e.preventDefault(); A.go('cost', { system: cid }); } }, SYS[cid].s.name + ': open the system'))); return; }
        const o = BY[cid];
        if (!o) return;
        const rd = bpb(o);
        ul.append(el('li', {}, el('a', { href: '#', onclick: e => { e.preventDefault(); A.select(cid); } }, o.name), ' · ' + (o.jurisdiction || 'control not determined') + (rd.v !== 'Not applicable' ? ' · ' + rd.v : '')));
      });
      kids.push(ul, el('p', { class: 'meta', text: 'Public-capability candidates from the registry; not qualified or contracted suppliers.' }));
    }
    if (l.basis) kids.push(el('h3', { text: 'Basis' }), el('p', { text: l.basis }));
    if (l.note) kids.push(el('p', { class: 'meta', text: l.note }));
    kids.push(el('h3', { text: 'Sources' }));
    const src = el('ul', { class: 'src' });
    l.sources.forEach(u => src.append(el('li', {}, link(u))));
    if (!l.sources.length) src.append(el('li', { text: 'EV analysis: planning range, no external figure for this line yet.' }));
    kids.push(src);
    kids.push(el('h3', { text: 'Your notes (kept in this browser)' }));
    const ta = el('textarea', { class: 'notes', 'aria-label': 'Notes on ' + l.name });
    ta.value = store.get('note.bom.' + lid, '');
    ta.addEventListener('input', () => store.set('note.bom.' + lid, ta.value));
    kids.push(ta, el('p', { class: 'meta', text: 'Right of correction: if a figure or a candidate here is wrong, open an issue in the repository and it will be corrected.' }));
    return kids;
  }
  function rfiInspector() {
    const kids = [];
    if (rfiSel.kind === 'a') {
      const it = D.rfi.items.find(x => x.key === rfiSel.key);
      kids.push(el('h1', { text: it.requirement }), el('div', {}, el('span', { class: 'chip', text: it.clause }), el('span', { class: 'chip ev-analysis', text: 'ev analysis' }),
        el('span', { class: 'chip', text: it.status, style: 'background:' + (RFI_STATUS[it.status] || '#C3C8CC') + ';color:#fff' }), el('span', { class: 'chip', text: 'as at ' + it.date })));
      const kv = el('dl', { class: 'kv' });
      kv.append(el('dt', { text: 'What PHAROS does today' }), el('dd', { text: it.basis }), el('dt', { text: 'Biggest gap' }), el('dd', { text: it.gap }), el('dt', { text: 'Family' }), el('dd', { text: famOf(it.key) }));
      kids.push(kv, el('p', { class: 'meta', text: D.rfi.limit }));
    } else {
      const k = rfiSel.c;
      const tagged = A.R.objects.filter(o => state.layers.has(o.layer) && annexB(o).some(t => t.c === k));
      kids.push(el('h1', { text: 'Annex B ' + k + ': ' + ANNEX_B[k] }), el('p', { class: 'meta', text: tagged.length + ' records carry this rule tag. Tags are a starting point for an analyst, not a finding.' }));
      const ul = el('ul', { class: 'src' });
      tagged.slice(0, 80).forEach(o => ul.append(el('li', {}, el('a', { href: '#', onclick: e => { e.preventDefault(); A.select(o.id); } }, o.name), ' · ' + annexB(o).find(t => t.c === k).why)));
      kids.push(ul);
    }
    return kids;
  }

  window.PHAROS_BOM = {
    rail, inspector,
    clearSel() { for (const k in sel) sel[k] = null; rfiSel = null; },
  };
})();
