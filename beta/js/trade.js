/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.9 · trade dependencies on any bill line or part with a product class.
   Data: trade_web.json, built by EV from the Growth Lab at Harvard Atlas of Economic Complexity (HS92 6-digit, CC0), 2019 and 2024.
   Line-to-product mapping is EV analysis (tier S): a reading aid, not a customs ruling. */
(function () {
  var P = window.P, T = null;
  var BLOC = { canada: ['Canada', '#2251FF'], ally: ['Allies and middle powers', '#8FB0FF'], us: ['United States', '#8B1A1A'], adversary: ['Adversary states', '#1A1A1A'], other: ['Other', '#B3B3B3'] };
  fetch('trade_web.json').then(function (r) { return r.json(); }).then(function (d) { T = d; }).catch(function () { T = null; });
  function cn(c) { return ((T.countries[c] || {}).name || c).replace(/, .*$/, ''); }
  function m(v) { return v >= 1000 ? 'C$' + (v / 1000).toFixed(1) + 'B' : v >= 1 ? 'C$' + Math.round(v) + 'M' : 'C$' + (v * 1000).toFixed(0) + 'k'; }
  function bar(sh, w) {
    var x = 0, s = '<svg width="' + w + '" height="14" role="img" aria-label="Import shares by bloc">';
    ['canada', 'ally', 'us', 'adversary', 'other'].forEach(function (k) { var v = sh[k] || 0; if (v <= 0) return; s += '<rect x="' + (x * w).toFixed(1) + '" y="2" width="' + Math.max(1, v * w - 1).toFixed(1) + '" height="10" fill="' + BLOC[k][1] + '"><title>' + BLOC[k][0] + ': ' + Math.round(v * 100) + '%</title></rect>'; x += v; });
    return s + '</svg>';
  }
  P.tradePanel = function (id) {
    if (!T || !T.obj_hs) return '';
    var hs = T.obj_hs[id], p = hs && T.products[hs]; if (!p) return '';
    var sh = p.shares || {}, sh19 = p.shares19 || {};
    var named = ['us', 'adversary', 'ally', 'other'].filter(function (k) { return (sh[k] || 0) >= 0.01; }).map(function (k) { return BLOC[k][0] + ' ' + Math.round(sh[k] * 100) + '%' + (sh19[k] != null ? ' (' + Math.round(sh19[k] * 100) + '% in 2019)' : ''); }).join(', ');
    var up = (p.up || []).map(function (h) { return T.products[h] ? T.products[h].name : null; }).filter(Boolean);
    var w = p.world || {}, top = (w.top || []).slice(0, 5).map(function (t) { return cn(t.c) + ' ' + Math.round(t.s * 100) + '%'; }).join(', ');
    return '<div class="ds"><h4>' + P.ico('globe', '#051C2C', 13) + 'Trade: where Canada gets ' + P.esc(p.name.toLowerCase()) + '</h4>' +
      '<p class="p">Product class HS ' + P.esc(hs) + ' (' + P.esc(p.hs_name) + '). Canada imported <b>' + m(p.imp) + '</b> in 2024 (' + m(p.imp19) + ' in 2019) and exported ' + m(p.exp) + '.</p>' +
      bar(sh, 260) + '<p class="p">Imports by bloc: ' + P.esc(named) + '. Largest suppliers: ' + (p.sup || []).slice(0, 5).map(function (s) { return P.esc(cn(s.c)) + ' ' + m(s.v); }).join(', ') + '.</p>' +
      '<p class="p">World supply: ' + P.esc(top) + (p.ca_rank ? '; Canada ranks ' + p.ca_rank + ' (' + (p.ca_world_share * 100).toFixed(1) + '% of world exports)' : '') + '.' + (up.length ? ' Made from: ' + P.esc(up.join(', ')) + '.' : '') + '</p>' +
      '<p class="p s">Atlas of Economic Complexity (Harvard Growth Lab), HS92, CC0; line-to-product mapping is EV analysis, not a customs ruling.</p></div>';
  };
})();
