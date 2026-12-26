/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 record drawer: follows the selected object only. Written in prose: value first, then where it
   narrows, Annex B, the determination, evidence, neighbours, the agent, and typed actions. */
(function () {
  'use strict';
  var P = window.P;
  var GRADE = { C: 'confirmed', R: 'reported', I: 'inferred', S: 'speculative or modelled', U: 'unrated', P: 'public statement' };
  var BILLNAME = { mlv: 'MLV', escpp: 'ESCP-P', tundra: 'NordSpace Tundra', wayfinder: 'NordSpace Wayfinder' };
  P.BILLNAME = BILLNAME;

  P.candLines = function (id) {
    if (!P._cand) {
      P._cand = {};
      Object.keys(P.D.bills).forEach(function (k) {
        P.D.bills[k].lines.forEach(function (l) { (l.candidates || []).forEach(function (c) { (P._cand[c] = P._cand[c] || []).push(l); }); });
      });
    }
    return P._cand[id] || [];
  };
  P.gatesOf = function (id) {
    /* bottlenecks that hold up this object: directly (gates link) or through a bill line it is a candidate for */
    var out = {};
    (P.inn[id] || []).forEach(function (l) { if (l.type === 'gates') out[l.from] = 1; });
    P.candLines(id).forEach(function (line) { (P.inn[line.obj] || []).forEach(function (l) { if (l.type === 'gates') out[l.from] = 1; }); });
    return Object.keys(out).map(function (k) { return P.O[k]; }).filter(function (b) { return b && b.type === 'bottleneck' && !/scenario/.test(b.id); });
  };
  P.gatesDirect = function (id) {
    var direct = {};
    (P.inn[id] || []).forEach(function (l) { if (l.type === 'gates') direct[l.from] = 1; });
    (P.out[id] || []).forEach(function (l) { if (l.type === 'supplies' && P.LINE[l.to]) (P.inn[l.to] || []).forEach(function (g) { if (g.type === 'gates') direct[g.from] = 1; }); });
    if (P.LINE[id]) (P.inn[id] || []).forEach(function (g) { if (g.type === 'gates') direct[g.from] = 1; });
    return P.gatesOf(id).filter(function (b) { return direct[b.id]; });
  };
  P.names = function (ids, n) {
    var a = (ids || []).map(function (i) { return P.O[i] ? P.O[i].name : null; }).filter(Boolean);
    if (n && a.length > n) a = a.slice(0, n).concat([(a.length - n) + ' more']);
    if (a.length <= 1) return a.join('');
    return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  };

  function valueProse(o) {
    var s = [], ms = o.measures || {}, line = P.LINE[o.id], r = P.reach(o.id);
    if (o.type === 'bottleneck') {
      if (ms.line_cad_flight) s.push('The lines it covers cost <b>' + P.m(ms.line_cad_flight) + '</b> a flight, <b>' + P.m(ms.line_cad_flight * P.rate('mlv')) + '</b> a year at ' + P.rate('mlv') + ' flights.');
      s.push('It is one of ' + P.BN.length + ' gates on <b>' + P.m(ms.gated_cad_year) + '</b> a year of programme demand' + (r && r.systems.length ? ' across ' + P.esc(P.names(r.systems)) : '') + ': that demand runs on a Canadian-controlled chain only when every gate closes.');
      var ncN = P.neckCands ? Object.keys(P.neckCands(o).cand).length : (ms.candidates || 0);
      s.push('Qualified Canadian-controlled sources: <b class="red">' + (ms.qualified_canadian || 0) + '</b> of the ' + ncN + ' candidates drawn.');
      if (ms.ready_year) s.push('Earliest Canadian-ready year: <b' + (ms.ready_year > P.NEED_BY ? ' class="red"' : '') + '>' + ms.ready_year + '</b>, against ' + P.NEED_BY + ' needed.');
    } else if (line) {
      var bk = P.BILL_OF[o.id];
      s.push('This line costs <b>' + P.m(line.mid) + '</b>' + P.per(bk) + ' (' + P.m(line.cost[0]) + ' to ' + P.m(line.cost[1]) + ') in the ' + BILLNAME[bk] + ' bill.');
      if (line.build) s.push('Labour is ' + Math.round(line.build.labour * 100) + '% of it, test and inspection ' + Math.round(line.build.test_qa * 100) + '%.');
      var cs = (line.candidates || []).map(function (c) { return P.O[c]; }).filter(Boolean);
      if (cs.length) {
        var ca = cs.filter(function (c) { return c.cls === 'canada'; }).length;
        s.push(cs.length + ' named candidate' + (cs.length > 1 ? 's' : '') + ', <b' + (ca ? '' : ' class="red"') + '>' + ca + '</b> Canadian-controlled.');
      } else if (line.leaf) s.push('<b class="red">No named candidate</b> on record.');
    }
    if (ms.line_cad_unit && !line) {
      var parts = Object.keys(ms.line_cad_unit).map(function (k) { return BILLNAME[k] + ' at <b>' + P.m(ms.line_cad_unit[k]) + '</b>' + P.per(k).replace(' in ESCP-P', ' of the programme'); });
      s.push('It is a named candidate in ' + parts.join(', ') + (ms.lines_named ? ' across ' + ms.lines_named + ' line' + (ms.lines_named > 1 ? 's' : '') : '') + '.');
    }
    if (o.type === 'company') {
      var outs = P.out[o.id] || [], st = outs.filter(function (l) { return l.type === 'supplies'; }).length, cs = outs.filter(function (l) { return l.type === 'could_supply'; }).length;
      if (cs && !st) s.push('All ' + cs + ' of its links into the chain are candidate-only: <b>the supply relationship is to be determined</b>, and nothing here says it supplies anyone.');
      else if (st) s.push(st + ' stated supply link' + (st > 1 ? 's' : '') + ' with a dated source' + (cs ? ', plus ' + cs + ' candidate-only' : '') + '.');
    }
    if (r && o.type !== 'bottleneck') {
      if (r.systems.length || r.missions.length) s.push('Downstream, its chain runs into ' + P.esc(P.names(r.systems, 3) || 'no system') + (r.missions.length ? ' and ' + P.esc(P.names(r.missions, 2)) : '') + (r.cad_year ? ', streams worth <b>' + P.m(r.cad_year) + '</b> a year of programme demand' + ((o.type === 'company' && !(P.out[o.id] || []).some(function (l) { return l.type === 'supplies'; })) ? ' (through candidate links only)' : '') : '') + '.');
    }
    if (ms.dnd_group) s.push((ms.dnd_cad ? 'DND contracts on record for its group (' + P.esc(ms.dnd_group) + ') since FY2019: <b>' + P.m(ms.dnd_cad / 1e6) + '</b> across ' + ms.dnd_n + ' award' + (ms.dnd_n === 1 ? '' : 's') : 'No DND contracts on record for its group (' + P.esc(ms.dnd_group) + ')') + (ms.fed_other_n ? '; other federal buyers ' + P.m(ms.fed_other_cad / 1e6) + ' across ' + ms.fed_other_n : '') + (ms.dnd_capped ? ' (the load keeps only the group\u2019s first 25 awards, so the true DND total is higher)' : '') + (ms.dnd_shared > 1 ? '. Group total, shared by ' + ms.dnd_shared + ' registry records' : '') + '.');
    else if (ms.crown_awards_cad) s.push('Federal contracts and grants on record (all buyers): ' + P.m(ms.crown_awards_cad / 1e6) + ' across ' + ms.crown_awards_n + '.');
    if (ms.value_share_pct_2030) s.push('It is <b>' + ms.value_share_pct_2030 + '%</b> of vehicle value in 2030' + (ms.ready_year ? ', Canadian-ready ' + ms.ready_year : '') + '.');
    if (!s.length) s.push(P.esc(o.desc || 'A registry object. Its links are drawn on the canvas.'));
    return s.join(' ');
  }

  function determination(o) {
    var c = P.CTL[o.cls] || null, t = [];
    if (o.type === 'company' || o.type === 'government body' || o.type === 'facility' || (o.cls && o.cls !== 'none')) {
      if (o.cls && o.cls !== 'unknown') t.push('<b>' + P.esc(c ? c.label : o.cls) + '</b>' + (o.ctl ? ', controlled from ' + P.esc((P.O['jur:' + o.ctl] || {}).name || o.ctl) : '') + '.');
      else t.push('<b>No controller on record.</b> PHAROS does not guess; it asks.');
      if (o.parent) t.push('Parent: ' + P.esc(o.parent) + '.');
      if (o.ctl_basis) t.push('Basis: ' + P.esc(o.ctl_basis) + (o.ctl_grade ? ', ' + (GRADE[o.ctl_grade] || o.ctl_grade) : '') + '.');
    }
    return t.join(' ');
  }

  function annexChips(o) {
    var on = o.annexB || [];
    return '<div class="marks">' + P.D.meta.annexB.map(function (a) {
      return '<span class="' + (on.indexOf(a.code) >= 0 ? 'on' : '') + '" title="' + P.esc(a.name) + '">' + P.esc(a.name.split(/[ ,]/)[0]) + '</span>';
    }).join('') + '</div>';
  }

  function sourcesHtml(o) {
    var src = (o.sources || []).slice(0, 5);
    var tag = o.layer === 'public record' ? 'p' : (o.layer === 'modelled' ? 's' : '');
    var out = src.map(function (s) {
      var txt = /^https?:\/\//.test(s) ? '<a href="' + P.esc(s) + '" target="_blank" rel="noopener noreferrer">' + P.esc(s.replace(/^https?:\/\/(www\.)?/, '').slice(0, 64)) + '</a>' : P.esc(s);
      return '<div class="ev"><span class="tg ' + tag + '">' + P.esc(o.layer || 'record') + '</span><span>' + txt + '</span></div>';
    }).join('');
    if ((o.sources || []).length > 5) out += '<p class="p s">' + (o.sources.length - 5) + ' more sources in Export.</p>';
    return out || '<p class="p s">No source attached yet. Use Request proof.</p>';
  }

  function neighbours(o) {
    var groups = {};
    (P.out[o.id] || []).forEach(function (l) { var k = (P.D.meta.link_types[l.type] ? l.type : 'related'); (groups[k] = groups[k] || []).push({ id: l.to, rel: l.label || l.type.replace('_', ' ') }); });
    (P.inn[o.id] || []).forEach(function (l) { var k = l.type + '_in'; (groups[k] = groups[k] || []).push({ id: l.from, rel: l.label || l.type.replace('_', ' ') + ' (in)' }); });
    var NAME = { supplies_in: 'Stated suppliers', could_supply_in: 'Could supply it', could_supply: 'Could supply', supplies: 'Supplies', part_of: 'Goes into', part_of_in: 'Made of', feeds: 'Feeds', feeds_in: 'Fed by', owns: 'Owns', owns_in: 'Owned by', child_of: 'Parent', child_of_in: 'Subsidiaries', staffs_in: 'People it needs', staffs: 'Makes possible', gates: 'Holds up', gates_in: 'Held up by', funds: 'Funds', funds_in: 'Funded by', related: 'Related', related_in: 'Related', located_at: 'Located at', located_at_in: 'Located here' };
    var order = ['gates_in', 'gates', 'owns_in', 'child_of', 'owns', 'child_of_in', 'supplies_in', 'supplies', 'could_supply_in', 'could_supply', 'part_of', 'part_of_in', 'staffs_in', 'staffs', 'feeds_in', 'feeds', 'funds_in', 'funds', 'located_at', 'related', 'related_in', 'located_at_in'];
    var html = '';
    order.forEach(function (k) {
      var g = groups[k]; if (!g) return;
      var seen = {}; g = g.filter(function (x) { if (seen[x.id]) return false; seen[x.id] = 1; return !!P.O[x.id]; });
      if (!g.length) return;
      html += '<div class="ds"><h4>' + NAME[k] + '<span class="r">' + g.length + '</span></h4><div class="nbrs">' + g.slice(0, 6).map(function (x) {
        var n = P.O[x.id];
        return '<button type="button" data-sel="' + P.esc(n.id) + '">' + P.ico(P.iconOf(n), '#051C2C', 15) + P.dotHtml(P.clsOf(n)) + '<span>' + P.esc(n.name.length > 44 ? n.name.slice(0, 43) + '\u2026' : n.name) + '</span></button>';
      }).join('') + (g.length > 6 ? '<button type="button" data-open="' + P.esc(o.id) + '"><span class="lnk">All ' + g.length + ' on its chain \u2192</span></button>' : '') + '</div></div>';
    });
    return html;
  }

  function leverHtml(o) {
    var line = P.LINE[o.id]; if (!line || !line.leaf || !line.levers || !line.levers.length) return '';
    var bk = P.BILL_OF[o.id], on = ((P.S.lev[bk] || {})[line.id]) || [];
    return '<div class="ds"><h4>' + P.ico('money', '#4D4D4D', 13) + 'Cost-down levers on this line</h4>' + line.levers.map(function (v) {
      var L = P.LEVER[v]; if (!L) return '';
      var mid = Math.round((L.effect[0] + L.effect[1]) * 50);
      return '<label class="p" style="display:flex;gap:8px;align-items:flex-start;margin:0 0 6px;cursor:pointer"><input type="checkbox" data-lev="' + v + '" data-line="' + P.esc(line.id) + '" data-bill="' + bk + '"' + (on.indexOf(v) >= 0 ? ' checked' : '') + '><span><b style="font-weight:600">' + P.esc(L.name) + '</b> · saves about ' + mid + '% (' + P.m(line.mid * mid / 100) + ' a flight)<br><span class="p s">' + P.esc(L.basis) + '</span></span></label>';
    }).join('') + '</div>';
  }

  function objectDrawer(o) {
    var cls = P.clsOf(o), c = P.CTL[cls] || P.CTL.unknown;
    var tile = '<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><defs><pattern id="hatchD" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><line x1="0" y1="0" x2="0" y2="5" stroke="#051C2C" stroke-width="1.6"/></pattern></defs><rect x="1" y="1" width="28" height="28" rx="7" fill="' + (cls === 'people' ? 'url(#hatchD)' : c.fill) + '" stroke="' + c.stroke + '" stroke-width="1.5"' + (c.dash ? ' stroke-dasharray="' + c.dash + '"' : '') + '/>' + (cls === 'people' ? '<rect x="3" y="3" width="24" height="24" rx="6" fill="#fff" opacity=".85"/>' : '') + P.gico(P.iconOf(o), 7, 7, c.icon, 16) + '</svg>';
    var gates = o.type === 'bottleneck' ? [] : P.gatesOf(o.id);
    var r = P.R || {};
    var onOwnPage = (r.v === 'obj' || r.v === 'neck') && r.id === o.id;
    var h = '<div class="dh"><div class="dtop">' + tile + '<span class="lab">' + P.esc(P.TYPE_LABEL(o)) + '</span><button type="button" class="dclose" data-desel aria-label="Close record">' + P.ico('close', '#4D4D4D', 16) + '</button></div>' +
      '<h2>' + P.esc(o.name) + '</h2>' + (o.aka && o.aka.length ? '<p class="aka">Also recorded as ' + P.esc(o.aka.join('; ')) + (o.merged_from ? ' (one record since 19 Dec 2026)' : '') + '</p>' : '') + (P.homeChip ? P.homeChip(o) : '') +
      (c.label ? '<span class="ctl">' + P.dotHtml(cls) + (o.type === 'bottleneck' ? 'Today\u2019s source: ' + (cls === 'canada' && !((o.measures || {}).qualified_canadian) ? 'Canadian-controlled intent, no qualified source yet' : P.esc(c.label).toLowerCase().replace('us-', 'US-')) : P.esc(c.label)) + (o.as_of ? ' <span class="mono" style="color:#8A8F95;font-size:11px">as of ' + P.date(o.as_of) + '</span>' : '') + '</span>' : '') + '</div>';
    h += '<div class="db">';
    if (o.ratchet && o.ratchet.status) {
      var appr = (P.S.approvedEnt || {})[o.id];
      h += '<div class="ds"><h4>' + P.ico('sense', '#00A9F4', 13) + (appr ? 'Approved for the registry' : P.esc(o.ratchet.status)) + '</h4><p class="p">' + (o.ratchet.run ? 'Added by the ' + P.esc(o.ratchet.run) + '. Kind: ' : 'Found by the registry ratchet, Backbone change 99 (19 Dec 2026). Why it surfaced: ') + '' + P.esc((o.ratchet.signals || []).join(', ') || 'feed match') + '.' + (o.ratchet.flags && o.ratchet.flags.length ? ' Screening: ' + P.esc(o.ratchet.flags.join(', ')) + '.' : '') + (o.ratchet.status.indexOf('new') === 0 && !appr ? ' It stays inside this seat until an approving seat lists it.' : '') + '</p></div>';
    }
    if (o.client) h += '<div class="ds"><h4>' + P.ico('data', '#2251FF', 13) + 'From your data</h4><p class="p">' + P.esc(o.desc || '') + ' <button type="button" class="lnk" data-dgo="#data">Open Connect data</button></p></div>';
    h += '<div class="ds"><h4>What it is worth</h4><p class="val">' + valueProse(o) + '</p></div>';
    if (gates.length) h += '<div class="ds"><h4 style="color:#C8102E">' + P.ico('bottleneck', '#C8102E', 13) + 'Where it narrows</h4><div class="nbrs">' + gates.map(function (b) { return '<button type="button" data-open="' + P.esc(b.id) + '">' + P.ico('bottleneck', '#C8102E', 15) + '<span>' + P.esc(b.name) + '</span><span class="rel">ready ' + ((b.measures || {}).ready_year || '?') + '</span></button>'; }).join('') + '</div></div>';
    var cms = o.measures || {};
    if (cms.dnd_top && cms.dnd_top.length) h += '<div class="ds"><h4>' + P.ico('agency', '#051C2C', 13) + 'Largest federal contracts on record, by buyer</h4>' + cms.dnd_top.map(function (c) { return '<p class="p" style="margin-bottom:6px"><b>' + P.m(c.value_cad / 1e6) + '</b> · ' + P.esc(c.buyer) + ' · ' + P.esc(c.date) + (c.end ? ' to ' + P.esc(c.end) : '') + ' · ' + P.esc(c.desc) + ' <span class="mono" style="color:#8A8F95;font-size:11px">' + P.esc(c.ref) + '</span></p>'; }).join('') + '<p class="p" style="color:#4a5a6a;font-size:12px">Source: ' + P.esc(cms.dnd_source || 'open.canada.ca') + '.</p></div>';
    if (o.control_change) h += '<div class="ds"><h4 style="color:#C8102E">' + P.ico('flag', '#C8102E', 13) + 'Control changed</h4><p class="p">' + P.esc(o.control_change) + '. Buyers who hold this firm in a chain should check registrations, export permits and the Annex B FOCI answer.</p></div>';
    var det = determination(o);
    if (det) h += '<div class="ds"><h4>' + P.ico('shield', '#4D4D4D', 13) + 'Who controls it<span class="r"><button type="button" class="lnk" data-act="correct">Correct it</button></span></h4><p class="p">' + det + '</p></div>';
    if (o.annexB && o.annexB.length || ['company', 'bottleneck', 'part', 'service'].indexOf(o.type) >= 0) h += '<div class="ds"><h4>Annex B risk categories</h4>' + annexChips(o) + (o.annexB_basis ? '<p class="p s" style="margin-top:6px">' + P.esc(o.annexB_basis) + '</p>' : (o.annexB && o.annexB.length ? '' : '<p class="p s" style="margin-top:6px">No category tagged in the data yet.</p>')) + '</div>';
    if (P.R && P.R.v === 'bill') h += leverHtml(o);
    if (o.desc && o.type !== 'bottleneck' || o.type === 'bottleneck') h += '<div class="ds"><h4>Record</h4><p class="p">' + P.esc(o.desc || '') + '</p></div>';
    h += '<div class="ds"><h4>' + P.ico('doc', '#4D4D4D', 13) + 'Legible evidence</h4>' + sourcesHtml(o) + '<p class="p s" style="margin-top:6px">Right of correction: any named party can ask for this record to be corrected. Not a determination of fact.</p></div>';
    if (P.wfPanel) h += P.wfPanel(o.id);
    if (P.valueChain) h += P.valueChain(o.id); if (P.capitalPanel) h += P.capitalPanel(o.id); if (P.fidPanel) h += P.fidPanel(o.id); if (P.tradePanel) h += P.tradePanel(o.id); if (P.libPanel) h += P.libPanel(o.id);
    if (['bottleneck', 'company', 'part', 'service', 'material/input'].indexOf(o.type) >= 0) h += '<div class="ds"><h4>' + P.ico('agent', '#00A9F4', 13) + 'Agent: bottleneck scout (rule-based)<span class="r"><button type="button" class="lnk" data-agent="' + P.esc(o.id) + '">Run it</button></span></h4><ol class="steps" id="agentSteps"><li class="p s" style="display:block">A rule-based check, not a language model. It reads the chain, finds candidates, checks who controls them, costs the lines, then stops for a person to decide. Every step goes to the ledger.</li></ol></div>';
    h += neighbours(o);
    h += '</div>';
    /* actions */
    var acts = '';
    if (o.type === 'bottleneck') acts += '<button type="button" class="btn pri" data-course="' + P.esc(o.id) + '"' + (P.may('propose') ? '' : ' disabled title="This seat cannot propose courses of action"') + '>' + P.ico('decide', '#fff', 15) + 'Choose a course of action</button>';
    else if (!onOwnPage) acts += '<button type="button" class="btn pri" data-open="' + P.esc(o.id) + '">' + P.ico('link', '#fff', 15) + 'Open its chain</button>';
    if (o.ratchet && o.ratchet.status && o.ratchet.status.indexOf('new') === 0 && !(P.S.approvedEnt || {})[o.id]) acts += '<button type="button" class="btn" data-approve-ent="' + P.esc(o.id) + '"' + (P.may('approve') ? '' : ' disabled title="Only a seat with approval authority (ADM(Mat)) can list it"') + '>' + P.ico('check', '#051C2C', 14) + 'Approve listing</button>';
    ['request', 'correct', 'route'].concat(o.type === 'company' || o.type === 'part' || o.type === 'service' ? ['quote', 'signal'] : []).forEach(function (k) {
      var A = P.ACTIONS[k];
      acts += '<button type="button" class="btn sm" data-act="' + k + '"' + (P.may(k) ? '' : ' disabled title="Outside this seat\u2019s authority"') + '>' + P.ico(A.i, '#051C2C', 13) + A.l + '</button>';
    });
    return h + '<div class="df">' + acts + '</div>';
  }

  P.drawerHtml = function () {
    var o = P.S.sel && P.O[P.S.sel];
    if (o) return objectDrawer(o);
    if (P.viewDrawer) return P.viewDrawer();
    return '';
  };

  P.runAgent = function (id) {
    var o = P.O[id], el = P.$('#agentSteps'); if (!o || !el) return;
    var steps = [];
    var ups = (P.inn[id] || []).filter(function (l) { return P.FLOW[l.type]; });
    var downs = (P.out[id] || []).filter(function (l) { return P.FLOW[l.type]; });
    var lines = o.type === 'bottleneck' ? P.bnLines(o) : (P.LINE[id] ? [P.LINE[id]] : P.candLines(id));
    var cands = {};
    if (o.type === 'bottleneck' && P.neckCands) { var nc = P.neckCands(o); Object.keys(nc.cand).forEach(function (k) { if (P.O[k]) cands[k] = 1; }); ups = ups.concat(Object.keys(nc.inputs).map(function (x) { return { from: x }; })); }
    else { lines.forEach(function (l) { (l.candidates || []).forEach(function (c) { cands[c] = 1; }); }); ups.forEach(function (l) { if (l.type === 'could_supply' || l.type === 'supplies') cands[l.from] = 1; }); }
    var lk = function (x, label) { return '<button type="button" class="lnk" data-sel="' + P.esc(x.id || x.obj) + '">' + P.esc(label || (x.name || '').split(' (')[0]) + '</button>'; };
    var lineObjs = lines.map(function (l) { return { id: l.obj || l.id, name: l.name, mid: l.mid }; }).sort(function (a, c) { return (c.mid || 0) - (a.mid || 0); });
    var downN = downs.map(function (l) { return P.O[l.to]; }).filter(function (x) { return x && !P.LINE[x.id] && !lineObjs.some(function (y) { return y.id === x.id; }); });
    var h1 = lineObjs.length ? 'Read the chain. It holds up ' + lineObjs.length + ' bill line' + (lineObjs.length > 1 ? 's' : '') + ': ' + lineObjs.slice(0, 8).map(function (x) { return lk(x) + (x.mid ? ' (' + P.m(x.mid) + ')' : ''); }).join(', ') + (lineObjs.length > 8 ? ' and ' + (lineObjs.length - 8) + ' more' : '') + '.' : 'Read the chain: no bill line hangs on it.';
    if (downN.length) h1 += ' It also feeds ' + downN.slice(0, 4).map(function (x) { return lk(x); }).join(', ') + (downN.length > 4 ? ' and ' + (downN.length - 4) + ' more' : '') + '.';
    steps.push(h1);
    var seenN = {}; var cl = Object.keys(cands).map(function (k) { return P.O[k]; }).filter(Boolean).filter(function (c) { var nm = (c.name || '').split(' (')[0].toLowerCase(); if (c.type === 'bottleneck' || seenN[nm]) return false; seenN[nm] = 1; return true; });
    var grp = [['canada', 'Canadian-controlled'], ['middle_power', 'allied'], ['us', 'US-controlled'], ['other_foreign', 'other foreign'], ['unknown', 'no controller on record']];
    var selfN = cl.filter(function (c) { return c.client; }).length;
    var parts = grp.map(function (g) { var L = cl.filter(function (c) { var k = P.clsOf(c) || 'unknown'; return g[0] === 'unknown' ? (k === 'unknown' || !P.CTL[k] || ['canada', 'middle_power', 'us', 'other_foreign'].indexOf(k) < 0) : k === g[0]; }); return L.length ? '<b>' + g[1] + '</b> ' + L.slice(0, 5).map(function (c) { return lk(c); }).join(', ') + (L.length > 5 ? ' +' + (L.length - 5) : '') : ''; }).filter(Boolean);
    steps.push(cl.length ? 'Named ' + cl.length + ' candidate' + (cl.length === 1 ? '' : 's') + ' and checked who controls each' + (selfN ? ' (' + selfN + ' self-declared in your data, not checked)' : '') + ': ' + parts.join('; ') + '. None is qualified on these lines unless a supply link is on record.' : 'No candidate is named anywhere on these lines.');
    var r = P.reach(id), cost = lines.reduce(function (a, l) { return a + (l.mid || 0); }, 0);
    steps.push('Costed it: ' + (cost ? P.m(cost) + ' a flight across ' + lines.length + ' line' + (lines.length > 1 ? 's' : '') : 'no bill line') + (r ? (o.type === 'bottleneck' ? '; one of ' + P.BN.length + ' gates on ' : '; its lines feed programmes worth ') + P.m(r.cad_year) + ' a year of programme demand' : '') + '.');
    var okc = cl.filter(function (c) { var k = P.clsOf(c); return k === 'canada' || k === 'middle_power'; }).slice(0, 3);
    var top = lineObjs[0];
    var rec = top ? (okc.length ? 'Recommended: ask ' + okc.map(function (c) { return lk(c); }).join(', ') + ' for a quote and a first article on the ' + lk(top, (top.name || '').split(' (')[0].toLowerCase()) + ', the costliest line here (' + P.m(top.mid) + ' a flight).' : 'Recommended: open a source search for a Canadian or allied maker of the ' + lk(top, (top.name || '').split(' (')[0].toLowerCase()) + ' (' + P.m(top.mid) + ' a flight); nobody Canadian or allied is named.') : (o.type === 'bottleneck' ? 'Recommended: choose a course of action.' : 'Recommended: send a demand signal or ask to quote.');
    steps.push(rec);
    el.innerHTML = '';
    var i = 0;
    (function next() {
      if (i >= steps.length) return;
      var last = i === steps.length - 1;
      var li = document.createElement('li'); if (last) li.className = 'stop';
      li.innerHTML = '<span class="s">' + (last ? '!' : i + 1) + '</span><span>' + steps[i] + '</span>'; P.$$('[data-sel]', li).forEach(function (bt) { bt.addEventListener('click', function () { P.select(bt.getAttribute('data-sel')); }); });
      el.appendChild(li);
      P.write('agent', id, 'Bottleneck scout on ' + o.name + ': ' + new DOMParser().parseFromString(steps[i], 'text/html').body.textContent, null, 'bottleneck-scout');
      i++;
      if (!last) setTimeout(next, 380);
      else { var b = document.createElement('li'); var onBuy = lines.some(function (l) { return l.parent === 'mlv-1.1.1.1'; }); b.innerHTML = '<span class="s"></span>' + (onBuy ? '<button type="button" class="btn sm pri" data-gobuy>Open these lines in the buy list</button> ' : '') + (o.type === 'bottleneck' ? '<button type="button" class="btn sm' + (onBuy ? '' : ' pri') + '" data-gocourse>Choose a course of action</button>' : ''); var gb = b.querySelector('[data-gobuy]'); if (gb) gb.addEventListener('click', function () { P.go('#buy'); }); var gc = b.querySelector('[data-gocourse]'); if (gc) gc.addEventListener('click', function () { P.goCourses(id); }); if (b.querySelector('button')) el.appendChild(b); }
    })();
  };
  P.goCourses = function (id) {
    var r = P.R || {};
    if (r.v === 'neck' && r.id === id) { var c = P.$('#courses'); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); var f = P.$('#courses input'); if (f) f.focus(); } }
    else { P.S.sel = id; P.save(); P.go('#neck-' + P.IDX[id]); setTimeout(function () { var c = P.$('#courses'); if (c) c.scrollIntoView({ block: 'start' }); }, 60); }
  };

  P.bindDrawer = function (d) {
    P.$$('[data-desel]', d).forEach(function (b) { b.addEventListener('click', function () { P.S.sel = null; P.save(); P.renderDrawer(); P.markSel(); }); });
    P.$$('[data-sel]', d).forEach(function (b) { b.addEventListener('click', function () { P.select(b.getAttribute('data-sel')); }); });
    P.$$('[data-open]', d).forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-open'); P.S.sel = id; P.save(); P.openObj(id); }); });
    P.$$('[data-act]', d).forEach(function (b) { b.addEventListener('click', function () { P.actSheet(b.getAttribute('data-act'), P.S.sel); }); });
    P.$$('[data-agent]', d).forEach(function (b) { b.addEventListener('click', function () { b.disabled = true; P.runAgent(b.getAttribute('data-agent')); }); });
    P.$$('[data-course]', d).forEach(function (b) { b.addEventListener('click', function () { P.goCourses(b.getAttribute('data-course')); }); });
    P.$$('[data-approve-ent]', d).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-approve-ent');
        P.S.approvedEnt = P.S.approvedEnt || {}; P.S.approvedEnt[id] = P.S.seat; P.save();
        P.write('approve', id, P.seat().org + ' approves listing ' + P.O[id].name + ' (registry ratchet, change 99)');
        P.toast('Listed. Written to the ledger, entry ' + P.ledger.length); P.render();
      });
    });
    P.$$('[data-lev]', d).forEach(function (cb) {
      cb.addEventListener('change', function () {
        var bk = cb.getAttribute('data-bill'), lid = cb.getAttribute('data-line'), v = cb.getAttribute('data-lev');
        P.S.lev[bk] = P.S.lev[bk] || {}; var cur = P.S.lev[bk][lid] || [];
        cur = cb.checked ? cur.concat([v]) : cur.filter(function (x) { return x !== v; });
        P.S.lev[bk][lid] = cur; P.save();
        P.write('lever', P.D.bills[bk].byId[lid].obj, (cb.checked ? 'Applied ' : 'Removed ') + P.LEVER[v].name + ' on ' + P.D.bills[bk].byId[lid].name);
        P.render();
      });
    });
    P.$$('[data-dgo]', d).forEach(function (b) { b.addEventListener('click', function () { P.go(b.getAttribute('data-dgo')); }); });
    P.$$('.vchain [data-sel]', d).forEach(function (b) { b.addEventListener('click', function () { P.select(b.getAttribute('data-sel')); }); });
  };
})();
