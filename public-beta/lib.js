/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
window.HOOKS = window.HOOKS || []; // views push (ev, q) => true when they handled a click
// Shared drawing helpers for the PHAROS Public Beta 1.0 design mocks (static).
const C = { ca: '#2251FF', al: '#8FB0FF', us: '#8C1D2C', of: '#E0697B', un: '#B3B3B3' };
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
function N(x, y, o) {
  const s = o.s || 34, h = s / 2, col = C[o.c] || o.col || '#051C2C', un = o.c === 'un';
  let g = '';
  if (o.halo) g += `<circle cx="${x}" cy="${y}" r="${s * 1.25}" fill="#E8F1FD"/><circle cx="${x}" cy="${y}" r="${s * 0.9}" fill="#C9D6FF" opacity=".7"/>`;
  if (o.red) g += `<rect x="${x - h - 4}" y="${y - h - 4}" width="${s + 8}" height="${s + 8}" rx="11" fill="none" stroke="#D0021B" stroke-width="2"/>`;
  g += `<rect x="${x - h}" y="${y - h}" width="${s}" height="${s}" rx="8" fill="${un ? '#fff' : col}" ${un ? 'stroke="#9A9A9A" stroke-dasharray="3 3" stroke-width="1.4"' : ''}/>`;
  const k = (s * 0.56) / 20;
  g += `<g transform="translate(${x - 10 * k},${y - 10 * k}) scale(${k})"><path d="${IC[o.i || 'company']}" fill="none" stroke="${un ? '#7A7A7A' : (o.c === 'al' ? '#051C2C' : '#fff')}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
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
  return g;
}
// link: horizontal cubic. o = {red, dash, lab, w, col, v:true for vertical}
function L(x1, y1, x2, y2, o = {}) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const d = o.v ? `M${x1} ${y1}C${x1} ${my},${x2} ${my},${x2} ${y2}` : `M${x1} ${y1}C${mx} ${y1},${mx} ${y2},${x2} ${y2}`;
  let g = `<path d="${d}" fill="none" stroke="${o.red ? '#D0021B' : (o.col || '#AEB8C4')}" stroke-width="${o.w || (o.red ? 2.2 : 1.4)}" ${o.dash ? 'stroke-dasharray="4 4"' : ''} stroke-linecap="round"/>`;
  if (o.lab) g += `<text x="${mx + (o.dx || 0)}" y="${my - 5 + (o.dy || 0)}" text-anchor="middle" font-size="10.5" fill="${o.red ? '#D0021B' : '#4D4D4D'}" paint-order="stroke" stroke="#fff" stroke-width="3.5">${esc(o.lab)}</text>`;
  return g;
}
function topbar(on, seat, extra) {
  seat = window.SEAT || seat;
  const tabs = [['Home', ''], ['Cases', String(window.ENG ? ENG.person : 27)], ['Watchtower', ''], ['Galaxy', ''], ['Sources', ''], ['Impact', ''], ['Products', '']];
  return `<div class="top"><img src="ev-mark.svg"><span class="brand">PHAROS</span><span class="inst"><span data-instmenu style="cursor:pointer;color:#051C2C;font-weight:600">${typeof cur === "function" && cur()[0] === "macro" ? "All instances" : "Canada space"} ▾</span>${typeof cur === "function" && cur()[0] !== "home" ? ` <span style="color:#9A9A9A">›</span> <span style="color:#4D4D4D">${cur()[1].slice(0, 22)}</span>` : ""}</span>
  ${window.INSTMENU ? `<div style="position:absolute;left:150px;top:46px;z-index:20;background:#fff;border:1px solid #D9D9D9;border-radius:8px;box-shadow:0 10px 26px rgba(5,28,44,.15);padding:6px 0;width:270px;font-size:13px">${[["home", "", "Canada space", "Canada and middle powers, the objective"], ["macro", "", "All instances", "macro dashboard, every customer at once"], ["instance", "mlv", "Medium-lift vehicle", "sub-workflow · MLV bill"], ["instance", "escpp", "ESCP-P", "sub-workflow · ESCP-P bill"]].map(x => `<div data-inst-pick="${x[0]}" data-inst-k="${x[1]}" style="cursor:pointer;padding:7px 14px;line-height:1.25"><b style="font-weight:600;color:#051C2C">${x[2]}</b><br><span style="font-size:11.5px;color:#4D4D4D">${x[3]}</span></div>`).join("")}</div>` : ""}<div class="tabs">${tabs.map(t => `<div class="tab ${t[0] === on ? 'on' : ''}">${t[0]}${t[1] ? `<small>${t[1]}</small>` : ''}</div>`).join('')}</div><span class="sp"></span>
  ${extra || ''}<span class="pill" data-go="object" title="Object 360: open any company, part, programme or facility" style="cursor:pointer;color:#2251FF;font-weight:600">Object 360</span><span class="pill">${ico('eye', '#4D4D4D', 13)} Search ${(seat || '').length > 18 && seat !== undefined ? '' : '<span class="mono" style="font-size:10.5px;color:#9A9A9A">Ctrl K</span>'}</span>
  <span class="pill">Seat <b>${seat || 'Macro view, all seats'}</b> ▾</span><span class="pill">EN / FR</span><span class="ver">Public Beta 1.0${(seat || 'Macro view, all seats').length > 18 ? '' : ' · 20 Dec 2026'}</span></div>`;
}
function foot(n, name, rfi) {
  n = window.__n = (window.__n || 0) + 1;
  const rel = (window.REL || {})[typeof cur === 'function' ? cur()[0] : ''] || [];
  return `<div class="foot"><span data-back style="cursor:pointer;color:#2251FF;font-weight:600;flex:none">‹ Back</span><span>${name}</span>${rel.map(x => `<span data-go="${x[1]}" style="cursor:pointer;color:#2251FF;font-weight:600;white-space:nowrap">${x[0]} ›</span>`).join('')}<span class="rfi" data-go="rfi" style="cursor:pointer;min-width:0;overflow:hidden;text-overflow:ellipsis">Answers the Canada DND RFI: ${String(rfi).replace(/^Answers /, '').replace(/Annex ([AB])(?! spec)/g, 'Annex $1 specification')}</span><span class="sp" style="flex:1"></span><span data-ledger style="cursor:pointer;color:#2251FF;font-weight:600">Ledger ${window.ledgerRows ? ledgerRows().length : 0}</span><span>${window.LIVE ? 'Computed from the data on file' : 'Sample content'} · Public Beta 1.0</span>${window.PD ? '<b data-nav="1" style="cursor:pointer;color:#2251FF;flex:none">All screens ▴</b>' : ''}</div>`;
}
function fedchip(where) { return `<span class="chip c-node">${ico('lock', '#2251FF', 11)} lives in ${where}</span>`; }
