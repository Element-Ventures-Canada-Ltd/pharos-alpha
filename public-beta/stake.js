/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Stakeholder map: who decides, who buys, which programmes, which firms hold the awards. Public Beta 1.0
// Sources: the DND stakeholder list (public pages only, columns embedded below) joined to the registry REG.
// Contact details are not held here: no e-mail addresses, phone numbers or private contacts.
window.STK = { sel: 'p:0', grp: 'all' };
const STK_CSV_COLS = ['name_or_role', 'organisation', 'object_type', 'role_in_buy', 'influence', 'source_url', 'tier', 'as_at_date'];
const STK_CSV = [
  ["David McGuinty - Minister of National Defence","Department of National Defence","government_stakeholder","approver","High","https://www.canada.ca/en/defence-investment-agency/news/2026/10/government-of-canada-introduces-legislation-to-accelerate-defence-procurement-strengthen-canadian-industry-and-reinforce-canadian-sovereignty.html","P","2026-10-06"],
  ["Stephen Fuhr - Secretary of State (Defence Procurement)","Defence Investment Agency / PSPC","government_stakeholder","approver; influencer","High","https://www.canada.ca/en/defence-investment-agency/corporate/leadership.html","P","2026-07-17"],
  ["Doug Guzman - CEO Defence Investment Agency","Defence Investment Agency (SOA within PSPC)","government_stakeholder","contracting; gatekeeper","High","https://www.canada.ca/en/defence-investment-agency/corporate/about.html","P","2026-07-20"],
  ["Joel Lightbound - Minister responsible for PSPC","Public Services and Procurement Canada","government_stakeholder","contracting authority; Buy Canadian owner","High","https://www.canada.ca/en/public-services-procurement/news/2025/12/government-of-canada-implements-buy-canadian-policy-to-strengthen-canadas-economy-and-support-homegrown-industries.html","P","2025-12-16"],
  ["Christiane Fox - Deputy Minister of National Defence","Department of National Defence","government_stakeholder","approver","High","https://www.canada.ca/en/department-national-defence/maple-leaf/defence/2026/10/dm-cds-message-modernizing-defence-procurement.html","P","2026-10-06"],
  ["Gen Jennie Carignan - Chief of the Defence Staff","Canadian Armed Forces","government_stakeholder","approver (capability requirements)","High","https://www.canada.ca/en/department-national-defence/maple-leaf/defence/2026/10/dm-cds-message-modernizing-defence-procurement.html","P","2026-10-06"],
  ["BGen Christopher Horner - Commander 3 Canadian Space Division","Royal Canadian Air Force","government_stakeholder","sponsor; user","High","https://www.canada.ca/en/air-force/corporate/who-we-are/organizational-structure/3-canadian-space-division/commander-3-csd.html","P","2026-07-16"],
  ["Heather Sheehy - ADM(Materiel)","Department of National Defence","government_stakeholder","contracting; gatekeeper","High","https://www.canada.ca/en/department-national-defence/corporate/organizational-structure/assistant-deputy-minister-materiel/biography.html","P","2025-09-25"],
  ["Ross Ermel - ADM(Digital Services) and Defence Chief Digital Officer","Department of National Defence","government_stakeholder","gatekeeper (digital)","Med-High","https://www.canada.ca/en/department-national-defence/corporate/organizational-structure/digital-services-group-dsg/biography.html","P","2025-08-08"],
  ["ADM(Finance) and CFO (name not found)","Department of National Defence","government_stakeholder","gatekeeper","Med","https://www.canada.ca/en/department-national-defence/corporate/organizational-structure.html","P","2026-10-09"],
  ["Commander CANSOFCOM (name not checked)","Canadian Armed Forces","government_stakeholder","user (current Palantir customer)","Med","https://thedeepdive.ca/canada-spent-46-8-million-on-secret-palantir-contract-for-special-forces-records-show/","AS","2026-06-02"],
  ["Commander CJOC and Strategic Joint Staff (names not checked)","Canadian Armed Forces","government_stakeholder","user; influencer","Med","https://www.canada.ca/content/dam/dnd-mdn/documents/org-chart/orgchart2026-en.pdf","P","2026"],
  ["ADM(DRDC) and BOREALIS Joint Program Office","Department of National Defence","government_stakeholder","sponsor (innovation entry)","Med","https://www.canada.ca/en/department-national-defence/programs/borealis.html","P","2026-12-04"],
  ["Shared Services Canada","Shared Services Canada","government_stakeholder","contracting (supply arrangement owner)","Med","https://search.open.canada.ca/contracts/record/dnd-mdn%2CC-2026-2027-Q1-04464","P","2026"],
  ["Treasury Board Secretariat","Treasury Board Secretariat","government_stakeholder","oversight","Med","https://www.canada.ca/en/treasury-board-secretariat/services/policy-notice/2025-7.html","P","2025"],
  ["Procurement Ombud / Auditor General / NDDN committee","Parliament and agents of Parliament","government_stakeholder","oversight","Med","https://www.ourcommons.ca/documentviewer/en/45-1/NDDN/meeting-33/evidence","P","2025-2026"],
  ["Canadian Shield Institute (policy commentator)","Canadian Shield Institute","influencer","influencer (sovereignty)","Med","https://ua.news/en/dovkolo-svitu/dokumenti-pokazali-kontrakt-kanadi-z-palantir-na-sumu-do-63-mln-cbc","AS","2026-11-07"],
  ["Avi Lewis - NDP Leader","Parliament","influencer","influencer (critic)","Low-Med","https://theijf.org/article/lewis-palantir-secret-contract","AS","2026-06-05"],
  ["Anvil; Caseway","Canadian software firms","company","competitor or partner","Low-Med","https://thelogic.co/news/canada-homegrown-military-software/","AS","2026-07-20"],
  ["Palantir Technologies","Palantir","company","incumbent vendor (CANSOFCOM Gotham; DND data platform; RCAF SAR)","High","https://thedeepdive.ca/canada-spent-46-8-million-on-secret-palantir-contract-for-special-forces-records-show/","AS","2026-06-02"]
];
const STK_ORGS = {
  dnd: ['Department of National Defence', 'reg:sh-1'], caf: ['Canadian Armed Forces', 'reg:gov-caf'], csd: ['3 Canadian Space Division (RCAF)', 'reg:sh-2'],
  drdc: ['Defence Research and Development Canada (IDEaS)', 'reg:sh-3'], dia: ['Defence Investment Agency', 'e:0719'], pspc: ['Public Services and Procurement Canada', 'e:0754'],
  ssc: ['Shared Services Canada', null], tbs: ['Treasury Board Secretariat', null], csa: ['Canadian Space Agency', 'e:0746'], parl: ['Parliament and agents of Parliament', 'reg:sh-16']
};
const STK_GROUPS = [['all', 'Everyone on the map'], ['appr', 'Approvers'], ['cont', 'Contracting and gatekeepers'], ['user', 'Users and sponsors'], ['over', 'Oversight'], ['infl', 'Influencers'], ['comp', 'Companies'], ['reg', 'Also in the registry']];
const STK_WORDS = { approver: 'signs off or approves the buy', contracting: 'holds contracting authority', gatekeeper: 'controls access to the buyer', sponsor: 'sponsors the requirement', user: 'uses what is bought', oversight: 'reviews and audits the spend', influencer: 'shapes opinion and policy', influencer_: '', 'competitor or partner': 'competes for or partners on the same work', 'incumbent vendor': 'already supplies the buyer' };
const STK_INFL = { 'High': 'high', 'Med-High': 'medium to high', 'Med': 'medium', 'Low-Med': 'low to medium', 'Low': 'low' };
const STK_PROG_SRC = ['reg:prog-dessp', 'reg:prog-escp-p', 'reg:prog-launch-the-north', 'reg:prog-mercury-global', 'reg:prog-navwar', 'reg:prog-neossat', 'reg:prog-pmsc', 'reg:prog-polar-epsilon-2', 'reg:prog-rcm', 'reg:prog-rcm-replenishment', 'reg:prog-sapphire', 'reg:prog-sofs2', 'reg:prog-tns-geo', 'prog:b26-28b'];
const STK_ALIAS = { 'reg:prog-launch-the-north': 'prog:b26-25' };
let STK_M = null;

