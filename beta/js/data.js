/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 · Connect data: bring your own records (JSON or CSV), resolve them against the registry,
   see where they sit in the chain, and add them to this seat as client-entered records (decision 0077). */
(function () {
  var P = window.P, V = P.VIEWS;
  var SAMPLE = [
    { name: 'Example Bearing Works (sample)', type: 'company', control: 'canada', supplies: 'TP-420', source: 'Prime supplier file, sample', as_of: '2026-12-15' },
    { name: 'Example Additive Ltd (sample)', type: 'company', control: 'canada', supplies: 'TP-310', source: 'Prime supplier file, sample', as_of: '2026-12-15' },
    { name: 'Example Castings GmbH (sample)', type: 'company', control: 'allied', supplies: 'TP-330', source: 'Prime supplier file, sample', as_of: '2026-12-15' },
    { name: 'MAGELLAN AEROSPACE CORPORATION', type: 'company', control: '', supplies: '', source: 'Prime supplier file, sample: name only, to show matching', as_of: '2026-12-15' },
    { name: 'Example Valve Co (sample)', type: 'company', control: 'us', supplies: 'Turbine manifold and exhaust housing', source: 'Prime supplier file, sample', as_of: '2026-12-15' }
  ];
  var CTLMAP = { canada: 'canada', canadian: 'canada', ca: 'canada', allied: 'middle_power', middle_power: 'middle_power', ally: 'middle_power', us: 'us', usa: 'us', 'united states': 'us', other: 'other_foreign', other_foreign: 'other_foreign', foreign: 'other_foreign' };
  var STOP = /\b(inc|incorporated|ltd|limited|corp|corporation|co|company|llc|gmbh|sa|ag|plc|the|ltee|ltée)\b/g;
  function norm(s) { return String(s || '').toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(STOP, ' ').replace(/\s+/g, ' ').trim(); }
  var NIDX = null, CODE = null;
  function index() {
    if (NIDX) return;
    NIDX = {}; CODE = {};
    P.D.objects.forEach(function (o) {
      var n = norm(o.name); if (n && !NIDX[n]) NIDX[n] = o.id;
      (o.aka || []).forEach(function (a) { var k = norm(a); if (k && !NIDX[k]) NIDX[k] = o.id; });
      var m = /\((TP-\d+|PR-\d+)\)/.exec(o.name || ''); if (m) CODE[m[1].toUpperCase()] = o.id;
    });
  }
  function resolve(name) {
    index();
    if (!name) return null;
    var up = String(name).trim().toUpperCase();
    if (CODE[up]) return { id: CODE[up], how: 'part code' };
    var n = norm(name);
    if (NIDX[n]) return { id: NIDX[n], how: 'same name' };
    var hit = null;
    if (n.length > 5) Object.keys(NIDX).some(function (k) { if (k.indexOf(n + ' ') === 0 || n.indexOf(k + ' ') === 0) { hit = NIDX[k]; return true; } return false; });
    return hit ? { id: hit, how: 'name plus extra words' } : null;
  }
  function parse(text) {
    text = String(text || '').trim();
    if (!text) return { rows: [], err: 'Paste JSON or CSV first.' };
    if (/^[\[{]/.test(text)) {
      try { var j = JSON.parse(text); var rows = Array.isArray(j) ? j : (j.records || j.items || j.data || []); if (!Array.isArray(rows)) return { rows: [], err: 'JSON must be a list of records, or an object with a records list.' }; return { rows: rows.filter(function (r) { return r && typeof r === 'object'; }) }; }
      catch (e) { return { rows: [], err: 'That JSON does not parse: ' + e.message }; }
    }
    var recs = [], cur = '', row = [], q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cur.trim()); cur = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur.trim()); cur = ''; if (row.some(function (c) { return c; })) recs.push(row); row = []; }
      else cur += ch;
    }
    row.push(cur.trim()); if (row.some(function (c) { return c; })) recs.push(row);
    if (!recs.length) return { rows: [], err: 'Paste JSON or CSV first.' };
    var hd = recs[0].map(function (h) { return h.replace(/^\ufeff/, '').toLowerCase(); });
    if (hd.indexOf('name') < 0) return { rows: [], err: 'The CSV needs a header row with a name column, comma-separated (also read: type, control, supplies, source, as_of).' };
    return { rows: recs.slice(1).map(function (c) { var r = {}; hd.forEach(function (h, k) { r[h] = c[k] || ''; }); return r; }) };
  }
  function read(rows) {
    return rows.slice(0, 500).map(function (r, i) {
      var name = String(r.name || r.supplier || r.company || '').slice(0, 160);
      var m = resolve(name), sup = r.supplies ? resolve(r.supplies) : null;
      var cls = CTLMAP[String(r.control || r.ctl || '').toLowerCase().trim()] || (m && P.O[m.id] ? P.clsOf(P.O[m.id]) : 'unknown');
      return { i: i, name: name, type: String(r.type || 'company').slice(0, 40), cls: cls, match: m, supplies: String(r.supplies || '').slice(0, 160), sup: sup, source: String(r.source || '').slice(0, 200), as_of: String(r.as_of || '').slice(0, 20) };
    }).filter(function (x) { return x.name; });
  }

  V.data = function (main) {
    var client = P.store.get('client-' + P.S.seat, []);
    var R = P._dataRead || [];
    var matched = R.filter(function (x) { return x.match; }).length, claims = R.filter(function (x) { return x.sup; }).length;
    var dek = R.length
      ? '<b>' + R.length + '</b> record' + (R.length === 1 ? '' : 's') + ' read: <b>' + matched + '</b> ' + (matched === 1 ? 'matches' : 'match') + ' the registry, <b>' + (R.length - matched) + '</b> ' + (R.length - matched === 1 ? 'is' : 'are') + ' new to it, and <b>' + claims + '</b> supply claim' + (claims === 1 ? ' lands' : 's land') + ' on a costed line. Nothing is added until you add it; added records stay client-entered and kept to this seat (in this demo, in this browser), with your source on each.'
      : 'Bring your own supplier list, bill of materials or contract file as JSON or CSV. PHAROS resolves each record against the registry of ' + P.n(P.D.objects.length) + ' objects, draws where it sits in the chain and which places that narrow it touches, and adds it to your seat as client-entered records. In this Beta a file or a pasted export arrives here; connectors to Databricks or a data lake come with a hosted seat.';
    main.innerHTML = P.head(P.crumb('Sense', 'Connect data'), 'Bring your own data and see where it sits', dek) +
      '<div class="cbody"><div class="dataio"><label class="lab" for="dIn">Paste JSON or CSV (columns read: name, type, control, supplies, source, as_of)</label>' +
      '<textarea id="dIn" spellcheck="false" placeholder="name,control,supplies,source\nYour supplier Ltd,canada,TP-420,Your supplier file">' + P.esc(P._dataText || '') + '</textarea>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn pri" id="dRead">' + P.ico('data', '#fff', 14) + 'Resolve against the registry</button><label class="btn" for="dFile" tabindex="0">' + P.ico('up', '#051C2C', 14) + 'Open a file<input type="file" id="dFile" accept=".json,.csv,application/json,text/csv" style="position:absolute;width:1px;height:1px;opacity:0"></label><button type="button" class="btn" id="dSample">' + P.ico('doc', '#051C2C', 14) + 'Load a sample supplier file</button>' +
      (R.length ? '<button type="button" class="btn" id="dCsv">' + P.ico('copy', '#051C2C', 14) + 'Copy the result as CSV</button>' : '') + (R.length ? '<button type="button" class="btn" id="dAdd">' + P.ico('plus', '#051C2C', 14) + 'Add ' + R.length + ' to this seat</button>' : '') + '</div><p class="note" id="dErr" role="status">' + P.esc(P._dataErr || '') + '</p></div>' +
      (R.length ? '<div class="gwrap" id="dataG"></div>' : '') +
      (client.length ? '<h3 class="sub">Added to this seat</h3><p class="p">' + client.length + ' client-entered record' + (client.length === 1 ? '' : 's') + ', each with its source and the ledger entry that added it. <button type="button" class="lnk" id="dClear">Take them out of this seat</button></p><div class="nbrs">' + client.slice(-12).map(function (c) { return '<button type="button"' + (c.match ? ' data-open="' + P.esc(c.match.id) + '"' : ' disabled') + '>' + P.ico(c.match ? 'right' : 'plus', '#2251FF', 14) + '<span>' + P.esc(c.name) + '</span><span class="rel">' + (c.match ? 'in the registry' : 'new, client-entered') + '</span></button>'; }).join('') + '</div>' : '') +
      '<p class="foot">Matching: part code, then same name, then name plus extra words; legal suffixes ignored. A supply claim from your file is drawn as yours, with your source; it never becomes a registry fact without the owner of the record confirming it. Up to 500 records a paste in this Beta. Added records with a supply claim are drawn on the neck pages as candidates from your data; they do not count as qualified.</p></div>';

    if (R.length) {
      var cols0 = [], cols1 = [], cols2 = {}, cols3 = {}, edges = [];
      R.slice(0, 40).forEach(function (x) {
        var yid = 'cl:' + x.i;
        cols0.push({ id: yid, label: x.name, cls: x.cls, icon: 'company', sub: x.match ? 'matched by ' + x.match.how : 'new to the registry', subRed: !x.match });
        if (x.match && P.O[x.match.id]) { cols1.push(P.node(P.O[x.match.id])); edges.push({ a: yid, b: x.match.id, kind: 'n' }); }
        if (x.sup && P.O[x.sup.id]) {
          cols2[x.sup.id] = 1;
          edges.push({ a: x.match ? x.match.id : yid, b: x.sup.id, kind: 'c', label: 'your file' });
          P.gatesOf(x.sup.id).concat(P.LINE[x.sup.id] ? (P.inn[x.sup.id] || []).filter(function (l) { return l.type === 'gates'; }).map(function (l) { return P.O[l.from]; }) : []).forEach(function (b) { if (b && b.type === 'bottleneck') { cols3[b.id] = 1; edges.push({ a: x.sup.id, b: b.id, kind: 'r' }); } });
        }
      });
      var seen = {}; cols1 = cols1.filter(function (n) { if (seen[n.id]) return false; seen[n.id] = 1; return true; });
      var dd = {}; edges = edges.filter(function (e) { var k = e.a + '>' + e.b; if (dd[k]) return false; dd[k] = 1; return true; });
      P.graph(P.$('#dataG', main), { title: 'Your records in the chain', cols: [
        { head: 'Your records', nodes: cols0 },
        { head: 'Matched in the registry', nodes: cols1 },
        { head: 'What your file says they supply', nodes: Object.keys(cols2).map(function (k) { return P.node(P.O[k]); }) },
        { head: 'Where it narrows', nodes: Object.keys(cols3).map(function (k) { return P.node(P.O[k]); }) }], edges: edges, rowH: 104, wrap: 24,
        onClick: function (id) { if (P.O[id]) { P._clSel = null; if (P.S.sel === id) P.openObj(id); else P.select(id); } else if (/^cl:/.test(id)) { P._clSel = +id.slice(3); P.S.sel = null; P.renderDrawer(); P.$$('svg .nd', main).forEach(function (g) { g.classList.toggle('sel', g.getAttribute('data-id') === id); }); } } });
    }
    P.$('#dRead', main).addEventListener('click', function () {
      P._dataText = P.$('#dIn', main).value;
      var pr = parse(P._dataText); P._dataErr = pr.err || ''; P._dataRead = pr.err ? [] : read(pr.rows);
      if (!pr.err && !P._dataRead.length) P._dataErr = 'No records with a name were found.';
      P.render();
    });
    var fi = P.$('#dFile', main);
    fi.addEventListener('change', function () {
      var f = fi.files && fi.files[0]; if (!f) return;
      if (f.size > 2e6) { P._dataErr = 'That file is over 2 MB; this Beta reads up to 2 MB at a time.'; P.render(); return; }
      var rd = new FileReader();
      rd.onload = function () { P._dataText = String(rd.result || ''); var pr = parse(P._dataText); P._dataErr = pr.err || ''; P._dataRead = pr.err ? [] : read(pr.rows); if (!pr.err && !P._dataRead.length) P._dataErr = 'No records with a name were found.'; P.render(); };
      rd.onerror = function () { P._dataErr = 'The file could not be read.'; P.render(); };
      rd.readAsText(f);
    });
    var cv = P.$('#dCsv', main);
    if (cv) cv.addEventListener('click', function () {
      var q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      var rows = [['name', 'control', 'registry_match', 'matched_by', 'supplies', 'supplies_registry', 'source', 'as_of']].concat((P._dataRead || []).map(function (x) { return [x.name, x.cls, x.match && P.O[x.match.id] ? P.O[x.match.id].name : '', x.match ? x.match.how : '', x.supplies, x.sup && P.O[x.sup.id] ? P.O[x.sup.id].name : '', x.source, x.as_of]; }));
      var txt = rows.map(function (r) { return r.map(q).join(','); }).join('\n');
      var done = function () { P.toast('Copied ' + (rows.length - 1) + ' rows as CSV.'); };
      var fallback = function () { P._dataText = txt; P.render(); P.toast('Copy is blocked here: the CSV is in the box above, ready to select and copy.'); };
      try { navigator.clipboard.writeText(txt).then(done, fallback); } catch (e) { fallback(); }
    });
    P.$('#dSample', main).addEventListener('click', function () { P._dataText = JSON.stringify(SAMPLE, null, 1); P._dataErr = ''; P._dataRead = read(SAMPLE); P.render(); });
    var add = P.$('#dAdd', main);
    if (add) add.addEventListener('click', function () {
      var recs = P._dataRead.map(function (x) { return { name: x.name, type: x.type, cls: x.cls, match: x.match, supplies: x.supplies, sup: x.sup, source: x.source, as_of: x.as_of }; });
      var e = P.write('import', recs[0] && recs[0].match ? recs[0].match.id : 'client', P.seat().org + ' adds ' + recs.length + ' client-entered record' + (recs.length === 1 ? '' : 's') + ' (' + recs.filter(function (r) { return r.match; }).length + ' matched, ' + recs.filter(function (r) { return !r.match; }).length + ' new) with source: ' + (recs[0] ? recs[0].source || 'not given' : '') + '.', { n: recs.length });
      var cl = P.store.get('client-' + P.S.seat, []).concat(recs.map(function (r) { r.ledger = e.n; return r; }));
      P.store.set('client-' + P.S.seat, cl.slice(-2000));
      P._dataRead = []; P._dataText = '';
      P.toast(recs.length + ' added to this seat; written to the ledger as entry ' + e.n + '.');
      P.render();
    });
    var clr = P.$('#dClear', main);
    if (clr) clr.addEventListener('click', function () { var n = P.store.get('client-' + P.S.seat, []).length; P.store.set('client-' + P.S.seat, []); P.write('import', 'client', P.seat().org + ' takes ' + n + ' client-entered records out of this seat.', { n: -n }); P.render(); });
    P.$$('[data-open]', main).forEach(function (bt) { bt.addEventListener('click', function () { P.openObj(bt.getAttribute('data-open')); }); });
    P.bindCommon(main);
    P.viewDrawer = function () {
      var cx = P._clSel != null ? (P._dataRead || [])[P._clSel] : null;
      if (cx) return '<div class="dh"><div class="dtop">' + P.ico('company', '#051C2C', 22) + '<span class="lab">Your record</span></div><h2>' + P.esc(cx.name) + '</h2><span class="ctl">' + P.dotHtml(cx.cls) + P.esc((P.CTL[cx.cls] || {}).label || 'No controller given') + '</span></div><div class="db"><div class="ds"><h4>In the registry</h4><p class="p">' + (cx.match && P.O[cx.match.id] ? 'Matched by ' + P.esc(cx.match.how) + ' to <b>' + P.esc(P.O[cx.match.id].name) + '</b>.' : 'No match. If you add it, it stays client-entered and private to this seat.') + '</p></div><div class="ds"><h4>What your file says</h4><p class="p">' + (cx.supplies ? 'Supplies ' + P.esc(cx.supplies) + (cx.sup && P.O[cx.sup.id] ? ', read as <b>' + P.esc(P.O[cx.sup.id].name) + '</b>' : ', not found in the bills') + '.' : 'No supply claim.') + ' Source: ' + P.esc(cx.source || 'not given') + (cx.as_of ? ', ' + P.esc(cx.as_of) : '') + '.</p></div></div>';
      return '<div class="dh"><div class="dtop">' + P.ico('data', '#051C2C', 22) + '<span class="lab">Connect data</span></div><h2>Your data, our registry, one chain</h2></div><div class="db"><div class="ds"><h4>What happens to a record</h4><p class="p">It is matched to the registry by part code or name. A match joins your record to the registry record: its control, links, bill lines and the places the chain narrows. A record with no match stays yours, marked client-entered.</p></div><div class="ds"><h4>What never happens</h4><p class="p">Your file never rewrites a registry record. A supply claim from your file is drawn as yours, with your source and date, until the record\u2019s owner confirms it.</p></div><div class="ds"><h4>Formats</h4><p class="p">JSON (a list, or an object with a records list) or CSV with a header row. Columns read: name, type, control (canada, allied, us, other), supplies (a part code such as TP-420, or a registry name), source, as_of.</p></div></div>';
    };
  };
})();
/* Client-entered records count in the analysis: each added record with a supply claim becomes a
   candidate link (drawn dotted, marked as from your data) into the line it names. Never qualified. */
