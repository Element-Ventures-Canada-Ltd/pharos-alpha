// Handling: Unclassified — public
// SPDX-License-Identifier: Apache-2.0
// PHAROS Open visual engines: the Galaxy (a product-space style map of the whole ontology) and the dependency
// knowledge graph (a radial map of tiers 1 to 4 upstream of one target). Plain JavaScript, no dependencies, no network.
// Engines draw only; app.js decides what each node means. Text is drawn on canvas or set with textContent.
window.PHAROS_VIZ = (() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const FONT = '"Schibsted Grotesk", "Helvetica Neue", Arial, sans-serif';
  const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Seeded random so the same registry always draws the same galaxy.
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------------------------------------------------------------- Galaxy
  // nodes: [{id, name, group, r, colour, labelRank}]  links: [{s, t}] (indices)  groups: [{name}]
  function galaxy(canvas, cfg) {
    const ctx = canvas.getContext('2d');
    const N = cfg.nodes, L = cfg.links, G = cfg.groups;
    const rand = rng(1294);
    // Continents on an ellipse, like regions of a product space.
    const anchors = G.map((g, i) => {
      const a = -Math.PI / 2 + (i / G.length) * Math.PI * 2;
      return { x: Math.cos(a) * 760, y: Math.sin(a) * 470 };
    });
    N.forEach(n => {
      const an = anchors[n.group] || { x: 0, y: 0 };
      n.x = an.x + (rand() - 0.5) * 160; n.y = an.y + (rand() - 0.5) * 160; n.vx = 0; n.vy = 0;
    });
    const deg = new Array(N.length).fill(0);
    L.forEach(l => { deg[l.s]++; deg[l.t]++; });
    const nbr = N.map(() => []);
    L.forEach(l => { nbr[l.s].push(l.t); nbr[l.t].push(l.s); });

    let alpha = 1, raf = null, stopped = false;
    const CELL = 36;
    function tick() {
      // Links pull related records together.
      for (const l of L) {
        const a = N[l.s], b = N[l.t];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        const k = (d - 26) / d * 0.035 * alpha * (a.group === b.group ? 1 : 0.06);
        const wa = 1 / (1 + deg[l.s] * 0.15), wb = 1 / (1 + deg[l.t] * 0.15);
        a.vx += dx * k * wa; a.vy += dy * k * wa; b.vx -= dx * k * wb; b.vy -= dy * k * wb;
      }
      // Each record leans toward its continent.
      for (const n of N) { const an = anchors[n.group]; if (an) { n.vx += (an.x - n.x) * 0.018 * alpha; n.vy += (an.y - n.y) * 0.018 * alpha; } }
      // Short-range repulsion on a grid keeps the map readable without an all-pairs pass.
      const grid = new Map();
      N.forEach((n, i) => { const key = Math.floor(n.x / CELL) + ',' + Math.floor(n.y / CELL); (grid.get(key) || grid.set(key, []).get(key)).push(i); });
      N.forEach((n, i) => {
        const cx = Math.floor(n.x / CELL), cy = Math.floor(n.y / CELL);
        for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gy = cy - 1; gy <= cy + 1; gy++) {
          const cell = grid.get(gx + ',' + gy); if (!cell) continue;
          for (const j of cell) {
            if (j <= i) continue;
            const m = N[j]; let dx = m.x - n.x, dy = m.y - n.y; let d2 = dx * dx + dy * dy;
            if (d2 === 0) { dx = rand() - 0.5; dy = rand() - 0.5; d2 = dx * dx + dy * dy; }
            const min = n.r + m.r + 5;
            if (d2 < CELL * CELL) {
              const d = Math.sqrt(d2); const f = (d < min ? 0.5 * (min - d) / d : 14 / d2) * (0.4 + alpha);
              n.vx -= dx * f; n.vy -= dy * f; m.vx += dx * f; m.vy += dy * f;
            }
          }
        }
      });
      for (const n of N) { n.vx *= 0.62; n.vy *= 0.62; n.x += n.vx; n.y += n.vy; }
      alpha *= 0.985;
    }

    // View transform.
    let W = 0, H = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
    function fit() {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      N.forEach(n => { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y); });
      if (!isFinite(x0)) return;
      const pad = 40;
      scale = Math.min((W - pad * 2) / Math.max(1, x1 - x0), (H - pad * 2) / Math.max(1, y1 - y0), 2.2);
      ox = W / 2 - (x0 + x1) / 2 * scale; oy = H / 2 - (y0 + y1) / 2 * scale;
    }
    function resize() {
      const r = canvas.getBoundingClientRect();
      dpr = window.devicePixelRatio || 1; W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }

    let hover = -1;
    const idx = Object.create(null); N.forEach((n, i) => { idx[n.id] = i; });
    function draw() {
      if (stopped) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const sel = cfg.selected ? idx[cfg.selected()] : undefined;
      const focus = hover >= 0 ? hover : sel;
      const lit = new Set(); if (focus != null && focus >= 0) { lit.add(focus); nbr[focus].forEach(j => lit.add(j)); }
      const hl = cfg.highlight ? cfg.highlight() : null;   // Set of ids, or null
      const X = n => n.x * scale + ox, Y = n => n.y * scale + oy;
      // Links: hairlines, darker around the focus.
      ctx.lineWidth = 0.6;
      for (const same of [false, true]) {
        ctx.strokeStyle = same ? 'rgba(62,74,82,0.13)' : 'rgba(62,74,82,0.035)';
        ctx.beginPath();
        for (const l of L) { if ((N[l.s].group === N[l.t].group) !== same) continue; ctx.moveTo(X(N[l.s]), Y(N[l.s])); ctx.lineTo(X(N[l.t]), Y(N[l.t])); }
        ctx.stroke();
      }
      if (focus != null && focus >= 0) {
        ctx.strokeStyle = 'rgba(5,28,44,0.55)'; ctx.lineWidth = 1.1; ctx.beginPath();
        nbr[focus].forEach(j => { ctx.moveTo(X(N[focus]), Y(N[focus])); ctx.lineTo(X(N[j]), Y(N[j])); });
        ctx.stroke();
      }
      // Continent names, set large and quiet, as on an atlas.
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      G.forEach((g, gi) => {
        let sx = 0, sy = 0, c = 0, ymin = Infinity; N.forEach(n => { if (n.group === gi) { sx += n.x; sy += n.y; c++; ymin = Math.min(ymin, n.y); } });
        if (!c) return;
        ctx.font = '600 11px ' + FONT; ctx.fillStyle = 'rgba(94,103,109,0.85)';
        const label = g.name.toUpperCase() + '  ' + c.toLocaleString('en-CA');
        ctx.save(); ctx.letterSpacing = '0.12em'; ctx.fillText(label, sx / c * scale + ox, ymin * scale + oy - 16); ctx.restore();
      });
      // Nodes.
      const dim = (focus != null && focus >= 0) || hl;
      N.forEach((n, i) => {
        const on = (!dim) || lit.has(i) || (hl && hl.has(n.id));
        const r = Math.max(1.4, n.r * Math.min(1.6, Math.max(0.7, scale)));
        ctx.globalAlpha = on ? 1 : 0.16;
        ctx.beginPath(); ctx.arc(X(n), Y(n), r, 0, Math.PI * 2);
        ctx.fillStyle = n.colour; ctx.fill();
        ctx.lineWidth = 0.8; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
        if (n.ring) { ctx.lineWidth = 1.4; ctx.strokeStyle = n.ring; ctx.beginPath(); ctx.arc(X(n), Y(n), r + 2.2, 0, Math.PI * 2); ctx.stroke(); }
      });
      ctx.globalAlpha = 1;
      if (sel != null && sel >= 0) { const n = N[sel]; ctx.lineWidth = 2; ctx.strokeStyle = '#2251FF'; ctx.beginPath(); ctx.arc(X(n), Y(n), n.r * Math.max(1, scale) + 5, 0, Math.PI * 2); ctx.stroke(); }
      // Labels: the most connected records, then whatever is in focus. White halo so they read over links.
      const want = new Set();
      N.forEach((n, i) => { if (n.labelRank != null && n.labelRank < (scale > 1.4 ? 60 : 26)) want.add(i); });
      lit.forEach(i => want.add(i));
      if (hl) N.forEach((n, i) => { if (hl.has(n.id) && hl.size < 40) want.add(i); });
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const boxes = [];
      const order = [...want].sort((a, b) => (a === focus ? -1 : b === focus ? 1 : (N[a].labelRank ?? 1e9) - (N[b].labelRank ?? 1e9)));
      order.forEach(i => {
        const n = N[i]; if (dim && !lit.has(i) && !(hl && hl.has(n.id))) return;
        const strong = i === focus;
        ctx.font = (strong ? '600 13px ' : '500 11px ') + FONT;
        const tx = X(n) + n.r * Math.max(1, scale) + 4, ty = Y(n);
        const s = n.name.length > 38 ? n.name.slice(0, 36) + '…' : n.name;
        const w = ctx.measureText(s).width, box = [tx - 2, ty - 8, tx + w + 2, ty + 8];
        if (!strong && boxes.some(q => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1])) return;
        boxes.push(box);
        ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.strokeText(s, tx, ty);
        ctx.fillStyle = strong ? '#051C2C' : '#1A1C1B'; ctx.fillText(s, tx, ty);
      });
    }

    function run() {
      if (stopped) return;
      for (let k = 0; k < 4; k++) tick();
      fit(); draw();
      if (alpha > 0.03) raf = requestAnimationFrame(run); else { raf = null; fit(); draw(); }
    }

    // Interaction: pan, zoom to cursor, hover, click.
    function pick(mx, my) {
      let best = -1, bd = 1e9;
      N.forEach((n, i) => { const dx = n.x * scale + ox - mx, dy = n.y * scale + oy - my, d = dx * dx + dy * dy, r = n.r * Math.max(1, scale) + 5; if (d < r * r && d < bd) { bd = d; best = i; } });
      return best;
    }
    let drag = null, moved = false;
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ox, oy }; moved = false; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; ox = drag.ox + dx; oy = drag.oy + dy; draw(); return; }
      const h = pick(e.clientX - r.left, e.clientY - r.top);
      if (h !== hover) { hover = h; canvas.style.cursor = h >= 0 ? 'pointer' : 'grab'; draw(); if (cfg.onHover) cfg.onHover(h >= 0 ? N[h].id : null, e); }
    });
    canvas.addEventListener('pointerup', e => {
      const r = canvas.getBoundingClientRect();
      if (drag && !moved) { const h = pick(e.clientX - r.left, e.clientY - r.top); if (h >= 0 && cfg.onSelect) cfg.onSelect(N[h].id); }
      drag = null;
    });
    canvas.addEventListener('pointerleave', () => { if (hover !== -1) { hover = -1; draw(); if (cfg.onHover) cfg.onHover(null); } });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const r = canvas.getBoundingClientRect(); const mx = e.clientX - r.left, my = e.clientY - r.top;
      const f = Math.exp(-e.deltaY * 0.0015); const ns = Math.min(12, Math.max(0.2, scale * f));
      ox = mx - (mx - ox) * ns / scale; oy = my - (my - oy) * ns / scale; scale = ns; draw();
    }, { passive: false });
    const ro = window.ResizeObserver ? new ResizeObserver(() => { resize(); if (!raf) fit(); draw(); }) : null;
    if (ro) ro.observe(canvas);

    resize();
    if (reduceMotion()) { while (alpha > 0.03) tick(); fit(); draw(); } else run();
    return {
      draw,
      reset() { fit(); draw(); },
      stop() { stopped = true; if (raf) cancelAnimationFrame(raf); if (ro) ro.disconnect(); },
      recolour(fn) { N.forEach(n => { const c = fn(n.id); n.colour = c.colour; n.ring = c.ring || null; }); draw(); },
      focus(id) {
        const i = idx[id]; if (i == null) return;
        const n = N[i]; scale = Math.max(scale, 1.8); ox = W / 2 - n.x * scale; oy = H / 2 - n.y * scale; draw();
      },
    };
  }

  // ---------------------------------------------------------------- Dependency knowledge graph
  // root: {id, name}; items: [{id, name, tier, via, colour, flagged}] tiers 1..4, each pointing at its parent (via).
  function radial(svg, cfg) {
    const size = cfg.size || 760, R = size / 2 - 110, cx = size / 2, cy = size / 2;
    svg.setAttribute('viewBox', '0 0 ' + size + ' ' + size);
    svg.replaceChildren();
    const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) if (v != null) e.setAttribute(k, String(v)); return e; };
    const kids = Object.create(null);
    cfg.items.forEach(it => { (kids[it.via] = kids[it.via] || []).push(it); });
    // Leaf counts give each branch its share of the circle, as in a sunburst.
    const leaves = id => { const k = kids[id]; return k && k.length ? k.reduce((s, c) => s + leaves(c.id), 0) : 1; };
    const pos = Object.create(null);
    const maxT = Math.max(1, ...cfg.items.map(i => i.tier));
    pos[cfg.root.id] = { x: cx, y: cy, a: 0, r: 0 };
    (function place(id, a0, a1, depth) {
      const k = (kids[id] || []).slice().sort((p, q) => (p.colourKey || '').localeCompare(q.colourKey || '') || p.name.localeCompare(q.name));
      const total = k.reduce((s, c) => s + leaves(c.id), 0) || 1;
      let a = a0;
      k.forEach(c => {
        const span = (a1 - a0) * leaves(c.id) / total, mid = a + span / 2, r = R * (0.18 + 0.82 * depth / maxT);
        pos[c.id] = { x: cx + Math.cos(mid) * r, y: cy + Math.sin(mid) * r, a: mid, r };
        place(c.id, a, a + span, depth + 1);
        a += span;
      });
    })(cfg.root.id, -Math.PI / 2, Math.PI * 1.5, 1);

    const gRings = mk('g'), gLinks = mk('g', { fill: 'none' }), gNodes = mk('g'), gLabels = mk('g');
    for (let t = 1; t <= maxT; t++) {
      const n = cfg.items.filter(i => i.tier === t).length;
      const rr = R * (0.18 + 0.82 * t / maxT);
      gRings.append(mk('circle', { cx, cy, r: rr, fill: 'none', stroke: '#E2DED3', 'stroke-width': 1, 'stroke-dasharray': t === maxT ? null : '2 4' }));
      const la = -Math.PI * 0.62;
      const lab = mk('text', { x: cx + Math.cos(la) * rr, y: cy + Math.sin(la) * rr, 'text-anchor': 'middle', 'font-size': 10.5, 'font-family': FONT, 'font-weight': 600, fill: '#5E676D', 'letter-spacing': '0.08em', stroke: '#FFFFFF', 'stroke-width': 4, 'paint-order': 'stroke' });
      lab.textContent = 'TIER ' + t + (n ? '  ·  ' + n : '');
      gRings.append(lab);
    }
    const nodeEls = Object.create(null), linkEls = [];
    cfg.items.forEach(it => {
      const p = pos[it.id], q = pos[it.via]; if (!p || !q) return;
      // A curve that leaves the parent along its own angle, like a radial tree.
      const mr = (p.r + q.r) / 2;
      const c1 = { x: cx + Math.cos(q.a) * mr, y: cy + Math.sin(q.a) * mr }, c2 = { x: cx + Math.cos(p.a) * mr, y: cy + Math.sin(p.a) * mr };
      const d = q.r === 0 ? `M${q.x},${q.y} Q${c2.x},${c2.y} ${p.x},${p.y}` : `M${q.x},${q.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${p.x},${p.y}`;
      const path = mk('path', { d, stroke: it.flagged ? 'rgba(123,34,50,0.55)' : 'rgba(62,74,82,0.28)', 'stroke-width': it.tier === 1 ? 1.6 : 1 });
      path.dataset.a = it.id; path.dataset.b = it.via;
      gLinks.append(path); linkEls.push(path);
    });
    const node = (id, name, colour, r, flagged, isRoot) => {
      const p = pos[id]; if (!p) return;
      const g = mk('g', { transform: `translate(${p.x},${p.y})`, tabindex: 0, role: 'button', 'aria-label': name });
      if (flagged) g.append(mk('circle', { r: r + 3.5, fill: 'none', stroke: '#7B2232', 'stroke-width': 1.6 }));
      g.append(mk('circle', { r, fill: colour, stroke: '#FFFFFF', 'stroke-width': isRoot ? 3 : 1.2 }));
      const t = mk('title'); t.textContent = name; g.append(t);
      g.addEventListener('click', () => cfg.onSelect && cfg.onSelect(id));
      g.addEventListener('dblclick', () => cfg.onRecentre && cfg.onRecentre(id));
      g.addEventListener('keydown', e => { if (e.key === 'Enter') cfg.onSelect && cfg.onSelect(id); });
      g.addEventListener('mouseenter', () => light(id));
      g.addEventListener('mouseleave', () => light(null));
      g.style.cursor = 'pointer';
      gNodes.append(g); nodeEls[id] = g;
    };
    node(cfg.root.id, cfg.root.name, '#051C2C', 13, false, true);
    cfg.items.forEach(it => node(it.id, it.name, it.colour, [0, 7, 5.5, 4.5, 3.8][it.tier], it.flagged));
    // Labels: centre, tier 1 and tier 2 always; deeper tiers on hover. Text runs outward along the radius.
    const label = (id, name, tier, strong) => {
      const p = pos[id]; if (!p) return;
      const deg = p.a * 180 / Math.PI, flip = Math.cos(p.a) < 0;
      const off = [0, 11, 9, 8, 7][tier];
      const t = mk('text', { 'font-family': FONT, 'font-size': strong ? 12 : tier === 1 ? 11 : 9.5, 'font-weight': strong || tier === 1 ? 600 : 400,
        fill: '#1A1C1B', 'dominant-baseline': 'middle', 'text-anchor': flip ? 'end' : 'start', stroke: '#FFFFFF', 'stroke-width': 3, 'paint-order': 'stroke',
        transform: `translate(${p.x},${p.y}) rotate(${flip ? deg + 180 : deg}) translate(${flip ? -off : off},0)` });
      t.textContent = name.length > 34 ? name.slice(0, 32) + '…' : name;
      t.dataset.id = id;
      gLabels.append(t);
      return t;
    };
    const rootLab = mk('text', { x: cx, y: cy + 26, 'text-anchor': 'middle', 'font-family': FONT, 'font-size': 13, 'font-weight': 700, fill: '#051C2C', stroke: '#FFFFFF', 'stroke-width': 4, 'paint-order': 'stroke' });
    rootLab.textContent = cfg.root.name; gLabels.append(rootLab);
    const crowd = cfg.items.filter(i => i.tier === 2).length > 70;
    const hoverLabels = [];
    cfg.items.forEach(it => {
      const t = label(it.id, it.name, it.tier, false);
      if (t && (it.tier > 2 || (it.tier === 2 && crowd))) { t.setAttribute('opacity', 0); hoverLabels.push(t); }
    });
    function light(id) {
      const path = new Set();
      if (id) { let cur = id; const viaOf = Object.create(null); cfg.items.forEach(i => { viaOf[i.id] = i.via; }); while (cur) { path.add(cur); cur = viaOf[cur]; } }
      linkEls.forEach(l => { const on = id && path.has(l.dataset.a) && path.has(l.dataset.b); l.setAttribute('stroke-opacity', id ? (on ? 1 : 0.25) : 1); l.setAttribute('stroke-width', on ? 2.2 : (l.getAttribute('stroke-width') === '2.2' ? 1 : l.getAttribute('stroke-width'))); });
      Object.entries(nodeEls).forEach(([k, g]) => g.setAttribute('opacity', id && !path.has(k) ? 0.3 : 1));
      hoverLabels.forEach(t => t.setAttribute('opacity', id && path.has(t.dataset.id) ? 1 : 0));
    }
    svg.append(gRings, gLinks, gNodes, gLabels);
    return { light };
  }

  return { galaxy, radial };
})();