function stkNorm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
function stkOrgKey(s) {
  s = stkNorm(s);
  if (/defence investment agency/.test(s)) return 'dia';
  if (/public services and procurement|^pspc/.test(s)) return 'pspc';
  if (/shared services/.test(s)) return 'ssc';
  if (/treasury board/.test(s)) return 'tbs';
  if (/parliament/.test(s)) return 'parl';
  if (/canadian space agency/.test(s)) return 'csa';
  if (/3 canadian space division|royal canadian air force|^rcaf/.test(s)) return 'csd';
  if (/drdc|ideas/.test(s)) return 'drdc';
  if (/canadian armed forces|^caf$/.test(s)) return 'caf';
  if (/national defence|^dnd|department of national defence/.test(s)) return 'dnd';
  return null;
}
function stkMoney(v) { return v >= 1e9 ? 'C$' + (v / 1e9).toFixed(1) + 'B' : v >= 1e6 ? 'C$' + (v / 1e6).toFixed(v >= 1e8 ? 0 : 1) + 'M' : v >= 1e3 ? 'C$' + Math.round(v / 1e3) + 'K' : 'C$' + Math.round(v); }
function stkShort(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; }
function stkWrap(s, n, max) {
  const w = String(s).split(' '), out = []; let cur = '';
  w.forEach(x => { if ((cur + ' ' + x).trim().length <= n) cur = (cur + ' ' + x).trim(); else { if (cur) out.push(cur); cur = x; } });
  if (cur) out.push(cur);
  if (out.length > (max || 2)) { const k = out.slice(0, max || 2); k[k.length - 1] = stkShort(k[k.length - 1] + ' ' + out.slice(max || 2).join(' '), n); return k; }
  return out.map(x => stkShort(x, n));
}
function stkSafeUrl(u) { return /^https:\/\//.test(u || '') ? u : ''; }

function stkBuild() {
  if (STK_M) return STK_M;
  const o = REG.o, byId = {}, ix = {}; o.forEach((x, i) => { byId[x.id] = x; ix[x.id] = i; });
  // firms with DND awards, grouped by registry award group so one firm is one node
  const firms = {}, objFirm = {};
  o.forEach(x => {
    if (!(x.m && x.m.dnd_cad)) return;
    const g = x.m.dnd_group || x.n, f = firms[g] || (firms[g] = { key: 'f:' + g, n: g, ids: [], dnd: 0, dndN: 0, csa: 0, top: [], capped: false, prog: [], csv: null });
    f.ids.push(x.id); objFirm[x.id] = f; f.capped = f.capped || !!x.m.dnd_capped;
    if (x.m.dnd_cad > f.dnd) { f.dnd = x.m.dnd_cad; f.dndN = x.m.dnd_n; f.top = x.m.top || []; }
  });
  Object.values(firms).forEach(f => {
    const cands = f.ids.map(i => byId[i]), cur = cands.filter(c => !/^e:r-/.test(c.id)), pool = cur.length ? cur : cands;
    f.rep = pool.find(c => c.k !== 'un') || pool[0]; f.k = f.rep.k || 'un'; f.csa = f.top.filter(r => r[3] === 'Canadian Space Agency').reduce((a, r) => a + r[1], 0);
    f.repId = f.rep.id;
  });
  const firmList = Object.values(firms).filter(f => f.dnd > 0).sort((a, b) => b.dnd - a.dnd);
  // people: stakeholder list joined to the registry by name
  const regPeople = o.filter(x => x.t === 'person');
  const toks = s => stkNorm(s).replace(/\(.*?\)/g, ' ').replace(/[^a-z ]/g, ' ').split(/\s+/).filter(t => t.length > 1 && !/^(gen|bgen|lgen|dr|air|cdre|mr|mrs|ms)$/.test(t));
  const matchReg = nm => { const t = toks(nm); if (t.length < 2) return null; return regPeople.find(p => { const u = toks(p.n); return u.length >= 2 && u[u.length - 1] === t[t.length - 1] && u[0] === t[0]; }) || null; };
  const people = [], companies = [];
  STK_CSV.forEach((r, i) => {
    const [name, org, type, role, infl, url, tier, asat] = r;
    if (type === 'company') { companies.push({ i, name, org, role, infl, url, tier, asat }); return; }
    const di = name.indexOf(' - '); let title, who = '';
    if (di > 0) { who = name.slice(0, di); title = name.slice(di + 3); } else { title = name.replace(/\s*\((name[^)]*)\)/i, ''); const m = name.match(/\((name[^)]*)\)/i); who = m ? '' : ''; if (m) who = 'name not on record'; }
    const rp = di > 0 ? matchReg(who) : null, rl = stkNorm(role); let grp = 'other';
    if (type === 'influencer') grp = 'infl'; else if (/approver/.test(rl)) grp = 'appr'; else if (/contracting|gatekeeper/.test(rl)) grp = 'cont'; else if (/sponsor|user/.test(rl)) grp = 'user'; else if (/oversight/.test(rl)) grp = 'over';
    people.push({ id: 'p:' + i, kind: 'p', title, who, org: stkOrgKey(org) || (type === 'influencer' ? null : null), orgName: org, grp, role, infl, url, tier, asat, reg: rp ? rp.id : null, src: 'csv', ord: i });
  });
  const have = new Set(people.filter(p => p.reg).map(p => p.reg));
  regPeople.forEach((p, k) => {
    const ok = stkOrgKey(p.x && p.x.organisation); if (!ok || have.has(p.id)) return;
    people.push({ id: 'p:r' + k, kind: 'p', title: p.x.role_title, who: /^not verified/i.test(p.n) ? 'name not verified' : p.n, org: ok, orgName: p.x.organisation, grp: 'reg', role: '', infl: '', url: (p.s || [])[0] || '', tier: '', asat: p.a || '', reg: p.id, src: 'reg', ord: 1000 + k });
  });
  const ir = { 'High': 0, 'Med-High': 1, 'Med': 2, 'Low-Med': 3, 'Low': 4 }, gp = { appr: 0, cont: 1, user: 2, over: 3, infl: 4, other: 5, reg: 6 };
  people.sort((a, b) => (gp[a.grp] > 3 && gp[b.grp] <= 3 ? 1 : gp[b.grp] > 3 && gp[a.grp] <= 3 ? -1 : 0) || ((ir[a.infl] ?? 9) - (ir[b.infl] ?? 9)) || (gp[a.grp] - gp[b.grp]) || (a.ord - b.ord));
  // organisations and their award totals
  const orgs = {}; Object.keys(STK_ORGS).forEach(k => orgs[k] = { id: 'o:' + k, kind: 'o', key: k, n: STK_ORGS[k][0], reg: STK_ORGS[k][1] && byId[STK_ORGS[k][1]] ? STK_ORGS[k][1] : null, val: 0, ppl: [], prog: [], firms: [] });
  people.forEach(p => { if (p.org && orgs[p.org]) orgs[p.org].ppl.push(p); });
  firmList.forEach(f => { orgs.dnd.val += f.dnd; if (f.csa) orgs.csa.val += f.csa; });
  // programmes: buyer inferred from the page each record cites
  const progs = [];
  STK_PROG_SRC.forEach(id => {
    const x = byId[id]; if (!x) return; const src = (x.s || []).join(' '), d = x.d || '', buy = [];
    if (/defence-investment-agency/.test(src) || /Defence Investment Agency/.test(d)) buy.push('dia');
    if (/space-agency/.test(src) || /Canadian Space Agency/.test(d) || /\bCSA\b/.test(d)) buy.push('csa');
    if (/air-force/.test(src)) buy.push('csd');
    if (/dnd-mdn\/documents\/ideas|IDEaS/.test(src + d) || /Launch the North/.test(x.n)) buy.push('drdc');
    if (!buy.length) buy.push('dnd');
    progs.push({ id: 'g:' + id, kind: 'g', rid: id, n: x.n.replace(/^Expand Launch the North to sovereign, medium-lift launch$/, 'Expand Launch the North (sovereign medium lift)'), d, buy: [...new Set(buy)], firms: [], src: x.s || [] });
  });
  const strip = s => stkNorm(s).replace(/\b(inc|llc|ltd|corporation|limited)\b\.?/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const extraFirm = id => { // a firm named by a funding link but without a DND award
    const x = byId[id]; if (!x || x.t !== 'company') return null; if (objFirm[id]) return objFirm[id];
    const f = { key: 'f:' + id, n: x.n.replace(/\s*\/.*$/, ''), ids: [id], dnd: 0, dndN: 0, csa: 0, top: [], capped: false, prog: [], csv: null, rep: x, k: x.k || 'un', repId: id }; firms[f.key] = f; objFirm[id] = f; return f;
  };
  progs.forEach(p => {
    const add = (f, how, v) => { if (f && !p.firms.find(e => e.f === f)) { p.firms.push({ f, how, v: v || 0 }); f.prog.push(p); } };
    firmList.forEach(f => { const nm = strip(f.n); if (nm.length < 3) return; if (new RegExp('\\b' + nm.replace(/[.*+?^${}()|[\]\\]/g, '\\.') + '\\b', 'i').test(stkNorm(p.d))) { const m = p.d.match(/C\$([\d.,]+)\s*(million|billion)/); add(f, 'a contract named in the programme record', m ? parseFloat(m[1].replace(/,/g, '')) * (m[2] === 'billion' ? 1e9 : 1e6) : 0); } });
    const lk = STK_ALIAS[p.rid] || p.rid;
    REG.l.forEach(l => { if (l[2] === 'funds' && o[l[0]].id === lk && o[l[1]].t === 'company') add(extraFirm(o[l[1]].id), 'named as a funded innovator', 0); });
  });
  // companies on the stakeholder list: join to the registry and to the buyer that names them
  const csvFirms = [];
  companies.forEach(c => {
    c.name.split(';').map(s => s.trim()).filter(Boolean).forEach(nm => {
      const nn = stkNorm(nm), x = o.find(y => y.t === 'company' && stkNorm(y.n).startsWith(nn.split(' ')[0]) && nn.length > 3 && stkNorm(y.n).indexOf(nn.split(' ')[0]) === 0);
      let f = x && objFirm[x.id]; if (!f) { f = { key: 'f:csv' + c.i + nm, n: nm.replace(/ Technologies$/, ''), ids: x ? [x.id] : [], dnd: 0, dndN: 0, csa: 0, top: [], capped: false, prog: [], rep: x || null, k: x ? (x.k || 'un') : 'un', repId: x ? x.id : null }; firms[f.key] = f; }
      f.csv = c; if (x && x.n !== nm && !objFirm[x.id]) f.k = 'un'; csvFirms.push(f);
      people.forEach(p => { if (p.org && stkNorm(p.role).indexOf(nn.split(' ')[0]) >= 0) f.buyer = p.org; });
      if (!f.buyer && /cansofcom/i.test(c.role)) f.buyer = 'caf';
    });
  });
  // award edges: the buyer on each award row
  const edges = [];
  const ed = (a, b, o2) => edges.push(Object.assign({ a, b }, o2 || {}));
  people.forEach(p => { if (p.org) ed(p.id, orgs[p.org].id, { t: 'sits in' }); });
  progs.forEach(p => p.buy.forEach(b => { orgs[b].prog.push(p); ed(orgs[b].id, p.id, { t: 'buys or sponsors' }); }));
  progs.forEach(p => p.firms.forEach(e => ed(p.id, e.f.key, { t: e.how, v: e.v })));
  firmList.forEach(f => { ed(orgs.dnd.id, f.key, { v: f.dnd, t: 'DND awards on record' }); if (f.csa) ed(orgs.csa.id, f.key, { v: f.csa, t: 'Space Agency awards in the largest rows on record' }); });
  csvFirms.forEach(f => { if (f.buyer) ed(orgs[f.buyer].id, f.key, { t: 'named customer in the stakeholder list' }); });
  edges.forEach(e => { const a = byId[e.a], b = e.b; });
  const nodes = {}; people.forEach(p => nodes[p.id] = p); Object.values(orgs).forEach(g => nodes[g.id] = g); progs.forEach(g => nodes[g.id] = g);
  Object.values(firms).forEach(f => { f.id = f.key; f.kind = 'f'; nodes[f.id] = f; });
  edges.forEach(e => { if (nodes[e.a] && nodes[e.b]) { (nodes[e.a].out = nodes[e.a].out || []).push(e); (nodes[e.b].inn = nodes[e.b].inn || []).push(e); } });
  Object.values(orgs).forEach(g => { g.firms = firmList.filter(f => (g.key === 'dnd') || (g.key === 'csa' && f.csa)); });
  const total = firmList.reduce((a, f) => a + f.dnd, 0), cap = firmList.filter(f => f.capped).length;
  STK_M = { o, byId, people, orgs, progs, firms, firmList, csvFirms, nodes, edges, total, cap, regPeople };
  return STK_M;
}