(function () {
  var P = window.P, last = null;
  P.mountClient = function () {
    if (!P.D || !P.O || !P.inn) return;
    var cl = P.store.get('client-' + P.S.seat, []), key = JSON.stringify(cl.map(function (c) { return [c.name, c.sup && c.sup.id, c.match && c.match.id]; }));
    if (key === last) return; last = key;
    Object.keys(P.inn).forEach(function (k) { P.inn[k] = P.inn[k].filter(function (l) { return !l.client; }); });
    Object.keys(P.out).forEach(function (k) { P.out[k] = P.out[k].filter(function (l) { return !l.client; }); });
    Object.keys(P.O).forEach(function (k) { if (/^client:/.test(k)) delete P.O[k]; });
    cl.forEach(function (c, i) {
      if (!c.sup || !P.O[c.sup.id]) return;
      var from = c.match && P.O[c.match.id] ? c.match.id : 'client:' + i;
      if (!P.O[from]) P.O[from] = { id: from, type: 'company', name: c.name, cls: c.cls || 'unknown', client: true, desc: 'Client-entered record from ' + (c.source || 'your file') + (c.as_of ? ', ' + c.as_of : '') + '. Not in the registry; kept to the seat that added it. Self-declared: not checked.', as_of: c.as_of || '', measures: {} };
      var l = { from: from, to: c.sup.id, type: 'could_supply', client: true, src: c.source || 'your file' };
      (P.out[from] = P.out[from] || []).push(l); (P.inn[c.sup.id] = P.inn[c.sup.id] || []).push(l);
    });
    P._cand = null;
  };
  var r0 = P.render;
  P.render = function () { try { P.mountClient(); } catch (e) { if (window.console) console.error(e); } return r0.apply(this, arguments); };
})();
