/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 start-up and global controls. */
(function () {
  'use strict';
  var P = window.P;
  function onFrameClick(e) {
    var t = e.target.closest('button, a');
    if (!t) return;
    if (t.id === 'brandHome') { P.S.sel = null; P.save(); P.go('#' + P.seatHome()); return; }
    if (t.id === 'openSearch') { P.openSearch(); return; }
    if (t.id === 'btnExport') { P.exportSheet(); return; }
    if (t.id === 'btnRoute') { P.actSheet('route', P.S.sel); return; }
    if (t.hasAttribute('data-launch')) { if (t.closest('#layer')) P.closeSheet(); P.S.launch = t.getAttribute('data-launch'); P.save(); P.render(); return; }
    if (t.hasAttribute('data-lang')) { if (t.closest('#layer')) P.closeSheet(); P.S.lang = t.getAttribute('data-lang'); P.save(); document.documentElement.lang = P.S.lang === 'fr' ? 'fr-CA' : 'en-CA'; P.render(); return; }
    if (t.hasAttribute('data-ptype')) { P.openSearch(t.getAttribute('data-ptype')); return; }
    if (t.hasAttribute('data-go')) { e.preventDefault(); var h = t.getAttribute('data-go'); if (/^#obj-|^#neck-/.test(h)) { var o = P.D.objects[+h.split('-')[1]]; if (o) P.S.sel = o.id; } else P.S.sel = null; P.save(); P.go(h); return; }
    if (t.tagName === 'A' && t.getAttribute('href') && t.getAttribute('href').charAt(0) === '#') { P.S.sel = null; P.save(); }
  }
  P.load(function () {
    ['bar', 'tabs', 'side', 'bnav', 'layer'].forEach(function (id) { document.getElementById(id).addEventListener('click', onFrameClick); });
    document.getElementById('bar').addEventListener('change', function (e) {
      if (e.target.id === 'seatSel') {
        var was = P.seat().org; P.S.seat = e.target.value; P.S.sel = null; P.save();
        P.toast('Seat: ' + P.seat().role + ', ' + P.seat().org);
        P.go('#' + P.seatHome());
        if (was) document.title = 'PHAROS Beta 0.5';
      }
    });
    window.addEventListener('hashchange', function () { var r = P.route(); P.S.sel = (r.v === 'obj' || r.v === 'neck') ? r.id : null; P._rfi = null; P._drawerMin = null; P.save(); P.render(); var m = document.getElementById('canvas'); if (m) m.scrollTop = 0; });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); P.openSearch(); }
      else if (e.key === 'Escape' && document.getElementById('layer').innerHTML) P.closeSheet();
      else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') && !document.getElementById('layer').innerHTML) { e.preventDefault(); P.openSearch(); }
    });
    var rt, lastW = window.innerWidth;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (Math.abs(window.innerWidth - lastW) > 40) { lastW = window.innerWidth; P.render(); } }, 200); });
    if (P.S.lang === 'fr') document.documentElement.lang = 'fr-CA';
    P.render();
  });
})();
