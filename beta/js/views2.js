/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 views, part 2: bill and cost-down, Sense inbox, Decide, people, ledger, Learn replay, RFI, readiness. */
(function () {
  'use strict';
  var P = window.P, V = P.VIEWS, head = P.head;
  var mid = function (e) { return (e[0] + e[1]) / 2; };
  function wrapTools(x) { return '<div class="tools" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + x + '</div>'; }

  /* ================= bill and cost-down ================= */
  P.perFlight = function (k) { return k !== 'escpp'; };
  P.plan = function (k) {
    var b = P.D.bills[k], lev = P.S.lev[k] || {}, r = P.rate(k), r0 = b.default_rate || 1, pf = P.perFlight(k);
    var byLev = {}, rateSave = 0, tot = 0, base = 0, line = {};
    b.leaves.forEach(function (l) {
      var c = l.mid;
      (lev[l.id] || []).forEach(function (v) { var L = P.LEVER[v]; if (!L) return; var d = c * mid(L.effect); byLev[v] = (byLev[v] || 0) + d; c -= d; });
      if (pf && r !== r0 && l.build) { var fx = (l.build.test_qa || 0) + (l.build.overhead_margin || 0); var c2 = c * (1 - fx + fx * r0 / r); rateSave += c - c2; c = c2; }
      line[l.id] = c; tot += c; base += l.mid;
    });
    return { base: base, tot: tot, byLev: byLev, rateSave: rateSave, line: line };
  };
  P.target = function (k) { return P.S.target[k] != null ? P.S.target[k] : P.D.bills[k].default_target; };
  function sub(b, id) { var out = []; (b.kids[id] || []).forEach(function (c) { if (c.leaf) out.push(c); else out = out.concat(sub(b, c.id)); }); return out; }
  function applyRec(k) {
    var b = P.D.bills[k], rec = b.recommendation; if (!rec) return;
    var lev = P.S.lev[k] = P.S.lev[k] || {};
    Object.keys(rec.levers || {}).forEach(function (gid) {
      var ls = b.byId[gid] ? (b.byId[gid].leaf ? [b.byId[gid]] : sub(b, gid)) : [];
      ls.forEach(function (l) { lev[l.id] = lev[l.id] || []; rec.levers[gid].forEach(function (v) { if (lev[l.id].indexOf(v) < 0) lev[l.id].push(v); }); });
    });
    if (rec.rate) P.S.rate[k] = rec.rate;
    if (rec.target) P.S.target[k] = rec.target;
    P.save();
    var p = P.plan(k);
    P.write('plan', b.obj, 'Applied the EV recommendation to the ' + P.BILLNAME[k] + ' bill: "' + rec.title + '". Plan ' + P.m(p.tot) + ' against target ' + P.m(P.target(k)) + '.');
  }
  function autoDown(k) {
    var b = P.D.bills[k], t = P.target(k), lev = P.S.lev[k] = P.S.lev[k] || {}, n = 0, p = P.plan(k);
    var guard = 0;
    while (p.tot > t && guard++ < 400) {
      var best = null;
      b.leaves.forEach(function (l) { (l.levers || []).forEach(function (v) { if (v === 'eliminate' || (lev[l.id] || []).indexOf(v) >= 0 || !P.LEVER[v]) return; var g = p.line[l.id] * mid(P.LEVER[v].effect); if (!best || g > best.g) best = { l: l, v: v, g: g }; }); });
      if (!best) break;
      lev[best.l.id] = (lev[best.l.id] || []).concat([best.v]); n++; p = P.plan(k);
    }
    P.save();
    P.write('plan', b.obj, 'Cost it down to target on the ' + P.BILLNAME[k] + ' bill: ' + n + ' lever' + (n === 1 ? '' : 's') + ' applied, biggest saving first. Plan about ' + P.m(Math.round(p.tot * 10) / 10) + (p.tot > t + 0.5 ? ': the levers on file stop about ' + P.m(Math.round(p.tot - t)) + ' short of the ' + P.m(t) + ' target; the rest needs a new lever or more flights a year.' : ', at or under the ' + P.m(t) + ' target.'));
    return p;
  }

  function icicle(host, k, p) {
    var b = P.D.bills[k], rootId = (P.S.billRoot || {})[k] || b.root.id, root = b.byId[rootId] || b.root;
    var W = Math.max(host.clientWidth || 860, 320), narrow = W < 620, H = narrow ? 420 : 480;
    var depthCols = narrow ? 2 : 3, cw = (W - 4) / depthCols;
    var planOf = function (l) { return l.leaf ? p.line[l.id] : sub(b, l.id).reduce(function (a, x) { return a + p.line[x.id]; }, 0); };
    var fills = { canada: '#2251FF', middle_power: '#C9D6FF', us: '#8C1D2C', other_foreign: '#5E1522', unknown: '#fff' };
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Money flow through the bill">';
    function mix(l) { var by = {}; (l.leaf ? [l] : sub(b, l.id)).forEach(function (x) { var c = x.cls || 'unknown'; by[c] = (by[c] || 0) + x.mid; }); return by; }
    function drawNode(l, x, y, w, h, depth) {
      if (h < 1.2) return;
      var lab = h > 26 && w > 60, by = mix(l), tot = l.mid || 1, yy = y;
      var on = P.S.sel === l.obj;
      s += '<g class="nd" tabindex="0" role="button" data-line="' + P.esc(l.id) + '" aria-label="' + P.esc(l.name + ', ' + P.m(l.mid)) + '"><title>' + P.esc(l.name + ': ' + P.m(l.mid) + ' today, ' + P.m(planOf(l)) + ' in plan') + '</title>';
      var tints = { canada: '#DCE5FF', middle_power: '#EEF2FF', us: '#F4DDE1', other_foreign: '#EBD3D7', unknown: '#FFFFFF' };
      ['canada', 'middle_power', 'us', 'other_foreign', 'unknown'].forEach(function (c) { var v = by[c] || 0; if (!v) return; var hh = v / tot * (h - 1); s += '<rect x="' + (x + 1) + '" y="' + yy.toFixed(1) + '" width="' + (w - 2) + '" height="' + Math.max(hh, 0.5).toFixed(1) + '" fill="' + tints[c] + '"/><rect x="' + (x + 1) + '" y="' + yy.toFixed(1) + '" width="5" height="' + Math.max(hh, 0.5).toFixed(1) + '" fill="' + fills[c] + '"' + (c === 'unknown' ? ' stroke="#B3B3B3" stroke-width=".6"' : '') + '/>'; yy += hh; });
      s += '<rect x="' + (x + 1) + '" y="' + (y + 0.5) + '" width="' + (w - 2) + '" height="' + Math.max(h - 1, 0.6) + '" fill="none" stroke="' + (on ? '#2251FF' : '#FFFFFF') + '" stroke-width="' + (on ? 2 : 1.5) + '"/>';
      var save = l.mid - planOf(l); if (save < l.mid * 0.002) save = 0;
      if (save > 0 && w > 20) { var sw = Math.min((w - 10) * save / l.mid, w - 10); s += '<rect x="' + (x + w - 1 - sw).toFixed(1) + '" y="' + (y + 0.5) + '" width="' + sw.toFixed(1) + '" height="' + Math.max(h - 1, 0.6) + '" fill="url(#saveH)" opacity=".9"/>'; }
      if (lab) s += '<text x="' + (x + 12) + '" y="' + (y + 15) + '" class="nm halo">' + P.esc(l.name.length > w / 6.6 ? l.name.slice(0, Math.floor(w / 6.6) - 1) + '\u2026' : l.name) + '</text>' + (h > 36 ? '<text x="' + (x + 12) + '" y="' + (y + 29) + '" class="fg halo">' + P.m(l.mid) + (save > 0 ? ' \u2192 ' + P.m(planOf(l)) : '') + '</text>' : '');
      if (!l.leaf && depth === 0) s += '';
      s += '</g>';
      if (depth + 1 < depthCols && !l.leaf) {
        var kids = (b.kids[l.id] || []).slice().sort(function (a, c) { return c.mid - a.mid; }), sum = kids.reduce(function (a, c) { return a + c.mid; }, 0) || 1, cy = y;
        kids.forEach(function (c) { var ch = c.mid / sum * h; drawNode(c, x + w, cy, w, ch, depth + 1); cy += ch; });
      }
    }
    s += '<defs><pattern id="saveH" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#E8F1FD"/><line x1="0" y1="0" x2="0" y2="5" stroke="#2251FF" stroke-width="1.2"/></pattern></defs>';
    drawNode(root, 0, 0, cw, H, 0);
    s += '</svg>';
    host.innerHTML = s;
    P.$$('[data-line]', host).forEach(function (g) {
      function a() {
        var l = b.byId[g.getAttribute('data-line')];
        if (!l.leaf && P.S.sel === l.obj && l.id !== root.id) { P.S.billRoot = P.S.billRoot || {}; P.S.billRoot[k] = l.id; P.save(); P.render(); return; }
        P.S.sel = l.obj; P.save(); P.render();
      }
      g.addEventListener('click', a); g.addEventListener('keydown', function (e) { if (e.key === 'Enter') a(); });
    });
  }

  function waterfall(host, k, p) {
    var t = P.target(k), steps = [['Today', p.base, 'base']];
    Object.keys(p.byLev).sort(function (a, b) { return p.byLev[b] - p.byLev[a]; }).forEach(function (v) { steps.push([P.LEVER[v].name, -p.byLev[v], 'lev']); });
    if (Math.abs(p.rateSave) > 0.001) steps.push([P.rate(k) + ' a year', -p.rateSave, 'lev']);
    steps.push(['Plan', p.tot, 'tot']);
    var W = Math.max(host.clientWidth || 700, 320), H = 230, padL = 52, n = steps.length, bw = (W - padL - 10) / n, max = Math.max(p.base, t) * 1.08;
    var y = function (v) { return H - 40 - v / max * (H - 64); };
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Cost-down from today to the plan">';
    [0, max / 2, max / 1.08].forEach(function (v) { s += '<line x1="' + padL + '" y1="' + y(v) + '" x2="' + (W - 10) + '" y2="' + y(v) + '" stroke="#EBEBEB"/><text x="' + (padL - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="fg">' + P.m(v) + '</text>'; });
    var run = 0;
    steps.forEach(function (st, i) {
      var x = padL + i * bw + 6, w = bw - 12, y0, y1, fill;
      if (st[2] === 'base' || st[2] === 'tot') { y0 = y(0); y1 = y(st[1]); run = st[1]; fill = st[2] === 'base' ? '#051C2C' : (p.tot <= t ? '#2251FF' : '#8A8F95'); }
      else { y0 = y(run); run += st[1]; y1 = y(run); fill = 'url(#saveH2)'; }
      s += '<rect x="' + x.toFixed(1) + '" y="' + Math.min(y0, y1).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(1, Math.abs(y1 - y0)).toFixed(1) + '" fill="' + fill + '" stroke="' + (st[2] === 'lev' ? '#2251FF' : 'none') + '"/>';
      s += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (Math.min(y0, y1) - 5).toFixed(1) + '" text-anchor="middle" class="fg' + (st[2] === 'lev' ? ' blue' : '') + '">' + (st[2] === 'lev' ? '\u2212' + P.m(-st[1]) : P.m(st[1])) + '</text>';
      var lab = st[0].length > bw / 6.2 ? st[0].slice(0, Math.max(4, Math.floor(bw / 6.2) - 1)) + '\u2026' : st[0];
      s += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 24) + '" text-anchor="middle" class="nm" style="font-size:11px"><title>' + P.esc(st[0]) + '</title>' + P.esc(lab) + '</text>';
    });
    s += '<line x1="' + padL + '" y1="' + y(t) + '" x2="' + (W - 10) + '" y2="' + y(t) + '" stroke="#C8102E" stroke-width="1.4" stroke-dasharray="4 3"/><text x="' + (W - 12) + '" y="' + (y(t) - 5) + '" text-anchor="end" class="wl red">target ' + P.m(t) + '</text>';
    s += '<defs><pattern id="saveH2" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#E8F1FD"/><line x1="0" y1="0" x2="0" y2="5" stroke="#2251FF" stroke-width="1.2"/></pattern></defs></svg>';
    host.innerHTML = s;
  }

  function peopleStrip(host, k) {
    var b = P.D.bills[k], pl = (b.people_lines || []).slice().sort(function (a, c) { return c.short_2035_alloc - a.short_2035_alloc || c.labour_cad_flight_m - a.labour_cad_flight_m; });
    if (!pl.length) { host.innerHTML = '<p class="note">People lines are mapped for the MLV bill only so far. ' + P.esc(P.BILLNAME[k]) + '\u2019s labour sits inside each line\u2019s build split.</p>'; return; }
    var max = Math.max.apply(null, pl.map(function (p) { return p.short_2035_alloc; }));
    host.innerHTML = '<div class="plist">' + pl.map(function (p) {
      var w = P.wfOf ? P.wfOf(p.occupation) : null, emp = P.wfEmployers ? P.wfEmployers(p.occupation) : [], crit = p.criticality === 'CRITICAL';
      var rules = w ? (w.none ? w.none : w.rules.slice(0, 2).map(function (x) { return x.n.split(' (')[0]; }).join('; ')) : '';
      return '<div class="pl"><div class="pln"><button type="button" class="lnk" data-occ="' + P.esc(p.occupation) + '">' + P.esc(p.name) + '</button>' + (crit ? '<span class="crit">critical</span>' : '') + '<span class="tp">' + (w && w.noc ? 'NOC ' + w.noc : 'no NOC') + '</span></div>' +
        '<div class="plb"><svg width="120" height="22" aria-hidden="true"><rect x="0" y="5" width="' + Math.max(2, p.short_2035_alloc / max * 118).toFixed(1) + '" height="9" fill="url(#hatchP2)" stroke="' + (crit ? '#C8102E' : '#051C2C') + '" stroke-width=".8"/></svg><span>' + Math.round(p.fte_at_default_rate) + ' on the MLV at 4 flights a year · <b class="red">' + P.n(p.short_2035_alloc) + ' short nationally</b> by 2035 (this role\u2019s share)</span></div>' +
        '<div class="plr"><span class="tk">Rules</span>' + P.esc(rules || 'not yet researched') + '</div>' +
        '<div class="plp">' + '<span class="tk">Provinces (Job Bank)</span>' + (w && w.noc && P.provText ? P.provText(w.noc) : '<span class="note">no provincial code</span>') + '</div>' +
        '<div class="plc"><span class="tk">Hiring</span>' + (emp.length ? emp.map(function (e) { return '<button type="button" class="lnk" data-occ="' + P.esc(e.co.id) + '">' + P.esc(e.co.name.split(' (')[0]) + '</button> (' + e.roles.length + ')'; }).join(', ') : '<span class="note">no posting found</span>') + '</div></div>';
    }).join('') + '</div><svg width="0" height="0" style="position:absolute"><defs><pattern id="hatchP2" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><line x1="0" y1="0" x2="0" y2="5" stroke="#051C2C" stroke-width="1.3"/></pattern></defs></svg>';
    P.$$('[data-occ]', host).forEach(function (g) { g.addEventListener('click', function () { var id = g.getAttribute('data-occ'); if (P.O[id]) P.select(id); }); });
  }

  V.bill = function (main, r) {
    var k = r.id, b = P.D.bills[k], p = P.plan(k), t = P.target(k), pf = P.perFlight(k), unit = k === 'escpp' ? 'for the programme' : (k === 'wayfinder' ? 'a satellite' : 'a flight');
    var ps = b.people_summary || {};
    var gap = p.tot - t;
    var rootId = (P.S.billRoot || {})[k];
    var dek = 'Today\u2019s should-cost is <b>' + P.m(b.top_mid) + '</b> ' + unit + ' (' + P.m(b.top_line[0]) + ' to ' + P.m(b.top_line[1]) + '), ' + b.leaves.length + ' costed lines. The plan stands at <b>' + P.m(p.tot) + '</b>' + (pf ? ' at ' + P.rate(k) + ' a year' : '') + ', <b style="color:' + (gap > 0 ? '#C8102E' : '#2251FF') + '">' + (Math.abs(gap) < 1 ? 'within C$1M of' : (gap > 0 ? 'about ' + P.m(Math.round(gap)) + ' above' : 'about ' + P.m(Math.round(-gap)) + ' under')) + '</b> the ' + P.m(t) + ' target.' + (ps.labour_cad_flight_m_all_leaves ? ' Labour across all lines is ' + P.m(ps.labour_cad_flight_m_all_leaves) + ' of today\u2019s should-cost' + (ps.labour_cad_flight_m_mapped ? ', ' + P.m(ps.labour_cad_flight_m_mapped) + ' of it in twenty mapped occupations' : '') + '.' : '');
    var tools = '<div class="edit" role="group" aria-label="Target and rate"><label>Target <input type="range" id="tgt" min="' + Math.round(b.top_mid * 0.2) + '" max="' + Math.round(b.top_mid * 1.1) + '" step="' + (b.top_mid > 500 ? 10 : 0.5) + '" value="' + t + '"><output id="tgtO">' + P.m(t) + '</output></label>' +
      (pf ? '<label>Flights a year <input type="range" id="rate" min="1" max="16" step="1" value="' + P.rate(k) + '"><output id="rateO">' + P.rate(k) + '</output></label>' : '') +
      (b.recommendation ? '<button type="button" class="btn sm" id="rec">' + P.ico('agent', '#051C2C', 13) + 'Apply the EV recommendation</button>' : '') +
      '<button type="button" class="btn sm pri" id="auto">' + P.ico('money', '#fff', 13) + 'Cost it down to target</button><button type="button" class="btn sm ghost" id="reset">Reset</button></div>';
    main.innerHTML = head(P.crumb('Work backwards', 'Bill') + ' <span class="sep">/</span> ' + P.esc(P.BILLNAME[k]), P.esc(b.name.replace(', one flight', '')) + ': from ' + P.m(b.top_mid) + ' to ' + P.m(t) + ' ' + unit, dek, tools) +
      '<div class="cbody"><div class="lab" style="margin-top:8px;color:#051C2C">' + P.ico('money', '#051C2C', 14) + ' Where the money goes' + (rootId && rootId !== b.root.id ? ' · <button type="button" class="lnk" id="up">' + P.ico('up', '#2251FF', 12) + ' back to the whole bill</button>' : '') + '</div>' +
      '<p class="note" style="margin:4px 0 8px">Height is cost. The bar at each block\u2019s left edge splits it by who controls today\u2019s source; the hatched blue at the right is what the plan saves. Click a block to read it and set its levers; click it again to open it up.</p><div id="ice"></div>' +
      '<div class="lab" style="margin-top:22px;color:#051C2C">' + P.ico('crew', '#051C2C', 14) + ' People in the bill</div><p class="note" style="margin:4px 0 8px">' + (ps.labour_cad_flight_m_mapped ? 'Twenty occupations carry ' + P.m(ps.labour_cad_flight_m_mapped) + ' ' + unit + ' of mapped labour, about ' + Math.round(ps.fte_at_default_rate_mapped) + ' people at ' + (ps.assumptions || {}).flights_a_year + ' flights a year. Red outline: critical, short in 2035.' : '') + '</p><div id="ppl"></div>' +
      '<div class="lab" style="margin-top:22px;color:#051C2C">' + P.ico('learn', '#051C2C', 14) + ' Cost-down, step by step</div><div id="wf"></div>' +
      (b.recommendation ? '<div class="figline"><b>' + P.esc(b.recommendation.title) + '.</b> ' + P.esc(((b.recommendation.why || b.recommendation.notes || []).join ? (b.recommendation.why || b.recommendation.notes || []).join(' ') : '').replace(/ ?That undercuts Ariane[^.]*\./, '')) + '</div>' : '') +
      '<p class="foot">Should-cost: bom_systems.yaml (19 Dec 2026), EV analysis, tier S. Rate effect: each line\u2019s test and overhead share is spread over flights (EV model). Benchmarks: ' + (b.benchmarks || []).map(function (x) { return P.esc(x.name) + ' ' + P.m(x.value) + ((x.sources || []).length ? '' : ' (no source on file)'); }).join('; ') + '.</p></div>';
    icicle(P.$('#ice', main), k, p);
    peopleStrip(P.$('#ppl', main), k);
    waterfall(P.$('#wf', main), k, p);
    var tg = P.$('#tgt', main), rt = P.$('#rate', main);
    tg.addEventListener('input', function () { P.$('#tgtO', main).textContent = P.m(+tg.value); });
    tg.addEventListener('change', function () { P.S.target[k] = +tg.value; P.save(); P.write('target', b.obj, 'Set the ' + P.BILLNAME[k] + ' target to ' + P.m(+tg.value) + ' ' + unit); P.render(); });
    if (rt) { rt.addEventListener('input', function () { P.$('#rateO', main).textContent = rt.value; }); rt.addEventListener('change', function () { P.S.rate[k] = +rt.value; P.save(); P.write('rate', b.obj, 'Set the ' + P.BILLNAME[k] + ' rate to ' + rt.value + ' flights a year'); P.render(); }); }
    if (P.$('#rec', main)) P.$('#rec', main).addEventListener('click', function () { applyRec(k); P.toast('Recommendation applied; written to the ledger'); P.render(); });
    P.$('#auto', main).addEventListener('click', function () { var pp = autoDown(k); P.toast(pp.tot > P.target(k) + 0.5 ? 'Levers on file reach about ' + P.m(Math.round(pp.tot * 10) / 10) + '; the rest needs a new lever or more flights. Written to the ledger.' : 'At target: about ' + P.m(Math.round(pp.tot * 10) / 10) + '. Written to the ledger.'); P.render(); });
    P.$('#reset', main).addEventListener('click', function () { delete P.S.lev[k]; delete P.S.rate[k]; delete P.S.target[k]; if (P.S.billRoot) delete P.S.billRoot[k]; P.save(); P.write('plan', b.obj, 'Reset the ' + P.BILLNAME[k] + ' plan to today\u2019s should-cost'); P.render(); });
    if (P.$('#up', main)) P.$('#up', main).addEventListener('click', function () { delete P.S.billRoot[k]; P.save(); P.render(); });
    P.bindCommon(main);
    P.viewDrawer = function () {
      return '<div class="dh"><div class="dtop">' + P.ico('money', '#051C2C', 22) + '<span class="lab">Bill</span></div><h2>' + P.esc(b.name) + '</h2></div><div class="db"><div class="ds"><h4>What it is</h4><p class="p">' + P.esc(b.description) + '</p></div>' +
        '<div class="ds"><h4>Build split today</h4><p class="val">' + Object.keys(b.build_split_mid || {}).map(function (x) { return x.replace('_', ' ') + ' <b>' + P.m(b.build_split_mid[x]) + '</b>'; }).join(', ') + '.</p></div>' +
        '<div class="ds"><h4>Levers</h4>' + P.D.levers.map(function (L) { return '<p class="p" style="margin-bottom:6px"><b style="font-weight:600">' + P.esc(L.name) + '</b>: ' + P.esc(L.basis) + '</p>'; }).join('') + '</div></div>';
    };
  };

  /* ================= Sense: inbox drawn as paths to your systems ================= */
  P.alerts = function () {
    var A = [], D = P.D;
    var nw = D.objects.filter(function (o) { return o.ratchet && !o.ratchet.run && o.ratchet.status && o.ratchet.status.indexOf('new') === 0; }), nmp = D.objects.filter(function (o) { return o.ratchet && o.ratchet.run && o.ratchet.status.indexOf('new') === 0 && o.type === 'project'; });
    if (nmp.length) A.push({ id: 'al-mpl', icon: 'facility', title: nmp.length + ' major projects added this week (Major Projects Office, Timmins SEZ draft, BOREALIS), awaiting approval', meta: 'Major projects library · 19 Dec 2026', when: '2026-12-19', group: nmp, isNew: true });
    if (nw.length) A.push({ id: 'al-new', icon: 'sense', title: nw.length + ' organisations found by this week\u2019s registry run, awaiting approval', meta: 'Backbone change 99 · 19 Dec 2026', when: '2026-12-19', group: nw, isNew: true });
    D.objects.filter(function (o) { return o.control_change; }).forEach(function (o) { A.push({ id: 'al-cc-' + P.IDX[o.id], icon: 'flag', title: P.esc(o.name.split(' (')[0]) + ' moved to ' + ((P.CTL[o.cls] || {}).label || 'foreign').replace(/-controlled$/, '') + ' control', meta: P.date(o.control_change.slice(0, 10)) + ' · ' + (P.candLines(o.id).length) + ' MLV lines name it', when: o.control_change.slice(0, 10), obj: o.id }); });
    P.BN.filter(function (b) { return b.measures.ready_year > P.NEED_BY; }).forEach(function (b) { A.push({ id: 'al-late-' + P.IDX[b.id], icon: 'clock', title: b.name + ' is ready ' + b.measures.ready_year + ', after the ' + P.NEED_BY + ' target', meta: 'one of ' + P.BN.length + ' gates on ' + P.m(b.measures.gated_cad_year) + ' a year', when: b.as_of, obj: b.id }); });
    var sole = P.D.bills.mlv.leaves.filter(function (l) { var c = (l.candidates || []).map(function (x) { return P.O[x]; }).filter(Boolean); return c.length && c.every(function (x) { return x.cls === 'us'; }); });
    sole.slice(0, 4).forEach(function (l) { A.push({ id: 'al-us-' + P.IDX[l.obj], icon: 'shield', title: l.name + ': every named candidate is US-controlled', meta: P.m(l.mid) + ' a flight · ' + (l.candidates || []).length + ' candidate(s)', when: l.as_of, obj: l.obj }); });
    var none = P.D.bills.mlv.leaves.filter(function (l) { return !(l.candidates || []).length; }).sort(function (a, b) { return b.mid - a.mid; });
    if (none.length) A.push({ id: 'al-none', icon: 'search', title: none.length + ' MLV lines have no named candidate at all', meta: P.m(none.reduce(function (a, l) { return a + l.mid; }, 0)) + ' a flight with nobody on record', when: '2026-12-19', group: none.slice(0, 12).map(function (l) { return P.O[l.obj]; }).filter(Boolean) });
    return A;
  };
  P.RULES = [
    ['new', 'A new organisation appears in this week\u2019s registry run'],
    ['control', 'A firm in the chain changes hands to foreign control'],
    ['late', 'A place where the chain narrows is ready after ' + 2030],
    ['usonly', 'Every named candidate for a line is US-controlled'],
    ['nocand', 'A costed line has no named candidate'],
    ['client', 'Your own data names a supplier for a line behind a place where the chain narrows']
  ];
  P.ruleOf = function (a) { return /^al-new/.test(a.id) ? 'new' : /^al-cc/.test(a.id) ? 'control' : /^al-late/.test(a.id) ? 'late' : /^al-us/.test(a.id) ? 'usonly' : /^al-none/.test(a.id) ? 'nocand' : /^al-cl/.test(a.id) ? 'client' : 'other'; };
  P.ruleOn = function (k) { return !(P.S.rulesOff || {})[k]; };
  var alerts0 = P.alerts;
  P.alerts = function (all) {
    var A = alerts0();
    (P.store.get('client-' + P.S.seat, []) || []).forEach(function (c, i) {
      if (!c.sup || !P.O[c.sup.id]) return;
      var g = P.gatesOf(c.sup.id).concat((P.inn[c.sup.id] || []).filter(function (l) { return l.type === 'gates'; }).map(function (l) { return P.O[l.from]; })).filter(function (b) { return b && b.type === 'bottleneck'; });
      if (!g.length) return;
      A.push({ id: 'al-cl-' + i, icon: 'data', title: P.esc(c.name) + ' is named in your data for ' + P.esc(P.O[c.sup.id].name), meta: 'your data · behind ' + P.esc(g[0].name), when: c.as_of || '2026-12-19', obj: c.sup.id });
    });
    return all ? A : A.filter(function (a) { return P.ruleOn(P.ruleOf(a)); });
  };
  var alerts1 = P.alerts;
  P.alerts = function (all) {
    var A = alerts1(all);
    if (P.S.seat !== 'ceo') return A;
    var me = 'e:0017', mine = {}; mine[me] = 1;
    (P.candLines(me) || []).forEach(function (l) { var id = l.obj || l.id || l; mine[id] = 1; (P.gatesOf(id) || []).forEach(function (b) { if (b) mine[b.id] = 1; }); });
    (P.gatesDirect(me) || []).forEach(function (b) { if (b) mine[b.id] = 1; });
    return A.filter(function (a) { return a.obj && mine[a.obj]; });
  };
  P.inboxCount = function () { return P.alerts().filter(function (a) { return !P.S.dismissed[a.id]; }).length; };
  V.sense = function (main) {
    var A = P.alerts(); if (P.S.seat === 'ceo' && !A.length) { main.innerHTML = head(P.crumb('Sense', 'Inbox'), 'Nothing here touches your record yet', 'A supplier seat sees only the signals that reach its own record and the lines it is named for. DND’s full inbox stays with DND. Requests and quotes to you land in the ledger.') + '<div class="cbody"><div class="nbrs"><button type="button" data-go="#obj-' + P.IDX['e:0017'] + '">' + P.ico('right', '#2251FF', 14) + '<span>Open your own record</span></button></div></div>'; P.bindCommon(main); P.viewDrawer = null; return; }
    var cur = A.filter(function (a) { return a.id === P.S.alert; })[0] || A.filter(function (a) { return !P.S.dismissed[a.id]; })[0] || A[0];
    if (cur) P.S.alert = cur.id;
    var open = A.filter(function (a) { return !P.S.dismissed[a.id]; }), done = A.filter(function (a) { return P.S.dismissed[a.id]; });
    function btn(a) { return '<button type="button" data-al="' + a.id + '" class="' + (cur && a.id === cur.id ? 'on' : '') + '">' + P.ico(a.icon, a.isNew ? '#00A9F4' : '#051C2C', 17) + '<span>' + a.title + (a.isNew ? '<span class="new">new</span>' : '') + '<span class="meta">' + P.esc(a.meta) + (P.S.dismissed[a.id] ? ' · dismissed: ' + P.esc(P.S.dismissed[a.id]) : '') + '</span></span></button>'; }
    main.innerHTML = head(P.crumb('Sense', 'Inbox'), 'What changed, drawn as the path to your systems', 'Each signal is followed to the lines, the places it narrows and the programmes it reaches, with the programme money where the record carries it (this week\u2019s registry run stores no award amounts). Pick one on the left.') +
      '<div class="cbody"><details class="rules"><summary>' + P.ico('sense', '#051C2C', 14) + ' Rules behind this inbox · ' + P.RULES.filter(function (r) { return P.ruleOn(r[0]); }).length + ' of ' + P.RULES.length + ' on</summary><p class="p">Each signal comes from one of these rules, checked against the registry every time the page opens. Switching a rule is written to the ledger.</p>' + P.RULES.map(function (r) { var n = P.alerts(true).filter(function (a) { return P.ruleOf(a) === r[0]; }).length; return '<label class="rule"><input type="checkbox" data-rule="' + r[0] + '"' + (P.ruleOn(r[0]) ? ' checked' : '') + '><span>' + P.esc(r[1]) + '</span><span class="rel">' + n + ' now</span></label>'; }).join('') + '</details><div class="split"><div class="tri" role="list"><h5>Open · ' + open.length + '</h5>' + open.map(btn).join('') + (done.length ? '<h5>Dismissed · ' + done.length + '</h5>' + done.map(btn).join('') : '') + '</div><div><div id="alG" class="gwrap"></div><div id="alAct" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"></div></div></div></div>';
    P.$$('[data-rule]', main).forEach(function (cb) { cb.addEventListener('change', function () { var k = cb.getAttribute('data-rule'); P.S.rulesOff = P.S.rulesOff || {}; if (cb.checked) delete P.S.rulesOff[k]; else P.S.rulesOff[k] = true; var nm = (P.RULES.filter(function (r) { return r[0] === k; })[0] || [k, k])[1]; P.write('rule', 'inbox', P.seat().org + (cb.checked ? ' switches on' : ' switches off') + ' the rule: ' + nm + '.'); P.save(); P._rulesOpen = true; P.render(); }); });
    if (P._rulesOpen) { var dt = P.$('details.rules', main); if (dt) dt.open = true; }
    P.$$('[data-al]', main).forEach(function (b) { b.addEventListener('click', function () { P.S.alert = b.getAttribute('data-al'); P.S.sel = null; P.save(); P.render(); }); });
    if (cur) {
      var spec;
      if (cur.group) {
        var g = cur.group.slice().sort(function (a, b) { return ((b.ratchet || {}).frame_score || 0) - ((a.ratchet || {}).frame_score || 0); });
        var cap = P.S.expand[cur.id] ? 40 : 10, more = g.length - cap; g = g.slice(0, cap);
        var jur = {}; g.forEach(function (o) { if (o.ctl && P.O['jur:' + o.ctl]) jur['jur:' + o.ctl] = 1; });
        var nodes = g.map(function (o) { return P.node(o, { sub: o.ratchet ? 'score ' + (o.ratchet.frame_score || 0) : (P.LINE[o.id] ? P.m(P.LINE[o.id].mid) + ' a flight' : '') }); }); if (more > 0) nodes.push({ id: 'm', more: 'x', n: more });
        var edges = []; g.forEach(function (o) { if (o.ctl && jur['jur:' + o.ctl]) edges.push({ a: 'jur:' + o.ctl, b: o.id, kind: 'g' }); if (P.LINE[o.id]) edges.push({ a: o.id, b: 'sys:mlv', kind: 'n' }); });
        var last = cur.isNew ? [] : [P.node(P.O['sys:mlv'], { big: true })];
        spec = { title: cur.title, cols: [{ head: cur.isNew ? 'Registered in' : '', nodes: Object.keys(jur).map(function (j) { return P.node(P.O[j]); }) }, { head: cur.isNew ? 'Highest-scoring new organisations' : 'Lines with nobody on record', nodes: nodes }, { head: cur.isNew ? '' : 'Vehicle', nodes: last }], edges: edges, onMore: function () { P.S.expand[cur.id] = 1; P.save(); P.render(); } };
      } else {
        var o = P.O[cur.obj], lines = o.type === 'bottleneck' ? P.bnLines(o).map(function (l) { return l.obj; }) : (P.LINE[o.id] ? [] : P.candLines(o.id).map(function (l) { return l.obj; }));
        lines = lines.slice(0, 7);
        var bns = {}; (o.type === 'bottleneck' ? [] : P.gatesOf(o.id)).forEach(function (b) { bns[b.id] = 1; });
        var r = P.reach(o.id) || { systems: [], missions: [] };
        var ed = [], sysIds = r.systems.filter(function (s) { return P.O[s]; }), mis = r.missions.filter(function (m) { return P.O[m]; });
        lines.forEach(function (l) { ed.push({ a: o.id, b: l, kind: o.type === 'bottleneck' ? 'r' : 'c' }); Object.keys(bns).forEach(function (b) { if ((P.inn[l] || []).some(function (k) { return k.type === 'gates' && k.from === b; })) ed.push({ a: l, b: b, kind: 'r' }); }); });
        var lastHop = Object.keys(bns).length ? Object.keys(bns) : (lines.length ? lines : [o.id]);
        sysIds.forEach(function (s) { lastHop.forEach(function (x) { ed.push({ a: x, b: s, kind: 'r', label: '' }); }); mis.forEach(function (m) { ed.push({ a: s, b: m, kind: 'n' }); }); });
        spec = { title: cur.title, cols: [{ head: 'The signal', nodes: [P.node(o, { big: true })] }, { head: 'Lines it touches', nodes: lines.map(function (l) { return P.node(P.O[l]); }) }, { head: 'Where it narrows', nodes: Object.keys(bns).map(function (b) { return P.node(P.O[b]); }) }, { head: 'Your systems', nodes: sysIds.map(function (s) { return P.node(P.O[s]); }) }, { head: 'Missions', nodes: mis.map(function (m) { return P.node(P.O[m], { label: P.O[m].name.replace(/ \(.*\)$/, '').replace(/ reconstitution.*/, ' reconstitution') }); }) }], edges: ed };
      }
      P.graph(P.$('#alG', main), spec);
      var dis = !!P.S.dismissed[cur.id];
      P.$('#alAct', main).innerHTML = (cur.obj ? '<button type="button" class="btn pri" data-go="' + (P.O[cur.obj].type === 'bottleneck' ? '#neck-' : '#obj-') + P.IDX[cur.obj] + '">' + P.ico('link', '#fff', 14) + 'Open its chain</button>' : '') +
        '<button type="button" class="btn" id="alRoute"' + (P.may('route') ? '' : ' disabled') + '>' + P.ico('route', '#051C2C', 14) + 'Assign to a seat</button>' +
        '<button type="button" class="btn" id="alDis">' + P.ico(dis ? 'learn' : 'close', '#051C2C', 14) + (dis ? 'Reopen' : 'Dismiss with a reason') + '</button>';
      P.$('#alRoute', main).addEventListener('click', function () { P.actSheet('route', cur.obj || null); });
      P.$('#alDis', main).addEventListener('click', function () {
        if (dis) { delete P.S.dismissed[cur.id]; P.save(); P.write('reopen', cur.obj || null, 'Reopened signal: ' + cur.title.replace(/<[^>]+>/g, '')); P.render(); return; }
        P.sheet('<div class="lab">' + P.ico('sense', '#051C2C', 14) + ' Sense · dismiss</div><h3>Why does this signal not matter?</h3><p class="say">' + cur.title + '</p><textarea id="dr" placeholder="One line, so the next reader knows"></textarea><div class="row"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn pri" id="dOk" disabled>Dismiss</button></div>', function (sh) {
          var ta = P.$('#dr', sh), ok = P.$('#dOk', sh);
          ta.addEventListener('input', function () { ok.disabled = ta.value.trim().length < 3; });
          ok.addEventListener('click', function () { P.S.dismissed[cur.id] = ta.value.trim(); P.save(); P.write('dismiss', cur.obj || null, 'Dismissed signal: ' + cur.title.replace(/<[^>]+>/g, '') + '. Reason: ' + ta.value.trim()); P.closeSheet(); P.render(); });
        });
      });
    }
    P.bindCommon(main);
    P.viewDrawer = function () {
      if (!cur) return '';
      return '<div class="dh"><div class="dtop">' + P.ico(cur.icon, '#051C2C', 22) + '<span class="lab">Signal</span></div><h2>' + cur.title + '</h2><span class="ctl">' + P.esc(cur.meta) + '</span></div><div class="db"><div class="ds"><h4>What to do</h4><p class="p">' + (cur.isNew ? 'Click any new organisation to read why it surfaced and its screening flags. A seat with approval authority lists it; until then it stays inside this seat. Award amounts are not stored in this run, and mission tags arrive with next Saturday\u2019s run.' : (cur.group ? 'Click a line to read it, then ask to quote or request proof from a candidate.' : 'Open its chain to see every link, or click a tile on the path to read it. Assign it to a seat, or dismiss it with a reason: both go to the ledger.')) + '</p></div></div>';
    };
  };

  /* ================= Decide and readiness: drawn on a time axis ================= */
  function gantt(host, rows, opts) {
    var W = Math.max(host.clientWidth || 800, 320), narrow = W < 620, labW = narrow ? 130 : 230, rowH = 34, H = rows.length * rowH + 50, y0 = 2026, y1 = opts.end || 2036;
    var x = function (y) { return labW + (y - y0) / (y1 - y0) * (W - labW - 16); };
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + P.esc(opts.title) + '">';
    for (var y = y0; y <= y1; y += (narrow ? 2 : 1)) s += '<line x1="' + x(y) + '" y1="18" x2="' + x(y) + '" y2="' + (H - 22) + '" stroke="#F0F0F0"/><text x="' + x(y) + '" y="' + (H - 6) + '" text-anchor="middle" class="fg">' + y + '</text>';
    s += '<line x1="' + x(P.NEED_BY) + '" y1="10" x2="' + x(P.NEED_BY) + '" y2="' + (H - 22) + '" stroke="#C8102E" stroke-width="1.4" stroke-dasharray="3 3"/><text x="' + (x(P.NEED_BY) + 4) + '" y="12" class="wl red">needed by ' + P.NEED_BY + '</text>';
    rows.forEach(function (r, i) {
      var yy = 24 + i * rowH, late = r.ready > P.NEED_BY, c = P.CTL[r.cls] || P.CTL.unknown;
      s += '<g class="nd" tabindex="0" role="button" data-row="' + i + '"><title>' + P.esc(r.label + ': ready ' + r.ready) + '</title><rect x="0" y="' + (yy - 4) + '" width="' + W + '" height="' + (rowH - 2) + '" fill="transparent"/>';
      s += '<text x="0" y="' + (yy + 12) + '" class="nm">' + P.esc(r.label.length > labW / 6.6 ? r.label.slice(0, Math.floor(labW / 6.6) - 1) + '\u2026' : r.label) + '</text>';
      s += '<rect x="' + x(2026) + '" y="' + (yy + 4) + '" width="' + Math.max(0, x(Math.min(r.ready, y1)) - x(2026)) + '" height="8" rx="2" fill="' + (late ? '#C8102E' : '#051C2C') + '" opacity="' + (late ? 0.85 : 0.75) + '"/>';
      s += '<rect x="' + (x(Math.min(r.ready, y1)) - 7) + '" y="' + (yy + 1) + '" width="14" height="14" rx="3.5" fill="' + c.fill + '" stroke="' + c.stroke + '" stroke-width="1.4"' + (c.dash ? ' stroke-dasharray="' + c.dash + '"' : '') + '/>';
      s += '<text x="' + (x(Math.min(r.ready, y1)) + 12) + '" y="' + (yy + 12) + '" class="fg' + (late ? ' red' : '') + '">' + P.esc(r.note || String(r.ready)) + '</text>';
      (r.marks || []).forEach(function (m) { var mx = x(Math.min(m.y, y1)); s += '<path d="M' + mx + ' ' + (yy - 1) + 'l7 9-7 9-7-9z" fill="' + (m.status === 'approved' ? '#2251FF' : '#fff') + '" stroke="' + (m.status === 'returned' ? '#8A8F95' : '#2251FF') + '" stroke-width="1.6"><title>' + P.esc(m.t) + '</title></path>'; });
      s += '</g>';
    });
    host.innerHTML = s + '</svg>';
    P.$$('[data-row]', host).forEach(function (g) { function a() { opts.onRow(rows[+g.getAttribute('data-row')]); } g.addEventListener('click', a); g.addEventListener('keydown', function (e) { if (e.key === 'Enter') a(); }); });
  }

  V.decide = function (main) {
    if (P.S.seat === 'ceo') { main.innerHTML = head(P.crumb('Decide', 'Decisions'), 'Decisions are DND\u2019s', 'A supplier seat does not see DND\u2019s decision board or its courses of action. From your seat you can correct your own record, answer a request and quote against a line. Your requests and quotes land in the ledger.') + '<div class="cbody"><div class="nbrs"><button type="button" data-go="#ledger">' + P.ico('right', '#2251FF', 14) + '<span>Open the ledger</span></button><button type="button" data-go="#obj-' + P.IDX['e:0017'] + '">' + P.ico('right', '#2251FF', 14) + '<span>Open your own record</span></button></div></div>'; P.bindCommon(main); P.viewDrawer = null; return; }
    var rows = P.BN.slice().sort(function (a, b) { return (b.measures.ready_year || 0) - (a.measures.ready_year || 0); }).map(function (b) {
      var ds = P.decisions.filter(function (d) { return d.bn === b.id; });
      return { id: b.id, label: b.name, ready: b.measures.ready_year || 2027, cls: b.cls || 'unknown', note: (b.measures.qualified_canadian || 0) + ' qualified CA · ready ' + (b.measures.ready_year || '?') + (ds.length ? ' · ' + ds.length + ' proposal' + (ds.length > 1 ? 's' : '') : ''), marks: ds.filter(function (d) { return d.ready; }).map(function (d) { return { y: d.ready, status: d.status, t: d.bpb + ': ' + d.label + ' (' + d.status + ')' }; }) };
    });
    var open = P.decisions.filter(function (d) { return d.status === 'awaiting'; }), closed = P.decisions.filter(function (d) { return d.status !== 'awaiting'; });
    var untouched = P.BN.filter(function (b) { return !P.decisions.some(function (d) { return d.bn === b.id; }); }).length;
    function dline(d) {
      var b = P.O[d.bn], by = P.SEATS[d.by], ap = P.SEATS[d.approver], mine = d.approver === P.S.seat;
      return '<div class="ent" style="margin-left:22px"><div class="who">' + P.esc(d.id + ' · ' + by.org + ' \u2192 ' + ap.org + ' · ' + P.date(d.t)) + '</div><div class="txt">' + P.esc(by.org) + ' proposes <b>' + P.esc(d.bpb + ': ' + d.label.toLowerCase()) + '</b> for ' + P.esc(b.name.toLowerCase()) + (d.inv && d.inv[1] ? ', invest ' + P.m(d.inv[0]) + ' to ' + P.m(d.inv[1]) : '') + ', one of ' + P.BN.length + ' gates on ' + P.m(d.value) + ' a year' + (d.ready ? ', ready ' + d.ready : '') + '.' + (d.note ? ' \u201c' + P.esc(d.note) + '\u201d' : '') + '</div>' +
        (d.status === 'awaiting' ? '<div style="display:flex;gap:6px;margin-top:4px;flex-wrap:wrap"><button type="button" class="btn sm pri" data-appr="' + d.id + '"' + (mine && P.may('approve') ? '' : ' disabled') + '>' + P.ico('check', '#fff', 13) + 'Approve</button><button type="button" class="btn sm" data-ret="' + d.id + '"' + (mine ? '' : ' disabled') + '>Return with a reason</button><button type="button" class="btn sm ghost" data-go="#neck-' + P.IDX[b.id] + '">Open the neck</button>' + (mine ? '' : '<span class="p s" style="align-self:center">Waiting on ' + P.esc(ap.role + ', ' + ap.org) + '. ' + (d.by === P.S.seat ? 'You proposed it, so you cannot approve it.' : 'Switch seat to act.') + '</span>') + '</div>' : '<div class="p s">' + (d.status === 'approved' ? 'Approved by ' : 'Returned by ') + P.esc(ap.org) + ' · ' + P.date(d.closed) + (d.reason ? ': ' + P.esc(d.reason) : '') + '</div>') + '</div>';
    }
    main.innerHTML = head(P.crumb('Decide', 'Decisions'), 'Decisions on the ' + P.WORDNUM(P.BN.length).toLowerCase() + ' places where the chain narrows',
      'Each bar runs to the year a Canadian-controlled source is ready; red runs past the ' + P.NEED_BY + ' target. Diamonds are proposals: hollow waiting, filled approved. <b>' + untouched + '</b> of ' + P.BN.length + ' have no proposal yet. Click a row to open its neck and choose.') +
      '<div class="cbody"><div id="gantt"></div><div class="lab" style="margin-top:20px;color:#051C2C">' + P.ico('decide', '#051C2C', 14) + ' Waiting for approval · ' + open.length + '</div>' +
      (open.length ? '<div class="thread" style="border-left:0;padding-left:0">' + open.map(dline).join('') + '</div>' : '<p class="note">Nothing waiting. Open a neck, choose a course of action and propose it; a different seat approves it here.</p>') +
      (closed.length ? '<div class="lab" style="margin-top:16px;color:#051C2C">Closed · ' + closed.length + '</div><div class="thread" style="border-left:0;padding-left:0">' + closed.map(dline).join('') + '</div>' : '') + '</div>';
    gantt(P.$('#gantt', main), rows, { title: 'Decisions by ready year', onRow: function (r) { P.S.sel = r.id; P.save(); P.go('#neck-' + P.IDX[r.id]); } });
    P.$$('[data-appr]', main).forEach(function (b) { b.addEventListener('click', function () { var d = P.decisions.filter(function (x) { return x.id === b.getAttribute('data-appr'); })[0]; if (!d || d.by === P.S.seat || d.approver !== P.S.seat || !P.may('approve')) { P.toast('Only ' + (d ? P.SEATS[d.approver].org : 'the named approver') + ' may approve this.'); return; } d.status = 'approved'; d.closed = new Date().toISOString(); d.closer = P.S.seat; P.saveDecisions(); P.write('approve', d.bn, P.seat().org + ' approves ' + d.id + ': ' + d.bpb + ', ' + d.label + ' for ' + P.O[d.bn].name, { decision: d.id }); P.toast('Approved. Ledger entry ' + P.ledger.length); P.render(); }); });
    P.$$('[data-ret]', main).forEach(function (b) { b.addEventListener('click', function () {
      var d = P.decisions.filter(function (x) { return x.id === b.getAttribute('data-ret'); })[0];
      P.sheet('<div class="lab">Decide · return</div><h3>Return ' + P.esc(d.id) + ' to ' + P.esc(P.SEATS[d.by].org) + '</h3><textarea id="rr" placeholder="What would change your mind"></textarea><div class="row"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn pri" id="rOk" disabled>Return</button></div>', function (sh) {
        var ta = P.$('#rr', sh), ok = P.$('#rOk', sh); ta.addEventListener('input', function () { ok.disabled = ta.value.trim().length < 3; });
        ok.addEventListener('click', function () { d.status = 'returned'; d.reason = ta.value.trim(); d.closed = new Date().toISOString(); P.saveDecisions(); P.write('return', d.bn, P.seat().org + ' returns ' + d.id + ' to ' + P.SEATS[d.by].org + ': ' + d.reason, { decision: d.id }); P.closeSheet(); P.render(); });
      }); }); });
    P.bindCommon(main);
    P.viewDrawer = null;
  };

  V.ready = function (main) {
    var steps = P.D.stress.steps.slice().sort(function (a, b) { return b.canada_ready - a.canada_ready; });
    var rows = steps.map(function (s) { var seg = P.O['seg:' + s.segment]; return { id: seg ? seg.id : null, label: s.name, ready: s.canada_ready, cls: s['default'] === 'canada' ? 'canada' : (s['default'] === 'middle_power' ? 'middle_power' : 'us'), note: s.value_share_pct + '% of value · Canadian-ready ' + s.canada_ready }; });
    var wf = P.D.models.wf, late = steps.filter(function (s) { return s.canada_ready > P.NEED_BY; });
    main.innerHTML = head(P.crumb('Work backwards', 'Readiness against the gates'), 'Worked back from 2035: which stages are Canadian-ready, and when',
      'The 2030 gate asks for ' + P.D.stress.target.canadian_content_pct + '% Canadian content and no US involvement. <b style="color:#C8102E">' + late.length + ' stages</b> (' + P.esc(late.map(function (s) { return s.name.toLowerCase(); }).join(', ')) + ') are not ready until after it. By 2035 Canada needs ' + P.n(wf.need) + ' people for these programmes and is <b style="color:#C8102E">' + P.n(wf.gap) + ' short</b>.') +
      '<div class="cbody"><div id="tl"></div><div id="gantt" style="margin-top:6px"></div><p class="foot">Stages: stress_mlv2030.yaml, as at ' + P.date(P.D.stress.as_of) + '. Tile colour: who controls the default source today. ' + P.esc(P.D.stress.limit) + '</p></div>';
    P.timeline(P.$('#tl', main));
    gantt(P.$('#gantt', main), rows, { title: 'Stage readiness', onRow: function (r) { if (r.id) P.select(r.id); } });
    P.bindCommon(main);
    P.viewDrawer = null;
  };

  /* ================= People: the 2035 gap worked backwards ================= */
  V.people = function (main) {
    var wf = P.D.models.wf, ps = P.D.bills.mlv.people_summary, sim = !!P.S.people_sim;
    var gap = sim ? ps.short_2035_with_sim : wf.gap, cost = sim ? ps.training_cost_cad_m_with_sim : ps.training_cost_cad_m;
    main.innerHTML = head(P.crumb('Act', 'Portfolio and workforce'), 'We estimate Canada needs ' + P.n(wf.need) + ' people for these programmes by 2035, and will be ' + P.n(gap) + ' short.',
      'Worked back from 2035: the need, what Canada\u2019s own supply covers, and the gap by occupation family, with the cost and time to train each. ' + (sim ? 'With simulation in training, the gap falls to <b>' + P.n(ps.short_2035_with_sim) + '</b> and the cost to <b>' + P.m(ps.training_cost_cad_m_with_sim) + '</b>.' : 'We estimate training the usual way closes it for <b>' + P.m(ps.training_cost_cad_m) + '</b>.'),
      wrapTools('<div class="chips" role="group" aria-label="Training"><button type="button" class="chip' + (sim ? '' : ' on') + '" data-sim="0" aria-pressed="' + !sim + '">Usual training</button><button type="button" class="chip' + (sim ? ' on' : '') + '" data-sim="1" aria-pressed="' + sim + '">With simulation</button></div><button type="button" class="chip" data-go="#neck-' + P.IDX['bn:skilled-workforce'] + '">' + P.ico('bottleneck', '#C8102E', 14) + 'Courses of action for the gap</button>')) +
      '<div class="cbody"><div id="flow"></div><div class="lab" style="margin-top:20px;color:#051C2C">' + P.ico('crew', '#051C2C', 14) + ' The people lines in the MLV bill</div><div id="ppl"></div><p class="foot">Workforce model (EV, illustrative): need ' + P.n(wf.need) + ', supply ' + wf.sup.map(function (s) { return s[0].toLowerCase() + ' ' + P.n(s[1]); }).join(', ') + '. Simulation cut: ' + ps.sim_cut_pct + '% of training time. Modelled, tier S.</p></div>';
    var host = P.$('#flow', main), W = Math.max(host.clientWidth || 860, 320), narrow = W < 620, H = narrow ? 420 : 300, x0 = 0, need = wf.need;
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Workforce gap worked back from 2035"><defs><pattern id="hatchG" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><line x1="0" y1="0" x2="0" y2="5" stroke="#C8102E" stroke-width="1.4"/></pattern></defs>';
    s += '<text x="0" y="16" class="tier">Needed by 2035 · ' + P.n(need) + ' people</text>';
    var sup = wf.sup.slice(), simGain = sim ? wf.gap - ps.short_2035_with_sim : 0;
    if (simGain) sup = sup.concat([['Closed by simulation-based training', simGain]]);
    var fills = ['#2251FF', '#8FB0FF', '#C9D6FF', '#00A9F4'];
    sup.forEach(function (sp, i) { var w = sp[1] / need * W; s += '<rect x="' + x0.toFixed(1) + '" y="26" width="' + Math.max(w - 2, 1).toFixed(1) + '" height="34" fill="' + fills[i % 4] + '"><title>' + P.esc(sp[0] + ': ' + P.n(sp[1])) + '</title></rect>'; if (w > 90) s += '<text x="' + (x0 + 4).toFixed(1) + '" y="76" class="nm" style="font-size:11px">' + P.esc(sp[0]) + '</text><text x="' + (x0 + 4).toFixed(1) + '" y="90" class="fg">' + P.n(sp[1]) + '</text>'; x0 += w; });
    var gw = gap / need * W, gx = x0;
    s += '<rect x="' + gx.toFixed(1) + '" y="26" width="' + Math.max(gw - 1, 1).toFixed(1) + '" height="34" fill="url(#hatchG)" stroke="#C8102E"/><text x="' + (W - 2) + '" y="76" text-anchor="end" class="nm" style="fill:#C8102E">Short</text><text x="' + (W - 2) + '" y="90" text-anchor="end" class="fg red">' + P.n(gap) + ' · ' + P.m(cost) + '</text>';
    /* the gap opens into families */
    var fam = wf.fam, fy = narrow ? 150 : 150, fh = 40, fx = 0, fw = W / fam.length;
    fam.forEach(function (f, i) {
      var g2 = Math.round(f.gap * gap / wf.gap), c2 = f.cost * cost / ps.training_cost_cad_m, months = sim ? f.ms : f.mu;
      var cx = fx + fw / 2, top = 60;
      var srcX = gx + (i + 0.5) * gw / fam.length;
      s += '<path d="M' + srcX.toFixed(1) + ' ' + top + 'C' + srcX.toFixed(1) + ' ' + (top + 50) + ' ' + cx.toFixed(1) + ' ' + (fy - 50) + ' ' + cx.toFixed(1) + ' ' + (fy - 4) + '" fill="none" stroke="#C8102E" stroke-width="' + Math.max(1, f.share * 14).toFixed(1) + '" opacity=".35"/>';
      s += '<rect x="' + (fx + 4).toFixed(1) + '" y="' + fy + '" width="' + (fw - 8).toFixed(1) + '" height="' + fh + '" rx="6" fill="url(#hatchG)" stroke="#C8102E"/>';
      s += '<text x="' + cx.toFixed(1) + '" y="' + (fy + 26) + '" text-anchor="middle" class="nm halo">' + P.n(g2) + '</text>';
      var nm = f.name.split(/,| and /)[0];
      s += '<text x="' + cx.toFixed(1) + '" y="' + (fy + fh + 16) + '" text-anchor="middle" class="nm" style="font-size:11px">' + P.esc(nm.length > fw / 6 ? nm.slice(0, Math.floor(fw / 6) - 1) + '\u2026' : nm) + '</text>';
      s += '<text x="' + cx.toFixed(1) + '" y="' + (fy + fh + 30) + '" text-anchor="middle" class="fg">' + P.m(c2) + '</text><text x="' + cx.toFixed(1) + '" y="' + (fy + fh + 44) + '" text-anchor="middle" class="fg">' + months + ' months to train</text>';
      fx += fw;
    });
    host.innerHTML = s + '</svg>';
    peopleStrip(P.$('#ppl', main), 'mlv');
    P.$$('[data-sim]', main).forEach(function (b) { b.addEventListener('click', function () { P.S.people_sim = b.getAttribute('data-sim') === '1'; P.save(); P.render(); }); });
    P.bindCommon(main);
    P.viewDrawer = null;
  };

  /* ================= Ledger ================= */
  V.ledger = function (main) {
    var v = P.verify(), L = P.ledger.slice().reverse();
    var hidN = 0; if (P.S.seat === 'ceo') { var all0 = L.length; L = L.filter(function (e) { return e.seat === 'ceo' || (e.obj === 'e:0017' && /request|quote/.test(e.kind)); }); hidN = all0 - L.length; }
    var cap = P.S.expand.ledger ? L.length : 40;
    main.innerHTML = head(P.crumb('Act', 'Ledger'), 'Every action, in order, in a hash chain',
      'Each entry carries the seat, the time, the object and a SHA-256 hash of itself and the entry before it. Edit one entry without recomputing the rest and the chain breaks from that point on. Anyone can check it and take it with Export. In this Beta the chain is kept in your browser and seats need no sign-in; on a hosted seat it is held and signed on the server, with named users.',
      wrapTools('<span class="verify ' + (v.ok ? 'ok' : 'bad') + '" role="status">' + P.ico(v.ok ? 'check' : 'close', v.ok ? '#1B6B35' : '#C8102E', 15) + (v.ok ? 'Chain checks out: ' + v.n + ' entr' + (v.n === 1 ? 'y' : 'ies') : 'Chain broken at entry ' + v.at) + '</span><button type="button" class="btn sm" id="reV">' + P.ico('shield', '#051C2C', 13) + 'Check the chain again</button><button type="button" class="btn sm" id="tamper"' + (P.ledger.length ? '' : ' disabled') + '>' + P.ico('edit', '#051C2C', 13) + 'Show what tampering looks like</button><button type="button" class="btn sm" id="lExp">' + P.ico('export', '#051C2C', 13) + 'Export</button>')) +
      '<div class="cbody"><div id="tamperOut"></div>' + (hidN ? '<p class="note">' + hidN + ' entr' + (hidN === 1 ? 'y' : 'ies') + ' by DND seats are not shown to a supplier seat; the chain check above still covers every entry.</p>' : '') + (L.length ? '<div class="thread">' + L.slice(0, cap).map(function (e) {
        var s = P.SEATS[e.seat] || { org: e.seat };
        return '<div class="ent' + (e.agent ? ' agent' : '') + '"><div class="who">#' + e.n + ' · ' + P.esc(e.kind) + ' · ' + P.esc(e.agent ? 'agent, for ' + s.org : s.org) + ' · ' + P.esc(new Date(e.t).toLocaleString('en-CA')) + '</div><div class="txt">' + P.esc(e.text) + (e.obj && P.O[e.obj] ? ' <button type="button" class="lnk" data-selv="' + P.esc(e.obj) + '">read</button>' : '') + '</div><div class="h">' + e.hash.slice(0, 16) + '\u2026 \u2190 ' + e.prev.slice(0, 16) + '\u2026</div></div>';
      }).join('') + '</div>' + (L.length > cap ? '<button type="button" class="btn sm" id="lMore">Show all ' + L.length + '</button>' : '') : '<p class="note">Nothing yet. Every action you take in PHAROS lands here: a proposal, an approval, a lever, a correction, an agent step. Or play the worked example in Learn.</p><button type="button" class="btn pri" data-go="#learn">' + P.ico('play', '#fff', 14) + 'Play the worked example</button>') + '</div>';
    P.$('#reV', main).addEventListener('click', function () { P.render(); P.toast(P.verify().ok ? 'Checked: the chain holds' : 'Checked: the chain is broken'); });
    P.$('#lExp', main).addEventListener('click', P.exportSheet);
    P.$('#tamper', main).addEventListener('click', function () {
      var copy = JSON.parse(JSON.stringify(P.ledger)); copy[0].text = copy[0].text + ' (edited later)';
      var r = P.verify(copy);
      P.$('#tamperOut', main).innerHTML = '<div class="figline" role="status">On a copy, entry #1 was edited to read \u201c\u2026(edited later)\u201d. The check fails at <b class="red">entry ' + r.at + '</b>, and every entry after it no longer matches. Your real ledger is untouched.</div>';
    });
    if (P.$('#lMore', main)) P.$('#lMore', main).addEventListener('click', function () { P.S.expand.ledger = 1; P.render(); });
    P.bindCommon(main);
    P.viewDrawer = null;
  };

  /* ================= Learn: replay the ledger on the drawing ================= */
  P.workedExample = function () {
    var keep = P.S.seat, b = P.O['bn:cryogenic-bearings'];
    P.S.seat = 'csd';
    P.write('agent', b.id, 'Worked example. Bottleneck scout on Cryogenic bearings: read the chain, found ' + Object.keys(P.neckCands(b).cand).length + ' candidates, ' + (b.measures.qualified_canadian || 0) + ' qualified Canadian-controlled. Human decision needed.', null, 'bottleneck-scout');
    var C = P.courses(b).list, c = C.filter(function (x) { return x.k === 'partner'; })[0];
    var d = { id: 'D' + (P.decisions.length + 1), bn: b.id, course: c.k, label: c.label, bpb: c.bpb, cost: c.cost, ready: c.ready, value: b.measures.gated_cad_year, by: 'csd', approver: 'admmat', status: 'awaiting', t: new Date().toISOString(), note: 'Worked example' };
    var e = P.write('propose', b.id, 'Worked example. 3 Canadian Space Division proposes Partner: ' + c.label + ' for Cryogenic bearings (one of ' + P.BN.length + ' gates on ' + P.m(d.value) + ' a year; approver ADM(Mat))', { decision: d.id });
    d.entry = e.n; P.decisions.push(d);
    P.S.seat = 'admmat';
    d.status = 'approved'; d.closed = new Date().toISOString(); d.closer = 'admmat';
    P.write('approve', b.id, 'Worked example. ADM(Mat) approves ' + d.id + ': Partner, ' + c.label + ' for Cryogenic bearings', { decision: d.id });
    P.write('request', 'e:0017', 'Worked example. ADM(Mat) asks Burloak Technologies for legible evidence of its supply role after the 12 May 2026 change of control');
    P.S.seat = keep; P.saveDecisions(); P.save();
  };
  V.learn = function (main) {
    var L = P.ledger, n = L.length;
    if (P.S.replay == null || P.S.replay > n) P.S.replay = n;
    var at = P.S.replay, e = L[at - 1];
    var appr = P.decisions.filter(function (d) { return d.status === 'approved'; }), seen = {}, val = 0;
    appr.forEach(function (d) { seen[d.bn] = 1; });
    var closedN = Object.keys(seen).length, allClosed = closedN >= P.BN.length;
    var lineVal = Object.keys(seen).reduce(function (a, id) { var b = P.O[id]; return a + ((b.measures || {}).line_cad_flight || 0) * P.rate('mlv'); }, 0);
    var notTaken = P.BN.filter(function (b) { return !P.decisions.some(function (d) { return d.bn === b.id && d.status === 'approved'; }); });
    var corr = L.filter(function (x) { return x.kind === 'correct'; }).length;
    main.innerHTML = head(P.crumb('Learn', 'Replay and correction'), n ? 'Replay: what was decided, and what it moved' : 'Nothing to replay yet',
      n ? '<b>' + appr.length + '</b> decision' + (appr.length === 1 ? '' : 's') + ' approved, giving a path through ' + closedN + ' of ' + P.BN.length + ' places where the chain narrows (lines worth ' + P.m(lineVal) + ' a year). ' + (allClosed ? 'Every gate has a path: the ' + P.m(P.BN[0].measures.gated_cad_year) + ' a year can fly. ' : 'The ' + P.m(P.BN[0].measures.gated_cad_year) + ' a year still waits on the rest. ') + '<b style="color:#C8102E">' + notTaken.length + '</b> of ' + P.BN.length + ' places where the chain narrows still have no approved course. ' + corr + ' correction' + (corr === 1 ? '' : 's') + ' to the record proposed.' : 'Act anywhere in PHAROS and the ledger fills; Learn replays it on the drawing. Or play the worked example: 3 CSD proposes a course for cryogenic bearings, ADM(Mat) approves it, and a supplier is asked for proof.',
      n ? wrapTools('<button type="button" class="btn sm" id="rp0">' + P.ico('left', '#051C2C', 13) + 'Back</button><input type="range" id="rpS" min="1" max="' + n + '" value="' + at + '" aria-label="Replay position" style="width:220px;accent-color:#2251FF"><button type="button" class="btn sm" id="rp1">Next' + P.ico('right', '#051C2C', 13) + '</button><button type="button" class="btn sm pri" id="rpPlay">' + P.ico('play', '#fff', 13) + 'Play from the start</button><span class="mono" style="font-size:12px;color:#4D4D4D">' + at + ' of ' + n + '</span>') : wrapTools('<button type="button" class="btn pri" id="wex">' + P.ico('play', '#fff', 14) + 'Play the worked example</button>')) +
      '<div class="cbody">' + (e ? '<div class="figline"><span class="lab">#' + e.n + ' · ' + P.esc(e.kind) + ' · ' + P.esc((P.SEATS[e.seat] || {}).org || e.seat) + '</span><br>' + P.esc(e.text) + '</div><div class="gwrap" id="rpG"></div>' : '') +
      (n ? '<div class="lab" style="margin-top:14px;color:#051C2C">Not taken</div><p class="note">' + P.esc(notTaken.map(function (b) { return b.name; }).join(', ')) + '.</p>' : '') + '</div>';
    if (e && e.obj && P.O[e.obj]) {
      var spec = P.O[e.obj].type === 'bottleneck' ? P.webSpec() : P.chainSpec(e.obj);
      spec.cols.forEach(function (c) { c.nodes.forEach(function (nd) { if (nd.id === e.obj) nd.ring = 'red'; }); });
      spec.lens = function (nd) { return nd.id === e.obj || P.O[e.obj].type !== 'bottleneck' ? '' : (P.O[nd.id] && P.O[nd.id].type === 'bottleneck' ? 'fade' : ''); };
      P.graph(P.$('#rpG', main), spec);
      P.S.sel = e.obj;
    }
    function to(i) { P.S.replay = Math.max(1, Math.min(n, i)); P.save(); P.render(); }
    if (P.$('#wex', main)) P.$('#wex', main).addEventListener('click', function () { P.workedExample(); P.S.replay = 1; P.save(); P.render(); P.toast('Worked example written to the ledger: ' + P.ledger.length + ' entries'); });
    if (n) {
      P.$('#rp0', main).addEventListener('click', function () { to(at - 1); });
      P.$('#rp1', main).addEventListener('click', function () { to(at + 1); });
      P.$('#rpS', main).addEventListener('change', function () { to(+this.value); });
      P.$('#rpPlay', main).addEventListener('click', function () {
        var i = 1; clearInterval(P._play);
        P._play = setInterval(function () { if (i > n || location.hash !== '#learn') { clearInterval(P._play); return; } P.S.replay = i++; P.render(); }, 1100);
      });
    }
    P.bindCommon(main);
    P.viewDrawer = null;
  };

  /* ================= RFI, Annex A coverage, drawn ================= */
  var ANSWER = { 'RFI-2.1a': '#sense', 'RFI-2.1b': '#necks', 'RFI-2.1c': '#decide', 'RFI-2.1d': '#ledger', 'RFI-2.2b': '#map', 'RFI-2.2a': '#home', 'RFI-2.2c': '#sense', 'RFI-2.2d': '#bill-mlv', 'RFI-2.3': '#owners', 'RFI-2.2e': '#neck-961', 'RFI-QA09': '#data', 'RFI-QA04': '#bill-mlv', 'RFI-QA05': '#owners', 'RFI-QA07': '#sense', 'RFI-QA11': '#sense', 'RFI-QA13': '#decide', 'RFI-2.2f': '#people', 'RFI-QA02': '#map', 'RFI-QA03': '#obj-16', 'RFI-QA10': '#home' };
  V.rfi = function (main) {
    var R = P.D.rfi, it = R.items, RT = window.REDTEAM || null;
    if (P._rfiRead !== 'nov' && P._rfiRead !== 'rt') P._rfiRead = RT ? 'rt' : 'nov';
    var useRT = !!RT;
    function st(i) { if (useRT && RT.A[i.key]) { var s0 = RT.A[i.key].status; return /Not testable/.test(s0) ? 'Not testable on a seat' : s0; } return i.status; }
    var stCls = { 'Built': 'canada', 'Partial': 'middle_power', 'Gap': 'unknown', 'Not testable on a seat': 'none' };
    function nd(i) { var s0 = st(i); return { id: 'rfi:' + i.key, label: i.requirement, sub: i.key.replace('RFI-', '') + ' · ' + s0, subRed: s0 === 'Gap', cls: stCls[s0] || 'unknown', icon: 'doc', ring: s0 === 'Gap' ? 'red' : null }; }
    var g21 = it.filter(function (i) { return /2\.1|2\.3/.test(i.key); }), g22 = it.filter(function (i) { return /2\.2/.test(i.key); }), qa = it.filter(function (i) { return /QA/.test(i.key); });
    var cols = [{ head: 'RFI ' + R.rfi, nodes: [{ id: 'rfi:root', label: 'DND RFI ' + R.rfi + ', Annex A', cls: 'none', icon: 'agency', big: true }] },
      { head: 'Section', nodes: [{ id: 'rfi:s21', label: 's.2.1 The loop', cls: 'none', icon: 'learn' }, { id: 'rfi:s22', label: 's.2.2 Capabilities', cls: 'none', icon: 'layers' }, { id: 'rfi:sqa', label: 'Questions QA01 to QA22', cls: 'none', icon: 'doc' }] },
      { head: 's.2.1 and s.2.2', nodes: g21.concat(g22).map(nd) }, { head: 'QA01 to QA11', nodes: qa.slice(0, 11).map(nd) }, { head: 'QA12 to QA22', nodes: qa.slice(11).map(nd) }];
    var edges = [{ a: 'rfi:root', b: 'rfi:s21', kind: 'n' }, { a: 'rfi:root', b: 'rfi:s22', kind: 'n' }, { a: 'rfi:root', b: 'rfi:sqa', kind: 'n' }];
    g21.forEach(function (i) { edges.push({ a: 'rfi:s21', b: 'rfi:' + i.key, kind: st(i) === 'Gap' ? 'rr' : 'n' }); });
    g22.forEach(function (i) { edges.push({ a: 'rfi:s22', b: 'rfi:' + i.key, kind: st(i) === 'Gap' ? 'rr' : 'n' }); });
    qa.slice(0, 11).forEach(function (i) { edges.push({ a: 'rfi:sqa', b: 'rfi:' + i.key, kind: st(i) === 'Gap' ? 'rr' : 'n' }); });
    var by = {}; it.forEach(function (i) { var s0 = st(i); by[s0] = (by[s0] || 0) + 1; });
    var lede = useRT
      ? 'A separate red-team agent scored this seat strictly on ' + P.date(RT.as_of) + ': <b>' + (by.Built || 0) + '</b> built, <b>' + (by.Partial || 0) + '</b> partial, <b style="color:#C8102E">' + (by.Gap || 0) + '</b> gaps, ' + (by['Not testable on a seat'] || 0) + ' not testable on a seat. Red rings are gaps. Click an item for the red team\u2019s evidence.'
      : 'The last recorded reading (' + P.date(R.as_of) + ', on the earlier seat): <b>' + (by.Partial || 0) + '</b> partial, <b style="color:#C8102E">' + (by.Gap || 0) + '</b> gaps, ' + (by['Not testable on a seat'] || 0) + ' not testable on a seat, ' + (by.Built || 0) + ' built. Red rings are gaps.';
    var bRows = '';
    if (RT && RT.B) {
      var rc = { 'Strong': '#2251FF', 'Some': '#8FB0FF', 'None': '#C8102E' };
      Object.keys(RT.B).forEach(function (k) { var b0 = RT.B[k], r0 = (b0.rating || '').split(/[ (]/)[0]; bRows += '<button type="button" class="bcat" data-bcat="' + P.esc(k) + '" style="--bc:' + (rc[r0] || '#8FB0FF') + '"><i></i><b>' + P.esc(k) + '</b><span>' + P.esc(b0.rating || '') + '</span></button>'; });
    }
    main.innerHTML = head(P.crumb('Work backwards', 'Against the RFI, Annex A and B'), 'Against DND RFI ' + R.rfi + ': ' + it.length + ' Annex A items', lede) +
      '<div class="cbody">' + 
      '<div class="gwrap" id="rfiG"></div>' +
      (bRows ? '<h3 class="sub">Annex B: what the evaluator asks the platform to see, by category</h3><p class="p">The red team\u2019s rating of how far Beta 0.5 lets a user see each Annex B category. Blue strong, pale some, red none. Click one for the evidence.</p><div class="bcats">' + bRows + '</div>' : '') +
      '<p class="foot">' + P.esc(R.limit) + ' Source: ' + P.esc(R.source) + (RT ? '. Red team: ' + P.esc(RT.note) : '') + '</p></div>';
    P.graph(P.$('#rfiG', main), { title: 'RFI coverage', cols: cols, edges: edges, rowH: 84, wrap: 26, onClick: function (id) { P._rfi = id.replace('rfi:', ''); P._bcat = null; P.S.sel = null; P.renderDrawer(); P.$$('svg .nd').forEach(function (g) { g.classList.toggle('sel', g.getAttribute('data-id') === id); }); } });
    P.$$('[data-read]', main).forEach(function (bt) { bt.addEventListener('click', function () { P._rfiRead = bt.getAttribute('data-read'); P.render(); }); });
    P.$$('[data-bcat]', main).forEach(function (bt) { bt.addEventListener('click', function () { P._bcat = bt.getAttribute('data-bcat'); P._rfi = null; P.renderDrawer(); P.$$('.bcat', main).forEach(function (x) { x.classList.toggle('on', x === bt); }); }); });
    P.bindCommon(main);
    P.viewDrawer = function () {
      if (P._bcat && RT && RT.B[P._bcat]) {
        var b1 = RT.B[P._bcat];
        return '<div class="dh"><div class="dtop">' + P.ico('layers', '#051C2C', 22) + '<span class="lab">Annex B</span></div><h2>' + P.esc(P._bcat) + '</h2><span class="ctl">' + P.esc(b1.rating || '') + ' · red team, ' + P.date(RT.as_of) + '</span></div><div class="db"><div class="ds"><h4>What the red team saw</h4><p class="p">' + P.esc(b1.evidence || '') + '</p></div></div>';
      }
      var i = it.filter(function (x) { return x.key === P._rfi; })[0];
      if (!i) return '<div class="dh"><div class="dtop">' + P.ico('doc', '#051C2C', 22) + '<span class="lab">Annex A</span></div><h2>Pick an item</h2></div><div class="db"><div class="ds"><p class="p">Each tile is one RFI requirement, filled by its status: blue built, pale partial, dashed gap, outlined not testable. Switch between the red team\u2019s reading of Beta 0.5 and the earlier seat\u2019s reading above the map.</p></div></div>';
      var ans = ANSWER[i.key], rt = RT && RT.A[i.key];
      return '<div class="dh"><div class="dtop">' + P.ico('doc', '#051C2C', 22) + '<span class="lab">' + P.esc(i.clause) + '</span></div><h2>' + P.esc(i.requirement) + '</h2><span class="ctl">' + P.esc(st(i)) + (useRT ? ' · red team, ' + P.date(RT.as_of) : ' · ' + P.date(i.date)) + '</span></div><div class="db">' +
        (rt ? '<div class="ds"><h4>Red team on Beta 0.5: ' + P.esc(rt.status) + '</h4><p class="p">' + P.esc(rt.evidence) + '</p></div>' : '') +
        (rt ? '' : '<div class="ds"><h4>Reading: ' + P.esc(i.status) + '</h4><p class="p">' + P.esc(i.basis || '') + '</p></div>') + '<div class="ds"><h4 style="color:#C8102E">What is missing</h4><p class="p">' + P.esc(i.gap || 'Nothing recorded') + '</p></div>' + (ans ? '<div class="ds"><h4>In Beta 0.5</h4><div class="nbrs"><button type="button" data-dgo="' + ans + '">' + P.ico('right', '#2251FF', 14) + '<span>Open the view that answers it</span></button></div></div>' : '') + '</div>';
    };
  };

})();
