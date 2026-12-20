/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5.16: federation made visible. A "lives in" chip on every object and a strip naming the nodes
   behind the view. Demo only: in this Beta every node is read from one bundle in one browser; the strip says so.
   The working node protocol is part of PHAROS 1.0. */
(function () {
  'use strict';
  var P = window.P, E = P.esc;
  var NODES = [['EV registry', 'records', 'public records, tiered'], ['EV analysis and model', 'measures', 'scores, ranges, Build/Partner/Buy readings'], ['Federal contracts feed', 'records', 'open.canada.ca, contracts over C$10,000'], ['Harvard Atlas', 'records', 'trade and complexity, CC0'], ['Your own file or lake', 'nothing', 'stays on your device until you share it']];
  var DOT = { records: '#2251FF', measures: '#8FB0FF', nothing: '#B3B3B3' };
  P.homeNode = function (o) {
    var ms = o.measures || {}, l = o.layer || '', n = /model/i.test(l) ? 'EV analysis and model' : /analysis/i.test(l) ? 'EV analysis and model' : 'EV registry';
    var share = n === 'EV registry' ? 'records' : 'measures';
    return { n: n, share: share, extra: ms.dnd_n || ms.fed_other_n ? 'Federal contracts feed' : '' };
  };
  P.homeChip = function (o) {
    var h = P.homeNode(o);
    return '<p class="homechip" title="Demo: nothing is federated yet in this Beta; every node is read from one bundle."><i class="hd" style="background:' + DOT[h.share] + '"></i>Lives in <b>' + E(h.n) + '</b> node · shares ' + h.share + (h.extra ? ' · also reads <b>' + E(h.extra) + '</b>' : '') + '</p>';
  };
  function strip() {
    var main = P.$('#canvas'); if (!main || main.querySelector('.fedstrip')) return;
    var d = document.createElement('div'); d.className = 'fedstrip';
    d.innerHTML = '<span class="lab">Nodes behind this view</span>' + NODES.map(function (x) { return '<span class="fn" title="' + E(x[2]) + '"><i class="hd" style="background:' + DOT[x[1]] + '"></i>' + E(x[0]) + ' <small>' + E(x[1]) + '</small></span>'; }).join('') + '<span class="fnote">Demo: nothing is federated yet. <button type="button" class="lnk" data-fed>Connect data</button></span>';
    main.insertBefore(d, main.firstChild);
    var b = d.querySelector('[data-fed]'); if (b) b.addEventListener('click', function () { P.go('#data'); });
  }
  var r0 = P.render;
  P.render = function () { r0.apply(this, arguments); try { strip(); } catch (e) { if (window.console) console.error(e); } };
})();
