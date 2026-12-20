/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 · capital line on any object (investor view, e.g. an infrastructure fund or pension seat).
   Data: claude/capital_gap_2030_20261219/pharos_feed.json (EV model, 19 Dec 2026): budget to a Q4 2030 first attempt, who pays at
   a 40% Government of Canada share, the stage gate, and the investment measures. Also the year-by-year backcast on library use cases. */
(function () {
  var P = window.P;
  function C() { return P.D.capital; }
  function bn(v) { return v >= 1000 ? 'C$' + (v / 1000).toFixed(1) + 'B' : 'C$' + Math.round(v) + 'M'; }
  /* map an object to the capital objective it draws on */
  function objectiveOf(o) {
    var id = o.id, n = (o.name || '').toLowerCase(), k = P.BILL_OF[id];
    if (o.type === 'occupation/crew' || (o.extra && o.extra.kind === 'people')) return 'people';
    if (o.type === 'bottleneck') return 'supply';
    if (id === 'sys:mlv' || /obj-mlv|medlift/i.test(id)) return '*';
    if (/spaceport|pad\b|launch site/.test(n)) return 'pad';
    if (/test (stand|complex|site)|hot-fire/.test(n)) return 'test';
    if (k === 'mlv' || o.type === 'company' && (P.candLines(id) || []).some(function (l) { return P.BILL_OF[l.obj] === 'mlv'; })) {
      var l = P.LINE[id] || (P.candLines(id) || [])[0], nn = ((l && l.name) || n).toLowerCase();
      var path = l ? l.id : '';
      if (/turbopump|engine|injector|chamber|nozzle|igniter|gas generator/.test(nn) || /^mlv-1\.1\.1/.test(path)) return 'engine';
      if (/powder|bearing|seal|superalloy/.test(nn)) return 'supply';
      return 'vehicle';
    }
    if (o.type === 'project' || o.type === 'programme' || o.type === 'government body') return null;
    return null;
  }
  P.capitalPanel = function (id) {
    var c = C(), o = P.O[id]; if (!c || !o) return '';
    var k = objectiveOf(o); if (!k) return '';
    var g = c.capital_gap, S = c.investment_decision_structure, R = c.results;
    var line = k === '*' ? { name: 'Whole programme', what: c.object, t2030: g.budget_total_CADm, committed: g.committed_CADm, vehicle: 'both' } : g.by_objective.filter(function (x) { return x.id === k; })[0];
    if (!line) return '';
    var gap = line.t2030 - (line.committed || 0);
    var co = line.vehicle === 'infra' ? 'InfraCo' : line.vehicle === 'vehicle' ? 'VehicleCo' : null;
    var src = g.sources_at_goc_40.filter(function (s) { return !co || s.into === co; });
    var now = S.stages[1], next = S.stages[2];
    var h = '<div class="ds"><h4>' + P.ico('money', '#051C2C', 13) + 'Capital line to the 2030 launch</h4>' +
      '<p class="p"><b>' + P.esc(line.name) + '</b>: ' + P.esc(line.what) + '. Budget to a Q4 2030 first attempt <b>' + bn(line.t2030) + '</b>' + (line.t2033 ? ' (' + bn(line.t2033) + ' on the 2033 path)' : '') + '; committed ' + bn(line.committed || 0) + '; <b class="red">gap ' + bn(gap) + '</b>.' + (k === '*' ? ' Range P10 ' + bn(g.p10_p50_p90_p99[0]) + ', P50 ' + bn(g.p10_p50_p90_p99[1]) + ', P90 ' + bn(g.p10_p50_p90_p99[2]) + '.' : '') + '</p>' +
      '<p class="p"><b>Who pays</b>' + (co ? ' (' + (co === 'InfraCo' ? 'the ground company: test complex, pad, factory' : 'the launcher company') + ')' : '') + ': ' + src.map(function (s) { return P.esc(s.name) + ' ' + bn(s.amount) + ' at ' + P.esc(s.terms); }).join('; ') + '. Government of Canada carries 40%.</p>' +
      '<p class="p"><b>Gate now</b>: stage ' + now.n + ', ' + P.esc(now.name) + ' (' + P.esc(now.when) + ', estimate ' + P.esc(now.est) + '). <b>Next gate</b>: ' + P.esc(next.gate) + ' (' + P.esc(next.when) + ').</p>' +
      '<p class="p"><b>What it earns</b>: priced as a toll at about C$' + Math.round(R.recommended.price) + 'M a flight for 8 anchor flights a year, private equity earns ' + Math.round(R.recommended.priv_irr * 100) + '% (MOIC ' + R.recommended.priv_moic.toFixed(1) + 'x). At Falcon 9 parity (C$95M) project NPV at FID is ' + bn(Math.abs(R.falcon_parity.npv)).replace('C$', '\u2212C$') + ', so outcome-based pricing is what makes it fundable.</p></div>';
    return h;
  };
  /* FID criteria on the objects they wait on; stage strip and waterfall on the programme only */
  var FIDON = { 'e:0921': [3], 'e:0746': [3], 'reg:sh-1': [3], 'e:0025': [4], 'line:mlv-3.2.2': [4] };
  P.fidPanel = function (id) {
    var c = C(); if (!c) return '';
    var S = c.investment_decision_structure, crit = S.fid_criteria, met = (P.S.fidMet || {});
    if (id === 'sys:mlv') {
      return '<div class="ds"><h4>' + P.ico('flag', '#051C2C', 13) + 'Stage gates to the 2030 launch</h4><ol class="vchain">' + S.stages.map(function (g) { return '<li><span class="vk">' + g.n + ' \u00b7 ' + P.esc(g.when) + '</span><span class="vv"><b>' + P.esc(g.name) + '</b>: ' + P.esc(g.gate) + '</span><span class="vn">' + P.esc(g.est) + ' \u00b7 ' + P.esc(g.who) + '</span></li>'; }).join('') + '</ol>' +
        '<p class="p"><b>Final investment decision waits on</b>: ' + crit.map(function (x, i) { return P.esc(x) + ' (' + (met[i] ? 'met' : 'open') + ')'; }).join('; ') + '.</p>' +
        '<p class="p"><b>Distribution order</b>: ' + S.waterfall_tiers.map(P.esc).join(', then ') + '.</p></div>';
    }
    var ix = FIDON[id]; if (!ix) return '';
    return '<div class="ds"><h4>' + P.ico('flag', '#C8102E', 13) + 'The 2030 launch\u2019s investment decision waits on you</h4>' + ix.map(function (i) { return '<p class="p"><b>' + P.esc(crit[i]) + '</b> \u00b7 ' + (met[i] ? 'met' : 'open') + '</p>'; }).join('') + '</div>';
  };
  /* backcast on a library use case */
  P.backcastHtml = function (u) {
    if (!u || !u.backcast || !u.backcast.length) return '';
    return '<div class="lab" style="margin-top:16px;color:#051C2C">' + P.ico('clock', '#051C2C', 14) + ' Working back from ' + u.backcast[u.backcast.length - 1].year + ': what has to happen each year</div><ol class="vchain bcast">' + u.backcast.map(function (s) { return '<li><span class="vk">' + s.year + '</span><span class="vv">' + P.esc(s.step) + '</span><span class="vn">' + P.esc(s.layer) + '</span></li>'; }).join('') + '</ol>';
  };
})();
