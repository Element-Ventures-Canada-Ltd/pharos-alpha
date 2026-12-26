/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5.9 · function seats compared: five, six or seven seats, each a template any organisation takes up.
   After the R&R management structure (2020): its four leads and their workstreams map onto these seats. */
(function () {
  var P = window.P, V = P.VIEWS;
  var WHY = {
    fgov: 'R&R\u2019s project management and governance lead: gates, cost and schedule, decision rights.',
    fse: 'R&R\u2019s R&D, concept select, basis of design and FEED.',
    fops: 'R&R\u2019s feedstock and supply contracting, tendering, site, cost and schedule.',
    flr: 'R&R\u2019s regulatory process, governance framework and contracts.',
    ftc: 'R&R\u2019s external affairs, government advocacy, industry bodies, First Nations and partner relationships.',
    fhc: 'People and training; R&R\u2019s IP strategy.',
    fcap: 'R&R\u2019s capital raise (governments, strategics) and commercial structure, market mix, sales.'
  };
  var NOTE = {
    5: 'Your five. Capital and commercial work is split between operations (contracts, cost) and trade (partners); governance sits with the admin seat.',
    6: 'Your five plus capital and commercial, the seat an investor sits in. Governance sits with the admin seat.',
    7: 'Six plus governance and project management as its own seat, so the admin seat stays the portfolio view and gate decisions have a named owner. Chosen by Azon, 19 Dec 2026.'
  };
  V.seats = function (main) {
    var cur = P.S.seatSet || 7;
    var cols = [5, 6, 7].map(function (n) {
      return '<div class="scol' + (n === cur ? ' on' : '') + '"><h3>' + n + ' seats' + (n === cur ? ' <span class="tk">in use</span>' : '') + '</h3><p class="p s">' + P.esc(NOTE[n]) + '</p><ol class="slist">' +
        P.SEAT_SETS[n].map(function (k) {
          var s = P.SEATS[k], rail = (P.SEAT_TABS[k] || []).map(function (t) { return t[2]; }).join(' \u00b7 ');
          var added = n > 5 && P.SEAT_SETS[n - 1].indexOf(k) < 0;
          return '<li' + (added ? ' class="add"' : '') + '><button type="button" class="lnk" data-sit="' + k + '">' + P.esc(s.role) + '</button>' + (added ? ' <span class="tk">added</span>' : '') + '<span class="p s">' + P.esc(s.objective) + '</span><span class="rl2">Top rail: ' + P.esc(rail) + '</span><span class="p s why">' + P.esc(WHY[k] || '') + '</span></li>';
        }).join('') + '</ol>' + (n === cur ? '' : '<button type="button" class="btn sm" data-sset="' + n + '">Use ' + n + ' seats</button>') + '</div>';
    }).join('');
    main.innerHTML = P.head(P.crumb('Make sense', 'Seats'), 'Function seats: five, six or seven', 'Each seat is a template any organisation takes up, on top of the admin seat (portfolio) and the named seats (3 CSD, ADM(Mat), the prime, a supplier, a training fund). Click a seat to sit in it; its top rail and first screen change with it.', '') +
      '<div class="cbody"><div class="scols">' + cols + '</div></div>';
    P.bindCommon(main); P.viewDrawer = null;
    P.$$('[data-sset]', main).forEach(function (b) { b.addEventListener('click', function () { var n = +b.getAttribute('data-sset'); P.S.seatSet = n; P.write('setting', 'seats', P.seat().org + ' switches the function seats to ' + n + '.'); P.save(); P.toast(n + ' function seats in the seat picker'); P.render(); }); });
    P.$$('[data-sit]', main).forEach(function (b) { b.addEventListener('click', function () { P.S.seat = b.getAttribute('data-sit'); P.save(); location.hash = '#' + P.seatHome(); P.render(); }); });
  };
})();
