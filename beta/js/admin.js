/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 · macro admin seat (after AIPCon 12):
   - Portfolio rule check (#check): the same rules run across every programme's bill; each line meets, fails or waits on evidence.
   - Agent scores every line, flags where it is unsure; the admin approves a fix with a reason or delegates to a named seat (reviewer strip).
   - Approval cascades: every linked supplier, programme, people line and RFI item, seats notified, and a trace of which steps actually ran.
   - Fused-signal rule in Sense: fires only when separate records on one firm line up.
   - Value chain trace on any object: raw material to part to vehicle to programme demand to the 2030 objective, with capex. */
(function () {
  var P = window.P, V = P.VIEWS;
  var OKC = { canada: 1, middle_power: 1 };
  var BILLS = ['mlv', 'escpp', 'tundra', 'wayfinder'];
  var REVIEWERS = ['csd', 'admmat', 'prime', 'fund'];

  function nm(o) { return ((o && o.name) || '').split(' (')[0]; }
  function lk(id, label) { return '<button type="button" class="lnk" data-sel="' + P.esc(id) + '">' + P.esc(label) + '</button>'; }
  function perYear(k, l) { return (l.mid || 0) * (P.perFlight && P.perFlight(k) ? P.rate(k) : 1); }
  function per(k) { return P.perFlight && P.perFlight(k) ? ' a year' : ' for the programme'; }

  /* ---------- the rule set (each rule is an object: id, name, test, what passing means) ---------- */
  /* the prime's own cost lines (programme management, facilities and tooling, development cost recovery, launch control) are not bought, so sourcing rules do not apply */
  P.inHouse = function (l) { return l.kind === 'service' && (l.cls === 'canada') && /programme management|facilities and tooling|cost recovery|control team|sustaining engineering|management and engineering/i.test(l.name || ''); };
  P.LINE_RULES = [
    { id: 'control', name: 'Today\u2019s source is Canadian or allied', short: 'Control',
      test: function (l) { var c = l.cls || 'unknown'; return OKC[c] ? 'pass' : (c === 'us' || c === 'other_foreign') ? 'fail' : 'wait'; },
      why: { fail: 'today\u2019s source is foreign-controlled', wait: 'no controller on record for today\u2019s source' } },
    { id: 'second', name: 'A Canadian or allied alternative is named', short: 'Second source',
      test: function (l) { if (P.inHouse(l)) return 'pass';  var c = (l.candidates || []).map(function (id) { return P.O[id]; }).filter(function (o) { return o && o.type !== 'bottleneck'; }); if (c.some(function (o) { return OKC[o.cls]; })) return 'pass'; if (c.some(function (o) { return !o.cls || o.cls === 'unknown'; })) return 'wait'; return 'fail'; },
      why: { fail: 'no Canadian or allied alternative is named', wait: 'the only named alternatives have no controller on record' } },
    { id: 'qualified', name: 'A source is qualified on record', short: 'Qualified',
      test: function (l) { if (P.inHouse(l)) return 'pass';  if ((P.inn[l.obj] || []).some(function (k) { return k.type === 'supplies'; })) return 'pass'; return (l.candidates || []).length ? 'wait' : 'fail'; },
      why: { fail: 'nobody is named, so nothing can be qualified', wait: 'named candidates, no first-article evidence yet' } },
    { id: 'clear', name: 'Clear of the places where the chain narrows', short: 'Clear of narrow points',
      test: function (l) { if (P.inHouse(l)) return 'pass';  return (P.gatesDirect(l.obj) || []).length ? 'fail' : 'pass'; },
      why: { fail: 'it sits behind a place where the chain narrows' } }
  ];
  function ruleSet() { var r = P.S.checkRule || 'control'; return r === 'all' ? P.LINE_RULES : P.LINE_RULES.filter(function (x) { return x.id === r; }); }
  P.lineStatus = function (l) {
    var rs = ruleSet(), res = rs.map(function (r) { return { r: r, s: r.test(l) }; });
    var s = res.some(function (x) { return x.s === 'fail'; }) ? 'fail' : res.some(function (x) { return x.s === 'wait'; }) ? 'wait' : 'pass';
    return { s: s, res: res };
  };
  function portfolio() {
    return BILLS.filter(function (k) { return P.D.bills[k]; }).map(function (k) {
      var b = P.D.bills[k], L = b.lines.filter(function (l) { return l.leaf; }).map(function (l) { var st = P.lineStatus(l); return { k: k, l: l, st: st, yr: perYear(k, l) }; });
      var by = { pass: [], fail: [], wait: [] }; L.forEach(function (x) { by[x.st.s].push(x); });
      return { k: k, b: b, L: L, by: by, yr: L.reduce(function (a, x) { return a + x.yr; }, 0) };
    });
  }

  /* ---------- the agent's score: value at stake, urgency against the 2030 flight, breadth of Annex B risk ---------- */
  var NEED_BY = 30, QUAL = 24; // months from 19 Dec 2026 to flight hardware in hand (mid-2029 for a 2030 first flight); qualification midpoint, EV rule (tier S): 12 to 36 months
  function partOf(l) { var m = /\((TP-\d+)\)/.exec(l.name || ''); return m && P.O['part:' + m[1]] ? P.O['part:' + m[1]] : null; }
  P.lineLead = function (l) {
    var p = partOf(l), lm = p && p.extra && p.extra.lead_months; if (!lm) return null;
    var needQ = P.LINE_RULES[2].test(l) !== 'pass', need = lm[1] + (needQ ? QUAL : 0), slack = NEED_BY - need;
    return { lo: lm[0], hi: lm[1], q: needQ, need: need, slack: slack, part: p };
  };
  P.lineTags = function (l) {
    var t = {}, r = {}; P.LINE_RULES.forEach(function (x) { r[x.id] = x.test(l); });
    if (r.control !== 'pass') t.FOCI = 'control of today\u2019s source';
    if (r.second !== 'pass') t.MFG = 'no Canadian or allied second source';
    if (r.qualified !== 'pass') t.QUAL = 'no qualified source on record';
    (P.gatesDirect(l.obj) || []).forEach(function (g) { (g.annexB || []).forEach(function (c) { if (!t[c]) t[c] = 'behind ' + (g.name || '').toLowerCase(); }); });
    var p = partOf(l); if (p && p.extra && p.extra.export && p.extra.export.length) t.COMP = 'export-controlled (' + p.extra.export.join(', ') + ')';
    Object.keys(P.D.bills || {}).forEach(function (k) { (P.D.bills[k].people_lines || []).forEach(function (pl) { if ((pl.lines || []).indexOf(l.id) >= 0) t.HUM = 'people line ' + (P.O[pl.occupation] ? P.O[pl.occupation].name.split(' (')[0] : ''); }); });
    return t;
  };
  var ABN = null; function abn() { if (!ABN) { ABN = {}; (((P.D || {}).meta || {}).annexB || []).forEach(function (c) { ABN[c.code] = c.name; }); } return ABN; }
  function score(x) {
    var f = x.st.res.filter(function (r) { return r.s === 'fail'; }).length, w = x.st.res.filter(function (r) { return r.s === 'wait'; }).length;
    var unsure = [];
    if (!x.l.cls || x.l.cls === 'unknown') unsure.push('control of today\u2019s source is not on record');
    if (x.l.evidence === 'S') unsure.push('the cost is an EV estimate');
    var lead = P.lineLead(x.l), tags = P.lineTags(x.l), nt = Object.keys(tags).length;
    if (!lead) unsure.push('no lead time on record, so urgency is not scored');
    var urg = !lead ? 1 : lead.slack < 0 ? Math.min(4, 1.5 + (-lead.slack) / 12) : lead.slack < 6 ? 1.2 : 1;
    var share = x.bt ? x.yr / x.bt : 0;
    var gw = x.k === 'mlv' ? 1.5 : 1; return { gw: gw, v: share * 100 * (f * 2 + w) * urg * (1 + 0.1 * nt) * gw, base: share * 100 * (f * 2 + w), urg: urg, lead: lead, tags: tags, unsure: unsure };
  }
  function leadTags(x) {
    var L = x.sc.lead, T = x.sc.tags, k = Object.keys(T);
    var s = L ? '<span class="p s" style="display:block;margin-top:3px">' + (L.slack < 0 ? '<span class="late">Late for 2030 by ' + (-L.slack) + ' months</span>: ' : L.slack < 6 ? '<span class="late">' + L.slack + ' months of slack</span>: ' : L.slack + ' months of slack: ') +
      'lead time ' + L.lo + '\u2013' + L.hi + ' months' + (L.q ? ' plus about ' + QUAL + ' months to qualify a source' : '') + ', against hardware needed in ' + NEED_BY + ' months for a 2030 first flight.</span>' : '';
    if (k.length) s += '<span style="display:block;margin-top:3px">' + k.map(function (c) { return '<span class="abt" title="' + P.esc((abn()[c] || c) + ': ' + T[c]) + '">' + P.esc(c) + '</span>'; }).join('') + '<span class="p s">Annex B: ' + k.map(function (c) { return P.esc((abn()[c] || c).toLowerCase()); }).join(', ') + '</span></span>';
    return s;
  }
  function fixOf(x) {
    var l = x.l, c = (l.candidates || []).map(function (id) { return P.O[id]; }).filter(function (o) { return o && o.type !== 'bottleneck'; });
    var ok = c.filter(function (o) { return OKC[o.cls]; }), g = P.gatesDirect(l.obj) || [];
    var fails = {}; P.LINE_RULES.forEach(function (r) { fails[r.id] = r.test(l); });
    if (fails.second === 'fail' || !c.length) return { k: 'search', text: 'Open a search for a Canadian or allied source', to: [] };
    if (!ok.length) return { k: 'search', text: 'Open a search for a Canadian or allied source', to: [] };
    if (fails.control !== 'pass' || fails.qualified === 'wait') return { k: 'qualify', text: 'Ask ' + ok.slice(0, 3).map(nm).join(', ') + ' for first-article evidence', to: ok.slice(0, 3) };
    if (fails.clear === 'fail' && g.length) return { k: 'course', text: 'Choose a course on ' + g[0].name.toLowerCase(), to: [], bn: g[0] };
    return { k: 'evidence', text: 'Request evidence of control for today\u2019s source', to: [] };
  }

  function reviews() { P.S.reviews = P.S.reviews || {}; return P.S.reviews; }

  /* ---------- the cascade: what one approval touches ---------- */
  function cascade(x, fix) {
    var l = x.l, b = P.D.bills[x.k], touches = [];
    var sup = fix.to.length ? fix.to : (l.candidates || []).map(function (id) { return P.O[id]; }).filter(function (o) { return o && o.type === 'company'; }).slice(0, 4);
    sup.forEach(function (o) { touches.push({ kind: 'Supplier', o: o }); });
    var parentL = b.byId && l.parent ? b.byId[l.parent] : null; if (parentL) touches.push({ kind: 'Assembly', o: P.O[parentL.obj] || { id: parentL.obj, name: parentL.name } });
    if (P.O[b.obj]) touches.push({ kind: 'Programme bill', o: P.O[b.obj] });
    (P.gatesDirect(l.obj) || []).forEach(function (g) { touches.push({ kind: 'Narrow point', o: g }); });
    (b.people_lines || []).filter(function (p) { return (p.lines || []).indexOf(l.id) >= 0; }).forEach(function (p) { if (P.O[p.occupation]) touches.push({ kind: 'People line', o: P.O[p.occupation] }); });
    var seats = ['prime', 'admmat']; if (sup.some(function (o) { return o.id === 'e:0017'; })) seats.push('ceo'); if (touches.some(function (t) { return t.kind === 'People line'; })) seats.push('fund');
    var rfi = ['2.1(c) mitigation recommendations'].concat(x.st.res.some(function (r) { return r.r.id === 'control' && r.s !== 'pass'; }) ? ['Annex B: foreign ownership, control or influence'] : []);
    return { touches: touches, seats: seats.filter(function (s) { return s !== P.S.seat; }), rfi: rfi };
  }
  function traceOf(id, lineObj) {
    var rv = reviews()[id]; if (!rv || rv.status !== 'approved') return null;
    var after = function (e) { return e.t >= rv.at; };
    var req = P.ledger.filter(function (e) { return after(e) && e.kind === 'request' && (e.ref === lineObj || e.obj === lineObj); });
    var quo = P.ledger.filter(function (e) { return after(e) && e.kind === 'quote' && e.ref === lineObj; });
    return [['Decision approved with a reason', true, P.date(rv.at.slice(0, 10)) + ' · ' + ((P.SEATS[rv.by] || {}).org || rv.by)],
      ['Notice written to the ledger for', true, (rv.notified || []).map(function (s) { return (P.SEATS[s] || {}).org || s; }).join(', ')],
      ['Requests sent to suppliers', req.length > 0, req.length ? req.length + ' in the ledger' : 'not yet: open the buy list or the line to send them'],
      ['Evidence received', quo.length > 0, quo.length ? quo.length + ' quote' + (quo.length > 1 ? 's' : '') : 'waiting on suppliers']];
  }

  function approveSheet(x, fix, rv) {
    var C = cascade(x, fix);
    P.sheet('<div class="lab">Decide · approve with a reason</div><h3>' + P.esc(fix.text) + ': ' + P.esc(nm(x.l)) + '</h3>' +
      '<p class="p">' + P.esc(P.BILLNAME[x.k]) + ' · ' + P.m(x.yr) + per(x.k) + ' · fails or waits on: ' + P.esc(x.st.res.filter(function (r) { return r.s !== 'pass'; }).map(function (r) { return r.r.short.toLowerCase(); }).join(', ')) + '.</p>' +
      '<div class="lab" style="margin-top:10px">This decision touches</div><ul class="touch">' + C.touches.map(function (t) { return '<li><span class="tk">' + P.esc(t.kind) + '</span> ' + P.esc(nm(t.o)) + '</li>'; }).join('') + C.rfi.map(function (r) { return '<li><span class="tk">RFI</span> ' + P.esc(r) + '</li>'; }).join('') + '</ul>' +
      '<p class="note">On approval PHAROS notifies ' + C.seats.map(function (s) { return P.esc((P.SEATS[s] || {}).org || s); }).join(', ') + ', and tracks which steps actually ran.</p>' +
      '<label class="lab" for="apR">Reason (kept with your name and the time)</label><textarea id="apR" placeholder="Why this, why now"></textarea><div class="row"><button type="button" class="btn pri" id="apOk">Approve</button><button type="button" class="btn ghost" data-close>Cancel</button></div>', function (sc) {
      var ta = P.$('#apR', sc), ok = P.$('#apOk', sc); ta.focus();
      ok.addEventListener('click', function () {
        var reason = ta.value.trim(); if (!reason) { ta.setAttribute('aria-invalid', 'true'); ta.placeholder = 'A reason is needed'; ta.focus(); return; }
        var org = P.seat().org, at = new Date().toISOString();
        P.write('approve', x.l.obj, org + ' approves: ' + fix.text + ' for ' + nm(x.l) + ' (' + P.BILLNAME[x.k] + ', ' + P.m(x.yr) + per(x.k) + '). Reason: ' + reason);
        C.seats.forEach(function (s) { P.write('notify', x.l.obj, org + ' notifies ' + ((P.SEATS[s] || {}).org || s) + ': ' + fix.text + ' for ' + nm(x.l) + '.'); });
        var R = reviews(); R[x.l.id] = { status: 'approved', by: P.S.seat, at: at, reason: reason, fix: fix.text, notified: C.seats, to: rv && rv.to, from: rv && rv.from };
        P.save(); P.closeSheet(); P.toast('Approved. ' + C.seats.length + ' seats notified; the trace is on the item.'); P.render();
      });
    });
  }

  /* supplier seat: only its own lines and the rule results on them; no DND reasons, no other firms' exposure */
  function supplierCheck(main, all) {
    var me = 'e:0017', mine = all.filter(function (x) { return (x.l.candidates || []).indexOf(me) >= 0; });
    var items = mine.map(function (x) {
      var bad = x.st.res.filter(function (z) { return z.s !== 'pass'; });
      return '<li><p><span class="bv">' + lk(x.l.obj, nm(x.l)) + '</span> \u00b7 ' + P.esc(P.BILLNAME[x.k]) + ' \u00b7 ' + P.m(x.yr) + per(x.k) + '<span class="bwhy">' + (bad.length ? bad.map(function (z) { return '<b class="' + (z.s === 'fail' ? 'red' : '') + '">' + P.esc(z.r.short) + '</b>: ' + P.esc(z.r.why[z.s]); }).join(' \u00b7 ') : 'Meets every rule on current evidence') + '.</span></p></li>';
    }).join('');
    main.innerHTML = P.head(P.crumb('Make sense', 'Portfolio check'), 'Your lines in the portfolio check', 'The buyer runs the same rules across every programme. A supplier seat sees only the lines that name it, and what would move each one to \u201cmeets\u201d. Other firms\u2019 lines and the buyer\u2019s reasons stay with the buyer.', '') +
      '<div class="cbody">' + (items ? '<ol class="bdec">' + items + '</ol>' : '<p class="note">No line names this firm.</p>') + '<p class="foot">To move a line, send a quote or the evidence the buyer asks for from the line\u2019s page; it goes to the ledger.</p></div>';
    P.bindCommon(main); P.viewDrawer = null;
    P.$$('[data-sel]', main).forEach(function (b) { b.addEventListener('click', function () { P.select(b.getAttribute('data-sel')); }); });
  }
  V.check = function (main) {
    var PF = portfolio(), R = reviews(), seat = P.S.seat, may = P.seat().may || [];
    var rule = P.S.checkRule || 'control', who = P.S.checkWho || '';
    var all = []; PF.forEach(function (p) { all = all.concat(p.L); });
    if (seat === 'ceo') return supplierCheck(main, all);
    var nP = all.filter(function (x) { return x.st.s === 'pass'; }).length, nF = all.filter(function (x) { return x.st.s === 'fail'; }).length, nW = all.length - nP - nF;
    var atF = all.filter(function (x) { return x.st.s === 'fail' && P.perFlight(x.k); }).reduce(function (a, x) { return a + x.yr; }, 0), atP = all.filter(function (x) { return x.st.s === 'fail' && !P.perFlight(x.k); }).reduce(function (a, x) { return a + x.yr; }, 0);
    var ruleLabel = rule === 'all' ? 'all four rules' : '\u201c' + P.LINE_RULES.filter(function (r) { return r.id === rule; })[0].name + '\u201d';
    var dek = 'The same rules run across every programme\u2019s bill, on current evidence. Against ' + P.esc(ruleLabel) + ', <b>' + nP + '</b> of ' + all.length + ' lines meet it, <b class="red">' + nF + ' fail</b> (' + P.m(atF) + ' a year on the launch vehicles' + (atP ? ', plus ' + P.m(atP) + ' of programme spend on ESCP-P' : '') + ') and <b>' + nW + '</b> wait on evidence. The queue below is ordered by what is at stake; approve a fix with a reason or hand it to a named seat.';
    var chips = '<div class="seg" role="group" aria-label="Rule">' + [['all', 'All rules']].concat(P.LINE_RULES.map(function (r) { return [r.id, r.short]; })).map(function (c) { return '<button type="button" data-crule="' + c[0] + '" class="' + (rule === c[0] ? 'on' : '') + '">' + P.esc(c[1]) + '</button>'; }).join('') + '</div>';

    /* the graph: each programme a node with its lines as dots in meets / fails / waits bands */
    var W = Math.max(Math.min((main.clientWidth || 1100) - 48, 1180), 340), colW = W / PF.length, phone = W < 640;
    var bandY = { pass: 112, wait: 196, fail: 280 }, H = 350;
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Portfolio rule check by programme"><defs><pattern id="hatchC" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#fff"/><line x1="0" y1="0" x2="0" y2="4" stroke="#4D4D4D" stroke-width="1.2"/></pattern></defs>';
    ['pass', 'wait', 'fail'].forEach(function (k) { s += '<text x="0" y="' + (bandY[k] - 26) + '" class="tier"' + (k === 'fail' ? ' style="fill:#C8102E"' : '') + '>' + { pass: 'Meets the rule', wait: 'Waiting on evidence', fail: 'Fails the rule' }[k] + '</text><line x1="0" x2="' + W + '" y1="' + (bandY[k] - 20) + '" y2="' + (bandY[k] - 20) + '" stroke="#E6E6E6"/>'; });
    PF.forEach(function (p, i) {
      var x0 = i * colW + 6, cw = colW - 12;
      s += '<g class="nd" tabindex="0" role="button" data-sel="' + P.esc(p.b.obj) + '"><text x="' + x0 + '" y="18" class="nm" style="font-size:' + (phone ? 11 : 13) + 'px">' + P.esc(phone ? P.BILLNAME[p.k].replace('NordSpace ', '') : P.BILLNAME[p.k]) + '</text><text x="' + x0 + '" y="34" class="fg">' + p.L.length + ' lines' + (phone ? '' : ' · ' + P.m(p.yr) + per(p.k)) + '</text>';
      var tot = p.L.length || 1, bx = x0, bw = cw;
      [['pass', '#2251FF'], ['wait', 'url(#hatchC)'], ['fail', '#C8102E']].forEach(function (z) { var w = p.by[z[0]].length / tot * bw; if (w > 0) s += '<rect x="' + bx.toFixed(1) + '" y="44" width="' + Math.max(w - 1, 1).toFixed(1) + '" height="10" fill="' + z[1] + '" stroke="' + (z[0] === 'wait' ? '#4D4D4D' : 'none') + '" stroke-width=".6"/>'; bx += w; });
      s += '<text x="' + x0 + '" y="70" class="fg">' + p.by.pass.length + (phone ? ' · ' : ' meet · ') + p.by.wait.length + (phone ? ' · ' : ' wait · ') + '<tspan style="fill:#C8102E">' + p.by.fail.length + (phone ? '' : ' fail') + '</tspan></text></g>';
      ['pass', 'wait', 'fail'].forEach(function (k) {
        var L = p.by[k].slice().sort(function (a, c) { return c.yr - a.yr; }), cx = x0 + 6, cy = bandY[k] - 6, maxR = 9;
        L.forEach(function (x) {
          var r = Math.max(2.6, Math.min(maxR, Math.sqrt(x.yr / (p.yr || 1)) * 26));
          if (cx + r > x0 + cw) { cx = x0 + 6; cy += 2 * maxR - 2; }
          if (cy > bandY[k] + 44) return;
          var col = k === 'pass' ? '#2251FF' : k === 'fail' ? '#C8102E' : 'url(#hatchC)';
          s += '<circle class="nd" tabindex="0" role="button" data-sel="' + P.esc(x.l.obj) + '" cx="' + (cx + r).toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + col + '" stroke="' + (k === 'wait' ? '#4D4D4D' : '#fff') + '" stroke-width="' + (k === 'wait' ? .7 : 1) + '"><title>' + P.esc(nm(x.l) + ': ' + P.m(x.yr) + per(x.k) + '. ' + x.st.res.filter(function (z) { return z.s !== 'pass'; }).map(function (z) { return z.r.why[z.s]; }).join('; ')) + '</title></circle>';
          cx += 2 * r + 2;
        });
      });
    });
    s += '</svg>';

    /* the queue: agent-scored, with delegation and approval */
    var BT = {}; PF.forEach(function (p) { BT[p.k] = p.yr; });
    var Q = all.filter(function (x) { return x.st.s !== 'pass'; }).map(function (x) { x.bt = BT[x.k]; x.sc = score(x); x.fix = fixOf(x); x.rv = R[x.l.id]; return x; });
    if (who) Q = Q.filter(function (x) { return x.rv && x.rv.to === who && x.rv.status === 'open'; });
    Q.sort(function (a, c) { var ao = a.rv ? (a.rv.status === 'approved' ? 2 : 1) : 0, co = c.rv ? (c.rv.status === 'approved' ? 2 : 1) : 0; return co - ao || c.sc.v - a.sc.v; });
    var cap = P.S.checkAll ? Q.length : 12;
    var strip = '<div class="rstrip" role="group" aria-label="Reviewers">' + REVIEWERS.map(function (k) { var n = Object.keys(R).filter(function (id) { return R[id].to === k && R[id].status === 'open'; }).length; return '<button type="button" data-cwho="' + k + '" class="' + (who === k ? 'on' : '') + '"><b>' + P.esc(P.SEATS[k].org) + '</b><span>' + n + ' open</span></button>'; }).join('') + (who ? '<button type="button" data-cwho="">Everyone</button>' : '') + '</div>';
    var items = Q.slice(0, cap).map(function (x) {
      var rv = x.rv, bad = x.st.res.filter(function (z) { return z.s !== 'pass'; }), tr = traceOf(x.l.id, x.l.obj);
      var mine = rv && rv.status === 'open' && rv.to === seat, canAppr = mine && rv.from !== seat && may.indexOf('approve') >= 0;
      var acts = '';
      if (rv && rv.status === 'approved') acts = '<div class="trace">' + tr.map(function (t) { return '<span class="' + (t[1] ? 'ran' : 'pend') + '">' + P.ico(t[1] ? 'check' : 'clock', t[1] ? '#2251FF' : '#4D4D4D', 12) + P.esc(t[0]) + '<small>' + P.esc(t[2]) + '</small></span>'; }).join('') + '</div><p class="note">Approved by ' + P.esc((P.SEATS[rv.by] || {}).org || rv.by) + ': \u201c' + P.esc(rv.reason) + '\u201d</p>';
      else {
        if (rv && rv.status === 'open') acts += '<span class="bst">' + P.ico('person', '#2251FF', 13) + 'With ' + P.esc((P.SEATS[rv.to] || {}).org) + '<small>sent by ' + P.esc((P.SEATS[rv.from] || {}).org || rv.from) + ' · ' + P.esc(P.date(rv.at.slice(0, 10))) + '</small></span>';
        if (canAppr) acts += '<button type="button" class="btn sm pri" data-capp="' + x.l.id + '">' + P.ico('check', '#fff', 13) + 'Approve the fix</button>';
        if (may.indexOf('route') >= 0 || may.indexOf('approve') >= 0) acts += '<label class="dlg">Hand to <select data-cdel="' + x.l.id + '"><option value="">a seat\u2026</option>' + REVIEWERS.filter(function (k) { return k !== seat; }).map(function (k) { return '<option value="' + k + '">' + P.esc(P.SEATS[k].org) + '</option>'; }).join('') + '</select></label>';
        if (!canAppr && may.indexOf('approve') >= 0 && !(rv && rv.status === 'open')) acts += '<span class="note">A different seat approves: hand it to one.</span>';
        if (mine) acts += '<button type="button" class="btn sm ghost" data-cret="' + x.l.id + '">Return</button>';
      }
      return '<li class="' + (rv && rv.status === 'approved' ? 'done' : '') + '"><p><span class="bv">' + P.esc(x.fix.text) + ': ' + lk(x.l.obj, nm(x.l)) + '</span> · ' + P.esc(P.BILLNAME[x.k]) + ' · ' + P.m(x.yr) + per(x.k) +
        '<span class="bwhy">' + bad.map(function (z) { return '<b class="' + (z.s === 'fail' ? 'red' : '') + '">' + P.esc(z.r.short) + '</b>: ' + P.esc(z.r.why[z.s]); }).join(' · ') + (x.fix.to.length ? '. Named: ' + x.fix.to.map(function (o) { return lk(o.id, nm(o)); }).join(', ') : '') + (x.fix.bn ? '. ' + lk(x.fix.bn.id, 'Open the narrow point') : '') + '.' + (x.sc.unsure.length ? ' <span class="unsure">' + P.ico('flag', '#B26B00', 11) + 'Agent unsure: ' + P.esc(x.sc.unsure.join('; ')) + '.</span>' : '') + leadTags(x) + '</span></p><div class="row">' + acts + '</div></li>';
    }).join('');

    main.innerHTML = P.head(P.crumb('Make sense', 'Portfolio check'), 'Every programme, checked against the same rules', dek, chips) +
      '<div class="cbody"><div class="gwrap" id="pchk">' + s + '</div>' +
      '<div class="lab" style="margin-top:18px;color:#051C2C">' + P.ico('agent', '#051C2C', 14) + ' Review queue: the agent scored every failing and waiting line</div>' + strip +
      (items ? '<ol class="bdec">' + items + '</ol>' : '<p class="note">Nothing in this queue.</p>') +
      (Q.length > cap ? '<button type="button" class="btn sm ghost" id="cmore">Show all ' + Q.length + '</button>' : '') +
      '<p class="foot">Rules run on the bills (bom_systems.yaml, 19 Dec 2026) and registry links as they stand now. "Waiting on evidence" means the record holds candidates but no proof of control or qualification. Agent score: a line\u2019s share of its own bill times what it fails (fails count double), so programmes of different size compare fairly; times 1.5 if its lead time plus qualification runs past mid-2029, rising by one for each further year late (capped at 4), and 1.2 inside six months of it, plus 10% for each Annex B category it touches, and times 1.5 on the medium launch vehicle, the bill the 2030 objective rests on. Lead times come from the reference parts; qualification is an EV rule of 12 to 36 months (midpoint 24). Spend: line cost a flight times the bill\u2019s flight rate; ESCP-P lines are programme totals. Every approval, hand-off and notice is in the ledger.</p></div>';
    P.bindCommon(main); P.viewDrawer = null;
    P.$$('[data-crule]', main).forEach(function (b) { b.addEventListener('click', function () { P.S.checkRule = b.getAttribute('data-crule'); P.save(); P.render(); }); });
    P.$$('[data-cwho]', main).forEach(function (b) { b.addEventListener('click', function () { P.S.checkWho = b.getAttribute('data-cwho'); P.save(); P.render(); }); });
    P.$$('[data-sel]', main).forEach(function (b) { function go() { P.select(b.getAttribute('data-sel')); } b.addEventListener('click', go); b.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); }); });
    var more = P.$('#cmore', main); if (more) more.addEventListener('click', function () { P.S.checkAll = true; P.save(); P.render(); });
    function find(id) { return Q.filter(function (x) { return x.l.id === id; })[0]; }
    P.$$('[data-capp]', main).forEach(function (b) { b.addEventListener('click', function () { var x = find(b.getAttribute('data-capp')); approveSheet(x, x.fix, x.rv); }); });
    P.$$('[data-cdel]', main).forEach(function (sl) { sl.addEventListener('change', function () { var x = find(sl.getAttribute('data-cdel')), to = sl.value; if (!to) return; R[x.l.id] = { status: 'open', to: to, from: seat, at: new Date().toISOString() }; P.write('route', x.l.obj, P.seat().org + ' hands ' + nm(x.l) + ' (' + x.fix.text + ') to ' + P.SEATS[to].org + ' for review.'); P.save(); P.toast('Handed to ' + P.SEATS[to].org + '. It shows in their queue.'); P.render(); }); });
    P.$$('[data-cret]', main).forEach(function (b) { b.addEventListener('click', function () { var x = find(b.getAttribute('data-cret')), rv = R[x.l.id]; P.write('return', x.l.obj, P.seat().org + ' returns ' + nm(x.l) + ' to ' + ((P.SEATS[rv.from] || {}).org || rv.from) + '.'); delete R[x.l.id]; P.save(); P.render(); }); });
  };

  /* ---------- fused-signal rule: fires only when separate records on one firm line up ---------- */
  P.fusedSignals = function (o) {
    var sig = [], ms = o.measures || {};
    if (o.control_change) sig.push({ k: 'control', t: 'changed hands to ' + ((P.CTL[o.cls] || {}).label || 'foreign').replace('-controlled', '') + ' control', d: o.control_change.slice(0, 10) });
    var lines = P.candLines(o.id) || [], gated = lines.filter(function (l) { return (P.gatesDirect(l.obj) || []).length; });
    if (gated.length) sig.push({ k: 'gated', t: 'named on ' + gated.length + ' line' + (gated.length > 1 ? 's' : '') + ' behind places where the chain narrows', d: '2026-12-19' });
    if (ms.dnd_n || ms.fed_other_n) sig.push({ k: 'contracts', t: 'holds federal contracts on record (' + P.m(((ms.dnd_cad || 0) + (ms.fed_other_cad || 0)) / 1e6) + ')', d: ((ms.dnd_top || [])[0] || {}).date || '2026-12-19' });
    if (o.ratchet && o.ratchet.status && o.ratchet.status.indexOf('new') === 0) sig.push({ k: 'new', t: 'new in this week\u2019s registry run', d: '2026-12-19' });
    if (lines.length && lines.every(function (l) { return (l.candidates || []).length === 1; })) sig.push({ k: 'sole', t: 'the only named candidate on its lines', d: '2026-12-19' });
    return sig;
  };
  P.fusedHits = function (n) {
    n = n || P.S.fuseN || 2;
    return P.D.objects.filter(function (o) { return o.type === 'company'; }).map(function (o) { return { o: o, sig: P.fusedSignals(o) }; }).filter(function (x) { return x.sig.length >= n; }).sort(function (a, c) { return c.sig.length - a.sig.length; });
  };
  if (P.RULES && !P.RULES.some(function (r) { return r[0] === 'fused'; })) P.RULES.push(['fused', 'Two or more separate signals line up on one firm (change of control, federal contracts, named behind a narrow point, new this week, sole candidate)']);
  var ruleOf0 = P.ruleOf; P.ruleOf = function (a) { return /^al-fu/.test(a.id) ? 'fused' : ruleOf0(a); };
  var alerts2 = P.alerts;
  P.alerts = function (all) {
    var A = alerts2(all);
    if (P.S.seat === 'ceo') return A;
    var hits = P.fusedHits(Math.max(P.S.fuseN || 2, 2)).filter(function (x) { return x.sig.some(function (s) { return s.k === 'control' || s.k === 'gated'; }); }).slice(0, 6);
    var F = hits.map(function (x) { return { id: 'al-fu-' + P.IDX[x.o.id], icon: 'risk', title: P.esc(nm(x.o)) + ': ' + x.sig.length + ' signals line up', meta: x.sig.map(function (s) { return s.t + ' (' + P.date(s.d) + ')'; }).join('; '), when: x.sig[0].d, obj: x.o.id }; });
    F = all ? F : F.filter(function () { return P.ruleOn('fused'); });
    return F.concat(A);
  };

  /* ---------- value chain trace on any object: raw material to the 2030 objective ---------- */
  P.valueChain = function (id) {
    var o = P.O[id]; if (!o) return '';
    var steps = [], line = P.LINE[id], k = P.BILL_OF[id], lines = line ? [line] : (P.candLines(id) || []);
    if (!line && !lines.length && o.type !== 'bottleneck') return '';
    if (o.type === 'bottleneck') { lines = P.bnLines(o); k = lines[0] && P.BILL_OF[lines[0].obj]; }
    if (!lines.length) return '';
    var l0 = lines.slice().sort(function (a, c) { return (c.mid || 0) - (a.mid || 0); })[0]; k = k || P.BILL_OF[l0.obj] || 'mlv';
    var b = P.D.bills[k];
    var inputs = (P.inn[l0.obj] || []).filter(function (x) { return x.type === 'feeds'; }).map(function (x) { return P.O[x.from]; }).filter(function (x) { return x && nm(x).toLowerCase() !== nm(l0).toLowerCase(); });
    if (!inputs.length) { var kids = ((b.kids && b.kids[l0.id]) || []).concat(l0.parent && b.kids ? (b.kids[l0.parent] || []) : []); inputs = kids.filter(function (c) { return (c.build || {}).profile === 'feedstock' && c.id !== l0.id; }).map(function (c) { return P.O[c.obj]; }).filter(Boolean); }
    if (inputs.length) steps.push(['Raw material', inputs.slice(0, 3).map(function (x) { return lk(x.id, nm(x)); }).join(', '), '']);
    var stated = o.type === 'company' && (P.out[id] || []).some(function (x) { return x.type === 'supplies' && x.to === l0.obj; });
    if (o.type === 'company') steps.push(['This firm', P.esc(nm(o)) + (stated ? '' : ' (candidate for this line; supply relationship to be determined)'), 'named on ' + lines.length + ' line' + (lines.length > 1 ? 's' : '')]);
    steps.push(['Part', lk(l0.obj, nm(l0)), P.m(l0.mid) + ' a flight']);
    var chain = [], p = l0; while (p && p.parent && b.byId[p.parent]) { p = b.byId[p.parent]; chain.push(p); }
    if (chain.length > 1) steps.push(['Assembly', lk(chain[0].obj, nm(chain[0])), P.m(chain[0].mid) + ' a flight']);
    var pf = P.perFlight && P.perFlight(k);
    steps.push(['Vehicle', lk(b.obj, P.BILLNAME[k]), P.m(b.top_mid) + (pf ? ' a flight · ' + P.rate(k) + ' flights a year = ' + P.m(b.top_mid * P.rate(k)) + ' a year' : '')]);
    var r = P.reach(l0.obj) || P.reach(id);
    if (r && r.cad_year) steps.push(['Programme demand it serves', 'missions and programmes that need this vehicle', P.m(r.cad_year) + ' a year']);
    var inv = P.invest ? P.invest('build', perYear(k, l0)) : null;
    if (inv && inv[1]) steps.push([o.type === 'company' && P.clsOf(o) === 'canada' ? 'Capex to qualify this line in Canada' : 'Capex to make it in Canada', 'one-off, EV planning range' + (o.type === 'company' && !stated ? '; applies only if this firm is qualified' : ''), P.m(inv[0]) + ' to ' + P.m(inv[1])]);
    steps.push(['Objective', P.esc((P.D.goals || {})['2030'] || P.seat().objective || 'Sovereign medium lift by 2030'), '2030']);
    return '<div class="ds"><h4>' + P.ico('route', '#051C2C', 13) + 'Value chain, raw material to objective</h4><ol class="vchain">' + steps.map(function (s0) { return '<li><span class="vk">' + P.esc(s0[0]) + '</span><span class="vv">' + s0[1] + '</span>' + (s0[2] ? '<span class="vn">' + P.esc(s0[2]) + '</span>' : '') + '</li>'; }).join('') + '</ol><p class="note">Capex is an EV planning range (tier S); programme demand from the registry\u2019s reach model.</p></div>';
  };
})();
