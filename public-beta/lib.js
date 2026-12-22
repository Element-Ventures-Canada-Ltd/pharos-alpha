/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
window.HOOKS = window.HOOKS || []; // views push (ev, q) => true when they handled a click
// one strong-to-weak scale wherever a score is drawn; the number always sits beside the colour
window.scoreCol = s => s == null ? '#B3B3B3' : s >= 75 ? '#8FB0FF' : s >= 50 ? '#C9D6FF' : s >= 25 ? '#D9D9D9' : '#8C1D2C';
window.scoreKey = `<span style="white-space:nowrap;font-size:12px;color:#4D4D4D">Score ${[['#8FB0FF', '75 up, strong'], ['#C9D6FF', '50 to 74'], ['#D9D9D9', '25 to 49'], ['#8C1D2C', 'under 25, weak']].map(k => `<svg width="11" height="11" style="vertical-align:-1px;margin-left:7px"><circle cx="5.5" cy="5.5" r="5" fill="${k[0]}"/></svg> ${k[1]}`).join('')}</span>`;
// Shared drawing helpers for the PHAROS Public Beta 1.0 design mocks (static).
const C = { ca: '#8FB0FF', al: '#C9D6FF', us: '#B3B3B3', of: '#8C1D2C', un: '#E3E3E3' };
const IC = {
  company: 'M3 17V6l6-2v13M9 9l8 2v6M2 17h16',
  part: 'M10 2.5l6.5 3.75v7.5L10 17.5l-6.5-3.75v-7.5zM10 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
  material: 'M3 13l3-6h8l3 6zM3 13v2.5h14V13',
  system: 'M10 2c3 2.5 4 6 4 9l-1.5 3h-5L6 11c0-3 1-6.5 4-9zM8.5 14l-1 3.5M11.5 14l1 3.5',
  person: 'M10 9.5a3 3 0 100-6 3 3 0 000 6zM4 17c.5-3.5 3-5 6-5s5.5 1.5 6 5',
  agency: 'M3 8l7-4.5L17 8M4 16h12M5.5 8.5V15M10 8.5V15M14.5 8.5V15',
  test: 'M10 2.5c1 3 4 4.5 4 8.5a4 4 0 01-8 0c0-2 1-3 1.5-4.5C8.5 8 10 6.5 10 2.5z',
  mission: 'M7.5 10a2.5 2.5 0 105 0 2.5 2.5 0 10-5 0M2.5 10c0-2 3.4-3.5 7.5-3.5s7.5 1.5 7.5 3.5-3.4 3.5-7.5 3.5S2.5 12 2.5 10z',
  db: 'M4 5.5C4 4 6.7 3 10 3s6 1 6 2.5S13.3 8 10 8 4 7 4 5.5zM4 5.5v9C4 16 6.7 17 10 17s6-1 6-2.5v-9M4 10c0 1.5 2.7 2.5 6 2.5s6-1 6-2.5',
  bolt: 'M11 2L4.5 11h5l-1 7 7-9.5h-5z',
  rule: 'M4 5h12M4 10h7M4 15h12M14 8l2.5 2-2.5 2',
  money: 'M10 3v14M13.5 6.6c-.5-1.2-1.8-2-3.5-2-2 0-3.5 1-3.5 2.6 0 3.6 7.2 1.6 7.2 5.4 0 1.6-1.6 2.7-3.7 2.7-1.9 0-3.3-.9-3.8-2.3',
  check: 'M4 10.5l4 4 8-9',
  eye: 'M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10zM10 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
  out: 'M4 10h11M11 5.5l4.5 4.5-4.5 4.5',
  lock: 'M5 9h10v8H5zM7 9V6.5a3 3 0 016 0V9'
};
function ico(n, col, s = 14, sw = 1.6) { return `<svg width="${s}" height="${s}" viewBox="0 0 20 20" style="flex:none;vertical-align:-2px"><path d="${IC[n]}" fill="none" stroke="${col || '#4D4D4D'}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
// node tile: o = {t:[lines]|string, c:'ca', i:'company', s:size, red:bool, halo:bool, side:'b'|'r'|'l'|'t', sub:string}
// a round push button: soft shadow, raised rim, flat face in the exact colour. Leaves its group open so the icon presses with it
function bezel(x, y, r, col, un) {
  const w = Math.min(4, Math.max(1.6, r * 0.13)); if (col === '#051C2C') col = '#C9D6FF';
  return `<g class="bz"><circle cx="${x}" cy="${y + Math.min(3, r * 0.09)}" r="${r + 0.6}" fill="#051C2C" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#rim)" stroke="#AEB8C4" stroke-width=".7"/><circle class="face" cx="${x}" cy="${y}" r="${r - w}" fill="${col}"${un ? ' stroke="#9A9A9A" stroke-dasharray="3 3" stroke-width="1.3"' : ''}/>`;
}
// the Canadian flag as a round badge, with the eleven-point leaf in the official red
const LEAF = 'M4890 4430l-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z';
function flagBadge(x, y, r) {
  const f = r - Math.min(4, Math.max(1.6, r * 0.13)), b = f * 0.52, h = Math.sqrt(f * f - b * b);
  return bezel(x, y, r, '#fff') + `<path d="M${x - b} ${y - h}A${f} ${f} 0 0 0 ${x - b} ${y + h}ZM${x + b} ${y - h}A${f} ${f} 0 0 1 ${x + b} ${y + h}Z" fill="#D80621"/><path transform="translate(${x} ${y}) scale(${(f * 0.96 / 3900).toFixed(5)}) translate(-4800 -2480)" fill="#D80621" d="${LEAF}"/></g>`;
}
function N(x, y, o) {
  const s = o.s || 34, h = s / 2, col = C[o.c] || o.col || '#051C2C', un = o.c === 'un';
  let g = '';
  if (o.halo) g += `<circle cx="${x}" cy="${y}" r="${s * 1.25}" fill="#E8F1FD"/><circle cx="${x}" cy="${y}" r="${s * 0.9}" fill="#C9D6FF" opacity=".7"/>`;
  if (o.red) g += `<circle cx="${x}" cy="${y}" r="${h + 5}" fill="none" stroke="#051C2C" stroke-width="2"/>`;
  g += bezel(x, y, h, un ? '#fff' : col, un);
  const k = (s * 0.52) / 20;
  g += `<g transform="translate(${x - 10 * k},${y - 10 * k}) scale(${k})"><path d="${IC[o.i || 'company']}" fill="none" stroke="${un ? '#7A7A7A' : (o.c === 'us' || o.c === 'of' ? '#fff' : '#051C2C')}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  const T = [].concat(o.t || []), side = o.side || 'b', fs = o.fs || 12;
  T.forEach((ln, i) => {
    let tx = x, ty = y + h + 15 + i * (fs + 2), an = 'middle';
    if (side === 'r') { tx = x + h + 8; ty = y - (T.length - 1) * (fs + 2) / 2 + 4 + i * (fs + 2) - (o.sub ? 6 : 0); an = 'start'; }
    if (side === 'l') { tx = x - h - 8; ty = y - (T.length - 1) * (fs + 2) / 2 + 4 + i * (fs + 2) - (o.sub ? 6 : 0); an = 'end'; }
    if (side === 't') { ty = y - h - 8 - (T.length - 1 - i) * (fs + 2); }
    g += `<text x="${tx}" y="${ty}" text-anchor="${an}" font-size="${fs}" fill="#051C2C" font-weight="${i === 0 ? 600 : 500}" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(ln)}</text>`;
  });
  if (o.sub) {
    let tx = x, ty = y + h + 15 + T.length * (fs + 2), an = 'middle';
    if (side === 'r') { tx = x + h + 8; ty = y + 4 + (T.length) * (fs + 2) / 2 + 3; an = 'start'; }
    if (side === 'l') { tx = x - h - 8; ty = y + 4 + (T.length) * (fs + 2) / 2 + 3; an = 'end'; }
    g += `<text x="${tx}" y="${ty}" text-anchor="${an}" font-size="11" fill="${o.subc || '#4D4D4D'}" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(o.sub)}</text>`;
  }
  return `<g class="nd" data-t="${esc([].concat(o.t || []).join(' '))}">${g}</g>`;
}
// link: horizontal cubic. o = {red, dash, lab, w, col, v:true for vertical}
function L(x1, y1, x2, y2, o = {}) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const d = o.v ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}L${x2} ${y2}`;
  let g = `<path d="${d}" fill="none" stroke="${o.red ? '#051C2C' : (o.col || '#AEB8C4')}" stroke-width="${o.w || (o.red ? 2.2 : 1.4)}" ${o.dash ? 'stroke-dasharray="4 4"' : ''} stroke-linecap="round"/>`;
  if (o.lab) g += `<text x="${mx + (o.dx || 0)}" y="${my - 5 + (o.dy || 0)}" text-anchor="middle" font-size="10.5" fill="${o.red ? '#051C2C' : '#4D4D4D'}" paint-order="stroke" stroke="#fff" stroke-width="3.5">${esc(o.lab)}</text>`;
  return g;
}
// Previous and Next, in the same place on every screen
function navBtns() {
  const n = typeof NAV === 'undefined' ? 0 : NAV.length, at = window.NAVI || 0, b = (k, on, tx, tip) => `<span ${k} title="${tip}" role="button" aria-disabled="${!on}" style="cursor:${on ? 'pointer' : 'default'};color:${on ? '#2251FF' : '#B3B3B3'};font-weight:600;font-size:13.5px;padding:8px 5px;white-space:nowrap">${tx}</span>`;
  return `<span style="flex:none;display:flex;gap:2px;margin:0 -4px">${b('data-back', at > 0, '‹ Previous', 'Previous step')}${b('data-fwd', at < n - 1, 'Next ›', 'Next step')}</span>`;
}
// whose view this is, said on every screen: the acting seat, one click to switch, and whether this screen follows the seat
const SEATIC = { 'Governance and project management': 'agency', 'Science and engineering': 'test', 'Operations and supply chain': 'part', 'Legal and regulatory': 'rule', 'Trade and cooperation': 'out', 'Human capital and IP': 'person', 'Capital and commercial': 'money' };
const SEATED = { science: 'Science and engineering', training: 'Human capital and IP', legal: 'Legal and regulatory', ops: 'Operations and supply chain', cfo: 'Capital and commercial', capital: 'Capital and commercial', trade: 'Trade and cooperation', stake: 'Governance and project management', forecast: 'Governance and project management' };
const DO = { record: 'Click a part, then open its decision', training: 'Pick a crew and ask a school for a start date', path: 'Pick a problem, then open the decision', macro: 'Pick a problem, then open the decision', issues: 'Pick a problem, then open the decision', products: 'Pick what is holding you up', constellation: 'Pick a good to see who else sells it', galaxy: 'Follow a part back to its source', lineage: 'Open any step behind a number', instance: 'Pick what the launch waits on, then decide', cases: 'Pick a decision and clear its cases', run: 'Read why it was flagged, then send it to its owner', case: 'Choose build, partner or buy, and record it', watchtower: 'Pick a risk, then decide on its parts', rules: 'Keep a rule, or merge two that overlap', rule: 'Decide if this rule stays, tightens or merges', object: 'Pick anything to see what depends on it',
  sources: () => ({ map: 'Follow the loop, then set what you share', src: 'Set what each organization shares', add: 'Check your own parts list', one: 'Follow one part to a signed decision' })[window.ARC && ARC.v] || 'Click a type to see its records', impact: 'Click a problem, then step in', cfo: 'Put in your money and see the return', ops: 'Pick a part and ask for a quote', trade: 'Pick a part and find an allied source', capital: 'Find who makes the first yes', forecast: 'Pick a call and name who applies', rfi: 'Pick a requirement to see the evidence', late: 'Pick a late part and open its case', backtest: 'Open the rule that missed the most', stake: () => ({ map: 'Pick who can say yes, then ask', buy: 'Pick a contract that ends soon', role: 'Pick a role to see who holds it' })[window.STK && STK.v] || 'Pick a country to see who can say yes', quarters: 'Pick a call and name who applies', alpha: 'Say who you are and see what you gain', cyber: 'Pick a system and ask for its software list', atlas: 'See who controls what looks Canadian', legal: 'Pick a matter and get an answer in writing', science: 'Pick a test and book the lab', fit: 'See where your organization fits' };