function stkVisible() {
  const M = stkBuild(), g = STK.grp, vis = { p: [], o: [], g: [], f: [] };
  const cap = 10, ppl = M.people.filter(p => g === 'all' || p.grp === g);
  const orgSet = new Set(ppl.map(p => p.org).filter(Boolean));
  if (g === 'comp' || g === 'all') M.csvFirms.forEach(f => { if (f.buyer) orgSet.add(f.buyer); });
  if (g === 'all') Object.keys(M.orgs).forEach(k => orgSet.add(k));
  const orgs = Object.values(M.orgs).filter(x => orgSet.has(x.key)).sort((a, b) => (b.val - a.val) || (b.ppl.length - a.ppl.length));
  const progs = M.progs.filter(p => p.buy.some(b => orgSet.has(b))).sort((a, b) => (b.firms.length - a.firms.length) || a.n.localeCompare(b.n));
  const progShown = progs.slice(0, cap), progSet = new Set(progShown.map(p => p.id)), orgIds = new Set(orgs.map(x => x.id));
  const fset = new Map();
  progShown.forEach(p => p.firms.forEach(e => fset.set(e.f.key, e.f)));
  M.csvFirms.forEach(f => { if (g === 'all' || g === 'comp' || (f.buyer && orgSet.has(f.buyer))) fset.set(f.key, f); });
  if (orgSet.has('dnd') || orgSet.has('csa')) M.firmList.forEach(f => { if (!fset.has(f.key) && fset.size < 99) fset.set(f.key, f); });
  const fl = [...fset.values()], byVal = fl.filter(f => f.dnd).sort((a, b) => b.dnd - a.dnd), plk = fl.filter(f => f.prog.some(p => progSet.has(p.id))), cv = fl.filter(f => f.csv && !f.dnd);
  const chosen = []; const take = (arr, n) => { arr.forEach(f => { if (n > 0 && chosen.length < cap && !chosen.includes(f)) { chosen.push(f); n--; } }); };
  take(byVal, 6); take(plk, 3); take(cv, g === 'comp' ? 9 : 1); take(byVal, 9); take(plk, 9); take(cv, 9);
  const pick = chosen.sort((a, b) => (b.dnd - a.dnd) || a.n.localeCompare(b.n));
  const cut = (arr) => ({ list: arr.slice(0, cap), more: Math.max(0, arr.length - cap) });
  vis.p = cut(ppl); vis.o = cut(orgs); vis.g = { list: progShown, more: Math.max(0, progs.length - cap) }; vis.f = { list: pick, more: Math.max(0, fl.length - pick.length) };
  vis.orgIds = orgIds; return vis;
}

