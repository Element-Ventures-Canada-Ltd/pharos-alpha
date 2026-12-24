/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Stakeholder map: who decides, who buys, which programmes, which firms hold the awards. Public Beta 1.0
// Sources: the DND stakeholder list (public pages only, columns embedded below) joined to the registry REG.
// Contact details are not held here: no e-mail addresses, phone numbers or private contacts.
window.STK = { sel: null, grp: 'all', pg: 0 };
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
  ["Commander CANSOFCOM (name as published)","Canadian Armed Forces","government_stakeholder","user","Med","https://thedeepdive.ca/canada-spent-46-8-million-on-secret-palantir-contract-for-special-forces-records-show/","AS","2026-06-02"],
  ["Commander CJOC and Strategic Joint Staff (names as published)","Canadian Armed Forces","government_stakeholder","user; influencer","Med","https://www.canada.ca/content/dam/dnd-mdn/documents/org-chart/orgchart2026-en.pdf","P","2026"],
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
    people.push({ id: 'p:r' + k, kind: 'p', title: p.x.role_title, who: /^not verified/i.test(p.n) ? 'name as published' : p.n, org: ok, orgName: p.x.organisation, grp: 'reg', role: '', infl: '', url: (p.s || [])[0] || '', tier: '', asat: p.a || '', reg: p.id, src: 'reg', ord: 1000 + k });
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

function stkPlain(role) {
  const parts = String(role || '').split(/;\s*/).map(s => s.trim()).filter(Boolean), out = [];
  parts.forEach(s => {
    const m = s.match(/^([a-z ]+?)(?:\s*\((.*)\))?$/i); if (!m) { out.push(s); return; }
    const key = m[1].trim().toLowerCase(); let w = STK_WORDS[key] || (key.indexOf('contracting authority') === 0 ? 'holds contracting authority' : key.indexOf('contracting') === 0 ? 'holds contracting authority' : key);
    if (m[2]) w += ' (' + m[2] + ')'; out.push(w);
  });
  return out.join('; ');
}

