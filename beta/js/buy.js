/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 · Buy list: the procurement manager's working bill for one assembly.
   Opens on the decisions due, then every line with its named suppliers, who controls them,
   cost, and the date it must be ordered by. Actions write to the ledger and reach the supplier's seat. */
(function () {
  var P = window.P, V = P.VIEWS;
  var ROOT = 'mlv-1.1.1.1';
  var FAM = { 1: 'Fuel pump', 2: 'LOX pump', 3: 'Turbine', 4: 'Rotor, bearings and seals', 5: 'Gas generator and start', 7: 'Valves, ducts and thermal', 8: 'Fasteners and static seals', 9: 'Feedstock, test and qualification' };
  var NEEDS = [['2027-12', 'Dec 2027'], ['2028-06', 'Jun 2028'], ['2028-12', 'Dec 2028'], ['2029-06', 'Jun 2029']];
  var OK = { canada: 1, middle_power: 1 };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function tpOf(l) { var m = /TP-(\d+)/.exec(l.name); return m ? m[1] : ''; }
  function famOf(l) { var t = tpOf(l); if (t === '450') return 4; if (t === '990') return 9; return t ? +t.charAt(0) : 9; }
  function short(l) { return l.name.replace(/\s*\((TP-[^)]*)\)\s*$/, ''); }
  function mAdd(ym, k) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + k; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + '-' + (m < 9 ? '0' : '') + (m + 1); }
  function mDiff(a, b) { return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)); }
  function ymTxt(ym) { return MON[+ym.slice(5, 7) - 1] + ' ' + ym.slice(0, 4); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1); }

  /* EV planning rule (tier S, not a quote): months to deliver, by what the line is, plus months to qualify a source that has not supplied this line before. */
  function lead(l) {
    var n = l.name.toLowerCase(), p = (l.build || {}).profile;
    if (/bearing steel|stainless/.test(n)) return [6, 10];
    if (/ball blank/.test(n)) return [6, 12];
    if (/bearing/.test(n)) return [12, 18];
    if (/seal/.test(n)) return [8, 12];
    if (/forging|billet/.test(n)) return [9, 15];
    if (/powder/.test(n)) return [3, 6];
    if (/test and qual/.test(n)) return [6, 12];
    return ({ printed: [10, 14], machined: [4, 8], fabricated: [4, 6], valve: [9, 14], electronic: [6, 10], feedstock: [4, 9], service: [2, 4] })[p] || [6, 10];
  }
  function qual(l) { var p = (l.build || {}).profile; return p === 'printed' ? 9 : p === 'service' ? 0 : 6; }

  function supName(o) { return (o.name || '').split(' (')[0]; }
  P.buyLines = function (root) {
    root = root || ROOT;
    var b = P.D.bills.mlv, need = P.S.buyNeed || '2028-06', now = today();
    return b.lines.filter(function (l) { return l.parent === root; }).map(function (l) {
      var cands = (l.candidates || []).map(function (id) { return P.O[id]; }).filter(function (o) { return o && o.type !== 'bottleneck'; });
      cands.sort(function (a, c) { return (OK[c.cls] ? 2 : 0) - (OK[a.cls] ? 2 : 0) || (c.cls === 'canada') - (a.cls === 'canada'); });
      var supplied = (P.inn[l.obj] || []).filter(function (k) { return k.type === 'supplies'; }).map(function (k) { return P.O[k.from]; }).filter(Boolean);
      var qualified = supplied.length > 0, okC = cands.filter(function (o) { return OK[o.cls]; });
      var lt = lead(l), q = qualified ? 0 : qual(l), orderBy = mAdd(need, -(lt[1] + q)), slack = mDiff(now, orderBy);
      var gates = P.gatesDirect(l.obj) || [];
      var k, why;
      if (!cands.length) { k = 'search'; why = l.source_today === 'gap' ? 'No supplier is named and nobody supplies it today.' : 'Today it comes from a ' + ((P.CTL[l.cls] || {}).label || 'foreign').toLowerCase().replace('us-', 'US-') + ' source that is not named in the registry, and no Canadian or allied maker is on file.'; }
      else if (!okC.length) { k = 'search'; why = 'Every named candidate is ' + ((P.CTL[cands[0].cls] || {}).label || 'foreign').toLowerCase().replace('us-', 'US-') + ', so a Canadian or allied source has to be found.'; }
      else if (!qualified) { k = 'rfq'; why = okC.length + ' Canadian or allied candidate' + (okC.length > 1 ? 's are' : ' is') + ' named; none has supplied this line yet, so it needs a quote and a first article.'; }
      else { k = 'order'; why = 'A qualified source supplies it today.'; }
      var score = (slack < 0 ? 4 : slack < 4 ? 3 : 0) + (!cands.length ? 3 : 0) + (!okC.length ? 2 : 0) + (gates.length ? 1 : 0);
      return { l: l, o: P.O[l.obj], tp: tpOf(l), fam: famOf(l), name: short(l), cands: cands, okC: okC, qualified: qualified, supplied: supplied, lt: lt, q: q, orderBy: orderBy, slack: slack, need: need, gates: gates, k: k, why: why, score: score };
    });
  };

  function actLabel(k) { return { rfq: 'Request quotes', search: 'Start a source search', order: 'Place the order', accept: 'Accept the risk' }[k]; }

  function statusOf(r) { return (P.S.buy || {})[r.l.id]; }

  function act(r, k) {
    var seat = P.seat(), org = seat.org, need = ymTxt(r.need), txt;
    P.S.buy = P.S.buy || {};
    if (k === 'rfq') {
      var to = r.okC.slice(0, 3);
      to.forEach(function (s) { P.write('request', s.id, org + ' requests a quote and a first article for ' + r.name + (r.tp ? ' (TP-' + r.tp + ')' : '') + ' from ' + supName(s) + ', to deliver by ' + need + '.', r.l.obj); });
      P.S.buy[r.l.id] = { k: k, seat: P.S.seat, t: new Date().toISOString(), to: to.map(function (s) { return s.id; }) };
      P.toast('Quote requests sent to ' + to.map(supName).join(', ') + '. Each one is in the ledger and on that supplier\u2019s seat.');
    } else if (k === 'search') {
      txt = org + ' opens a source search for ' + r.name + ': Canadian or allied makers, to deliver by ' + need + '. ' + r.why;
      P.write('request', r.l.obj, txt); P.S.buy[r.l.id] = { k: k, seat: P.S.seat, t: new Date().toISOString() };
      P.toast('Source search opened for ' + r.name + '. It is in the ledger.');
    } else if (k === 'order') {
      P.write('route', r.l.obj, org + ' places the order for ' + r.name + ' with ' + r.supplied.map(supName).join(', ') + ', to deliver by ' + need + '.');
      P.S.buy[r.l.id] = { k: k, seat: P.S.seat, t: new Date().toISOString() };
      P.toast('Order placed for ' + r.name + '.');
    } else if (k === 'accept') {
      P.write('accept', r.l.obj, org + ' accepts the risk on ' + r.name + ': today\u2019s source stays (' + ((P.CTL[r.l.cls] || {}).label || 'no source on record') + ').');
      P.S.buy[r.l.id] = { k: k, seat: P.S.seat, t: new Date().toISOString() };
      P.toast('Risk accepted on ' + r.name + '. It is in the ledger.');
    } else if (k === 'undo') {
      P.write('withdraw', r.l.obj, org + ' withdraws its last action on ' + r.name + '.');
      delete P.S.buy[r.l.id];
    }
    P.save(); P.render();
  }

  function chip(o) {
    var c = P.CTL[o.cls] || P.CTL.unknown;
    return '<button type="button" class="bchip" data-sel="' + P.esc(o.id) + '" title="' + P.esc(supName(o) + ': ' + (c.label || 'no controller on record') + '. Could supply; not yet qualified.') + '"><i style="background:' + c.fill + ';border-color:' + c.stroke + (c.dash ? ';border-style:dashed' : '') + '"></i>' + P.esc(supName(o)) + '</button>';
  }

  function costSvg(r, max) {
    var W = 116, x = function (v) { return 2 + v / max * (W - 4); }, c = r.l.cost || [r.l.mid, r.l.mid];
    return '<svg width="' + W + '" height="26" viewBox="0 0 ' + W + ' 26" aria-hidden="true"><line x1="2" x2="' + (W - 2) + '" y1="18" y2="18" stroke="#E6E6E6"/><rect x="' + x(c[0]).toFixed(1) + '" y="15" width="' + Math.max(x(c[1]) - x(c[0]), 2).toFixed(1) + '" height="6" fill="#C9D6FF"/><rect x="' + (x(r.l.mid) - 1).toFixed(1) + '" y="12" width="2.4" height="12" fill="#051C2C"/><text x="2" y="9" class="fg">' + P.m(r.l.mid) + ' a flight</text></svg>';
  }

  function timeSvg(r, span) {
    var W = 168, now = today(), x0 = 6, x1 = W - 6, x = function (ym) { return x0 + Math.max(0, Math.min(1, (mDiff(now, ym) + 6) / (span + 6))) * (x1 - x0); };
    var startLead = mAdd(r.need, -r.lt[1]), late = r.slack < 0;
    var s = '<svg width="' + W + '" height="30" viewBox="0 0 ' + W + ' 30" aria-hidden="true"><line x1="' + x0 + '" x2="' + x1 + '" y1="25.5" y2="25.5" stroke="#E6E6E6"/>';
    if (r.q) s += '<rect x="' + x(r.orderBy).toFixed(1) + '" y="14" width="' + Math.max(x(startLead) - x(r.orderBy), 1).toFixed(1) + '" height="7" fill="url(#hatchB)" stroke="' + (late ? '#C8102E' : '#051C2C') + '" stroke-width=".8"/>';
    s += '<rect x="' + x(startLead).toFixed(1) + '" y="14" width="' + Math.max(x(r.need) - x(startLead), 1).toFixed(1) + '" height="7" fill="' + (late ? '#C8102E' : '#051C2C') + '"/>';
    s += '<text x="' + x0 + '" y="9" class="fg' + (late ? ' red' : '') + '">' + (late ? 'late by ' + (-r.slack) + ' month' + (r.slack === -1 ? '' : 's') : 'order by ' + ymTxt(r.orderBy)) + '</text></svg>';
    return s;
  }

  function ctlWord(c) { return c === 'us' ? 'US-controlled' : c === 'other_foreign' ? 'foreign (non-US)' : c === 'middle_power' ? 'allied' : c === 'canada' ? 'Canadian-controlled' : 'unknown'; }
  function sentence(r) {
    var verb = r.k === 'rfq' ? 'Request quotes' : r.k === 'search' ? 'Find a Canadian or allied source' : 'Place the order';
    var when = r.slack < 0 ? '<b class="red">' + (-r.slack) + ' month' + (r.slack === -1 ? '' : 's') + ' late</b>' : 'order by <b>' + ymTxt(r.orderBy) + '</b>';
    var today0 = r.l.source_today === 'gap' ? 'nobody supplies it today' : 'today from a ' + ctlWord(r.l.cls) + ' source not named in the registry';
    var who = r.k === 'rfq' ? 'Ask ' + r.okC.slice(0, 3).map(function (o) { return '<button type="button" class="lnk" data-sel="' + P.esc(o.id) + '">' + P.esc(supName(o)) + '</button>'; }).join(', ') + ' for a quote and a first article; none has supplied it yet.' : !r.cands.length ? 'No supplier is named; ' + today0 + '.' : 'Only ' + ctlWord(r.cands[0].cls) + ' candidates are named (' + r.cands.slice(0, 3).map(function (o) { return '<button type="button" class="lnk" data-sel="' + P.esc(o.id) + '">' + P.esc(supName(o)) + '</button>'; }).join(', ') + ').';
    return '<span class="bv">' + verb + ': <button type="button" class="lnk" data-sel="' + P.esc(r.l.obj) + '">' + P.esc(r.name) + '</button></span>' + (r.tp ? ' <span class="tp">TP-' + r.tp + '</span>' : '') + ' · ' + P.m(r.l.mid) + ' a flight · ' + when +
      '<span class="bwhy">' + who + ' About ' + r.lt[1] + ' months to make' + (r.q ? ' and ' + r.q + ' to qualify' : '') + ' for a first engine set in ' + ymTxt(r.need) + '.' + (r.gates.length ? ' Behind the <button type="button" class="lnk" data-sel="' + P.esc(r.gates[0].id) + '">' + P.esc(r.gates[0].name.toLowerCase()) + '</button> narrow point.' : '') + '</span>';
  }

  function btns(r, compact) {
    var st = statusOf(r), may = P.seat().may || [];
    if (st) {
      var who = (P.SEATS[st.seat] || {}).org || st.seat;
      var what = st.k === 'rfq' ? 'Quotes requested from ' + (st.to || []).map(function (id) { return supName(P.O[id] || {}); }).join(', ') : st.k === 'search' ? 'Source search open' : st.k === 'order' ? 'Ordered' : 'Risk accepted';
      return '<span class="bst ' + st.k + '">' + P.ico(st.k === 'accept' ? 'flag' : 'check', st.k === 'accept' ? '#C8102E' : '#2251FF', 13) + P.esc(what) + '<small>' + P.esc(who + ' · ' + P.date(st.t.slice(0, 10))) + '</small></span>' + (st.seat === P.S.seat ? '<button type="button" class="lnk sm" data-bact="undo" data-bl="' + r.l.id + '">Withdraw</button>' : '');
    }
    if (may.indexOf('request') < 0) return '';
    return '<button type="button" class="btn sm' + (compact ? '' : ' pri') + '" data-bact="' + r.k + '" data-bl="' + r.l.id + '">' + P.ico(r.k === 'rfq' ? 'send' : r.k === 'search' ? 'search' : 'check', compact ? '#051C2C' : '#fff', 13) + actLabel(r.k) + '</button>' + (compact ? '' : '<button type="button" class="btn sm ghost" data-bact="accept" data-bl="' + r.l.id + '">Accept the risk</button>');
  }

  /* Supplier seat: the lines it is named for, the requests sent to it, and a quote button. */
  function supplierView(main, rows) {
    var me = 'e:0017', mine = rows.filter(function (r) { return r.cands.some(function (o) { return o.id === me; }); });
    var reqs = P.ledger.filter(function (e) { return e.obj === me && e.kind === 'request'; });
    main.innerHTML = P.head(P.crumb('Decide', 'Buy list'), 'Turbopump lines your firm is named for', 'Your firm is a named candidate on ' + mine.length + ' turbopump line' + (mine.length === 1 ? '' : 's') + '. The supply relationship is to be determined: nothing here says you supply anyone. ' + (reqs.length ? reqs.length + ' quote request' + (reqs.length > 1 ? 's have' : ' has') + ' reached you.' : 'No quote request has reached you yet.')) +
      '<div class="cbody"><div class="blist">' + mine.map(function (r) {
        var asked = reqs.filter(function (e) { return e.ref === r.l.obj; });
        return '<div class="blr sup"><div class="bln"><button type="button" class="lnk" data-sel="' + P.esc(r.l.obj) + '">' + P.esc(r.name) + '</button>' + (r.tp ? '<span class="tp">TP-' + r.tp + '</span>' : '') + '</div><div class="blc">' + costSvg(r, 1) + '</div><div class="bls">' + (asked.length ? asked.map(function (e) { return '<p class="p">' + P.esc(e.text) + '</p>'; }).join('') : '<span class="note">No request yet.</span>') + '</div><div class="bla"><button type="button" class="btn sm" data-quote="' + r.l.id + '">' + P.ico('send', '#051C2C', 13) + 'Send a quote</button></div></div>';
      }).join('') + '</div></div>';
    P.bindCommon(main); P.viewDrawer = null;
    P.$$('[data-quote]', main).forEach(function (b) { b.addEventListener('click', function () { var r = rows.filter(function (x) { return x.l.id === b.getAttribute('data-quote'); })[0]; P.write('quote', me, P.seat().org + ' sends a quote and first-article plan for ' + r.name + '.', r.l.obj); P.toast('Quote sent. It is in the ledger.'); P.render(); }); });
    P.$$('[data-sel]', main).forEach(function (b) { b.addEventListener('click', function () { P.select(b.getAttribute('data-sel')); }); });
  }

  V.buy = function (main) {
    var rows = P.buyLines(), b = P.D.bills.mlv, parent = b.lines.filter(function (l) { return l.id === ROOT; })[0];
    if (P.S.seat === 'ceo') return supplierView(main, rows);
    var need = P.S.buyNeed || '2028-06', span = Math.max(mDiff(today(), need), 6);
    var noSrc = rows.filter(function (r) { return !r.cands.length; }), foreign = rows.filter(function (r) { return r.cands.length && !r.okC.length; }), lateR = rows.filter(function (r) { return r.slack < 0; }), gated = rows.filter(function (r) { return r.gates.length; });
    var tot = rows.reduce(function (a, r) { return a + r.l.mid; }, 0), max = Math.max.apply(null, rows.map(function (r) { return (r.l.cost || [0, r.l.mid])[1]; }));
    var open = rows.filter(function (r) { return !statusOf(r) && r.k !== 'order'; }).sort(function (a, c) { return c.score - a.score || c.l.mid - a.l.mid; });
    var top = open.slice(0, 5);
    var dek = rows.length + ' lines to buy, ' + P.m(tot) + ' a flight. <b class="red">' + noSrc.length + ' have no supplier named at all</b>, ' + foreign.length + (foreign.length === 1 ? ' has' : ' have') + ' only US or other foreign candidates, and ' + gated.length + ' sit behind a place where the chain narrows. ' + (lateR.length ? '<b class="red">' + lateR.length + ' are already late</b> for a first engine set in ' + ymTxt(need) + '.' : 'None is late yet for a first engine set in ' + ymTxt(need) + '.');
    var tools = '<div class="edit" role="group" aria-label="Need date"><label>First engine set needed by <select id="bneed">' + NEEDS.map(function (n) { return '<option value="' + n[0] + '"' + (n[0] === need ? ' selected' : '') + '>' + n[1] + '</option>'; }).join('') + '</select></label><span class="note" style="margin-left:6px">Order-by dates move with it.</span></div>';
    var fams = {};
    rows.forEach(function (r) { (fams[r.fam] = fams[r.fam] || []).push(r); });
    var html = P.head(P.crumb('Decide', 'Buy list'), 'Turbopump: what to buy, from whom, and by when', dek, tools) +
      '<div class="cbody"><div class="lab" style="margin-top:6px;color:#051C2C">' + P.ico('decide', '#051C2C', 14) + ' Decide this month</div>' +
      (top.length ? '<ol class="bdec">' + top.map(function (r) { return '<li><p>' + sentence(r) + '</p><div class="row">' + btns(r) + '</div></li>'; }).join('') + '</ol>' : '<p class="note">Every line has an action on it. The ledger holds them.</p>') +
      '<div class="lab" style="margin-top:22px;color:#051C2C">' + P.ico('turbopump', '#051C2C', 14) + ' Every line, by sub-assembly</div>' +
      '<p class="note" style="margin:4px 0 6px">Each supplier is named and coloured by who controls it: <i class="sw" style="background:#2251FF"></i>Canadian, <i class="sw" style="background:#C9D6FF"></i>allied, <i class="sw" style="background:#8C1D2C"></i>US, <i class="sw" style="background:#5E1522"></i>other foreign. The time bar runs from today to the need date: solid is making it, hatched is qualifying a new source. Click a part or a supplier to read it.</p>' +
      '<svg width="0" height="0" style="position:absolute"><defs><pattern id="hatchB" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#fff"/><line x1="0" y1="0" x2="0" y2="4" stroke="#051C2C" stroke-width="1.3"/></pattern></defs></svg>' +
      '<div class="blist">' + Object.keys(fams).sort().map(function (f) {
        var L = fams[f], sub = L.reduce(function (a, r) { return a + r.l.mid; }, 0);
        return '<div class="blg"><div class="blgh"><b>' + P.esc(FAM[f] || 'Other') + '</b><span>' + L.length + ' line' + (L.length > 1 ? 's' : '') + ' · ' + P.m(sub) + ' a flight</span></div>' + L.map(function (r) {
          var today0 = r.l.source_today === 'gap' ? 'No source today' : 'Today: ' + ((P.CTL[r.l.cls] || {}).label || 'no source on record').replace('US-', 'US-');
          return '<div class="blr' + (r.slack < 0 ? ' late' : '') + '"><div class="bln"><button type="button" class="lnk" data-sel="' + P.esc(r.l.obj) + '">' + P.esc(r.name) + '</button>' + (r.tp ? '<span class="tp">TP-' + r.tp + '</span>' : '') + (r.gates.length ? '<button type="button" class="bneck" data-sel="' + P.esc(r.gates[0].id) + '" title="' + P.esc('Behind ' + r.gates[0].name) + '">' + P.ico('bottleneck', '#C8102E', 12) + P.esc(r.gates[0].name) + '</button>' : '') + '</div>' +
            '<div class="blc">' + costSvg(r, max) + '</div>' +
            '<div class="bls"><span class="btoday">' + P.esc(today0) + (r.qualified ? ' · qualified: ' + r.supplied.map(supName).join(', ') : '') + '</span>' + (r.cands.length ? r.cands.slice(0, 4).map(chip).join('') + (r.cands.length > 4 ? '<span class="note">+' + (r.cands.length - 4) + '</span>' : '') : '<span class="bnone">No supplier named</span>') + '</div>' +
            '<div class="blt">' + timeSvg(r, span) + '</div>' +
            '<div class="bla">' + btns(r, true) + '</div></div>';
        }).join('') + '</div>';
      }).join('') + '</div>' +
      '<p class="foot">Lines and should-cost: ' + P.esc(P.BILLNAME.mlv) + ' bill, turbopump assemblies ' + P.m(parent ? parent.mid : tot) + ' a flight (bom_systems.yaml, 19 Dec 2026, EV analysis). Candidates: registry links, could supply, not yet qualified unless a supply link is on record. Lead times and qualification months: EV planning rule by kind of part (printed 10\u201314 months plus 9 to qualify; machined 4\u20138 plus 6; valves 9\u201314; cryogenic bearings 12\u201318; forgings 9\u201315), tier S, not supplier quotes. Need date default: first engine set in June 2028 for a 2030 first flight (EV planning).</p></div>';
    main.innerHTML = html;
    P.bindCommon(main); P.viewDrawer = null;
    var sel = P.$('#bneed', main); if (sel) sel.addEventListener('change', function () { P.S.buyNeed = sel.value; P.save(); P.render(); });
    P.$$('[data-sel]', main).forEach(function (b) { b.addEventListener('click', function () { P.select(b.getAttribute('data-sel')); }); });
    P.$$('[data-bact]', main).forEach(function (bt) { bt.addEventListener('click', function () { var r = rows.filter(function (x) { return x.l.id === bt.getAttribute('data-bl'); })[0]; if (r) act(r, bt.getAttribute('data-bact')); }); });
  };
})();
