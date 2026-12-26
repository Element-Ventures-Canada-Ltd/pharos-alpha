/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 views, part 1: Home (per seat), any object's chain, a bottleneck's neck with courses of action,
   where it narrows, supply map, ownership and control. */
(function () {
  'use strict';
  var P = window.P, V = P.VIEWS;
  var SYS_CLASS = { 'sys:mlv': 'medium', 'sys:escpp': 'medium', 'sys:tundra': 'light', 'sys:wayfinder': 'light' };
  var DEMAND_OF = { 'sys:mlv': 'mlv', 'sys:tundra': 'tundra', 'sys:wayfinder': 'wayfinder', 'sys:escpp': 'escpp_meo' };

  function head(crumb, title, dek, extra) {
    return '<div class="chead"><div class="crumb lab">' + crumb + '<span class="vermob">' + P.VERSION + ' · ' + P.DATE + '</span></div>' + (P.S.lang === 'fr' ? '<p class="frnote" lang="fr-CA">B\u00eata 0.5.11 : seul le cadre est traduit. Les fiches, les analyses et les graphiques restent en anglais pour l\u2019instant.</p>' : '') + '<h1>' + title + '</h1>' + (dek ? '<p class="dek">' + dek + '</p>' : '') + (extra || '') + '</div>';
  }
  P.head = head;
  P.crumb = function (group, item) { return P.esc(P.t(group)) + ' <span class="sep">/</span> ' + P.esc(P.t(item)); };
  function bindCommon(main) {
    P.bindLens(main);
    P.$$('[data-go]', main).forEach(function (b) { b.addEventListener('click', function () { P.go(b.getAttribute('data-go')); }); });
    P.$$('[data-selv]', main).forEach(function (b) { b.addEventListener('click', function () { P.select(b.getAttribute('data-selv')); }); });
  }
  P.bindCommon = bindCommon;
  function sysOn(id) { return P.S.launch === 'all' || SYS_CLASS[id] === P.S.launch; }

  /* ---------- work-backwards strip: 2026 to 2036 ---------- */
  P.timeline = function (host, opts) {
    var W = Math.max(host.clientWidth || 800, 320), H = 118, y0 = 2026, y1 = 2036, pad = 36;
    var x = function (y) { return pad + (y - y0) / (y1 - y0) * (W - 2 * pad); };
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Work backwards from 2035">';
    s += '<line x1="' + pad + '" y1="70" x2="' + (W - pad) + '" y2="70" stroke="#051C2C" stroke-width="1.2"/>';
    for (var y = y0; y <= y1; y++) s += '<line x1="' + x(y) + '" y1="66" x2="' + x(y) + '" y2="74" stroke="#051C2C"/><text x="' + x(y) + '" y="90" text-anchor="middle" class="fg">' + y + '</text>';
    s += '<rect x="' + x(2033) + '" y="58" width="' + (x(2036) - x(2033)) + '" height="8" fill="#C9D6FF"/><text x="' + x(2034.5) + '" y="52" text-anchor="middle" class="wl">ESCP-P MEO launches</text>';
    s += '<line x1="' + x(P.NEED_BY) + '" y1="22" x2="' + x(P.NEED_BY) + '" y2="74" stroke="#C8102E" stroke-width="1.4" stroke-dasharray="3 3"/><text x="' + (x(P.NEED_BY) - 4) + '" y="108" text-anchor="end" class="wl red">needed by ' + P.NEED_BY + '</text>';
    s += '<text x="' + pad + '" y="14" class="tier">Canadian-ready year of each place where the chain narrows</text>';
    var wf = P.D.models.wf;
    s += '<g class="nd" tabindex="0" role="button" data-tgo="#people"><circle cx="' + x(2035) + '" cy="70" r="6" fill="url(#hatchT)" stroke="#051C2C"/><text x="' + x(2035) + '" y="108" text-anchor="middle" class="fg red">' + P.n(wf.gap) + ' people short</text></g>';
    var byYear = {};
    P.BN.forEach(function (b) { var ry = b.measures.ready_year; if (!ry) return; (byYear[ry] = byYear[ry] || []).push(b); });
    Object.keys(byYear).forEach(function (ry) {
      byYear[ry].forEach(function (b, i) {
        var late = +ry > P.NEED_BY;
        s += '<g class="nd" tabindex="0" role="button" data-tsel="' + P.esc(b.id) + '" aria-label="' + P.esc(b.name + ', ready ' + ry) + '"><title>' + P.esc(b.name + ': Canadian-ready ' + ry) + '</title><rect x="' + (x(+ry) - 6) + '" y="' + (52 - i * 14) + '" width="12" height="12" rx="3" fill="' + (late ? '#C8102E' : '#051C2C') + '" stroke="#fff" stroke-width="1"/></g>';
      });
      s += '<text x="' + (x(+ry) + 10) + '" y="' + (62 - (byYear[ry].length - 1) * 14) + '" class="fg' + (+ry > P.NEED_BY ? ' red' : '') + '">' + byYear[ry].length + ((x(2028) - x(2027)) > 62 ? ' ready' : '') + '</text>';
    });
    s += '<defs><pattern id="hatchT" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#fff"/><line x1="0" y1="0" x2="0" y2="4" stroke="#051C2C" stroke-width="1.4"/></pattern></defs></svg>';
    host.innerHTML = s;
    P.$$('[data-tsel]', host).forEach(function (g) { function a() { P.select(g.getAttribute('data-tsel')); } g.addEventListener('click', a); g.addEventListener('keydown', function (e) { if (e.key === 'Enter') a(); }); });
    P.$$('[data-tgo]', host).forEach(function (g) { function a() { P.go(g.getAttribute('data-tgo')); } g.addEventListener('click', a); g.addEventListener('keydown', function (e) { if (e.key === 'Enter') a(); }); });
  };

  /* ---------- the web: bottlenecks -> systems -> missions -> economy ---------- */
  P.webSpec = function () {
    var D = P.D, demand = D.demand;
    var systems = ['sys:mlv', 'sys:escpp', 'sys:tundra', 'sys:wayfinder'].filter(function (id) { return P.O[id] && sysOn(id); });
    var bns = P.BN.filter(function (b) { var r = P.reach(b.id); return !r || !r.systems.length || r.systems.some(sysOn) || P.S.launch === 'all'; })
      .slice().sort(function (a, b) { return (b.measures.ready_year || 0) - (a.measures.ready_year || 0) || (b.measures.line_cad_flight || 0) - (a.measures.line_cad_flight || 0); });
    var bnNodes = bns.map(function (b) {
      var ms = b.measures;
      return P.node(b, { sub: (ms.qualified_canadian || 0) + ' qualified CA · ready ' + (ms.ready_year || '?'), subRed: (ms.qualified_canadian || 0) === 0 || ms.ready_year > P.NEED_BY });
    });
    var sysNodes = systems.map(function (id) {
      var k = DEMAND_OF[id], dm = demand[k];
      return P.node(P.O[id], { sub: dm ? P.m(dm.cad_year) + ' a year' : '', big: true });
    });
    var missions = ['mis:ESCP-P', 'mis:MEDLIFT', 'mis:ALLIED-LAUNCH', 'reg:prog-launch-the-north'].filter(function (id) { return P.O[id]; });
    var misNodes = missions.map(function (id) { return P.node(P.O[id], { label: P.O[id].name.replace(/ \(.*\)$/, '').replace(/ reconstitution.*/, ' reconstitution') }); });
    var econ = { id: 'econ', label: 'Canada\u2019s economy', sub: '24% of output · 5.1M jobs', cls: 'none', icon: 'economy', big: true, go: '#ready' };
    var edges = [];
    bns.forEach(function (b) {
      var r = P.reach(b.id) || { systems: [] };
      var targets = r.systems.filter(function (s) { return systems.indexOf(s) >= 0; });
      if (!targets.length && systems.indexOf('sys:mlv') >= 0) targets = ['sys:mlv'];
      targets.forEach(function (s, i) {
        var late = b.measures.ready_year > P.NEED_BY;
        edges.push({ a: b.id, b: s, kind: late ? 'r' : ((b.measures.qualified_canadian || 0) === 0 ? 'r2' : 'rr'), label: i === 0 && s === 'sys:mlv' && b.measures.line_cad_flight ? P.m(b.measures.line_cad_flight) + '/flight' : '' });
      });
    });
    if (systems.indexOf('sys:mlv') >= 0 && systems.indexOf('sys:escpp') >= 0) edges.push({ a: 'sys:mlv', b: 'sys:escpp', kind: 'c', label: 'MEO launches ' + P.m(demand.escpp_meo.cad_year) + '/yr' });
    var sm = { 'sys:mlv': ['mis:MEDLIFT', 'mis:ALLIED-LAUNCH'], 'sys:escpp': ['mis:ESCP-P'], 'sys:tundra': ['reg:prog-launch-the-north'], 'sys:wayfinder': ['reg:prog-launch-the-north'] };
    systems.forEach(function (s) { (sm[s] || []).forEach(function (m) { if (missions.indexOf(m) >= 0) edges.push({ a: s, b: m, kind: 'n' }); }); });

    /* ESCP-P system sits after MLV: put it with missions column to keep flow left to right */
    var sysCol = sysNodes.filter(function (n) { return n.id !== 'sys:escpp'; });
    var esc = sysNodes.filter(function (n) { return n.id === 'sys:escpp'; });
    return {
      title: 'Where the chain narrows, and what it holds up',
      cols: [{ head: 'Where it narrows', nodes: bnNodes }, { head: 'Vehicles', nodes: sysCol }, { head: 'Programmes', nodes: esc.concat(misNodes.filter(function (n) { return n.id === 'reg:prog-launch-the-north'; })) }, { head: 'Missions', nodes: misNodes.filter(function (n) { return n.id !== 'reg:prog-launch-the-north'; }) }],
      edges: edges, rowH: 62, leftLabels: true, lens: P.lensFn()
    };
  };

  V.home = function (main) {
    var seat = P.seat();
    var nobn = P.BN.filter(function (b) { return (b.measures.qualified_canadian || 0) === 0; });
    var late = P.BN.filter(function (b) { return b.measures.ready_year > P.NEED_BY; });
    var dek = '<b>' + nobn.length + ' of ' + P.BN.length + '</b> places where the chain narrows have no qualified Canadian-controlled source. ' +
      (late.length ? P.esc(late.map(function (b) { return b.name; }).join(' and ')) + ' will not be ready until ' + late[0].measures.ready_year + ', after the ' + P.NEED_BY + ' target. ' : '') +
      'Each is a gate on the ' + P.m(P.BN[0].measures.gated_cad_year) + ' a year of programme demand: that demand runs on a Canadian-controlled chain only when every one is closed. Click any tile to read it; click again to open its chain.';
    var cls = P.S.launch === 'heavy' ? '<p class="figline">No heavy-lift vehicle is on record in the registry. Switch to All, Light or Medium.</p>' : '';
    main.innerHTML = head(P.crumb('Work backwards', 'Home') + ' <span class="sep">/</span> ' + P.esc(seat.org), P.esc(seat.objective), dek,
      '<div class="tools" style="display:flex;gap:6px;flex-wrap:wrap">' + P.lensBar() + '</div>') +
      '<div class="cbody"><div id="tl"></div>' + cls + '<div class="gwrap" id="web"></div>' +
      '<p class="foot">Programme demand: MLV ' + P.m(P.D.demand.mlv.cad_year) + ' a year at 4 flights, plus ESCP-P MEO launches ' + P.m(P.D.demand.escpp_meo.cad_year) + ' a year (models.py s.4). Each place where the chain narrows is a gate on that stream; impact per neck is not yet modelled. EV analysis; right of correction applies.</p></div>';
    P.timeline(P.$('#tl', main));
    if (P.S.launch !== 'heavy') P.graph(P.$('#web', main), P.webSpec());
    bindCommon(main);
    P.viewDrawer = function () {
      var wait = P.decisions.filter(function (d) { return d.status === 'awaiting' && d.approver === P.S.seat; }).length;
      var nw = P.D.objects.filter(function (o) { return o.ratchet && !o.ratchet.run && o.ratchet.status && o.ratchet.status.indexOf('new') === 0 && !(P.S.approvedEnt || {})[o.id]; }).length;
      var starts = [['#sense', 'sense', 'What changed this week'], ['#neck-' + P.IDX['bn:cryogenic-bearings'], 'bottleneck', 'The tightest neck: cryogenic bearings'], ['#bill-mlv', 'money', 'Cost the MLV down to target'], ['#people', 'crew', 'The 2035 people gap'], ['#obj-' + P.IDX['e:0017'], 'company', 'A supplier\u2019s seat: Burloak'], ['#rfi', 'doc', 'How this answers the RFI']];
      return '<div class="dh"><div class="dtop"><span class="av" style="width:28px;height:28px">' + seat.ab + '</span><span class="lab">Your seat</span></div><h2>' + P.esc(seat.role) + '</h2><span class="ctl">' + P.esc(seat.org) + '</span></div>' +
        '<div class="db"><div class="ds"><h4>Objective</h4><p class="val">' + P.esc(seat.objective) + '.</p></div>' +
        '<div class="ds"><h4>Waiting on you</h4><p class="val">' + (wait ? '<b>' + wait + '</b> decision' + (wait > 1 ? 's' : '') + ' to approve or return.' : 'Nothing to approve.') + ' <b>' + nw + '</b> organisations found by this week\u2019s registry run await approval before they can be listed.</p></div>' +
        '<div class="ds"><h4>Starting points for this seat</h4><div class="nbrs">' + starts.map(function (s) { return '<button type="button" data-dgo="' + s[0] + '">' + P.ico(s[1], '#051C2C', 15) + '<span>' + P.esc(s[2]) + '</span></button>'; }).join('') + '</div></div>' +
        '<div class="ds"><h4>How to read the drawing</h4><p class="p">Each tile is a real thing in the registry, filled by who controls it. A red ring marks where the chain narrows; red lines carry what it holds up. Switch seats at the top right: the same web, seen from another desk.</p></div></div>';
    };
  };

  /* ---------- any object: upstream to downstream ---------- */
  function rank(o) {
    var ms = o.measures || {}, line = P.LINE[o.id];
    return (o.type === 'bottleneck' ? 1e6 : 0) + (line ? line.mid * 100 : 0) + (ms.dnd_cad || ms.crown_awards_cad || 0) / 1e5 + (o.cls && o.cls !== 'unknown' ? 5 : 0) + (ms.line_cad_unit ? 20 : 0);
  }
  P.chainSpec = function (id) {
    var o = P.O[id], cap = function (k) { return P.S.expand[id + ':' + k] ? 40 : 7; };
    var used = {}; used[id] = 1;
    function pick(list, k) {
      var seen = {}, out = [];
      list.forEach(function (x) { if (!used[x.id] && !seen[x.id] && P.O[x.id]) { seen[x.id] = 1; out.push(x); } });
      out.sort(function (a, b) { return rank(P.O[b.id]) - rank(P.O[a.id]); });
      var c = cap(k), more = out.length - c;
      out = out.slice(0, c);
      out.forEach(function (x) { used[x.id] = 1; });
      return { list: out, more: more > 0 ? more : 0 };
    }
    var edges = [];
    var u1 = pick((P.inn[id] || []).filter(function (l) { return P.FLOW[l.type]; }).map(function (l) { return { id: l.from, l: l }; }), 'u1');
    u1.list.forEach(function (x) { edges.push({ a: x.id, b: id, kind: P.EDGE_KIND[x.l.type], label: P.LINE[x.id] && u1.list.length < 6 ? P.m(P.LINE[x.id].mid) : '' }); });
    var u2src = []; u1.list.forEach(function (x) { (P.inn[x.id] || []).forEach(function (l) { if (P.FLOW[l.type]) u2src.push({ id: l.from, l: l, to: x.id }); }); });
    var u2 = pick(u2src, 'u2');
    u2src.forEach(function (x) { if (u2.list.some(function (y) { return y.id === x.id; })) edges.push({ a: x.id, b: x.to, kind: P.EDGE_KIND[x.l.type] }); });
    var d1 = pick((P.out[id] || []).filter(function (l) { return P.FLOW[l.type]; }).map(function (l) { return { id: l.to, l: l }; }), 'd1');
    d1.list.forEach(function (x) { edges.push({ a: id, b: x.id, kind: P.EDGE_KIND[x.l.type], label: d1.list.length < 5 && P.LINE[x.id] ? P.m(P.LINE[x.id].mid) : (x.l.type === 'could_supply' && d1.list.length < 4 ? 'could supply' : '') }); });
    var d2src = []; d1.list.forEach(function (x) { (P.out[x.id] || []).forEach(function (l) { if (P.FLOW[l.type]) d2src.push({ id: l.to, l: l, from: x.id }); }); });
    var d2 = pick(d2src, 'd2');
    d2src.forEach(function (x) { if (d2.list.some(function (y) { return y.id === x.id; })) edges.push({ a: x.from, b: x.id, kind: P.EDGE_KIND[x.l.type] }); });
    var r = P.reach(id), endIds = [];
    if (r) endIds = r.systems.concat(r.missions).filter(function (s) { return !used[s] && P.O[s]; });
    var endList = endIds.map(function (s) { used[s] = 1; return { id: s }; });
    var lastCol = d2.list.length ? d2.list : (d1.list.length ? d1.list : [{ id: id }]);
    endList.forEach(function (e) {
      var tie = lastCol.filter(function (x) { var rr = P.reach(x.id); return rr && (rr.systems.indexOf(e.id) >= 0 || rr.missions.indexOf(e.id) >= 0); });
      (tie.length ? tie.slice(0, 2) : [lastCol[0]]).forEach(function (x) { edges.push({ a: x.id, b: e.id, kind: 'g' }); });
    });
    function col(head, sel, k) {
      var nodes = sel.list.map(function (x) { return P.node(P.O[x.id]); });
      if (sel.more) nodes.push({ id: 'more-' + k, more: k, n: sel.more });
      return { head: head, nodes: nodes };
    }
    /* bottleneck edges go red */
    edges.forEach(function (e) { if ((P.O[e.a] && P.O[e.a].type === 'bottleneck') || (P.O[e.b] && P.O[e.b].type === 'bottleneck')) e.kind = 'r'; });
    var center = P.node(o, { big: true });
    return {
      title: 'Chain of ' + o.name,
      cols: [col('Two steps up', u2, 'u2'), col('Feeds it', u1, 'u1'), { head: P.TYPE_LABEL(o), nodes: [center] }, col('It goes into', d1, 'd1'), col('Then into', d2, 'd2'), { head: 'Systems and missions', nodes: endList.map(function (x) { return P.node(P.O[x.id]); }) }],
      edges: edges, lens: P.lensFn(),
      onMore: function (k) { P.S.expand[id + ':' + k] = 1; P.save(); P.render(); }
    };
  };

  V.obj = function (main, r) {
    var o = P.O[r.id];
    if (!o) { main.innerHTML = head('Registry', 'That record is not in the registry', 'It may have been merged into another name. Search for it with Ctrl K.'); return; }
    if (P.S.sel !== o.id && !P.S.sel) { P.S.sel = o.id; }
    var r2 = P.reach(o.id), gates = P.gatesOf(o.id);
    var ups = (P.inn[o.id] || []).filter(function (l) { return P.FLOW[l.type]; }).length, downs = (P.out[o.id] || []).filter(function (l) { return P.FLOW[l.type]; }).length;
    var dek = P.esc(P.TYPE_LABEL(o)) + (P.clsOf(o) !== 'none' ? ', ' + P.esc((P.CTL[P.clsOf(o)] || {}).label || 'no controller on record') : '') + '. ' + ups + ' link' + (ups === 1 ? '' : 's') + ' in, ' + downs + ' out' +
      (r2 && r2.cad_year ? ((o.type === 'company' && !(P.out[o.id] || []).some(function (l) { return l.type === 'supplies'; })) ? '; its candidate links lead to <b>' + P.m(r2.cad_year) + '</b> a year of programme demand' : '; its lines feed programmes worth <b>' + P.m(r2.cad_year) + '</b> a year, as one supplier among many') : '') + '.' + (function () { var dg = P.gatesDirect(o.id); if (dg.length) return ' <b style="color:#C8102E">It sits behind ' + dg.length + ' place' + (dg.length > 1 ? 's' : '') + ' where the chain narrows.</b>'; if (gates.length) return ' It is a candidate for lines behind ' + gates.length + ' place' + (gates.length > 1 ? 's' : '') + ' where the chain narrows; the supply relationship is to be determined.'; return ''; })();
    var isMap = location.hash.replace('#', '') === 'map';
    main.innerHTML = head(isMap ? P.crumb('Make sense', 'Supply map') : P.crumb('Make sense', 'Chain') + ' <span class="sep">/</span> ' + P.esc(o.type), P.esc(o.name), dek, '<div class="tools" style="display:flex;gap:6px;flex-wrap:wrap">' + P.lensBar() + '</div>') +
      '<div class="cbody"><div class="gwrap" id="chain"></div><p class="foot">Solid blue line: a dated source states the supply. Dotted line: named candidate or capability only, supply not stated. Hatched tile: people. Click a tile to read it; click it again to open its own chain. As of ' + P.date(o.as_of) + '.</p></div>';
    P.graph(P.$('#chain', main), P.chainSpec(o.id));
    bindCommon(main);
    P.viewDrawer = null;
  };
  V.map = function (main) {
    /* Supply map: the vehicle's whole chain by stage, from the 2030 stress test */
    var steps = P.D.stress.steps;
    var tiers = [['Materials and capital', ['s-materials', 'structures', 's-capital', 's-workforce']], ['Components', ['s-turbopump', 's-engine', 's-avionics', 's-structures']], ['Integration and launch', ['s-integration', 's-spaceport', 's-ground']], ['Payload', ['s-payload']]];
    var cols_used = {};
    var cols = tiers.map(function (t) {
      return { head: t[0], nodes: steps.filter(function (s) { return t[1].indexOf(s.id) >= 0; }).map(function (s) {
        var seg = P.O['seg:' + s.segment];
        var id = seg && !cols_used[seg.id] ? seg.id : null; if (id) cols_used[id] = 1;
        var refs = (s.refs || []).map(function (rf) { return P.O['bn:' + rf.replace(/^bn-/, '')]; }).filter(Boolean);
        var narrow = refs.some(function (b) { return (b.measures.qualified_canadian || 0) === 0; });
        return { id: id || ('step:' + s.id), label: s.name, sub: s.value_share_pct + '% of value · CA-ready ' + s.canada_ready, subRed: s.canada_ready > P.NEED_BY, cls: s['default'] === 'canada' ? 'canada' : (s['default'] === 'middle_power' ? 'middle_power' : 'us'), icon: { turbopump: 'turbopump', engines: 'engine', materials: 'material', avionics: 'chip', spaceport: 'pin', satcom: 'satellite', ground: 'globe', workforce: 'crew', finance: 'money' }[s.segment] || 'part', ring: narrow ? 'red' : null };
      }) };
    });
    cols.push({ head: 'Vehicle and mission', nodes: [P.node(P.O['sys:mlv'], { big: true, sub: P.m(P.D.demand.mlv.cad_year) + ' a year' }), P.node(P.O['mis:ESCP-P'], { label: 'ESCP-P reconstitution' })] });
    var edges = [];
    for (var i = 0; i < cols.length - 1; i++) cols[i].nodes.forEach(function (a) { var nx = cols[i + 1].nodes; var tgt = i === cols.length - 2 ? nx : nx.slice(0, Math.max(1, Math.min(nx.length, 2))); tgt.forEach(function (b) { edges.push({ a: a.id, b: b.id, kind: a.ring ? 'r' : 'n' }); }); });
    var t = P.D.stress.target;
    main.innerHTML = head(P.crumb('Make sense', 'Supply map'), 'The medium-lift chain by stage, against ' + t.canadian_content_pct + '% Canadian content and no US involvement by ' + t.year,
      'Each stage is filled by who controls today\u2019s default source, with its share of vehicle value and the year a Canadian-controlled source is ready. Red rings mark stages that sit behind a place where the chain narrows. Click a stage to read it; open its chain from the record.',
      '<div class="tools" style="display:flex;gap:6px;flex-wrap:wrap">' + P.lensBar() + '<button type="button" class="chip" data-go="' + P.objHash('sys:mlv') + '">' + P.ico('link', '#4D4D4D', 14) + 'Part-level chain of the MLV</button></div>') +
      '<div class="cbody"><div class="gwrap" id="map"></div><p class="foot">Source: stress_mlv2030.yaml (pharos-alpha PR 7), as at ' + P.date(P.D.stress.as_of) + '. ' + P.esc(P.D.stress.limit) + '</p></div>';
    P.graph(P.$('#map', main), { title: 'Supply map', cols: cols, edges: edges, rowH: 84, lens: P.lensFn(), onClick: function (id) { if (P.O[id]) P.select(id); else P.toast('This stage has no registry object of its own'); } });
    bindCommon(main);
    P.viewDrawer = null;
  };

  /* ---------- where it narrows (all bottlenecks) ---------- */
  V.necks = function (main) {
    main.innerHTML = head(P.crumb('Make sense', 'Where it narrows'), P.WORDNUM(P.BN.length) + ' places where the chain narrows, and what each holds up',
      'Ordered by the year a Canadian-controlled source is ready, latest first. The figure under each is the count of qualified Canadian-controlled sources. Click one to read it; click again for its neck and the courses of action.',
      '<div class="tools" style="display:flex;gap:6px;flex-wrap:wrap">' + P.lensBar() + '</div>') + '<div class="cbody"><div class="gwrap" id="web"></div></div>';
    var spec = P.webSpec();
    spec.onClick = function (id) { if (P.O[id] && P.O[id].type === 'bottleneck' && P.S.sel === id) P.go('#neck-' + P.IDX[id]); else if (P.O[id]) { if (P.S.sel === id) P.openObj(id); else P.select(id); } };
    P.graph(P.$('#web', main), spec);
    bindCommon(main);
    P.viewDrawer = null;
  };

  /* ---------- a bottleneck's neck and its courses of action ---------- */
  /* EV planning rule (tier S) for the one-off investment of each course, as a range, from the annual line value at need rate:
     Build in Canada: tooling, facility and qualification, 4 to 8 times the annual line value, with a C$2M to C$6M qualification floor.
     Qualify an allied source: first-article and qualification, 0.4 to 1.5 times the annual line value (floor C$0.3M to C$1M).
     Add a second source: 0.25 to 0.9 times the annual line value (floor C$0.2M to C$0.6M).
     Accept the gap: no investment. */
  P.invest = function (k, lineYr) {
    var y = lineYr || 0;
    if (k === 'build') return [Math.max(2, y * 4), Math.max(6, y * 8)];
    if (k === 'partner') return [Math.max(0.3, y * 0.4), Math.max(1, y * 1.5)];
    if (k === 'buy') return [Math.max(0.2, y * 0.25), Math.max(0.6, y * 0.9)];
    return [0, 0];
  };
  P.rankCourses = function (C) {
    var ok = C.list.filter(function (c) { return c.inv && c.ready && c.ready <= P.NEED_BY && c.k !== 'accept' && (c.after === 'canada' || c.after === 'middle_power') && (c.k === 'build' || c.named > 0 || /^(sim|usual|allied)$/.test(c.k)); });
    ok.sort(function (a, b) { return (a.inv[1] - b.inv[1]) || (a.ready - b.ready); });
    return ok;
  };
  P.courses = function (b) {
    var ms = b.measures || {}, lines = P.bnLines(b), rate = P.rate('mlv');
    var lineYr = (ms.line_cad_flight || lines.reduce(function (a, l) { return a + l.mid; }, 0)) * rate;
    var ready = ms.ready_year || 2030, mk = P.LEVER.make_ca.effect, sec = P.LEVER.second.effect;
    var mid = function (e) { return (e[0] + e[1]) / 2; };
    var step = (P.D.stress.steps || []).filter(function (s) { return (s.refs || []).indexOf(b.id.replace('bn:', 'bn-')) >= 0; })[0];
    if (b.id === 'bn:skilled-workforce') {
      var wf = P.D.models.wf, ps = P.D.bills.mlv.people_summary;
      return { unit: 'C$M to close the gap', list: [
        { k: 'sim', bpb: 'Build', label: 'Train with simulation', inv: [ps.training_cost_cad_m_with_sim, ps.training_cost_cad_m_with_sim], cost: ps.training_cost_cad_m_with_sim, ready: 2031, after: 'canada', basis: 'Shortfall falls to ' + P.n(ps.short_2035_with_sim) + ' and training time by ' + ps.sim_cut_pct + '% (workforce model). EV estimate.' },
        { k: 'usual', bpb: 'Build', label: 'Train the usual way', inv: [ps.training_cost_cad_m, ps.training_cost_cad_m], cost: ps.training_cost_cad_m, ready: 2033, after: 'canada', basis: P.n(ps.short_2035) + ' people at about C$70,000 a hire; usual training months by family (workforce model). EV estimate.' },
        { k: 'allied', bpb: 'Partner', label: 'Hire from allies and immigration', cost: null, ready: 2029, after: 'middle_power', basis: 'Already counted in supply: ' + P.n(wf.sup[2][1]) + ' immigration and allied hires. More needs security clearance capacity. Not costed.' },
        { k: 'accept', bpb: 'Accept', label: 'Accept the gap', cost: 0, ready: null, after: 'unknown', basis: P.n(wf.gap) + ' people short in 2035; the lines they staff slip.' }] };
    }
    var nonLine = /^bn:(capital-to-first-launch|export-control-flow-down|ownership-blind-spot)$/.test(b.id);
    var ncs = P.neckCands ? Object.keys(P.neckCands(b).cand).map(function (k) { return P.O[k]; }).filter(function (o) { return o && o.type === 'company' && !o.client; }) : [];
    var allied = ncs.filter(function (o) { return P.clsOf(o) === 'middle_power'; }), canad = ncs.filter(function (o) { return P.clsOf(o) === 'canada'; });
    var nm = function (a) { return a.slice(0, 2).map(function (o) { return o.name.split(' (')[0]; }).join(' and ') + (a.length > 2 ? ' and ' + (a.length - 2) + ' more' : ''); };
    var buyPool = canad.length ? canad : allied, buyAfter = canad.length ? 'canada' : (allied.length ? 'middle_power' : (b.cls || 'unknown'));
    return { unit: 'Line cost a year after the choice, at ' + rate + ' flights (not the investment)', list: [
      { k: 'build', bpb: 'Build', label: 'Build it in Canada', inv: P.invest('build', lineYr), cost: lineYr ? lineYr * (1 - mid(mk)) : null, ready: ready, after: 'canada', basis: 'Make-in-Canada lever, mid effect ' + Math.round(mid(mk) * 100) + '%; ready year from the bottleneck record (' + ready + '). EV estimate.' },
      { k: 'partner', bpb: 'Partner', label: 'Qualify an allied source', inv: P.invest('partner', lineYr), cost: lineYr ? lineYr : null, ready: Math.max(2027, ready - 2), after: allied.length ? 'middle_power' : 'unknown', named: allied.length, basis: (allied.length ? 'Named allied candidate' + (allied.length > 1 ? 's' : '') + ': ' + nm(allied) + ' (could supply; not yet qualified). ' : 'No allied candidate is named in the registry yet: this path starts with a search. ') + (function () { if (!step || !step.middle_power_option || step.middle_power_option === 'none') return ''; var w = b.name.toLowerCase().split(/[^a-z]+/).filter(function (x) { return x.length > 4; }); var cl = step.middle_power_option.split(/; */).filter(function (c) { var lc = c.toLowerCase(); return (step.refs || []).length === 1 || w.some(function (x) { return lc.indexOf(x.slice(0, 6)) >= 0; }); }); return cl.length ? cl.join('; ').replace(/^./, function (m) { return m.toUpperCase(); }) + '. ' : ''; })() + (allied.length ? 'Qualification only: about two years before the Canadian path.' : 'Not ranked until a source is named.') + ' EV estimate.' },
      { k: 'buy', bpb: 'Buy', label: 'Buy and add a second source', inv: P.invest('buy', lineYr), cost: lineYr ? lineYr * (1 - mid(sec)) : null, ready: 2027, after: buyAfter, named: buyPool.length, basis: 'Second-source lever, mid effect ' + Math.round(mid(sec) * 100) + '%. ' + (buyPool.length ? 'Second source from the named ' + (canad.length ? 'Canadian-controlled' : 'allied') + ' candidate' + (buyPool.length > 1 ? 's' : '') + ': ' + nm(buyPool) + ' (could supply; not yet qualified).' : 'No Canadian or allied candidate is named, so control stays where it is today: ' + ((P.CTL[b.cls || 'unknown'] || {}).label || 'no controller on record').toLowerCase().replace('us-', 'US-') + '.') },
      { k: 'accept', bpb: 'Accept', label: 'Accept the gap', inv: [0, 0], cost: 0, ready: null, after: b.cls || 'unknown', basis: 'No new spend. The lines keep today\u2019s source and the stream stays exposed to this neck.' }].map(function (c) { if (nonLine && c.k !== 'accept') { c.inv = null; c.named = 0; c.basis += ' This place is not a supply line, so the investment rule does not apply and no course is ranked.'; } return c; }) };
  };

  P.neckCands = function (b) {
    var lines = P.bnLines(b), cand = {}, inputs = {};
    lines.forEach(function (l) { (l.candidates || []).forEach(function (c) { cand[c] = cand[c] || []; cand[c].push(l.obj); }); (P.inn[l.obj] || []).forEach(function (k) { if ((k.type === 'could_supply' || k.type === 'supplies') && P.O[k.from] && P.O[k.from].type === 'company') { cand[k.from] = cand[k.from] || []; if (cand[k.from].indexOf(l.obj) < 0) cand[k.from].push(l.obj); } }); });
    lines.forEach(function (l) { (P.inn[l.obj] || []).forEach(function (k) { if (k.type === 'feeds' && P.O[k.from] && P.O[k.from].type !== 'company') inputs[k.from] = l.obj; }); });
    Object.keys(inputs).forEach(function (pid) { (P.inn[pid] || []).forEach(function (k) { if ((k.type === 'could_supply' || k.type === 'supplies') && P.O[k.from]) { cand[k.from] = cand[k.from] || []; if (cand[k.from].indexOf(pid) < 0) cand[k.from].push(pid); } }); });
    (P.inn[b.id] || []).forEach(function (k) { if (P.FLOW[k.type] && k.type !== 'gates') { cand[k.from] = cand[k.from] || []; } });
    if (b.id === 'bn:ownership-blind-spot') {
      P.D.bills.mlv.leaves.forEach(function (l) { (l.candidates || []).forEach(function (c) { var o = P.O[c]; if (o && (!o.cls || o.cls === 'unknown')) { cand[c] = cand[c] || []; cand[c].push(l.obj); } }); });
    }
    return { cand: cand, inputs: inputs };
  };
  function coursesChart(host, b, C) {
    var W = Math.max(host.clientWidth || 700, 320), H = 220, pad = 48, y0 = 2026, y1 = 2034;
    var iv = function (c) { return c.inv ? c.inv[1] : (c.cost || 0); }; var costs = C.list.map(iv), max = Math.max.apply(null, costs.concat([1])) * 1.2;
    var x = function (y) { return pad + (y - y0) / (y1 - y0) * (W - pad - 20); };
    var y = function (v) { return H - 34 - v / max * (H - 64); };
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Courses of action: ready year against cost">';
    s += '<line x1="' + pad + '" y1="' + (H - 34) + '" x2="' + (W - 20) + '" y2="' + (H - 34) + '" stroke="#051C2C"/>';
    for (var yr = y0; yr <= y1; yr += 2) s += '<text x="' + x(yr) + '" y="' + (H - 16) + '" text-anchor="middle" class="fg">' + yr + '</text>';
    s += '<text x="' + pad + '" y="14" class="tier" style="text-transform:none;letter-spacing:.02em">' + P.esc(C.list[0].inv ? 'One-off investment (bar: EV planning range), against the year a source is ready' : C.unit) + '</text>';
    [0, max / 2].forEach(function (v) { s += '<text x="' + (pad - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="fg">' + (v ? P.m(v) : '0') + '</text><line x1="' + pad + '" y1="' + y(v) + '" x2="' + (W - 20) + '" y2="' + y(v) + '" stroke="#EBEBEB"/>'; });
    s += '<line x1="' + x(P.NEED_BY) + '" y1="20" x2="' + x(P.NEED_BY) + '" y2="' + (H - 34) + '" stroke="#C8102E" stroke-dasharray="3 3"/><text x="' + (x(P.NEED_BY) - 4) + '" y="' + (H - 40) + '" text-anchor="end" class="wl red">needed by ' + P.NEED_BY + '</text>';
    C.list.forEach(function (c, ci) {
      if (!c.ready && c.k !== 'accept') return;
      var cx = x(Math.min(c.ready || y1, y1)), cy = Math.max(y(c.inv ? (c.inv[0] + c.inv[1]) / 2 : (c.cost || 0)), 48), col = (P.CTL[c.after] || P.CTL.unknown);
      var chosen = P._course === c.k;
      s += (c.inv && c.inv[1] > c.inv[0] ? '<line x1="' + cx + '" x2="' + cx + '" y1="' + Math.max(y(c.inv[1]), 40) + '" y2="' + y(c.inv[0]) + '" stroke="#8FB0FF" stroke-width="6" stroke-linecap="round" opacity=".7"/>' : '') + '<g class="nd" tabindex="0" role="button" data-ck="' + c.k + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + (chosen ? 11 : 9) + '" fill="' + col.fill + '" stroke="' + (chosen ? '#2251FF' : col.stroke) + '" stroke-width="' + (chosen ? 3 : 1.5) + '"' + (col.dash ? ' stroke-dasharray="' + col.dash + '"' : '') + '/><text x="' + (c.k === 'accept' ? cx - 14 : cx + 14) + '"' + (c.k === 'accept' ? ' text-anchor="end"' : '') + ' y="' + (cy + (c.k === 'partner' ? -26 : c.k === 'buy' ? 22 : 4)) + '" class="nm halo">' + P.esc(c.bpb + ': ' + c.label) + '</text><text x="' + (c.k === 'accept' ? cx - 14 : cx + 14) + '"' + (c.k === 'accept' ? ' text-anchor="end"' : '') + ' y="' + (cy + (c.k === 'partner' ? -13 : c.k === 'buy' ? 35 : 17)) + '" class="fg halo">' + (c.inv ? (c.inv[1] ? 'invest ' + (c.inv[0] === c.inv[1] ? P.m(c.inv[0]) : P.m(c.inv[0]) + ' to ' + P.m(c.inv[1])) : 'no investment') : (c.cost != null ? P.m(c.cost) : 'not costed')) + (c.ready ? ' · ready ' + c.ready : ' · the gap stays open') + '</text></g>';
    });
    s += '</svg>';
    host.innerHTML = s;
    P.$$('[data-ck]', host).forEach(function (g) { function a() { var r = P.$('#courses input[value="' + g.getAttribute('data-ck') + '"]'); if (r) { r.checked = true; r.dispatchEvent(new Event('change')); } } g.addEventListener('click', a); g.addEventListener('keydown', function (e) { if (e.key === 'Enter') a(); }); });
  }

  V.neck = function (main, r) {
    var b = P.O[r.id];
    if (!b || b.type !== 'bottleneck') { P.go(r.id ? P.objHash(r.id) : '#necks'); return; }
    var ms = b.measures || {}, lines = P.bnLines(b), rch = P.reach(b.id) || { systems: [], missions: [] };
    P._course = null;
    var nc = P.neckCands(b), cand = nc.cand, inputs = nc.inputs;
    if (false) {
    lines.forEach(function (l) { (l.candidates || []).forEach(function (c) { cand[c] = cand[c] || []; cand[c].push(l.obj); }); (P.inn[l.obj] || []).forEach(function (k) { if ((k.type === 'could_supply' || k.type === 'supplies') && P.O[k.from] && P.O[k.from].type === 'company') { cand[k.from] = cand[k.from] || []; if (cand[k.from].indexOf(l.obj) < 0) cand[k.from].push(l.obj); } }); });
    var inputs = {};
    lines.forEach(function (l) { (P.inn[l.obj] || []).forEach(function (k) { if (k.type === 'feeds' && P.O[k.from] && P.O[k.from].type !== 'company') inputs[k.from] = l.obj; }); });
    Object.keys(inputs).forEach(function (pid) { (P.inn[pid] || []).forEach(function (k) { if ((k.type === 'could_supply' || k.type === 'supplies') && P.O[k.from]) { cand[k.from] = cand[k.from] || []; if (cand[k.from].indexOf(pid) < 0) cand[k.from].push(pid); } }); });
    }
    var edges = [];
    var cIds = Object.keys(cand).filter(function (k) { return P.O[k]; }).sort(function (a, c) { var ya = (P.out[a] || []).some(function (l) { return l.client; }) ? 1 : 0, yc = (P.out[c] || []).some(function (l) { return l.client; }) ? 1 : 0; return (yc - ya) || (rank(P.O[c]) - rank(P.O[a])); });
    var capC = P.S.expand[b.id + ':c'] ? 40 : 8, moreC = cIds.length - capC;
    var lineIds = lines.map(function (l) { return l.obj; });
    if (!lineIds.length) { var g = {}; cIds.slice(0, capC).forEach(function (c) { (cand[c] || []).forEach(function (l) { g[l] = 1; }); }); lineIds = Object.keys(g).slice(0, 8); }
    var capL = P.S.expand[b.id + ':l'] ? 40 : 8, moreL = lineIds.length - capL;
    var cNodes = cIds.slice(0, capC).map(function (c) { var cm = (P.O[c].measures || {}); return P.node(P.O[c], cm.dnd_cad ? { sub: P.m(cm.dnd_cad / 1e6) + ' DND, group' } : undefined); }); if (moreC > 0) cNodes.push({ id: 'more-c', more: 'c', n: moreC });
    var lNodes = lineIds.slice(0, capL).map(function (l) { return P.node(P.O[l]); }); if (moreL > 0) lNodes.push({ id: 'more-l', more: 'l', n: moreL });
    var inIds = Object.keys(inputs).slice(0, 8);
    var iNodes = inIds.map(function (x) { return P.node(P.O[x]); });
    inIds.forEach(function (x) { edges.push({ a: x, b: inputs[x], kind: 'n' }); });
    var neck = P.node(b, { big: true, sub: (ms.qualified_canadian || 0) + ' qualified Canadian-controlled', subRed: true });
    var sysIds = (rch.systems || []).filter(function (s) { return P.O[s]; });
    var sNodes = sysIds.map(function (s) { var dm = P.D.demand[DEMAND_OF[s]]; return P.node(P.O[s], { sub: dm ? P.m(dm.cad_year) + ' a year' : '' }); });
    var mNodes = (rch.missions || []).filter(function (m) { return P.O[m]; }).map(function (m) { return P.node(P.O[m], { label: P.O[m].name.replace(/ \(.*\)$/, '').replace(/ reconstitution.*/, ' reconstitution') }); });
    cIds.slice(0, capC).forEach(function (c) { (cand[c] || []).forEach(function (l) { edges.push({ a: c, b: l, kind: 'c' }); }); if (!(cand[c] || []).length) edges.push({ a: c, b: b.id, kind: 'c' }); });
    lineIds.slice(0, capL).forEach(function (l) { edges.push({ a: l, b: b.id, kind: 'r' }); });
    sysIds.forEach(function (s) { var dm = P.D.demand[DEMAND_OF[s]]; edges.push({ a: b.id, b: s, kind: 'r' }); });
    sysIds.forEach(function (s) { (rch.missions || []).forEach(function (m) { var rs = P.reach(s); if (!rs || rs.missions.indexOf(m) >= 0 || sysIds.length === 1) edges.push({ a: s, b: m, kind: 'n' }); }); });
    if (!sysIds.length) (rch.missions || []).forEach(function (m) { edges.push({ a: b.id, b: m, kind: 'r' }); });
    var C = P.courses(b), RK = P.rankCourses(C);
    var approver = P.SEATS[P.seat().approver];
    var ownYr = (ms.line_cad_flight || P.bnLines(b).reduce(function (a, l) { return a + (l.mid || 0); }, 0)) * P.rate('mlv');
    var dek = (ownYr ? 'The lines it covers are worth <b>' + P.m(ownYr) + '</b> a year at ' + P.rate('mlv') + ' flights. ' : '') + 'It is one of ' + P.BN.length + ' gates on <b>' + P.m(ms.gated_cad_year) + '</b> a year of programme demand: the demand runs on a Canadian-controlled chain only when all ' + P.BN.length + ' close. <b style="color:#C8102E">' + (ms.qualified_canadian || 0) + ' qualified Canadian-controlled source' + ((ms.qualified_canadian || 0) === 1 ? '' : 's') + '</b> among the ' + cIds.length + ' candidates drawn' + (function () { var k = cIds.filter(function (c) { return P.O[c] && (P.O[c].client || (P.out[c] || []).some(function (l) { return l.client; })); }).length; return k ? ' (' + k + ' from your data, not qualified)' : ''; })()  + (function () { var cr = cIds.filter(function (c) { return P.O[c] && (P.O[c].measures || {}).dnd_cad; }); return cr.length ? '; ' + cr.length + (cr.length === 1 ? ' of them holds' : ' of them hold') + ' DND contracts on record at group level (' + P.esc(P.O[cr[0]].name.split(' (')[0]) + (cr.length > 1 ? ' and others' : '') + ')' : ''; })() + '; the earliest Canadian-ready year is ' + (ms.ready_year || 'not on record') + '. ' + P.esc((b.desc || '').split('. ')[0]) + '.';
    main.innerHTML = head(P.crumb('Make sense', 'Where it narrows') + ' <span class="sep">/</span> neck', P.esc(b.name), dek, '<div class="tools" style="display:flex;gap:6px;flex-wrap:wrap">' + P.lensBar() + '</div>') +
      '<div class="cbody"><div class="gwrap" id="neckG"></div>' +
      '<section id="courses" aria-label="Courses of action" style="margin-top:10px"><div class="lab" style="color:#051C2C">' + P.ico('decide', '#051C2C', 14) + ' Decide · courses of action</div>' +
      '<p class="figline">Four ways through, on one scale. Each dot is filled by who would control the source after the choice. Investment ranges follow an EV planning rule scaled to this neck\u2019s annual line value (Build 4 to 8 times, floor C$2M to C$6M; allied qualification 0.4 to 1.5 times; second source 0.25 to 0.9 times), tier S, not a quote. Only courses that end with a Canadian or allied source are ranked. ' + (RK[0] ? 'The cheapest path to a Canadian or allied source by ' + P.NEED_BY + ' is <b>' + P.esc(RK[0].bpb + ': ' + RK[0].label.toLowerCase()) + '</b>. ' + (function () { var ca = RK.filter(function (c) { return c.after === 'canada'; })[0]; return ca && ca !== RK[0] ? 'The Canadian-controlled path by ' + P.NEED_BY + ' is <b>' + P.esc(ca.label.toLowerCase()) + '</b>, at ' + P.m(ca.inv[0]) + ' to ' + P.m(ca.inv[1]) + '. ' : ''; })() : 'No course reaches a Canadian or allied source by ' + P.NEED_BY + '. ') + 'Nothing is chosen for you: pick one, and it goes to <b>' + P.esc(approver.role + ', ' + approver.org) + '</b>, a different seat, to approve.</p>' +
      '<div id="cChart"></div><div class="opts" role="radiogroup" aria-label="Course of action">' + C.list.map(function (c) {
        return '<label><input type="radio" name="course" value="' + c.k + '"><span><b>' + P.esc(c.bpb + ': ' + c.label) + '</b>' + (RK[0] && RK[0].k === c.k ? ' <span class="recm">cheapest path to a Canadian or allied source by ' + P.NEED_BY + '</span>' : '') + (c.inv && C.unit.indexOf('Line cost') === 0 ? ' · invest ' + (c.inv[1] ? P.m(c.inv[0]) + ' to ' + P.m(c.inv[1]) : 'nothing') : '') + ' · ' + (c.cost != null ? (c.cost === 0 ? 'no new spend' : P.m(c.cost) + (C.unit.indexOf('Line cost') === 0 ? ' a year in line cost' : '')) : 'not costed') + (c.ready ? ' · ready ' + c.ready : '') + '<small>' + P.esc(c.basis) + '</small></span></label>';
      }).join('') + '</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn pri" id="propose" disabled>' + P.ico('send', '#fff', 14) + 'Propose to ' + P.esc(approver.org) + '</button><button type="button" class="btn" id="agentRun">' + P.ico('agent', '#051C2C', 14) + 'Have the agent read it first</button></div></section>' +
      '<p class="foot">Line values: ' + P.esc(P.BILLNAME.mlv) + ' bill (bom_systems.yaml, 19 Dec 2026). Gated demand: ' + P.esc((b.extra || {}).model_basis || '') + '. Course costs and ready years are EV estimates shown with their basis.</p></div>';
    P.graph(P.$('#neckG', main), { title: 'Neck of ' + b.name, cols: [{ head: 'Who could make it', nodes: cNodes }, { head: 'Inputs', nodes: iNodes }, { head: 'Lines it covers', nodes: lNodes }, { head: 'Where it narrows', nodes: [neck] }, { head: 'What it holds up', nodes: sNodes }, { head: 'Missions', nodes: mNodes }], edges: edges, lens: P.lensFn(), onMore: function (k) { P.S.expand[b.id + ':' + k] = 1; P.save(); P.render(); } });
    if (P.S.seat === 'ceo') { var cs0 = P.$('#courses', main); if (cs0) cs0.innerHTML = '<div class="lab" style="color:#051C2C">' + P.ico('decide', '#051C2C', 14) + ' Decide</div><p class="figline">Courses of action are DND\u2019s and are not shown to a supplier seat. You can quote against a line it covers, or correct your own record.</p>'; bindCommon(main); if (!P.S.sel) P.S.sel = b.id; P.viewDrawer = null; return; }
    coursesChart(P.$('#cChart', main), b, C);
    P.$$('#courses input[name=course]', main).forEach(function (rb) {
      rb.addEventListener('change', function () { P._course = rb.value; P.$('#propose', main).disabled = !P.may('propose'); P.$('#propose', main).title = P.may('propose') ? '' : 'This seat cannot propose: switch seat'; coursesChart(P.$('#cChart', main), b, C); });
    });
    P.$('#propose', main).addEventListener('click', function () { P.proposeSheet(b, C.list.filter(function (c) { return c.k === P._course; })[0]); });
    P.$('#agentRun', main).addEventListener('click', function () { P.select(b.id); setTimeout(function () { var a = P.$('[data-agent]'); if (a) a.click(); }, 30); });
    bindCommon(main);
    if (!P.S.sel) P.S.sel = b.id;
    P.viewDrawer = null;
  };

  P.proposeSheet = function (b, c) {
    if (!c) return;
    var seat = P.seat(), apK = seat.approver, ap = P.SEATS[apK];
    var src = (b.sources || []).length;
    var checks = [[apK !== P.S.seat, 'Approver is ' + P.esc(ap.role + ', ' + ap.org) + ': a different seat from the proposer (decision 0048)'], [src > 0, src ? 'Source attached: ' + P.esc(b.sources[0]) : 'No source on the bottleneck record'], [P.may('propose'), 'Within ' + P.esc(seat.org) + '\u2019s authority to propose'], [true, 'Nothing was pre-selected: ' + P.esc(seat.role) + ' chose this course']];
    var ok = checks.every(function (x) { return x[0]; });
    P.sheet('<div class="lab">' + P.ico('act', '#051C2C', 14) + ' Act · propose</div><h3>' + P.esc(seat.org) + ' proposes to ' + P.esc(c.label.toLowerCase()) + ' for ' + P.esc(b.name.toLowerCase()) + '</h3>' +
      '<p class="say">This is a <b>' + P.esc(c.bpb) + '</b> decision. It gives a path through one of the ' + P.BN.length + ' gates on <b>' + P.m(b.measures.gated_cad_year) + '</b> a year of programme demand' + (c.ready ? ', with a source ready by <b>' + c.ready + '</b>' : '') + (c.inv && c.inv[1] ? ', for a one-off investment of <b>' + P.m(c.inv[0]) + ' to ' + P.m(c.inv[1]) + '</b> (EV planning rule, tier S)' : '') + (c.cost != null && c.cost > 0 && /^Line cost/.test(P.courses(b).unit) ? ' and a line cost of ' + P.m(c.cost) + ' a year after' : '') + '. ' + P.esc(c.basis) + '</p>' +
      P.checksHtml(checks) + '<label class="lab" for="pNote">Note to the approver (optional)</label><textarea id="pNote" placeholder="What the approver should know"></textarea>' +
      '<div class="row"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn pri" id="pSend"' + (ok ? '' : ' disabled') + '>' + P.ico('send', '#fff', 14) + 'Send to ' + P.esc(ap.org) + '</button></div>', function (sh) {
        P.$('#pSend', sh).addEventListener('click', function () {
          var note = P.$('#pNote', sh).value.trim();
          var d = { id: 'D' + (P.decisions.length + 1), bn: b.id, course: c.k, label: c.label, bpb: c.bpb, inv: c.inv || null, cost: c.cost, ready: c.ready, value: b.measures.gated_cad_year, by: P.S.seat, approver: apK, status: 'awaiting', t: new Date().toISOString(), note: note };
          var e = P.write('propose', b.id, seat.org + ' proposes ' + c.bpb + ': ' + c.label + ' for ' + b.name + (c.inv && c.inv[1] ? ', invest ' + P.m(c.inv[0]) + ' to ' + P.m(c.inv[1]) + ' (EV planning rule)' : '') + ' (one of ' + P.BN.length + ' gates on ' + P.m(d.value) + ' a year; approver ' + ap.org + ')' + (note ? '. Note: ' + note : ''), { decision: d.id });
          d.entry = e.n; P.decisions.push(d); P.saveDecisions();
          P.closeSheet(); P.toast('Sent to ' + ap.org + '. Ledger entry ' + e.n); P.go('#decide');
        });
      });
  };

  /* ---------- ownership and control ---------- */
  V.owners = function (main) {
    var bills = ['mlv', 'escpp', 'tundra', 'wayfinder'];
    var W = Math.max((P.$('#canvas').clientWidth || 900) - 60, 300);
    var keys = [['canada', 'Canadian-controlled'], ['middle_power', 'Allied or middle power'], ['us', 'US-controlled'], ['other', 'Other foreign'], ['gap', 'No source on record']];
    var fill = { canada: '#2251FF', middle_power: '#C9D6FF', us: '#8C1D2C', other: '#5E1522', gap: '#fff' };
    var bars = '<svg width="' + W + '" height="' + (bills.length * 62 + 10) + '" viewBox="0 0 ' + W + ' ' + (bills.length * 62 + 10) + '" role="img" aria-label="Who controls each bill">';
    bills.forEach(function (k, i) {
      var b = P.D.bills[k], by = b.by_source_mid || {}, tot = Object.keys(by).reduce(function (a, kk) { return a + by[kk]; }, 0) || 1, x = 160, y = i * 62 + 18, w = W - 180;
      bars += '<text x="0" y="' + (y + 14) + '" class="nm">' + P.esc(P.BILLNAME[k]) + '</text><text x="0" y="' + (y + 28) + '" class="fg">' + P.m(b.top_mid) + (k === 'escpp' ? ' programme' : P.per(k)) + '</text>';
      keys.forEach(function (pair) { var kk = pair[0], v = by[kk] || 0; if (!v) return; var ww = v / tot * w; bars += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + Math.max(ww - 1, 1).toFixed(1) + '" height="24" fill="' + fill[kk] + '"' + (kk === 'gap' ? ' stroke="#B3B3B3" stroke-dasharray="3 2"' : '') + '><title>' + P.esc(kk + ': ' + P.m(v)) + '</title></rect>'; if (ww > 54) bars += '<text x="' + (x + 5).toFixed(1) + '" y="' + (y + 40) + '" class="fg' + (kk === 'us' ? ' red' : '') + '">' + Math.round(v / tot * 100) + '% ' + P.m(v) + '</text>'; x += ww; });
    });
    bars += '</svg>';
    /* foreign and unknown control on MLV lines, as a chain: controller -> company -> line */
    var lines = P.D.bills.mlv.leaves, comp = {};
    lines.forEach(function (l) { (l.candidates || []).forEach(function (c) { var o = P.O[c]; if (o && o.type === 'company' && o.cls !== 'canada') { comp[c] = comp[c] || []; comp[c].push(l); } }); });
    var cids = Object.keys(comp).sort(function (a, b) { return comp[b].reduce(function (s, l) { return s + l.mid; }, 0) - comp[a].reduce(function (s, l) { return s + l.mid; }, 0); });
    var cap = P.S.expand['owners:c'] ? 40 : 9, more = cids.length - cap; cids = cids.slice(0, cap);
    var jur = {}, edges = [], lset = {};
    cids.forEach(function (c) {
      var o = P.O[c], j = o.ctl ? 'jur:' + o.ctl : null;
      if (j && P.O[j]) { jur[j] = 1; edges.push({ a: j, b: c, kind: 'g' }); }
      comp[c].slice(0, 2).forEach(function (l) { lset[l.obj] = 1; edges.push({ a: c, b: l.obj, kind: 'c' }); });
    });
    var cn = cids.map(function (c) { return P.node(P.O[c], { sub: P.m(comp[c].reduce(function (s, l) { return s + l.mid; }, 0)) + ' of lines' }); }); if (more > 0) cn.push({ id: 'more-c', more: 'c', n: more });
    main.innerHTML = head(P.crumb('Make sense', 'Ownership and control'), 'Who controls each bill, and the foreign hands on the medium-lift vehicle',
      'Jurisdiction of ownership and control, not location. Each bar splits a bill by who controls today\u2019s source. Below, the candidates on MLV lines that are not Canadian-controlled, from their controlling country to the lines they could supply, ordered by line value.', '<div class="tools" style="display:flex;gap:6px;flex-wrap:wrap">' + P.lensBar() + '</div>') +
      '<div class="cbody"><div style="margin:8px 0 18px">' + bars + '</div><div class="gwrap" id="own"></div><p class="foot">Control: registry records with their basis and grade; a subsidiary takes its group\u2019s country. Right of correction applies to every named party.</p></div>';
    P.graph(P.$('#own', main), { title: 'Foreign control on MLV lines', cols: [{ head: 'Controlled from', nodes: Object.keys(jur).map(function (j) { return P.node(P.O[j]); }) }, { head: 'Company', nodes: cn }, { head: 'Line it could supply', nodes: Object.keys(lset).map(function (l) { return P.node(P.O[l]); }) }], edges: edges, lens: P.lensFn(), onMore: function () { P.S.expand['owners:c'] = 1; P.save(); P.render(); } });
    bindCommon(main);
    P.viewDrawer = null;
  };
})();
