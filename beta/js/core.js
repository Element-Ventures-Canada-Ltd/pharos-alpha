/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 core: data indexes, seats, state, routing (plain #names), frame, ledger, sheets, search.
   Separate line from the 6.18.1 CRC seat build. */
(function () {
  'use strict';
  var P = window.P = {};
  P.VERSION = 'Beta 0.5.19';
  P.CHANGELOG = [
    ['0.5.19', '20 Dec 2026, public ship', 'CFO board for the Capital and commercial seat: capital to the Q4 2030 medium-launch first attempt with editable inputs (Government of Canada share 40%, anchor flights, price, 15% hurdle, Vancouver lights-out factory option) and live results, budget by objective, sensitivities and stage gates. Capital line and stage gates stay on the MLV objects.'],
    ['0.5.18', '20 Dec 2026, public ship', 'Trade web 0.3: the product space shows sector names on the map and spreads the dense core.'],
    ['0.5.17', '20 Dec 2026, public ship', 'Seat dashboards 1.1: every seat now takes inputs and gives outputs (levers, filters, queries, a returns grid and a funding split). Every dashboard action is written to the ledger; a proposed decision waits for a different seat.'],
    ['0.5.16', '20 Dec 2026, public ship', 'Federation made visible: a "lives in" chip on every object and a strip naming the nodes behind each view, both labelled as a demo (nothing is federated yet; the working node protocol is in 1.0).'],
    ['0.5.15', '20 Dec 2026, public ship', 'Public ship build: the defence demand radar and the C$22B call (#radar), a trade knowledge graph from country to product class to bill (#tgraph), the product complexity matrix with the country complexity ladder (#pspace), and the turbopump reference drawings (#tpref). Federal contract values shown as public. Demo seats, no sign-in.'],
    ['0.5.14', '20 Dec 2026, 00:56', 'Redesign from Azon: one prose typeface, an 11px size floor, AA contrast, calmer surfaces, roomier rails and rows, clear hover and focus; accordions and an order-of-operations layout on every view with a Sources and method button; pan and zoom on graphs; a Standard / Galaxy workspace switch that opens the public Supply Chain Galaxy map. All 0.5.13 content kept (same data, scripts and views).'],
    ['0.5.13', '19 Dec 2026, 17:58', 'Data and decisions. One record per company: AP&C, Tekna, Honeywell Cambridge (ex-COM DEV) and nine other entities recorded two or three times are merged, with every link repointed and old names kept as also-known-as. Forecasts now resolve themselves from dated notices (CanadaBuys, Gazette, contracts, or a feed brought in Connect data); the hand buttons are gone and only evidence is scored. The review queue now scores urgency against the 2030 flight (lead time plus qualification) and the Annex B categories each line touches. Library connections say how many steps the registry backs.'],
    ['0.5.12', '19 Dec 2026, 17:14', 'Each function seat gets its own Dashboard tab (answer and action first, three MECE parts, in the idiom the seat already uses: Evidence, Vizro, Grafana, Metabase, Superset, Lightdash, Redash). New Trade and complexity view (#trade): product space, step distance and the bet builder. Objects that map to a traded class now say how complex it is, how far Canada is from making it and what a first plant does for the firm, the region and Canada.'],
    ['0.5.11', '19 Dec 2026, 17:03', 'Layout: right rail shows the open issues of the entity in view (CRC, NordSpace, Telesat, Reaction Dynamics, Burloak or the whole portfolio), ranked for the function seat; click one to work it out in the middle (#issue) and propose the next step.'],
    ['0.5.10', '19 Dec 2026, 16:46', 'Seven function seats chosen and set as the default in the seat picker.'],
    ['0.5.9', '19 Dec 2026, 16:50', 'Seats page: five, six or seven function seats side by side, each with its objective, top rail and R&R origin; seventh seat governance and project management; switch the set in use.'],
    ['0.5.8', '19 Dec 2026, 16:40', 'Trade dependencies on 194 bill lines and parts: Canada\u2019s imports by bloc and supplier, world supply and Canada\u2019s rank, made-from classes (Harvard Atlas, CC0, 2019 and 2024).'],
    ['0.5.7', '19 Dec 2026, 16:29', 'Six function seats; 519 registry additions approved; deep major-projects ratchet (394 objects); version shown on screen.'],
    ['0.5.6', '19 Dec 2026, 16:18', 'Top rail follows the seat, with live counts; FID criteria on counterparties; stage gates on the programme.'],
    ['0.5.5', '19 Dec 2026, 15:56', 'Red team 7 fixes (supplier seat, two-seat approval, money units, people labels); allied markets with year-by-year backcasts; capital line on every object.'],
    ['0.5.4', '19 Dec 2026, 15:48', 'Learn: 22 forecasts scored as they resolve, lessons bank.'],
    ['0.5.3', '19 Dec 2026, 15:46', 'Macro admin seat: portfolio rule check, review queue, fused signals, value chain, named people lines, use-case library (major projects, Timmins SEZ, BOREALIS).'],
    ['0.5.2', '19 Dec 2026, 15:36', 'Earlier revisions removed everywhere; named agent panel.'],
    ['0.5.1', '19 Dec 2026, 15:34', 'Turbopump buy list.'],
    ['0.5.0', '19 Dec 2026, 12:00', 'Designed build on the new data: object pages, bottlenecks with courses of action, costed bills, people lines, Sense inbox, ledger, RFI page.']
  ];
  P.DATE = '20 Dec 2026';
  P.NEED_BY = 2030; /* stress test target year (stress_mlv2030.yaml target.year) */

  /* ---------- helpers ---------- */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  P.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  P.$ = function (sel, root) { return (root || document).querySelector(sel); };
  P.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  P.ico = function (name, color, size, sw) {
    var d = window.ICONS[name] || window.ICONS.part;
    return '<svg class="ico" viewBox="0 0 24 24" width="' + (size || 16) + '" height="' + (size || 16) + '" fill="none" stroke="' + (color || 'currentColor') + '" stroke-width="' + (sw || 1.5) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  };
  P.gico = function (name, x, y, color, size) {
    var k = size / 24;
    return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + k.toFixed(4) + ')" fill="none" stroke="' + color + '" stroke-width="' + (1.5 / k).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round">' + (window.ICONS[name] || window.ICONS.part) + '</g>';
  };
  /* money: inputs are C$ millions */
  P.m = function (v, dp) {
    if (v == null || isNaN(v)) return 'not costed';
    var a = Math.abs(v);
    if (a >= 1000) return 'C$' + (v / 1000).toFixed(a >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'B';
    if (a >= 100) return 'C$' + Math.round(v) + 'M';
    if (a >= 10) return 'C$' + v.toFixed(dp == null ? 1 : dp).replace(/\.0$/, '') + 'M';
    if (a >= 1) return 'C$' + v.toFixed(dp == null ? 2 : dp).replace(/0$/, '').replace(/\.0$/, '') + 'M';
    if (a >= 0.01) return 'C$' + (v * 1000).toFixed(0) + 'k';
    return 'C$' + Math.round(v * 1e6).toLocaleString('en-CA');
  };
  P.n = function (v) { return Number(v).toLocaleString('en-CA'); };
  P.date = function (iso) {
    if (!iso) return '';
    var d = new Date(String(iso).slice(0, 10) + 'T12:00:00Z');
    if (isNaN(d)) return String(iso);
    return d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  };
  P.store = {
    get: function (k, dflt) { try { var v = localStorage.getItem('pharos-b05-' + k); return v ? JSON.parse(v) : dflt; } catch (e) { return dflt; } },
    set: function (k, v) { try { localStorage.setItem('pharos-b05-' + k, JSON.stringify(v)); } catch (e) { /* storage off: session only */ } }
  };
  P.toast = function (msg) {
    var old = P.$('.toast'); if (old && old.parentNode) old.parentNode.removeChild(old);
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  };

  /* ---------- control grammar ---------- */
  P.CTL = {
    canada: { fill: '#2251FF', icon: '#FFFFFF', stroke: '#2251FF', dash: null, label: 'Canadian-controlled' },
    middle_power: { fill: '#C9D6FF', icon: '#051C2C', stroke: '#8FB0FF', dash: null, label: 'Allied or middle power' },
    us: { fill: '#8C1D2C', icon: '#FFFFFF', stroke: '#8C1D2C', dash: null, label: 'US-controlled' },
    other_foreign: { fill: '#5E1522', icon: '#FFFFFF', stroke: '#5E1522', dash: null, label: 'Other foreign' },
    unknown: { fill: '#FFFFFF', icon: '#4D4D4D', stroke: '#B3B3B3', dash: '3 2.5', label: 'No source on record' },
    none: { fill: '#FFFFFF', icon: '#051C2C', stroke: '#051C2C', dash: null, label: '' },
    people: { fill: 'url(#hatch)', icon: '#051C2C', stroke: '#051C2C', dash: null, label: 'People' }
  };
  P.clsOf = function (o) {
    if (!o) return 'unknown';
    if (o.type === 'occupation/crew' || o.type === 'person' || o.kind === 'people') return 'people';
    if (o.cls && P.CTL[o.cls]) return o.cls;
    if (o.type === 'company' || o.type === 'facility') return 'unknown';
    return 'none';
  };
  P.dotHtml = function (cls) {
    var c = P.CTL[cls] || P.CTL.unknown;
    if (cls === 'unknown') return '<i class="dot unknown"></i>';
    if (cls === 'none') return '<i class="dot" style="background:#fff;border:1px solid #051C2C"></i>';
    if (cls === 'people') return '<i class="dot" style="background:repeating-linear-gradient(45deg,#051C2C 0 1.5px,#fff 1.5px 4px);border:1px solid #051C2C"></i>';
    return '<i class="dot" style="background:' + c.fill + '"></i>';
  };
  var ICON_MAP = { 'material/input': 'material', 'chain role': 'role', 'occupation/crew': 'crew', 'government body': 'agency', 'jurisdiction': 'flag', 'mission area': 'mission', 'risk card': 'risk', 'data source': 'data' };
  P.iconOf = function (o) {
    if (!o) return 'part';
    var n = (o.name || '').toLowerCase();
    if (o.type === 'bottleneck') return 'bottleneck';
    if (o.type === 'system') return /escp|satellite|wayfinder/i.test(o.name) ? 'satellite' : 'vehicle';
    if (o.type === 'part' || o.type === 'service') {
      if (/turbopump/.test(n)) return 'turbopump';
      if (/bearing/.test(n)) return 'bearing';
      if (/seal/.test(n)) return 'seal';
      if (/valve/.test(n)) return 'valve';
      if (/engine|chamber|nozzle|injector/.test(n)) return 'engine';
      if (/tank/.test(n)) return 'tank';
      if (/avionic|computer|electronic|chip/.test(n)) return 'chip';
      if (/print|additive/.test(n)) return 'print';
      if (/test|qualif|inspection|scan/.test(n)) return 'test';
      if (o.type === 'service') return 'service';
      return 'part';
    }
    if (ICON_MAP[o.type]) return ICON_MAP[o.type];
    if (o.icon && window.ICONS[o.icon]) return o.icon;
    return window.ICONS[o.type] ? o.type : 'part';
  };
  P.TYPE_LABEL = function (o) {
    var t = o.type;
    if (t === 'part' && o.extra && o.extra.kind === 'people') return 'People line';
    return t.charAt(0).toUpperCase() + t.slice(1);
  };

  /* ---------- seats (decision 0048: a different seat approves) ---------- */
  P.WORDNUM = function (n) { return ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'][n] || String(n); };
  P.SEATS = {
    csd: { ab: '3C', role: 'Commander', org: '3 Canadian Space Division', home: 'check',
      objective: 'Assured access to orbit for ESCP-P and sovereign medium lift, with no line of the chain held by one foreign controller',
      may: ['propose', 'approve', 'request', 'route', 'signal', 'correct'], approver: 'admmat' },
    admmat: { ab: 'AM', role: 'Director, space procurement', org: 'ADM(Mat)', home: 'decide',
      objective: 'Buy the capability on time at a defensible price: every gated line has a priced Build, Partner or Buy path',
      may: ['propose', 'approve', 'request', 'route', 'signal', 'quote', 'correct'], approver: 'csd' },
    prime: { ab: 'LC', role: 'Supply chain lead', org: 'Launch company (prime)', home: 'buy',
      objective: 'Cost the medium-lift vehicle down to C$65M a flight and close the turbopump lines that have no Canadian-controlled source',
      may: ['propose', 'request', 'route', 'quote', 'correct'], approver: 'admmat' },
    ceo: { ab: 'BC', role: 'Chief executive', org: 'Burloak Technologies (supplier seat)', home: 'obj:e:0017',
      objective: 'See where my firm sits in Canada\u2019s chain, what my May 2026 change of control means to buyers, and where the demand is',
      may: ['request', 'correct', 'quote'], approver: 'admmat' },
    fund: { ab: 'TF', role: 'Programme officer', org: 'Training fund', home: 'people',
      objective: 'Close the 2035 shortfall of people at the lowest cost per qualified person',
      may: ['propose', 'request', 'route', 'signal'], approver: 'admmat' },
    /* function seats: editable templates any organisation takes up (after the R&R management structure, 2020) */
    fse: { ab: 'SE', role: 'Science and engineering', org: 'Function seat', home: 'necks', fn: true,
      objective: 'Get every critical part from concept select to a qualified design, with a named Canadian or allied maker behind it',
      may: ['propose', 'request', 'route', 'signal', 'correct'], approver: 'admmat' },
    fops: { ab: 'OS', role: 'Operations and supply chain', org: 'Function seat', home: 'buy', fn: true,
      objective: 'Every line sourced, contracted and on schedule at the target cost',
      may: ['propose', 'request', 'route', 'quote', 'signal', 'correct'], approver: 'admmat' },
    flr: { ab: 'LR', role: 'Legal and regulatory', org: 'Function seat', home: 'owners', fn: true,
      objective: 'Licences, controlled-goods, export and ownership-and-control questions cleared before they hold up a line',
      may: ['propose', 'request', 'route', 'correct'], approver: 'admmat' },
    ftc: { ab: 'TC', role: 'Trade and cooperation', org: 'Function seat', home: 'library', fn: true,
      objective: 'Place Canadian firms in allied markets (STARLIFT, DIANA, Five Eyes) and keep partners and communities aligned',
      may: ['propose', 'request', 'route', 'signal'], approver: 'admmat' },
    fhc: { ab: 'HI', role: 'Human capital and intellectual property', org: 'Function seat', home: 'people', fn: true,
      objective: 'Close the 2035 people gap and hold the IP that makes each line Canadian',
      may: ['propose', 'request', 'route', 'signal'], approver: 'admmat' },
    fgov: { ab: 'GP', role: 'Governance and project management', org: 'Function seat', home: 'check', fn: true,
      objective: 'Every gate met on time and on budget, every decision taken by the right seat with its reason kept',
      may: ['propose', 'approve', 'request', 'route', 'signal', 'correct'], approver: 'admmat' },
    fcap: { ab: 'CC', role: 'Capital and commercial', org: 'Function seat', home: 'obj:sys:mlv', fn: true,
      objective: 'Fund the 2030 launch to final investment decision and price it so the capital earns its return',
      may: ['propose', 'request', 'route', 'quote', 'signal'], approver: 'admmat' }
  };
  P.seat = function () { return P.SEATS[P.S.seat] || P.SEATS.csd; };
  P.may = function (what) { return P.seat().may.indexOf(what) >= 0; };

  /* ---------- state ---------- */
  P.S = P.store.get('state', null) || {};
  var DEF = { seat: 'csd', launch: 'all', lens: 'ctl', annex: '', sel: null, rate: {}, target: {}, lev: {}, expand: {}, dismissed: {}, people_sim: false, lang: 'en' };
  Object.keys(DEF).forEach(function (k) { if (P.S[k] == null) P.S[k] = DEF[k]; });
  P.save = function () { P.store.set('state', P.S); };
  P.decisions = P.store.get('decisions', []);
  P.saveDecisions = function () { P.store.set('decisions', P.decisions); };

  /* ---------- data ---------- */
  P.load = function (cb) {
    fetch('data.json').then(function (r) { return r.json(); }).then(function (D) {
      P.D = D; P.index(); setTimeout(cb, 0);
    }).catch(function (e) {
      P.$('#canvas').innerHTML = '<div class="chead"><h1>The data file did not load</h1><p class="dek">' + P.esc(e.message) + '</p></div>';
    });
  };
  P.FLOW = { could_supply: 1, supplies: 1, feeds: 1, part_of: 1, staffs: 1, funds: 1, gates: 1 };
  P.index = function () {
    var D = P.D;
    P.O = {}; P.IDX = {}; P.out = {}; P.inn = {};
    D.objects.forEach(function (o, i) { P.O[o.id] = o; P.IDX[o.id] = i; P.out[o.id] = []; P.inn[o.id] = []; });
    var MG = ((D.meta || {}).merged_19dec || {}).map || {}; P.MERGED = MG;
    Object.keys(MG).forEach(function (old) { if (P.O[MG[old]] && !P.O[old]) { P.O[old] = P.O[MG[old]]; P.IDX[old] = P.IDX[MG[old]]; } });
    D.links.forEach(function (l) {
      if (!P.O[l.from] || !P.O[l.to]) return;
      P.out[l.from].push(l); P.inn[l.to].push(l);
    });
    P.LINE = {}; P.BILL_OF = {};
    Object.keys(D.bills).forEach(function (k) {
      var b = D.bills[k]; b.byId = {}; b.kids = {};
      b.lines.forEach(function (l) { b.byId[l.id] = l; P.LINE[l.obj] = l; P.BILL_OF[l.obj] = k; if (l.parent) (b.kids[l.parent] = b.kids[l.parent] || []).push(l); });
      b.root = b.lines.filter(function (l) { return !l.parent; })[0];
      b.leaves = b.lines.filter(function (l) { return l.leaf; });
    });
    P.LEVER = {}; D.levers.forEach(function (v) { P.LEVER[v.id] = v; });
    Object.keys(D.reach).forEach(function (k) { var r = D.reach[k]; ['systems', 'missions', 'programmes', 'streams'].forEach(function (f) { if (!Array.isArray(r[f])) r[f] = []; }); });
    P.SCEN = D.bottlenecks.filter(function (id) { return /scenario/.test(id); });
    P.BN = D.bottlenecks.filter(function (id) { return !/scenario/.test(id); }).map(function (id) { return P.O[id]; }).filter(Boolean);
    /* Annex B FOCI by rule: controlled from outside Canada, or a change of control on record */
    D.objects.forEach(function (o) {
      if ((o.type === 'company' || o.type === 'facility') && (o.cls === 'us' || o.cls === 'other_foreign' || o.control_change)) {
        o.annexB = (o.annexB || []).slice(); if (o.annexB.indexOf('FOCI') < 0) o.annexB.push('FOCI');
        if (!o.annexB_basis) o.annexB_basis = 'FOCI by rule: ' + (o.control_change ? 'a change of control is on record' : 'controlled from outside Canada') + '. Other categories need an analyst tag.';
      }
    });
    P.BN.forEach(function (b) { b.measures = b.measures || {}; });
    /* search index */
    P.SX = D.objects.map(function (o) { return { o: o, s: (o.name + ' ' + (o.aka || []).join(' ') + ' ' + o.type).toLowerCase() }; });
  };
  P.oid = function (id) { return P.IDX[id]; };
  P.objHash = function (id) { return P.IDX[id] == null ? '#data' : '#obj-' + P.IDX[id]; };
  P.reach = function (id) { return P.D.reach[id] || null; };
  P.bnLines = function (bn) { return ((bn.extra && bn.extra.lines) || []).map(function (id) { return P.LINE[id]; }).filter(Boolean); };
  P.rate = function (k) { var b = P.D.bills[k]; return P.S.rate[k] || b.default_rate || 1; };

  /* ---------- routing: plain #names only ---------- */
  P.VIEWS = {};
  P.route = function () {
    var h = (location.hash || '').replace(/^#/, '');
    if (!h) h = P.seatHome();
    var m;
    if ((m = /^obj-(\d+)$/.exec(h))) return { v: 'obj', id: P.D.objects[+m[1]] ? P.D.objects[+m[1]].id : null };
    if ((m = /^neck-(\d+)$/.exec(h))) return { v: 'neck', id: P.D.objects[+m[1]] ? P.D.objects[+m[1]].id : null };
    if ((m = /^bill-([a-z]+)$/.exec(h))) return { v: 'bill', id: P.D.bills[m[1]] ? m[1] : 'mlv' };
    if (P.VIEWS[h]) return { v: h };
    return { v: 'home' };
  };
  P.seatHome = function () {
    var h = P.seat().home;
    if (h.indexOf('obj:') === 0) return 'obj-' + P.IDX[h.slice(4)];
    return h;
  };
  P.go = function (hash) {
    if (location.hash === hash) P.render(); else location.hash = hash;
  };
  P.openObj = function (id) {
    if (!P.O[id]) return;
    if (P.O[id].type === 'bottleneck') return P.go('#neck-' + P.IDX[id]);
    P.go(P.objHash(id));
  };
  P.select = function (id) { P.S.sel = id; P._drawerMin = false; P.save(); P.renderDrawer(); P.markSel(); };
  P.markSel = function () {
    P.$$('svg .nd').forEach(function (g) { g.classList.toggle('sel', g.getAttribute('data-id') === P.S.sel); });
  };

  /* ---------- the frame (from 6.18.1 via design track A) ---------- */
  P.TABS = [
    { h: 'home', i: 'home', l: 'Home' },
    { h: 'buy', i: 'turbopump', l: 'Rocket turbopump' },
    { h: 'bill-escpp', i: 'satellite', l: 'ESCP-P' },
    { h: 'people', i: 'crew', l: 'Workforce' },
    { h: 'bill-mlv', i: 'money', l: 'MLV cost-down' },
    { h: 'bill-tundra', i: 'vehicle', l: 'Tundra light launch' }
  ];
  /* the top rail follows the seat: each seat's own key issues, with live counts */
  P.SEAT_TABS = {
    csd: [['home', 'home', 'Home'], ['check', 'check', 'Portfolio check'], ['necks', 'bottleneck', 'Where it narrows'], ['bill-escpp', 'satellite', 'ESCP-P'], ['decide', 'decide', 'Decisions'], ['library', 'layers', 'Use-case library']],
    admmat: [['decide', 'decide', 'Decisions'], ['check', 'check', 'Portfolio check'], ['rfi', 'doc', 'Against the RFI'], ['buy', 'turbopump', 'Buy list'], ['ready', 'clock', 'Readiness'], ['library', 'layers', 'Use-case library']],
    prime: [['buy', 'turbopump', 'Rocket turbopump'], ['bill-mlv', 'money', 'MLV cost-down'], ['necks', 'bottleneck', 'Where it narrows'], ['people', 'crew', 'Workforce'], ['bill-tundra', 'vehicle', 'Tundra light launch']],
    ceo: [['home', 'home', 'Home'], ['check', 'check', 'My lines'], ['sense', 'sense', 'Signals on my record'], ['owners', 'lens', 'Ownership and control'], ['buy', 'turbopump', 'Quotes asked of me']],
    fund: [['people', 'crew', 'Workforce'], ['ready', 'clock', 'Readiness'], ['learn', 'learn', 'Forecasts and lessons'], ['library', 'layers', 'Use-case library']],
    fse: [['dash', 'indicator', 'Dashboard'], ['necks', 'bottleneck', 'Where it narrows'], ['bill-mlv', 'money', 'MLV bill'], ['ready', 'clock', 'Readiness against the gates'], ['check', 'check', 'Qualified on record']],
    fops: [['dash', 'indicator', 'Dashboard'], ['buy', 'turbopump', 'Buy list'], ['tpref', 'turbopump', 'Turbopump drawings'], ['check', 'check', 'Portfolio check'], ['necks', 'bottleneck', 'Where it narrows'], ['bill-mlv', 'money', 'Cost-down'], ['sense', 'sense', 'Signals']],
    flr: [['dash', 'indicator', 'Dashboard'], ['owners', 'lens', 'Ownership and control'], ['rfi', 'doc', 'Against the RFI'], ['sense', 'sense', 'Control changes'], ['decide', 'decide', 'Decisions'], ['ledger', 'ledger', 'Ledger']],
    ftc: [['dash', 'indicator', 'Dashboard'], ['tgraph', 'globe', 'Trade knowledge graph'], ['pspace', 'globe', 'Product complexity matrix'], ['radar', 'sense', 'Defence demand radar'], ['trade', 'globe', 'Bet builder'], ['library', 'layers', 'Allied markets and projects'], ['map', 'layers', 'Supply map'], ['owners', 'lens', 'Who controls what'], ['sense', 'sense', 'Signals']],
    fhc: [['dash', 'indicator', 'Dashboard'], ['people', 'crew', 'People lines'], ['ready', 'clock', 'Readiness'], ['learn', 'learn', 'Forecasts and lessons'], ['library', 'layers', 'Use-case library']],
    fgov: [['dash', 'indicator', 'Dashboard'], ['radar', 'sense', 'Defence demand radar'], ['check', 'check', 'Portfolio check'], ['decide', 'decide', 'Decisions'], ['ready', 'clock', 'Gates and readiness'], ['ledger', 'ledger', 'Ledger'], ['learn', 'learn', 'Forecasts and lessons']],
    fcap: [['dash', 'indicator', 'Dashboard'], ['cfo', 'money', 'CFO board'], ['obj:sys:mlv', 'money', 'Capital to 2030'], ['bill-mlv', 'money', 'Cost-down'], ['decide', 'decide', 'Decisions'], ['library', 'layers', 'Use-case library'], ['learn', 'learn', 'Forecasts']]
  };
  P.SEAT_SETS = {
    5: ['fse', 'fops', 'flr', 'ftc', 'fhc'],
    6: ['fse', 'fops', 'flr', 'ftc', 'fhc', 'fcap'],
    7: ['fgov', 'fse', 'fops', 'flr', 'ftc', 'fhc', 'fcap']
  };
  P.seatSet = function () { return P.SEAT_SETS[P.S.seatSet || 7]; };
  P.tabsFor = function (seat) {
    var T = P.SEAT_TABS[seat] || P.SEAT_TABS.csd, cnt = {};
    try {
      cnt.decide = P.decisions.filter(function (d) { return d.status === 'awaiting' && d.approver === seat; }).length;
      cnt.sense = P.alerts ? P.alerts().length : 0;
      var R = P.S.reviews || {}; cnt.check = Object.keys(R).filter(function (k) { return R[k].status === 'open' && R[k].to === seat; }).length;
      cnt.necks = (P.BN || []).length;
    } catch (e) {}
    return T.map(function (t) { var h = t[0].indexOf('obj:') === 0 ? 'obj-' + P.IDX[t[0].slice(4)] : t[0]; return { h: h, i: t[1], l: t[2] + (cnt[t[0]] ? ' \u00b7 ' + cnt[t[0]] : '') }; });
  };
  P.RAIL = [
    { k: 'wb', l: 'Work backwards', rfi: '', line: 'From the 2035 objective back to today', items: [['home', 'home', 'Home'], ['ready', 'clock', 'Readiness against the gates'], ['rfi', 'doc', 'Against the RFI, Annex A']] },
    { k: 'sense', l: 'Sense', rfi: 'RFI 2.1(a)', line: 'Scan and illuminate the supply chain and supplier network', items: [['sense', 'sense', 'Inbox'], ['radar', 'sense', 'Defence demand radar'], ['data', 'data', 'Connect data']] },
    { k: 'make', l: 'Make sense', rfi: 'RFI 2.1(b)', line: 'Diagnose and analyse risks to resilience', items: [['check', 'check', 'Portfolio check'], ['library', 'layers', 'Use-case library'], ['seats', 'people', 'Seats: 5, 6 or 7'], ['dash', 'indicator', 'Dashboards'], ['trade', 'globe', 'Trade and complexity'], ['tgraph', 'globe', 'Trade knowledge graph'], ['pspace', 'globe', 'Product complexity matrix'], ['radar', 'sense', 'Defence demand radar'], ['tpref', 'turbopump', 'Turbopump drawings'], ['map', 'layers', 'Supply map'], ['necks', 'bottleneck', 'Where it narrows'], ['owners', 'lens', 'Ownership and control']] },
    { k: 'decide', l: 'Decide', rfi: 'RFI 2.1(c)', line: 'Develop mitigation recommendations from the risk analyses', items: [['issue', 'flag', 'Open issues'], ['cfo', 'money', 'CFO board'], ['buy', 'turbopump', 'Buy list'], ['decide', 'decide', 'Decisions']] },
    { k: 'act', l: 'Act', rfi: 'RFI 2.1(d)', line: 'Socialise recommendations through appropriate channels', items: [['people', 'crew', 'Portfolio and workforce'], ['ledger', 'ledger', 'Ledger']] },
    { k: 'learn', l: 'Learn', rfi: '', line: 'Replay what was decided and what it moved', items: [['learn', 'learn', 'Replay and correction']] }
  ];
  P.PALETTE = [
    ['company', 'company', 'Company'], ['part', 'part', 'Part'], ['service', 'service', 'Service'], ['material/input', 'material', 'Material'],
    ['occupation/crew', 'crew', 'Crew'], ['programme', 'programme', 'Programme'], ['government body', 'agency', 'Agency'], ['system', 'vehicle', 'System'],
    ['bottleneck', 'bottleneck', 'Bottleneck'], ['mission', 'mission', 'Mission'], ['person', 'owner', 'Person'], ['jurisdiction', 'flag', 'Country']
  ];
  P.MARK = '<svg class="mk" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><g><path d="M84 66Q150 -6 216 66" fill="none" stroke="#B3B3B3" stroke-width="15" stroke-linecap="round"/><circle cx="150" cy="26" r="14" fill="#B3B3B3"/></g><g transform="rotate(90 150 150)"><path d="M97 54Q150 0 203 54" fill="none" stroke="#B3B3B3" stroke-width="15" stroke-linecap="round"/><circle cx="150" cy="26" r="14" fill="#B3B3B3"/></g><g transform="rotate(180 150 150)"><path d="M97 54Q150 0 203 54" fill="none" stroke="#B3B3B3" stroke-width="15" stroke-linecap="round"/><circle cx="150" cy="26" r="14" fill="#B3B3B3"/></g><g transform="rotate(270 150 150)"><path d="M97 54Q150 0 203 54" fill="none" stroke="#B3B3B3" stroke-width="15" stroke-linecap="round"/><circle cx="150" cy="26" r="14" fill="#B3B3B3"/></g><rect x="125" y="67" width="50" height="50" rx="6" fill="#00A9F4" transform="rotate(45 150 92)"/><rect x="67" y="125" width="50" height="50" rx="6" fill="#2251FF" transform="rotate(45 92 150)"/><rect x="183" y="125" width="50" height="50" rx="6" fill="#8FB0FF" transform="rotate(45 208 150)"/><rect x="125" y="183" width="50" height="50" rx="6" fill="#051C2C" transform="rotate(45 150 208)"/><circle cx="150" cy="150" r="16" fill="#B3B3B3"/></svg>';

  P.FR = { 'Home': 'Accueil', 'Work backwards': 'Planifier à rebours', 'Sense': 'Détecter', 'Make sense': 'Comprendre', 'Decide': 'Décider', 'Act': 'Agir', 'Learn': 'Apprendre',
    'Readiness against the gates': 'État de préparation aux jalons', 'Against the RFI, Annex A': 'Par rapport à la DDR, annexe A', 'Inbox': 'Boîte de réception', 'Connect data': 'Connecter des données', 'Supply map': 'Carte d\u2019approvisionnement',
    'Where it narrows': 'Points d\u2019étranglement', 'Ownership and control': 'Propriété et contrôle', 'Decisions': 'Décisions', 'Buy list': 'Liste d\u2019achats', 'Portfolio check': 'Contr\u00f4le du portefeuille', 'Portfolio and workforce': 'Portefeuille et main-d\u2019œuvre', 'Ledger': 'Registre des actions',
    'Replay and correction': 'Relecture et correction', 'Rocket turbopump': 'Turbopompe de fusée', 'Workforce': 'Main-d\u2019œuvre', 'MLV cost-down': 'Réduction des coûts du lanceur moyen', 'Tundra light launch': 'Lanceur léger Tundra',
    'Search anything': 'Rechercher', 'Export': 'Exporter', 'Route': 'Acheminer', 'Palette · object types': 'Palette · types d\u2019objets', 'Canadian-controlled': 'Sous contrôle canadien', 'Allied': 'Allié',
    'US-controlled': 'Sous contrôle américain', 'Other foreign': 'Autre étranger', 'No source': 'Aucune source', 'Where it narrows ': 'Point d\u2019étranglement',
    'Scan and illuminate the supply chain and supplier network': 'Examiner et éclairer la chaîne d\u2019approvisionnement et le réseau de fournisseurs',
    'Diagnose and analyse risks to resilience': 'Diagnostiquer et analyser les risques pour la résilience',
    'Develop mitigation recommendations from the risk analyses': 'Élaborer des recommandations d\u2019atténuation à partir des analyses de risques',
    'Socialise recommendations through appropriate channels': 'Diffuser les recommandations par les voies appropriées',
    'From the 2035 objective back to today': 'De l\u2019objectif 2035 jusqu\u2019à aujourd\u2019hui', 'Replay what was decided and what it moved': 'Relire ce qui a été décidé et ce que cela a changé' };
  P.t = function (s) { return P.S.lang === 'fr' && P.FR[s] ? P.FR[s] : s; };

  P.renderFrame = function (r) {
    var seat = P.seat();
    var cls = [['all', 'All'], ['light', 'Light'], ['medium', 'Medium'], ['heavy', 'Heavy']].map(function (c) {
      var on = P.S.launch === c[0];
      return '<button type="button" data-launch="' + c[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + (c[0] !== 'all' ? P.ico('vehicle', on ? '#2251FF' : '#8A8F95', 14) : '') + c[1] + '</button>';
    }).join('');
    var seatOpts = Object.keys(P.SEATS).filter(function (k) { return !P.SEATS[k].fn || P.seatSet().indexOf(k) >= 0 || k === P.S.seat; }).map(function (k) { var s = P.SEATS[k]; return '<option value="' + k + '"' + (k === P.S.seat ? ' selected' : '') + '>' + P.esc(s.role + ' · ' + s.org) + '</option>'; }).join('');
    P.$('#bar').innerHTML =
      '<button type="button" class="brand" id="brandHome" style="border:0;background:none;padding:0 6px 0 0" aria-label="PHAROS home">' + P.MARK + '<span class="wm"><b>PHAROS</b><small>Element Ventures (Canada) Ltd.</small></span></button>' +
      '<span class="inst">canada-space · ' + P.esc(seat.org) + '</span>' +
      '<div class="seg" role="group" aria-label="Launch class">' + cls + '</div>' +
      '<button type="button" class="search" id="openSearch" aria-label="Search anything (Ctrl K)">' + P.ico('search', '#4D4D4D', 15) + '<span>' + P.t('Search anything') + '</span><kbd>Ctrl K</kbd></button>' +
      '<span class="asof">As of ' + P.DATE + '</span><span class="verpill" title="' + P.esc(P.CHANGELOG.map(function (c) { return c[0] + ' (' + c[1] + '): ' + c[2]; }).join('\n')) + '">' + P.VERSION + ' · ' + P.DATE + '</span>' +
      '<button type="button" class="btn exp" id="btnExport" aria-label="Export">' + P.ico('export', '#051C2C', 15) + '<span class="bt">' + P.t('Export') + '</span></button>' +
      '<button type="button" class="btn pri rt" id="btnRoute"' + (P.may('route') ? '' : ' disabled title="This seat cannot route"') + ' aria-label="Route">' + P.ico('route', '#fff', 15) + '<span class="bt">' + P.t('Route') + '</span></button>' +
      '<div class="lang" role="group" aria-label="Language"><button type="button" data-lang="en" class="' + (P.S.lang === 'en' ? 'on' : '') + '">EN</button><button type="button" data-lang="fr" class="' + (P.S.lang === 'fr' ? 'on' : '') + '">FR</button></div>' +
      '<label class="role" title="Switch seat. Demo: seats have no sign-in in this Beta"><span class="av">' + seat.ab + '</span><span>' + P.esc(seat.role) + ' <small>· ' + P.esc(seat.org) + '</small></span>' + P.ico('chev', '#4D4D4D', 14) +
      '<select id="seatSel" aria-label="Seat">' + seatOpts + '</select></label>';

    var cur = location.hash.replace('#', '') || P.seatHome();
    P.$('#tabs').innerHTML = (P.tabsFor ? P.tabsFor(P.S.seat) : P.TABS).map(function (t) {
      var h = t.h.indexOf('obj:') === 0 ? 'obj-' + P.IDX[t.h.slice(4)] : t.h;
      var on = cur === h;
      return '<button type="button" data-go="#' + h + '" class="' + (on ? 'on' : '') + '">' + P.ico(t.i, on ? '#2251FF' : '#4D4D4D', 16) + P.t(t.l) + '</button>';
    }).join('') +
      '<div class="key"><span><i style="background:#2251FF"></i>' + P.t('Canadian-controlled') + '</span><span><i style="background:#C9D6FF"></i>' + P.t('Allied') + '</span><span><i style="background:#8C1D2C"></i>' + P.t('US-controlled') + '</span><span><i style="background:#5E1522"></i>' + P.t('Other foreign') + '</span><span><i style="background:#fff;border:1px dashed #B3B3B3"></i>' + P.t('No source') + '</span><span><i style="background:repeating-linear-gradient(45deg,#051C2C 0 1.5px,#fff 1.5px 4px);border:1px solid #051C2C"></i>People</span><span><i class="rp"></i>' + P.t('Where it narrows') + '</span></div>';

    var pal = P.PALETTE.map(function (p) {
      return '<button type="button" data-ptype="' + P.esc(p[0]) + '" title="Find a ' + P.esc(p[2].toLowerCase()) + '">' + P.ico(p[1], '#051C2C', 19) + '<span>' + P.esc(p[2]) + '</span></button>';
    }).join('');
    var counts = P.inboxCount ? P.inboxCount() : 0;
    var pend = P.decisions.filter(function (d) { return d.status === 'awaiting' && d.approver === P.S.seat; }).length;
    var rail = P.RAIL.map(function (g) {
      return '<div class="rg"><h3>' + P.ico(g.k, '#051C2C', 14) + P.t(g.l) + (g.rfi ? '<em>' + g.rfi + '</em>' : '') + '</h3><p>' + P.t(g.line) + '</p>' +
        g.items.map(function (it) {
          var on = r.v === it[0] || (it[0] === 'necks' && r.v === 'neck') || (it[0] === 'map' && r.v === 'obj' && r.id === 'sys:mlv');
          var badge = it[0] === 'sense' && counts ? '<span class="n">' + counts + '</span>' : (it[0] === 'decide' && pend ? '<span class="n">' + pend + '</span>' : '');
          return '<a href="#' + it[0] + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + P.ico(it[1], on ? '#2251FF' : '#4D4D4D', 14) + P.t(it[2]) + badge + '</a>';
        }).join('') + '</div>';
    }).join('');
    P.$('#side').innerHTML = '<h2>' + P.ico('layers', '#051C2C', 14) + P.t('Palette · object types') + '</h2><div class="pal">' + pal + '</div><nav class="rail" aria-label="Loop">' + rail + '</nav>' +
      '<p class="foot">' + P.VERSION + ' · ' + P.DATE + '. Not deployed. Demo seats, no sign-in. Data: joined registry ' + P.n(P.D.objects.length) + ' objects, ' + P.n(P.D.links.length) + ' links.</p>';

    P.$('#bnav').innerHTML = [['home', 'home', 'Home'], ['sense', 'sense', 'Sense'], ['necks', 'make', 'Make sense'], ['decide', 'decide', 'Decide'], ['ledger', 'act', 'Act'], ['learn', 'learn', 'Learn']].map(function (b) {
      var on = r.v === b[0];
      return '<button type="button" data-go="#' + b[0] + '" class="' + (on ? 'on' : '') + '">' + P.ico(b[1], on ? '#2251FF' : '#4D4D4D', 18) + P.t(b[2]) + '</button>';
    }).join('');
  };

  /* ---------- ledger (0037 typed actions, hash-chained) ---------- */
  P.ledger = P.store.get('ledger', []);
  function body(e) { return JSON.stringify({ n: e.n, t: e.t, seat: e.seat, kind: e.kind, obj: e.obj || null, text: e.text, ref: e.ref || null, agent: e.agent || null }); }
  P.write = function (kind, obj, text, ref, agent) {
    var prev = P.ledger.length ? P.ledger[P.ledger.length - 1].hash : '0'.repeat(64);
    var e = { n: P.ledger.length + 1, t: new Date().toISOString(), seat: P.S.seat, kind: kind, obj: obj || null, text: text, ref: ref || null, agent: agent || null, prev: prev };
    e.hash = window.sha256(prev + '|' + body(e));
    P.ledger.push(e); P.store.set('ledger', P.ledger);
    return e;
  };
  P.verify = function (list) {
    list = list || P.ledger;
    var prev = '0'.repeat(64);
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.prev !== prev || window.sha256(prev + '|' + body(e)) !== e.hash) return { ok: false, at: i + 1, n: list.length };
      prev = e.hash;
    }
    return { ok: true, n: list.length, head: prev };
  };

  /* ---------- sheets (action forms over the drawing; no browser dialogs) ---------- */
  P.sheet = function (html, onMount) {
    P._focusBack = document.activeElement;
    var L = P.$('#layer');
    L.innerHTML = '<div class="scrim" id="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="Action">' + html + '</div></div>';
    var sc = P.$('#scrim');
    sc.addEventListener('click', function (e) { if (e.target === sc) P.closeSheet(); });
    P.$$('[data-close]', sc).forEach(function (b) { b.addEventListener('click', P.closeSheet); });
    if (onMount) onMount(P.$('.sheet', sc));
    var f = P.$('.sheet input, .sheet textarea, .sheet select, .sheet button', sc); if (f) f.focus();
    sc.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var fs = P.$$('.sheet a[href], .sheet button:not([disabled]), .sheet input:not([disabled]), .sheet textarea, .sheet select', sc);
      if (!fs.length) return;
      var first = fs[0], last = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (fs.indexOf(document.activeElement) < 0) { e.preventDefault(); first.focus(); }
    });
  };
  P.closeSheet = function () { P.$('#layer').innerHTML = ''; try { if (P._focusBack && document.body.contains(P._focusBack)) P._focusBack.focus(); } catch (e) { /* ignore */ } };
  P.checksHtml = function (checks) {
    return '<ul class="checks">' + checks.map(function (c) {
      return '<li class="' + (c[0] ? '' : 'no') + '">' + P.ico(c[0] ? 'check' : 'close', c[0] ? '#1B6B35' : '#C8102E', 15) + '<span>' + c[1] + '</span></li>';
    }).join('') + '</ul>';
  };

  /* generic typed action: request proof, correct a record, route, signal, quote */
  P.ACTIONS = {
    request: { l: 'Request proof', i: 'doc', say: 'asks the named party for legible evidence on' },
    correct: { l: 'Correct a record', i: 'edit', say: 'proposes a correction to' },
    route: { l: 'Route to a seat', i: 'route', say: 'routes for attention' },
    signal: { l: 'Send demand signal', i: 'send', say: 'sends a demand signal on' },
    quote: { l: 'Ask to quote', i: 'money', say: 'asks for a quote on' }
  };
  P.actSheet = function (kind, id) {
    var A = P.ACTIONS[kind], o = P.O[id], seat = P.seat();
    if (!A) return;
    var allowed = P.may(kind);
    var name = o ? o.name : 'this view';
    var src = o && o.sources && o.sources.length;
    var extra = '';
    if (kind === 'route') {
      extra = '<label class="lab" for="aSeat">To seat</label><select id="aSeat">' + Object.keys(P.SEATS).filter(function (k) { return k !== P.S.seat; }).map(function (k) { return '<option value="' + k + '">' + P.esc(P.SEATS[k].role + ' · ' + P.SEATS[k].org) + '</option>'; }).join('') + '</select><div style="height:10px"></div>';
    }
    if (kind === 'signal') {
      var r = o && P.reach(o.id);
      extra = '<p class="say" style="font-size:14px">The signal carries the programme demand this object reaches: <b>' + (r ? P.m(r.cad_year) + ' a year' : 'not costed') + '</b>, ' + (r ? r.systems.length + ' system(s)' : 'no system on record') + '. It is a statement of intent, not a commitment to buy.</p>';
    }
    P.sheet(
      '<div class="lab">' + P.ico(A.i, '#051C2C', 14) + ' ' + A.l + '</div>' +
      '<h3>' + P.esc(seat.org) + ' ' + A.say + ' ' + P.esc(name) + '</h3>' + extra +
      '<label class="lab" for="aText">' + (kind === 'correct' ? 'What is wrong, and the source that shows it' : 'Reason') + '</label>' +
      '<textarea id="aText" placeholder="' + (kind === 'correct' ? 'e.g. The controller changed on…, source: …' : 'One line a reviewer can act on') + '"></textarea>' +
      P.checksHtml([[allowed, allowed ? 'Within this seat\u2019s authority (' + P.esc(seat.role) + ')' : 'Outside this seat\u2019s authority: switch seat to act'], [true, 'Written to the ledger with the seat, the time and the object; the chain can be checked by anyone'], [!!src || kind !== 'correct', src ? 'The record carries ' + o.sources.length + ' source(s); yours is added to them' : 'Add the source in the reason']]) +
      '<div class="row"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn pri" id="aSend" disabled>' + P.ico('send', '#fff', 14) + 'Send</button></div>',
      function (sh) {
        var ta = P.$('#aText', sh), b = P.$('#aSend', sh);
        ta.addEventListener('input', function () { b.disabled = !allowed || ta.value.trim().length < 3; });
        b.addEventListener('click', function () {
          var to = P.$('#aSeat', sh) ? P.$('#aSeat', sh).value : null;
          var txt = seat.org + ' ' + A.say + ' ' + name + (to ? ' \u2192 ' + P.SEATS[to].org : '') + ': ' + ta.value.trim();
          P.write(kind, id || null, txt, to ? { to: to } : null);
          P.closeSheet(); P.toast('Written to the ledger, entry ' + P.ledger.length); P.render();
        });
      });
  };

  P.exportSheet = function () {
    var r = P.route();
    var myL = P.S.seat === 'ceo' ? P.ledger.filter(function (e) { return e.seat === 'ceo' || (e.obj === 'e:0017' && /request|quote/.test(e.kind)); }) : P.ledger;
    var pack = { pharos: P.VERSION, date: P.DATE, seat: P.S.seat, view: location.hash || '#home', selected: P.S.sel, ledger: myL, ledger_note: P.S.seat === 'ceo' ? 'Entries by DND seats are left out of a supplier seat\u2019s export; the chain check is computed over the full ledger.' : undefined, ledger_check: P.verify(), decisions: P.S.seat === 'ceo' ? [] : P.decisions, client_records: P.store.get('client-' + P.S.seat, []), state: { rate: P.S.rate, target: P.S.target, levers: P.S.lev } };
    if (r.v === 'obj' && P.O[r.id]) pack.object = P.O[r.id];
    var txt = JSON.stringify(pack, null, 1);
    P.sheet('<div class="lab">' + P.ico('export', '#051C2C', 14) + ' Export</div><h3>Your work on this seat, yours to take</h3><p class="say">The ledger, your decisions, your plan settings, your client-entered records and the record you have open, as JSON you can copy. In this Beta these seats share one browser, so the wall between seats is a demo of the rule, not a security boundary.</p><div class="setrow" role="group" aria-label="Screen settings"><span class="lab">Language</span><button type="button" class="btn sm' + (P.S.lang !== 'fr' ? ' pri' : '') + '" data-lang="en">EN</button><button type="button" class="btn sm' + (P.S.lang === 'fr' ? ' pri' : '') + '" data-lang="fr">FR</button><span class="lab" style="margin-left:10px">Launch class</span>' + [['all', 'All'], ['light', 'Light'], ['medium', 'Medium'], ['heavy', 'Heavy']].map(function (c) { return '<button type="button" class="btn sm' + ((P.S.launch || 'all') === c[0] ? ' pri' : '') + '" data-launch="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div><pre class="json" id="exJson">' + P.esc(txt) + '</pre><div class="row"><button type="button" class="btn" data-close>Close</button><button type="button" class="btn pri" id="exCopy">' + P.ico('copy', '#fff', 14) + 'Copy JSON</button></div>', function (sh) {
      P.$('#exCopy', sh).addEventListener('click', function () {
        var done = function () { P.toast('Copied ' + P.n(txt.length) + ' characters'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { selectPre(); });
        else selectPre();
        function selectPre() { var rg = document.createRange(); rg.selectNodeContents(P.$('#exJson', sh)); var s = getSelection(); s.removeAllRanges(); s.addRange(rg); P.toast('Selected: press Ctrl C to copy'); }
      });
    });
  };

  /* ---------- search (Ctrl K) over every object and view ---------- */
  P.VIEW_INDEX = [['home', 'Home', 'home'], ['check', 'Portfolio check: every programme against the same rules', 'check'], ['buy', 'Buy list: turbopump', 'turbopump'], ['library', 'Use-case library: major projects, Timmins SEZ, BOREALIS', 'layers'], ['ready', 'Readiness against the gates', 'clock'], ['rfi', 'Against the RFI, Annex A', 'doc'], ['sense', 'Inbox', 'sense'], ['data', 'Connect data', 'data'], ['map', 'Supply map', 'layers'], ['necks', 'Where it narrows', 'bottleneck'], ['owners', 'Ownership and control', 'lens'], ['decide', 'Decisions', 'decide'], ['people', 'Portfolio and workforce', 'crew'], ['ledger', 'Ledger', 'ledger'], ['learn', 'Replay and correction', 'learn'], ['bill-mlv', 'MLV bill and cost-down', 'money'], ['bill-escpp', 'ESCP-P bill', 'satellite'], ['bill-tundra', 'NordSpace Tundra bill', 'vehicle'], ['bill-wayfinder', 'NordSpace Wayfinder bill', 'vehicle']];
  P.openSearch = function (type) {
    P._focusBack = document.activeElement;
    var L = P.$('#layer');
    L.innerHTML = '<div class="qk" id="qk"><div class="qbox" role="dialog" aria-modal="true" aria-label="Search"><input id="qIn" type="search" placeholder="Search ' + P.n(P.D.objects.length) + ' objects and every view: a company, a part, a person, a programme…" autocomplete="off" aria-label="Search"><div class="qres" id="qRes" role="listbox"></div><div class="qhint">\u2191 \u2193 to move · Enter to open · Esc to close</div></div></div>';
    var inp = P.$('#qIn'), res = P.$('#qRes'), hits = [], at = 0;
    function run() {
      var q = inp.value.trim().toLowerCase(); hits = [];
      var views = P.VIEW_INDEX.filter(function (v) { return !q || v[1].toLowerCase().indexOf(q) >= 0; }).slice(0, q ? 4 : 6);
      views.forEach(function (v) { hits.push({ k: 'v', h: '#' + v[0], l: v[1], i: v[2], t: 'View' }); });
      var objs;
      if (type && !q) objs = P.D.objects.filter(function (o) { return o.type === type; }).slice(0, 40);
      else if (q) {
        var terms = q.split(/\s+/);
        objs = P.SX.filter(function (x) { return (!type || x.o.type === type) && terms.every(function (t) { return x.s.indexOf(t) >= 0; }); })
          .map(function (x) { var nm = x.o.name.toLowerCase(), tw = { company: 0, bottleneck: 0, system: 0, part: 0.3, service: 0.3, 'government body': 0.2, programme: 0.4 }[x.o.type]; return { o: x.o, sc: (nm.indexOf(q) === 0 ? 0 : nm.indexOf(q) >= 0 ? 1 : 2) + (tw == null ? 0.8 : tw) + nm.length / 1000 }; })
          .sort(function (a, b) { return a.sc - b.sc; }).slice(0, 40).map(function (x) { return x.o; });
      } else objs = P.BN.slice(0, 6);
      objs.forEach(function (o) { hits.push({ k: 'o', id: o.id, l: o.name, i: P.iconOf(o), t: o.type, c: P.clsOf(o) }); });
      at = 0; draw();
    }
    function draw() {
      res.innerHTML = hits.length ? hits.map(function (h, i) {
        return '<button type="button" role="option" data-i="' + i + '" class="' + (i === at ? 'on' : '') + '">' + P.ico(h.i, '#051C2C', 16) + (h.c ? P.dotHtml(h.c) : '') + '<span>' + P.esc(h.l) + '</span><span class="ty">' + P.esc(h.t) + '</span></button>';
      }).join('') : '<p class="note" style="padding:10px">Nothing by that name in the registry. Try a shorter word, or a company\u2019s former name.</p>';
      P.$$('button', res).forEach(function (b) { b.addEventListener('click', function () { pick(+b.getAttribute('data-i')); }); });
      var on = P.$('button.on', res); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
    }
    function pick(i) { var h = hits[i]; if (!h) return; P.closeSheet(); if (h.k === 'v') P.go(h.h); else { P.S.sel = h.id; P.save(); P.openObj(h.id); } }
    inp.addEventListener('input', run);
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { at = Math.min(hits.length - 1, at + 1); draw(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { at = Math.max(0, at - 1); draw(); e.preventDefault(); }
      else if (e.key === 'Enter') { pick(at); e.preventDefault(); }
    });
    P.$('#qk').addEventListener('click', function (e) { if (e.target.id === 'qk') P.closeSheet(); });
    run(); inp.focus();
  };

  /* ---------- render ---------- */
  P.render = function () {
    var r = P.route();
    P.R = r;
    P.renderFrame(r);
    var main = P.$('#canvas');
    var fn = P.VIEWS[r.v] || P.VIEWS.home;
    try { fn(main, r); } catch (e) {
      main.innerHTML = '<div class="chead"><h1>This view hit an error</h1><p class="dek">' + P.esc(e.message) + '</p></div>';
      if (window.console) console.error(e);
    }
    var wrapEl = P.$('.wrap'), before = wrapEl ? wrapEl.className : '';
    P.renderDrawer();
    if (wrapEl && wrapEl.className !== before) { try { fn(main, r); } catch (e2) { if (window.console) console.error(e2); } P.renderDrawer(); }
    P.markSel();
  };
  P.renderDrawer = function () {
    var d = P.$('#drawer'), wrap = P.$('#wrap');
    var html = P.drawerHtml ? P.drawerHtml() : '';
    if (html) {
      d.style.display = ''; d.innerHTML = '<button type="button" class="grab" aria-label="Show or hide the record"><i></i></button>' + html; wrap.classList.remove('nodrawer');
      var phone = window.innerWidth <= 820;
      d.classList.toggle('min', phone && (P._drawerMin != null ? P._drawerMin : (!P.S.sel || (P.R && P.R.id === P.S.sel))));
      d.querySelector('.grab').addEventListener('click', function () { P._drawerMin = !d.classList.contains('min'); d.classList.toggle('min', P._drawerMin); });
      var dh = d.querySelector('.dh'); if (dh && phone) dh.addEventListener('click', function (e) { if (e.target.closest('button')) return; P._drawerMin = !d.classList.contains('min'); d.classList.toggle('min', P._drawerMin); });
      if (P.bindDrawer) P.bindDrawer(d);
    }
    else { d.style.display = 'none'; d.innerHTML = ''; wrap.classList.add('nodrawer'); }
  };
})();
