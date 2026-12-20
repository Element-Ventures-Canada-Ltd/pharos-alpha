/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS seat dashboards v1.0 (20 Dec 2026). One dashboard per function seat, each in the idiom of the dashboard tool
   that seat's people already know (Evidence, Vizro, Grafana, Metabase, Superset, Lightdash, Redash), drawn natively
   in PHAROS with the EV exhibit library. Every dashboard follows the pyramid: the answer and the recommended action
   first, then three MECE pillars, each panel titled with its finding.
   Needs: d3 v7, d3-sankey, ev-viz.js 1.2+, dash_data.js (window.PHAROS_DASH_DATA), dash.css.
   API: PHAROS_DASH.mount(el, seatId)  ·  PHAROS_DASH.recommend(el)  ·  PHAROS_DASH.SEATS */
(function (root) {
  'use strict';
  const EV = root.EV, T = EV.T, esc = EV.esc, fmt = EV.fmt, FONT = EV.FONT;
  const D = () => root.PHAROS_DASH_DATA;
  const SRC = {
    bom: 'PHAROS bill of materials engine, midpoints of should-cost ranges',
    cap: 'EV capital gap model, base case, Government of Canada at 40%',
    reg: 'EV joined registry and PHAROS bill of materials',
    trade: 'Harvard Growth Lab Atlas of Economic Complexity (CC0), Canada imports 2024, products in the MLV bill',
    wf: 'EV workforce model, interim report v0.3',
    radar: 'EV Canada defence demand radar 2027-2030'
  };

  /* ---------- small helpers ---------- */
  function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  const hl = s => esc(s).replace(/\[\[(.+?)\]\]/g, '<b>$1</b>');
  const pct = v => Math.round(v * 100) + '%';
  const m1 = v => 'C$' + (+v).toFixed(1) + 'M';
  const cb2 = v => v >= 1000 ? 'C$' + (v / 1000).toFixed(2) + 'B' : 'C$' + Math.round(v) + 'M';
  const cb = v => v >= 1000 ? 'C$' + (v / 1000).toFixed(1) + 'B' : 'C$' + Math.round(v) + 'M';
  // a panel: pillar key, finding title, units line, chart body
  function panel(host, o) {
    const p = h('section', 'pd-p' + (o.cls ? ' ' + o.cls : ''));
    p.innerHTML = (o.head || '') + (o.k ? '<div class="pd-k">' + esc(o.k) + '</div>' : '') + '<h4>' + hl(o.title) + '</h4>' +
      (o.sub ? '<p class="pd-sub">' + esc(o.sub) + '</p>' : '') + '<div class="pd-c"></div>' + (o.src ? '<p class="pd-src">' + esc(o.src) + '</p>' : '');
    host.appendChild(p); return p.querySelector('.pd-c');
  }
  function answer(host, a, act, pillars) {
    const b = h('div', 'pd-ans');
    b.innerHTML = '<h2>' + hl(a) + '</h2>' + (act ? '<p class="pd-act"><span>Recommended</span>' + hl(act) + '</p>' : '') +
      (pillars ? '<p class="pd-mece">' + pillars.map(x => '<span>' + esc(x) + '</span>').join('') + '</p>' : '');
    host.appendChild(b); return b;
  }
  function bare(el, o) { return EV.exhibit(el, Object.assign({ bare: true }, o)); }
  function note(msg) { let t = document.querySelector('.pd-toast'); if (!t) { t = h('div', 'pd-toast'); t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); }

  /* ---------- controls: every dashboard takes input and gives output ---------- */
  function slider(label, min, max, step, val, f, on) {
    const w = h('label', 'pd-sl'); w.innerHTML = '<span class="pd-sl-l">' + esc(label) + '</span><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><output>' + esc(f(val)) + '</output>';
    const i = w.querySelector('input'), o = w.querySelector('output');
    i.oninput = () => { o.textContent = f(+i.value); cancelAnimationFrame(i._r); i._r = requestAnimationFrame(() => on(+i.value)); };
    return w;
  }
  function pick(label, opts, val, on) {
    const w = h('label', 'pd-sl'); w.innerHTML = '<span class="pd-sl-l">' + esc(label) + '</span><select>' + opts.map(o => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
    w.querySelector('select').onchange = e => on(e.target.value); return w;
  }
  function toggle(label, val, on) {
    const w = h('label', 'pd-sl pd-tg'); w.innerHTML = '<input type="checkbox"' + (val ? ' checked' : '') + '><span>' + esc(label) + '</span>';
    w.querySelector('input').onchange = e => on(e.target.checked); return w;
  }
  function ctlbar(label, els) { const b = h('div', 'pd-ctl'); b.setAttribute('role', 'group'); b.setAttribute('aria-label', label);
    b.appendChild(h('span', 'pd-ctl-h', esc(label))); els.forEach(e => b.appendChild(e)); return b; }
  function emit(action, detail) { try { root.dispatchEvent(new CustomEvent('pharos-dash-action', { detail: Object.assign({ action, at: new Date().toISOString() }, detail) })); } catch (e) { /* no listener */ } }
  function csv(name, cols, rows) {
    const q = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const blob = new Blob([[cols].concat(rows).map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv' });
    const a = h('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* ---------- bare chart forms used by several seats ---------- */
  // horizontal bars: rows [{name, v, c, note}]
  function hbars(el, rows, o = {}) {
    const f = o.fmt || (v => v);
    return bare(el, { minW: o.minW || 420, h: () => 16 + rows.length * (o.row || 28) + 26, draw(svg, W, H) {
      const m = { t: 6, r: 74, b: 24, l: Math.min(o.lw || 230, W * 0.46) }, iw = W - m.l - m.r, ih = H - m.t - m.b;
      const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
      const x = d3.scaleLinear().domain([0, o.max || d3.max(rows, d => d.v)]).nice().range([0, iw]);
      const y = d3.scaleBand().domain(rows.map((d, i) => i)).range([0, ih]).padding(0.3);
      g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).ticks(iw < 260 ? 2 : 4).tickSize(-ih).tickFormat(o.tick || f)).call(EV.axisStyle);
      rows.forEach((d, i) => { const yy = y(i), bw = y.bandwidth();
        g.append('rect').attr('x', 0).attr('y', yy).attr('width', Math.max(1, x(d.v))).attr('height', bw).attr('rx', 2).attr('fill', d.c || T.blue)
          .on('mousemove', ev => EV.tip('<b>' + esc(d.name) + '</b><div>' + esc(f(d.v)) + '</div>' + (d.note ? '<div class="ev-tip-n">' + esc(d.note) + '</div>' : ''), ev)).on('mouseleave', () => EV.tip(null));
        const nm = d.name.length > 44 ? d.name.slice(0, 42) + '…' : d.name;
        EV.text(g, -8, yy + bw / 2, nm, { anchor: 'end', base: 'middle', size: 12.5, fill: d.emph ? T.navy : T.ink, weight: d.emph ? 700 : 400 });
        EV.text(g, x(d.v) + 6, yy + bw / 2, f(d.v), { base: 'middle', size: 11.5, font: FONT.mono, fill: T.slate }); });
    } });
  }
  // 100% stacked share bars: rows [{name, parts:{k:v}}], keys [{k, label, c}]
  function share100(el, rows, keys, o = {}) {
    return bare(el, { minW: 480, h: () => 30 + rows.length * 26 + 26, draw(svg, W, H) {
      const m = { t: 24, r: 50, b: 22, l: Math.min(260, W * 0.42) }, iw = W - m.l - m.r, ih = H - m.t - m.b;
      const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
      const x = d3.scaleLinear().domain([0, 1]).range([0, iw]);
      const y = d3.scaleBand().domain(rows.map((d, i) => i)).range([0, ih]).padding(0.28);
      let lx = 0; keys.forEach(k => { g.append('rect').attr('x', lx).attr('y', -20).attr('width', 10).attr('height', 10).attr('rx', 2).attr('fill', k.c);
        const t = EV.text(g, lx + 14, -11, k.label, { size: 12, fill: T.slate }); lx += 14 + t.node().getComputedTextLength() + 16; });
      g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).ticks(4).tickFormat(d3.format('.0%')).tickSize(-ih)).call(EV.axisStyle);
      rows.forEach((d, i) => { const tot = d3.sum(keys, k => d.parts[k.k] || 0); let acc = 0; const yy = y(i), bw = y.bandwidth();
        keys.forEach(k => { const v = (d.parts[k.k] || 0) / tot; if (v <= 0) return;
          g.append('rect').attr('x', x(acc) + 1).attr('y', yy).attr('width', Math.max(0.5, x(v) - 2)).attr('height', bw).attr('fill', k.c).attr('rx', 1.5).style('cursor', o.onpick ? 'pointer' : null).on('click', () => o.onpick && o.onpick(d))
            .on('mousemove', ev => EV.tip('<b>' + esc(d.name) + '</b><div><i style="background:' + k.c + '"></i>' + esc(k.label) + ' <span>' + pct(v) + '</span></div>' + (o.tot ? '<div class="ev-tip-n">' + esc(o.tot(tot)) + ' imported</div>' : ''), ev)).on('mouseleave', () => EV.tip(null));
          acc += v; });
        EV.text(g, -8, yy + bw / 2, d.name, { anchor: 'end', base: 'middle', size: 12.5, fill: d.emph ? T.navy : T.ink, weight: d.emph ? 700 : 400 }); });
    } });
  }
  // dumbbell: rows [{name, a, b}] a = usual, b = with action
  function dumbbell(el, rows, o) {
    return bare(el, { minW: 480, h: () => 34 + rows.length * 30 + 26, draw(svg, W, H) {
      const m = { t: 26, r: 40, b: 22, l: Math.min(250, W * 0.44) }, iw = W - m.l - m.r, ih = H - m.t - m.b;
      const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
      const x = d3.scaleLinear().domain([0, d3.max(rows, d => Math.max(d.a, d.b))]).nice().range([0, iw]);
      const y = d3.scaleBand().domain(rows.map((d, i) => i)).range([0, ih]).padding(0.3);
      g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).ticks(5).tickSize(-ih)).call(EV.axisStyle);
      g.append('circle').attr('cx', 4).attr('cy', -14).attr('r', 5).attr('fill', T.grey); EV.text(g, 14, -10, o.a, { size: 12, fill: T.slate });
      g.append('circle').attr('cx', 150).attr('cy', -14).attr('r', 5).attr('fill', T.blue); EV.text(g, 160, -10, o.b, { size: 12, fill: T.slate });
      rows.forEach((d, i) => { const yy = y(i) + y.bandwidth() / 2;
        g.append('line').attr('x1', x(d.b)).attr('x2', x(d.a)).attr('y1', yy).attr('y2', yy).attr('stroke', T.pale2).attr('stroke-width', 3);
        g.append('circle').attr('cx', x(d.a)).attr('cy', yy).attr('r', 5.5).attr('fill', T.grey).attr('stroke', '#fff').attr('stroke-width', 2);
        g.append('circle').attr('cx', x(d.b)).attr('cy', yy).attr('r', 6).attr('fill', T.blue).attr('stroke', '#fff').attr('stroke-width', 2)
          .on('mousemove', ev => EV.tip('<b>' + esc(d.name) + '</b><div>' + esc(o.a) + ' <span>' + d.a + ' ' + o.u + '</span></div><div>' + esc(o.b) + ' <span>' + d.b + ' ' + o.u + '</span></div>', ev)).on('mouseleave', () => EV.tip(null));
        EV.text(g, -8, yy, d.name, { anchor: 'end', base: 'middle', size: 12.5 });
        EV.text(g, x(d.a) + 10, yy, +(d.a - d.b).toFixed(1) + ' ' + o.u + ' sooner', { base: 'middle', size: 11.5, font: FONT.mono, fill: T.slate }); });
    } });
  }
  // columns of a probability by year, with the decision year marked
  function oddsCols(el, att, o = {}) {
    const yrs = Object.keys(att);
    return bare(el, { minW: 300, h: () => 230, draw(svg, W, H) {
      const m = { t: 26, r: 10, b: 28, l: 36 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
      const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
      const x = d3.scaleBand().domain(yrs).range([0, iw]).padding(0.34), y = d3.scaleLinear().domain([0, 1]).range([ih, 0]);
      g.append('g').call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('.0%')).tickSize(-iw)).call(EV.axisStyle);
      g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).tickSize(0).tickPadding(8)).call(EV.axisStyle);
      yrs.forEach(yr => { const v = att[yr], key = yr === (o.key || '2030');
        g.append('rect').attr('x', x(yr)).attr('width', x.bandwidth()).attr('y', y(v)).attr('height', ih - y(v)).attr('rx', 2).attr('fill', key ? T.neck : T.pale2)
          .on('mousemove', ev => EV.tip('<b>Attempt by end of ' + yr + '</b><div>Chance <span>' + pct(v) + '</span></div>', ev)).on('mouseleave', () => EV.tip(null));
        EV.text(g, x(yr) + x.bandwidth() / 2, y(v) - 7, pct(v), { anchor: 'middle', size: 13, weight: 700, font: FONT.mono, fill: key ? T.neck : T.navy }); });
    } });
  }
  // when each bottleneck has a qualified Canadian source, against the launch date
  function readyDots(el, necks, ly) {
    const rows = necks.slice().sort((a, b) => a[1] - b[1] || b[2] - a[2]);
    return bare(el, { minW: 480, h: () => 30 + rows.length * 26 + 28, draw(svg, W, H) {
      const m = { t: 26, r: 20, b: 26, l: Math.min(240, W * 0.46) }, iw = W - m.l - m.r, ih = H - m.t - m.b;
      const g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
      const x = d3.scaleLinear().domain([2026.5, 2033.5]).range([0, iw]), y = d3.scaleBand().domain(rows.map((d, i) => i)).range([0, ih]).padding(0.3);
      g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).tickValues([2027, 2028, 2029, 2030, 2031, 2032, 2033]).tickFormat(d3.format('d')).tickSize(-ih)).call(EV.axisStyle);
      const L0 = ly || 2030, lx = x(L0 + 0.75);
      g.append('line').attr('x1', lx).attr('x2', lx).attr('y1', -8).attr('y2', ih).attr('stroke', T.neck).attr('stroke-width', 1.6);
      EV.haloText(g, lx, -12, 'First attempt Q4 ' + L0, { anchor: 'end', size: 12, weight: 700, fill: T.neck });
      rows.forEach((d, i) => { const yy = y(i) + y.bandwidth() / 2, late = d[1] >= L0, c = EV.CTL[d[4]] ? EV.CTL[d[4]].c : T.grey;
        g.append('line').attr('x1', 0).attr('x2', x(d[1])).attr('y1', yy).attr('y2', yy).attr('stroke', T.line);
        g.append('circle').attr('cx', x(d[1])).attr('cy', yy).attr('r', 6).attr('fill', c).attr('stroke', late ? T.neck : '#fff').attr('stroke-width', late ? 2 : 1.5)
          .on('mousemove', ev => EV.tip('<b>' + esc(d[0]) + '</b><div>Canadian source ready <span>' + d[1] + '</span></div><div>Candidates <span>' + d[2] + '</span></div><div>Qualified in Canada <span>' + d[3] + '</span></div><div class="ev-tip-n">Held today by: ' + esc((EV.CTL[d[4]] || {}).n || 'unknown') + '</div>', ev)).on('mouseleave', () => EV.tip(null));
        EV.text(g, -8, yy, d[0], { anchor: 'end', base: 'middle', size: 12.5, fill: late ? T.neck : T.ink, weight: late ? 600 : 400 }); });
    } });
  }

  /* =====================================================================================
     1. GOVERNANCE AND PROJECT MANAGEMENT · Evidence-style board pack that takes decisions
        Inputs: budget, first-attempt year. Outputs: odds, coverage, late bottlenecks, a recorded decision for another seat to approve.
     ===================================================================================== */
  function fgov(host) {
    const d = D(), necks = d.necks, tot = d3.sum(d.hist, x => x[1]), st = { b: 4876, y: 2030 }, log = [];
    const cov = b => d3.sum(d.hist.filter(x => x[0] <= b), x => x[1]) / tot;
    const ans = h('div'); host.appendChild(ans);
    const rec = h('button', 'pd-btn pri sm', 'Record as a decision'); rec.type = 'button';
    const rst = h('button', 'pd-btn sm', 'Reset to plan'); rst.type = 'button';
    const bar = ctlbar('Decide', [slider('Budget', 4000, 8000, 100, st.b, cb, v => { st.b = v; draw(); }), pick('First attempt in', [2030, 2031, 2032, 2033].map(y => [y, String(y)]), st.y, v => { st.y = +v; draw(); }), rec, rst]);
    host.appendChild(bar);
    const doc = h('article', 'st-evidence'); host.appendChild(doc);
    const logBox = h('div', 'pd-log'); host.appendChild(logBox);
    rst.onclick = () => { st.b = 4876; st.y = 2030; bar.querySelector('input').value = 4876; bar.querySelector('input').dispatchEvent(new Event('input')); bar.querySelector('select').value = 2030; draw(); };
    rec.onclick = () => { const e = { b: st.b, y: st.y, c: cov(st.b), o: d.attempt[st.y], n: log.length + 1 }; log.push(e);
      emit('decision-proposed', { seat: 'fgov', budget_cad_m: e.b, first_attempt_year: e.y, budget_coverage: e.c, attempt_odds: e.o, needs_approval_from: 'another seat' });
      note('Decision ' + e.n + ' recorded. A different seat must approve it before it takes effect.'); drawLog(); };
    function drawLog() { logBox.innerHTML = log.length ? '<div class="pd-k">Decisions proposed this session</div><ul>' + log.map(e => '<li><b>#' + e.n + '</b> ' + cb(e.b) + ' budget, first attempt ' + e.y + ' · covers ' + pct(e.c) + ', odds ' + pct(e.o) + ' · <span>awaiting approval from another seat</span></li>').join('') + '</ul>' : ''; }
    function draw() {
      const c = cov(st.b), o = d.attempt[st.y], late = necks.filter(n => n[1] >= st.y).length, nq = necks.filter(n => !n[3]).length;
      const firstOk = Object.keys(d.attempt).find(y => d.attempt[y] >= 0.5);
      const ok = c >= 0.9 && o >= 0.5;
      const act = ok ? 'This clears both tests: the budget is at P90 or better and the odds are above 50%. Take it to FID 1.'
        : [c < 0.9 ? 'The budget covers only ' + pct(c) + ' of outcomes: fund to P90, C$6.4B, to hold the date.' : '', o < 0.5 ? 'The odds for ' + st.y + ' are under 50%: commit publicly to ' + firstOk + ' instead.' : ''].filter(Boolean).join(' ');
      ans.innerHTML = ''; answer(ans, 'Committing to a first attempt in ' + st.y + ' on [[' + cb(st.b) + ']] gives a [[' + pct(o) + ']] chance of reaching it, covers [[' + pct(c) + ']] of cost outcomes, and leaves [[' + late + ' of ' + necks.length + ']] bottlenecks with a Canadian source only in or after that year.', act, ['Schedule', 'Money', 'Supply']);
      doc.innerHTML = '<div class="ev-bar"><span>board-pack.md</span><span>Built from the PHAROS queries · ' + esc(d.asof) + '</span><button type="button" class="pd-btn sm">Print to PDF</button></div>';
      doc.querySelector('.ev-bar button').onclick = () => root.print();
      doc.appendChild(h('h3', null, '1 · Schedule'));
      doc.appendChild(h('p', null, 'Twenty thousand simulated programmes put the first orbital attempt by the end of ' + st.y + ' in <b class="num">' + pct(o) + '</b> of runs. By the end of 2032 it is <b class="num">' + pct(d.attempt[2032]) + '</b>.'));
      oddsCols(panel(doc, { title: 'Odds of a first attempt pass 50% only in ' + firstOk, sub: 'Chance of a first orbital attempt by the end of each year, share of simulated runs. Your chosen year is red.', src: SRC.cap }), d.attempt, { key: String(st.y) });
      doc.appendChild(h('h3', null, '2 · Money'));
      doc.appendChild(h('p', null, 'A budget of ' + cb(st.b) + ' covers <b class="num">' + pct(c) + '</b> of simulated outcomes. The median programme costs C$5.3B and P90 C$6.4B.'));
      EV.range(panel(doc, { title: cb(st.b) + ' covers ' + pct(c) + ' of outcomes; P90 needs ' + (st.b < 6416 ? cb(6416 - st.b) + ' more' : 'nothing more'), sub: 'Simulated cost to a first orbital attempt, C$ billions. Move the budget above to move the red line.', src: SRC.cap + ', Monte Carlo' }),
        { bare: true, hist: d.hist, fmt: v => 'C$' + (v / 1000).toFixed(1) + 'B', xlabel: 'Cost to first attempt', decision: { x: st.b, label: 'Budget' }, ps: { p10: 4488, p50: 5336, p90: 6416, p99: 7501 } });
      doc.appendChild(h('h3', null, '3 · Supply'));
      doc.appendChild(h('p', null, '<b class="num">' + nq + '</b> of ' + necks.length + ' bottlenecks have no qualified Canadian source today, and <b class="num">' + late + '</b> will not have one before ' + st.y + '. Red rings mark them.'));
      readyDots(panel(doc, { title: late + ' bottlenecks get a Canadian source only in ' + st.y + ' or later', sub: 'Year a qualified Canadian source could be ready; colour shows who holds the line today.', src: SRC.reg }), necks, st.y);
      doc.appendChild(h('div', null, EV.controlKey()));
    }
    draw(); drawLog();
  }

  /* =====================================================================================
     2. SCIENCE AND ENGINEERING · Vizro-style model explorer (parameters left, linked charts right)
     ===================================================================================== */
  const LEV = [['reuse', 'Reuse first stage and fairing'], ['make_ca', 'Make the US-origin lines in Canada'], ['redesign', 'Design for cost'], ['automate', 'Automate services']];
  function fse(host) {
    const d = D(), B = d.bom, st = { r: 8, mask: 15 };
    const ansBox = h('div'); host.appendChild(ansBox);
    const wrap = h('div', 'st-vizro'); host.appendChild(wrap);
    const side = h('aside', 'vz-side'); wrap.appendChild(side);
    const main = h('div', 'vz-main'); wrap.appendChild(main);
    side.innerHTML = '<div class="vz-h">Parameters</div><label class="vz-l" for="vz-rate">Flights a year</label><select id="vz-rate">' + B.rates.map(r => '<option' + (r === 8 ? ' selected' : '') + '>' + r + '</option>').join('') + '</select>' +
      '<div class="vz-l">Cost-down levers</div>' + LEV.map((l, i) => '<label class="vz-c"><input type="checkbox" data-b="' + (1 << i) + '" checked> ' + esc(l[1]) + '</label>').join('') +
      '<p class="vz-n">Each control re-runs the PHAROS bill of materials engine: 1,000+ lines, should-cost midpoints, 85% learning on hardware.</p>';
    const row = (mask, r) => B.grid[mask][B.rates.indexOf(r)];
    const p1 = panel(main, { k: 'Cost', title: '', sub: 'Should-cost per flight, C$ millions, lever by lever at the chosen rate.', src: SRC.bom, cls: 'wide' });
    const p2 = panel(main, { k: 'Scale', title: '', sub: 'Should-cost per flight by flights a year, C$ millions.', src: SRC.bom });
    const p3 = panel(main, { k: 'Control', title: '', sub: 'Should-cost per flight (bars, left axis) and Canadian-controlled share of the bill (line, right axis).', src: SRC.bom });
    function draw() {
      const ri = B.rates.indexOf(st.r), cur = row(st.mask, st.r), base = row(0, st.r), on = LEV.filter((l, i) => st.mask & (1 << i));
      // best lever not yet on, valued at this rate
      let best = null; LEV.forEach((l, i) => { if (st.mask & (1 << i)) return; const g = row(st.mask, st.r)[0] - row(st.mask | (1 << i), st.r)[0]; if (!best || g > best.g) best = { l: l[1], g }; });
      const under = cur[0] <= 65;
      ansBox.innerHTML = ''; answer(ansBox, 'At ' + st.r + ' flights a year ' + (on.length ? 'with ' + on.length + ' of 4 levers' : 'with no levers') + ', the MLV costs [[' + m1(cur[0]) + ']] a flight, ' + (under ? 'under' : 'above') + ' the C$65M target, and [[' + cur[1] + '%]] of the bill is Canadian-controlled' + (cur[2] ? ', ' + cur[2] + '% US' : ', none of it US') + '.',
        best ? best.l + ' is the next lever: worth ' + m1(best.g) + ' a flight at this rate.' : (under ? 'Lock this lever set into the engine contract and the bill; it clears the target with ' + m1(65 - cur[0]) + ' to spare.' : 'All four levers are on; only rate closes the rest. Plan on at least ' + (B.rates.find(r => row(15, r)[0] <= 65) || 24) + ' flights a year.'), ['Cost', 'Scale', 'Control']);
      // bridge, lever by lever
      const steps = [{ label: 'No levers', v: base[0], total: true }]; let m = 0;
      LEV.forEach((l, i) => { if (!(st.mask & (1 << i))) return; const a = row(m, st.r)[0]; m |= (1 << i); steps.push({ label: l[1].replace(/ (and|the|US-origin) /, ' $1\n').split(' ').slice(0, 3).join(' '), v: +(row(m, st.r)[0] - a).toFixed(1) }); });
      steps.push({ label: 'Chosen set', v: cur[0], total: true });
      p1.parentNode.querySelector('h4').innerHTML = hl('The chosen levers take ' + m1(base[0] - cur[0]) + ' off a flight at ' + st.r + ' a year, to [[' + m1(cur[0]) + ']]');
      EV.bridge(p1, { bare: true, minW: 660, h: () => 360, steps, refs: [{ y: 88, label: 'Falcon 9 list C$88M' }, { y: 65, label: 'Target C$65M', color: T.navy }] });
      const cross = B.rates.find(r => row(st.mask, r)[0] <= 65);
      p2.parentNode.querySelector('h4').innerHTML = hl(cross ? 'With this set the MLV crosses C$65M at [[' + cross + ' flights a year]]' : 'With this set the MLV never reaches C$65M within 24 flights a year');
      EV.curve(p2, { bare: true, minW: 420, x: { label: 'Flights a year', domain: [2, 24], log: true, ticks: [2, 4, 8, 16, 24], unit: 'flights a year' }, y: { label: 'C$M a flight', domain: [0, 170] },
        series: [{ name: 'No levers', pts: B.rates.map(r => [r, row(0, r)[0]]), color: T.grey }, { name: 'Chosen set', pts: B.rates.map(r => [r, row(st.mask, r)[0]]), color: T.blue, w: 2.6 }],
        refs: [{ y: 65, label: 'C$65M', color: T.navy }], marks: [{ x: st.r, y: cur[0], label: m1(cur[0]) }] });
      p3.parentNode.querySelector('h4').innerHTML = hl('Rate cuts cost; only making in Canada moves control, to [[' + cur[1] + '%]] Canadian');
      EV.combo(p3, { bare: true, minW: 420, cats: B.rates.map(String), bars: { label: 'C$M a flight', values: B.rates.map(r => row(st.mask, r)[0]), fmt: v => 'C$' + v + 'M' },
        line: { label: 'Canadian share', values: B.rates.map(r => row(st.mask, r)[1]), fmt: v => v + '%', color: T.navy, domain: [0, 100] }, flag: { cat: String(st.r), label: cur[1] + '%' } });
      void ri;
    }
    side.querySelector('#vz-rate').onchange = e => { st.r = +e.target.value; draw(); };
    side.querySelectorAll('input[type=checkbox]').forEach(c => c.onchange = () => { st.mask = 0; side.querySelectorAll('input[type=checkbox]').forEach(k => { if (k.checked) st.mask |= +k.dataset.b; }); draw(); });
    draw();
  }

  /* =====================================================================================
     3. OPERATIONS AND SUPPLY CHAIN · Grafana-style operations view
        Inputs: time range, qualification lead time, start-now switch, controller filter, alert threshold, alert owners.
     ===================================================================================== */
  const ST = [{ k: 0, n: 'No qualified source', c: T.neck, i: '▲' }, { k: 1, n: 'Qualifying', c: T.mark, i: '◆' }, { k: 2, n: 'Qualified in Canada', c: T.blue, i: '●' }];
  const OWNERS = ['Operations and supply chain', 'Legal and regulatory', 'Science and engineering', 'Governance and project management'];
  const ready = (n, o) => (o.now && !n[3] ? Math.min(n[1], 2026 + o.lead) : n[1]);
  function state(n, yr, o) { if (n[3] > 0) return 2; const r = ready(n, o); if (yr >= r) return 2; if (yr >= r - o.lead) return 1; return 0; }
  function fops(host) {
    const d = D(), necks = d.necks, st = { y1: 2031, lead: 2, now: false, ctl: 'all', thr: 15 }, assign = {};
    const nq = necks.filter(n => !n[3]).length, unk = d.owners.unknown / d.owners.total;
    const ans = h('div'); host.appendChild(ans);
    const g = h('div', 'st-grafana'); host.appendChild(g);
    const bar = h('div', 'gf-bar'); g.appendChild(bar);
    bar.appendChild(h('span', 'gf-crumb', 'Operations / Supply chain readiness'));
    const ctl = ctlbar('Scenario', [
      pick('Time range', [[2028, '2026 to 2028'], [2031, '2026 to 2031'], [2035, '2026 to 2035']], st.y1, v => { st.y1 = +v; draw(); }),
      slider('Qualification takes', 1, 4, 1, st.lead, v => v + (v > 1 ? ' years' : ' year'), v => { st.lead = v; draw(); }),
      toggle('Start every qualification now', st.now, v => { st.now = v; draw(); }),
      pick('Held by', [['all', 'Anyone']].concat(Object.keys(EV.CTL).map(k => [k, EV.CTL[k].n])), st.ctl, v => { st.ctl = v; draw(); }),
      slider('Alert when unknown controller above', 5, 40, 1, st.thr, v => v + '%', v => { st.thr = v; draw(); })]);
    g.appendChild(ctl);
    const grid = h('div', 'gf-grid'); g.appendChild(grid);
    function draw() {
      const o = { lead: st.lead, now: st.now }, rows = necks.filter(n => st.ctl === 'all' || n[4] === st.ctl);
      const red28 = necks.filter(n => state(n, 2028, o) === 0), lastNow = d3.max(necks.map(n => ready(n, { lead: st.lead, now: true }))), lastPlan = d3.max(necks, n => n[1]);
      const worst = necks.filter(n => !n[3]).sort((a, b) => b[1] - a[1])[0];
      ans.innerHTML = ''; answer(ans, '[[' + nq + ' of ' + necks.length + ']] bottlenecks have no qualified Canadian source today. ' + (red28.length ? 'Under ' + (st.now ? 'a start now' : 'the current plan') + ', [[' + red28.length + ']] ' + (red28.length > 1 ? 'have' : 'has') + ' still not started qualifying by 2028' : 'With every qualification started now, [[none]] is unstarted by 2028') + ', and the last one qualifies in [[' + (st.now ? lastNow : lastPlan) + ']]. The controller is unknown for [[' + pct(unk) + ']] of supplier records.',
        st.now ? 'Starting now brings the last qualification forward from ' + lastPlan + ' to ' + lastNow + ' (' + st.lead + ' years each). Open the work orders for ' + worst[0].toLowerCase() + ' first.' : 'Start qualification now: with ' + st.lead + ' years each, the last bottleneck closes in ' + lastNow + ' instead of ' + lastPlan + '. Switch on "Start every qualification now" to see it.', ['Bottleneck state', 'Alerts', 'Feed health']);
      grid.innerHTML = '';
      [[nq + ' / ' + necks.length, 'Bottlenecks with no qualified Canadian source', T.neck, ST[0].i + ' Critical'], [pct(unk), 'Supplier records with unknown controller', unk * 100 > st.thr ? T.neck : T.navy, unk * 100 > st.thr ? ST[0].i + ' Over ' + st.thr + '% threshold' : '✓ Under ' + st.thr + '% threshold'], [String(st.now ? lastNow : lastPlan), 'Year the last bottleneck qualifies', T.navy, st.now ? '● Start-now scenario' : '● Current plan']]
        .forEach(s => grid.appendChild(h('div', 'gf-stat', '<div class="gf-ph">' + esc(s[1]) + '</div><b style="color:' + s[2] + '">' + esc(s[0]) + '</b><small>' + esc(s[3]) + '</small>')));
      const tl = panel(grid, { k: 'Bottleneck state', title: '', sub: 'State of each bottleneck by year: no qualified source, qualifying (' + st.lead + ' years before ready) or qualified in Canada. Hover a cell for detail.', src: SRC.reg, cls: 'wide gf-p' });
      const yrs = d3.range(2026, st.y1 + 1), yEnd = Math.min(st.y1, 2030), red = rows.filter(n => state(n, yEnd, o) === 0).length;
      tl.parentNode.querySelector('h4').innerHTML = hl(!rows.length ? 'No bottlenecks held by this controller' : red ? '[[' + red + ' of ' + rows.length + ']] bottlenecks are still red in ' + yEnd + ' with no qualification under way' : 'Every bottleneck shown is qualifying or qualified by ' + yEnd);
      if (rows.length) bare(tl, { minW: 620, h: () => 40 + rows.length * 24 + 26, draw(svg, W, H) {
        const m = { t: 26, r: 10, b: 24, l: Math.min(250, W * 0.36) }, iw = W - m.l - m.r, ih = H - m.t - m.b;
        const gg = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
        const x = d3.scaleBand().domain(yrs).range([0, iw]).paddingInner(0.06), y = d3.scaleBand().domain(rows.map((n, i) => i)).range([0, ih]).padding(0.18);
        let lx = 0; ST.forEach(s => { gg.append('rect').attr('x', lx).attr('y', -21).attr('width', 10).attr('height', 10).attr('rx', 2).attr('fill', s.c);
          const t = EV.text(gg, lx + 14, -12, s.i + ' ' + s.n, { size: 12, fill: T.slate }); lx += 14 + t.node().getComputedTextLength() + 16; });
        gg.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).tickSize(0).tickPadding(7).tickValues(yrs.filter(v => yrs.length < 9 || v % 2 === 0))).call(EV.axisStyle);
        rows.forEach((n, i) => { const yy = y(i);
          yrs.forEach(yr => { const s = ST[state(n, yr, o)];
            gg.append('rect').attr('x', x(yr)).attr('y', yy).attr('width', x.bandwidth()).attr('height', y.bandwidth()).attr('fill', s.c)
              .on('mousemove', ev => EV.tip('<b>' + esc(n[0]) + ' · ' + yr + '</b><div>' + s.i + ' ' + esc(s.n) + '</div><div class="ev-tip-n">' + n[2] + ' candidate sources, ' + n[3] + ' qualified in Canada; ready ' + ready(n, o) + '</div>', ev)).on('mouseleave', () => EV.tip(null)); });
          EV.text(gg, -8, yy + y.bandwidth() / 2, n[0], { anchor: 'end', base: 'middle', size: 12.5 }); });
        if (st.y1 >= 2030) { const lx2 = x(2030) + x.bandwidth() * 0.75; gg.append('line').attr('x1', lx2).attr('x2', lx2).attr('y1', 0).attr('y2', ih).attr('stroke', T.navy).attr('stroke-width', 2).attr('stroke-dasharray', '4 3'); }
      } });
      const al = panel(grid, { k: 'Alerts', title: '', sub: 'Alert rules evaluated against the joined registry. Give each firing alert an owner.', cls: 'gf-p' });
      const due = necks.filter(n => !n[3] && ready(n, o) <= 2030).length;
      const rules = [['due', 0, due > 0 ? 0 : 2, 'Bottleneck with no qualified source, ready at or before launch', due + ' bottlenecks', 'fires when any is above 0'], ['unk', 0, unk * 100 > st.thr ? 0 : 2, 'Supplier records with unknown controller', pct(unk) + ' (' + d.owners.unknown + ' of ' + d.owners.total + ')', 'fires above ' + st.thr + '%'],
        ['perm', 0, 1, 'Export permits and flow-down due 2027', '1 neck, 1 candidate', 'pending: 12 months to due'], ['feed', 0, 2, 'Registry feed approvals', d.ratchet.approved + ' approved, 0 waiting', 'normal']];
      const firing = rules.filter(r => r[2] === 0).length;
      al.parentNode.querySelector('h4').innerHTML = hl(firing ? '[[' + firing + ']] rule' + (firing > 1 ? 's are' : ' is') + ' firing; each needs an owner' : 'No rules are firing at these settings');
      al.innerHTML = '<ul class="gf-al">' + rules.map(r => { const s = [ST[0], { i: '◆', n: 'Pending', c: '#5470D6' }, { i: '✓', n: 'Normal', c: T.blue }][r[2]];
        return '<li><span class="gf-s" style="color:' + s.c + '">' + s.i + ' ' + (r[2] === 0 ? 'Firing' : s.n) + '</span><b>' + esc(r[3]) + '</b><span class="mono">' + esc(r[4]) + '</span><small>' + esc(r[5]) + '</small>' +
          (r[2] === 0 ? '<label class="gf-own">Owner <select data-r="' + r[0] + '"><option value="">Unassigned</option>' + OWNERS.map(w => '<option' + (assign[r[0]] === w ? ' selected' : '') + '>' + esc(w) + '</option>').join('') + '</select></label>' : '') + '</li>'; }).join('') + '</ul>';
      al.querySelectorAll('select[data-r]').forEach(s => s.onchange = () => { assign[s.dataset.r] = s.value; if (s.value) { emit('alert-assigned', { seat: 'fops', rule: s.dataset.r, owner: s.value }); note('Assigned to ' + s.value + '. They see it on their Dashboard tab.'); } });
      const fh = panel(grid, { k: 'Feed health', title: 'The registry feed is current: [[' + d.ratchet.added + ']] new objects this week, all approved', sub: 'Objects entering the registry from the discovery feeds, by state.', src: 'PHAROS registry ratchet, change 99', cls: 'gf-p' });
      hbars(fh, [{ name: 'Added this week', v: d.ratchet.added, c: T.bright }, { name: 'Attached to a bill line', v: d.ratchet.attached, c: T.blue }, { name: 'Approved, all time', v: d.ratchet.approved, c: T.navy, emph: true }], { fmt: v => fmt.n(v), lw: 220, minW: 360 });
    }
    draw();
  }

  /* =====================================================================================
     4. LEGAL AND REGULATORY · Metabase-style saved questions you can edit
        Inputs: per question parameters (line size, clearing rate, controller), chart or rows, CSV, subscribe.
     ===================================================================================== */
  function flr(host) {
    const d = D(), us = d.bom.us, usTot = d3.sum(us, x => x[1]), unk = d.owners, necks = d.necks;
    answer(host, '[[' + us.length + ']] MLV lines worth [[' + m1(usTot) + ']] a flight are US-origin and need export permits and flow-down; [[' + unk.unknown + ']] of ' + unk.total + ' suppliers have no known controller.',
      'File the export-permit and flow-down plan for the US-origin lines in 2027, and close the ownership-and-control blind spot on the ' + unk.unknown + ' suppliers before any of them is qualified.', ['Export control', 'Ownership and control', 'Foreign-held bottlenecks']);
    const P = { min: 0, clear: 0, ctl: 'all' };
    const Qs = [
      { k: 'Export control', q: 'Which bill lines are US-origin, and what are they worth?',
        ctl: () => [slider('Only lines worth at least', 0, 1.5, 0.1, P.min, v => 'C$' + v.toFixed(1) + 'M', v => { P.min = v; refill(); })],
        data: () => us.filter(x => x[1] >= P.min - 1e-9),
        a: r => r.length + ' of ' + us.length + ' lines, ' + m1(d3.sum(r, x => x[1])) + ' a flight' + (P.min ? ' at ' + m1(P.min) + ' or more' : '') + '. ' + (r.length ? 'The largest is ' + r[0][0] + '.' : ''),
        cols: ['Bill line', 'Should-cost a flight, C$M'], rows: r => r.map(x => [x[0], x[1].toFixed(2)]),
        chart: (el, r) => r.length ? hbars(el, r.slice(0, 14).map(x => ({ name: x[0], v: x[1], c: T.ox })), { fmt: m1, lw: 260 }) : (el.innerHTML = '<p class="pd-empty">No lines at this size.</p>') },
      { k: 'Ownership and control', q: 'How many suppliers have an unknown controller?',
        ctl: () => [slider('Suppliers we clear this quarter', 0, unk.unknown, 4, P.clear, v => fmt.n(v), v => { P.clear = v; refill(); })],
        data: () => [unk.unknown - P.clear],
        a: r => r[0] + ' of ' + unk.total + ' (' + pct(r[0] / unk.total) + ') stay unknown' + (P.clear ? ' after clearing ' + P.clear : '') + '. None can be cleared for a controlled line until it is known.',
        cols: ['Supplier records', 'Count'], rows: r => [['Controller known', unk.total - r[0]], ['Controller unknown', r[0]]],
        chart: (el, r) => share100(el, [{ name: 'Before (' + unk.total + ')', parts: { k: unk.total - unk.unknown, u: unk.unknown } }, { name: 'After clearing ' + P.clear, parts: { k: unk.total - r[0], u: r[0] }, emph: true }], [{ k: 'k', label: 'Controller known', c: T.blue }, { k: 'u', label: 'Controller unknown', c: T.grey }]) },
      { k: 'Foreign-held bottlenecks', q: 'Which bottlenecks are held by a foreign controller today?',
        ctl: () => [pick('Held by', [['all', 'Anyone']].concat(Object.keys(EV.CTL).map(k => [k, EV.CTL[k].n])), P.ctl, v => { P.ctl = v; refill(); })],
        data: () => necks.filter(n => P.ctl === 'all' || n[4] === P.ctl),
        a: r => r.length + ' of ' + necks.length + (P.ctl === 'all' ? ' bottlenecks' : ' bottlenecks are ' + EV.CTL[P.ctl].n.replace('Canadian-controlled', 'Canadian-controlled').replace(/^No source or controller unknown$/, 'without a known source or controller')) + (r.length ? ': ' + r.map(n => n[0]).join('; ') + '.' : '.'),
        cols: ['Bottleneck', 'Held today by'], rows: r => r.map(n => [n[0], (EV.CTL[n[4]] || {}).n || n[4]]),
        chart: (el, r) => r.length ? EV.dots(el, { bare: true, rows: r.map(n => ({ name: n[0], v: n[2] + 0.5, ctl: n[4], emph: n[4] === 'us' || n[4] === 'other', note: n[2] + ' candidate sources, ' + n[3] + ' qualified in Canada' })), fmt: v => Math.floor(v) + ' candidates', xlabel: 'Candidate sources (log scale)', log: true, ticks: [1, 2, 5, 10, 50], tickFmt: v => v }) : (el.innerHTML = '<p class="pd-empty">No bottlenecks match.</p>') }
    ];
    const mb = h('div', 'st-metabase'); host.appendChild(mb);
    mb.innerHTML = '<aside class="mb-side"><div class="mb-h">Legal and regulatory · saved questions</div>' + Qs.map((q, i) => '<button type="button" data-i="' + i + '"' + (i ? '' : ' class="on"') + '><small>' + esc(q.k) + '</small>' + esc(q.q) + '</button>').join('') +
      '<p class="mb-note">Each question has its own parameters above the answer; change one and the chart, rows and file follow.</p></aside><div class="mb-main"></div>';
    const main = mb.querySelector('.mb-main'); let cur = 0, view = 'chart', subs = {}, fill = () => {};
    const refill = () => fill();
    function show() {
      const q = Qs[cur];
      main.innerHTML = '<div class="mb-top"><div><div class="pd-k">' + esc(q.k) + '</div><h4>' + esc(q.q) + '</h4><p class="mb-a"></p></div><div class="mb-tools"><div class="pd-seg" role="group" aria-label="View"><button type="button" data-v="chart"' + (view === 'chart' ? ' class="on"' : '') + '>Chart</button><button type="button" data-v="rows"' + (view === 'rows' ? ' class="on"' : '') + '>Rows</button></div><button type="button" class="pd-btn sm mb-csv">Download CSV</button><button type="button" class="pd-btn sm mb-sub" aria-pressed="' + !!subs[cur] + '">' + (subs[cur] ? 'Subscribed · Mondays 08:00' : 'Subscribe · Mondays 08:00') + '</button></div></div><div class="mb-ctl"></div><div class="mb-body"></div><p class="pd-src">' + esc(SRC.reg) + '</p>';
      const cb2 = main.querySelector('.mb-ctl'); q.ctl().forEach(e => cb2.appendChild(e));
      const body = main.querySelector('.mb-body'); let r = [];
      fill = () => { r = q.data(); main.querySelector('.mb-a').textContent = q.a(r);
        if (view === 'chart') { body.innerHTML = ''; q.chart(body, r); } else body.innerHTML = '<div class="mb-rows"><div class="mb-r mb-rh"><span>' + esc(q.cols[0]) + '</span><span>' + esc(q.cols[1]) + '</span></div>' + q.rows(r).map(x => '<div class="mb-r"><span>' + esc(x[0]) + '</span><span class="mono">' + esc(x[1]) + '</span></div>').join('') + '</div>'; };
      fill();
      main.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; show(); });
      main.querySelector('.mb-csv').onclick = () => { csv('pharos-' + q.k.toLowerCase().replace(/\W+/g, '-') + '.csv', q.cols, q.rows(r)); emit('export', { seat: 'flr', question: q.q, rows: q.rows(r).length }); };
      main.querySelector('.mb-sub').onclick = () => { subs[cur] = !subs[cur]; emit(subs[cur] ? 'subscribed' : 'unsubscribed', { seat: 'flr', question: q.q }); note(subs[cur] ? 'Subscribed: this answer goes to the Legal and regulatory seat every Monday at 08:00.' : 'Subscription removed.'); show(); };
    }
    mb.querySelectorAll('.mb-side button').forEach(b => b.onclick = () => { cur = +b.dataset.i; mb.querySelectorAll('.mb-side button').forEach(x => x.classList.toggle('on', x === b)); show(); });
    show();
  }

  /* =====================================================================================
     5. TRADE AND COOPERATION · Superset-style dashboard (native filters, click a bar to cross-filter, what-if on sourcing)
        Inputs: product, blocs, fuels, share of US imports moved to allies. Outputs: shares, flows, concentration.
     ===================================================================================== */
  const BLOC = [{ k: 'us', label: 'United States', c: T.ox }, { k: 'ally', label: 'Allies and middle powers', c: T.mark }, { k: 'adversary', label: 'Adversaries', c: '#E0697B' }, { k: 'other', label: 'Rest of world', c: T.grey }];
  function ftc(host) {
    const d = D(), tr = d.trade, st = { p: 'all', on: { us: 1, ally: 1, adversary: 1, other: 1 }, fuel: false, shift: 0 };
    const ansBox = h('div'); host.appendChild(ansBox);
    const ss = h('div', 'st-superset'); host.appendChild(ss);
    ss.innerHTML = '<aside class="ssf"><div class="ssf-h">Filters</div><label class="ssf-l" for="ss-p">Product (HS6)</label><select id="ss-p"><option value="all">All bill products</option>' + tr.map((t, i) => '<option value="' + i + '">' + esc(t.name) + '</option>').join('') + '</select>' +
      '<div class="ssf-l">Supplier bloc</div>' + BLOC.map(b => '<label class="ssf-c"><input type="checkbox" data-k="' + b.k + '" checked><i style="background:' + b.c + '"></i>' + esc(b.label) + '</label>').join('') +
      '<label class="ssf-c"><input type="checkbox" id="ss-fuel"> Include petroleum fuels</label>' +
      '<div class="ssf-l">What if: move US imports to allies</div><label class="pd-sl ssf-sl"><input type="range" id="ss-shift" min="0" max="60" step="5" value="0"><output id="ss-shift-o">0%</output></label>' +
      '<button type="button" class="pd-btn sm" id="ss-reset">Reset filters</button><p class="ssf-n">Filters and the what-if apply to every chart. Click a bar in the concentration chart to filter to that product.</p></aside><div class="ssm"></div>';
    const main = ss.querySelector('.ssm');
    const adj = t => { const m = (t.bloc.us || 0) * st.shift / 100; return Object.assign({}, t.bloc, { us: (t.bloc.us || 0) - m, ally: (t.bloc.ally || 0) + m }); };
    function sel() { return st.p === 'all' ? tr.filter(t => st.fuel || t.hs !== '271000') : [tr[+st.p]]; }
    function draw() {
      const rows = sel(), B = rows.map(adj);
      const tot = d3.sum(B, b => d3.sum(BLOC, k => st.on[k.k] ? (b[k.k] || 0) : 0)), all = d3.sum(B, b => d3.sum(BLOC, k => b[k.k] || 0)), usv = d3.sum(B, b => b.us || 0), adv = d3.sum(B, b => b.adversary || 0), ally = d3.sum(B, b => b.ally || 0);
      const share = (t, k) => (adj(t)[k] || 0) / t.imp;
      const top = rows.slice().sort((a, b) => share(b, 'us') - share(a, 'us'))[0];
      ansBox.innerHTML = ''; answer(ansBox, 'Canada imports [[' + cb(all) + ']] a year of ' + (st.p === 'all' ? 'the products in the MLV bill' : rows[0].name.toLowerCase()) + (st.shift ? ' with ' + st.shift + '% of US supply moved to allies' : '') + '; the US supplies [[' + pct(usv / all) + ']], allies [[' + pct(ally / all) + ']] and adversaries [[' + pct(adv / all) + ']].',
        (st.p === 'all' ? 'Open allied second sources first where the US share is highest (' + top.name.toLowerCase() + ', ' + pct(share(top, 'us')) + ' US), and put them on the STARLIFT and DIANA partner lists.' : 'Name an allied second source for ' + rows[0].name.toLowerCase() + ' and add it to the partner list.') + (st.shift ? ' Moving ' + st.shift + '% takes C$' + (d3.sum(rows, t => (t.bloc.us || 0)) * st.shift / 100 / 1000).toFixed(1) + 'B a year of buying to allied makers.' : ''), ['Who supplies', 'How concentrated', 'How big']);
      main.innerHTML = '';
      const r1 = h('div', 'ss-row'); main.appendChild(r1);
      [['Imports, selection', cb(tot), 'of ' + cb(all) + ' with all blocs'], ['US share', pct(usv / all), st.shift ? 'after the what-if' : 'single largest supplier'], ['Adversary share', pct(adv / all), 'China and other adversary states']].forEach(b =>
        r1.appendChild(h('div', 'ss-big', '<div class="pd-k">' + esc(b[0]) + '</div><b>' + esc(b[1]) + '</b><small>' + esc(b[2]) + '</small>')));
      const pf = panel(main, { k: 'Who supplies', title: st.p === 'all' ? 'Most of the money runs through the US to a handful of products' : 'Where Canada buys ' + rows[0].name.toLowerCase(), sub: 'Canada imports 2024, C$ millions, ' + (st.p === 'all' ? 'supplier bloc to product' : 'supplier country to product') + '.', src: SRC.trade, cls: 'wide' });
      let nodes, links;
      if (st.p === 'all') {
        const show = rows.slice().sort((a, b) => b.imp - a.imp).slice(0, 9);
        nodes = BLOC.filter(b => st.on[b.k]).map(b => ({ id: b.k, label: b.label, color: b.c })).concat(show.map(t => ({ id: t.hs, label: t.name, color: T.navy })));
        links = []; show.forEach(t => { const a = adj(t); BLOC.forEach(b => { if (st.on[b.k] && a[b.k] > 0) links.push({ source: b.k, target: t.hs, value: a[b.k] }); }); });
      } else {
        const t = rows[0], b2c = {}; BLOC.forEach(b => b2c[b.k] = b.c); const s = st.shift / 100;
        const tops = t.top.filter(x => st.on[x[2]]);
        nodes = tops.map(x => ({ id: x[0], label: x[0], color: b2c[x[2]] || T.grey })).concat([{ id: 'p', label: t.name, color: T.navy }]);
        links = tops.map(x => ({ source: x[0], target: 'p', value: x[2] === 'us' ? x[1] * (1 - s) : x[1] }));
        const moved = tops.filter(x => x[2] === 'us').reduce((a, x) => a + x[1] * s, 0);
        if (moved > 0 && st.on.ally) { nodes.push({ id: 'alt', label: 'Allied second sources (what-if)', color: T.mark }); links.push({ source: 'alt', target: 'p', value: moved }); }
      }
      if (links.length) EV.flow(pf, { bare: true, nodes, links, fmt: cb, minW: 680, h: () => 420 }); else pf.innerHTML = '<p class="pd-empty">No flows with these filters.</p>';
      const pc = panel(main, { k: 'How concentrated', title: '', sub: 'Share of Canada imports by supplier bloc, products in the MLV bill. Click a bar to filter to that product.', src: SRC.trade, cls: 'wide' });
      const list = tr.filter(t => st.fuel || t.hs !== '271000').slice().sort((a, b) => share(b, 'us') - share(a, 'us'));
      share100(pc, list.map(t => ({ name: t.name, parts: adj(t), emph: st.p !== 'all' && t === rows[0], hs: t.hs })), BLOC.filter(b => st.on[b.k]), { tot: cb, onpick: row => { const i = tr.findIndex(t => t.hs === row.hs); st.p = st.p === String(i) ? 'all' : String(i); ss.querySelector('#ss-p').value = st.p; draw(); } });
      pc.parentNode.querySelector('h4').innerHTML = hl('[[' + list[0].name + ']] and [[' + list[1].name.toLowerCase() + ']] carry the highest US shares' + (st.shift ? ' even after moving ' + st.shift + '%' : ''));
    }
    ss.querySelector('#ss-p').onchange = e => { st.p = e.target.value; draw(); };
    ss.querySelector('#ss-fuel').onchange = e => { st.fuel = e.target.checked; draw(); };
    ss.querySelector('#ss-shift').oninput = e => { st.shift = +e.target.value; ss.querySelector('#ss-shift-o').textContent = st.shift + '%'; draw(); };
    ss.querySelector('#ss-reset').onclick = () => { st.p = 'all'; st.shift = 0; st.fuel = false; Object.keys(st.on).forEach(k => st.on[k] = 1); ss.querySelector('#ss-p').value = 'all'; ss.querySelector('#ss-shift').value = 0; ss.querySelector('#ss-shift-o').textContent = '0%'; ss.querySelector('#ss-fuel').checked = false; ss.querySelectorAll('.ssf-c input[data-k]').forEach(c => c.checked = true); draw(); };
    ss.querySelectorAll('.ssf-c input[data-k]').forEach(c => c.onchange = () => { st.on[c.dataset.k] = c.checked ? 1 : 0; if (!Object.values(st.on).some(Boolean)) { c.checked = true; st.on[c.dataset.k] = 1; } draw(); });
    draw();
  }

  /* =====================================================================================
     6. HUMAN CAPITAL AND IP · Lightdash-style metrics explorer
        Inputs: metric, dimension, share of hires trained with simulation. Outputs: gap, months, cost, generated SQL.
     ===================================================================================== */
  function fhc(host) {
    const d = D(), w = d.wf, fam = w.fam, st = { m: 'short', dim: 'year', u: 100 };
    const supply = u => w.usual.map((v, i) => v + (w.sim[i] - v) * u / 100), n35 = w.years.length - 1;
    const ansBox = h('div'); host.appendChild(ansBox);
    host.appendChild(ctlbar('Scenario', [slider('Hires trained with simulation', 0, 100, 10, st.u, v => v + '%', v => { st.u = v; draw(); })]));
    const ld = h('div', 'st-lightdash'); host.appendChild(ld);
    const M = [['short', 'Staff short'], ['months', 'Months to competence'], ['cost', 'Training cost, C$M']], DIM = [['year', 'Year'], ['family', 'Job family']];
    ld.innerHTML = '<aside class="ld-side"><div class="ld-t">Workforce model</div><div class="ld-g">Metrics</div>' + M.map(x => '<label class="ld-i m"><input type="radio" name="ld-m" value="' + x[0] + '"' + (x[0] === 'short' ? ' checked' : '') + '><span>#</span>' + esc(x[1]) + '</label>').join('') +
      '<div class="ld-g">Dimensions</div>' + DIM.map(x => '<label class="ld-i d"><input type="radio" name="ld-d" value="' + x[0] + '"' + (x[0] === 'year' ? ' checked' : '') + '><span>Aa</span>' + esc(x[1]) + '</label>').join('') +
      '<p class="ld-n">Metrics are defined once in the model; every seat that picks one gets the same number. The scenario slider changes all three.</p></aside><div class="ld-main"></div>';
    const main = ld.querySelector('.ld-main');
    const SQL = { 'short|year': 'SELECT year, need - (usual + {u} * (simulation - usual)) AS staff_short\nFROM workforce_2035\nORDER BY year', 'short|family': 'SELECT job_family, SUM(hiring_gap) AS staff_short\nFROM workforce_families\nGROUP BY 1 ORDER BY 2 DESC',
      'months|family': 'SELECT job_family, months_usual - {u} * (months_usual - months_simulation) AS months_to_competence\nFROM time_to_competence', 'cost|family': 'SELECT job_family, {u} * training_cost_cad_m AS training_cost_cad_m\nFROM workforce_families ORDER BY 2 DESC' };
    function draw() {
      const u = st.u, sup = supply(u), short35 = w.need[n35] - sup[n35], closed = sup[n35] - w.usual[n35], totGap = d3.sum(fam, f => f[1]), mait = fam[0], spend = d3.sum(fam, f => f[4]) * u / 100;
      ansBox.innerHTML = ''; answer(ansBox, 'With ' + u + '% of hires trained with simulation, Canada\'s space workforce is [[' + fmt.n(Math.round(short35 / 10) * 10) + ']] people short of 2035 need; training closes [[' + fmt.n(Math.round(closed / 10) * 10) + ']] of the gap for [[' + cb(spend) + ']], and manufacturing, assembly, integration and test is [[' + pct(mait[1] / totGap) + ']] of the hiring gap.',
        'Fund simulation-led training for MAIT and propulsion first: together ' + fmt.n(fam[0][1] + fam[1][1]) + ' of the ' + fmt.n(totGap) + ' hires, at ' + cb((fam[0][4] + fam[1][4]) * u / 100) + ' at this uptake.', ['How many', 'Which roles', 'How fast and at what cost']);
      const key = st.m + '|' + st.dim; main.innerHTML = '';
      const pillar = { short: st.dim === 'year' ? 'How many' : 'Which roles', months: 'How fast and at what cost', cost: 'How fast and at what cost' }[st.m];
      if (!SQL[key]) { main.appendChild(h('p', 'pd-empty', 'This metric has no year breakdown in the model. Pick Job family.')); return; }
      const cut = fam.map(f => +(f[2] - (f[2] - f[3]) * u / 100).toFixed(1));
      const titles = { 'short|year': 'The gap opens in 2027 and widens every year to [[' + fmt.n(Math.round(short35 / 10) * 10) + ' short]] in 2035', 'short|family': '[[MAIT]] is ' + pct(mait[1] / totGap) + ' of the hiring gap; propulsion and avionics follow',
        'months|family': u ? 'Simulation at ' + u + '% uptake cuts [[' + Math.round(d3.mean(fam, (f, i) => f[2] - cut[i])) + ' months]] on average from time to competence' : 'With no simulation, every family takes its usual route', 'cost|family': 'MAIT and propulsion take [[' + cb((fam[0][4] + fam[1][4]) * u / 100) + ']] of the ' + cb(spend) + ' training bill' };
      const subs = { 'short|year': 'Staff needed, usual pipeline, and the pipeline with ' + u + '% simulation-led training, worked back from 2035.', 'short|family': 'Cumulative hiring gap to 2035 by job family, people.', 'months|family': 'Months from hire to competent, usual route against simulation-led at ' + u + '% uptake.', 'cost|family': 'Training cost to close each family\'s gap at ' + u + '% uptake, C$ millions.' };
      const p = panel(main, { k: pillar, title: titles[key], sub: subs[key], src: SRC.wf, cls: 'wide' });
      if (key === 'short|year') EV.gap(p, { bare: true, years: w.years, need: { label: 'Staff needed', values: w.need }, supply: { label: 'Usual pipeline', values: w.usual }, alt: { label: 'With ' + u + '% simulation', values: sup }, gapLabel: v => fmt.n(Math.round(v / 10) * 10) + ' short in 2035' });
      if (key === 'short|family') hbars(p, fam.map((f, i) => ({ name: f[0], v: f[1], c: i ? T.blue : T.navy, emph: !i })), { fmt: v => fmt.n(v) + ' people', tick: v => fmt.n(v), lw: 300 });
      if (key === 'months|family') dumbbell(p, fam.map((f, i) => ({ name: f[0], a: f[2], b: cut[i] })), { a: 'Usual route', b: 'Simulation-led', u: 'months' });
      if (key === 'cost|family') hbars(p, fam.map((f, i) => ({ name: f[0], v: f[4] * u / 100, c: i < 2 ? T.navy : T.blue, note: fmt.n(f[1]) + ' people · C$' + (f[4] * 1000 / f[1]).toFixed(0) + 'k a person' })), { fmt: v => m1(v), lw: 300 });
      main.appendChild(h('details', 'ld-sql', '<summary>SQL generated from the metric definition</summary><pre>' + esc(SQL[key].replace('{u}', (u / 100).toFixed(1))) + '</pre>'));
    }
    ld.querySelectorAll('input[name=ld-m]').forEach(r => r.onchange = () => { st.m = r.value; draw(); });
    ld.querySelectorAll('input[name=ld-d]').forEach(r => r.onchange = () => { st.dim = r.value; draw(); });
    draw();
  }

  /* =====================================================================================
     7. CAPITAL AND COMMERCIAL · Redash-style queries over a live structure
        Inputs: Government of Canada share, anchor flights, anchor price, minimum probability, domain.
        Outputs: returns against the 15% hurdle, who pays what, the price that clears it.
     ===================================================================================== */
  function fcap(host) {
    const d = D(), F = d.fin, st = { g: '0.4', t: '8', p: '122', pmin: 0, dom: 'all' }, PR = [95, 110, 122, 135], TS = [0, 3, 6, 8], HURDLE = 0.15;
    const gr = (g, t, p) => F.grid[g + '|' + t + '|' + p];
    const p1 = v => v == null ? 'no return' : (v * 100).toFixed(1) + '%';
    const ansBox = h('div'); host.appendChild(ansBox);
    const bar = ctlbar('Structure', []);
    host.appendChild(bar);
    const rd = h('div', 'st-redash'); host.appendChild(rd);
    rd.innerHTML = '<div class="rd-tabs" role="tablist"></div><div class="rd-body"></div>';
    function mkBar() {
      bar.querySelectorAll('.pd-sl,.pd-btn').forEach(e => e.remove());
      bar.appendChild(pick('Government of Canada share', ['0.2', '0.3', '0.4', '0.5', '0.6'].map(g => [g, pct(+g)]), st.g, v => { st.g = v; update(); }));
      bar.appendChild(pick('Anchor flights a year', TS.map(t => [String(t), String(t)]), st.t, v => { st.t = v; update(); }));
      bar.appendChild(pick('Anchor price a flight', PR.map(p => [String(p), 'C$' + p + 'M']), st.p, v => { st.p = v; update(); }));
      [['Falcon 9 parity', '0.4', '6', '95'], ['Recommended toll', '0.4', '8', '122']].forEach(x => { const b = h('button', 'pd-btn sm', x[0]); b.type = 'button'; b.onclick = () => { st.g = x[1]; st.t = x[2]; st.p = x[3]; mkBar(); update(); }; bar.appendChild(b); });
    }
    const stack = () => F.stack[st.g], tot = () => d3.sum(stack()), pubAmt = () => stack()[0] + stack()[1];
    const pipe = () => d.forecasts.filter(f => f.p >= st.pmin / 100 && (st.dom === 'all' || f.dom === st.dom)).map(f => ({ name: f.t, v: Math.round(f.p * f.v), note: f.b + ' · ' + pct(f.p) + ' × ' + cb(f.v) + ' · ' + f.dom })).sort((a, b) => b.v - a.v);
    const Q = [
      { n: 'capital_sources', k: 'Sources', sql: () => "SELECT source, money, company, amount_cad_m\nFROM capital_stack\nWHERE scenario = 'base' AND goc_share = " + st.g + "\nORDER BY amount_cad_m DESC;", rows: () => d.sources.length,
        title: () => 'Public money carries [[' + cb2(pubAmt()) + ']] and private capital ' + cb2(tot() - pubAmt()) + ' at a ' + pct(+st.g) + ' public share; the launcher company needs the risk capital', sub: 'Sources of capital to the ground and launcher companies, C$ millions, at the chosen public share.', s: 'EV capital gap model, base case, public share as selected',
        draw: el => { const SHORT = ['GoC milestone grants', 'CIB junior debt', 'Infrastructure equity', 'Senior bank and EDC debt', 'Growth equity', 'Engine partner']; const S = stack();
          const nodes = d.sources.map((s, i) => ({ id: 's' + i, label: SHORT[i], color: s[1] === 'public' ? T.blue : T.navy })).concat([{ id: 'Ground company', label: 'Ground company', color: T.mark }, { id: 'Launcher company', label: 'Launcher company', color: T.mark }]);
          EV.flow(el, { bare: true, nodes, links: d.sources.map((s, i) => ({ source: 's' + i, target: s[3], value: S[i] })), fmt: cb, minW: 640, h: () => 380 }); } },
      { n: 'launcher_cash', k: 'Cash and returns', sql: () => "SELECT year, flights, equity_cash_flow_cad_m\nFROM launcher_company_plan\nWHERE scenario = 'base'\nORDER BY year;", rows: () => d.veh.years.length,
        title: () => 'The launcher company burns [[C$2.0B]] before cash turns positive at 6 flights a year, in 2033', sub: 'Equity cash flow, C$ millions a year (bars, left axis) and flights a year (line, right axis). Base case; it does not move with the structure above.', s: SRC.cap,
        draw: el => EV.combo(el, { bare: true, cats: d.veh.years.map(String), bars: { label: 'Equity cash flow, C$M', values: d.veh.equity, fmt: v => (v < 0 ? '−' : '') + 'C$' + Math.abs(v) + 'M' }, line: { label: 'Flights a year', values: d.veh.flights, color: T.navy, zero: true }, flag: { cat: '2033', label: 'Cash positive' } }) },
      { n: 'returns_by_price', k: 'Cash and returns', sql: () => "SELECT anchor_price_cad_m, anchor_flights_per_year, private_equity_irr\nFROM returns_grid\nWHERE goc_share = " + st.g + "\nORDER BY 1, 2;", rows: () => PR.length * TS.length,
        title: () => { const r = gr(st.g, st.t, st.p), ok = r.eq != null && r.eq >= HURDLE; return 'At ' + pct(+st.g) + ' public share and ' + st.t + ' anchor flights, private equity earns [[' + p1(r.eq) + ']] at C$' + st.p + 'M: ' + (ok ? 'above' : 'below') + ' the 15% hurdle'; },
        sub: 'Private equity IRR after the public share of upside, by anchor price (x) and anchor flights a year (one line each). Your choice is the dot.', s: 'EV capital gap model and finance grid, public share as selected',
        draw: el => { const cols = { 0: T.grey, 3: T.mark, 6: T.blue, 8: T.navy }, all = [];
          const series = TS.map(t => ({ name: t + ' anchor flights', pts: PR.map(p => { const v = gr(st.g, t, p).eq; if (v != null) all.push(v); return v == null ? null : [p, v]; }).filter(Boolean), color: cols[t], w: String(t) === st.t ? 3.2 : 1.8 })).filter(s => s.pts.length > 1);
          const r = gr(st.g, st.t, st.p), lo = Math.min(-0.05, d3.min(all) - 0.02), hi = Math.max(0.2, d3.max(all) + 0.02);
          EV.curve(el, { bare: true, minW: 480, x: { label: 'Anchor price a flight, C$M', domain: [95, 135], ticks: PR, unit: 'C$M a flight' }, y: { label: 'Private equity IRR', domain: [Math.max(lo, -0.3), hi], fmt: v => Math.round(v * 100) + '%' },
            refs: [{ y: HURDLE, label: '15% hurdle', color: T.neck }], series, marks: r.eq == null ? [] : [{ x: +st.p, y: r.eq, label: p1(r.eq), anchor: 'end' }] }); } },
      { n: 'dnd_pipeline', k: 'Demand', sql: () => "SELECT opportunity, buyer, probability * value_cad_m AS weighted\nFROM demand_radar_2027_2030\nWHERE probability >= " + (st.pmin / 100).toFixed(2) + (st.dom === 'all' ? '' : "\n  AND domain = '" + st.dom + "'") + "\nORDER BY weighted DESC;", rows: () => pipe().length,
        title: () => { const p = pipe(); return p.length ? 'The defence pipeline is worth [[' + cb(d3.sum(p, x => x.v)) + ']] weighted by probability across ' + p.length + ' opportunities; the top three are ' + pct(d3.sum(p.slice(0, 3), x => x.v) / d3.sum(p, x => x.v)) + ' of it' : 'No opportunities at these settings'; },
        sub: 'Expected value of each 2027-2030 opportunity (probability × value), C$ millions.', s: SRC.radar,
        ctl: () => [slider('Only opportunities with probability at least', 0, 90, 5, st.pmin, v => v + '%', v => { st.pmin = v; drawViz(); }), pick('Domain', [['all', 'All domains']].concat([...new Set(d.forecasts.map(f => f.dom))].map(x => [x, x])), st.dom, v => { st.dom = v; drawViz(); })],
        draw: el => { const p = pipe(); if (!p.length) { el.innerHTML = '<p class="pd-empty">Nothing at this probability.</p>'; return; } hbars(el, p.slice(0, 10).map((x, i) => Object.assign({ c: i < 3 ? T.navy : T.blue }, x)), { fmt: cb, lw: 290 }); } }
    ];
    let cur = 0;
    const tabs = rd.querySelector('.rd-tabs'), body = rd.querySelector('.rd-body');
    tabs.innerHTML = Q.map((q, i) => '<button type="button" role="tab" data-i="' + i + '" aria-selected="' + (i ? 'false' : 'true') + '"' + (i ? '' : ' class="on"') + '>' + esc(q.n) + '</button>').join('');
    function answerBox() {
      const r = gr(st.g, st.t, st.p), ok = r.eq != null && r.eq >= HURDLE, need = PR.find(p => { const v = gr(st.g, st.t, p).eq; return v != null && v >= HURDLE; });
      ansBox.innerHTML = ''; answer(ansBox, 'At a ' + pct(+st.g) + ' public share and ' + st.t + ' anchor flights a year at C$' + st.p + 'M, a 2030 launch needs [[' + cb(tot()) + ']]: public [[' + cb2(pubAmt()) + ']], private ' + cb2(tot() - pubAmt()) + '. Private equity earns [[' + p1(r.eq) + ']], ' + (ok ? 'above' : 'below') + ' the 15% hurdle; the project earns ' + p1(r.pirr) + '.',
        ok ? 'This structure clears the hurdle: payback in ' + r.pay + ', return on invested capital ' + p1(r.roic) + ', debt cover ' + r.dscr + '×. Take it to the Government of Canada before FID 1.' : (need ? 'Raise the anchor price to C$' + need + 'M a flight at ' + st.t + ' anchor flights to clear 15%.' : 'No tested price clears 15% with ' + st.t + ' anchor flights at this share; buy more anchor flights (8 is the most tested) or raise the public share.'), ['Sources', 'Cash and returns', 'Demand']);
    }
    let drawViz = () => {};
    function show() {
      const q = Q[cur];
      body.innerHTML = '<div class="rd-ed"><pre></pre><div class="rd-run"><span class="rd-st"></span><button type="button" class="pd-btn pri sm">Execute</button></div></div><div class="rd-viz"></div>';
      const viz = body.querySelector('.rd-viz');
      body.querySelector('.rd-run button').onclick = () => { emit('query-run', { seat: 'fcap', query: q.n, params: Object.assign({}, st) }); show(); };
      if (q.ctl) viz.appendChild(ctlbar('Query parameters', q.ctl()));
      const slot = h('div'); viz.appendChild(slot);
      drawViz = () => { body.querySelector('pre').textContent = q.sql(); body.querySelector('.rd-st').textContent = 'Evaluated in your browser from the model snapshot · ' + q.rows() + ' rows'; slot.innerHTML = ''; q.draw(panel(slot, { k: q.k, title: q.title(), sub: q.sub, src: q.s, cls: 'wide' })); };
      drawViz();
    }
    function update() { answerBox(); show(); }
    tabs.querySelectorAll('button').forEach(b => b.onclick = () => { cur = +b.dataset.i; tabs.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); show(); });
    mkBar(); update();
  }

  /* =====================================================================================
     The recommendation: which tool, where (answer first, three MECE parts, one exhibit)
     ===================================================================================== */
  const TOOLS = [
    { n: 'PHAROS native', lic: 'ours', x: 0.92, free: 1, v: 'Build', c: T.blue, why: 'All seven seats: permissions, two-seat approval, the ledger and actions that write back' },
    { n: 'Evidence', lic: 'MIT', x: 0.78, free: 1, v: 'Adopt', c: T.blue, why: 'Board packs and printed reports from the same queries' },
    { n: 'Vizro', lic: 'Apache-2.0', x: 0.4, free: 1, v: 'Adopt', c: T.blue, why: 'Model explorers for analysts (capital gap, bill of materials)' },
    { n: 'Superset', lic: 'Apache-2.0', x: 0.18, free: 1, v: 'Adopt', c: T.blue, why: 'Analyst self-serve, embedded with guest tokens and row-level security per seat' },
    { n: 'Lightdash', lic: 'MIT', x: 0.3, free: 1, v: 'Later', c: T.mark, why: 'Only once a dbt metrics layer exists' },
    { n: 'Redash', lic: 'BSD-2', x: 0.08, free: 1, v: 'Skip', c: T.grey, why: 'Licence is fine; the project is small and community-run, and Superset covers it' },
    { n: 'Grafana', lic: 'AGPL-3.0', x: 0.5, free: 0, v: 'Internal only', c: T.mark, why: 'Feed and registry health for our own operations; never inside the sold product' },
    { n: 'Metabase', lic: 'AGPL-3.0', x: 0.62, free: 0, v: 'Skip', c: T.grey, why: 'Interactive embedding needs a paid licence; native PHAROS does the same job' }
  ];
  function recommend(host) {
    host.innerHTML = '';
    answer(host, 'Build every seat\'s dashboard [[natively in PHAROS]], each in the idiom that seat already knows, and embed only [[two open tools]]: Superset for analysts who explore, Vizro for model explorers. Everything else stays out of the product.',
      'Fold the seven seat dashboards into Beta as a Dashboard view on each function seat; stand up Superset behind seat sign-in once hosted Protected B is live.', ['Seats that decide', 'Analysts who explore', 'What stays out']);
    const cols = h('div', 'pd-three'); host.appendChild(cols);
    [['Seats that decide', 'Native PHAROS, in seven idioms', 'Governance reads a board pack, engineering turns model dials, operations watches a state timeline, legal asks saved questions, trade filters flows, people pick metrics, capital runs queries. Same data, same ledger. No embedded tool gives seat permissions, two-seat approval or actions that write back.'],
      ['Analysts who explore', 'Superset and Vizro, both Apache-2.0', 'Superset embeds with guest tokens and row-level security, so an analyst in any seat sees only that seat\'s rows. Vizro (McKinsey QuantumBlack) turns our Python models into explorers. Evidence (MIT) prints the board pack from the same queries.'],
      ['What stays out', 'Grafana inside only; Metabase and Redash skipped', 'Grafana and Metabase are AGPL. Grafana watches our own feeds and registry. Metabase interactive embedding needs a paid licence. Redash is small and community-run. Lightdash waits for a dbt metrics layer.']]
      .forEach(c => cols.appendChild(h('div', 'pd-col', '<div class="pd-k">' + esc(c[0]) + '</div><h4>' + esc(c[1]) + '</h4><p>' + esc(c[2]) + '</p>')));
    const ex = h('div', 'pd-fit'); host.appendChild(ex);
    EV.exhibit(ex, { title: 'Three open tools earn a place beside native PHAROS; the AGPL tools stay out of what we sell', sub: 'Each dashboard tool by who reads it (analyst exploring to decision-maker reading) and whether its licence lets us embed it in a sold product.',
      source: 'Licences as published on each project\'s repository, December 2026; EV analysis, 20 Dec 2026', minW: 640, h: W => Math.max(330, Math.min(380, W * 0.36)),
      draw(svg, W, H) {
        const m = { t: 30, r: 30, b: 44, l: 160 }, iw = W - m.l - m.r, ih = H - m.t - m.b, g = svg.append('g').attr('transform', `translate(${m.l},${m.t})`);
        const x = d3.scaleLinear().domain([0, 1]).range([0, iw]), y = d3.scaleBand().domain([1, 0]).range([0, ih]).padding(0.12);
        [[1, 'Free to embed', 'Apache-2.0, MIT, BSD'], [0, 'Restricted', 'AGPL or paid embedding']].forEach(([k, a, b]) => {
          g.append('rect').attr('x', 0).attr('y', y(k)).attr('width', iw).attr('height', y.bandwidth()).attr('fill', k ? T.pale : T.surface).attr('rx', 4);
          EV.text(g, -12, y(k) + y.bandwidth() / 2 - 6, a, { anchor: 'end', size: 13.5, weight: 700, fill: T.navy });
          EV.text(g, -12, y(k) + y.bandwidth() / 2 + 12, b, { anchor: 'end', size: 11.5, fill: T.slate }); });
        EV.text(g, 0, ih + 24, '← Analyst exploring', { size: 12, fill: T.slate }); EV.text(g, iw, ih + 24, 'Decision-maker reading →', { size: 12, fill: T.slate, anchor: 'end' });
        const lanes = { 1: [], 0: [] }; TOOLS.forEach(t => lanes[t.free].push(t));
        [1, 0].forEach(k => lanes[k].sort((a, b) => a.x - b.x).forEach((t, i) => {
          const cx = x(t.x), cy = y(k) + y.bandwidth() * (i % 2 ? 0.66 : 0.34), r = t.n === 'PHAROS native' ? 11 : 8;
          g.append('circle').attr('cx', cx).attr('cy', cy).attr('r', r).attr('fill', t.c).attr('stroke', '#fff').attr('stroke-width', 2)
            .on('mousemove', ev => EV.tip('<b>' + esc(t.n) + ' · ' + esc(t.v) + '</b><div>' + esc(t.lic) + '</div><div class="ev-tip-n">' + esc(t.why) + '</div>', ev)).on('mouseleave', () => EV.tip(null));
          const right = t.x < 0.8;
          EV.haloText(g, cx + (right ? r + 6 : -r - 6), cy - 2, t.n, { anchor: right ? 'start' : 'end', size: 13, weight: 700, fill: T.navy });
          EV.haloText(g, cx + (right ? r + 6 : -r - 6), cy + 13, t.v + ' · ' + t.lic, { anchor: right ? 'start' : 'end', size: 11.5, font: FONT.mono, fill: t.v === 'Skip' ? T.slate : T.navy }); }));
      } });
  }

  const SEATS = [
    { id: 'fgov', ab: 'GP', role: 'Governance and project management', tool: 'Evidence', idiom: 'Board pack: a written page with live numbers and inline charts, printable' },
    { id: 'fse', ab: 'SE', role: 'Science and engineering', tool: 'Vizro', idiom: 'Model explorer: parameters on the left drive linked charts' },
    { id: 'fops', ab: 'OS', role: 'Operations and supply chain', tool: 'Grafana', idiom: 'Operations view: time range, state timeline, alert rules, feed health' },
    { id: 'flr', ab: 'LR', role: 'Legal and regulatory', tool: 'Metabase', idiom: 'Saved questions: ask in plain words, see the answer as a chart or rows, subscribe' },
    { id: 'ftc', ab: 'TC', role: 'Trade and cooperation', tool: 'Superset', idiom: 'Filter bar on the left, every chart cross-filtered' },
    { id: 'fhc', ab: 'HI', role: 'Human capital and IP', tool: 'Lightdash', idiom: 'Metrics explorer: pick a defined metric and a dimension' },
    { id: 'fcap', ab: 'CC', role: 'Capital and commercial', tool: 'Redash', idiom: 'Queries: the SQL in view, run it, the visual below' }
  ];
  const FN = { fgov, fse, fops, flr, ftc, fhc, fcap };
  function mount(el, id) {
    el = typeof el === 'string' ? document.querySelector(el) : el; EV.tip(null);
    const s = SEATS.find(x => x.id === id) || SEATS[0];
    el.innerHTML = ''; el.classList.add('pd');
    const obj = root.P && root.P.SEATS && root.P.SEATS[s.id] ? root.P.SEATS[s.id].objective : '';
    el.appendChild(h('div', 'pd-seat', '<span class="pd-av">' + esc(s.ab) + '</span><div><b>' + esc(s.role) + '</b>' + (obj ? '<small>' + esc(obj) + '</small>' : '') + '</div><span class="pd-idiom" title="' + esc(s.idiom) + '">In the style of ' + esc(s.tool) + '<small>' + esc(s.idiom) + '</small></span>'));
    FN[s.id](el);
    el.appendChild(h('p', 'pd-foot', 'As at ' + esc(D().asof) + '. Figures are EV analysis, not a determination. Every number opens the same object in PHAROS.'));
  }
  root.PHAROS_DASH = { mount, recommend, SEATS, version: '1.1 (20 Dec 2026)' };
})(window);
