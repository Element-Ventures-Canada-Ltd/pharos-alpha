/* Handling: Commercial-in-Confidence · Element Ventures (Canada) Ltd. · INTERNAL
   PHAROS Beta 0.5.19: CFO board (#cfo) for the Capital and commercial seat. Capital to the Q4 2030 medium-launch first attempt:
   inputs (Government of Canada share, anchor flights, price, hurdle, lights-out factory) and outputs (returns, price that clears the hurdle,
   budget by objective, sensitivities, stage gates). Data: cfo.json from the capital gap model (EV model, tier S, 19 Dec 2026). */
(function () {
  'use strict';
  var P = window.P, V = P.VIEWS, d3 = window.d3, E = P.esc, DATA = null;
  var HOUSE = { goc: 0.4, flights: 6, price: 122, hurdle: 0.15, vancouver: false };
  var SHARES = [0.2, 0.3, 0.4, 0.5, 0.6], FLIGHTS = [0, 3, 6, 8], PRICES = [95, 110, 122, 135], HURDLES = [0.12, 0.15];
  function cur() { var s = P.S.cfo || {}; return Object.assign({}, HOUSE, s); }
  function setv(k, v) { P.S.cfo = Object.assign({}, P.S.cfo || {}); P.S.cfo[k] = v; P.save(); P.render(); }
  function bn(v) { v = +v; var a = Math.abs(v); return (v < 0 ? '\u2212' : '') + 'C$' + (a >= 1000 ? (a / 1000).toFixed(1) + 'B' : Math.round(a) + 'M'); }
  function pc(v) { return v == null ? 'no return' : (v * 100).toFixed(1) + '%'; }
  function btns(key, vals, v, fmt) { return vals.map(function (x) { return '<button type="button" class="btn sm' + (Math.abs(x - v) < 1e-9 ? ' pri' : '') + '" data-k="' + key + '" data-v="' + x + '">' + fmt(x) + '</button>'; }).join(' '); }

  V.cfo = function (main) {
    main.innerHTML = P.head(P.crumb('Decide', 'CFO board'), 'Loading the capital model\u2026', '', '') + '<div class="cbody" id="cfoB"></div>';
    P.bindCommon(main); P.viewDrawer = null;
    var go = function () { draw(main); };
    if (DATA) go(); else fetch('cfo.json').then(function (r) { return r.json(); }).then(function (d) { DATA = d; go(); }).catch(function (e) { main.querySelector('#cfoB').innerHTML = '<p class="p">The capital model could not load (' + E(e.message) + ').</p>'; });
  };

  function draw(main) {
    var D = DATA, c = cur(), key = c.goc + '|' + c.flights + '|' + c.price, g = D.grid[key] || {}, need = D.need[c.goc + '|' + c.flights + '|' + c.hurdle];
    var clears = g.eq != null && g.eq >= c.hurdle - 1e-9, van = D.van, vv = c.vancouver ? van.van : van.std;
    var head = 'At <b>C$' + c.price + 'M</b> a flight, <b>' + Math.round(c.goc * 100) + '%</b> of the capital from the Government of Canada and <b>' + c.flights + '</b> anchor flights a year, private equity earns <b>' + pc(g.eq) + '</b> against your <b>' + pc(c.hurdle) + '</b> hurdle: it ' + (clears ? 'clears it' : 'misses it') + (need ? '. The anchor price that clears the hurdle at these settings is <b>C$' + Math.round(need) + 'M</b>' : '') + '. Budget to a Q4 2030 first attempt: <b>' + bn(D.budget) + '</b> (P10 to P99 ' + bn(D.p[0]) + ' to ' + bn(D.p[3]) + ').';
    main.querySelector('h1').textContent = clears ? 'The 2030 launch clears your hurdle at these settings' : 'The 2030 launch misses your hurdle at these settings';
    var dek = main.querySelector('.dek') || main.querySelector('.chead').appendChild(document.createElement('p')); dek.className = 'dek'; dek.innerHTML = head;
    var rows = [['Equity IRR', pc(g.eq), g.eq != null && g.eq >= c.hurdle], ['Equity multiple', g.moic != null ? g.moic.toFixed(2) + 'x' : '\u2014', null], ['Debt service cover', g.dscr != null ? g.dscr.toFixed(2) + 'x (lender floor about 1.3, EV planning rule)' : '\u2014', g.dscr >= 1.3], ['Project NPV at the hurdle', bn(g.npv), g.npv >= 0], ['Project IRR', pc(g.pirr), null], ['Payback year', g.pay || 'beyond 2046', null], ['Return on invested capital', pc(g.roic), null], ['Private equity in', bn(g.ein), null]];
    var h = '<div class="cfogrid"><section><h2>Your inputs</h2>' +
      '<p class="s">House view, editable for your organisation.</p>' +
      '<div class="cfoin"><span class="lab">Government of Canada share</span>' + btns('goc', SHARES, c.goc, function (x) { return Math.round(x * 100) + '%'; }) + '</div>' +
      '<div class="cfoin"><span class="lab">Anchor flights a year</span>' + btns('flights', FLIGHTS, c.flights, function (x) { return x; }) + '</div>' +
      '<div class="cfoin"><span class="lab">Price per flight (C$M)</span>' + btns('price', PRICES, c.price, function (x) { return x; }) + '</div>' +
      '<div class="cfoin"><span class="lab">Hurdle rate</span>' + btns('hurdle', HURDLES, c.hurdle, function (x) { return Math.round(x * 100) + '%'; }) + '</div>' +
      '<div class="cfoin"><span class="lab">Vancouver lights-out factory</span><button type="button" class="btn sm' + (c.vancouver ? ' pri' : '') + '" data-k="vancouver" data-v="' + (c.vancouver ? 0 : 1) + '">' + (c.vancouver ? 'On' : 'Off') + '</button></div>' +
      '<p class="s">' + (c.vancouver ? 'With lights-out cells and a print farm: project IRR ' + pc(van.van.pirr) + ' against ' + pc(van.std.pirr) + ', price for a 15% equity return C$' + van.van.price15.toFixed(0) + 'M against C$' + van.std.price15.toFixed(0) + 'M, capex ' + bn(van.van.capex) + ' against ' + bn(van.std.capex) + ': it costs more to build and earns slightly less at the same price.' : 'Off: standard factory, project IRR ' + pc(van.std.pirr) + ', price for a 15% equity return C$' + van.std.price15.toFixed(0) + 'M. Switch on to see the Vancouver lights-out option.') + '</p>' +
      '<p class="act"><button type="button" class="btn" data-k="reset">Reset to house view</button> <button type="button" class="btn pri" id="cfoProp">Propose to the fund committee</button></p></section>' +
      '<section><h2>Results</h2>' + rows.map(function (r) { return '<div class="row"><i class="dot" style="background:' + (r[2] === true ? '#2251FF' : r[2] === false ? '#8C1D2C' : '#B3B3B3') + '"></i><div class="grow">' + E(r[0]) + '</div><b class="mono">' + E(String(r[1])) + '</b></div>'; }).join('') + '<p class="s">Blue clears its test, red misses it, grey has no test. Source: EV capital gap model, tier S, as at ' + E(D.as_at) + '; a modelled reading, not a forecast.</p>' + '<div id="cfoNeed"></div></section></div>' +
      '<section class="band"><h2>Budget to the first attempt, by objective</h2><div id="cfoObj"></div></section>' +
      '<section class="band"><h2>What moves the answer</h2><div id="cfoTor"></div></section>' +
      '<section class="band"><h2>Stage gates to final investment decision</h2><div id="cfoStg"></div></section>';
    main.querySelector('#cfoB').innerHTML = h;
    P.$$('[data-k]', main).forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.k; if (k === 'reset') { P.S.cfo = {}; P.save(); P.render(); } else setv(k, k === 'vancouver' ? !!+b.dataset.v : +b.dataset.v); }); });
    $('#cfoProp', main).addEventListener('click', function () { P.write('propose', null, 'Capital and commercial seat proposes to the fund committee: ' + Math.round(c.goc * 100) + '% Government of Canada share, ' + c.flights + ' anchor flights a year, C$' + c.price + 'M a flight, hurdle ' + pc(c.hurdle) + (c.vancouver ? ', Vancouver lights-out factory' : '') + '; equity IRR ' + pc(g.eq) + (clears ? ' (clears)' : ' (misses)') + '. Approval from a different seat.', null, 'cfo-board'); P.toast('Proposed and written to the ledger'); this.disabled = true; this.textContent = 'Proposed'; });
    // price needed by anchor flights, both hurdles
    var nh = main.querySelector('#cfoNeed'), W = 460, H = 170, svg = d3.select(nh).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('width', '100%').attr('role', 'img').attr('aria-label', 'Anchor price needed by anchor flights');
    var fx = d3.scaleLinear().domain([3, 8]).range([50, W - 20]), pr = HURDLES.map(function (hh) { return FLIGHTS.slice(1).map(function (f) { return [f, D.need[c.goc + '|' + f + '|' + hh]]; }); }), ally = d3.extent([].concat.apply([], pr), function (x) { return x[1]; }), fy = d3.scaleLinear().domain([Math.min(ally[0], c.price) * 0.9, Math.max(ally[1], c.price) * 1.05]).range([H - 28, 14]);
    svg.append('g').attr('transform', 'translate(0,' + (H - 28) + ')').attr('class', 'axg').call(d3.axisBottom(fx).tickValues([3, 6, 8])); svg.append('g').attr('transform', 'translate(50,0)').attr('class', 'axg').call(d3.axisLeft(fy).ticks(4));
    pr.forEach(function (ar, i) { svg.append('path').attr('fill', 'none').attr('stroke', i ? '#2251FF' : '#8FB0FF').attr('stroke-width', 2.4).attr('d', d3.line().x(function (x) { return fx(x[0]); }).y(function (x) { return fy(x[1]); })(ar)); svg.append('text').attr('x', fx(8) - 2).attr('y', fy(ar[2][1]) - 6).attr('text-anchor', 'end').attr('font-size', 11).attr('fill', i ? '#2251FF' : '#4D4D4D').text(Math.round(HURDLES[i] * 100) + '% hurdle'); });
    svg.append('line').attr('x1', 50).attr('x2', W - 20).attr('y1', fy(c.price)).attr('y2', fy(c.price)).attr('stroke', '#051C2C').attr('stroke-dasharray', '3 3'); svg.append('text').attr('x', 54).attr('y', fy(c.price) - 4).attr('font-size', 11).attr('fill', '#051C2C').text('your price C$' + c.price + 'M');
    nh.insertAdjacentHTML('afterbegin', '<h2 style="margin-top:14px">Anchor price needed to clear the hurdle, C$M a flight</h2>'); nh.insertAdjacentHTML('beforeend', '<p class="s">Across: anchor flights a year, at a ' + Math.round(c.goc * 100) + '% Government of Canada share. Where your price line sits above a curve, that hurdle is cleared.</p>');
    // budget by objective
    var ob = D.obj, ow = 900, oh = ob.length * 38 + 10, mx = d3.max(ob, function (x) { return Math.max(x.t2030, x.t2033 || 0); }), os = d3.select(main.querySelector('#cfoObj')).append('svg').attr('viewBox', '0 0 ' + ow + ' ' + oh).attr('width', '100%').attr('role', 'img').attr('aria-label', 'Budget by objective'), xs = d3.scaleLinear().domain([0, mx]).range([0, 520]);
    ob.forEach(function (x, i) { var y = 4 + i * 38; os.append('text').attr('x', 0).attr('y', y + 18).attr('font-size', 14).attr('fill', '#051C2C').text(x.name.length > 30 ? x.name.slice(0, 28) + '\u2026' : x.name); os.append('rect').attr('x', 240).attr('y', y).attr('width', xs(x.t2030)).attr('height', 14).attr('fill', '#2251FF'); if (x.t2033) os.append('rect').attr('x', 240).attr('y', y + 16).attr('width', xs(x.t2033)).attr('height', 10).attr('fill', '#8FB0FF'); os.append('text').attr('x', 246 + xs(x.t2030)).attr('y', y + 12).attr('font-size', 13).attr('class', 'm').attr('fill', '#051C2C').text(bn(x.t2030) + (x.t2033 ? ' (2033 path ' + bn(x.t2033) + ')' : '') + (x.committed ? ', committed ' + bn(x.committed) : '')); });
    main.querySelector('#cfoObj').insertAdjacentHTML('beforeend', '<p class="s">Dark blue: Q4 2030 first attempt. Pale blue: the 2033 path. ' + bn(D.obj.reduce(function (a, x) { return a + (x.committed || 0); }, 0)) + ' is committed today.</p>');
    // tornado
    var tw = 900, th = D.tornado.length * 34 + 10, tm = d3.max(D.tornado, function (x) { return Math.max(x.up, -x.down); }), ts = d3.select(main.querySelector('#cfoTor')).append('svg').attr('viewBox', '0 0 ' + tw + ' ' + th).attr('width', '100%').attr('role', 'img').attr('aria-label', 'Sensitivity of project NPV'), tx = d3.scaleLinear().domain([-tm, tm]).range([300, 880]);
    D.tornado.slice().sort(function (a, b) { return (b.up - b.down) - (a.up - a.down); }).forEach(function (x, i) { var y = 4 + i * 34; ts.append('text').attr('x', 0).attr('y', y + 16).attr('font-size', 14).attr('fill', '#051C2C').text(x.name); ts.append('rect').attr('x', tx(Math.min(0, x.down))).attr('y', y).attr('width', Math.abs(tx(x.down) - tx(0))).attr('height', 20).attr('fill', '#8C1D2C'); ts.append('rect').attr('x', tx(0)).attr('y', y).attr('width', tx(x.up) - tx(0)).attr('height', 20).attr('fill', '#2251FF'); });
    ts.append('line').attr('x1', tx(0)).attr('x2', tx(0)).attr('y1', 0).attr('y2', th).attr('stroke', '#051C2C');
    main.querySelector('#cfoTor').insertAdjacentHTML('beforeend', '<p class="s">Change in project NPV (C$M) at the base case; blue is the upside setting, red the downside, in the order the label gives.</p>');
    // stage gates
    main.querySelector('#cfoStg').innerHTML = '<ol class="vchain">' + D.stages.map(function (s) { return '<li><span class="vk">' + s.n + ' \u00b7 ' + E(s.name) + ' \u00b7 ' + E(s.when) + '</span> ' + E(s.gate) + ' <span class="s">(' + E(s.est) + '; ' + E(s.money) + ')</span></li>'; }).join('') + '</ol>' + (D.fid.length ? '<p class="p"><b>Final investment decision waits on:</b> ' + D.fid.map(E).join('; ') + '.</p>' : '');
  }
  function $(s, r) { return (r || document).querySelector(s); }
})();
