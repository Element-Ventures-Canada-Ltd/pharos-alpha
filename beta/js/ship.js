/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5.15: the defence demand radar and the C$22B call (#radar), the trade knowledge graph
   (#tgraph: country -> product class -> bill), the product complexity matrix (#pspace: complexity against
   Canada's distance, with the country complexity ladder) and the turbopump reference drawings (#tpref). */
(function () {
  'use strict';
  var P = window.P, V = P.VIEWS, d3 = window.d3;
  var BLOC = { canada: ['Canada', '#2251FF'], ally: ['Allies and middle powers', '#8FB0FF'], us: ['United States', '#8C1D2C'], adversary: ['Adversary states', '#B4533C'], other: ['Other partners', '#B3B3B3'], rest: ['Rest of world', '#D9D9D9'] };
  var ALLY = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH GB JP KR AU NZ SG IN UA'.split(' ');
  function ctlCol(c) { return c === 'CA' ? '#2251FF' : c === 'US' ? '#8C1D2C' : ALLY.indexOf(c) >= 0 ? '#8FB0FF' : c ? '#B4533C' : '#B3B3B3'; }
  function ctlName(c) { return c === 'CA' ? 'Canadian-controlled' : c === 'US' ? 'US-controlled' : ALLY.indexOf(c) >= 0 ? 'allied-controlled (' + c + ')' : c ? 'foreign-controlled (' + c + ')' : 'control undetermined'; }
  function m(v) { v = +v || 0; return v >= 1000 ? 'C$' + (v / 1000).toFixed(1) + 'B' : v >= 1 ? 'C$' + Math.round(v) + 'M' : 'C$' + Math.round(v * 1000) + 'k'; }
  function pct(v) { return Math.round(v * 100) + '%'; }
  var E = P.esc;
  var CACHE = {};
  function load(u) { if (!CACHE[u]) CACHE[u] = fetch(u).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }); return CACHE[u]; }
  var NAMES = null;
  function findId(name) {
    if (!NAMES) { NAMES = {}; P.D.objects.forEach(function (o) { if (o.type === 'company' && o.name) NAMES[o.name.toLowerCase()] = o.id; }); }
    var k = String(name || '').toLowerCase().trim();
    if (NAMES[k]) return NAMES[k];
    for (var n in NAMES) { if (k.length > 3 && (n.indexOf(k + ' ') === 0 || n === k)) return NAMES[n]; }
    return null;
  }
  function firm(name, c) {
    var id = findId(name), dot = '<i class="cdot" style="background:' + ctlCol(c) + '"></i>';
    return id ? '<button type="button" class="lnk" data-open="' + E(id) + '">' + dot + E(name) + '</button>' : '<span>' + dot + E(name) + '</span>';
  }
  function shell(main, crumb, title, dek, body) {
    main.innerHTML = P.head(crumb, title, dek, '') + '<div class="cbody shp"><div class="shp-main">' + body + '</div><aside class="shp-side" aria-live="polite"></aside></div>';
    P.bindCommon(main); P.viewDrawer = null;
  }
  function side(main, html) {
    var s = main.querySelector('.shp-side'); if (!s) return;
    s.innerHTML = html; if (s.scrollIntoView && s._seen) s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); s._seen = true;
    P.$$('[data-open]', s).forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-open'); P.S.sel = id; P.save(); P.openObj(id); }); });
    P.$$('[data-propose]', s).forEach(function (b) { b.addEventListener('click', function () { P.write('propose', b.getAttribute('data-obj') || null, b.getAttribute('data-propose'), b.getAttribute('data-ref') || null); P.toast('Proposed and written to the ledger'); b.disabled = true; b.textContent = 'Proposed'; }); });
    P.$$('[data-go]', s).forEach(function (b) { b.addEventListener('click', function () { P.go(b.getAttribute('data-go')); }); });
  }
  function fail(main, e) { var s = main.querySelector('.shp-main'); if (s) s.innerHTML = '<p class="p">This view could not load its data (' + E(e.message) + ').</p>'; }
  function svgEl(host, w, h) { return d3.select(host).append('svg').attr('viewBox', '0 0 ' + w + ' ' + h).attr('width', '100%').attr('role', 'img'); }
  function legend(items) { return '<p class="shp-leg">' + items.map(function (i) { return '<span><i class="cdot" style="background:' + i[1] + '"></i>' + E(i[0]) + '</span>'; }).join('') + '</p>'; }

  /* =================== #radar: defence demand radar and the C$22B call =================== */
  var SHORT = { 'Cyber and information security': 'Cyber', 'AI, data and software': 'AI, data, software', 'Air platforms and sustainment': 'Air platforms', 'Land vehicles and weapons': 'Land vehicles and weapons', 'Munitions and energetics': 'Munitions', 'Quantum and advanced materials': 'Quantum and materials', 'Naval platforms and sustainment': 'Naval platforms' };
  function sh(d) { return SHORT[d] || d; }
  function qtr(q) { var y = Math.floor(q), n = Math.round((q - y) * 10); return 'Q' + n + ' ' + y; }

  V.radar = function (main) {
    shell(main, P.crumb('Sense', 'Defence demand radar'), 'C$22B of defence awards must move to Canadian-controlled firms',
      'Loading the radar…', '<section class="shp-sec" id="rdCall"></section><section class="shp-sec" id="rdCal"></section><section class="shp-sec" id="rdDom"></section>');
    load('radar/data.json').then(function (D) { drawRadar(main, D); }).catch(function (e) { fail(main, e); });
  };
  function domainSide(main, D, name) {
    var d = D.domains.filter(function (x) { return x.domain === name; })[0]; if (!d) return;
    var p50 = d.forecast.reduce(function (a, f) { return a + f.p50; }, 0);
    var rc = D.recompetes.filter(function (r) { return (r.domains || []).indexOf(name) >= 0; }).slice(0, 6);
    side(main, '<div class="lab">Domain</div><h3>' + E(name) + '</h3><p class="p s">Buyer: ' + E(d.buyer) + '</p><p class="p">' + E(d.why) + '</p>' +
      '<p class="p">Canadian-controlled firms hold <b>' + pct(d.ca_share) + '</b> of the value awarded since FY2015. We forecast <b>' + m(p50) + '</b> of awards in FY2027-30 (middle case). ' +
      (d.ca_gap_2027_30 > 1 ? 'At the 70% target, <b>' + m(d.ca_gap_2027_30) + '</b> of it must move to Canadian-controlled firms.' : 'It already clears the 70% target; the call is to keep it Canadian.') + '</p>' +
      '<h4>Odds of at least one large award, by year</h4><p class="p">' + d.forecast.map(function (f) { return 'FY' + f.fy + ': C$100M+ ' + pct(f.p_100m) + ', C$1B+ ' + pct(f.p_1b); }).join('<br>') + '</p>' +
      '<h4>Who holds the work today</h4><p class="p">' + (d.top || []).slice(0, 6).map(function (t) { return firm(t.name, t.control) + ' ' + m(t.value) + ' · ' + ctlName(t.control); }).join('<br>') + '</p>' +
      (rc.length ? '<h4>Contracts ending and likely to recompete</h4><p class="p">' + rc.map(function (r) { return firm(r.vendor, r.control) + ' · ends FY' + r.end_fy + ' · ' + m(r.value) + ' · ' + pct(r.p_recompete) + ' likely to recompete'; }).join('<br>') + '</p>' : '') +
      '<p class="act"><button type="button" class="btn pri" data-propose="Capture plan proposed for ' + E(name) + ' (FY2027-30 middle case ' + m(p50) + ')" data-ref="radar">Propose a capture plan</button></p>');
  }
  function callSide(main, c) {
    side(main, '<div class="lab">Named call · ' + E(c[1]) + '</div><h3>' + E(c[5]) + '</h3><p class="p">Buyer: ' + E(c[0]) + '. Expected from <b>' + qtr(c[2]) + '</b>; our probability <b>' + pct(c[3]) + '</b>; estimated value <b>' + m(c[4]) + '</b>.</p><p class="p">' + E(c[6]) + '</p>' +
      '<p class="p s">Resolves from a dated CanadaBuys or programme notice; the forecast resolver scores it in Learn.</p>' +
      '<p class="act"><button type="button" class="btn pri" data-propose="Bid or team decision proposed: ' + E(c[5]) + ' (' + qtr(c[2]) + ', p ' + pct(c[3]) + ')" data-ref="radar">Propose a bid or team decision</button> <button type="button" class="btn" data-go="#learn">Forecasts in Learn</button></p>');
  }
  function drawRadar(main, D) {
    var W1 = D.w1.slice().sort(function (a, b) { return b.shift - a.shift; });
    var tot = W1.reduce(function (a, w) { return a + w.shift; }, 0);
    main.querySelector('.dek').innerHTML = 'We estimate <b>' + m(tot) + '</b> of 2027-2030 defence awards must move from foreign-controlled to Canadian-controlled firms for the Defence Industrial Strategy\u2019s 70% target to hold. ' + W1.slice(0, 3).map(function (w) { return E(sh(w.domain)).toLowerCase() + ' (' + m(w.shift) + ')'; }).join(', ') + ' carry almost all of it. Where it moves, the named calls that move it, and who holds the work today. Click anything.';
    // 1. the call
    var s1 = main.querySelector('#rdCall');
    s1.innerHTML = '<h2>Where the C$22B moves</h2><p class="p s">Bar: share of awarded value held by Canadian-controlled firms, FY2015-25, against the 70% target. Right: value that must move in FY2027-30. Named: the largest foreign-controlled holders today.</p>';
    var w = 900, rh = 70, h = W1.length * rh + 30, sv = svgEl(s1, w, h);
    var xs = d3.scaleLinear().domain([0, 1]).range([250, 540]), xm = d3.scaleLinear().domain([0, d3.max(W1, function (d) { return d.shift; })]).range([0, 230]);
    sv.append('line').attr('x1', xs(0.7)).attr('x2', xs(0.7)).attr('y1', 8).attr('y2', h - 4).attr('stroke', '#051C2C').attr('stroke-dasharray', '3 3');
    sv.append('text').attr('x', xs(0.7) + 4).attr('y', 16).attr('class', 'ax').text('70% target');
    var g = sv.selectAll('g.r').data(W1).enter().append('g').attr('class', 'r clk').attr('transform', function (d, i) { return 'translate(0,' + (24 + i * rh) + ')'; }).on('click', function (ev, d) { domainSide(main, D, d.domain); });
    g.append('text').attr('x', 0).attr('y', 14).attr('class', 'lbl').text(function (d) { return sh(d.domain); });
    g.append('rect').attr('x', xs(0)).attr('y', 4).attr('height', 14).attr('width', xs(1) - xs(0)).attr('fill', '#F2F2F2');
    g.append('rect').attr('x', xs(0)).attr('y', 4).attr('height', 14).attr('width', function (d) { return xs(d.ca_share) - xs(0); }).attr('fill', '#2251FF');
    g.append('rect').attr('x', function (d) { return xs(d.ca_share); }).attr('y', 4).attr('height', 14).attr('width', function (d) { return Math.max(0, xs(0.7) - xs(d.ca_share)); }).attr('fill', '#00A9F4').attr('opacity', 0.45);
    g.append('text').attr('x', function (d) { return xs(d.ca_share) - 4; }).attr('y', 15).attr('text-anchor', 'end').attr('class', 'vin').text(function (d) { return d.ca_share > 0.12 ? pct(d.ca_share) : ''; });
    g.append('rect').attr('x', 570).attr('y', 4).attr('height', 14).attr('width', function (d) { return Math.max(2, xm(d.shift)); }).attr('fill', '#051C2C');
    g.append('text').attr('x', function (d) { return 576 + Math.max(2, xm(d.shift)); }).attr('y', 15).attr('class', 'num').text(function (d) { return m(d.shift); });
    g.append('text').attr('x', 250).attr('y', 40).attr('class', 'sub').text(function (d) { return d.foreign.slice(0, 2).map(function (f) { return f.name + ' (' + f.control + ') ' + m(f.value); }).join(' · '); });
    // 2. calendar of named calls
    var s2 = main.querySelector('#rdCal');
    var calls = (typeof CALLS !== 'undefined' ? CALLS : []), evs = (typeof EVENTS !== 'undefined' ? EVENTS : []);
    var doms = []; calls.forEach(function (c) { if (doms.indexOf(c[1]) < 0) doms.push(c[1]); });
    var ev2 = calls.filter(function (c) { return c[3] >= 0.5; }).reduce(function (a, c) { return a + c[3] * c[4]; }, 0);
    s2.innerHTML = '<h2>The named calls that move it, 2027-2030</h2><p class="p s">' + calls.length + ' named calls and ' + evs.length + ' policy events. Circle size: estimated value; depth of colour: our probability. Calls we put at 50% or better carry <b>' + m(ev2) + '</b> of probability-weighted value. Click a call.</p>';
    var cw = 900, ch = 40 + doms.length * 40 + 40, sv2 = svgEl(s2, cw, ch);
    var xt = d3.scaleLinear().domain([2027, 2031]).range([230, cw - 20]), rr = d3.scaleSqrt().domain([0, d3.max(calls, function (c) { return c[4]; }) || 1]).range([3, 22]);
    [2027, 2028, 2029, 2030, 2031].forEach(function (y) { sv2.append('line').attr('x1', xt(y)).attr('x2', xt(y)).attr('y1', 20).attr('y2', ch - 10).attr('stroke', '#E6E6E6'); sv2.append('text').attr('x', xt(y) + 3).attr('y', 14).attr('class', 'ax').text(y); });
    sv2.append('text').attr('x', 0).attr('y', 38).attr('class', 'lbl').text('Policy events');
    sv2.selectAll('path.ev').data(evs).enter().append('path').attr('class', 'ev clk').attr('d', d3.symbol(d3.symbolDiamond, 60)).attr('transform', function (e) { return 'translate(' + xt(Math.min(2030.9, e[0])) + ',34)'; }).attr('fill', '#051C2C').attr('opacity', function (e) { return 0.3 + 0.7 * e[1]; })
      .on('click', function (ev, e) { side(main, '<div class="lab">Policy event</div><h3>' + E(e[2]) + '</h3><p class="p">Expected ' + qtr(e[0]) + '; our probability <b>' + pct(e[1]) + '</b>.</p><p class="p">' + E(e[3]) + '</p>'); }).append('title').text(function (e) { return e[2]; });
    doms.forEach(function (dname, i) {
      var y = 72 + i * 40;
      sv2.append('text').attr('x', 0).attr('y', y + 4).attr('class', 'lbl').text(dname);
      sv2.append('line').attr('x1', 230).attr('x2', cw - 20).attr('y1', y).attr('y2', y).attr('stroke', '#F2F2F2');
      var cs = calls.filter(function (c) { return c[1] === dname; });
      var gg = sv2.selectAll(null).data(cs).enter().append('g').attr('class', 'clk').attr('transform', function (c) { return 'translate(' + xt(Math.min(2030.9, c[2])) + ',' + y + ')'; }).on('click', function (ev, c) { callSide(main, c); });
      gg.append('circle').attr('r', function (c) { return rr(c[4]); }).attr('fill', '#2251FF').attr('fill-opacity', function (c) { return 0.15 + 0.7 * c[3]; }).attr('stroke', '#2251FF');
      gg.append('title').text(function (c) { return c[5] + ' · ' + m(c[4]) + ' · p ' + pct(c[3]); });
      gg.filter(function (c) { return c[4] >= 700; }).append('text').attr('x', function (c) { return rr(c[4]) + 3; }).attr('y', 4).attr('class', 'sub').text(function (c) { return c[5].length > 34 ? c[5].slice(0, 32) + '…' : c[5]; });
    });
    // 3. domain matrix
    var s3 = main.querySelector('#rdDom');
    s3.innerHTML = '<h2>Where the money is against who holds it</h2><p class="p s">Fourteen technology domains. Across: share held by Canadian-controlled firms. Up: FY2027-30 forecast awards (middle case, log scale). Size: value that must move at the 70% target. Click a domain for its incumbents and recompetes.</p>' + legend([['Below the 70% target', '#B4533C'], ['At or above it', '#2251FF']]);
    var mw = 900, mh = 420, sv3 = svgEl(s3, mw, mh);
    var dd = D.domains.map(function (d) { return { d: d, p50: d.forecast.reduce(function (a, f) { return a + f.p50; }, 0) }; });
    var xx = d3.scaleLinear().domain([0, 1]).range([60, mw - 30]), yy = d3.scaleLog().domain([Math.max(1, d3.min(dd, function (x) { return x.p50; }) * 0.7), d3.max(dd, function (x) { return x.p50; }) * 1.4]).range([mh - 40, 20]);
    var rs = d3.scaleSqrt().domain([0, d3.max(dd, function (x) { return x.d.ca_gap_2027_30 || 0; })]).range([5, 34]);
    sv3.append('g').attr('transform', 'translate(0,' + (mh - 40) + ')').attr('class', 'axg').call(d3.axisBottom(xx).ticks(5).tickFormat(d3.format('.0%')));
    sv3.append('g').attr('transform', 'translate(60,0)').attr('class', 'axg').call(d3.axisLeft(yy).ticks(4, '~s').tickFormat(function (v) { return m(v); }));
    sv3.append('line').attr('x1', xx(0.7)).attr('x2', xx(0.7)).attr('y1', 16).attr('y2', mh - 40).attr('stroke', '#051C2C').attr('stroke-dasharray', '3 3');
    var gd = sv3.selectAll('g.d').data(dd).enter().append('g').attr('class', 'clk').attr('transform', function (x) { return 'translate(' + xx(x.d.ca_share || 0) + ',' + yy(Math.max(yy.domain()[0], x.p50)) + ')'; }).on('click', function (ev, x) { domainSide(main, D, x.d.domain); });
    gd.append('circle').attr('r', function (x) { return rs(x.d.ca_gap_2027_30 || 0); }).attr('fill', function (x) { return (x.d.ca_share || 0) < 0.7 ? '#B4533C' : '#2251FF'; }).attr('fill-opacity', 0.25).attr('stroke', function (x) { return (x.d.ca_share || 0) < 0.7 ? '#B4533C' : '#2251FF'; });
    gd.append('text').attr('y', 4).attr('x', function (x) { return rs(x.d.ca_gap_2027_30 || 0) + 3; }).attr('class', 'sub').text(function (x) { return sh(x.d.domain); });
    s3.insertAdjacentHTML('beforeend', '<p class="p s">Source: Government of Canada proactive disclosure of contracts over C$10,000 (open.canada.ca), ' + P.n(D.meta.procurements) + ' procurements worth C$' + D.meta.value_b + 'B, ' + E(D.meta.fy_range) + '. Control is the ultimate parent\u2019s country. Forecasts are EV Monte Carlo estimates scaled by Defence Industrial Strategy multipliers (tier S). <button type="button" class="lnk" data-go="#radarfull">Open the full radar with capture workflows</button></p>');
    P.$$('[data-go]', s3).forEach(function (b) { b.addEventListener('click', function () { P.go(b.getAttribute('data-go')); }); });
    domainSide(main, D, W1[0].domain);
  }
  V.radarfull = function (main) {
    main.innerHTML = P.head(P.crumb('Sense', 'Defence demand radar'), 'The full radar: demand web, calendar and capture workflows', 'The radar as built from the contracts file, with its own capture workflows. <button type="button" class="lnk" data-go="#radar">Back to the C$22B call</button>', '') +
      '<div class="cbody"><iframe class="tradefr" src="radar/index.html" title="Canada defence demand radar 2027-2030" loading="lazy"></iframe></div>';
    P.bindCommon(main); P.viewDrawer = null;
  };

  /* =================== #tgraph: trade knowledge graph =================== */
  var BILLN = { mlv: 'MLV', escpp: 'ESCP-P', tundra: 'NordSpace Tundra', wayfinder: 'NordSpace Wayfinder' };
  V.tgraph = function (main) {
    var bill = P.S.tgBill || 'all';
    shell(main, P.crumb('Make sense', 'Trade knowledge graph'), 'Where the bills\u2019 traded inputs come from today', 'Loading the trade graph…',
      '<div class="dpick" role="group" aria-label="Bill">' + [['all', 'All four bills']].concat(Object.keys(BILLN).map(function (k) { return [k, BILLN[k]]; })).map(function (b) { return '<button type="button" class="btn sm' + (bill === b[0] ? ' pri' : '') + '" data-tgb="' + b[0] + '">' + E(b[1]) + '</button>'; }).join('') + '</div><section class="shp-sec" id="tgG"></section>');
    P.$$('[data-tgb]', main).forEach(function (b) { b.addEventListener('click', function () { P.S.tgBill = b.getAttribute('data-tgb'); P.save(); P.render(); }); });
    Promise.all([load('trade/trade_web.json'), load('trade/bridge.json'), load('trade/complexity.json')]).then(function (r) { drawTG(main, r[0], r[1], r[2], bill); }).catch(function (e) { fail(main, e); });
  };
  function drawTG(main, TW, BR, CX, bill) {
    var cls = [], flows = {}, nodes = [], links = [], idx = {};
    function node(id, name, kind, extra) { if (idx[id] == null) { idx[id] = nodes.length; nodes.push(Object.assign({ id: id, name: name, kind: kind }, extra || {})); } return idx[id]; }
    Object.keys(BR.hs4).forEach(function (h4) {
      var b = BR.hs4[h4], lines = (b.lines || []).filter(function (l) { return bill === 'all' || l.bill === bill; });
      if (!lines.length) return;
      var spend = lines.reduce(function (a, l) { return a + (l.yr || l.mid || 0); }, 0); if (spend <= 0) return;
      var sup = {}, tot = 0;
      (b.hs6 || []).forEach(function (h6) { var p = TW.products[h6]; if (!p) return; (p.sup || []).forEach(function (s) { sup[s.c] = (sup[s.c] || 0) + s.v; tot += s.v; }); if (p.sup_rest) { sup.ROW = (sup.ROW || 0) + p.sup_rest; tot += p.sup_rest; } });
      cls.push({ h4: h4, lines: lines, spend: spend, sup: sup, tot: tot, b: b });
    });
    // countries: keep the ones carrying at least 1.5% of the graph's flow, others go to rest of world
    var ctot = {}, gtot = 0;
    cls.forEach(function (c) { Object.keys(c.sup).forEach(function (k) { var f = c.tot ? c.spend * c.sup[k] / c.tot : 0; ctot[k] = (ctot[k] || 0) + f; gtot += f; }); if (!c.tot) { ctot.ROW = (ctot.ROW || 0) + c.spend; gtot += c.spend; } });
    var keep = Object.keys(ctot).filter(function (k) { return k !== 'ROW' && ctot[k] >= gtot * 0.015; });
    var bloc = { canada: 0, ally: 0, us: 0, adversary: 0, other: 0, rest: 0 };
    cls.forEach(function (c) {
      var nm = (CX.products[c.h4] || {}).n || (TW.products[(c.b.hs6 || [])[0]] || {}).name || 'HS ' + c.h4;
      var ci = node('h:' + c.h4, nm, 'class', { c: c });
      var add = function (k, f) {
        var kk = keep.indexOf(k) >= 0 ? k : 'ROW', cty = TW.countries[kk], bl = kk === 'ROW' ? 'rest' : (cty ? cty.bloc : 'other');
        bloc[bl] += f;
        var si = node('c:' + kk, kk === 'ROW' ? 'Rest of world' : (cty ? cty.name : kk), 'country', { bloc: bl, iso: kk });
        var key = si + '>' + ci; flows[key] = (flows[key] || 0) + f;
      };
      if (c.tot) Object.keys(c.sup).forEach(function (k) { add(k, c.spend * c.sup[k] / c.tot); }); else add('ROW', c.spend);
      var byb = {}; c.lines.forEach(function (l) { byb[l.bill] = (byb[l.bill] || 0) + (l.yr || l.mid || 0); });
      Object.keys(byb).forEach(function (bk) { var bi = node('b:' + bk, BILLN[bk] || bk, 'bill'); flows[ci + '>' + bi] = (flows[ci + '>' + bi] || 0) + byb[bk]; });
    });
    Object.keys(flows).forEach(function (k) { var p = k.split('>'); if (flows[k] > 0.001) links.push({ source: +p[0], target: +p[1], value: flows[k] }); });
    var all = Object.keys(bloc).reduce(function (a, k) { return a + bloc[k]; }, 0) || 1;
    main.querySelector('.dek').innerHTML = 'At today\u2019s import mix, the traded inputs in ' + (bill === 'all' ? 'the four bills' : E(BILLN[bill])) + ' would come <b>' + pct(bloc.us / all) + '</b> from the United States, <b>' + pct(bloc.ally / all) + '</b> from allies and middle powers, <b>' + pct(bloc.adversary / all) + '</b> from adversary states and <b>' + pct(bloc.canada / all) + '</b> from Canada\u2019s own exporters. ' + cls.length + ' product classes link ' + keep.length + ' named countries to the bills. Click a country, a product class or a bill.';
    var host = main.querySelector('#tgG');
    host.insertAdjacentHTML('beforeend', legend([['Canada', BLOC.canada[1]], ['Allies and middle powers', BLOC.ally[1]], ['United States', BLOC.us[1]], ['Adversary states', BLOC.adversary[1]], ['Other partners', BLOC.other[1]], ['Product class Canada already exports competitively', '#2251FF'], ['Product class Canada lacks', '#051C2C']]));
    var w = 980, h = Math.max(560, nodes.length * 20), sv = svgEl(host, w, h);
    var sk = d3.sankey().nodeId(function (d) { return d.index; }).nodeWidth(10).nodePadding(9).nodeAlign(d3.sankeyJustify).extent([[190, 8], [w - 170, h - 8]]);
    var G = sk({ nodes: nodes.map(function (d) { return Object.assign({}, d); }), links: links.map(function (d) { return Object.assign({}, d); }) });
    function ncol(d) { if (d.kind === 'country') return BLOC[d.bloc][1]; if (d.kind === 'class') { var p = CX.products[d.c.h4]; return p && p.ca && p.ca.m ? '#2251FF' : '#051C2C'; } return '#00A9F4'; }
    var lk = sv.append('g').attr('fill', 'none').selectAll('path').data(G.links).enter().append('path').attr('d', d3.sankeyLinkHorizontal())
      .attr('stroke', function (l) { return l.source.kind === 'country' ? BLOC[l.source.bloc][1] : '#9AA5B1'; }).attr('stroke-opacity', 0.35).attr('stroke-width', function (l) { return Math.max(1, l.width); });
    lk.append('title').text(function (l) { return l.source.name + ' \u2192 ' + l.target.name + ': ' + m(l.value) + ' a year'; });
    var nd = sv.append('g').selectAll('g').data(G.nodes).enter().append('g').attr('class', 'clk').on('click', function (ev, d) {
      lk.attr('stroke-opacity', function (l) { return l.source === d || l.target === d ? 0.7 : 0.08; });
      tgSide(main, d, G, TW, BR, CX);
    });
    nd.append('rect').attr('x', function (d) { return d.x0; }).attr('y', function (d) { return d.y0; }).attr('height', function (d) { return Math.max(1.5, d.y1 - d.y0); }).attr('width', function (d) { return d.x1 - d.x0; }).attr('fill', ncol);
    nd.append('text').attr('class', 'sub').attr('x', function (d) { return d.kind === 'country' ? d.x0 - 4 : d.x1 + 4; }).attr('y', function (d) { return (d.y0 + d.y1) / 2 + 3; }).attr('text-anchor', function (d) { return d.kind === 'country' ? 'end' : 'start'; })
      .text(function (d) { var t = d.name.length > 30 ? d.name.slice(0, 28) + '…' : d.name; return d.kind === 'class' && d.y1 - d.y0 < 4 ? '' : t; });
    nd.append('title').text(function (d) { return d.name + ': ' + m(d.value) + ' a year'; });
    host.insertAdjacentHTML('beforeend', '<p class="p s">Flow: each bill line\u2019s yearly spend (ESCP-P: whole programme) spread across countries by their share of world exports of that product class in 2024. Trade: Atlas of Economic Complexity, Harvard Growth Lab (CC0), HS 1992 six-digit, converted at the Bank of Canada 2024 average. The graph says where the money would go if the bills bought at today\u2019s mix; the bottleneck pages say what to do about it.</p>');
    var top = G.nodes.filter(function (d) { return d.kind === 'class'; }).sort(function (a, b) { return b.value - a.value; })[0];
    if (top) tgSide(main, top, G, TW, BR, CX);
  }
  function tgSide(main, d, G, TW, BR, CX) {
    if (d.kind === 'class') {
      var c = d.c, p = CX.products[c.h4] || {}, ca = p.ca || {}, tot = c.tot || 1;
      var sup = Object.keys(c.sup).sort(function (a, b) { return c.sup[b] - c.sup[a]; }).slice(0, 8);
      var adv = sup.reduce(function (a, k) { var t = TW.countries[k]; return a + (t && t.bloc === 'adversary' ? c.sup[k] : 0); }, 0);
      side(main, '<div class="lab">Product class · HS ' + E(c.h4) + '</div><h3>' + E(d.name) + '</h3>' +
        '<p class="p">The bills spend <b>' + m(c.spend) + '</b> a year on it across ' + c.lines.length + ' line' + (c.lines.length === 1 ? '' : 's') + '. ' + (p.pci != null ? 'Complexity index ' + p.pci.toFixed(2) + ' (' + p.ub + ' countries export it competitively). ' : '') +
        (ca.m ? 'Canada already exports it competitively (' + m(ca.x * 1.3698) + ' a year): the call is to keep it Canadian-controlled and sell into the bills.' : ca.d != null ? 'Canada exports ' + m((ca.x || 0) * 1.3698) + ' a year and is ' + (ca.d <= 0.8 ? 'a short' : ca.d <= 0.87 ? 'a medium' : 'a long') + ' step from making it competitively (distance ' + ca.d.toFixed(2) + ').' : '') + (adv / tot > 0.1 ? ' <b>' + pct(adv / tot) + '</b> of world supply comes from adversary states.' : '') + '</p>' +
        '<h4>Bill lines that buy it</h4><p class="p">' + c.lines.map(function (l) { var o = P.O[l.obj]; return (o ? '<button type="button" class="lnk" data-open="' + E(l.obj) + '">' + E(l.name) + '</button>' : E(l.name)) + ' · ' + E(BILLN[l.bill] || l.bill) + ' · ' + m(l.yr || l.mid) + ' a year'; }).join('<br>') + '</p>' +
        '<h4>Who exports it to the world</h4><p class="p">' + sup.map(function (k) { var t = TW.countries[k]; return '<i class="cdot" style="background:' + (k === 'ROW' ? BLOC.rest[1] : BLOC[t ? t.bloc : 'other'][1]) + '"></i>' + E(k === 'ROW' ? 'Rest of world' : t ? t.name : k) + ' ' + pct(c.sup[k] / tot); }).join('<br>') + '</p>' +
        '<p class="act"><button type="button" class="btn" data-go="#pspace">Place it in the complexity matrix</button></p>');
    } else if (d.kind === 'country') {
      var outs = d.sourceLinks.slice().sort(function (a, b) { return b.value - a.value; }).slice(0, 12);
      side(main, '<div class="lab">Country · ' + E(BLOC[d.bloc][0]) + '</div><h3>' + E(d.name) + '</h3><p class="p">At today\u2019s mix it would supply <b>' + m(d.value) + '</b> a year of the bills\u2019 traded inputs, across ' + d.sourceLinks.length + ' product classes.</p><h4>Largest classes</h4><p class="p">' + outs.map(function (l) { return E(l.target.name) + ' ' + m(l.value); }).join('<br>') + '</p>');
    } else {
      var ins = d.targetLinks.slice().sort(function (a, b) { return b.value - a.value; }).slice(0, 12);
      side(main, '<div class="lab">Bill</div><h3>' + E(d.name) + '</h3><p class="p"><b>' + m(d.value) + '</b> a year of traded inputs in this view, across ' + d.targetLinks.length + ' product classes.</p><h4>Largest classes</h4><p class="p">' + ins.map(function (l) { return E(l.source.name) + ' ' + m(l.value); }).join('<br>') + '</p><p class="act"><button type="button" class="btn" data-go="#bill-' + E(d.id.slice(2)) + '">Open the costed bill</button></p>');
    }
  }

  /* =================== #pspace: product complexity matrix and the country complexity ladder =================== */
  var PEERS = ['CAN', 'USA', 'JPN', 'KOR', 'DEU', 'GBR', 'FRA', 'ITA', 'SWE', 'NOR', 'FIN', 'AUS', 'NZL', 'CHN', 'IND', 'CHE', 'SGP', 'ISR', 'MEX', 'BRA'];
  V.pspace = function (main) {
    shell(main, P.crumb('Make sense', 'Product complexity matrix'), 'Which product classes Canada should build, partner on or buy', 'Loading the matrix…',
      '<section class="shp-sec" id="psM"></section><section class="shp-sec" id="psE"></section>');
    Promise.all([load('trade/complexity.json'), load('trade/bridge.json')]).then(function (r) { drawPS(main, r[0], r[1]); }).catch(function (e) { fail(main, e); });
  };
  function drawPS(main, CX, BR) {
    var codes = Object.keys(CX.products).filter(function (k) { var p = CX.products[k]; return p.ca && p.ca.d != null && p.pci != null; });
    var pts = codes.map(function (k) { var p = CX.products[k], b = BR.hs4[k]; return { k: k, p: p, bill: !!(b && b.lines && b.lines.length), b: b }; });
    var dmed = d3.median(pts, function (x) { return x.p.ca.d; });
    var billp = pts.filter(function (x) { return x.bill; });
    var q = { build: 0, partner: 0, buy: 0, keep: 0 };
    billp.forEach(function (x) { if (x.p.ca.m) q.keep++; else if (x.p.pci >= 0 && x.p.ca.d <= dmed) q.build++; else if (x.p.pci >= 0) q.partner++; else q.buy++; });
    var M = CX.meta.canada || {};
    main.querySelector('.dek').innerHTML = 'Every traded product class (' + P.n(pts.length) + ') placed by its complexity (up) and how far it sits from what Canada already makes (across). Of the ' + billp.length + ' classes the bills buy, Canada already exports <b>' + q.keep + '</b> competitively; <b>' + q.build + '</b> are complex and near enough to build; <b>' + q.partner + '</b> are complex but far, so partner; <b>' + q.buy + '</b> are simple enough to buy. Canada ranks <b>' + E(M.rank) + ' of ' + E(M.of) + '</b> on economic complexity. Scroll to zoom; click a class.';
    var host = main.querySelector('#psM');
    host.innerHTML = legend([['Canada exports it competitively', '#2251FF'], ['A class the bills buy', '#00A9F4'], ['Every other class', '#C9CED4']]);
    var w = 980, h = 560, sv = svgEl(host, w, h), pad = { l: 56, r: 20, t: 20, b: 40 };
    var xs = d3.scaleLinear().domain(d3.extent(pts, function (x) { return x.p.ca.d; })).nice().range([pad.l, w - pad.r]);
    var ys = d3.scaleLinear().domain(d3.extent(pts, function (x) { return x.p.pci; })).nice().range([h - pad.b, pad.t]);
    var rs = d3.scaleSqrt().domain([0, d3.max(pts, function (x) { return x.p.w || 0; })]).range([1.5, 11]);
    sv.append('defs').append('clipPath').attr('id', 'psclip').append('rect').attr('x', pad.l).attr('y', pad.t).attr('width', w - pad.l - pad.r).attr('height', h - pad.t - pad.b);
    var gx = sv.append('g').attr('class', 'axg').attr('transform', 'translate(0,' + (h - pad.b) + ')').call(d3.axisBottom(xs).ticks(6));
    var gy = sv.append('g').attr('class', 'axg').attr('transform', 'translate(' + pad.l + ',0)').call(d3.axisLeft(ys).ticks(6));
    sv.append('text').attr('class', 'ax').attr('x', w - pad.r).attr('y', h - 6).attr('text-anchor', 'end').text('Distance from what Canada already makes \u2192');
    sv.append('text').attr('class', 'ax').attr('x', pad.l + 4).attr('y', pad.t + 10).text('\u2191 Product complexity index');
    var plot = sv.append('g').attr('clip-path', 'url(#psclip)'), inner = plot.append('g');
    function quad(zx, zy) {
      inner.selectAll('.qd').remove();
      var X = zx || xs, Y = zy || ys;
      inner.insert('line', ':first-child').attr('class', 'qd').attr('x1', X(dmed)).attr('x2', X(dmed)).attr('y1', 0).attr('y2', h).attr('stroke', '#051C2C').attr('stroke-dasharray', '3 3');
      inner.insert('line', ':first-child').attr('class', 'qd').attr('x1', 0).attr('x2', w).attr('y1', Y(0)).attr('y2', Y(0)).attr('stroke', '#051C2C').attr('stroke-dasharray', '3 3');
    }
    sv.append('g').attr('class', 'qlab').selectAll('text').data([['Near and complex: build', pad.l + 70, pad.t + 40, 'start'], ['Far and complex: partner', w - pad.r - 8, pad.t + 40, 'end'], ['Near and simple: keep or buy', pad.l + 8, h - pad.b - 10, 'start'], ['Far and simple: buy', w - pad.r - 8, h - pad.b - 10, 'end']])
      .enter().append('text').attr('x', function (d) { return d[1]; }).attr('y', function (d) { return d[2]; }).attr('text-anchor', function (d) { return d[3]; }).attr('class', 'qt').text(function (d) { return d[0]; });
    pts.sort(function (a, b) { return (a.bill - b.bill) || ((a.p.ca.m ? 1 : 0) - (b.p.ca.m ? 1 : 0)); });
    var dots = inner.selectAll('circle.pt').data(pts).enter().append('circle').attr('class', 'pt clk').attr('cx', function (x) { return xs(x.p.ca.d); }).attr('cy', function (x) { return ys(x.p.pci); })
      .attr('r', function (x) { return x.bill ? Math.max(4, rs(x.p.w || 0)) : rs(x.p.w || 0); })
      .attr('fill', function (x) { return x.bill ? '#00A9F4' : x.p.ca.m ? '#2251FF' : '#C9CED4'; }).attr('fill-opacity', function (x) { return x.bill ? 0.9 : 0.55; })
      .attr('stroke', function (x) { return x.bill ? (x.p.ca.m ? '#2251FF' : '#051C2C') : 'none'; }).attr('stroke-width', 1.2)
      .on('click', function (ev, x) { dots.attr('stroke-width', function (y) { return y === x ? 3 : 1.2; }); psSide(main, x, CX); });
    dots.append('title').text(function (x) { return x.p.n + ' (HS ' + x.k + ')'; });
    var labs = inner.selectAll('text.pl').data(billp.filter(function (x) { return !x.p.ca.m; }).sort(function (a, b) { return (b.b.lines.length) - (a.b.lines.length); }).slice(0, 7)).enter().append('text').attr('class', 'sub pl')
      .attr('x', function (x) { return xs(x.p.ca.d) + 6; }).attr('y', function (x) { return ys(x.p.pci) + 3; }).text(function (x) { return x.p.n.length > 26 ? x.p.n.slice(0, 24) + '…' : x.p.n; });
    quad();
    sv.call(d3.zoom().scaleExtent([1, 8]).translateExtent([[0, 0], [w, h]]).on('zoom', function (ev) {
      var zx = ev.transform.rescaleX(xs), zy = ev.transform.rescaleY(ys);
      gx.call(d3.axisBottom(zx).ticks(6)); gy.call(d3.axisLeft(zy).ticks(6));
      dots.attr('cx', function (x) { return zx(x.p.ca.d); }).attr('cy', function (x) { return zy(x.p.pci); });
      labs.attr('x', function (x) { return zx(x.p.ca.d) + 6; }).attr('y', function (x) { return zy(x.p.pci) + 3; });
      quad(zx, zy);
    }));
    host.insertAdjacentHTML('beforeend', '<p class="p s">Complexity and distance recomputed by EV with the Hidalgo\u2013Hausmann method of reflections on the Atlas of Economic Complexity (Harvard Growth Lab, CC0); they match the Atlas at r = 0.93 for products and 0.95 for countries. Dividing lines: complexity zero (world average) and Canada\u2019s median distance. Size: world trade in the class. <button type="button" class="lnk" data-go="#trade">Open the full product space and bet builder</button></p>');
    // country complexity ladder
    var eh = main.querySelector('#psE'), C = CX.countries, isos = Object.keys(C).filter(function (k) { return C[k].eci != null; }).sort(function (a, b) { return C[b].eci - C[a].eci; });
    eh.innerHTML = '<h2>Economic complexity: where Canada sits among ' + isos.length + ' economies</h2><p class="p s">Each tick is a country, most complex on the left. Named: Canada, the United States, allies and middle powers, and the large emerging economies. Click a named country for its trend.</p>';
    var ew = 980, ehh = 150, se = svgEl(eh, ew, ehh), xe = d3.scaleLinear().domain([0, isos.length - 1]).range([20, ew - 20]), ye = d3.scaleLinear().domain(d3.extent(isos, function (k) { return C[k].eci; })).range([ehh - 30, 20]);
    se.append('path').attr('fill', 'none').attr('stroke', '#C9CED4').attr('d', d3.line().x(function (k, i) { return xe(i); }).y(function (k) { return ye(C[k].eci); })(isos));
    var named = isos.map(function (k, i) { return { k: k, i: i }; }).filter(function (x) { return PEERS.indexOf(x.k) >= 0; });
    var ge = se.selectAll('g.e').data(named).enter().append('g').attr('class', 'clk').attr('transform', function (x) { return 'translate(' + xe(x.i) + ',' + ye(C[x.k].eci) + ')'; })
      .on('click', function (ev, x) { var c = C[x.k], tr = c.atlas ? Object.keys(c.atlas).map(function (y) { return y + ': ' + (+c.atlas[y]).toFixed(2); }).join(' · ') : ''; side(main, '<div class="lab">Economy</div><h3>' + E(c.n) + '</h3><p class="p">Rank <b>' + (x.i + 1) + ' of ' + isos.length + '</b>; complexity index ' + c.eci.toFixed(2) + (c.eci14 != null ? ' (' + c.eci14.toFixed(2) + ' in 2014)' : '') + '; ' + c.div + ' products exported competitively.</p>' + (tr ? '<h4>Atlas index by year</h4><p class="p s">' + E(tr) + '</p>' : '')); });
    ge.append('circle').attr('r', function (x) { return x.k === 'CAN' ? 6 : 4; }).attr('fill', function (x) { return x.k === 'CAN' ? '#2251FF' : x.k === 'USA' ? '#8C1D2C' : x.k === 'CHN' ? '#B4533C' : '#8FB0FF'; });
    ge.append('text').attr('class', 'sub').attr('y', function (x, j) { return j % 2 ? 16 : -8; }).attr('text-anchor', 'middle').text(function (x) { return x.k; });
    var top = billp.filter(function (x) { return !x.p.ca.m && x.p.pci >= 0; }).sort(function (a, b) { return a.p.ca.d - b.p.ca.d; })[0];
    if (top) psSide(main, top, CX);
  }
  function psSide(main, x, CX) {
    var p = x.p, ca = p.ca, FX = 1.3698, need = ca.need * FX, plant = Math.min(need, 100);
    var call = ca.m ? 'Keep it Canadian-controlled' : p.pci >= 0 && ca.d <= 0.8 ? 'Build' : p.pci >= 0 ? 'Partner' : 'Buy';
    var near = (p.near || []).slice(0, 5).map(function (n) { return CX.products[n] ? CX.products[n].n : null; }).filter(Boolean);
    side(main, '<div class="lab">Product class · HS ' + E(x.k) + ' · ' + E(p.sec || '') + '</div><h3>' + E(p.n) + '</h3><p class="p"><b>' + call + '.</b> Complexity index ' + p.pci.toFixed(2) + ' (' + p.ub + ' countries export it competitively); distance from Canada\u2019s exports ' + ca.d.toFixed(2) + '.</p>' +
      '<p class="p">' + (ca.m ? 'Canada exports ' + m(ca.x * FX) + ' a year with a comparative advantage of ' + ca.rca.toFixed(2) + '.' : 'Canada exports ' + m(ca.x * FX) + ' a year and needs ' + m(need) + ' more for a comparative advantage. A first plant exporting ' + m(plant) + ' a year means about ' + P.n(Math.round(plant / 0.33)) + ' direct jobs, about ' + m(plant * 0.15) + ' of operating profit, and +' + ca.eci_if.toFixed(3) + ' on Canada\u2019s complexity index (EV planning rules, tier S).') + '</p>' +
      (x.bill ? '<h4>Bill lines that buy it</h4><p class="p">' + x.b.lines.map(function (l) { return (P.O[l.obj] ? '<button type="button" class="lnk" data-open="' + E(l.obj) + '">' + E(l.name) + '</button>' : E(l.name)) + ' · ' + E(BILLN[l.bill] || l.bill) + ' · ' + m(l.yr || l.mid) + ' a year'; }).join('<br>') + '</p>' : '') +
      (near.length ? '<h4>Made alongside it</h4><p class="p">' + E(near.join(', ')) + '</p>' : '') +
      '<p class="act"><button type="button" class="btn pri" data-propose="' + E(call) + ' proposed for HS ' + E(x.k) + ' ' + E(p.n) + '" data-ref="pspace">Propose: ' + E(call) + '</button></p>');
  }

  /* =================== #tpref: turbopump reference drawings =================== */
  var TPB = 'galaxy/data/reference/tp-mlv-ref/';
  V.tpref = function (main) {
    var mode = P.S.tpMode || 'viewer';
    main.innerHTML = P.head(P.crumb('Make sense', 'Turbopump reference drawings'), 'The medium-lift turbopump, part by part',
      'A company-neutral reference gas-generator turbopump at medium-lift scale, drawn from public sources: the 3D viewer and the drawing set (public draft, revision C). Each part number matches the turbopump lines in the MLV bill and the buy list. A reference for mapping the supply chain, not a design.', '') +
      '<div class="cbody"><div class="dpick" role="group" aria-label="View"><button type="button" class="btn sm' + (mode === 'viewer' ? ' pri' : '') + '" data-tpm="viewer">3D viewer</button><button type="button" class="btn sm' + (mode === 'drawing' ? ' pri' : '') + '" data-tpm="drawing">Drawing set</button><button type="button" class="btn sm" data-go="#buy">Buy list for these parts</button></div>' +
      '<iframe class="tradefr" src="' + TPB + (mode === 'drawing' ? 'tp-mlv-ref-drawing-set.html' : 'tp-mlv-ref-viewer.html') + '" title="Turbopump reference ' + (mode === 'drawing' ? 'drawing set' : '3D viewer') + '" loading="lazy"></iframe>' +
      '<p class="p s">TP-MLV-REF parts list v0.2.2 and drawing set rev C, from the public space-supply-chain-galaxy repository (Apache-2.0; 3D library under its own licence, see LICENSE-three.txt beside the files). Built from public data.</p></div>';
    P.$$('[data-tpm]', main).forEach(function (b) { b.addEventListener('click', function () { P.S.tpMode = b.getAttribute('data-tpm'); P.save(); P.render(); }); });
    P.bindCommon(main); P.viewDrawer = null;
  };
})();