// The map: who decides, who buys, the programmes, and the organizations on them. Money flows as bands from the buyer that signed the award.
// Lines are drawn only where a record states them; awards are not tied to a programme unless the programme's own record names the organization.
const STK_ROLE = [['appr', 'Approve'], ['cont', 'Hold the contracts'], ['user', 'Sponsor and use'], ['over', 'Oversee'], ['infl', 'Influence']];
function stkPath(id) { // everything one step up and all steps down from the chosen node
  const M = stkBuild(), on = new Set([id]), n = M.nodes[id], up = x => (M.nodes[x].inn || []).forEach(e => { if (!on.has(e.a)) { on.add(e.a); if (M.nodes[e.a].kind !== 'p') up(e.a); } }), dn = x => (M.nodes[x].out || []).forEach(e => { if (!on.has(e.b)) { on.add(e.b); dn(e.b); } });
  if (n) { up(id); dn(id); } return on;
}
function stkView() {
  const M = stkBuild(), W = 1040, H = (parseFloat(scr.style.height) || 900) - 136, NAVY = '#051C2C', BLUE = '#051C2C', SLATE = '#3E4A52', X = [30, 318, 540, 852];
  const sel = STK.sel && M.nodes[STK.sel] ? M.nodes[STK.sel] : null, path = sel ? stkPath(sel.id) : null, lit = id => !path || path.has(id), role = STK.grp === 'all' ? null : STK.grp;
  const T = 100, B = H - 66, pos = {}; let e = '', g = '';
  const two = (s, n) => stkWrap(s, n, 2), txt = (x, y, L, sub, on, o = {}) => L.map((t, i) => `<text x="${x}" y="${(y + (i - (L.length - 1) / 2) * 14 + (sub ? -3 : 4)).toFixed(1)}" font-size="13" font-weight="${on ? 700 : 600}" fill="${on ? BLUE : NAVY}" paint-order="stroke" stroke="#fff" stroke-width="4">${esc(t)}</text>`).join('') + (sub ? `<text x="${x}" y="${(y + (L.length - 1) * 7 + 12).toFixed(1)}" font-size="12" fill="${o.c || SLATE}" paint-order="stroke" stroke="#fff" stroke-width="4">${esc(sub)}</text>` : '');
  const node = (n, x, y, r, fill, icon, dash) => { const s = r / 12, ic = dash ? '#7A7A7A' : fill === '#fff' || fill === C.al ? NAVY : '#fff'; return `${bezel(x, y, r, fill, dash)}<g transform="translate(${(x - 10 * s * .82).toFixed(1)} ${(y - 10 * s * .82).toFixed(1)}) scale(${(s * .82).toFixed(2)})"><path d="${IC[icon]}" fill="none" stroke="${ic}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g></g>`; };
  const put = (n, x, y, r, fill, icon, L, sub, w, h, o = {}) => { pos[n.id] = [x, y, r]; const on = sel && sel.id === n.id; g += `<g data-stk="${esc(n.id)}" role="button" tabindex="0" style="cursor:pointer" opacity="${lit(n.id) ? 1 : .22}"><title>${esc(n.title || n.n)}</title><rect x="${x - r - 4}" y="${(y - h / 2).toFixed(1)}" width="${w}" height="${h.toFixed(1)}" rx="8" fill="${on ? '#F4F2ED' : '#fff'}" fill-opacity="${on ? 1 : .01}"/>${node(n, x, y, r, fill, icon, o.dash)}${txt(x + r + 8, y, L, sub, on, o)}</g>`; };
  // people, grouped by the part they play
  const ppl = STK_ROLE.filter(r => !role || r[0] === role).map(r => [r, M.people.filter(p => p.grp === r[0])]).filter(r => r[1].length), extra = sel && sel.kind === 'p' && !ppl.some(r => r[1].includes(sel)) ? sel : null; if (extra) ppl.push([['reg', 'Also on record'], [extra]]);
  const nP = ppl.reduce((a, r) => a + r[1].length, 0), stepP = Math.min(58, (B - T - ppl.length * 30) / Math.max(1, nP)); let y = T + Math.max(0, (B - T - stepP * nP - ppl.length * 30) / 2);
  ppl.forEach(r => { g += `<text x="${X[0] - 14}" y="${(y + 16).toFixed(1)}" font-size="12" font-weight="700" fill="${BLUE}">${r[0][1]}</text>`; y += 28; r[1].forEach(p => { const tight = stepP < 36, known = p.who && !/^name not/.test(p.who); if (tight) put(p, X[0], y + stepP / 2 - 4, Math.min(12, stepP / 2 - 1), NAVY, 'person', [stkShort(known ? p.who : p.title, 32)], '', 262, stepP - 2); else put(p, X[0], y + stepP / 2 - 4, 12, NAVY, 'person', [stkShort(p.title.replace('Defence Chief Digital Officer', 'digital chief').replace('Minister responsible for PSPC', 'Minister, public procurement').replace('Secretary of State (Defence Procurement)', 'Secretary of State, procurement'), 32)], p.who && !/^name not/.test(p.who) ? p.who : 'name not on record', 262, stepP - 2); y += stepP; }); y += 2; });
  // buyers, at the height of the people who sit in them
  const mean = o => { const q = o.ppl.map(p => pos[p.id]).filter(Boolean).map(p => p[1]); return q.length ? q.reduce((a, b) => a + b, 0) / q.length : 1e4; };
  const O = Object.values(M.orgs).filter(o => !role || o.ppl.some(p => p.grp === role) || (sel && lit(o.id))).sort((a, b) => mean(a) - mean(b)), stO = (B - T) / Math.max(1, O.length);
  const mV = Math.max(...O.map(o => o.val), 1);
  O.forEach((o, i) => put(o, X[1], T + stO * (i + .5), 14 + 12 * Math.sqrt(o.val / mV), o.val ? BLUE : NAVY, 'agency', two(o.n.replace(' (RCAF)', '').replace('Defence Research and Development Canada (IDEaS)', 'Defence Research and Development Canada'), 19), o.val ? stkMoney(o.val) + ' awarded' : '', 206, Math.min(stO - 4, 74)));
  // upper right: programmes and who is named on them. lower right: who holds the awards
  const half = T + (B - T) * .54, G = M.progs.slice().sort((a, b) => b.firms.length - a.firms.length || (b.firms[0] ? b.firms[0].v : 0) - (a.firms[0] ? a.firms[0].v : 0) || a.n.localeCompare(b.n)), stG = (half - T - 6) / G.length;
  const gn = s => stkShort(s.replace(/^.*\((DESSP|RCM|SofS 2|TNS-GEO|NAVWAR)\).*$/, (m, a) => ({ DESSP: 'Surveillance from space', RCM: 'Radarsat Constellation', 'SofS 2': 'Surveillance of Space 2', 'TNS-GEO': 'Narrowband satcom', NAVWAR: 'Navigation warfare' })[a]).replace(/^ESCP-P.*/, 'ESCP-P polar satcom').replace(/^Expand Launch the North.*/, 'Launch the North, medium lift').replace(/^RCM replenishment satellite$/, 'Radarsat replenishment').replace(/ challenge$/, ''), 30);
  G.forEach((p, i) => put(p, X[2], T + stG * (i + .5), 10, p.firms.length ? NAVY : '#fff', 'mission', [gn(p.n)], '', 224, stG - 1));
  const named = [...new Set(G.flatMap(p => p.firms.map(f => f.f)))], stN = (half - T - 90) / Math.max(1, named.length), nm = f => stkShort(f.n.replace(' Company Inc.', ' Company').replace(' (RDX)', ''), 22);
  named.forEach((f, i) => put(f, X[3], T + 8 + stN * (i + .5), 14, f.k === 'un' ? '#fff' : C[f.k], 'company', [nm(f)], f.dnd ? stkMoney(f.dnd) + ' from DND' : 'no DND award yet', 186, 48, { dash: f.k === 'un' }));
  const page = 8, all = M.firmList.filter(f => !named.includes(f)), from = Math.min(STK.pg || 0, Math.floor((all.length - 1) / page)) * page, F = all.slice(from, from + page), selF = sel && sel.kind === 'f' && !named.includes(sel) && !F.includes(sel) ? sel : null; if (selF) F[F.length - 1] = selF;
  const y2 = half + 42, stF = (B - y2 - 26) / page, mF = Math.max(...all.map(f => f.dnd));
  F.forEach((f, i) => put(f, X[3], y2 + stF * (i + .5), Math.min(14, stF / 2 - 1), f.k === 'un' ? '#fff' : C[f.k], 'company', [stF < 34 ? stkShort(f.n.replace(' (RDX)', ''), 15) + (f.dnd ? ', ' + stkMoney(f.dnd) : '') : nm(f)], stF < 34 ? '' : f.dnd ? stkMoney(f.dnd) : 'no award on record', 186, stF - 3, { dash: f.k === 'un' }));
  // lines: thin where a record states a role, wide where money is on record
  M.edges.forEach(q => { const a = pos[q.a], b = pos[q.b]; if (!a || !b) return; const from = M.nodes[q.a], to = M.nodes[q.b], act = path && path.has(q.a) && path.has(q.b), op = path ? (act ? 1 : .12) : .7;
    if (from.kind === 'o' && to.kind === 'f') { if (named.includes(to) && !act) return; if (!q.v) return; const w = 3 + 40 * Math.sqrt(q.v / mF); e += `<g opacity="${op}">${band(a[0] + a[2], a[1], b[0] - 16, b[1], Math.min(w, a[2] * 1.4), Math.min(w, stF - 6), '#47657A', act ? .34 : .13)}</g>`; if (act || q.v > mF * .2) e += pulse(curve(a[0] + a[2], a[1], b[0] - 16, b[1]), BLUE, 4, (b[1] % 5) * .5, 2.6); return; }
    const x1 = a[0] + (from.kind === 'p' ? 226 : from.kind === 'g' ? 206 : a[2]), v = act ? 2.2 : 1.3;
    e += `<path d="${curve(x1, a[1], b[0] - b[2] - 3, b[1])}" fill="none" stroke="${act ? BLUE : '#B9C3CF'}" stroke-opacity="${path && !act ? .25 : 1}" stroke-width="${v.toFixed(1)}"/>`; });
  const hd = (x, t, s) => `<text x="${x}" y="68" font-size="14.5" font-weight="700" fill="${NAVY}">${t}</text><text x="${x}" y="85" font-size="12" fill="${SLATE}">${s}</text>`;
  const pg = Math.ceil(all.length / page), more = pg > 1 ? `<g data-stk-pg="${(from / page + 1) % pg}" role="button" style="cursor:pointer"><rect x="${X[3] - 18}" y="${B - 22}" width="180" height="26" fill="#fff" fill-opacity=".01"/><text x="${X[3] - 14}" y="${B - 4}" font-size="13" font-weight="600" fill="${BLUE}">${from + page >= all.length ? 'Back to the largest' : `Next ${Math.min(page, all.length - from - page)} of ${all.length}`} ›</text></g>` : '';
  const heads = hd(X[0] - 14, 'Who decides', 'by the part they play') + hd(X[1] - 16, 'Who buys', 'sized by awards on record') + hd(X[2] - 14, 'Programmes', 'filled: an organization is named') + hd(X[3] - 16, 'Who is on them', 'named in the record') + `<path d="M${X[2] - 14} ${half + 4}H${W - 20}" stroke="#E2DED3"/><text x="${X[3] - 16}" y="${half + 26}" font-size="14.5" font-weight="700" fill="${NAVY}">Who holds defence awards</text>`;
  const leg = [['ca', 'Canada'], ['al', 'ally'], ['us', 'United States']].map((l, i) => `<circle cx="${26 + [0, 80, 136][i]}" cy="${H - 22}" r="6" fill="${C[l[0]]}"/><text x="${37 + [0, 80, 136][i]}" y="${H - 18}" font-size="12" fill="${SLATE}">${l[1]}</text>`).join('') + `<circle cx="272" cy="${H - 22}" r="5.5" fill="#fff" stroke="#7A7A7A" stroke-dasharray="2 2"/><text x="283" y="${H - 18}" font-size="12" fill="${SLATE}">owner not on record. Amounts are at each name.</text>`;
  const pill = (k, t) => `<span data-stkg="${k}" role="button" class="pill" style="cursor:pointer;padding:7px 12px;border-radius:18px;font-size:13px;font-weight:600;border:1px solid ${STK.grp === k ? BLUE : '#CFCABD'};background:${STK.grp === k ? '#E2DED3' : '#fff'};color:${STK.grp === k ? '#051C2C' : NAVY}">${t}</span>`;
  // before anything is chosen: the reading of the map, and the governance work that hangs off it
  const ca = M.firmList.filter(f => f.k === 'ca').reduce((a, f) => a + f.dnd, 0) / M.total, top3 = M.firmList.slice(0, 3).reduce((a, f) => a + f.dnd, 0) / M.total, bare = M.progs.filter(p => !p.firms.length).length;
  const row = (a, b) => `<div style="padding:12px 18px;border-top:1px solid #ECE9E1"><div style="font-size:12px;font-weight:600;color:${SLATE};margin-bottom:3px">${a}</div><div style="font-size:14px;line-height:1.42;color:${NAVY}">${b}</div></div>`, lk = (at, t, s) => `<div ${at} role="button" style="cursor:pointer;padding:12px 18px;border-top:1px solid #ECE9E1"><b style="color:${BLUE};font-size:14px">${t} ›</b><div style="font-size:12.5px;color:${SLATE};margin-top:2px">${s}</div></div>`;
  const gates = window.CAP ? CAP.fid.length : 0, calls = window.FCD ? FCD.calls.length : 0;
  const start = `<div style="padding:16px 18px 14px"><div class="h" style="font-size:19px;line-height:1.25">Click anyone to light up their path</div></div>` + row('Where the money sits', `Three organizations hold ${(top3 * 100).toFixed(0)}% of the ${stkMoney(M.total)} in defence awards on record. Canadian-controlled ones hold ${(ca * 100).toFixed(0)}%.`) + row('What is missing', `${bare} of ${M.progs.length} programmes name no organization in the public record.`) + `<div style="padding:14px 18px 8px;border-top:1px solid #ECE9E1;font-size:12px;font-weight:600;color:${SLATE}">Governance work from here</div>` + lk('data-tl-open="1"', 'Milestones', 'The timeline to 2030 and 2035, with money and risk') + lk('data-go="forecast"', 'Funding', `${calls} named calls and the chance of each`) + (gates ? lk('data-go="capital"', 'Gates', `${gates} conditions before the investment decision`) : '') + lk('data-go="issues"', 'Open issues', 'Who holds each one up');
  window.LIVE = 1;
  const h = `${topbar('Stakeholders')}
  <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:16px;padding:0 20px;border-bottom:1px solid #DAD5C8"><div style="flex:1;min-width:0"><b class="h" style="font-size:18px;display:block;line-height:1.2">Who decides, who buys, and who holds the work.</b><span style="font-size:12px;color:${SLATE}">${Object.keys(M.orgs).length} buyers, ${M.progs.length} programmes, ${M.firmList.length} organizations with defence awards</span></div><div style="display:flex;gap:6px;flex:none">${pill('all', 'Everyone')}${STK_ROLE.map(r => pill(r[0], r[1])).join('')}</div></div>
  <div class="pane" data-named style="left:0;top:110px;width:${W}px;bottom:26px;overflow:hidden"><svg data-stk-map width="${W}" height="${H}" style="display:block" role="img" aria-label="Stakeholder map: decision makers, buyers, programmes and organizations, joined where a record states the link"><text x="${W / 2}" y="32" text-anchor="middle" font-size="16" font-weight="600" fill="#051C2C">${sel ? 'The path through ' + esc(stkShort(sel.title || sel.n, 52)) : 'How a defence space decision reaches an organization'}</text>${heads}${e}${g}${more}${leg}${credit(W - 16, H - 18)}</svg></div>
  <div class="pane vr" data-keep data-named style="left:${W}px;top:110px;width:400px;bottom:26px;overflow:auto">${sel ? `<div data-stk-all role="button" style="cursor:pointer;padding:12px 18px;color:${BLUE};font-weight:600;font-size:13px;border-bottom:1px solid #ECE9E1">‹ Show everyone</div>` + stkPanel(sel, M) : start}</div>
  ${foot(9, 'Stakeholder map', 'RFI 2.1(b) make sense, Annex A Q3 tier depth, who buys and who decides')}`;
  window.LIVE = 0; return h;
}

