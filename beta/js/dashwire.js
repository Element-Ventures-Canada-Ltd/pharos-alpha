/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5.17: seat dashboards 1.1 dispatch pharos-dash-action; each action is written to the hash-chained ledger.
   A proposed decision names an approver on a different seat and waits there. */
(function () {
  'use strict';
  var P = window.P, LAB = { 'decision-proposed': 'proposed a decision', 'alert-assigned': 'assigned an alert', 'export': 'exported a view', 'subscribed': 'subscribed to a metric', 'unsubscribed': 'unsubscribed from a metric', 'query-run': 'ran a saved query' };
  window.addEventListener('pharos-dash-action', function (ev) {
    var d = ev.detail || {}, a = d.action; if (!a || !P.write) return;
    var seat = P.S.seat, set = P.seatSet ? P.seatSet() : [], approver = null;
    if (a === 'decision-proposed') { var others = set.filter(function (s) { return s !== seat; }); approver = others.length ? others[(others.indexOf(seat) + 1 + set.length) % others.length] || others[0] : null; }
    var rest = Object.keys(d).filter(function (k) { return k !== 'action' && k !== 'at'; }).map(function (k) { return k + ': ' + (typeof d[k] === 'object' ? JSON.stringify(d[k]) : d[k]); }).join('; ');
    var text = ((P.SEATS[seat] || {}).role || seat) + ' ' + (LAB[a] || a) + ' from the dashboard' + (rest ? ' (' + rest.slice(0, 240) + ')' : '') + (approver ? '. Awaits approval from ' + ((P.SEATS[approver] || {}).role || approver) + ' (a different seat approves).' : '.');
    try { P.write(a === 'decision-proposed' ? 'propose' : 'action', null, text, null, 'dashboard'); if (P.toast) P.toast('Written to the ledger'); } catch (e) { if (window.console) console.error(e); }
  });
})();
