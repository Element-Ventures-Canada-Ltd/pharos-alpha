/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
 * ev-viz.js v1.2 (20 Dec 2026; v1.1 adds ARK-style lead paragraph, EV.wright learning curve, forecast markers; v1.2 adds EV.combo dual axis per Azon's ruling and bare panels for dashboards): the EV exhibit library.
 * One library for every EV chart and graph: web pages, PHAROS canvases, report PDFs, slides.
 * Needs D3 v7 (and d3-sankey for EV.flow). Light only, EV Dossier Water tokens, EV mark on every exhibit.
 * Every exhibit = finding title + what is drawn + the drawing + source line + EV mark.
 * Chooser: which question -> which form. See STANDARD.md in the same folder.
 */
(function (root) {
  'use strict';
  const T = {
    navy: '#051C2C', ink: '#222222', slate: '#4D4D4D', blue: '#2251FF', bright: '#00A9F4',
    pale: '#E8F1FD', pale2: '#C9D6FF', mark: '#8FB0FF', surface: '#F0F0F0', line: '#D9D9D9',
    grey: '#B3B3B3', ox: '#8C1D2C', neck: '#D0021B', gapFill: '#F7DADF'
  };
  // Node colour = who controls it (design brief rule 5). Validated 19 Dec: all-pairs CVD dE >= 18.
  const CTL = {
    canada: { c: T.blue, n: 'Canadian-controlled' },
    middle_power: { c: T.mark, n: 'Allied or middle power' },
    us: { c: T.ox, n: 'US-controlled' },
    other: { c: '#E0697B', n: 'Other foreign' },
    gap: { c: T.grey, n: 'No source or controller unknown' }
  };
  const FONT = { ui: "'Schibsted Grotesk',system-ui,sans-serif", serif: "'Newsreader',Georgia,serif",
    label: "'Sofia Sans Condensed','Schibsted Grotesk',sans-serif", mono: "'IBM Plex Mono',ui-monospace,monospace" };
  const MARK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" aria-label="Element Ventures"><g><path d="M84 66Q150 -6 216 66" fill="none" stroke="#B3B3B3" stroke-width="15" stroke-linecap="round"/><circle cx="150" cy="26" r="14" fill="#B3B3B3"/></g><g transform="rotate(90 150 150)"><path d="M97 54Q150 0 203 54" fill="none" stroke="#B3B3B3" stroke-width="15" stroke-linecap="round"/><circle cx="150" cy="26" r="14" fill="#B3B3B3"/></g><g transform="rotate(180 150 150)"><path d="M97 54Q150 0 203 54" fill="none" stroke="#B3B3B3" stroke-width="15" stroke-linecap="round"/><circle cx="150" cy="26" r="14" fill="#B3B3B3"/></g><g transform="rotate(270 150 150)"><path d="M97 54Q150 0 203 54" fill="none" stroke="#B3B3B3" stroke-width="15" stroke-linecap="round"/><circle cx="150" cy="26" r="14" fill="#B3B3B3"/></g><rect x="125" y="67" width="50" height="50" rx="6" fill="#00A9F4" transform="rotate(45 150 92)"/><rect x="67" y="125" width="50" height="50" rx="6" fill="#2251FF" transform="rotate(45 92 150)"/><rect x="183" y="125" width="50" height="50" rx="6" fill="#8FB0FF" transform="rotate(45 208 150)"/><rect x="125" y="183" width="50" height="50" rx="6" fill="#051C2C" transform="rotate(45 150 208)"/><circle cx="150" cy="150" r="16" fill="#B3B3B3"/></svg>';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = {
    m: v => 'C$' + (Math.abs(v) >= 100 ? Math.round(v) : (+v).toFixed(1)) + 'M',
    b: v => 'C$' + (+v).toFixed(1) + 'B',
    n: v => d3.format(',')(Math.round(v)),
    pct: v => Math.round(v * 100) + '%'
  };

  // ---------- tooltip (one per page) ----------
  let tipEl = null;
  function tip(html, ev) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'ev-tip'; document.body.appendChild(tipEl); }
    if (html == null) { tipEl.style.opacity = 0; return; }
    tipEl.innerHTML = html; tipEl.style.opacity = 1;
    const r = tipEl.getBoundingClientRect(), pad = 14;
    let x = ev.clientX + pad, y = ev.clientY + pad;
    if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - pad;
    if (y + r.height > innerHeight - 8) y = ev.clientY - r.height - pad;
    tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
  }

  // ---------- the frame every exhibit sits in ----------
  // o: {n, title (the finding), sub (what is drawn + units), source, h (height px or fn of width), minW, draw(svg, W, H)}
  function exhibit(host, o) {
    host = typeof host === 'string' ? document.querySelector(host) : host;
    host.innerHTML = '';
    const f = document.createElement('figure');
    f.className = 'ev-x' + (o.bare ? ' ev-bare' : '');
    f.innerHTML = o.bare ? '<div class="ev-x-plot"><svg role="img"></svg></div>' : ((o.n ? '<div class="ev-x-n">Exhibit ' + esc(o.n) + '</div>' : '') +
      '<div class="ev-x-head' + (o.lead ? ' ev-x-2' : '') + '"><h3>' + esc(o.title) + '</h3>' +
      (o.lead ? '<p class="ev-x-lead">' + esc(o.lead).replace(/\[\[(.+?)\]\]/g, '<b>$1</b>') + '</p>' : '') + '</div>' +
      (o.sub ? '<p class="ev-x-sub">' + esc(o.sub) + '</p>' : '') +
      '<div class="ev-x-plot"><svg role="img"></svg></div>' +
      '<figcaption><span>' + esc(o.source || '') + '</span><i class="ev-x-mark">' + MARK + '</i></figcaption>');
    host.appendChild(f);
    const wrap = f.querySelector('.ev-x-plot'), svgN = f.querySelector('svg');
    svgN.setAttribute('aria-label', o.title || o.label || 'chart');
    if (o.minW) svgN.style.minWidth = o.minW + 'px';
    const svg = d3.select(svgN);
    let lastW = 0;
    function draw() {
      const W = Math.max(o.minW || 300, wrap.clientWidth);
      if (Math.abs(W - lastW) < 2) return; lastW = W;
      const H = typeof o.h === 'function' ? o.h(W) : (o.h || 360);
      svg.attr('width', W).attr('height', H).attr('viewBox', '0 0 ' + W + ' ' + H);
      svg.selectAll('*').remove();
      try { o.draw(svg, W, H); } catch (e) { console.error('EV exhibit failed:', o.title, e); }
    }
    const ro = new ResizeObserver(draw); ro.observe(wrap);
    draw();
    return { figure: f, redraw: () => { lastW = 0; draw(); } };
  }

  // shared drawing helpers
  function axisStyle(g) {
    g.selectAll('path.domain').remove();
    g.selectAll('line').attr('stroke', T.line);
    g.selectAll('text').attr('fill', T.slate).style('font', '12px ' + FONT.mono);
  }
  function text(g, x, y, s, o = {}) {
    return g.append('text').attr('x', x).attr('y', y).text(s)
      .attr('fill', o.fill || T.ink).attr('text-anchor', o.anchor || 'start')
      .attr('dominant-baseline', o.base || 'auto')
      .style('font', (o.weight || 400) + ' ' + (o.size || 13) + 'px ' + (o.font || FONT.ui));
  }
  // push labels apart vertically so none overlap (min gap px); items: {y, ...}; returns items with .ly
  function spread(items, gap, lo, hi) {
    const a = items.slice().sort((p, q) => p.y - q.y); a.forEach(d => d.ly = d.y);
    for (let i = 1; i < a.length; i++) if (a[i].ly - a[i - 1].ly < gap) a[i].ly = a[i - 1].ly + gap;
    if (hi != null && a.length && a[a.length - 1].ly > hi) { a[a.length - 1].ly = hi; for (let i = a.length - 2; i >= 0; i--) if (a[i + 1].ly - a[i].ly < gap) a[i].ly = a[i + 1].ly - gap; }
    return items;
  }
  function haloText(g, x, y, s, o) { const t = text(g, x, y, s, o); t.attr('paint-order', 'stroke').attr('stroke', '#fff').attr('stroke-width', 4).attr('stroke-linejoin', 'round'); return t; }

  // =====================================================================================
  // 1. CURVE: what happens as we scale (cost or value against volume, with reference lines)
  // o: {x:{label, domain, log, ticks, fmt}, y:{label, domain, fmt}, series:[{name, pts:[[x,y]], color, w, emph}],
  //     refs:[{y, label, color}], band:{y0,y1,label}, marks:[{x,y,label,anchor}]}
  function curve(host, o) {
    return exhibit(host, Object.assign({ minW: 580, h: W => Math.min(440, Math.max(320, W * 0.5)) }, o, {
      draw(svg, W, H) {
        const m = { t: 18, r: W < 560 ? 92 : 150, b: 48, l: 56 };
        const iw = W - m.l - m.r, ih = H - m.t - m.b;
        const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
        const x = (o.x.log ? d3.scaleLog().base(2) : d3.scaleLinear()).domain(o.x.domain).range([0, iw]);
        const y = d3.scaleLinear().domain(o.y.domain).nice().range([ih, 0]);
        const yf = o.y.fmt || (v => v);
        g.append('g').call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat(yf)).call(axisStyle);
        g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).tickValues(o.x.ticks).tickFormat(o.x.fmt || (v => v)).tickSize(4)).call(axisStyle);
        text(g, iw, ih + 40, o.x.label, { anchor: 'end', size: 12, fill: T.slate });
        text(g, -m.l, -6, o.y.label, { size: 12, fill: T.slate });
        if (o.band) {
          g.append('rect').attr('x', 0).attr('width', iw).attr('y', y(o.band.y1)).attr('height', y(o.band.y0) - y(o.band.y1)).attr('fill', T.pale);
          text(g, 6, y(o.band.y1) + 15, o.band.label, { size: 12, fill: T.navy, weight: 600 });
        }
        const labs = [];
        (o.refs || []).forEach(r => {
          g.append('line').attr('x1', 0).attr('x2', iw).attr('y1', y(r.y)).attr('y2', y(r.y)).attr('stroke', r.color || T.slate).attr('stroke-width', 1.2);
          labs.push({ y: y(r.y), s: r.label, fill: r.color || T.slate, size: 12 });
        });
        const line = d3.line().x(d => x(d[0])).y(d => y(d[1])).curve(d3.curveMonotoneX);
        o.series.forEach(s => {
          g.append('path').datum(s.pts).attr('d', line).attr('fill', 'none').attr('stroke', s.color).attr('stroke-width', s.w || 2).attr('stroke-linecap', 'round');
          const e = s.pts[s.pts.length - 1];
          labs.push({ y: y(e[1]), s: s.name, fill: s.color === T.grey ? T.slate : s.color, size: 12.5 });
        });
        spread(labs, 16, 0, ih).forEach(l => text(g, iw + 8, l.ly, l.s, { base: 'middle', size: l.size, weight: 600, fill: l.fill }));
        (o.marks || []).forEach(k => {
          g.append('circle').attr('cx', x(k.x)).attr('cy', y(k.y)).attr('r', 5.5).attr('fill', T.blue).attr('stroke', '#fff').attr('stroke-width', 2);
          haloText(g, x(k.x) + (k.anchor === 'end' ? -10 : 10), y(k.y) + (k.below === false ? -12 : 22), k.label, { anchor: k.anchor || 'start', size: 13, weight: 700, fill: T.navy });
        });
        // crosshair + tooltip
        const ch = g.append('line').attr('y1', 0).attr('y2', ih).attr('stroke', T.navy).attr('stroke-width', 1).style('opacity', 0);
        const dots = g.append('g');
        g.append('rect').attr('width', iw).attr('height', ih).attr('fill', 'transparent')
          .on('mousemove', ev => {
            const px = d3.pointer(ev)[0], xv = x.invert(px);
            const xs = o.series[0].pts.map(p => p[0]);
            const xi = xs.reduce((a, b) => Math.abs(b - xv) < Math.abs(a - xv) ? b : a);
            ch.attr('x1', x(xi)).attr('x2', x(xi)).style('opacity', 0.35);
            dots.selectAll('*').remove();
            let h = '<b>' + esc((o.x.fmt || (v => v))(xi)) + ' ' + esc(o.x.unit || '') + '</b>';
            o.series.forEach(s => { const p = s.pts.find(q => q[0] === xi); if (!p) return;
              dots.append('circle').attr('cx', x(xi)).attr('cy', y(p[1])).attr('r', 4).attr('fill', s.color).attr('stroke', '#fff').attr('stroke-width', 2);
              h += '<div><i style="background:' + s.color + '"></i>' + esc(s.name) + ' <span>' + esc(yf(p[1])) + '</span></div>'; });
            tip(h, ev);
          })
          .on('mouseleave', () => { ch.style('opacity', 0); dots.selectAll('*').remove(); tip(null); });
      }
    }));
  }

  // =====================================================================================
  // 2. BRIDGE (waterfall): what gets us from today to the target, lever by lever
  // o: {steps:[{label, v, total:true|false, note}], refs:[{y,label,color}], fmt}
  function bridge(host, o) {
    return exhibit(host, Object.assign({ minW: 680, h: W => Math.min(430, Math.max(330, W * 0.48)) }, o, {
      draw(svg, W, H) {
        const narrow = W < 620;
        const m = { t: 30, r: narrow ? 110 : 160, b: narrow ? 74 : 60, l: 12 };
        const iw = W - m.l - m.r, ih = H - m.t - m.b;
        const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
        const f = o.fmt || fmt.m;
        let run = 0; const bars = o.steps.map(s => { let a, b; if (s.total) { a = 0; b = s.v; run = s.v; } else { a = run; b = run + s.v; run = b; } return Object.assign({ a, b }, s); });
        const max = d3.max(bars, d => Math.max(d.a, d.b)) * 1.08;
        const x = d3.scaleBand().domain(bars.map((d, i) => i)).range([0, iw]).padding(0.28);
        const y = d3.scaleLinear().domain([0, max]).range([ih, 0]);
        g.append('line').attr('x1', 0).attr('x2', iw).attr('y1', ih).attr('y2', ih).attr('stroke', T.slate);
        (o.refs || []).forEach(r => {
          g.append('line').attr('x1', 0).attr('x2', iw).attr('y1', y(r.y)).attr('y2', y(r.y)).attr('stroke', r.color || T.slate).attr('stroke-width', 1.2);
          text(g, iw + 8, y(r.y), r.label, { base: 'middle', size: 12, fill: r.color || T.slate, weight: 600 });
        });
        bars.forEach((d, i) => {
          const top = y(Math.max(d.a, d.b)), hgt = Math.max(1.5, Math.abs(y(d.a) - y(d.b)));
          const col = d.total ? (i === 0 ? T.navy : T.blue) : (d.v < 0 ? T.mark : T.ox);
          g.append('rect').attr('x', x(i)).attr('y', top).attr('width', x.bandwidth()).attr('height', hgt).attr('rx', 2).attr('fill', col)
            .on('mousemove', ev => tip('<b>' + esc(d.label) + '</b><div>' + esc(d.total ? f(d.v) : (d.v < 0 ? '−' : '+') + f(Math.abs(d.v))) + '</div>' + (d.note ? '<div class="ev-tip-n">' + esc(d.note) + '</div>' : ''), ev))
            .on('mouseleave', () => tip(null));
          if (i < bars.length - 1) { const nx = bars[i + 1]; g.append('line').attr('x1', x(i) + x.bandwidth()).attr('x2', x(i + 1)).attr('y1', y(d.b)).attr('y2', y(d.b)).attr('stroke', T.grey).attr('stroke-width', 1); }
          text(g, x(i) + x.bandwidth() / 2, top - 8, d.total ? f(d.v) : '−' + f(Math.abs(d.v)).replace('C$', 'C$'), { anchor: 'middle', size: narrow ? 11 : 13, weight: 700, font: FONT.mono, fill: d.total ? T.navy : T.slate });
          const lab = g.append('text').attr('x', x(i) + x.bandwidth() / 2).attr('y', ih + 18).attr('text-anchor', 'middle').attr('fill', T.ink).style('font', (d.total ? 600 : 400) + ' ' + (narrow ? 11 : 12.5) + 'px ' + FONT.ui);
          String(d.label).split('\n').forEach((ln, k) => lab.append('tspan').attr('x', x(i) + x.bandwidth() / 2).attr('dy', k ? 15 : 0).text(ln));
        });
      }
    }));
  }

  // =====================================================================================
  // 3. PANELS: two measures on one time axis, stacked (never a dual axis)
  // o: {years, top:{label, values, fmt, color}, bottom:{label, values, fmt}, flag:{year, label}}
  function panels(host, o) {
    return exhibit(host, Object.assign({ minW: 600, h: W => Math.min(470, Math.max(380, W * 0.55)) }, o, {
      draw(svg, W, H) {
        const m = { t: 22, r: 16, b: 34, l: 60 }, gap = 46;
        const iw = W - m.l - m.r, ih = H - m.t - m.b - gap, h1 = ih * 0.42, h2 = ih * 0.58;
        const x = d3.scaleBand().domain(o.years).range([0, iw]).padding(0.3);
        const g1 = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
        const g2 = svg.append('g').attr('transform', `translate(${m.l},${m.t + h1 + gap})`);
        const y1 = d3.scaleLinear().domain([0, d3.max(o.top.values)]).nice().range([h1, 0]);
        const ext = d3.extent(o.bottom.values); const y2 = d3.scaleLinear().domain([Math.min(0, ext[0]), Math.max(0, ext[1])]).nice().range([h2, 0]);
        text(g1, -m.l, -8, o.top.label, { size: 12, fill: T.slate, weight: 600 });
        text(g2, -m.l, -10, o.bottom.label, { size: 12, fill: T.slate, weight: 600 });
        g1.append('g').call(d3.axisLeft(y1).ticks(3).tickSize(-iw).tickFormat(o.top.fmt || (v => v))).call(axisStyle);
        g2.append('g').call(d3.axisLeft(y2).ticks(5).tickSize(-iw).tickFormat(o.bottom.fmt || (v => v))).call(axisStyle);
        if (o.flag) {
          const fx = x(o.flag.year) - x.step() * x.paddingInner() / 2, right = fx > iw * 0.6;
          svg.append('line').attr('x1', m.l + fx).attr('x2', m.l + fx).attr('y1', m.t - 4).attr('y2', H - m.b + 4).attr('stroke', T.navy).attr('stroke-width', 1);
          haloText(svg, m.l + fx + (right ? -6 : 6), m.t + h1 + gap / 2 + 4, o.flag.label, { size: 12.5, weight: 700, fill: T.navy, base: 'middle', anchor: right ? 'end' : 'start' });
        }
        o.years.forEach((yr, i) => {
          const v = o.top.values[i], b = o.bottom.values[i];
          if (v > 0) { g1.append('rect').attr('x', x(yr)).attr('width', x.bandwidth()).attr('y', y1(v)).attr('height', h1 - y1(v)).attr('rx', 2).attr('fill', o.top.color || T.blue);
            text(g1, x(yr) + x.bandwidth() / 2, y1(v) - 6, v, { anchor: 'middle', size: 12, font: FONT.mono, fill: T.navy, weight: 600 }); }
          const top = y2(Math.max(0, b)), hh = Math.max(1, Math.abs(y2(b) - y2(0)));
          g2.append('rect').attr('x', x(yr)).attr('width', x.bandwidth()).attr('y', top).attr('height', hh).attr('rx', 2).attr('fill', b < 0 ? T.grey : T.blue)
            .on('mousemove', ev => tip('<b>' + yr + '</b><div>' + esc(o.top.label) + ' <span>' + v + '</span></div><div>' + esc(o.bottom.label) + ' <span>' + esc((o.bottom.fmt || (q => q))(b)) + '</span></div>', ev)).on('mouseleave', () => tip(null));
        });
        g2.append('line').attr('x1', 0).attr('x2', iw).attr('y1', y2(0)).attr('y2', y2(0)).attr('stroke', T.slate);
        g2.append('g').attr('transform', `translate(0,${h2})`).call(d3.axisBottom(x).tickSize(0).tickPadding(10)).call(axisStyle);
      }
    }));
  }

  // =====================================================================================
  // 4. NECK: where a supply chain narrows. Candidate sources fan into a waist sized by qualified sources.
  // o: {rows:[{name, what, cands:[ctl...], qual, waits, value}]}
  function neck(host, o) {
    return exhibit(host, Object.assign({ minW: 760, h: () => 46 + o.rows.length * 46 }, o, {
      draw(svg, W, H) {
        const rh = 46, top = 40, cx0 = W * 0.36, cx1 = W * 0.52, nx = W * 0.6, rx = W * 0.66;
        text(svg, 0, 18, 'Bottleneck', { font: FONT.label, size: 12.5, weight: 600, fill: T.slate });
        text(svg, cx0, 18, 'Candidate sources', { font: FONT.label, size: 12.5, weight: 600, fill: T.slate, anchor: 'middle' });
        text(svg, nx, 18, 'Qualified in Canada', { font: FONT.label, size: 12.5, weight: 600, fill: T.slate, anchor: 'middle' });
        text(svg, rx + 10, 18, 'What waits behind it', { font: FONT.label, size: 12.5, weight: 600, fill: T.slate });
        o.rows.forEach((r, i) => {
          const yc = top + i * rh + rh / 2, g = svg.append('g').attr('class', 'ev-row');
          g.append('rect').attr('x', 0).attr('y', yc - rh / 2).attr('width', W).attr('height', rh).attr('fill', 'transparent');
          text(g, 0, yc - 4, r.name, { size: 13.5, weight: 700, fill: T.navy });
          text(g, 0, yc + 13, r.what, { size: 12, fill: T.slate });
          const n = Math.min(r.cands.length, 12), spread = Math.min(rh - 12, 3 + n * 3.4);
          r.cands.slice(0, 12).forEach((c, k) => {
            const yy = n === 1 ? yc : yc - spread / 2 + spread * k / (n - 1);
            g.append('path').attr('d', `M${cx0},${yy} C${(cx0 + nx) / 2 - 20},${yy} ${(cx0 + nx) / 2},${yc} ${nx - 14},${yc}`).attr('fill', 'none').attr('stroke', CTL[c].c).attr('stroke-width', 1.4).attr('opacity', 0.9);
            g.append('circle').attr('cx', cx0).attr('cy', yy).attr('r', 3.6).attr('fill', CTL[c].c);
          });
          if (r.cands.length > 12) text(g, cx0 - 10, yc + 4, r.cands.length, { anchor: 'end', size: 12, font: FONT.mono, fill: T.slate });
          if (!r.cands.length) text(g, cx0, yc + 4, 'none on record', { anchor: 'middle', size: 12, fill: T.slate });
          // the waist: an hourglass whose neck width = qualified sources
          const wq = 1.5 + r.qual * 5, hw = 12;
          const hh = 13, wv = wq / 2;
          g.append('path').attr('d', `M${nx - hw},${yc - hh} C${nx - 4},${yc - hh} ${nx - 4},${yc - wv} ${nx},${yc - wv} C${nx + 4},${yc - wv} ${nx + 4},${yc - hh} ${nx + hw},${yc - hh} L${nx + hw},${yc + hh} C${nx + 4},${yc + hh} ${nx + 4},${yc + wv} ${nx},${yc + wv} C${nx - 4},${yc + wv} ${nx - 4},${yc + hh} ${nx - hw},${yc + hh} Z`).attr('fill', r.qual ? T.pale2 : T.gapFill).attr('stroke', r.qual ? T.blue : T.neck).attr('stroke-width', 1.4);
          text(g, nx, yc - 17, r.qual, { anchor: 'middle', size: 13, weight: 700, font: FONT.mono, fill: r.qual ? T.blue : T.neck });
          g.append('line').attr('x1', nx + hw).attr('x2', rx).attr('y1', yc).attr('y2', yc).attr('stroke', r.qual ? T.blue : T.neck).attr('stroke-width', 2.4);
          text(g, rx + 10, yc - 4, r.waits, { size: 13, weight: 600, fill: T.ink });
          text(g, rx + 10, yc + 13, r.value, { size: 12, fill: T.slate });
          g.on('mousemove', ev => tip('<b>' + esc(r.name) + '</b><div>' + r.cands.length + ' candidate sources, ' + r.qual + ' qualified in Canada</div><div class="ev-tip-n">' + esc(r.waits) + '. ' + esc(r.value) + '</div>', ev)).on('mouseleave', () => tip(null));
        });
      }
    }));
  }

  // =====================================================================================
  // 5. CHAIN: where it sits and what depends on it. Tiers left to right, colour = who controls it,
  //    size = value, red = where it narrows. Hover or tap any node: "if this is lost, what it reaches".
  // o: {tiers:[label...], nodes:[{id, tier, label, sub, ctl, v, neck}], links:[[from,to]]}
  function chain(host, o) {
    return exhibit(host, Object.assign({ minW: 860, h: W => Math.max(470, Math.min(580, W * 0.55)) }, o, {
      draw(svg, W, H) {
        const m = { t: 34, r: 190, b: 14, l: 160 };
        const iw = W - m.l - m.r, ih = H - m.t - m.b;
        const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
        const nt = o.tiers.length;
        const cnt = o.tiers.map((t, i) => o.nodes.filter(n => n.tier === i).length);
        // gap after a tier: wide where its labels sit to the right, narrow after a single node labelled above
        const wgt = o.tiers.map((t, i) => i === nt - 1 ? 0 : (i === 0 ? 1.1 : cnt[i] > 1 ? 2.2 : 1.25));
        let flip = 0;
        const tot = d3.sum(wgt); let acc = 0; const TX = wgt.map(w => { const v = iw * acc / tot; acc += w; return v; });
        const by = {}; o.nodes.forEach(n => by[n.id] = Object.assign(n, { up: [], dn: [] }));
        o.links.forEach(([a, b]) => { by[a].dn.push(b); by[b].up.push(a); });
        const rmax = d3.max(o.nodes, n => n.v), r = d3.scaleSqrt().domain([0, rmax]).range([3.5, 22]);
        o.tiers.forEach((t, i) => {
          const ns = o.nodes.filter(n => n.tier === i), k0 = ns.length;
          const step = k0 > 1 ? Math.min((ih - 28) / (k0 - 1), 86) : 0;
          const single = k0 === 1 && i > 0 && i < nt - 1, pos = i === 0 ? 'l' : single ? (flip++ % 2 ? 'a' : 'b') : 'r';
          ns.forEach((n, k) => { n.x = TX[i]; n.y = ih / 2 + (k - (k0 - 1) / 2) * step; n.pos = pos; });
          text(g, TX[i], -16, t, { anchor: i === 0 ? 'end' : 'middle', font: FONT.label, size: 12.5, weight: 600, fill: T.slate });
        });
        const lk = g.append('g'), nd = g.append('g');
        const path = d3.linkHorizontal().x(p => p[0]).y(p => p[1]);
        const L = o.links.map(([a, b]) => ({ a: by[a], b: by[b] }));
        const lines = lk.selectAll('path').data(L).join('path')
          .attr('d', l => path({ source: [l.a.x, l.a.y], target: [l.b.x, l.b.y] }))
          .attr('fill', 'none').attr('stroke', l => l.a.neck ? T.neck : T.line)
          .attr('stroke-width', l => l.a.neck ? 2 : Math.max(1, r(l.a.v) / 4)).attr('opacity', 0.95);
        const gs = nd.selectAll('g').data(o.nodes).join('g').attr('transform', n => `translate(${n.x},${n.y})`).style('cursor', 'pointer');
        gs.filter(n => n.neck).append('circle').attr('r', n => r(n.v) + 5).attr('fill', 'none').attr('stroke', T.neck).attr('stroke-width', 2);
        gs.append('circle').attr('r', n => r(n.v)).attr('fill', n => CTL[n.ctl].c).attr('stroke', '#fff').attr('stroke-width', 2);
        gs.each(function (n) {
          const s = d3.select(this), off = r(n.v) + (n.neck ? 9 : 6);
          if (n.pos === 'a' || n.pos === 'b') {
            const up = n.pos === 'a';
            haloText(s, 0, up ? -off - 6 : off + 16, n.label, { size: 12.5, weight: 600, fill: T.navy, anchor: 'middle' });
            if (n.sub) haloText(s, 0, up ? off + 15 : -off - 6, n.sub, { size: 11.5, fill: T.slate, anchor: 'middle' });
            return;
          }
          const sx = n.pos === 'l' ? -off : off, an = n.pos === 'l' ? 'end' : 'start';
          haloText(s, sx, n.sub ? -2 : 4, n.label, { size: 12.5, weight: 600, fill: T.navy, anchor: an });
          if (n.sub) haloText(s, sx, 13, n.sub, { size: 11.5, fill: T.slate, anchor: an });
        });
        function reach(n, key, acc) { by[n.id][key].forEach(k => { if (!acc.has(k)) { acc.add(k); reach(by[k], key, acc); } }); return acc; }
        function focus(n) {
          if (!n) { gs.style('opacity', 1); lines.style('opacity', 0.95); return; }
          const set = new Set([n.id, ...reach(n, 'dn', new Set()), ...reach(n, 'up', new Set())]);
          gs.style('opacity', d => set.has(d.id) ? 1 : 0.15);
          lines.style('opacity', l => set.has(l.a.id) && set.has(l.b.id) ? 1 : 0.08);
        }
        gs.on('mouseenter', (ev, n) => focus(n))
          .on('mousemove', (ev, n) => { const dn = reach(n, 'dn', new Set()); tip('<b>' + esc(n.label) + '</b><div><i style="background:' + CTL[n.ctl].c + '"></i>' + esc(CTL[n.ctl].n) + '</div><div>' + esc(n.vl || fmt.m(n.v) + ' a flight') + '</div>' + (n.neck ? '<div class="ev-tip-n">Bottleneck: no qualified Canadian source</div>' : '') + '<div class="ev-tip-n">If lost, it reaches ' + dn.size + ' downstream object' + (dn.size === 1 ? '' : 's') + '</div>', ev); })
          .on('mouseleave', () => { focus(null); tip(null); })
          .on('click', (ev, n) => { ev.stopPropagation(); focus(n); });
        svg.on('click', () => focus(null));
      }
    }));
  }

  // =====================================================================================
  // 6. FLOW (Sankey): where the money comes from and where it goes
  // o: {nodes:[{id, label, color}], links:[{source, target, value}], fmt}
  function flow(host, o) {
    return exhibit(host, Object.assign({ minW: 760, h: W => Math.max(520, Math.min(600, W * 0.6)) }, o, {
      draw(svg, W, H) {
        const f = o.fmt || fmt.m;
        const sk = d3.sankey().nodeId(d => d.id).nodeWidth(10).nodePadding(17).nodeAlign(d3.sankeyJustify)
          .extent([[230, 10], [W - 250, H - 10]]);
        const G = sk({ nodes: o.nodes.map(d => Object.assign({}, d)), links: o.links.map(d => Object.assign({}, d)) });
        const lk = svg.append('g').attr('fill', 'none').selectAll('path').data(G.links).join('path')
          .attr('d', d3.sankeyLinkHorizontal()).attr('stroke', d => d.source.color || T.mark).attr('stroke-opacity', 0.32)
          .attr('stroke-width', d => Math.max(1, d.width))
          .on('mousemove', function (ev, d) { d3.select(this).attr('stroke-opacity', 0.6); tip('<b>' + esc(d.source.label) + ' → ' + esc(d.target.label) + '</b><div>' + esc(f(d.value)) + '</div>', ev); })
          .on('mouseleave', function () { d3.select(this).attr('stroke-opacity', 0.32); tip(null); });
        const nd = svg.append('g').selectAll('g').data(G.nodes).join('g');
        nd.append('rect').attr('x', d => d.x0).attr('y', d => d.y0).attr('width', d => d.x1 - d.x0).attr('height', d => Math.max(1, d.y1 - d.y0)).attr('fill', d => d.color || T.navy).attr('rx', 1);
        nd.each(function (d) {
          const s = d3.select(this), left = d.depth === 0, right = !d.sourceLinks.length;
          const xx = left ? d.x0 - 8 : d.x1 + 8, anchor = left ? 'end' : 'start', ym = (d.y0 + d.y1) / 2;
          if (!left && !right) { haloText(s, d.x1 + 8, ym - 2, d.label, { size: 13, weight: 700, fill: T.navy }); haloText(s, d.x1 + 8, ym + 14, f(d.value), { size: 12, font: FONT.mono, fill: T.slate }); return; }
          text(s, xx, ym - 1, d.label, { anchor, size: 12.5, weight: 600, fill: T.ink, base: 'auto' });
          text(s, xx, ym + 14, f(d.value) + (d.note ? ' · ' + d.note : ''), { anchor, size: 11.5, font: FONT.mono, fill: T.slate });
        });
      }
    }));
  }

  // =====================================================================================
  // 7. RANGE: how sure are we. Outcome distribution with P-values and the decision line.
  // o: {hist:[[x,count]], fmt, decision:{x,label}, ps:{p10,p50,p90,p99}, xlabel}
  function range(host, o) {
    return exhibit(host, Object.assign({ minW: 600, h: W => Math.min(400, Math.max(300, W * 0.42)) }, o, {
      draw(svg, W, H) {
        const m = { t: 74, r: 24, b: 46, l: 24 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
        const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
        const hs = o.hist, step = hs[1][0] - hs[0][0];
        const x = d3.scaleLinear().domain([hs[0][0] - step, hs[hs.length - 1][0] + step]).range([0, iw]);
        const y = d3.scaleLinear().domain([0, d3.max(hs, d => d[1])]).range([ih, 0]);
        const tot = d3.sum(hs, d => d[1]);
        const area = d3.area().x(d => x(d[0])).y0(ih).y1(d => y(d[1])).curve(d3.curveBasis);
        const cut = o.decision.x;
        g.append('clipPath').attr('id', 'evc' + W).append('rect').attr('width', x(cut)).attr('height', ih);
        g.append('path').datum(hs).attr('d', area).attr('fill', T.pale2);
        g.append('path').datum(hs).attr('d', area).attr('fill', T.blue).attr('clip-path', `url(#evc${W})`).attr('opacity', 0.85);
        g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).ticks(6).tickFormat(o.fmt)).call(axisStyle);
        text(g, iw, ih + 40, o.xlabel, { anchor: 'end', size: 12, fill: T.slate });
        const below = d3.sum(hs.filter(d => d[0] <= cut), d => d[1]) / tot;
        const P = o.ps, keys = [['p10', 'P10'], ['p50', 'P50'], ['p90', 'P90'], ['p99', 'P99']];
        keys.forEach(([k, lab], i) => { const xx = x(P[k]), ty = i % 2 ? -26 : -10;
          g.append('line').attr('x1', xx).attr('x2', xx).attr('y1', ty + 4).attr('y2', ih).attr('stroke', T.navy).attr('stroke-width', 1).attr('opacity', 0.5);
          haloText(g, xx, ty, lab + ' ' + o.fmt(P[k]), { anchor: 'middle', size: 12, font: FONT.mono, fill: T.navy }); });
        const dx = x(cut);
        g.append('line').attr('x1', dx).attr('x2', dx).attr('y1', -50).attr('y2', ih).attr('stroke', T.neck).attr('stroke-width', 2);
        text(g, dx + (dx > iw * 0.5 ? -6 : 6), -54, o.decision.label + ': ' + o.fmt(cut) + ' covers ' + Math.round(below * 100) + '% of outcomes', { anchor: dx > iw * 0.5 ? 'end' : 'start', size: 13, weight: 700, fill: T.neck });
        g.append('rect').attr('width', iw).attr('height', ih).attr('fill', 'transparent').on('mousemove', ev => {
          const xv = x.invert(d3.pointer(ev)[0]); const p = d3.sum(hs.filter(d => d[0] <= xv), d => d[1]) / tot;
          tip('<b>' + esc(o.fmt(xv)) + '</b><div>Covers ' + Math.round(p * 100) + '% of simulated outcomes</div>', ev); }).on('mouseleave', () => tip(null));
      }
    }));
  }

  // =====================================================================================
  // 8. GAP: what is missing and when it opens. Need against supply, the shortfall filled.
  // o: {years, need:{label, values}, supply:{label, values}, alt:{label, values}, gapLabel, fmt}
  function gap(host, o) {
    return exhibit(host, Object.assign({ minW: 620, h: W => Math.min(420, Math.max(320, W * 0.48)) }, o, {
      draw(svg, W, H) {
        const m = { t: 18, r: W < 560 ? 110 : 190, b: 36, l: 56 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
        const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
        const x = d3.scaleLinear().domain(d3.extent(o.years)).range([0, iw]);
        const all = o.need.values.concat(o.supply.values);
        const y = d3.scaleLinear().domain([d3.min(all) * 0.9, d3.max(all) * 1.04]).nice().range([ih, 0]);
        const f = o.fmt || fmt.n;
        g.append('g').call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat(f)).call(axisStyle);
        g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).ticks(o.years.length).tickFormat(d3.format('d')).tickSize(4)).call(axisStyle);
        const D = o.years.map((yr, i) => ({ yr, n: o.need.values[i], s: o.supply.values[i], a: o.alt ? o.alt.values[i] : null }));
        g.append('path').datum(D).attr('d', d3.area().x(d => x(d.yr)).y0(d => y(d.s)).y1(d => y(d.n)).curve(d3.curveMonotoneX)).attr('fill', T.gapFill);
        const ln = k => d3.line().x(d => x(d.yr)).y(d => y(d[k])).curve(d3.curveMonotoneX);
        g.append('path').datum(D).attr('d', ln('n')).attr('fill', 'none').attr('stroke', T.navy).attr('stroke-width', 2.2);
        g.append('path').datum(D).attr('d', ln('s')).attr('fill', 'none').attr('stroke', T.blue).attr('stroke-width', 2.2);
        if (o.alt) g.append('path').datum(D).attr('d', ln('a')).attr('fill', 'none').attr('stroke', T.bright).attr('stroke-width', 1.6);
        const e = D[D.length - 1];
        g.append('path').attr('d', `M${iw + 4},${y(e.n)} h5 V${y(e.s)} h-5`).attr('fill', 'none').attr('stroke', T.neck).attr('stroke-width', 1.5);
        const labs = [{ y: y(e.n), s: o.need.label, fill: T.navy }, { y: (y(e.n) + y(e.s)) / 2, s: o.gapLabel(e.n - e.s), fill: T.neck, bold: 1 }, { y: y(e.s), s: o.supply.label, fill: T.blue }];
        if (o.alt) labs.push({ y: y(e.a), s: o.alt.label, fill: '#0077AA' });
        spread(labs, 17, 0, ih).forEach(l => text(g, iw + 16, l.ly, l.s, { base: 'middle', size: l.bold ? 13.5 : 12.5, weight: l.bold ? 700 : 600, fill: l.fill }));
        const ch = g.append('line').attr('y1', 0).attr('y2', ih).attr('stroke', T.navy).style('opacity', 0);
        g.append('rect').attr('width', iw).attr('height', ih).attr('fill', 'transparent').on('mousemove', ev => {
          const yr = Math.round(x.invert(d3.pointer(ev)[0])), d = D.find(q => q.yr === yr); if (!d) return;
          ch.attr('x1', x(yr)).attr('x2', x(yr)).style('opacity', 0.3);
          tip('<b>' + yr + '</b><div>' + esc(o.need.label) + ' <span>' + f(d.n) + '</span></div><div>' + esc(o.supply.label) + ' <span>' + f(d.s) + '</span></div>' + (o.alt ? '<div>' + esc(o.alt.label) + ' <span>' + f(d.a) + '</span></div>' : '') + '<div class="ev-tip-n">Short ' + f(d.n - d.s) + '</div>', ev);
        }).on('mouseleave', () => { ch.style('opacity', 0); tip(null); });
      }
    }));
  }

  // =====================================================================================
  // 9. DOTS: how do we compare. Ranked dot plot, log scale when values span orders of magnitude.
  // o: {rows:[{name, v, ctl, emph, note}], log, fmt, xlabel, refs:[{x,label}]}
  function dots(host, o) {
    return exhibit(host, Object.assign({ minW: 520, h: () => 40 + o.rows.length * 34 }, o, {
      draw(svg, W, H) {
        const m = { t: 10, r: 60, b: 36, l: W < 560 ? 130 : 190 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
        const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
        const rows = o.rows.slice().sort((a, b) => a.v - b.v);
        const ext = d3.extent(rows, d => d.v);
        const x = (o.log ? d3.scaleLog() : d3.scaleLinear()).domain([ext[0] * 0.7, ext[1] * 1.3]).range([0, iw]);
        const y = d3.scaleBand().domain(rows.map(d => d.name)).range([0, ih]).padding(0.4);
        g.append('g').attr('transform', `translate(0,${ih})`).call((o.ticks ? d3.axisBottom(x).tickValues(o.ticks) : d3.axisBottom(x).ticks(5)).tickFormat(o.tickFmt || o.fmt).tickSize(-ih)).call(axisStyle);
        text(g, iw, ih + 32, o.xlabel, { anchor: 'end', size: 12, fill: T.slate });
        rows.forEach(d => {
          const yy = y(d.name) + y.bandwidth() / 2;
          g.append('line').attr('x1', 0).attr('x2', x(d.v)).attr('y1', yy).attr('y2', yy).attr('stroke', d.emph ? T.blue : T.line).attr('stroke-width', d.emph ? 2 : 1);
          g.append('circle').attr('cx', x(d.v)).attr('cy', yy).attr('r', d.emph ? 7 : 5.5).attr('fill', CTL[d.ctl].c).attr('stroke', '#fff').attr('stroke-width', 2)
            .on('mousemove', ev => tip('<b>' + esc(d.name) + '</b><div>' + esc(o.fmt(d.v)) + '</div>' + (d.note ? '<div class="ev-tip-n">' + esc(d.note) + '</div>' : ''), ev)).on('mouseleave', () => tip(null));
          text(g, -10, yy, d.name, { anchor: 'end', base: 'middle', size: 13, weight: d.emph ? 700 : 400, fill: d.emph ? T.navy : T.ink });
          text(g, x(d.v) + 11, yy, o.fmt(d.v), { base: 'middle', size: 12, font: FONT.mono, fill: d.emph ? T.navy : T.slate, weight: d.emph ? 700 : 400 });
        });
      }
    }));
  }

  // =====================================================================================
  // 10. WRIGHT: how fast cost falls with experience (ARK's signature). Log-log: cost against cumulative units.
  //     Filled markers = actuals, hollow = forecasts. The fitted learning rate is written on the line.
  // o: {pts:[{x (cumulative units), y (cost), label, forecast}], refs:[{y,label,color}], x:{label}, y:{label}, fmt}
  function wright(host, o) {
    return exhibit(host, Object.assign({ minW: 600, h: W => Math.min(440, Math.max(330, W * 0.48)) }, o, {
      draw(svg, W, H) {
        const m = { t: 20, r: W < 560 ? 110 : 160, b: 50, l: 60 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
        const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
        const f = o.fmt || fmt.m, P = o.pts;
        const xs = P.map(p => Math.log2(p.x)), ys = P.map(p => Math.log2(p.y)), mx = d3.mean(xs), my = d3.mean(ys);
        const b = d3.sum(xs, (v, i) => (v - mx) * (ys[i] - my)) / d3.sum(xs, v => (v - mx) ** 2), a = my - b * mx;
        const xd = [Math.min(1, d3.min(P, p => p.x)), 2 ** Math.ceil(Math.log2(d3.max(P, p => p.x)))];
        const allY = P.map(p => p.y).concat((o.refs || []).map(r => r.y));
        const x = d3.scaleLog().base(2).domain(xd).range([0, iw]);
        const y = d3.scaleLog().domain([d3.min(allY) * 0.8, d3.max(allY) * 1.15]).range([ih, 0]);
        const xt = d3.range(0, Math.log2(xd[1]) + 1).map(k => 2 ** k);
        const yt = [20, 30, 40, 50, 60, 80, 100, 150, 200, 300, 500, 1000].filter(v => v >= y.domain()[0] && v <= y.domain()[1]);
        g.append('g').call(d3.axisLeft(y).tickValues(yt).tickSize(-iw).tickFormat(v => f(v).replace('.0', ''))).call(axisStyle);
        g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).tickValues(xt).tickFormat(d3.format('d')).tickSize(4)).call(axisStyle);
        text(g, iw, ih + 42, o.x.label, { anchor: 'end', size: 12, fill: T.slate });
        text(g, -m.l, -6, o.y.label, { size: 12, fill: T.slate });
        const labs = [];
        (o.refs || []).forEach(r => { g.append('line').attr('x1', 0).attr('x2', iw).attr('y1', y(r.y)).attr('y2', y(r.y)).attr('stroke', r.color || T.slate).attr('stroke-width', 1.2); labs.push({ y: y(r.y), s: r.label, fill: r.color || T.slate }); });
        const fit = v => 2 ** (a + b * Math.log2(v));
        g.append('line').attr('x1', x(xd[0])).attr('x2', x(xd[1])).attr('y1', y(fit(xd[0]))).attr('y2', y(fit(xd[1]))).attr('stroke', T.blue).attr('stroke-width', 1.4).attr('opacity', 0.55);
        const rate = Math.round((1 - 2 ** b) * 100);
        labs.push({ y: y(fit(xd[1])), s: '−' + rate + '% each doubling', fill: T.blue, bold: 1 });
        spread(labs, 16, 0, ih).forEach(l => text(g, iw + 8, l.ly, l.s, { base: 'middle', size: l.bold ? 13 : 12, weight: l.bold ? 700 : 600, fill: l.fill }));
        P.forEach((p, i) => {
          g.append('circle').attr('cx', x(p.x)).attr('cy', y(p.y)).attr('r', 6).attr('fill', p.forecast ? '#fff' : T.blue).attr('stroke', T.blue).attr('stroke-width', 2)
            .on('mousemove', ev => tip('<b>' + esc(p.label) + '</b><div>' + esc(f(p.y)) + ' a unit</div><div class="ev-tip-n">' + esc(fmt.n(p.x)) + ' cumulative' + (p.forecast ? ' · forecast' : '') + '</div>', ev)).on('mouseleave', () => tip(null));
          if (p.label) haloText(g, x(p.x) + 9, y(p.y) - 9, p.label, { size: 12, font: FONT.mono, fill: T.navy });
        });
      }
    }));
  }

  // =====================================================================================
  // 11. COMBO: two measures with different units on one time axis (ARK style, allowed since 19 Dec ruling).
  //     Bars on the left axis, a line on the right axis; each axis label and tick set wears its series colour.
  // o: {cats, bars:{label, values, fmt, color}, line:{label, values, fmt, color}, flag:{cat,label}}
  function combo(host, o) {
    return exhibit(host, Object.assign({ minW: 560, h: W => Math.min(400, Math.max(300, W * 0.45)) }, o, {
      draw(svg, W, H) {
        const m = { t: 34, r: 64, b: 34, l: 64 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
        const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
        const bc = o.bars.color || T.blue, lc = o.line.color || T.navy;
        const x = d3.scaleBand().domain(o.cats).range([0, iw]).padding(0.32);
        const ext = d3.extent(o.bars.values.concat([0]));
        const yb = d3.scaleLinear().domain(ext).nice().range([ih, 0]);
        const le = d3.extent(o.line.values.concat(o.line.zero ? [0] : []));
        let yl = d3.scaleLinear().domain(o.line.domain || le).nice().range([ih, 0]);
        // when the bars cross zero, put the line's zero on the same gridline so neither scale misleads
        const [b0, b1] = yb.domain();
        if (!o.line.domain && b0 < 0 && b1 > 0) { let [l0, l1] = yl.domain(); l0 = Math.min(l0, 0); l1 = Math.max(l1, 0); const f = b1 / (b1 - b0);
          if (l1 * (1 - f) >= -l0 * f) l0 = -l1 * (1 - f) / f; else l1 = -l0 * f / (1 - f); yl = d3.scaleLinear().domain([l0, l1]).range([ih, 0]); }
        g.append('g').call(d3.axisLeft(yb).ticks(5).tickSize(-iw).tickFormat(o.bars.fmt || (v => v))).call(axisStyle).selectAll('text').attr('fill', bc);
        g.append('g').attr('transform', `translate(${iw},0)`).call(d3.axisRight(yl).ticks(5).tickSize(0).tickPadding(8).tickFormat(o.line.fmt || (v => v))).call(axisStyle).selectAll('text').attr('fill', lc);
        text(g, -m.l, -14, o.bars.label, { size: 12, weight: 600, fill: bc });
        text(g, iw + m.r, -14, o.line.label, { size: 12, weight: 600, fill: lc, anchor: 'end' });
        g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).tickSize(0).tickPadding(10)).call(axisStyle);
        o.cats.forEach((c, i) => { const v = o.bars.values[i], top = yb(Math.max(0, v));
          g.append('rect').attr('x', x(c)).attr('width', x.bandwidth()).attr('y', top).attr('height', Math.max(1, Math.abs(yb(v) - yb(0)))).attr('rx', 2).attr('fill', v < 0 ? T.grey : bc).attr('opacity', 0.9)
            .on('mousemove', ev => tip('<b>' + esc(c) + '</b><div>' + esc(o.bars.label) + ' <span>' + esc((o.bars.fmt || (q => q))(v)) + '</span></div><div>' + esc(o.line.label) + ' <span>' + esc((o.line.fmt || (q => q))(o.line.values[i])) + '</span></div>', ev)).on('mouseleave', () => tip(null)); });
        if (ext[0] < 0) g.append('line').attr('x1', 0).attr('x2', iw).attr('y1', yb(0)).attr('y2', yb(0)).attr('stroke', T.slate);
        const ln = d3.line().x((v, i) => x(o.cats[i]) + x.bandwidth() / 2).y(v => yl(v)).curve(d3.curveMonotoneX);
        g.append('path').datum(o.line.values).attr('d', ln).attr('fill', 'none').attr('stroke', lc).attr('stroke-width', 2.4);
        o.line.values.forEach((v, i) => g.append('circle').attr('cx', x(o.cats[i]) + x.bandwidth() / 2).attr('cy', yl(v)).attr('r', 3.5).attr('fill', '#fff').attr('stroke', lc).attr('stroke-width', 2));
        if (o.flag) { const fx = x(o.flag.cat) + x.bandwidth() / 2; haloText(g, fx, yl(o.line.values[o.cats.indexOf(o.flag.cat)]) - 12, o.flag.label, { anchor: 'middle', size: 12.5, weight: 700, fill: T.navy }); }
      }
    }));
  }

  // legend of control colours (HTML), used once per page or exhibit when colour carries meaning
  function controlKey(keys) {
    return '<div class="ev-key">' + (keys || Object.keys(CTL)).map(k => '<span><i style="background:' + CTL[k].c + '"></i>' + esc(CTL[k].n) + '</span>').join('') + '</div>';
  }

  root.EV = { T, CTL, FONT, MARK, fmt, esc, tip, exhibit, curve, bridge, panels, neck, chain, flow, range, gap, dots, wright, combo, controlKey, spread, text, haloText, axisStyle, version: '1.2 (19 Dec 2026)' };
})(window);
