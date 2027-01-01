/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5.12: seat dashboards (#dash, one per function seat, from the seat-dashboards thread)
   and the trade and complexity view (#trade, product space from the trade web 0.2 thread), plus a
   complexity line on every object that maps to a traded product class. */
(function () {
  var P = window.P, V = P.VIEWS;
  var CXSEAT = { fse: 'sci', fops: 'ops', flr: 'legal', ftc: 'trade', fhc: 'hum', fcap: 'cap', fgov: 'gov' };

  // ---- #dash: the function seat's own dashboard ----
  V.dash = function (main) {
    var seat = P.S.seat, s = P.SEATS[seat] || {};
    var fn = !!(window.PHAROS_DASH && window.PHAROS_DASH.SEATS.some(function (x) { return x.id === seat; }));
    var pick = window.PHAROS_DASH ? window.PHAROS_DASH.SEATS.map(function (x) {
      return '<button type="button" class="lnk" data-dseat="' + x.id + '">' + P.esc(x.role) + '</button> <span class="p s">in the style of ' + P.esc(x.tool) + '</span>';
    }).join('<br>') : '';
    main.innerHTML = P.head(P.crumb('Make sense', 'Dashboard'),
      fn ? 'Dashboard: ' + s.role : 'Dashboards by function seat',
      fn ? 'The answer and the recommended action first, then three parts that together cover the seat\u2019s question. Drawn in the idiom this seat already works in; every number is EV analysis on the registry, the bills and the capital model.'
         : 'Each function seat has its own dashboard. Sit in one to open it here, or read which dashboard tools earn a place beside PHAROS.', '') +
      '<div class="cbody"><div id="dashHost" class="dashhost"></div>' + (fn ? '' : '<div class="dpick"><h4>Sit in a function seat</h4><p class="p">' + pick + '</p></div>') + '</div>';
    P.bindCommon(main); P.viewDrawer = null;
    var host = main.querySelector('#dashHost');
    if (!window.PHAROS_DASH || !window.d3 || !window.EV) { host.innerHTML = '<p class="p">The dashboard library did not load.</p>'; return; }
    try { if (fn) window.PHAROS_DASH.mount(host, seat); else window.PHAROS_DASH.recommend(host); }
    catch (e) { host.innerHTML = '<p class="p">This dashboard could not be drawn (' + P.esc(e.message) + ').</p>'; if (window.console) console.error(e); }
    P.$$('[data-dseat]', main).forEach(function (b) { b.addEventListener('click', function () { P.S.seat = b.getAttribute('data-dseat'); P.save(); P.render(); }); });
  };

  // ---- #trade: product space and the bet builder, framed in the workspace ----
  V.trade = function (main) {
    var cx = CXSEAT[P.S.seat] || 'macro';
    try { localStorage.setItem('pharos-seat', cx); } catch (e) {}
    main.innerHTML = P.head(P.crumb('Make sense', 'Trade and complexity'), 'Where Canada can make what the bills need',
      'Every traded product placed by how often countries make it together with others (the product space). Canada\u2019s exports sit in blue; the bill classes Canada lacks are the bets. Pick a product to see the step distance, what a first plant does for the firm, the region and Canada, and who must be trained. Opens in your seat\u2019s order.', '') +
      '<div class="cbody"><iframe class="tradefr" src="trade/index.html" title="Product space and the bet builder" loading="lazy"></iframe>' +
      '<p class="p s">Atlas of Economic Complexity, Harvard Growth Lab (CC0). Complexity, distance and opportunity gain recomputed by EV with the Hidalgo\u2013Hausmann method (they match the Atlas at r = 0.93 for products, 0.95 for countries). Bet effects use EV planning rules (tier S): a first plant exports up to C$100M a year per class. <a href="trade/chain.html" target="_blank" rel="noopener">Supplier map by product</a></p></div>';
    P.bindCommon(main); P.viewDrawer = null;
  };

  // ---- complexity line on any object that maps to a traded class ----
  var CX = null, TW = null, FX = 1.3698;
  fetch('trade/complexity.json').then(function (r) { return r.json(); }).then(function (d) { CX = d; if (P.renderDrawer) try { P.renderDrawer(); } catch (e) {} }).catch(function () { CX = null; });
  fetch('trade_web.json').then(function (r) { return r.json(); }).then(function (d) { TW = d; }).catch(function () { TW = null; });
  function m(v) { return v >= 1000 ? 'C$' + (v / 1000).toFixed(1) + 'B' : v >= 1 ? 'C$' + Math.round(v) + 'M' : 'C$' + Math.round(v * 1000) + 'k'; }
  P.complexityLine = function (id) {
    if (!CX || !TW || !TW.obj_hs || !TW.obj_hs[id]) return '';
    var h4 = String(TW.obj_hs[id]).slice(0, 4), p = CX.products[h4];
    if (!p || !p.ca) return '';
    var ca = p.ca, M = CX.meta.canada, x = ca.x * FX, need = ca.need * FX, plant = Math.min(need, 100);
    var jobs = Math.round(plant / 0.33), reg = Math.round(jobs * 2);
    var lvl = p.pci >= 1 ? 'one of the more complex products in world trade' : p.pci >= 0 ? 'above the world average in complexity' : 'below the world average in complexity';
    var dist = ca.d <= 0.8 ? 'a short step' : ca.d <= 0.87 ? 'a medium step' : 'a long step';
    var near = (p.near || []).slice(0, 4).map(function (n) { return CX.products[n] ? CX.products[n].n : null; }).filter(Boolean);
    var body = ca.m
      ? 'Canada already exports this class competitively (' + m(x) + ' a year, comparative advantage ' + ca.rca.toFixed(2) + '). The call is to keep it Canadian-controlled and sell into the bills, not to build a new plant.'
      : 'Canada exports ' + m(x) + ' a year and needs <b>' + m(need) + '</b> more to hold a comparative advantage; from what Canada already makes it is ' + dist + ' (distance ' + ca.d.toFixed(2) + '). A first plant exporting ' + m(plant) + ' a year gives the firm about ' + m(plant * 0.15) + ' of operating profit, the region about ' + reg.toLocaleString('en-CA') + ' jobs with suppliers (' + jobs.toLocaleString('en-CA') + ' direct), and Canada +' + ca.eci_if.toFixed(3) + ' on its complexity index (rank ' + M.rank + ' of ' + M.of + ' today).';
    return '<div class="ds"><h4>' + P.ico('globe', '#051C2C', 13) + 'Complexity: can Canada make it?</h4>' +
      '<p class="p">Class HS ' + P.esc(h4) + ' (' + P.esc(p.n) + ') is ' + lvl + ' (index ' + p.pci.toFixed(2) + '; ' + p.ub + ' countries export it competitively).</p>' +
      '<p class="p">' + body + '</p>' +
      (near.length ? '<p class="p">Made alongside it, so a plant here shortens the step to: ' + P.esc(near.join(', ')) + '.</p>' : '') +
      '<p class="p"><a href="#trade">Open it in the product space</a></p>' +
      '<p class="p s">Atlas of Economic Complexity (CC0), recomputed by EV; plant, jobs and profit use EV planning rules (tier S): C$100M a year per first plant, C$0.33M output per direct job, one supplier job per direct job, 15% margin.</p></div>';
  };
  var tp = P.tradePanel;
  if (tp) P.tradePanel = function (id) { return tp.apply(this, arguments) + P.complexityLine(id); };
})();