function stkPlain(role) {
  const parts = String(role || '').split(/;\s*/).map(s => s.trim()).filter(Boolean), out = [];
  parts.forEach(s => {
    const m = s.match(/^([a-z ]+?)(?:\s*\((.*)\))?$/i); if (!m) { out.push(s); return; }
    const key = m[1].trim().toLowerCase(); let w = STK_WORDS[key] || (key.indexOf('contracting authority') === 0 ? 'holds contracting authority' : key.indexOf('contracting') === 0 ? 'holds contracting authority' : key);
    if (m[2]) w += ' (' + m[2] + ')'; out.push(w);
  });
  return out.join('; ');
}

function stkLabel(nd) {
  let t, sub = '', o2 = {};
  if (nd.kind === 'p') { t = stkWrap(nd.title, 24, 2); sub = nd.who ? stkShort(nd.who, 28) : ''; o2 = { col: '#051C2C', i: 'person' }; }
  else if (nd.kind === 'o') { t = stkWrap(nd.n, 24, 2); sub = nd.val ? stkMoney(nd.val) + ' of awards' : ''; o2 = { col: '#051C2C', i: 'agency' }; }
  else if (nd.kind === 'g') { t = stkWrap(nd.n, 26, 2); sub = nd.firms.length ? nd.firms.length + ' firm' + (nd.firms.length > 1 ? 's' : '') + ' named' : 'no firm named on record'; o2 = { col: '#051C2C', i: 'mission' }; }
  else { t = stkWrap(nd.n, 24, 2); sub = nd.dnd ? stkMoney(nd.dnd) + ' from DND' : 'no DND award on record'; o2 = { c: nd.k, i: 'company' }; }
  return { t, sub, o2 };
}
function stkView() {
  const M = stkBuild(), V = stkVisible();
  if (!M.nodes[STK.sel]) STK.sel = (M.people[0] || {}).id;
  const allShown = [...V.p.list, ...V.o.list, ...V.g.list, ...V.f.list].map(n => n.id);
  if (!allShown.includes(STK.sel) && !STK.keep) STK.sel = (V.p.list[0] || V.o.list[0] || V.f.list[0] || {}).id || STK.sel;
  STK.keep = false;
  const sel = M.nodes[STK.sel];
  // the answer
  const top3 = M.firmList.slice(0, 3), share = top3.reduce((a, f) => a + f.dnd, 0) / M.total;
  const ca = M.firmList.filter(f => f.k === 'ca').reduce((a, f) => a + f.dnd, 0) / M.total;
  const ans = `Pharos holds ${Object.keys(M.orgs).length} buying organisations, ${M.progs.length} programmes and ${M.firmList.length} firms with DND awards, and the awards concentrate: ${top3.map(f => f.n).join(', ')} hold ${(share * 100).toFixed(0)}% of the ${stkMoney(M.total)} on record, while firms controlled in Canada hold ${(ca * 100).toFixed(0)}%.`;
  // geometry
  const X = [26, 238, 450, 662], W = 880, top = 58, H = 744, pitch = 64, rowH = 60;
  const cols = [['Who decides', V.p, 'person'], ['Buying organisations', V.o, 'agency'], ['Programmes', V.g, 'mission'], ['Firms holding the awards', V.f, 'company']];
  const pos = {};
  cols.forEach((c, ci) => { const n = c[1].list.length + (c[1].more ? 1 : 0), p = Math.min(pitch, (H - 10) / Math.max(1, n)), y0 = top + (H - p * n) / 2 + p / 2 - 6; c[1].list.forEach((nd, i) => pos[nd.id] = [X[ci] + 14, y0 + i * p, ci, p, X[ci] + 14 + 24 + 6.1 * Math.max(...stkLabel(nd).t.concat([stkLabel(nd).sub || '']).map(z => z.length))]); c[1].moreY = y0 + c[1].list.length * p; c[1].pitch = p; });
  const maxV = Math.max(1, ...M.edges.filter(e => e.v).map(e => e.v));
  const wOf = e => e.v ? 1.2 + 7 * Math.sqrt(e.v / maxV) : 1.3;
  let edgesSvg = '', hi = '', labs = '';
  const near = id => { const n = M.nodes[id]; return [...(n.out || []), ...(n.inn || [])]; };
  M.edges.forEach(e => {
    const a = pos[e.a], b = pos[e.b]; if (!a || !b) return; const act = e.a === sel.id || e.b === sel.id;
    const seg = L(Math.min(a[4], a[0] + 190), a[1], b[0] - 15, b[1], { col: act ? '#2251FF' : '#C9CFD6', w: act ? Math.max(1.8, wOf(e)) : wOf(e) * (e.v ? 0.9 : 1) });
    if (act) { hi += `<g>${seg}</g>`; if (e.v) labs += `<text x="${b[0] - 20}" y="${b[1] + 3}" text-anchor="end" font-size="10.5" font-weight="600" fill="#2251FF" paint-order="stroke" stroke="#fff" stroke-width="3.5">${stkMoney(e.v)}</text>`; } else edgesSvg += `<g opacity="${e.v ? 0.55 : 0.8}">${seg}</g>`;
  });
  // nodes
  let nodesSvg = '', heads = '';
  cols.forEach((c, ci) => {
    heads += `<text x="${X[ci] - 8}" y="30" class="l" font-size="10.5" fill="#4D4D4D" font-weight="600" letter-spacing=".08em">${c[0].toUpperCase()}</text>`;
    c[1].list.forEach(nd => {
      const [x, y, , p] = pos[nd.id], on = nd.id === sel.id, lb = stkLabel(nd), t = lb.t, sub = lb.sub, o2 = lb.o2;
      if (on) nodesSvg += `<rect x="${x - 17}" y="${y - p / 2 + 3}" width="${X[1] - X[0] - 8}" height="${p - 6}" rx="9" fill="#E8F1FD"/>`;
      nodesSvg += N(x, y, Object.assign({ s: 28, t, sub, side: 'r', fs: 11.5 }, o2));
      nodesSvg += `<rect data-stk="${esc(nd.id)}" x="${x - 17}" y="${y - p / 2 + 3}" width="${X[1] - X[0] - 8}" height="${p - 6}" rx="9" fill="transparent" style="cursor:pointer"><title>${esc(nd.title || nd.n)}</title></rect>`;
    });
    if (c[1].more) nodesSvg += `<text x="${X[ci] + 14 - 14}" y="${c[1].moreY + 4}" font-size="12" fill="#4D4D4D" font-style="italic">and ${c[1].more} more</text>`;
    if (!c[1].list.length) nodesSvg += `<text x="${X[ci] - 8}" y="${top + 60}" font-size="12" fill="#4D4D4D">None in this group on record.</text>`;
  });
  const svg = `<svg width="${W}" height="${H + top}" viewBox="0 0 ${W} ${H + top}" style="display:block">${heads}${edgesSvg}${hi}${nodesSvg}${labs}</svg>`;
  window.LIVE = 1;
  const pills = STK_GROUPS.map(g => { const n = g[0] === 'all' ? M.people.length + M.csvFirms.length : g[0] === 'comp' ? M.csvFirms.length : M.people.filter(p => p.grp === g[0]).length; return n || g[0] === 'all' ? `<div data-stkg="${g[0]}" style="cursor:pointer;display:flex;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:6px;margin-bottom:4px;border:1px solid ${STK.grp === g[0] ? '#2251FF' : '#D9D9D9'};background:${STK.grp === g[0] ? '#E8F1FD' : '#fff'};color:#051C2C;font-weight:${STK.grp === g[0] ? 600 : 500};font-size:12.5px"><span>${g[1]}</span><span style="color:#4D4D4D">${n}</span></div>` : ''; }).join('');
  const leg = [['ca', 'Canada'], ['al', 'Ally or middle power'], ['us', 'United States'], ['of', 'Other foreign'], ['un', 'Not on record']].map(l => `<div style="display:flex;align-items:center;gap:8px;margin-bottom:5px"><span style="width:14px;height:14px;border-radius:4px;flex:none;${l[0] === 'un' ? 'border:1.4px dashed #9A9A9A;' : 'background:' + C[l[0]] + ';'}"></span><span style="font-size:12px;color:#4D4D4D">${l[1]}</span></div>`).join('');
  const h = `${topbar('Home')}
  <div style="position:absolute;left:0;right:0;top:52px;height:56px;display:flex;align-items:center;padding:0 22px;border-bottom:1px solid #D9D9D9"><div style="font-family:Newsreader,serif;font-size:19px;line-height:1.25;color:#051C2C;max-width:1380px">${esc(ans)}</div></div>
  <div class="pane" style="left:0;top:108px;width:196px;bottom:26px;border-top:0;overflow:hidden"><div class="ph"><span class="h">Who</span></div><div style="padding:10px 12px">${pills}<div class="lab" style="margin:16px 0 8px">Firm colour, who controls it</div>${leg}<div style="font-size:11.5px;color:#4D4D4D;line-height:1.4;margin-top:12px">Groups come from the role each person plays in the buy, as the stakeholder list states it. Click any node to select it.</div></div></div>
  <div class="pane vr" style="left:196px;top:108px;width:890px;bottom:26px;border-top:0;overflow:hidden">${svg}</div>
  <div class="pane vr" style="left:1086px;top:108px;width:354px;bottom:26px;border-top:0;overflow:auto">${stkPanel(sel, M)}</div>
  ${foot(9, 'Stakeholder map', 'RFI 2.1(b) make sense, Annex A Q3 tier depth, who buys and who decides')}`;
  window.LIVE = 0; return h;
}