function stkPanel(s, M) {
  const kindWord = { p: 'Decision maker', o: 'Buying organisation', g: 'Programme', f: 'Firm' }[s.kind];
  const sec = (t, b) => `<div style="padding:10px 16px;border-bottom:1px solid #F4F2ED"><div class="lab" style="margin-bottom:5px">${t}</div>${b}</div>`;
  const link = (id, txt, sub) => `<div data-stk="${esc(id)}" style="cursor:pointer;padding:3px 0;line-height:1.3"><span style="color:#051C2C;font-weight:600">${esc(txt)}</span>${sub ? `<span style="color:#3E4A52"> ${esc(sub)}</span>` : ''}</div>`;
  const src = u => { u = stkSafeUrl(u); return u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" style="color:#051C2C;word-break:break-all;font-size:12px">${esc(u.replace(/^https:\/\//, '').slice(0, 70))}${u.length > 78 ? '…' : ''}</a>` : '<span style="color:#3E4A52">No public source on file.</span>'; };
  const regId = s.kind === 'p' ? s.reg : s.kind === 'o' ? s.reg : s.kind === 'g' ? s.rid : s.repId;
  const ro = regId && M.byId[regId] ? M.byId[regId] : null;
  const btn = ro ? `<div style="padding:12px 16px;position:sticky;bottom:0;background:#fff;border-top:1px solid #ECE9E1"><button data-obj="${esc(ro.id)}" class="btn" style="cursor:pointer;background:#E2DED3;color:#051C2C;border:0;border-radius:6px;padding:8px 14px;font:600 12.5px 'Schibsted Grotesk'">Open in Entity view</button></div>` : `<div style="padding:12px 16px;color:#3E4A52;font-size:12px">No registry object for this one yet.</div>`;
  let head, body = '';
  const people = arr => arr.length ? arr.slice(0, 6).map(p => link(p.id, p.title, p.who ? '· ' + p.who : '')).join('') + (arr.length > 6 ? `<div style="color:#3E4A52">and ${arr.length - 6} more</div>` : '') : '<span style="color:#3E4A52">No one on record.</span>';
  if (s.kind === 'p') {
    const o = s.org ? M.orgs[s.org] : null;
    head = [s.title, s.who];
    const roleTxt = s.src === 'csv' ? stkPlain(s.role) : 'Named in the registry with this title; the stakeholder list holds no buying role for this seat.';
    body += sec('What it is', `${esc(s.title)}${s.who ? ', ' + esc(s.who) : ''}, at ${esc(s.orgName || 'an organisation on record')}.`);
    body += sec('Its role in the decision', `<div style="font-size:13.5px;color:#051C2C">${esc(roleTxt.charAt(0).toUpperCase() + roleTxt.slice(1))}.</div>${s.infl ? `<div style="color:#3E4A52;margin-top:4px">Influence on the buy: ${STK_INFL[s.infl] || esc(s.infl)}.</div>` : ''}`);
    if (o) { const pr = o.prog; body += sec('Buying organisation, awards and programmes', `${link(o.id, o.n, o.val ? '· ' + stkMoney(o.val) + ' of awards on record' : '')}${pr.length ? pr.slice(0, 5).map(p => link(p.id, p.n, '')).join('') + (pr.length > 5 ? `<div style="color:#3E4A52">and ${pr.length - 5} more</div>` : '') : '<span style="color:#3E4A52">No programme linked on record.</span>'}`); }
    body += sec('People on record at this organisation', people(o ? o.ppl.filter(p => p.id !== s.id) : []));
    body += sec('As at', `<span class="mono" style="font-size:12px">${esc(s.asat || 'not stated')}</span>${s.tier ? ' · ' + (s.tier === 'P' ? 'public page' : 'press or analyst source') : ''}`);
    body += sec('Source', src(s.url));
  } else if (s.kind === 'o') {
    head = [s.n, ''];
    const d = s.reg && M.byId[s.reg] ? M.byId[s.reg].d : '';
    const roles = {}; s.ppl.forEach(p => String(p.role).split(/;\s*/).forEach(r => { r = r.replace(/\s*\(.*\)/, '').trim().toLowerCase(); if (r) roles[r] = (roles[r] || 0) + 1; }));
    body += sec('What it is', esc(d ? stkShort(d, 220) : 'A federal buying or oversight body named in the stakeholder list.'));
    body += sec('Its role in the decision', Object.keys(roles).length ? Object.entries(roles).map(r => `${esc(STK_WORDS[r[0]] || r[0])} (${r[1]} seat${r[1] > 1 ? 's' : ''})`).join('<br>') : '<span style="color:#3E4A52">No seat with a stated buying role on record.</span>');
    const fl = s.key === 'dnd' ? M.firmList.slice(0, 5).map(f => [f, f.dnd]) : s.key === 'csa' ? M.firmList.filter(f => f.csa).sort((a, b) => b.csa - a.csa).slice(0, 5).map(f => [f, f.csa]) : [];
    if (fl.length) { const mx = fl[0][1]; body += sec('Awards on record (top firms)', fl.map(r => `<div data-stk="${esc(r[0].id)}" style="cursor:pointer;margin-bottom:6px"><div style="display:flex;justify-content:space-between"><span style="color:#051C2C;font-weight:600">${esc(r[0].n)}</span><span class="mono" style="font-size:12px">${stkMoney(r[1])}</span></div><div style="height:6px;background:#ECE9E1;border-radius:3px;margin-top:2px"><div style="height:6px;border-radius:3px;width:${Math.max(2, r[1] / mx * 100).toFixed(1)}%;background:${C[r[0].k] || '#B3B3B3'}"></div></div></div>`).join('') + (s.key === 'csa' ? '<div style="font-size:11.5px;color:#3E4A52">Only the largest rows on record are counted for the Space Agency.</div>' : '')); }
    else body += sec('Awards on record', '<span style="color:#3E4A52">No award rows name this organisation as buyer.</span>');
    body += sec('Programmes linked', s.prog.length ? s.prog.slice(0, 6).map(p => link(p.id, p.n, '')).join('') + (s.prog.length > 6 ? `<div style="color:#3E4A52">and ${s.prog.length - 6} more</div>` : '') : '<span style="color:#3E4A52">None on record.</span>');
    body += sec('People on record', people(s.ppl));
    const u = (s.ppl[0] && s.ppl[0].url) || (s.reg && M.byId[s.reg] && (M.byId[s.reg].s || [])[0]) || '';
    body += sec('Source', src(u));
  } else if (s.kind === 'g') {
    head = [s.n, ''];
    body += sec('What it is', esc(stkShort(s.d, 300)));
    body += sec('Who buys or sponsors it', s.buy.map(b => link(M.orgs[b].id, M.orgs[b].n, '')).join('') + '<div style="font-size:11.5px;color:#3E4A52;margin-top:3px">Read from the page the record cites.</div>');
    body += sec('Firms linked', s.firms.length ? s.firms.map(e => link(e.f.id, e.f.n, '· ' + e.how + (e.v ? ', ' + stkMoney(e.v) : '') + (e.f.dnd ? ', ' + stkMoney(e.f.dnd) + ' from DND in all' : ''))).join('') : '<span style="color:#3E4A52">No firm is named for this programme in the record.</span>');
    body += sec('Source', (s.src.slice(0, 2).map(src)).join('<br>') || src(''));
  } else {
    head = [s.n, ''];
    const x = s.rep, kn = { ca: 'Canada', al: 'an ally or middle power', us: 'the United States', of: 'another foreign country', un: 'not on record' };
    body += sec('What it is', `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:12px;height:12px;border-radius:3px;display:inline-block;${s.k === 'un' ? 'border:1.4px dashed #9A9A9A' : 'background:' + C[s.k]}"></span>${s.csv && s.rep && !s.dnd && s.k === 'un' ? 'Parent control is not recorded; the registry holds only the entry ' + esc(s.rep.n) + '.' : 'Controlled in ' + kn[s.k] + '.'}</span><div style="margin-top:4px">${esc(x && x.d ? stkShort(x.d, 240) : 'Named in the stakeholder list; the registry holds no entry.')}</div>`);
    if (s.csv) body += sec('Its role in the decision', esc(stkPlain(s.csv.role).charAt(0).toUpperCase() + stkPlain(s.csv.role).slice(1)) + '.');
    body += sec('Awards on record', s.dnd ? `<b>${stkMoney(s.dnd)}</b> from DND across ${s.dndN} award${s.dndN > 1 ? 's' : ''}${s.csa ? `<br><b>${stkMoney(s.csa)}</b> from the Canadian Space Agency in the largest rows` : ''}${s.top.slice(0, 4).map(r => `<div style="margin-top:5px;font-size:12px"><span class="mono">${esc(r[0])}</span> · ${stkMoney(r[1])} · ${esc(stkShort(r[2], 46))} · ${esc(r[3])}</div>`).join('')}${s.capped ? '<div style="font-size:11.5px;color:#3E4A52;margin-top:4px">The registry marks this list as capped, so the total may be low.</div>' : ''}` : '<span style="color:#3E4A52">No DND award on record in the registry.</span>');
    body += sec('Programmes linked', s.prog.length ? s.prog.map(p => link(p.id, p.n, '')).join('') : '<span style="color:#3E4A52">None named on record.</span>');
    const nm = stkNorm(s.n).replace(/\b(inc|llc|ltd|limited|corporation)\b/g, '').replace(/[^a-z0-9 ]/g, ' ').trim().split(' ')[0];
    const pp = nm.length >= 3 ? M.regPeople.filter(p => stkNorm((p.x || {}).organisation).indexOf(nm) === 0).slice(0, 5) : [];
    body += sec('People on record', pp.length ? pp.map(p => `<div style="padding:2px 0">${esc(p.n)} <span style="color:#3E4A52">· ${esc(p.x.role_title)}</span></div>`).join('') : '<span style="color:#3E4A52">No one on record.</span>');
    body += sec('Source', src((s.csv && s.csv.url) || (x && (x.s || [])[0]) || ''));
  }
  return `<div class="ph"><span class="h">${kindWord}</span></div><div style="padding:12px 16px;border-bottom:1px solid #F4F2ED"><div style="font-size:20px;font-weight:700;line-height:1.2;color:#051C2C">${esc(head[0])}</div>${head[1] ? `<div style="color:#3E4A52;margin-top:2px">${esc(head[1])}</div>` : ''}</div>${body}${btn}`;
}

HOOKS.push((ev, q) => {
  if (cur()[0] !== 'stake') return false;
  if (q('[data-stk-all]')) { STK.sel = null; render(); return true; }
  const m = q('[data-stk-pg]'); if (m) { STK.pg = +m.dataset.stkPg; render(); return true; }
  const g = q('[data-stkg]'); if (g) { STK.grp = g.dataset.stkg; STK.sel = null; render(); return true; }
  const n = q('[data-stk]'); if (n) { STK.sel = STK.sel === n.dataset.stk ? null : n.dataset.stk; render(); return true; }
  return false;
});
if (typeof ROUTES !== 'undefined' && !ROUTES.find(r => r[0] === 'stake')) ROUTES.push(['stake', 'Stakeholder map', stakeView]);
function stakeView() { return stkView(); }
