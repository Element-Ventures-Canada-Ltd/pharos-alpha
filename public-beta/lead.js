/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// PHAROS Public Beta 1.0 lead times and need dates. A rule module (window.LEAD) and a view (lateView, route 'late').
// Every leaf bill line gets a lead time, a qualification allowance, a need date and an order-by date.
// Values on record come from registry parts that feed the line; every other value comes from a stated class rule.
(function () {
  if (!window.ENG || !window.PD || !window.REG) return;
  const R = window.REG, ix = {}; R.o.forEach((o, i) => ix[o.id] = i);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const tOf = s => { const d = new Date(s + 'T00:00:00Z'); return d.getUTCFullYear() * 12 + d.getUTCMonth() + (d.getUTCDate() - 1) / 30; };
  const fmtT = t => { const k = Math.floor(t + 1e-6); return MON[((k % 12) + 12) % 12] + ' ' + Math.floor(k / 12); };
  const r1 = x => Math.round(x * 10) / 10, med = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  const TODAY = tOf(R.as_of);
  const desc = id => { const o = R.o[ix[id]]; return o ? (o.n || '') + ' ' + (o.d || '') : ''; };

  // 1. Milestones, read from the data where the data has them; a stated planning assumption where it does not.
  const MS = {};
  (() => { // MLV: capital model names the first orbital attempt; the registry carries the modelled 2030 target
    const s = (window.CAP && CAP.object) || '', m = s.match(/Q([1-4]) (20\d\d)/);
    if (m) MS.mlv = { t: +m[2] * 12 + (+m[1] - 1) * 3, what: 'First orbital test flight', when: 'Q' + m[1] + ' ' + m[2], from: 'on file: the capital model stages (first orbital test flight Q' + m[1] + ' ' + m[2] + '), matching the modelled target of an orbital MLV by 2030 in the registry', modelled: false };
    else { const y = (desc('reg:fac-t30').match(/by (20\d\d)/) || [])[1] || '2030'; MS.mlv = { t: +y * 12, what: 'First orbital test flight', when: y, from: 'on file: the registry target of an orbital MLV by ' + y + ', taken at the start of the year', modelled: false }; }
  })();
  (() => { // ESCP-P: only the contract award is dated
    const m = desc('reg:escp-award').match(/(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (20\d\d)/);
    const t0 = m ? +m[3] * 12 + MON.indexOf(m[2]) : TODAY;
    MS.escpp = { t: t0 + 48, what: 'First launch of the added satellites', when: fmtT(t0 + 48), from: 'planning assumption: four years after the contract award on file (' + (m ? m[1] + ' ' + m[2] + ' ' + m[3] : 'date not on file') + '), a satellite build cycle; no in-service date is on file', modelled: true };
  })();
  (() => { // Tundra: no Tundra date on file; the light-vehicle first launch window is the nearest milestone on record
    const m = desc('reg:ms-llv').match(/H([12]) (20\d\d)/), t = m ? +m[2] * 12 + (m[1] === '2' ? 6 : 0) : TODAY + 42;
    MS.tundra = { t, what: 'First Tundra flight', when: fmtT(t), from: m ? 'planning assumption: no Tundra date is on file, so the light-vehicle first launch window on record (H' + m[1] + ' ' + m[2] + ') is used as a proxy' : 'planning assumption: 42 months from today; no date on file', modelled: true };
  })();
  (() => { // Wayfinder: cadence on file, start date not
    const t = Math.floor(TODAY) + 24;
    MS.wayfinder = { t, what: 'First Wayfinder satellite launch', when: fmtT(t), from: 'planning assumption: 24 months from today; the file states four satellites over three years but no start date', modelled: true };
  })();

  // 2. Where each line sits: the rule for when it must be on dock, relative to the milestone.
  const anc = l => { const a = []; let p = l.p; while (p && ENG.byId[p]) { a.push(ENG.byId[p]); p = ENG.byId[p].p; } return a; };
  function needRule(l) {
    const a = anc(l), branch = a.length >= 2 ? a[a.length - 2] : l, bn = branch.n, depth = a.length;
    if (/^Option periods/i.test(l.n)) return [60, 'option periods follow the five-year base term, so they are needed 60 months after the milestone'];
    if (/service operations|mission operations/i.test(l.n)) return [0, 'operations start at the milestone'];
    if (/^launch|launch vehicles|launch campaign|rideshare/i.test(l.n) && l.kind === 'service') return [0, 'the launch is the milestone itself; the lead time is the booking lead'];
    if (/^Launch operations/i.test(bn)) return [-1, 'launch operations are at the site one month before the milestone'];
    if (/programme|enterprise/i.test(bn) || (l === branch && /programme management/i.test(l.n))) return [-12, 'programme staff, licences and cover are in place twelve months before the milestone'];
    if (/ground/i.test(bn) && l.kind !== 'good') return [-6, 'ground works are ready six months before the milestone'];
    const feed = l.b && l.b.profile === 'feedstock', off = 3 * depth + (feed ? 3 : 0);
    return [-off, 'on dock ' + off + ' months before the milestone: 3 months per assembly level below the flight article (' + depth + ' level' + (depth === 1 ? '' : 's') + ')' + (feed ? ', plus 3 months because material feeds a part maker' : '')];
  }

  // 3. Lead-time classes. Order matters: the first test that matches wins.
  const nm = l => l.n.toLowerCase(), pf = l => (l.b && l.b.profile) || (l.kind === 'service' ? 'service' : 'good');
  const CL = [
    ['alloc', 'Cost allocations, no order placed', l => /cost recovery|facilities and tooling|^option periods/i.test(l.n), 0, 'nq'],
    ['ins', 'Insurance cover', l => pf(l) === 'insurance', 3, 'nq'],
    ['lic', 'Licences, permits and spectrum', l => /licen|permit|spectrum/i.test(l.n), 12, 'nq'],
    ['launch', 'Launch services', l => l.kind === 'service' && /^launch|launch vehicles|launch campaign|rideshare/i.test(l.n), 24, 'svc'],
    ['test', 'Test, inspection and qualification services', l => l.kind === 'service' && /test|inspect|qualif|acceptance|hot-fire|static fire|firing|proof|balancing|ct scan|certif|assurance/i.test(l.n), 9, 'svc'],
    ['lab', 'Labour, crews and programme staff', l => l.kind === 'service', 6, 'svc'],
    ['forge', 'Forgings, bar, plate and sheet stock', l => pf(l) === 'feedstock' && /bar|billet|forging|plate|sheet|steel/i.test(l.n), 18, 'mat'],
    ['powder', 'Powder, fibre and other feedstock', l => pf(l) === 'feedstock', 9, 'mat'],
    ['prop', 'Propellants and gases', l => pf(l) === 'propellant', 3, 'mat'],
    ['sw', 'Software', l => pf(l) === 'software', 9, 'mat'],
    ['gnd', 'Ground segment and user terminals', l => /gateway|terminal|ground station/i.test(l.n), 18, 'hw'],
    ['sat', 'Satellite buses, payloads and instruments', l => /\bbus|buses|payload|imager|reflector/i.test(l.n) && !/adapter/i.test(l.n), 24, 'hw'],
    ['am', 'Additive manufactured engine and hot-section parts', l => pf(l) === 'printed', 12, 'hw'],
    ['mach', 'Machined parts, bearings and seals', l => pf(l) === 'machined', 12, 'hw'],
    ['valve', 'Valves, actuators, igniters and pyrotechnics', l => pf(l) === 'valve', 12, 'hw'],
    ['elec', 'Electronics, avionics and motors', l => pf(l) === 'electronic' || /motor|inverter|instrumentation|controller/i.test(l.n), 12, 'hw'],
    ['comp', 'Composite structures', l => pf(l) === 'composite', 12, 'hw'],
    ['fab', 'Fabricated structures, tanks and lines', l => true, 12, 'hw']
  ];
  const classOf = l => CL.find(c => c[2](l));

  // 4. Registry lead times on record. A part feeds a line through a 'feeds' link; part codes in the line name are the fallback join.
  // The registry field is named lead_months, but its values read as weeks (a turbine blisk at 26 to 78 is 6 to 18 months, the industry range). Converted to months here.
  const WK = 12 / 52, leadOf = o => o && o.x && Array.isArray(o.x.lead_months) ? o.x.lead_months.map(v => Math.round(v * WK * 10) / 10) : null;
  const fed = {}; R.l.forEach(([a, b, t]) => { if (t !== 'feeds') return; const ob = R.o[b], oa = R.o[a]; if (ob && ob.id.startsWith('line:') && leadOf(oa)) (fed[ob.id.slice(5)] = fed[ob.id.slice(5)] || []).push(oa); });
  const partsFor = l => { const s = new Set(fed[l.id] || []); (l.n.match(/TP-\d{3}/g) || []).forEach(c => { const o = R.o[ix['part:' + c]]; if (leadOf(o)) s.add(o); }); return [...s]; };
  const mid = o => (leadOf(o)[0] + leadOf(o)[1]) / 2;
  // calibrate classes: each registry part with a lead time joins the class of the line it feeds, or a class from its own name
  const calib = {}, seen = new Set();
  ENG.lines.forEach(l => partsFor(l).forEach(o => { if (seen.has(o.id)) return; seen.add(o.id); const c = classOf(l)[0]; (calib[c] = calib[c] || []).push(o); }));
  R.o.forEach(o => { if (!leadOf(o) || seen.has(o.id)) return; seen.add(o.id); if (/assembly|test configuration/i.test(o.n)) return; // assemblies carry an integration lead, not a buy lead
    const fake = { n: o.n.replace(/ \(TP-\d+\)/, ''), kind: /service/i.test(o.n) ? 'service' : 'good', b: null }, c = classOf(fake)[0]; (calib[c] = calib[c] || []).push(o); });
  // the conventional-route comparator on record calibrates fabricated structures, which have no registry part
  const crc = desc('reg:wf-crc').match(/Canadian base (\d+) to (\d+) months/);
  const RULES = CL.map(c => { const ps = calib[c[0]] || []; let months = c[3], basis = 'planning rule', how = 'stated planning value: no part of this class carries a lead time on record';
    if (ps.length) { months = r1(med(ps.map(mid))); basis = 'calibrated rule'; how = 'median of the ' + ps.length + ' registry part' + (ps.length === 1 ? '' : 's') + ' of this class with a lead time on record (' + ps.slice(0, 4).map(o => o.n.replace(/ \(TP-\d+\)/, '')).join(', ') + (ps.length > 4 ? ' and ' + (ps.length - 4) + ' more' : '') + ')'; }
    else if (c[0] === 'fab' && crc) { months = r1((+crc[1] + +crc[2]) / 2); basis = 'calibrated rule'; how = 'midpoint of the conventional-route lead-time comparator on record (Canadian base ' + crc[1] + ' to ' + crc[2] + ' months)'; }
    else if (c[0] === 'alloc') how = 'a cost allocation, not an order, so no lead time applies';
    return { id: c[0], name: c[1], months, basis, how, parts: ps.length, lines: 0, onRecord: 0, q: c[4] }; });
  const ruleBy = {}; RULES.forEach(r => ruleBy[r.id] = r);
  const QUAL = { hw: [6, 12], mat: [3, 6], svc: [3, 6], nq: [0, 0] };
  const FOREIGN = 2, PERMIT = 4;

  const runOf = {}; ENG.runs.forEach(r => runOf[r.l.id] = r);
  const by = {};
  ENG.lines.forEach(l => {
    const b = PD.bills[l.bill], ms = MS[l.bill], c = classOf(l), rule = ruleBy[c[0]], run = runOf[l.id], ps = partsFor(l), terms = [];
    rule.lines++;
    let lead, basis, basisText;
    if (ps.length) { const top = ps.reduce((a, o) => mid(o) > mid(a) ? o : a); lead = mid(top); basis = 'on record'; rule.onRecord++;
      basisText = 'On record: ' + top.n.replace(/ \(TP-\d+\)/, '') + ' carries a lead time of ' + leadOf(top)[0] + ' to ' + leadOf(top)[1] + ' months in the registry; the midpoint is used' + (ps.length > 1 ? ', the longest of the ' + ps.length + ' parts that feed this line' : '') + '.';
      terms.push(['Lead time on record (weeks in the registry), ' + top.n.replace(/ \(TP-\d+\)/, '').slice(0, 30), lead]); }
    else { lead = rule.months; basis = rule.basis; basisText = (rule.basis === 'planning rule' ? 'Planning rule' : 'By rule') + ': ' + rule.name.toLowerCase() + ', ' + rule.months + ' months, the ' + rule.how + '.';
      terms.push([rule.name + ' (' + (rule.basis === 'planning rule' ? 'planning' : 'class rule') + ')', lead]); }
    const homeNamed = l.cd.some(x => ((x.loc || x[1]) === 'ca' || (x.loc || x[1]) === 'al') && x[2] === 'company');
    if (((l.loc || l.k) === 'us' || (l.loc || l.k) === 'of') && !homeNamed) terms.push(['Only named source outside Canada and its allies', FOREIGN]);
    if (run && run.rs.some(x => x.id === 'permit')) terms.push(['US export permit rule fired', PERMIT]);
    const leadTot = terms.reduce((s, t) => s + t[1], 0);
    let qual = 0, qualWhy = !run ? 'No new source to qualify: no rule fired, so no case is open on this line.' : run.cleared ? 'No new source to qualify: the agent cleared this case.' : 'No new source to qualify: the call is to buy from a source.';
    const verb = run && !run.cleared ? run.call[0] : null;
    if (verb === 'Build' || verb === 'Partner' || (l.loc || l.k) === 'un') { const build = verb === 'Build' || (!verb && (l.loc || l.k) === 'un'); qual = QUAL[rule.q][build ? 1 : 0];
      qualWhy = qual ? (build ? 'A new source is built and qualified (' + qual + ' months)' : 'A named partner is qualified (' + qual + ' months)') + (verb ? ', because the call is ' + verb : ', because no source is on record') + '.' : 'No qualification applies to this kind of line.'; }
    const nr = needRule(l), need = ms.t + nr[0], order_by = need - leadTot - qual, slack = r1(order_by - TODAY);
    const status = slack < 0 ? 'late' : slack <= 6 ? 'order now' : 'on time';
    by[l.id] = { id: l.id, lead: r1(leadTot), base: r1(lead), qual, need, order_by, slack, status, basis, basisText, terms, qualWhy, cls: rule.id, milestone: ms, needRule: nr[1], offset: nr[0], annual: l.m / b.top * PD.demand[l.bill], run };
  });

  const all = Object.values(by), cnt = f => all.filter(f).length;
  window.LEAD = { by, rules: RULES, milestones: MS, today: TODAY, fmtT, foreignMonths: FOREIGN, permitMonths: PERMIT, qual: QUAL,
    counts: { lines: all.length, onRecord: cnt(x => x.basis === 'on record'), calibrated: cnt(x => x.basis === 'calibrated rule'), planning: cnt(x => x.basis === 'planning rule'), late: cnt(x => x.status === 'late'), now: cnt(x => x.status === 'order now'), onTime: cnt(x => x.status === 'on time') } };
  window.leadChip = id => { const x = by[id]; if (!x) return ''; const m = Math.round(Math.abs(x.slack));
    const txt = x.status === 'late' ? 'late by ' + Math.max(1, m) + ' mo · order by ' + fmtT(x.order_by) : x.status === 'order now' ? 'order now · by ' + fmtT(x.order_by) : 'order by ' + fmtT(x.order_by) + ' · ' + m + ' mo slack';
    const st = x.status === 'late' ? 'background:#F5E6E6;color:#A61C28' : x.status === 'order now' ? 'background:#F3ECDD;color:#8A6420' : 'background:#E3EEE9;color:#1F7A5C';
    return `<span class="chip" title="${esc(x.basis + ': ' + x.lead + ' months lead' + (x.qual ? ' plus ' + x.qual + ' months qualification' : '') + '; needed ' + fmtT(x.need))}" style="${st}">${txt}</span>`; };
  window.leadSort = runs => runs.slice().sort((a, b) => { const A = by[(a.l || a).id], B = by[(b.l || b).id]; return ((A ? A.slack : 1e9) - (B ? B.slack : 1e9)) || ((b.annual || (B && B.annual) || 0) - (a.annual || (A && A.annual) || 0)); });
})();

// The view: route 'late'
window.LATE = window.LATE || { bill: null, id: null };
function lateView() {
  const X = window.LEAD, E = ENG, fm = X.fmtT, T = X.today;
  const short = (s, n) => s.length > n ? CUT(s, n) : s;
  const two = (s, n) => { if (s.length <= n) return [s]; const i = s.lastIndexOf(' ', n); return [s.slice(0, i > 0 ? i : n), short(s.slice(i > 0 ? i + 1 : n), n)]; };
  const shared = OWNW.shown(LATE.bill || 'mlv'), all = Object.values(X.by).filter(x => shared ? OWNW.shown(E.byId[x.id].bill) : E.byId[x.id].bill === LATE.bill), late = all.filter(x => x.status === 'late'), lateVal = late.reduce((s, x) => s + x.annual, 0);
  const kn = f => all.filter(f).length, kc = { lines: all.length, onRecord: kn(x => x.basis === 'on record'), calibrated: kn(x => x.basis === 'calibrated rule'), planning: kn(x => x.basis === 'planning rule'), now: kn(x => x.status === 'order now') };
  const bills = Object.values(PD.bills);
  if (!LATE.bill) { const tops = bills.filter(b => OWNW.shown(b.id)).map(b => [b.id, all.filter(x => E.byId[x.id].bill === b.id && x.status === 'late').length, all.filter(x => E.byId[x.id].bill === b.id && x.status === 'order now').length]); LATE.bill = tops.sort((a, b) => b[1] - a[1] || b[2] - a[2])[0][0]; }
  const B = PD.bills[LATE.bill], ms = X.milestones[B.id];
  const mine = all.filter(x => E.byId[x.id].bill === B.id).sort((a, b) => a.slack - b.slack || b.annual - a.annual);
  const urgent = mine.filter(x => x.status !== 'on time'), shownBase = urgent.length ? urgent : mine, shown = shownBase.slice(0, 14), more = shownBase.length - shown.length;
  if (!LATE.id || !X.by[LATE.id] || E.byId[LATE.id].bill !== B.id) LATE.id = shown[0].id;
  const S = X.by[LATE.id], l = E.byId[S.id], run = S.run;
  const nb = id => all.filter(x => E.byId[x.id].bill === id);
  const fmtM = v => 'C$' + (v >= 10 ? v.toFixed(1) : v.toFixed(2)) + 'M';

  // answer first
  const ans = !late.length ? `No order is late yet. ${kc.now} of ${kc.lines} bill lines must be ordered within six months.` : `${late.length} of ${kc.lines} bill lines are already late for their programme's milestone, worth ${fmtM(lateVal)} a year at the demand on file; ${kc.now} more must be ordered within six months.`;

  // left: schedule for the selected bill
  const W = 760, x0 = 262, x1 = W - 104;
  let tmin = Math.min(T, ...shown.map(x => x.order_by)) - 1, tmax = Math.max(ms.t, ...shown.map(x => x.need)) + 1;
  tmin = Math.floor(tmin / 6) * 6; tmax = Math.ceil(tmax / 6) * 6;
  const sx = t => x0 + (t - tmin) / (tmax - tmin) * (x1 - x0), rowH = 34, y0 = 64;
  let g = '';
  for (let t = Math.ceil(tmin / 12) * 12; t <= tmax; t += 12) g += `<line x1="${sx(t)}" y1="${y0 - 14}" x2="${sx(t)}" y2="${y0 + shown.length * rowH}" stroke="#F4F2ED"/><text x="${sx(t)}" y="${y0 - 20}" font-size="10.5" fill="#3E4A52" text-anchor="middle" class="m">${Math.floor(t / 12)}</text>`;
  shown.forEach((x, i) => { const L0 = E.byId[x.id], y = y0 + i * rowH, on = x.id === LATE.id, a = sx(x.order_by), b = sx(x.need), late = x.status === 'late';
    g += `<g data-late-line="${x.id}" style="cursor:pointer"><rect x="0" y="${y}" width="${W}" height="${rowH}" fill="${on ? '#F4F2ED' : 'transparent'}"/>
      <text x="16" y="${y + 15}" font-size="12" fill="#051C2C" font-weight="600">${esc(short(L0.n, 34))}</text><text x="16" y="${y + 28}" font-size="10.5" fill="#3E4A52">${esc(short(E.fmt(L0.m) + ' a set · ' + x.basis, 40))}</text>`;
    if (late) g += `<rect x="${a}" y="${y + 10}" width="${Math.max(2, sx(T) - a)}" height="14" rx="3" fill="#A61C28"/><rect x="${sx(T)}" y="${y + 10}" width="${Math.max(2, b - sx(T))}" height="14" rx="3" fill="#DAD5C8"/>`;
    else g += `<rect x="${a}" y="${y + 10}" width="${Math.max(2, b - a)}" height="14" rx="3" fill="${x.status === 'order now' ? '#B07F2C' : '#1F7A5C'}"/>`;
    g += `<circle cx="${b}" cy="${y + 17}" r="3.5" fill="#E2DED3"/><text x="${W - 14}" y="${y + 21}" text-anchor="end" font-size="11" fill="${late ? '#A61C28' : x.status === 'order now' ? '#8A6420' : '#1F7A5C'}" font-weight="600">${late ? 'late ' + Math.max(1, Math.round(-x.slack)) + ' mo' : x.status === 'order now' ? 'order in ' + Math.round(x.slack) + ' mo' : Math.round(x.slack) + ' mo slack'}</text></g>`; });
  const yEnd = y0 + shown.length * rowH;
  g += `<line x1="${sx(T)}" y1="${y0 - 12}" x2="${sx(T)}" y2="${yEnd + 4}" stroke="#051C2C" stroke-width="1.6"/><text x="${sx(T)}" y="${yEnd + 18}" font-size="11" fill="#051C2C" text-anchor="middle" font-weight="600">today ${fm(T)}</text>`;
  g += `<line x1="${sx(ms.t)}" y1="${y0 - 12}" x2="${sx(ms.t)}" y2="${yEnd + 4}" stroke="#051C2C" stroke-width="1.6" stroke-dasharray="5 4"/><text x="${sx(ms.t) + 4}" y="${yEnd + 32}" font-size="11" fill="#051C2C" text-anchor="end" font-weight="600">${esc(ms.what)}, ${ms.when}</text>`;
  const legend = `<g transform="translate(16,${yEnd + 52})"><rect width="22" height="10" rx="2" fill="#A61C28"/><text x="28" y="9" font-size="11" fill="#3E4A52">late: the order-by date has passed</text><rect x="228" width="22" height="10" rx="2" fill="#B07F2C"/><text x="256" y="9" font-size="11" fill="#3E4A52">order within six months</text><circle cx="430" cy="5" r="3.5" fill="#E2DED3"/><text x="440" y="9" font-size="11" fill="#3E4A52">need date; the bar starts at the order-by date</text></g>`;
  const svgH = yEnd + 70;
  const pills = bills.filter(b => OWNW.shown(b.id, B.id)).map(b => { const n = nb(b.id).filter(x => x.status === 'late').length; return `<span class="chip ${b.id === B.id ? 'c-per' : 'c-ok'}" data-late-bill="${b.id}" style="cursor:pointer">${esc(b.name.replace('NordSpace ', ''))} · ${n} late</span>`; }).join('');
  const cB = s => nb(B.id).filter(x => x.status === s).length;
  const leftNote = urgent.length ? `${cB('late')} late, ${cB('order now')} to order within six months, ${cB('on time')} on time of ${mine.length} lines.${more > 0 ? ' Showing the ' + shown.length + ' with least slack, and ' + more + ' more.' : ''}` : `No line on this bill is late or due within six months; the ${shown.length} with least slack are shown.`;

  // middle: build-up of the selected line
  const terms = S.terms.concat(S.qual ? [['Qualification of a new source', S.qual]] : []), tot = terms.reduce((s, t) => s + t[1], 0) || 1;
  const BW = 270, bx = 20; let acc = 0, bu = '';
  terms.forEach((t, i) => { const y = 16 + i * 46, a = bx + acc / tot * BW, w = Math.max(3, t[1] / tot * BW); acc += t[1];
    const col = i === 0 ? (S.basis === 'on record' ? '#051C2C' : '#051C2C') : /Qualification/.test(t[0]) ? '#47657A' : '#3E4A52';
    bu += `<text x="${bx}" y="${y + 11}" font-size="11.5" fill="#051C2C" font-weight="600">${esc(short(t[0], 54))}</text><rect x="${a}" y="${y + 18}" width="${w}" height="14" rx="3" fill="${col}"/>${i ? `<line x1="${a}" y1="${y - 4}" x2="${a}" y2="${y + 32}" stroke="#BDB8AB" stroke-dasharray="2 3"/>` : ''}<text x="${Math.min(a + w + 6, bx + BW + 4)}" y="${y + 29}" font-size="11.5" fill="#3E4A52" class="m">${t[1]} mo</text>`; });
  const yT = 16 + terms.length * 46;
  bu += `<line x1="${bx}" y1="${yT}" x2="${bx + BW}" y2="${yT}" stroke="#051C2C"/><text x="${bx}" y="${yT + 18}" font-size="12.5" fill="#051C2C" font-weight="700">${r1(tot)} months from order to on dock</text>`;
  const buH = yT + 30;
  // mini timeline for the line
  const mt0 = Math.min(S.order_by, T) - 2, mt1 = Math.max(S.milestone.t, S.need) + 2, mx = t => 24 + (t - mt0) / (mt1 - mt0) * 290;
  const ticks = [[S.order_by, 'order by', fm(S.order_by), S.status === 'late' ? '#051C2C' : '#051C2C', -1], [T, 'today', fm(T), '#3E4A52', 1], [S.need, 'need', fm(S.need), '#051C2C', -1], [S.milestone.t, 'milestone', fm(S.milestone.t), '#051C2C', 1]];
  // spread labels that collide
  const placed = []; ticks.forEach(k => { k.lx = mx(k[0]); }); const byRow = { '-1': [], '1': [] };
  ticks.forEach(k => { const r = byRow[k[4]]; r.forEach(p => { if (Math.abs(p.lx - k.lx) < 62) k.lx = p.lx + 62 * (k.lx >= p.lx ? 1 : -1); }); k.lx = Math.max(30, Math.min(318, k.lx)); r.push(k); });
  let tl = `<line x1="24" y1="44" x2="314" y2="44" stroke="#DAD5C8" stroke-width="2"/><rect x="${Math.min(mx(S.order_by), mx(S.need))}" y="40" width="${Math.abs(mx(S.need) - mx(S.order_by))}" height="8" rx="3" fill="${S.status === 'late' ? '#A61C28' : S.status === 'order now' ? '#C9A45C' : '#1F7A5C'}"/>`;
  ticks.forEach(k => { const up = k[4] < 0; tl += `<line x1="${mx(k[0])}" y1="36" x2="${mx(k[0])}" y2="52" stroke="${k[3]}" stroke-width="1.8"/><text x="${k.lx}" y="${up ? 14 : 70}" font-size="10" fill="#3E4A52" text-anchor="middle" class="l">${k[1]}</text><text x="${k.lx}" y="${up ? 28 : 84}" font-size="11.5" fill="${k[3]}" text-anchor="middle" font-weight="600">${k[2]}</text>`; });

  // right: facts, call, coverage
  const facts = [['Status', `${leadChip(S.id)}`], ['Need date', `${fm(S.need)} <span style="font-weight:500;color:#3E4A52">· ${esc(S.needRule)}</span>`], ['Milestone', `${esc(S.milestone.what)}, ${S.milestone.when} <span style="font-weight:500;color:#3E4A52">· ${esc(S.milestone.from)}</span>`],
    ['Owning lens and call', run && !run.cleared ? `${esc(run.seat)}<br><span style="color:#051C2C">${esc(run.call[0])}</span> <span style="font-weight:500">${esc(short(run.call[1], 60))}</span>` : run ? 'Cleared by the agent: ' + esc(run.why.toLowerCase()) : 'No case: no rule fired on this line']];
  const fh = facts.map(f => `<div style="padding:8px 16px;border-bottom:1px solid #F4F2ED;line-height:1.35"><span class="lab">${f[0]}</span><div style="font-size:12.5px;color:#051C2C;font-weight:600;margin-top:2px">${f[1]}</div></div>`).join('');
  const cov = [['On record in the registry', kc.onRecord, '#051C2C'], ['Calibrated from parts on record', kc.calibrated, '#051C2C'], ['Planning rule', kc.planning, '#47657A']];
  let cv = ''; let cx = 0; cov.forEach(c => { const w = c[1] / kc.lines * 288; cv += `<rect x="${cx}" y="0" width="${w}" height="14" fill="${c[2]}"/>`; cx += w; });
  const covList = cov.map(c => `<div style="display:flex;align-items:center;gap:8px;font-size:12px;color:#051C2C;padding:2px 0"><span style="width:11px;height:11px;border-radius:2px;background:${c[2]};flex:none"></span><span style="flex:1">${c[0]}</span><b class="mono" style="font-weight:500">${c[1]}</b></div>`).join('');
  const rule = X.rules.find(r => r.id === S.cls);

  window.LIVE = 1;
  const h = `${topbar('Cases')}
  <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:14px;padding:0 20px;border-bottom:1px solid #DAD5C8"><span data-go="cases" style="cursor:pointer;color:#051C2C;font-weight:600;font-size:12.5px;flex:none">Cases</span><span style="color:#9A9A9A">›</span><b class="h" style="font-size:16px;line-height:1.25;min-width:0">${ans}</b></div>
  <div class="pane" style="left:0;top:110px;width:${W}px;bottom:26px;border-top:0"><div class="ph"><span class="h">Schedule</span><span style="font-size:12px;color:#3E4A52;white-space:nowrap">${esc(B.name.replace('NordSpace ', ''))}</span><span style="flex:1"></span>${pills}</div>
   <div style="padding:8px 16px 0;font-size:12px;color:#3E4A52">${leftNote}</div>
   <svg width="${W}" height="${svgH}" style="display:block">${g}${legend}</svg>
   <div style="position:absolute;left:16px;right:16px;bottom:12px;font-size:11.5px;color:#3E4A52;line-height:1.4">Need dates work back from the milestone, ${esc(ms.what)}, ${ms.when}${ms.modelled ? ' (' + esc(ms.from.replace(/^planning assumption: /, '')) + ')' : ''}.</div></div>
  <div class="pane vr" style="left:${W}px;top:110px;width:360px;bottom:26px;border-top:0"><div class="ph"><span class="h">Lead time build-up</span></div>
   <div style="padding:12px 20px 0"><b style="font-size:14px;color:#051C2C;line-height:1.25;display:block">${esc(two(l.n, 40).join(' '))}</b><div style="font-size:12px;color:#3E4A52;margin-top:3px">${esc(B.name)} · ${E.fmt(l.m)} a set · ${fmtM(S.annual)} a year</div></div>
   <svg width="360" height="${buH}" style="display:block;margin-top:6px">${bu}</svg>
   <div style="padding:0 20px;font-size:12px;color:#051C2C;line-height:1.45"><span class="lab">Basis</span><div style="margin-top:2px">${esc(S.basisText)}</div><div style="margin-top:6px;color:#3E4A52">${esc(S.qualWhy)}${S.terms.length > 1 ? ' Added terms are planning values: ' + X.foreignMonths + ' months for an outside source, ' + X.permitMonths + ' for a US export permit.' : ''}</div></div>
   <div style="padding:12px 0 0"><div class="lab" style="padding:0 20px">On the calendar</div><svg width="360" height="92" style="display:block">${tl}</svg></div></div>
  <div class="pane vr" style="left:${W + 360}px;top:110px;width:${1440 - W - 360}px;bottom:26px;border-top:0"><div class="ph"><span class="h">Need date and owner</span></div>${fh}
   <div style="display:flex;gap:8px;padding:12px 16px"><span class="btn" data-late-open="${S.id}" style="flex:1;justify-content:center">Open the bill line</span>${run ? `<span class="btn gh" data-late-case="${S.id}" style="flex:1;justify-content:center">Open the case</span>` : ''}</div>
   <div style="position:absolute;left:0;right:0;bottom:0;border-top:1px solid #DAD5C8;padding:10px 16px 12px"><span class="lab">How the ${kc.lines} lead times were found</span><svg width="288" height="14" style="display:block;margin:8px 0 6px">${cv}</svg>${covList}<div style="font-size:11.5px;color:#3E4A52;margin-top:5px;line-height:1.35">This line's class: ${esc(rule.name.toLowerCase())}, ${rule.months} months, ${rule.basis}.</div></div></div>
  ${foot(9, 'Lead times and need dates', 'RFI 2.1(c) decide, Annex A Q13 mitigation advice')}`;
  window.LIVE = 0; return h;
  function r1(v) { return Math.round(v * 10) / 10; }
}
window.lateView = lateView;
window.HOOKS = window.HOOKS || [];
HOOKS.push((ev, q) => {
  let n;
  if ((n = q('[data-late-bill]'))) { LATE.bill = n.dataset.lateBill; LATE.id = null; render(); return true; }
  if ((n = q('[data-late-line]'))) { LATE.id = n.dataset.lateLine; render(); return true; }
  if ((n = q('[data-late-open]'))) { openLine(n.dataset.lateOpen); return true; }
  if ((n = q('[data-late-case]'))) { CASE.id = n.dataset.lateCase; go('run'); return true; }
  return false;
});
if (typeof ROUTES !== 'undefined' && !ROUTES.find(r => r[0] === 'late')) { ROUTES.push(['late', 'Lead times and need dates', lateView]); if (location.hash === '#late' && typeof render === 'function') render(); }
