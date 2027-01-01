/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 · use-case library (saved views on the one ontology, never a front door).
   Data: claude/major_projects_library_20261219 (Major Projects Office, Timmins SEZ draft, BOREALIS), merged 19 Dec 2026.
   Any object shows the saved use cases it sits in and the named connections that run through it. */
(function () {
  var P = window.P, V = P.VIEWS;
  function nm(id) { var o = P.O[id]; return o ? (o.name || id).split(' (')[0] : id; }
  function lib() { return P.D.library || []; }
  function ucById(id) { return lib().filter(function (u) { return u.id === id; })[0]; }
  function members(u) {
    var m = {}; (u.roots || []).forEach(function (r) { m[r] = 1; (P.out[r] || []).forEach(function (l) { m[l.to] = 1; }); (P.inn[r] || []).forEach(function (l) { m[l.from] = 1; }); });
    return m;
  }
  var MEM = null;
  function memOf(id) {
    if (!MEM) { MEM = {}; lib().forEach(function (u) { MEM[u.id] = members(u); }); }
    return lib().filter(function (u) { return MEM[u.id][id] || (u.bill && P.BILL_OF[id] === u.bill); });
  }
  P.useCasesOf = memOf;
  P.bridgesOf = function (id) { return (P.D.bridges || []).filter(function (b) { return b.path.indexOf(id) >= 0; }); };
  function goal(k) { return (P.D.goals || {})[k] || ''; }
  function act(b) { var i = b.action.indexOf(':'); return { k: b.action.slice(0, i), t: b.action.slice(i + 1) }; }
  function pathHtml(b) { return b.path.map(function (p) { return P.O[p] ? '<button type="button" class="lnk" data-sel="' + P.esc(p) + '">' + P.esc(nm(p)) + '</button>' : P.esc(p); }).join(' <span class="arw">\u2192</span> '); }
  function linked(a, b) { return (P.out[a] || []).some(function (l) { return l.to === b; }) || (P.out[b] || []).some(function (l) { return l.to === a; }); }
  P.bridgeBacking = function (b) {
    var steps = [], n = 0; for (var i = 1; i < b.path.length; i++) { var x = b.path[i - 1], y = b.path[i], ok = !!(P.O[x] && P.O[y] && linked(x, y)); if (ok) n++; steps.push({ a: x, b: y, ok: ok }); }
    return { n: n, of: steps.length, steps: steps };
  };
  function backingHtml(b) {
    var k = P.bridgeBacking(b), miss = k.steps.filter(function (s) { return !s.ok; });
    return '<p class="p s">' + (k.n === k.of ? 'Every step of this path is a stated link in the registry.' : k.n ? k.n + ' of ' + k.of + ' steps are stated links in the registry; ' + miss.map(function (s) { return P.esc(nm(s.a)) + ' \u2192 ' + P.esc(nm(s.b)); }).join(', ') + ' ' + (miss.length > 1 ? 'are' : 'is') + ' EV judgement until a record backs ' + (miss.length > 1 ? 'them' : 'it') + '.' : 'No step is a stated link in the registry yet: this connection is EV judgement (grade ' + P.esc(b.grade || 'I') + ').') + '</p>';
  }
  function bridgeHtml(b, i) {
    var done = (P.S.libProp || {})[b.id], a = act(b);
    return '<li class="brg"><div class="bgh"><b>' + P.esc(b.use_cases.map(function (u) { var x = ucById(u); return x ? x.name.split(' (')[0] : u; }).join(' \u2192 ')) + '</b><span class="tk">' + P.esc(b.goal) + ' goal</span></div>' +
      '<p class="p vpath">' + pathHtml(b) + '</p><p class="p">' + P.esc(b.so_what) + '</p>' + backingHtml(b) + '<p class="p"><b>' + P.esc(a.k) + ':</b>' + P.esc(a.t) + '</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-brdraw="' + i + '">' + P.ico('layers', '#051C2C', 13) + 'Draw this path</button>' +
      (done ? '<span class="p s">Proposed by ' + P.esc(done.org) + ' \u00b7 ' + P.date(done.at) + '</span>' : '<button type="button" class="btn sm pri" data-brprop="' + i + '"' + (P.may('request') || P.may('approve') ? '' : ' disabled') + '>' + P.ico('send', '#fff', 13) + 'Propose this action</button>') + '</div></li>';
  }
  function drawPath(host, b) {
    if (!host || !b) return;
    var ok = b.path.filter(function (p) { return P.O[p]; });
    var cols = ok.map(function (p, i) { return { head: i === 0 ? 'Starts at' : (i === ok.length - 1 ? 'Lands on' : ''), nodes: [P.node(P.O[p], i === ok.length - 1 ? { big: true } : {})] }; });
    var ed = []; for (var i = 1; i < ok.length; i++) ed.push({ a: ok[i - 1], b: ok[i], kind: 'r' });
    P.graph(host, { title: b.so_what.split('.')[0], cols: cols, edges: ed });
  }
  function bindBridges(host, list) {
    P.$$('.vpath [data-sel]', host).forEach(function (b) { b.addEventListener('click', function () { P.select(b.getAttribute('data-sel')); }); });
    P.$$('[data-brdraw]', host).forEach(function (btn) { btn.addEventListener('click', function () { var g = P.$('#libG', host); drawPath(g, list[+btn.getAttribute('data-brdraw')]); if (g && g.scrollIntoView) g.scrollIntoView({ block: 'nearest' }); }); });
    P.$$('[data-brprop]', host).forEach(function (btn) { btn.addEventListener('click', function () {
      var b = list[+btn.getAttribute('data-brprop')], a = act(b);
      P.sheet('<div class="lab">' + P.ico('send', '#051C2C', 14) + ' Propose</div><h3>' + P.esc(a.k) + ' across use cases</h3><p class="say">' + P.esc(b.action) + '</p><label class="p" for="brWhy">Your reason (goes to the ledger)</label><textarea id="brWhy" rows="3" style="width:100%"></textarea><div style="display:flex;gap:8px;margin-top:10px"><button type="button" class="btn pri" id="brGo">Propose to ADM(Mat)</button><button type="button" class="btn ghost" id="brNo">Cancel</button></div>', function (sh) {
        P.$('#brNo', sh).addEventListener('click', P.closeSheet);
        P.$('#brGo', sh).addEventListener('click', function () {
          var t = P.$('#brWhy', sh), why = (t.value || '').trim();
          if (!why) { t.setAttribute('aria-invalid', 'true'); t.focus(); return; }
          P.write('propose', b.path[0], P.seat().org + ' proposes: ' + b.action + ' Reason: ' + why, b.id);
          P.S.libProp = P.S.libProp || {}; P.S.libProp[b.id] = { org: P.seat().org, at: new Date().toISOString() }; P.save(); P.closeSheet(); P.toast('Proposed and written to the ledger'); P.render();
        });
      });
    }); });
  }
  /* drawer section on any object */
  P.libPanel = function (id) {
    var u = memOf(id), br = P.bridgesOf(id);
    if (!u.length && !br.length) return '';
    var h = '<div class="ds"><h4>' + P.ico('layers', '#051C2C', 13) + 'Saved use cases this sits in</h4>';
    if (u.length) h += '<p class="p">' + u.slice(0, 8).map(function (x) { return '<button type="button" class="lnk" data-dgo="#library" data-uc="' + P.esc(x.id) + '">' + P.esc(x.name) + '</button>'; }).join(' \u00b7 ') + (u.length > 8 ? ' and ' + (u.length - 8) + ' more' : '') + '</p>';
    br.forEach(function (b) { var a = act(b); h += '<p class="p"><b>Connection:</b> ' + P.esc(b.so_what) + ' <b>' + P.esc(a.k) + ':</b>' + P.esc(a.t) + '</p>'; });
    return h + '</div>';
  };
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-uc]'); if (t) { P.S.libUc = t.getAttribute('data-uc'); P.save(); } }, true);

  V.library = function (main) {
    var L = lib();
    if (!L.length) { main.innerHTML = P.head(P.crumb('Make sense', 'Use-case library'), 'Use-case library', 'No library loaded.', ''); P.bindCommon(main); return; }
    var cur = ucById(P.S.libUc) || ucById('uc:timmins') || L[0];
    var groups = []; L.forEach(function (u) { if (groups.indexOf(u.group) < 0) groups.push(u.group); });
    var mine = (P.D.bridges || []).filter(function (b) { return b.use_cases.indexOf(cur.id) >= 0; });
    var dek = 'Saved views on the one registry: each use case is a set of starting objects, so any company, part or project opens the same way. Goals they are tested against: <b>2030</b>, ' + P.esc(goal('2030')) + '; <b>2035</b>, ' + P.esc(goal('2035')) + '.';
    var list = groups.map(function (g) { return '<h5>' + P.esc(g) + '</h5>' + L.filter(function (u) { return u.group === g; }).map(function (u) { return '<button type="button" data-ucsel="' + P.esc(u.id) + '" class="' + (u.id === cur.id ? 'on' : '') + '">' + P.ico(u.bill ? 'rocket' : 'facility', '#051C2C', 15) + '<span>' + P.esc(u.name) + (/await/i.test(u.status || '') ? '<span class="new">new</span>' : '') + '<span class="meta">' + P.esc(u.status || '') + ' \u00b7 goals ' + P.esc((u.goals || []).join(', ')) + '</span></span></button>'; }).join(''); }).join('');
    var roots = (cur.roots || []).filter(function (r) { return P.O[r]; });
    var nb = {}; roots.forEach(function (r) { (P.out[r] || []).concat(P.inn[r] || []).forEach(function (l) { var o2 = l.from === r ? l.to : l.from; if (roots.indexOf(o2) < 0 && P.O[o2] && !nb[o2]) nb[o2] = l; }); });
    var nbIds = Object.keys(nb).slice(0, 14);
    var other = {}; mine.forEach(function (b) { b.use_cases.forEach(function (u) { if (u !== cur.id) { var x = ucById(u); if (x && x.roots[0] && P.O[x.roots[0]] && roots.indexOf(x.roots[0]) < 0 && !nb[x.roots[0]]) other[x.roots[0]] = x; } }); });
    main.innerHTML = P.head(P.crumb('Make sense', 'Use-case library'), 'Use-case library: ' + P.esc(cur.name), dek, '') +
      '<div class="cbody"><div class="split"><div class="tri" role="list">' + list + '</div><div>' +
      '<div id="libG" class="gwrap"></div>' + (P.backcastHtml ? P.backcastHtml(cur) : '') +
      (mine.length ? '<div class="lab" style="margin-top:16px;color:#051C2C">' + P.ico('link', '#051C2C', 14) + ' Named connections to other use cases \u00b7 ' + mine.length + '</div><ol class="bdec brl">' + mine.map(bridgeHtml).join('') + '</ol>' : '<p class="note">No named connection from this use case yet; its starting objects and links are drawn above.</p>') +
      '<p class="foot">Major Projects Office project map (Dec 2026), Timmins Aerospace SEZ draft (EV concept; no agreement with the proposed proponent), BOREALIS. Allied markets and the major projects ratchet are in too. All approved for the registry by Azon, 19 Dec 2026. The 2030 goal is a Merlin-class medium launch; PHAROS\u2019s cost model puts a full Falcon 9-class vehicle at 2033 to 2036.</p></div></div></div>';
    P.bindCommon(main); P.viewDrawer = null;
    P.$$('[data-ucsel]', main).forEach(function (b) { b.addEventListener('click', function () { P.S.libUc = b.getAttribute('data-ucsel'); P.save(); P.render(); }); });
    bindBridges(main, mine);
    var ed = []; nbIds.forEach(function (n) { var l = nb[n]; ed.push({ a: l.from, b: l.to, kind: 'c' }); });
    Object.keys(other).forEach(function (o) { if (roots[0]) ed.push({ a: roots[0], b: o, kind: 'r' }); });
    P.graph(P.$('#libG', main), { title: cur.name, cols: [{ head: 'Starts from', nodes: roots.map(function (r) { return P.node(P.O[r], { big: true }); }) }, { head: 'Linked on the registry', nodes: nbIds.map(function (n) { return P.node(P.O[n]); }) }, { head: 'Other use cases it connects to', nodes: Object.keys(other).map(function (o) { return P.node(P.O[o], { label: other[o].name.split(' (')[0] }); }) }], edges: ed });
  };
})();
