/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 · Learn, after AIPCon 12: the forecasts on record, scored when they resolve (Brier score), and a lessons bank
   built from every reason a seat gave for returning, dismissing or correcting. Forecasts: Canada defence demand radar, 19 Dec 2026. */
(function () {
  var P = window.P, V = P.VIEWS, base = V.learn;
  function qlab(q) { var y = Math.floor(q), k = Math.round((q - y) * 10); return 'Q' + k + ' ' + y; }
  var AGENT = 'Forecast resolver';
  var ASOF = '2026-12-19';
  /* evidence: notices bundled with the build, plus notices any seat brought in through Connect data (type notice, tender, award, call or regulation) */
  function notices() {
    var out = [], E = P.D.fc_evidence || { feeds: {} };
    Object.keys(E.feeds || {}).forEach(function (k) { (E.feeds[k].notices || []).forEach(function (n) { out.push({ title: n.title, date: n.date, source: n.source || k, feed: k }); }); });
    Object.keys(P.SEATS).forEach(function (seat) { (P.store.get('client-' + seat, []) || []).forEach(function (r) { if (/notice|tender|award|call|regulation|contract/i.test(r.type || '') && r.as_of) out.push({ title: r.name, date: r.as_of, source: r.source || 'Connect data', feed: 'Connect data (' + ((P.SEATS[seat] || {}).org || seat) + ')' }); }); });
    return out;
  }
  function hit(f, n) {
    var t = (n.title || '').toLowerCase(), T = f.test || {};
    if (!n.date || n.date < (T.from || ASOF) || n.date > T.closes) return false;
    return (T.any || []).some(function (w) { return t.indexOf(w.toLowerCase()) >= 0; }) && (T.all || []).every(function (w) { return t.indexOf(w.toLowerCase()) >= 0; });
  }
  P.resolveForecasts = function () {
    var F = P.D.forecasts || [], N = notices(), E = (P.D.fc_evidence || {}).feeds || {}, today = new Date().toISOString().slice(0, 10), R = {};
    F.forEach(function (f) {
      var T = f.test || {}, m = N.filter(function (n) { return hit(f, n); })[0], cov = (E[T.feed] || {}).covers_to;
      if (m) R[f.id] = { y: 1, n: m };
      else if (cov && cov >= T.closes && today > T.closes) R[f.id] = { y: 0, n: null, cov: cov };
    });
    var done = {}; P.ledger.forEach(function (e) { if (e.kind === 'outcome' && e.agent === AGENT && e.ref) done[e.ref] = 1; });
    var wrote = 0;
    F.forEach(function (f) { var r = R[f.id]; if (!r || done[f.id]) return;
      P.write('outcome', 'forecast', AGENT + ': "' + f.title + '" ' + (r.y ? 'happened. Evidence: "' + r.n.title + '", ' + r.n.source + ', ' + r.n.date + ' (' + r.n.feed + ')' : 'did not happen by ' + f.test.closes + '. ' + f.test.feed + ' covers to ' + r.cov + ' with no matching notice') + '. Forecast was ' + Math.round(f.p * 100) + '%.', f.id, AGENT); wrote++; });
    if (wrote) P.save();
    return R;
  };
  function handRecorded() { var h = {}; P.ledger.forEach(function (e) { if (e.kind === 'outcome' && e.ref && e.agent !== AGENT) h[e.ref] = e; }); return h; }
  V.learn = function (main) {
    base(main);
    var F = P.D.forecasts || [], R = P.resolveForecasts(), O = {}, H = handRecorded();
    Object.keys(R).forEach(function (k) { O[k] = R[k].y; });
    var res = F.filter(function (f) { return O[f.id] != null; });
    var brier = res.length ? res.reduce(function (a, f) { return a + Math.pow(f.p - O[f.id], 2); }, 0) / res.length : null;
    var lessons = P.ledger.filter(function (e) { return /return|dismiss|correct|reject/.test(e.kind) || /Reason:/.test(e.text || ''); }).slice(-8).reverse();
    var cap = P.S.fcAll ? F.length : 8;
    var sorted = F.slice().sort(function (a, b) { return a.q - b.q; });
    var h = '<div class="lab" style="margin-top:22px;color:#051C2C">' + P.ico('clock', '#051C2C', 14) + ' Forecasts on record \u00b7 ' + F.length + ' calls, scored as they resolve</div>' +
      '<p class="p">' + (brier == null ? 'None has resolved. Calls resolve themselves from evidence, never by hand: a notice dated inside the window that names the call marks it happened; a feed that covers the close date with no such notice marks it missed. The first window closes ' + P.date(sorted[0].test.closes) + '. Scored by the Brier score (0 is perfect, 0.25 is a coin toss).' : res.length + ' resolved from evidence, Brier score <b>' + brier.toFixed(3) + '</b> (0 is perfect, 0.25 is a coin toss).') + ' ' + P.esc((P.D.fc_evidence || {}).note || '') + ' <button type="button" class="lnk" data-dgo="#data">Bring a notice feed</button></p>' +
      '<ol class="bdec fcl">' + sorted.slice(0, cap).map(function (f) {
        var r = O[f.id];
        return '<li><div class="bgh"><b>' + P.esc(f.title) + '</b><span class="tk">' + Math.round(f.p * 100) + '% by ' + qlab(f.q) + '</span></div><p class="p">' + P.esc(f.buyer) + ' \u00b7 ' + P.esc(f.domain) + ' \u00b7 about ' + P.m(f.cad_m) + '. ' + P.esc(f.so) + '</p>' +
          '<p class="fcst">' + (r != null ? (r ? '<b>Happened</b>: ' + P.esc(R[f.id].n.title) + ' (' + P.esc(R[f.id].n.source) + ', ' + P.esc(R[f.id].n.date) + ')' : '<b>Did not happen</b> by ' + P.esc(f.test.closes)) + ' \u00b7 score ' + Math.pow(f.p - r, 2).toFixed(3) : 'Open \u00b7 resolves against <b>' + P.esc(f.test.feed) + '</b> by ' + P.esc(P.date(f.test.closes)) + ' \u00b7 looks for ' + P.esc(f.test.any.join(' or ')) + (f.test.all.length ? ' with ' + P.esc(f.test.all.join(', ')) : '')) + (H[f.id] ? ' \u00b7 an earlier hand-recorded outcome stays in the ledger, not scored' : '') + '</p></li>';
      }).join('') + '</ol>' + (F.length > cap ? '<button type="button" class="btn sm ghost" id="fcMore">Show all ' + F.length + '</button>' : '') +
      '<div class="lab" style="margin-top:22px;color:#051C2C">' + P.ico('learn', '#051C2C', 14) + ' Lessons bank: the reasons seats gave</div>' +
      (lessons.length ? '<ol class="bdec">' + lessons.map(function (e) { return '<li><p class="p"><b>' + P.esc((P.SEATS[e.seat] || {}).org || e.seat) + '</b> \u00b7 ' + P.esc(e.kind) + ' \u00b7 ' + P.date(e.t) + '<br>' + P.esc(e.text) + '</p></li>'; }).join('') + '</ol>' : '<p class="note">No reasons recorded yet. Every return, dismissal or correction with a reason lands here, so the next decision on the same object starts from it.</p>');
    h += '<div class="lab" style="margin-top:22px;color:#051C2C">' + P.ico('doc', '#051C2C', 14) + ' Versions of this build</div><ol class="vchain">' + (P.CHANGELOG || []).map(function (c) { return '<li><span class="vk">' + P.esc(c[0]) + '</span><span class="vv">' + P.esc(c[2]) + '</span><span class="vn">' + P.esc(c[1]) + '</span></li>'; }).join('') + '</ol>';
    var body = P.$('.cbody', main); if (body) body.insertAdjacentHTML('beforeend', h);
    P.$$('[data-dgo]', main).forEach(function (x) { x.addEventListener('click', function () { location.hash = x.getAttribute('data-dgo'); }); });
    var mo = P.$('#fcMore', main); if (mo) mo.addEventListener('click', function () { P.S.fcAll = true; P.save(); P.render(); });
  };
})();