function doLine() { const d = typeof cur === 'function' && DO[cur()[0]], t = typeof d === 'function' ? d() : d; return t ? `<span data-do data-keep style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;color:#051C2C;border-left:1px solid #D9D9D9;padding-left:14px;margin-left:2px"><span style="color:#4D4D4D">What you do here:</span> ${t}</span>` : ''; }
function seatPill(seat) {
  const r = typeof cur === 'function' ? cur()[0] : '', mine = window.SEAT, all = !mine || /^Macro view/.test(mine), own = SEATED[r] || (seat && !mine && !/^Macro view/.test(seat) ? seat : ''), note = own ? (own === mine ? '' : 'This is the ' + own + ' board') : all || r === 'issues' || r === 'alpha' ? '' : 'Opened for your seat';
  return `${note && !DO[r] && window.layA && layA() ? `<span style="font-size:12px;color:#4D4D4D;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0">${note}</span>` : ''}<span class="pill" data-seatpill role="button" title="Switch seat" style="cursor:pointer;display:flex;align-items:center;gap:7px;${all ? '' : 'background:#E8F1FD;border-color:#051C2C'}"><span style="display:flex;width:22px;height:22px;border-radius:50%;background:${all ? '#C9D6FF' : '#C9D6FF'};align-items:center;justify-content:center;flex:none">${ico(all ? 'eye' : SEATIC[mine] || 'person', '#051C2C', 13)}</span><span style="font-size:0">Seat </span><b style="font-size:13px;color:#051C2C">${all ? 'All seats' : mine}</b> ▾</span>`;
}
function topbar(on, seat, extra) {
  seat = window.SEAT || seat;
  const A = window.layA && layA();
  const tabs = [['Home', ''], ['Watchtower', ''], ['Galaxy', ''], ['Impact', ''], ['Products', ''], ['Stakeholders', ''], ['Cases', String(window.ENG ? ENG.person : 27)], ['Data architecture', '']];
  return `<div class="top">${A ? '' : '<span data-logo data-go="home" role="button" tabindex="0" title="PHAROS, back to Home" style="cursor:pointer;display:flex;align-items:center;gap:inherit"><img src="ev-mark.svg"><span class="brand">PHAROS</span></span>'}${navBtns()}<span class="inst" style="flex:0 1 auto;white-space:nowrap"><span data-instmenu style="cursor:pointer;color:#051C2C;font-weight:600">${typeof cur === "function" && cur()[0] === "macro" ? "All instances" : window.atPowers && atPowers() ? "Middle powers space" : "Canada space"} ▾</span></span>
  ${window.INSTMENU ? `<div style="position:absolute;left:${A ? 130 : 150}px;top:46px;z-index:20;background:#fff;border:1px solid #D9D9D9;border-radius:8px;box-shadow:0 10px 26px rgba(5,28,44,.15);padding:6px 0;width:270px;font-size:13px">${[["home", "", "Middle powers space", "the top level: who can supply a launch", "mp"], ["home", "", "Canada space", "the first instance: a 2030 launch", "ca"], ["macro", "", "All instances", "macro dashboard, every customer at once"], ["instance", "mlv", "Medium-lift vehicle", "sub-workflow · MLV bill"], ["instance", "escpp", "ESCP-P", "sub-workflow · ESCP-P bill"]].map(x => `<div data-inst-pick="${x[0]}" data-inst-k="${x[1]}"${x[4] ? ` data-inst-lvl="${x[4]}"` : ""} style="cursor:pointer;padding:7px 14px;line-height:1.25"><b style="font-weight:600;color:#051C2C">${x[2]}</b><br><span style="font-size:11.5px;color:#4D4D4D">${x[3]}</span></div>`).join("")}</div>` : ""}${A ? `<b class="h" style="font-size:15px;white-space:nowrap">${esc(on || cur()[1])}</b>${doLine()}` : `<div class="tabs">${tabs.map(t => `<div class="tab ${t[0] === on ? 'on' : ''}">${t[0]}${t[1] ? `<small>${t[1]}</small>` : ''}</div>`).join('')}</div>`}<span class="sp"></span>
  ${extra || ''}${window.agentBtn ? agentBtn() : ''}<span class="pill" data-srch role="button" tabindex="0" title="Search everything on record (Ctrl K)" style="cursor:pointer;flex:none;white-space:nowrap${A ? ';min-width:150px;justify-content:flex-start' : ''}">${ico('eye', '#4D4D4D', 13)} Search${A ? '<span style="margin-left:auto;padding-left:26px;color:#9A9A9A;font-size:11px">Ctrl K</span>' : ''}</span>
  ${seatPill(seat)}<span class="pill">EN / FR</span></div>`;
}
function foot(n, name, rfi) {
  n = window.__n = (window.__n || 0) + 1;
  const rel = (window.REL || {})[typeof cur === 'function' ? cur()[0] : ''] || [];
  return `<div class="foot"><span>${name}</span>${rel.map(x => `<span data-go="${x[1]}" style="cursor:pointer;color:#051C2C;font-weight:600;white-space:nowrap">${x[0]} ›</span>`).join('')}<span class="rfi" data-go="rfi" title="The Department of National Defence’s request for information: what a supply chain control tower should do" style="cursor:pointer;min-width:0;overflow:hidden;text-overflow:ellipsis">Answers the Canada DND RFI: ${String(rfi).replace(/^Answers /, '').replace(/Annex ([AB])(?! spec)/g, 'Annex $1 specification')}</span><span class="sp" style="flex:1"></span><span data-ledger style="cursor:pointer;color:#051C2C;font-weight:600">Ledger ${window.ledgerRows ? ledgerRows().length : 0}</span><span>${window.LIVE ? 'Modelled from data at 19 Dec 2026' : 'Sample content'} · <span data-legal role="button" tabindex="0" style="cursor:pointer;color:#051C2C;font-weight:600">Legal notice</span> · <span ${window.NEWS ? 'data-news="1" role="button" style="cursor:pointer;color:#051C2C;font-weight:600"' : ''}>Public Beta 1.0 · alpha.94</span></span>${window.PD ? '<b data-nav="1" style="cursor:pointer;color:#051C2C;flex:none">All screens ▴</b>' : ''}</div>`;
}
function fedchip(where) { return `<span class="chip c-node">${ico('lock', '#051C2C', 11)} lives in ${where}</span>`; }

// a soft band of flow between two bars: height h1 at the left end, h2 at the right
const band = (x1, y1, x2, y2, h1, h2, col, op) => { const m = (x1 + x2) / 2, on = op >= .45, pale = /^#(C9D6FF|E8F1FD|D9D9D9|F0F0F0)$/i.test(col); return `<path d="M${x1} ${(+y1).toFixed(1)}L${x2} ${(+y2).toFixed(1)}" fill="none" stroke="${pale ? '#AEB8C4' : col}" stroke-width="${on ? 2.2 : 1.3}" stroke-opacity="${op === undefined ? 1 : op < .12 ? .3 : on ? 1 : .6}"/>`; };
const curve = (x1, y1, x2, y2) => `M${x1} ${y1.toFixed(1)}L${x2} ${y2.toFixed(1)}`;
const extraH = () => Math.max(0, Math.min(340, (parseFloat(scr.style.height) || 900) - 900));
const credit = (x, y) => `<text x="${x}" y="${y}" text-anchor="end" font-size="11" fill="#8A8A8A">${window.STYLE_CREDIT || ''}</text>`;
