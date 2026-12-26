/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Organizations: who is related to whom and why; loose-spelling search; a way in for one that is not on the register. Public Beta 1.0
// A line is "stated" when a public record says it, "inferred" when two records point at the same work. Public information only.
window.ORG = window.ORG || { hop: 0, draft: null };
(function () {
  const TRAIN = 'Workforce training and simulation';
  // [name, what to look for in linked records, the bottleneck it sits under]
  const WORK = [
    [TRAIN, /workforce|training|talent pool|simulation/i, 'bn:skilled-workforce'],
    ['Turbopump', /turbopump|\bTP-\d|impeller|inducer/i, 'bn:turbopump-design-and-test'],
    ['Engines and hot-section printing', /engine|thrust chamber|combustion|nozzle|injector|additive|printed/i, 'bn:hot-section-metal-am'],
    ['Engine test and hot-fire', /hot-fire|static fire|acceptance firing|test and ground|test stand|qualification/i, 'bn:engine-test'],
    ['Powders, metals and forgings', /powder|superalloy|titanium|forging/i, 'bn:powders-and-forgings'],
    ['Bearings and seals', /bearing|\bseal/i, 'bn:cryogenic-bearings'],
    ['Avionics, guidance and software', /avionic|guidance|flight computer|flight software|inertial/i, 'bn:export-control-flow-down'],
    ['Tanks and structures', /\btank|structure|composite|fairing|interstage/i, 'bn:powders-and-forgings'],
    ['Launch site and range', /launch site|range safety|spaceport|pad operations/i, 'bn:engine-test'],
    ['Satellites and ground stations', /satellite|payload|ground station|ground segment|antenna|satcom/i, 'bn:ownership-blind-spot'],
    ['Capital and insurance', /finance and capital|insurance|cost recovery/i, 'bn:capital-to-first-launch']];
  const DND = 'reg:sh-1';
  const ADD = [
    { id: 'org:simuhealth', t: 'company', n: 'Simuhealth', k: 'un', c: 'CA', d: 'Vancouver software company that runs healthcare simulation, training and compliance programmes: scheduling, equipment, attendance and outcome reports. Used in four of British Columbia’s health authorities.', g: 'R', cb: 'Based in Vancouver; who controls it is not stated in public sources', a: '2025-12-12', s: ['https://betakit.com/simuhealth-raises-2-6-million-pre-seed-to-modernize-healthcare-training/', 'https://www.healthysimulation.com/vendors/simuhealth/'], ns: 2, tg: ['Training and simulation', 'Health'], w: [TRAIN] },
    { id: 'org:bloomsco', t: 'company', n: 'Bloomsco', al: ['Blomsco', 'Bloomsko'], k: 'un', c: 'CA', d: 'Montréal software company that turns technical manuals and product data into military training plans, learning material and simulation scenarios.', g: 'R', cb: 'Based in Montréal; who controls it is not stated in public sources', a: '2026-10-30', s: ['https://betakit.com/bloomsco-raises-1-million-pre-seed-from-bdc-telegraph-for-military-training-platform/', 'https://www.bloomsco.com/'], ns: 2, tg: ['Training and simulation', 'Defence'], w: [TRAIN] },
    { id: 'org:cfhs', t: 'government body', n: 'CF Health Services Group', k: 'ca', c: 'CA', d: 'The military’s own health service. It runs two medical simulation centres, and its readiness programme keeps clinicians’ skills current, including by simulation.', g: 'P', a: '2026-12-21', s: ['https://www.canada.ca/en/department-national-defence/corporate/reports-publications/health/health-services-modernization-osm-strat-tranche-2.html'], ns: 1, tg: ['Training and simulation', 'Health', 'Defence'], w: [TRAIN] },
    { id: 'org:dha', t: 'government body', n: 'Defense Health Agency (United States)', k: 'us', c: 'US', d: 'Runs the US military’s medical simulation and modernization work: digital practice for medics before the field.', g: 'P', a: '2025-08-11', s: ['https://www.dha.mil/News/2025/08/11/15/22/Digital-Tools-Give-Military-Health-System-Medics-Real-World-Skills'], ns: 1, tg: ['Training and simulation', 'Health', 'Defence'], w: [TRAIN] }];
  // [a, b, link type, grade, short reason, full reason, stated, source]
  const TIES = [
    ['org:simuhealth', 'org:bloomsco', 'related', 'I', 'Same job, health and defence', 'Bloomsco builds training for defence; Simuhealth runs simulation training for health. The same work on two sides of dual use.', 0],
    ['org:bloomsco', DND, 'related', 'R', 'Training contract', 'National Defence contracted Bloomsco for a qualification standard and training plan for an officer role (BetaKit, 30 Oct 2026).', 1, 'https://betakit.com/bloomsco-raises-1-million-pre-seed-from-bdc-telegraph-for-military-training-platform/'],
    ['org:simuhealth', 'org:cfhs', 'related', 'I', 'Clinical simulation', 'Both keep clinicians’ skills current through simulation, one in civilian hospitals and one in uniform. No contract is on record.', 0],
    ['org:simuhealth', 'org:dha', 'related', 'I', 'Clinical simulation', 'The US agency does for military medics what Simuhealth supports in hospitals. An analog, not a customer on record.', 0],
    ['org:cfhs', 'org:dha', 'related', 'I', 'Same role in two countries', 'Each is its country’s military health service and trains by simulation.', 0],
    ['org:simuhealth', 'e:0793', 'related', 'I', 'Healthcare simulation', 'Simulation Canada convenes the healthcare simulation community that Simuhealth’s software serves.', 0],
    ['e:0726', 'reg:person-rahul-goel', 'related', 'R', 'Board member', 'Launch Canada lists Rahul Goel as a board member; he is founder and CEO of NordSpace.', 1, 'https://www.launchcanada.org/boardofdirectors']];
  const at = id => REG.o.findIndex(o => o.id === id);
  if (at('org:simuhealth') < 0) { ADD.forEach(o => REG.o.push(o)); TIES.forEach(t => { const a = at(t[0]), b = at(t[1]); if (a >= 0 && b >= 0) REG.l.push([a, b, t[2], t[3]]); }); }

  const ORGT = { company: 1, 'government body': 1 }, WORKT = { part: 1, service: 1, 'material/input': 1, 'chain role': 1, facility: 1, segment: 1 }, LAND = new Set(REG.o.filter(o => o.t === 'jurisdiction').map(o => o.n.toLowerCase()).concat(['germany', 'china', 'united states', 'japan', 'republic of korea', 'russia', 'france', 'united kingdom', 'india', 'australia'])),
    real = o => ORGT[o.t] && !/\(unnamed\)|;|: /.test(o.n) && !LAND.has(o.n.toLowerCase()); // a country filed as a supplier is not an organization
  const nm = o => o.n.replace(/ \(.*?\)/g, ''), STATED = { C: 1, R: 1, P: 1 };
  let IX = null;
  function ix() {
    if (IX) return IX; const adj = REG.o.map(() => []); REG.l.forEach(l => { adj[l[0]].push([l[1], l[2], l[3], l[4], 1, l[5]]); adj[l[1]].push([l[0], l[2], l[3], l[4], 0, l[5]]); });
    const work = REG.o.map((o, i) => { if (!ORGT[o.t]) return null; const m = {}; (o.w || []).forEach(w => m[w] = 3); if (o.t === 'company') adj[i].forEach(a => { const x = REG.o[a[0]]; if (WORKT[x.t]) WORK.forEach(w => { if (w[1].test(x.n)) m[w[0]] = (m[w[0]] || 0) + 1; }); }); return m; });
    const df = {}; work.forEach(m => m && Object.keys(m).forEach(k => df[k] = (df[k] || 0) + 1));
    return (IX = { adj, work, df });
  }
  // every organization tied to this one, with the reasons; strongest first
  function relOf(i, only) {
    const X = ix(), out = {}, put = (j, r) => { if (j === i || !real(REG.o[j])) return; const e = out[j] = out[j] || { j, r: [], s: 0 }; if (e.r.some(x => x.k === r.k)) return; e.r.push(r); e.s += r.s; };
    if (i >= 0) {
      const id = REG.o[i].id;
      TIES.forEach(t => { const o = t[0] === id ? t[1] : t[1] === id ? t[0] : null; if (o && at(o) >= 0) put(at(o), { k: t[4], why: t[5], st: t[6], s: t[6] ? 9 : 7, u: t[7] }); });
      X.adj[i].forEach(a => { const o = REG.o[a[0]]; if (ORGT[o.t] && !(out[a[0]])) { if (a[3]) { const me = nm(REG.o[i]), ot = nm(o); return put(a[0], a[5] ? { k: 'Named together', why: me + ' and ' + ot + ' are named together. What joins them is not on file yet.', st: 0, s: 1 } : { k: (a[4] ? '' : '‹ ') + (a[3].length > 46 ? a[3].slice(0, 45).trim() + '…' : a[3]) + (a[4] ? ' ›' : ''), why: a[4] ? `${me} ${a[3]} ${ot}.` : `${ot} ${a[3]} ${me}.`, st: 1, s: 3.2, rel: 1 }); } const st = STATED[a[2]] && a[1] !== 'could_supply'; put(a[0], { k: { owns: 'Ownership', funds: 'Funding', supplies: 'Supplies', could_supply: 'Possible source' }[a[1]] || 'On record together', why: st ? 'The registry links the two.' : 'Named together in the reference model; the relationship is to be determined.', st: st ? 1 : 0, s: st ? 3 : 1.5 }); } });
      X.adj[i].filter(a => REG.o[a[0]].t === 'person').forEach(a => { const p = REG.o[a[0]]; X.adj[a[0]].forEach(b => { if (ORGT[REG.o[b[0]].t]) put(b[0], { k: 'Shared leader', why: p.n + ' is on both sides. ' + (TIES.filter(t => t[1] === p.id).map(t => t[5])[0] || 'Both links are on record.'), st: STATED[a[2]] && STATED[b[2]] ? 1 : 0, s: 8 }); }); });
      X.adj[i].filter(a => a[1] === 'funds' && REG.o[a[0]].t === 'indicator' && STATED[a[2]]).forEach(a => X.adj[a[0]].forEach(b => { if (b[1] === 'funds' && STATED[b[2]]) put(b[0], { k: 'Same funder', why: 'Both are funded by ' + nm(REG.o[a[0]]) + '.', st: 1, s: 1.6 }); }));
    }
    const mine = only ? { [only]: 3 } : X.work[i] || {};
    X.work.forEach((m, j) => { if (!m || j === i) return; Object.keys(mine).forEach(w => { if (m[w]) put(j, { k: w === TRAIN ? 'Workforce training' : w, w, why: 'Both are linked to ' + (w === TRAIN ? 'workforce training and simulation' : w.toLowerCase()) + ' in the registry.', st: 0, s: Math.min(m[w], 4) * .35 + 14 / (X.df[w] + 6) }); }); });
    return Object.values(out).sort((a, b) => b.s - a.s || (REG.o[a.j].n < REG.o[b.j].n ? -1 : 1));
  }
  window.relOf = relOf;
  const bnFor = (i, w) => { const X = ix(), m = w ? { [w]: 1 } : X.work[i] || {}, o = REG.o[i], A = issuesAll(); if (!w && o) { const k = nm(o).toLowerCase(), hit = A.map(x => [x, x.cases.filter(c => c.l.cd.some(d => String(d[0]).replace(/ \(.*?\)/g, '').toLowerCase() === k)).reduce((s, c) => s + c.annual, 0)]).sort((a, b) => b[1] - a[1])[0]; if (hit && hit[1] > 0) return hit[0].id; } const b = WORK.filter(x => m[x[0]]).sort((p, q) => m[q[0]] - m[p[0]])[0]; return b && A.some(x => x.id === b[2]) ? b[2] : null; };

  const key = s => String(s).replace(/ \(.*?\)/g, '').replace(/,? (inc|ltd|limited|corp|corporation|llc|gmbh)\.?$/i, '').toLowerCase();
  window.ORGX = { ix, bnFor, nm, real, key, org: o => !!ORGT[o.t] };
  // who could take on a bottleneck: named on its parts first, then linked to the same work in the registry
  const ABOUT = { 'bn:turbopump-seals': [/\bseal/i, 'seals'], 'bn:cryogenic-bearings': [/bearing/i, 'bearings'] };
  window.candsFor = function (issue, course) {
    const X = ix(), cap = n => n === n.toUpperCase() && n.length > 8 ? n.toLowerCase().replace(/\b[a-z]/g, z => z.toUpperCase()) : n, NOT = /undisclosed|airport|association|authority|^rou$|^mexico$|^launch canada/i, soft = /workforce|capital/.test(issue.id), out = {}, w = WORK.find(x => x[2] === issue.id), ab = ABOUT[issue.id] || (w && issue.id !== 'bn:ownership-blind-spot' ? [w[1], w[0].toLowerCase().replace(/^turbopump$/, 'turbopump work')] : null);
    const find = k => { let i = REG.o.findIndex(o => ORGT[o.t] && key(o.n) === k); if (i < 0) i = REG.o.findIndex(o => ORGT[o.t] && key(o.n).startsWith(k)); return i; };
    issue.cases.forEach(r => r.l.cd.forEach(c => { if (c[2] !== 'company') return; const k = key(c[0]), i = find(k), e = out[i >= 0 ? i : k] = out[i >= 0 ? i : k] || { n: c[0].replace(/ \(.*?\)/g, ''), k: c[1], home: i >= 0 && REG.o[i].c === 'CA', id: i >= 0 ? REG.o[i].id : null, parts: [], v: 0, reg: 0 }; e.parts.push(r.l.n); e.v += r.annual; }));
    if (ab) REG.o.forEach((o, i) => { if (o.t !== 'company' || !real(o) || (!o.c && !['ca', 'al', 'us', 'of'].includes(o.k)) || (NOT.test(o.n) && !(soft && /^launch canada/i.test(o.n)))) return; const c = (w && (o.w || []).includes(w[0]) ? 3 : 0) + X.adj[i].filter(a => WORKT[REG.o[a[0]].t] && ab[0].test(REG.o[a[0]].n)).length; if (!c) return; const kk = key(o.n), hit = Object.values(out).find(z => key(z.n) === kk), e = hit || (out[i] = { n: cap(nm(o)), home: o.c === 'CA', k: ['ca', 'al', 'us', 'of'].includes(o.k) ? o.k : 'un', id: o.id, parts: [], v: 0, reg: 0 }); e.reg = Math.max(e.reg, c); });
    const ok = { Build: k => k === 'ca', Partner: (k, h) => k === 'ca' || k === 'al' || (k === 'un' && h), Buy: (k, h) => k !== 'ca' && !(k === 'un' && h) }[course];
    return Object.values(out).filter(e => ok(e.k, e.home)).map(e => Object.assign(e, { why: e.parts.length ? `named on ${e.parts.length === 1 ? e.parts[0].replace(/ \(.*\)/, '') : e.parts.length + ' parts and services here'}` : `on record for ${ab[1]}` })).sort((a, b) => b.v - a.v || b.reg - a.reg || (a.n < b.n ? -1 : 1));
  };

  // the graph: one organization, those tied to it, and the reason written on each line
  window.relPane = function (i, draft) {
    const at0 = draft ? 'd' + draft.w : i; if (ORG.at !== at0) { ORG.at = at0; ORG.why = null; }
    const o = REG.o[i], D = relOf(i, draft && draft.w), S = D.slice(0, 7), W = 740, H = 560, cx = 96, cy = H / 2 - 14, nx = 548, gap = 72, y0 = cy - (S.length - 1) * gap / 2;
    let g = '', n = '';
    S.forEach((e, k) => {
      const y = y0 + k * gap, x = REG.o[e.j], st = e.r.some(r => r.st), R = e.r.slice().sort((a, b) => b.s - a.s).slice(0, 2), rel = e.r.find(r => r.rel), t = rel ? rel.k + (e.r.length > 1 ? ' + ' + (e.r.length - 1) : '') : R.map(r => r.k).join(' + ') + (e.r.length > 2 ? ' + ' + (e.r.length - 2) : ''), wd = t.length * 5.9 + 20, mx = 356;
      g += `<path d="M${cx + 34} ${cy}H190V${y}H${mx - wd / 2}M${mx + wd / 2} ${y}H${nx - 18}" fill="none" stroke="${st ? '#051C2C' : '#47657A'}" stroke-width="${st ? 2.4 : 1.6}" ${st ? '' : 'stroke-dasharray="5 5"'}/>`;
      n += `<g data-org-why="${k}" style="cursor:pointer"><title>${esc(e.r.map(r => r.k + ': ' + r.why).join('\n'))}</title><rect x="${mx - wd / 2}" y="${y - 12}" width="${wd}" height="24" rx="12" fill="${ORG.why === k ? '#051C2C' : st ? '#F4F2ED' : '#fff'}" stroke="${st ? '#051C2C' : '#47657A'}"/><text x="${mx}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="600" fill="${ORG.why === k ? '#051C2C' : '#051C2C'}">${esc(t)}</text></g>`;
      const q = nm(x), cut = q.length > 21 ? q.lastIndexOf(' ', 21) : -1, two = cut > 0 ? [q.slice(0, cut), q.slice(cut + 1).length > 21 ? q.slice(cut + 1, cut + 21).trim() + '…' : q.slice(cut + 1)] : [q];
      n += `<g data-obj="${esc(x.id)}" style="cursor:pointer"><title>Open ${esc(x.n)}</title>${N(nx, y, { c: ['ca', 'al', 'us', 'of'].includes(x.k) ? x.k : 'un', i: x.t === 'company' ? 'company' : 'agency', s: 32, t: two, side: 'r', fs: 12 })}</g>`; });
    ORG.shown = S;
    const w = S[ORG.why], tx = w ? w.r.map(r => `<b>${esc(r.k)}</b> ${esc(r.why)} ${r.u ? `Public record, <a href="${esc(r.u)}" target="_blank" rel="noopener" style="color:#051C2C;font-weight:600">source ›</a>` : r.st ? 'The sources are on each record.' : 'No public source on file for this link.'}`).join('<br>') : '';
    const wk = draft ? [draft.w] : Object.keys(ix().work[i] || {}), b = bnFor(i, draft && draft.w), bt = b && issuesAll().find(z => z.id === b);
    return `<div class="ph"><span class="h">Related, and why</span><span style="font-size:12px;color:#3E4A52">${D.length} organization${D.length === 1 ? '' : 's'} · click a reason to read it</span>${draft ? '' : '<span class="pill" data-org-hop="0" style="cursor:pointer;color:#051C2C;font-weight:600">What matters</span>'}<span style="flex:1"></span>${draft ? '' : '<span class="pill" data-org-hop="1" style="cursor:pointer;color:#051C2C;font-weight:600">All links</span>'}</div>
      <svg width="${W}" height="${H - 40}" style="display:block">${g}${N(cx, cy, { c: draft ? 'un' : ['ca', 'al', 'us', 'of'].includes(o.k) ? o.k : 'un', i: draft || o.t === 'company' ? 'company' : 'agency', s: 52, halo: 1, t: (draft ? draft.n : nm(o)).match(/.{1,20}(\s|$)|.{1,20}/g).slice(0, 2).map(z => z.trim()), fs: 13, sub: draft ? 'not on the register' : '' })}${n}${S.length ? '' : `<text x="250" y="${cy}" font-size="13" fill="#3E4A52">No related organization on record yet.</text>`}<g transform="translate(16,${H - 56})" font-size="11.5" fill="#3E4A52"><line x2="28" stroke="#051C2C" stroke-width="2.4"/><text x="36" y="4">linked on record</text><line x1="190" x2="218" stroke="#47657A" stroke-width="1.6" stroke-dasharray="5 5"/><text x="226" y="4">same work, no deal on record</text></g></svg>
      <div data-keep style="padding:8px 16px;border-top:1px solid #ECE9E1;font-size:12.5px;line-height:1.45;color:#051C2C;min-height:52px"><span class="lab">Open it in</span> <span style="display:inline-flex;gap:8px;margin-left:8px">${draft ? '' : `<span class="btn" data-org-in="gal" data-org-i="${i}">Galaxy</span>`}${bt ? `<span class="btn" data-org-in="wt" data-org-i="${i}" data-org-w="${esc(draft ? draft.w : '')}">Watchtower: ${esc(bt.title)}</span>` : ''}${wk.includes(TRAIN) ? '<span class="btn" data-go="training">Training and simulation</span>' : ''}</span><div style="margin-top:8px;color:#3E4A52">${tx || 'Pick a reason on a line to read it here.'}</div></div>`;
  };
  // an organization that is not on the register: it says what it does, and sees where it would sit. Kept in this visit only
  window.draftView = function () {
    const d = ORG.draft || (ORG.draft = { n: 'Your organization', w: TRAIN }), b = issuesAll().find(z => z.id === bnFor(-1, d.w)), m = v => 'C$' + (v < 10 ? v.toFixed(1) : Math.round(v)) + 'M'; window.LIVE = 1;
    const h = `${topbar('Galaxy')}<div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:12px;padding:0 20px;border-bottom:1px solid #DAD5C8"><b class="h" style="font-size:17px">Where ${esc(d.n)} would sit</b></div>
    <div class="pane" style="left:0;top:110px;width:300px;bottom:26px;border-top:0;overflow:auto"><div class="ph"><span class="h">What it does</span></div><div data-keep style="padding:12px 14px;display:flex;flex-direction:column;gap:7px">${WORK.map(w => `<span class="pill" data-org-draft="${esc(w[0])}" style="cursor:pointer;justify-content:flex-start;${w[0] === d.w ? 'background:#F4F2ED;color:#051C2C;font-weight:600' : ''}">${esc(w[0])}</span>`).join('')}</div></div>
    <div class="pane vr" style="left:300px;top:110px;width:740px;bottom:26px;border-top:0;overflow:hidden">${relPane(-1, d)}</div>
    <div class="pane vr" style="left:1040px;top:110px;width:400px;bottom:26px;border-top:0"><div class="ph"><span class="h">Where it helps most</span></div>${b ? `<div style="padding:16px"><b class="h" style="font-size:19px">${esc(b.title)}</b><div style="font-size:13.5px;margin:8px 0 14px;color:#3E4A52"><b style="color:#051C2C">${m(b.annual)} a year</b> waits on this bottleneck, across ${b.cases.length} lines.</div>${b.cases.slice().sort((p, q) => q.annual - p.annual).slice(0, 5).map(c => `<div data-case="${esc(c.l.id)}" style="cursor:pointer;padding:7px 0;border-bottom:1px solid #F4F2ED;font-size:12.5px"><b style="font-weight:600">${esc(c.l.n.replace(/ \(.*\)/, ''))}</b><br><span style="color:#3E4A52">${c.call[0]} · ${m(c.annual)} a year</span></div>`).join('')}<span class="btn" data-org-in="wt" data-org-i="-1" data-org-w="${esc(d.w)}" style="display:flex;justify-content:center;margin-top:16px;padding:9px 0">See it on the Watchtower</span><div style="font-size:11.5px;color:#3E4A52;margin-top:10px">Kept in this visit only. Nothing is added to the register.</div></div>` : ''}</div>
    ${foot(12, 'Where an organization would sit', 'RFI 2.2(b) multi-tier mapping, Annex A Q3 confidence')}`; window.LIVE = 0; return h;
  };

  // loose spelling: spaces, case, accents and a slip or two do not matter
  const sq = s => String(s).normalize('NFD').replace(/[^a-z0-9]/gi, '').toLowerCase();
  const slip = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };
  const SQ = new WeakMap();
  window.orgHits = function (v, all) {
    const t = sq(v); if (t.length < 2) return []; const T = o => all ? o.t !== 'person' : o.t === 'company' || o.t === 'facility' || o.t === 'government body';
    // each name is squeezed once and kept; the slower spelling check runs only when nothing matches outright
    const K = REG.o.filter(o => o.n && T(o)).map(o => { let c = SQ.get(o); const k = nm(o) + '|' + o.n + '|' + (o.al || []).join('|'); if (!c || c.k !== k) SQ.set(o, c = { k, n: sq(nm(o)), f: sq(o.n), al: (o.al || []).map(sq) }); return [o, c]; });
    let R = K.map(([o, c]) => { const p = c.n.indexOf(t); return [c.al.includes(t) || c.n === t ? -1 : p === 0 ? 0 : c.al.some(a => a.startsWith(t)) ? .5 : p > 0 ? 1 + p / 100 : c.f.includes(t) || c.al.some(a => a.includes(t)) ? 2 : 99, o]; }).filter(x => x[0] < 99);
    if (!R.some(x => x[0] < 3) && t.length >= 5) R = R.concat(K.map(([o, c]) => { const d = Math.min(slip(t, c.n.slice(0, t.length)), slip(t, c.n)); return [d <= (t.length >= 8 ? 2 : 1) ? 3 + d : 99, o]; }).filter(x => x[0] < 99));
    return R.sort((a, b) => a[0] - b[0] || a[1].n.length - b[1].n.length).map(x => x[1]);
  };
  window.orgFind = function (v) {
    const q = v.trim(), hit = orgHits(q).slice(0, 5); if (sq(q).length < 2) return '';
    const open = (o, i) => { const b = bnFor(i); return `<span style="display:flex;flex-wrap:wrap;gap:6px;margin:5px 0 0 17px"><span class="pill" data-g-org="${esc(o.id)}" style="padding:3px 9px;font-size:11.5px;cursor:pointer;color:#051C2C;font-weight:600">Who it works with</span><span class="pill" data-org-in="gal" data-org-i="${i}" style="padding:3px 9px;font-size:11.5px;cursor:pointer">Galaxy</span>${b ? `<span class="pill" data-org-in="wt" data-org-i="${i}" style="padding:3px 9px;font-size:11.5px;cursor:pointer">Watchtower</span>` : ''}</span>`; };
    return hit.map((o, k) => { const i = REG.o.indexOf(o); return `<div data-keep style="padding:7px 0;border-bottom:1px solid #F4F2ED"><div data-g-org="${esc(o.id)}" style="cursor:pointer;display:flex;gap:8px;align-items:center"><span style="width:9px;height:9px;border-radius:50%;background:${C[o.k] || C.un};flex:none"></span><span style="flex:1;color:#051C2C;font-weight:${k ? 500 : 600}">${esc(o.n)}</span>${window.scoreChip ? scoreChip(o.id) : ''}<span style="color:#051C2C">›</span></div>${k < 2 ? open(o, i) : ''}</div>`; }).join('') + (hit.length && [nm(hit[0])].concat(hit[0].al || []).some(z => sq(z).startsWith(sq(q))) ? '' : `<div data-keep style="padding:8px 0"><div style="color:#051C2C;font-weight:600;margin-bottom:6px">${hit.length ? 'Not one of these?' : 'Not on the register yet.'} What does it do?</div><div style="display:flex;flex-wrap:wrap;gap:5px">${WORK.map(w => `<span class="pill" data-org-draft="${esc(w[0])}" data-org-n="${esc(q.slice(0, 40))}" style="padding:3px 9px;font-size:11.5px;cursor:pointer;white-space:normal">${esc(w[0])}</span>`).join('')}</div></div>`);
  };
  window.HOOKS = window.HOOKS || [];
  HOOKS.unshift((ev, q) => {
    let n;
    if ((n = q('[data-org-why]'))) { const k = +n.dataset.orgWhy; ORG.why = ORG.why === k ? null : k; render(); return true; }
    if ((n = q('[data-org-hop]'))) { ORG.hop = +n.dataset.orgHop; render(); return true; }
    if ((n = q('[data-org-draft]'))) { ORG.draft = { n: n.dataset.orgN || (ORG.draft && ORG.draft.n) || 'Your organization', w: n.dataset.orgDraft }; ORG.why = null; if (cur()[0] === 'fit') render(); else go('fit'); return true; }
    if ((n = q('[data-org-in]'))) { const i = +n.dataset.orgI, o = REG.o[i]; if (n.dataset.orgIn === 'gal') { OBJ.id = o.id; ORG.hop = 2; go('object'); } else { WTB.mode = 'lines'; WTB.sel = bnFor(i, n.dataset.orgW || null); const b = issuesAll().find(z => z.id === WTB.sel); go('watchtower'); setTimeout(() => toast((o ? nm(o) : ORG.draft ? ORG.draft.n : 'It') + ' sits under: ' + (b ? b.title : '') + '.'), 80); } return true; }
    if (q('[data-obj],[data-g-org],[data-o]')) { ORG.why = null; ORG.hop = 0; }
    return false;
  });
})();
