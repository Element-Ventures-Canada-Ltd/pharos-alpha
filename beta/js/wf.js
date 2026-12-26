/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 · people lines named: for each launch occupation, the rules for doing the job,
   the national and provincial picture (Job Bank three-year prospects), and the companies that employ or need it.
   Research: occ_rules_A_summary.md (19 Dec 2026, Job Bank, NRCan, Transport Canada, Red Seal, provincial bodies). */
(function () {
  var P = window.P;
  var PROV = ['ON', 'QC', 'BC', 'AB', 'MB', 'NS'];
  var NF = 'not yet found';
  var OUT = {
    '22301': { t: 'Mechanical engineering technologists and technicians', p: '2026\u201328', o: ['Very limited', 'Limited', 'Limited', 'Limited', 'Moderate', 'Moderate'] },
    '72106': { t: 'Welders and related machine operators', p: '2025\u201327', o: ['Very limited', 'Limited', 'Limited', 'Limited', 'Limited', 'Good'], nat: 'Moderate risk of shortage to 2033 (COPS); 90,900 employed in 2023, 26% aged 50 or over' },
    '22232': { t: 'Occupational health and safety specialists (nearest fit)', p: '2026\u201328', o: ['Moderate', 'Limited', 'Moderate', 'Moderate', 'Moderate', 'Moderate'] },
    '72404': { t: 'Aircraft mechanics and aircraft inspectors', p: '2026\u201328', o: ['Good', 'Moderate', 'Moderate', 'Moderate', 'Moderate', 'Good'] },
    '22312': { t: 'Industrial instrument technicians and mechanics', p: '2026\u201328', o: ['Limited', 'Very limited', 'Very limited', 'Limited', 'Limited', 'Undetermined'] },
    '93200': { t: 'Aircraft assemblers and aircraft assembly inspectors', p: '2026\u201328', o: ['Good', 'Moderate', 'Good', 'Moderate', 'Very good', 'Moderate'] },
    '22230': { t: 'Non-destructive testers and inspectors', p: '2026\u201328', o: ['Limited', 'Moderate', 'Limited', 'Moderate', 'Moderate', 'Undetermined'] },
    '21390': { t: 'Aerospace engineers', p: '2024\u201328 (editions vary)', o: ['Moderate', 'Moderate', 'Moderate', 'Good', NF, 'Good'] },
    '22310': { t: 'Electrical and electronics engineering technologists and technicians', p: '2025\u201327', o: ['Moderate', 'Moderate', NF, NF, NF, NF] },
    '21231': { t: 'Software engineers and designers', p: '', o: [NF, NF, NF, NF, NF, NF] }
  };
  var CGP = { n: 'Controlled Goods Program registration', b: 'Public Services and Procurement Canada', a: 'required for controlled goods work' };
  var TECH = [{ n: 'Certified technician or technologist title (C.Tech, C.E.T., P.Tech)', b: 'OACETT (ON), OTPQ (QC, title protected), ASTTBC (BC), ASET (AB), CTTAM (MB), TechNova (NS)', a: 'voluntary except the protected title in Quebec' }];
  var PENG = [{ n: 'Professional engineer licence (P.Eng / ing.)', b: 'PEO (ON), OIQ (QC), EGBC (BC), APEGA (AB), Engineers Geoscientists Manitoba, Engineers Nova Scotia', a: 'required to practise engineering or use the title, province by province' }];
  var EXP = { n: 'Export Control List (Groups 2 and 9) and US ITAR on US content', b: 'Global Affairs Canada; US State Department', a: 'required when the work touches controlled technology' };
  var LAUNCH = { n: 'Transport Canada interim commercial launch authorisation (Aeronautics Act); Canadian Space Launch Act (Bill C-28) at committee, not yet law', b: 'Transport Canada; Parliament', a: 'the operator must name a mission director and a safety official' };
  var R = {
    'occ:03': { noc: '22301', fit: 'nearest fit', rules: [CGP].concat(TECH, [{ n: 'Cleanroom practice to ISO 14644 (employer standard)', b: 'employer quality system', a: 'employer' }]), pipe: 'NASI space systems technician programme is the first certified route' },
    'occ:08': { noc: '72106', rules: [{ n: 'Red Seal Welder', b: 'Red Seal Program with provincial apprenticeship bodies', a: 'voluntary; compulsory trade in Alberta only' }, { n: 'CSA W47.1 company certification', b: 'CWB Group', a: 'employer' }, { n: 'CSA B51 boiler, pressure vessel and piping code', b: 'provincial safety authorities (e.g. Technical Safety BC)', a: 'required for pressure work' }, CGP], trade: { ON: 'voluntary (Welder 456A)', QC: NF, BC: 'voluntary', AB: 'compulsory', MB: 'voluntary', NS: 'voluntary' } },
    'occ:05': { noc: '22301', fit: 'no dedicated code; nearest fit', rules: [LAUNCH], none: 'No Canadian licence exists for a launch conductor.' },
    'occ:04': { noc: '22232', fit: 'no dedicated code; nearest fit', rules: [LAUNCH, { n: 'US FAA 14 CFR Part 450 flight safety (reference only)', b: 'US FAA', a: 'not cited by Transport Canada in the text read' }], none: 'No Canadian licence or certification exists for a range safety officer.' },
    'occ:14': { noc: '72404', fit: 'code on file doubtful for launch GSE', rules: [{ n: 'CSA B51 pressure and cryogenic equipment', b: 'provincial safety authorities', a: 'required' }, { n: 'Transportation of Dangerous Goods training certificate (s.6.1)', b: 'Transport Canada', a: 'required' }] },
    'occ:01': { noc: '22301', fit: 'nearest fit', rules: [{ n: 'Explosives Act authorisation and site licence', b: 'NRCan Explosives Regulatory Division', a: 'required for energetic propellants' }, { n: 'Transportation of Dangerous Goods training certificate (s.6.1)', b: 'Transport Canada', a: 'required' }, { n: 'CSA B51 pressure systems', b: 'provincial safety authorities', a: 'required' }, CGP].concat(TECH) },
    'occ:12': { noc: '22312', rules: [{ n: 'Red Seal Instrumentation and Control Technician', b: 'Red Seal Program', a: 'voluntary' }, CGP], trade: { ON: 'voluntary (447A)', QC: NF, BC: 'voluntary', AB: 'voluntary', MB: 'voluntary', NS: 'voluntary' } },
    'occ:09': { noc: '93200', fit: 'corrected from 72404', rules: [CGP], none: 'No licence or regulated trade for composite work.' },
    'occ:13': { noc: '22232', fit: 'no dedicated code; nearest fit', rules: [{ n: 'Explosives Act and Explosives Regulations, 2013', b: 'NRCan Explosives Regulatory Division', a: 'required' }, { n: 'Transportation of Dangerous Goods training certificate (s.6.1)', b: 'Transport Canada', a: 'required' }, { n: 'WHMIS training', b: 'federal and provincial occupational health and safety regulators', a: 'required' }, LAUNCH] },
    'occ:10': { noc: '22230', fit: 'corrected from 22301', rules: [{ n: 'CAN/CGSB-48.9712 (ISO 9712) NDT certification, levels 1 to 3', b: 'NRCan National NDT Certification Body', a: 'industry requirement; not a regulated trade' }, { n: 'Certified exposure device operator (isotope radiography)', b: 'Canadian Nuclear Safety Commission', a: 'required for radiography' }, CGP] },
    'occ:15': { noc: '21390', rules: PENG.concat([CGP, EXP]) },
    'occ:18': { noc: '21390', rules: PENG.concat([CGP, EXP, { n: 'Explosives Act site licence for hot-fire testing', b: 'NRCan Explosives Regulatory Division', a: 'required at the test site' }]) },
    'occ:16': { noc: '21390', rules: PENG.concat([CGP, EXP]) },
    'occ:17': { noc: '21231', fit: 'corrected from 21311', rules: [{ n: '\u201cSoftware engineer\u201d is a protected title', b: 'provincial engineering regulators (PEO, OIQ and others)', a: 'licence needed to use the title' }, CGP, EXP] },
    'occ:21': { noc: '21231', fit: 'nearest fit', rules: [CGP, EXP] },
    'occ:07': { noc: '22310', rules: [{ n: 'Aircraft maintenance engineer licence (AME-E) for aircraft avionics', b: 'Transport Canada Civil Aviation', a: 'applies to aircraft, not launch vehicles' }, CGP].concat(TECH) },
    'occ:02': { noc: '93200', fit: 'nearest fit', rules: [CGP, EXP], none: 'No licence or trade exists for rocket engine assembly.' },
    'occ:19': { noc: '', fit: 'no dedicated code', rules: [{ n: 'AS9100 auditor authentication (AAPS)', b: 'IAQG through Exemplar Global and other bodies', a: 'required for third-party audit' }], none: 'Internal QA needs no licence; third-party audit does.' },
    'occ:20': { noc: '', fit: 'no dedicated code', rules: [LAUNCH, { n: 'Remote Sensing Space Systems Act licensing', b: 'Global Affairs Canada', a: 'for imaging payloads' }, { n: 'Spectrum licensing (Radiocommunication Act)', b: 'ISED', a: 'for every radio link' }, EXP], none: 'No licence for the role itself; it works the regimes above.' },
    'occ:11': { noc: '22301', fit: 'nearest fit', rules: [CGP].concat(TECH) }
  };
  var KW = {
    'occ:18': /propulsion (engineer|systems)|combustion|thrust chamber/i, 'occ:16': /gnc|guidance/i, 'occ:17': /flight software|embedded|software/i, 'occ:15': /systems engineer|mechanical engineer\/designer/i,
    'occ:09': /composite/i, 'occ:14': /gse/i, 'occ:01': /propulsion test|test technician/i, 'occ:12': /instrumentation/i, 'occ:07': /avionics/i, 'occ:21': /scientific programmer|simulation/i, 'occ:13': /fluid systems|propellant/i
  };
  var EMP = { crcw: 'e:0023', rdw: 'e:0024' };

  function prov(o) { if (!o || o === NF) return 0; if (/very good/i.test(o)) return 5; if (/good/i.test(o)) return 4; if (/moderate/i.test(o)) return 3; if (/very limited/i.test(o)) return 1; if (/limited/i.test(o)) return 2; return 0; }
  var SHADE = ['#FFFFFF', '#E6ECFF', '#C9D6FF', '#8FB0FF', '#2251FF', '#051C2C'];
  P.wfOf = function (id) { return R[id] || null; };
  P.wfEmployers = function (id) {
    var kw = KW[id], out = {};
    if (!kw) return [];
    P.D.objects.forEach(function (o) {
      if (o.subtype !== 'job-board role' || !kw.test(o.name)) return;
      var rec = ((o.recs || [])[0] || [])[1] || '', pre = rec.replace(/\d+$/, ''), co = EMP[pre];
      if (!co || !P.O[co]) return;
      (out[co] = out[co] || []).push(o);
    });
    return Object.keys(out).map(function (k) { return { co: P.O[k], roles: out[k] }; });
  };
  P.wfLineFirms = function (id) {
    var b = P.D.bills.mlv, pl = (b.people_lines || []).filter(function (p) { return p.occupation === id; })[0];
    if (!pl) return [];
    var seen = {}, firms = [];
    (pl.lines || []).forEach(function (lid) { var l = b.byId[lid]; if (!l) return; (l.candidates || []).forEach(function (c) { var o = P.O[c]; if (o && o.type === 'company' && !seen[c]) { seen[c] = 1; firms.push(o); } }); });
    return firms;
  };
  P.provStrip = function (noc, w) {
    var O = (OUT[noc] || {}).o || [NF, NF, NF, NF, NF, NF], s = '', cw = w || 26;
    s += '<svg width="' + (cw * 6) + '" height="26" viewBox="0 0 ' + (cw * 6) + ' 26" aria-hidden="true">';
    O.forEach(function (o, i) { var v = prov(o); s += '<rect x="' + (i * cw + 1) + '" y="1" width="' + (cw - 3) + '" height="10" fill="' + SHADE[v] + '" stroke="' + (v ? '#8FB0FF' : '#B3B3B3') + '"' + (v ? '' : ' stroke-dasharray="2 2"') + '><title>' + PROV[i] + ': ' + o + '</title></rect><text x="' + (i * cw + cw / 2 - 1) + '" y="23" text-anchor="middle" class="fg" style="font-size:9.5px">' + PROV[i] + '</text>'; });
    return s + '</svg>';
  };
  P.provText = function (noc) {
    var O = (OUT[noc] || {}).o; if (!O) return '<span class="note">no provincial code</span>';
    var g = { s: [], b: [], x: [], n: [] };
    O.forEach(function (o, i) { var k = /good/i.test(o) ? 's' : /moderate/i.test(o) ? 'b' : /limited/i.test(o) ? 'x' : 'n'; g[k].push(PROV[i]); });
    var out = [];
    if (g.s.length) out.push('<b class="pv-s">Employers short</b> in ' + g.s.join(', '));
    if (g.b.length) out.push('<b class="pv-b">Balanced</b> in ' + g.b.join(', '));
    if (g.x.length) out.push('<b class="pv-x">More workers than jobs</b> in ' + g.x.join(', '));
    if (g.n.length) out.push('<span class="note">no reading for ' + g.n.join(', ') + '</span>');
    return '<span class="pvt">' + out.join('<br>') + '</span>';
  };
  /* drawer section: rules, national, provincial, company */
  P.wfPanel = function (id) {
    var r = R[id], o = P.O[id]; if (!r || !o) return '';
    var out = OUT[r.noc] || null, pl = (P.D.bills.mlv.people_lines || []).filter(function (p) { return p.occupation === id; })[0];
    var emp = P.wfEmployers(id), firms = P.wfLineFirms(id);
    var lk = function (x) { return '<button type="button" class="lnk" data-dgo="#obj-' + P.IDX[x.id] + '">' + P.esc((x.name || '').split(' (')[0]) + '</button>'; };
    var h = '<div class="ds"><h4>' + P.ico('doc', '#051C2C', 13) + 'Rules for doing this job in Canada</h4>' + (r.none ? '<p class="p"><b>' + P.esc(r.none) + '</b></p>' : '') + '<ul class="rl">' + r.rules.map(function (x) { return '<li><b>' + P.esc(x.n) + '</b><span>' + P.esc(x.b) + ' · ' + P.esc(x.a) + '</span></li>'; }).join('') + '</ul></div>';
    h += '<div class="ds"><h4>' + P.ico('flag', '#051C2C', 13) + 'National status</h4><p class="p">' + (r.noc ? 'NOC ' + P.esc(r.noc) + (out ? ', ' + P.esc(out.t) : '') + (r.fit ? ' (' + P.esc(r.fit) + ')' : '') + '. ' : 'No NOC code fits this role (' + P.esc(r.fit || '') + '). ') + (out && out.nat ? P.esc(out.nat) + '. ' : 'No national Job Bank projection found yet. ') + (pl ? 'For the medium-lift vehicle at ' + ((P.D.bills.mlv.people_summary || {}).assumptions || {}).flights_a_year + ' flights a year we estimate <b>' + Math.round(pl.fte_at_default_rate) + ' people</b> are needed and <b class="red">' + P.n(pl.short_2035_alloc) + ' will be short in 2035</b>; training takes about ' + pl.months_usual + ' months (' + pl.months_sim + ' with simulation).' : '') + (r.pipe ? ' Pipeline: ' + P.esc(r.pipe) + '.' : '') + '</p></div>';
    h += '<div class="ds"><h4>' + P.ico('globe', '#051C2C', 13) + 'Provincial status</h4>' + (out ? P.provStrip(r.noc, 40) + '<ul class="rl">' + PROV.map(function (p, i) { return '<li><b>' + p + '</b><span>' + P.esc(out.o[i]) + (out.p && out.o[i] !== NF ? ' prospects, ' + P.esc(out.p) : '') + (r.trade && r.trade[p] ? ' · trade: ' + P.esc(r.trade[p]) : '') + '</span></li>'; }).join('') + '</ul><p class="note">Job Bank three-year prospects for job seekers: \u201cgood\u201d means employers are short of people; \u201climited\u201d means more people than jobs.</p>' : '<p class="p">No Job Bank code fits, so no provincial prospects exist.</p>') + '</div>';
    h += '<div class="ds"><h4>' + P.ico('company', '#051C2C', 13) + 'Company status</h4>' + (emp.length ? '<p class="p">Hiring now (job boards, 28 Nov 2026): ' + emp.map(function (e) { return lk(e.co) + ' (' + e.roles.slice(0, 3).map(function (x) { return P.esc(x.name.split(' (')[0]); }).join('; ') + ')'; }).join('; ') + '.</p>' : '<p class="p">No open posting for this role on the job boards we read.</p>') + (firms.length ? '<p class="p">Firms named on the lines this role staffs: ' + firms.slice(0, 8).map(lk).join(', ') + (firms.length > 8 ? ' and ' + (firms.length - 8) + ' more' : '') + '.</p>' : '') + '</div>';
    return h;
  };
})();