function stkPanel(s, M) {
  const kindWord = { p: 'Decision maker', o: 'Buying organisation', g: 'Programme', f: 'Firm' }[s.kind];
  const sec = (t, b) => `<div style="padding:10px 16px;border-bottom:1px solid #F0F0F0"><div class="lab" style="margin-bottom:5px">${t}</div>${b}</div>`;
  const link = (id, txt, sub) => `<div data-stk="${esc(id)}" style="cursor:pointer;padding:3px 0;line-height:1.3"><span style="color:#2251FF;font-weight:600">${esc(txt)}</span>${sub ? `<span style="color:#4D4D4D"> ${esc(sub)}</span>` : ''}</div>`;
  const src = u => { u = stkSafeUrl(u); return u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" style="color:#2251FF;word-break:break-all;font-size:12px">${esc(u.replace(/^https:\/\//, '').slice(0, 70))}${u.length > 78 ? '…' : ''}</a>` : '<span style="color:#4D4D4D">No public link on record.</span>'; };
  const regId = s.kind === 'p' ? s.reg : s.kind === 'o' ? s.reg : s.kind === 'g' ? s.rid : s.repId;
  const ro = regId && M.byId[regId] ? M.byId[regId] : null;
  const btn = ro ? `<div style="padding:12px 16px;position:sticky;bottom:0;background:#fff;border-top:1px solid #ECECEC"><button data-obj="${esc(ro.id)}" class="btn" style="cursor:pointer;background:#2251FF;color:#fff;border:0;border-radius:6px;padding:8px 14px;font:600 12.5px 'Schibsted Grotesk'">Open in Object 360</button></div>` : `<div style="padding:12px 16px;color:#4D4D4D;font-size:12px">No registry object for this one yet.</div>`;
  let head, body = '';
  const people = arr => arr.length ? arr.slice(0, 6).map(p => link(p.id, p.title, p.who ? '· ' + p.who : '')).join('') + (arr.length > 6 ? `<div style="color:#4D4D4D">and ${arr.length - 6} more</div>` : '') : '<span style="color:#4D4D4D">No one on record.</span>';
  if (s.kind === 'p') {
    const o = s.org ? M.orgs[s.org] : null;
    head = [s.title, s.who];
    const roleTxt = s.src === 'csv' ? stkPlain(s.role) : 'Named in the registry with this title; the stakeholder list holds no buying role for this seat.';
    body += sec('What it is', `${esc(s.title)}${s.who ? ', ' + esc(s.who) : ''}, at ${esc(s.orgName || 'an organisation on record')}.`);
    body += sec('Its role in the decision', `<div style="font-size:13.5px;color:#051C2C">${esc(roleTxt.charAt(0).toUpperCase() + roleTxt.slice(1))}.</div>${s.infl ? `<div style="color:#4D4D4D;margin-top:4px">Influence on the buy: ${STK_INFL[s.infl] || esc(s.infl)}.</div>` : ''}`);
    if (o) { const pr = o.prog; body += sec('Buying organisation, awards and programmes', `${link(o.id, o.n, o.val ? '· ' + stkMoney(o.val) + ' of awards on record' : '')}${pr.length ? pr.slice(0, 5).map(p => link(p.id, p.n, '')).join('') + (pr.length > 5 ? `<div style="color:#4D4D4D">and ${pr.length - 5} more</div>` : '') : '<span style="color:#4D4D4D">No programme linked on record.</span>'}`); }
    body += sec('People on record at this organisation', people(o ? o.ppl.filter(p => p.id !== s.id) : []));
    body += sec('As at', `<span class="mono" style="font-size:12px">${esc(s.asat || 'not stated')}</span>${s.tier ? ' · ' + (s.tier === 'P' ? 'public page' : 'press or analyst source') : ''}`);
    body += sec('Source', src(s.url));
  } else if (s.kind === 'o') {
    head = [s.n, ''];
    const d = s.reg && M.byId[s.reg] ? M.byId[s.reg].d : '';
    const roles = {}; s.ppl.forEach(p => String(p.role).split(/;\s*/).forEach(r => { r = r.replace(/\s*\(.*\)/, '').trim().toLowerCase(); if (r) roles[r] = (roles[r] || 0) + 1; }));
    body += sec('What it is', esc(d ? stkShort(d, 220) : 'A federal buying or oversight body named in the stakeholder list.'));
    body += sec('Its role in the decision', Object.keys(roles).length ? Object.entries(roles).map(r => `${esc(STK_WORDS[r[0]] || r[0])} (${r[1]} seat${r[1] > 1 ? 's' : ''})`).join('<br>') : '<span style="color:#4D4D4D">No seat with a stated buying role on record.</span>');
    const fl = s.key === 'dnd' ? M.firmList.slice(0, 5).map(f => [f, f.dnd]) : s.key === 'csa' ? M.firmList.filter(f => f.csa).sort((a, b) => b.csa - a.csa).slice(0, 5).map(f => [f, f.csa]) : [];
    if (fl.length) { const mx = fl[0][1]; body += sec('Awards on record (top firms)', fl.map(r => `<div data-stk="${esc(r[0].id)}" style="cursor:pointer;margin-bottom:6px"><div style="display:flex;justify-content:space-between"><span style="color:#2251FF;font-weight:600">${esc(r[0].n)}</span><span class="mono" style="font-size:12px">${stkMoney(r[1])}</span></div><div style="height:6px;background:#ECECEC;border-radius:3px;margin-top:2px"><div style="height:6px;border-radius:3px;width:${Math.max(2, r[1] / mx * 100).toFixed(1)}%;background:${C[r[0].k] || '#B3B3B3'}"></div></div></div>`).join('') + (s.key === 'csa' ? '<div style="font-size:11.5px;color:#4D4D4D">Only the largest rows on record are counted for the Space Agency.</div>' : '')); }
    else body += sec('Awards on record', '<span style="color:#4D4D4D">No award rows name this organisation as buyer.</span>');
    body += sec('Programmes linked', s.prog.length ? s.prog.slice(0, 6).map(p => link(p.id, p.n, '')).join('') + (s.prog.length > 6 ? `<div style="color:#4D4D4D">and ${s.prog.length - 6} more</div>` : '') : '<span style="color:#4D4D4D">None on record.</span>');
    body += sec('People on record', people(s.ppl));
    const u = (s.ppl[0] && s.ppl[0].url) || (s.reg && M.byId[s.reg] && (M.byId[s.reg].s || [])[0]) || '';
    body += sec('Source', src(u));
  } else if (s.kind === 'g') {
    head = [s.n, ''];
    body += sec('What it is', esc(stkShort(s.d, 300)));
    body += sec('Who buys or sponsors it', s.buy.map(b => link(M.orgs[b].id, M.orgs[b].n, '')).join('') + '<div style="font-size:11.5px;color:#4D4D4D;margin-top:3px">Read from the page the record cites.</div>');
    body += sec('Firms linked', s.firms.length ? s.firms.map(e => link(e.f.id, e.f.n, '· ' + e.how + (e.v ? ', ' + stkMoney(e.v) : '') + (e.f.dnd ? ', ' + stkMoney(e.f.dnd) + ' from DND in all' : ''))).join('') : '<span style="color:#4D4D4D">No firm is named for this programme in the record.</span>');
    body += sec('Source', (s.src.slice(0, 2).map(src)).join('<br>') || src(''));
  } else {
    head = [s.n, ''];
    const x = s.rep, kn = { ca: 'Canada', al: 'an ally or middle power', us: 'the United States', of: 'another foreign country', un: 'not on record' };
    body += sec('What it is', `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:12px;height:12px;border-radius:3px;display:inline-block;${s.k === 'un' ? 'border:1.4px dashed #9A9A9A' : 'background:' + C[s.k]}"></span>${s.csv && s.rep && !s.dnd && s.k === 'un' ? 'Parent control is not recorded; the registry holds only the entry ' + esc(s.rep.n) + '.' : 'Controlled in ' + kn[s.k] + '.'}</span><div style="margin-top:4px">${esc(x && x.d ? stkShort(x.d, 240) : 'Named in the stakeholder list; the registry holds no entry.')}</div>`);
    if (s.csv) body += sec('Its role in the decision', esc(stkPlain(s.csv.role).charAt(0).toUpperCase() + stkPlain(s.csv.role).slice(1)) + '.');
    body += sec('Awards on record', s.dnd ? `<b>${stkMoney(s.dnd)}</b> from DND across ${s.dndN} award${s.dndN > 1 ? 's' : ''}${s.csa ? `<br><b>${stkMoney(s.csa)}</b> from the Canadian Space Agency in the largest rows` : ''}${s.top.slice(0, 4).map(r => `<div style="margin-top:5px;font-size:12px"><span class="mono">${esc(r[0])}</span> · ${stkMoney(r[1])} · ${esc(stkShort(r[2], 46))} · ${esc(r[3])}</div>`).join('')}${s.capped ? '<div style="font-size:11.5px;color:#4D4D4D;margin-top:4px">The registry marks this list as capped, so the total may be low.</div>' : ''}` : '<span style="color:#4D4D4D">No DND award on record in the registry.</span>');
    body += sec('Programmes linked', s.prog.length ? s.prog.map(p => link(p.id, p.n, '')).join('') : '<span style="color:#4D4D4D">None named on record.</span>');
    const nm = stkNorm(s.n).replace(/\b(inc|llc|ltd|limited|corporation)\b/g, '').replace(/[^a-z0-9 ]/g, ' ').trim().split(' ')[0];
    const pp = nm.length >= 3 ? M.regPeople.filter(p => stkNorm((p.x || {}).organisation).indexOf(nm) === 0).slice(0, 5) : [];
    body += sec('People on record', pp.length ? pp.map(p => `<div style="padding:2px 0">${esc(p.n)} <span style="color:#4D4D4D">· ${esc(p.x.role_title)}</span></div>`).join('') : '<span style="color:#4D4D4D">No one on record.</span>');
    body += sec('Source', src((s.csv && s.csv.url) || (x && (x.s || [])[0]) || ''));
  }
  return `<div class="ph"><span class="h">${kindWord}</span></div><div style="padding:12px 16px;border-bottom:1px solid #F0F0F0"><div style="font-family:Newsreader,serif;font-size:20px;line-height:1.2;color:#051C2C">${esc(head[0])}</div>${head[1] ? `<div style="color:#4D4D4D;margin-top:2px">${esc(head[1])}</div>` : ''}</div>${body}${btn}`;
}

HOOKS.push((ev, q) => {
  const g = q('[data-stkg]'); if (g) { STK.grp = g.dataset.stkg; render(); return true; }
  const n = q('[data-stk]'); if (n) { STK.sel = n.dataset.stk; STK.keep = true; render(); return true; }
  return false;
});
if (typeof ROUTES !== 'undefined' && !ROUTES.find(r => r[0] === 'stake')) ROUTES.push(['stake', 'Stakeholder map', stakeView]);
function stakeView() { return stkView(); }
