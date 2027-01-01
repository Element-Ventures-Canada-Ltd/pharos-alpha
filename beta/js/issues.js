/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5.11 · layout: left rail fixed (the loop), top rail the seven function seats, right rail the open issues of the
   entity in view, the middle where an issue is worked out (#issue). Issues are computed per entity from the rules, narrow points,
   people lines, control, capital and allied connections: CRC comes out at its own set; another entity gets its own. */
(function () {
  var P = window.P, V = P.VIEWS;
  var OKC = { canada: 1, middle_power: 1 };
  P.ENTITIES = [
    { id: 'portfolio', name: 'Whole portfolio (admin)', bills: ['mlv', 'escpp', 'tundra', 'wayfinder'] },
    { id: 'e:0023', name: 'Canada Rocket Company', bills: ['mlv'], roles: 'crcw' },
    { id: 'e:0098', name: 'NordSpace', bills: ['tundra', 'wayfinder'] },
    { id: 'e:0004', name: 'Telesat (ESCP-P prime)', bills: ['escpp'] },
    { id: 'e:0024', name: 'Reaction Dynamics', bills: ['mlv'], roles: 'rdw' },
    { id: 'e:0017', name: 'Burloak Technologies (supplier)', bills: [], supplier: true }
  ];
  function ent() { var id = P.S.entity || (P.S.seat === 'ceo' ? 'e:0017' : 'portfolio'); return P.ENTITIES.filter(function (e) { return e.id === id; })[0] || P.ENTITIES[0]; }
  P.entity = ent;
  function nm(o) { return ((o && o.name) || '').split(' (')[0]; }
  function yr(k, l) { return (l.mid || 0) * (P.perFlight(k) ? P.rate(k) : 1); }
  function rule(id) { return P.LINE_RULES.filter(function (r) { return r.id === id; })[0]; }
  function linesOf(e) {
    var L = [];
    if (e.supplier) { (P.candLines(e.id) || []).forEach(function (l) { var k = P.BILL_OF[l.obj]; if (k) L.push({ k: k, l: l }); }); return L; }
    e.bills.forEach(function (k) { var b = P.D.bills[k]; if (b) b.lines.filter(function (l) { return l.leaf; }).forEach(function (l) { L.push({ k: k, l: l }); }); });
    return L;
  }
  /* each issue: id, fn (owning function seat), title, status, value text, objs (named), route to work it, next step */
  P.issuesFor = function (e) {
    e = e || ent();
    var L = linesOf(e), out = [];
    var sum = function (A) { var a = 0, p = 0; A.forEach(function (x) { if (P.perFlight(x.k)) a += yr(x.k, x.l); else p += x.l.mid || 0; }); return (a ? P.m(a) + ' a year' : '') + (a && p ? ' and ' : '') + (p ? P.m(p) + ' of programme spend' : ''); };
    var tp = L.filter(function (x) { return /^mlv-1\.1\.1\.1\./.test(x.l.id) || /turbopump/i.test(x.l.name || ''); });
    var supF = L.filter(function (x) { return rule('control').test(x.l) === 'fail'; });
    var tpF = tp.filter(function (x) { return rule('control').test(x.l) !== 'pass' || rule('second').test(x.l) !== 'pass'; });
    if (tpF.length) out.push({ id: 'supply-tp', fn: 'fops', title: 'Turbopump supply and buying', status: 'fail', value: tpF.length + ' of ' + tp.length + ' turbopump lines lack a Canadian or allied source on record, ' + sum(tpF), objs: tpF.slice(0, 8).map(function (x) { return x.l.obj; }), go: 'buy', next: 'Send requests to the named Canadian and allied candidates; open a source search where none is named.' });
    else if (supF.length) out.push({ id: 'supply', fn: 'fops', title: 'Lines sourced from foreign control', status: 'fail', value: supF.length + ' lines, ' + sum(supF), objs: supF.slice(0, 8).map(function (x) { return x.l.obj; }), go: 'check', next: 'Hand each failing line to a seat with a fix.' });
    var bns = {}; L.forEach(function (x) { (P.gatesDirect(x.l.obj) || []).forEach(function (b) { bns[b.id || b] = 1; }); });
    var bnIds = Object.keys(bns).filter(function (b) { return P.O[b]; });
    var test = bnIds.filter(function (b) { return /test|hot|stand|qualif/i.test(P.O[b].name) && !/workforce|people|crew/i.test(P.O[b].name); });
    if (test.length) out.push({ id: 'test', fn: 'fse', title: 'Test site and hot-fire capacity', status: 'fail', value: test.length + ' narrow point' + (test.length > 1 ? 's' : '') + ' on test and qualification: ' + test.map(function (b) { return nm(P.O[b]); }).join(', '), objs: test, go: 'necks', next: 'Choose a Build, Partner or Buy course for the test capacity; the capital line carries C$380M for a test complex.' });
    var other = bnIds.filter(function (b) { return test.indexOf(b) < 0; });
    if (other.length) out.push({ id: 'necks', fn: 'fse', title: 'Where the chain narrows', status: 'fail', value: other.length + ' narrow points gate these lines: ' + other.slice(0, 4).map(function (b) { return nm(P.O[b]); }).join(', ') + (other.length > 4 ? ' and ' + (other.length - 4) + ' more' : ''), objs: other, go: 'necks', next: 'Take each to a course of action and a second seat for approval.' });
    var wait = L.filter(function (x) { return rule('qualified').test(x.l) === 'wait'; });
    if (wait.length) out.push({ id: 'evidence', fn: 'fgov', title: 'Hot-fire and qualification evidence', status: 'wait', value: wait.length + ' lines have named candidates but no first-article or hot-fire evidence on record', objs: wait.slice(0, 8).map(function (x) { return x.l.obj; }), go: 'check', next: 'Request proof from each candidate; evidence received moves the line to "meets".' });
    if (!e.supplier && e.bills.indexOf('mlv') >= 0) {
      var pl = (P.D.bills.mlv.people_lines || []).filter(function (p) { return p.criticality === 'CRITICAL'; });
      var short = pl.reduce(function (a, p) { return a + (p.short_2035_alloc || 0); }, 0);
      var hiring = e.roles ? (P.D.objects.filter(function (o) { return o.id.indexOf('reg:' + e.roles) === 0; }).length) : 0;
      out.push({ id: 'people', fn: 'fhc', title: 'Workforce and training', status: 'fail', value: pl.length + ' critical roles, ' + P.n(short) + ' people short nationally by 2035' + (hiring ? '; ' + hiring + ' roles posted by this firm' : ''), objs: pl.slice(0, 8).map(function (p) { return p.occupation; }), go: 'people', next: 'Fund training with simulation for the critical roles (34 instead of 48 months for propulsion engineers).' });
    }
    var usL = L.filter(function (x) { return x.l.cls === 'us'; });
    var ccs = {}; L.forEach(function (x) { (x.l.candidates || []).forEach(function (c) { if (P.O[c] && P.O[c].control_change) ccs[c] = 1; }); });
    if (usL.length || Object.keys(ccs).length) out.push({ id: 'export', fn: 'flr', title: 'Export control and ownership', status: 'fail', value: (usL.length ? usL.length + ' lines come from US-controlled sources (ITAR and export-permit exposure)' : '') + (usL.length && Object.keys(ccs).length ? '; ' : '') + (Object.keys(ccs).length ? Object.keys(ccs).map(function (c) { return nm(P.O[c]); }).join(', ') + ' changed control' : ''), objs: Object.keys(ccs).concat(usL.slice(0, 6).map(function (x) { return x.l.obj; })), go: 'owners', next: 'Check registrations and permits for each US-controlled line; read the Annex B FOCI answer for firms that changed control.' });
    if (P.D.capital && !e.supplier && e.bills.indexOf('mlv') >= 0) { var g = P.D.capital.capital_gap; out.push({ id: 'capital', fn: 'fcap', title: 'Capital to the 2030 launch', status: 'fail', value: P.m(g.budget_total_CADm) + ' needed to a Q4 2030 first attempt, ' + P.m(g.committed_CADm) + ' committed', objs: ['sys:mlv'], go: 'obj:sys:mlv', next: P.D.capital.investment_decision_structure.stages[2].gate + '.' }); }
    var sysIds = e.supplier ? [] : e.bills.map(function (k) { return P.D.bills[k].obj; });
    var br = (P.D.bridges || []).filter(function (b) { return b.path.some(function (p) { return sysIds.indexOf(p) >= 0 || L.some(function (x) { return x.l.obj === p; }); }); });
    if (br.length) out.push({ id: 'allied', fn: 'ftc', title: 'Allied markets and major projects', status: 'wait', value: br.length + ' named connections, e.g. ' + br[0].so_what.split('.')[0], objs: br.slice(0, 4).map(function (b) { return b.path[0]; }), go: 'library', next: br[0].action });
    return out;
  };
  function order(I) {
    var s = P.S.seat; return I.slice().sort(function (a, b) { return (b.fn === s) - (a.fn === s) || (a.status === 'fail' ? 0 : 1) - (b.status === 'fail' ? 0 : 1); });
  }
  function issueRow(x, i) {
    var seat = P.SEATS[x.fn] || {};
    return '<button type="button" class="iss' + (P.S.issue === x.id ? ' on' : '') + '" data-iss="' + x.id + '"><span class="in">' + (i + 1) + '</span><span class="ib"><b>' + P.esc(x.title) + '</b><span class="iv">' + P.esc(x.value) + '</span><span class="io"><i class="sw ' + (x.status === 'fail' ? 'f' : 'w') + '"></i>' + (x.status === 'fail' ? 'Open' : 'Waiting on evidence') + ' \u00b7 owner: ' + P.esc(seat.role || x.fn) + '</span></span></button>';
  }
  P.issuesPanel = function () {
    var e = ent(), I = order(P.issuesFor(e));
    var opts = P.ENTITIES.map(function (x) { return '<option value="' + x.id + '"' + (x.id === e.id ? ' selected' : '') + '>' + P.esc(x.name) + '</option>'; }).join('');
    return '<div class="dh"><div class="dtop">' + P.ico('flag', '#051C2C', 20) + '<span class="lab">Open issues</span></div><h2><label class="sr" for="entSel">Entity</label><select id="entSel" class="entsel">' + opts + '</select></h2><span class="ctl">The ' + Math.min(5, I.length) + ' critical issues of ' + I.length + ' open, ranked for ' + P.esc(P.seat().role) + '. Click one to work it out in the middle.</span></div><div class="db"><div class="ilist">' + I.slice(0, 5).map(issueRow).join('') + (I.length > 5 ? '<details class="imore"><summary>' + (I.length - 5) + ' more for this entity</summary>' + I.slice(5).map(function (x, i) { return issueRow(x, i + 5); }).join('') + '</details>' : '') + '</div></div>';
  };
  /* wrap the right rail: an object's record when one is picked, else the view's own panel, else the open issues */
  var baseHtml = P.drawerHtml;
  P.drawerHtml = function () {
    var o = P.S.sel && P.O[P.S.sel];
    if (o) { var cur = P.S.issue && P.issuesFor().filter(function (x) { return x.id === P.S.issue; })[0]; return (cur ? '<div class="pin"><button type="button" class="lnk" data-backiss="1">\u2190 ' + P.esc(cur.title) + '</button></div>' : '') + baseHtml(); }
    var h = baseHtml(); if (h) return h;
    return P.issuesPanel();
  };
  var baseBind = P.bindDrawer;
  P.bindDrawer = function (d) {
    if (baseBind) baseBind(d);
    var s = P.$('#entSel', d); if (s) s.addEventListener('change', function () { P.S.entity = s.value; P.S.issue = null; P.save(); P.write('setting', s.value, P.seat().org + ' views the open issues of ' + (P.ENTITIES.filter(function (x) { return x.id === s.value; })[0] || {}).name + '.'); P.render(); });
    P.$$('[data-iss]', d).forEach(function (b) { b.addEventListener('click', function () { P.S.issue = b.getAttribute('data-iss'); P.S.sel = null; P.save(); if (location.hash === '#issue') P.render(); else location.hash = '#issue'; }); });
    var bk = P.$('[data-backiss]', d); if (bk) bk.addEventListener('click', function () { P.S.sel = null; P.save(); if (location.hash === '#issue') P.render(); else location.hash = '#issue'; });
  };
  /* the middle: one issue worked out */
  V.issue = function (main) {
    var e = ent(), I = P.issuesFor(e), x = I.filter(function (z) { return z.id === P.S.issue; })[0] || order(I)[0];
    if (!x) { main.innerHTML = P.head(P.crumb('Decide', 'Issue'), 'No open issues for ' + P.esc(e.name), '', ''); P.bindCommon(main); P.viewDrawer = null; return; }
    P.S.issue = x.id;
    var seat = P.SEATS[x.fn] || {}, objs = x.objs.filter(function (id) { return P.O[id]; });
    var trail = P.ledger.filter(function (l) { return l.ref === 'issue:' + e.id + ':' + x.id; });
    var go = x.go.indexOf('obj:') === 0 ? '#obj-' + P.IDX[x.go.slice(4)] : '#' + x.go;
    main.innerHTML = P.head(P.crumb('Decide', P.esc(e.name)), P.esc(x.title), P.esc(x.value) + '. Owner: <b>' + P.esc(seat.role || x.fn) + '</b>.', '') +
      '<div class="cbody"><div id="issG" class="gwrap"></div>' +
      '<div class="lab" style="margin-top:14px;color:#051C2C">' + P.ico('rows', '#051C2C', 14) + ' Named in this issue</div><p class="p">' + objs.map(function (id) { return '<button type="button" class="lnk" data-sel="' + P.esc(id) + '">' + P.esc(nm(P.O[id])) + '</button>'; }).join(' \u00b7 ') + '</p>' +
      '<div class="lab" style="margin-top:14px;color:#051C2C">' + P.ico('decide', '#051C2C', 14) + ' Recommended next step</div><p class="p">' + P.esc(x.next) + '</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn pri" id="issProp"' + (P.may('propose') || P.may('request') ? '' : ' disabled') + '>' + P.ico('send', '#fff', 14) + 'Propose this step to ' + P.esc((P.SEATS[P.seat().approver] || {}).org || 'the approver') + '</button><button type="button" class="btn" data-go="' + go + '">Open the full working view</button></div>' +
      (trail.length ? '<div class="lab" style="margin-top:16px;color:#051C2C">' + P.ico('ledger', '#051C2C', 14) + ' What has been done on it</div><ol class="bdec">' + trail.map(function (t) { return '<li><p class="p">' + P.esc(t.text) + ' <span class="p s">' + P.date(t.t) + '</span></p></li>'; }).join('') + '</ol>' : '') +
      '<p class="foot">Issues are computed for each entity from the portfolio rules, narrow points, people lines, ownership and control, the capital line and allied connections; the function tab you sit in puts its own issues first.</p></div>';
    P.bindCommon(main); P.viewDrawer = null;
    P.$$('[data-sel]', main).forEach(function (b) { b.addEventListener('click', function () { P.select(b.getAttribute('data-sel')); }); });
    P.$$('[data-go]', main).forEach(function (b) { b.addEventListener('click', function () { location.hash = b.getAttribute('data-go'); }); });
    P.$('#issProp', main).addEventListener('click', function () {
      P.sheet('<div class="lab">Propose</div><h3>' + P.esc(x.title) + '</h3><p class="say">' + P.esc(x.next) + '</p><label class="p" for="issWhy">Your reason</label><textarea id="issWhy" rows="3" style="width:100%"></textarea><div class="row" style="display:flex;gap:8px;margin-top:10px"><button type="button" class="btn pri" id="issGo">Propose</button><button type="button" class="btn ghost" data-close>Cancel</button></div>', function (sh) {
        P.$('#issGo', sh).addEventListener('click', function () { var t = P.$('#issWhy', sh), why = t.value.trim(); if (!why) { t.setAttribute('aria-invalid', 'true'); t.focus(); return; }
          P.write('propose', objs[0] || e.id, P.seat().org + ' (' + P.seat().role + ') proposes for ' + e.name + ', ' + x.title + ': ' + x.next + ' Reason: ' + why, 'issue:' + e.id + ':' + x.id); P.save(); P.closeSheet(); P.toast('Proposed; written to the ledger'); P.render(); });
      });
    });
    var sys = e.supplier ? [e.id] : e.bills.map(function (k) { return P.D.bills[k].obj; });
    var ed = []; objs.forEach(function (o) { sys.forEach(function (s) { ed.push({ a: o, b: s, kind: x.status === 'fail' ? 'r' : 'c' }); }); });
    P.graph(P.$('#issG', main), { title: x.title, cols: [{ head: 'Named in this issue', nodes: objs.slice(0, 12).map(function (id) { return P.node(P.O[id]); }) }, { head: e.supplier ? 'This firm' : 'What it holds up', nodes: sys.filter(function (s) { return P.O[s]; }).map(function (s) { return P.node(P.O[s], { big: true }); }) }], edges: ed });
  };
})();
