// Handling: Unclassified — public
// PHAROS trade web 0.1 (19 Dec 2026). Plain script, d3 v7 for geography only.
{
const BLOC = {canada:'#2251FF', ally:'#8FB0FF', us:'#8C1D2C', adversary:'#141414', other:'#E0697B'};
const BLOC_NAME = {canada:'Canada', ally:'Allies and middle powers', us:'United States', adversary:'Adversary states', other:'Other foreign partners'};
const ORDER = ['adversary','us','other','ally','canada'];
const TIER = ['Raw and primary inputs','Refined materials','Parts and components','Assemblies and equipment','Systems'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = id => document.getElementById(id);
const fmt = v => v == null ? '–' : v >= 1000 ? 'C$' + (v/1000).toFixed(v >= 10000 ? 0 : 1) + 'B' : v >= 1 ? 'C$' + Math.round(v) + 'M' : v >= 0.01 ? 'C$' + (v*1000).toFixed(0) + 'K' : v >= 0.0005 ? 'C$' + (v*1000).toFixed(1) + 'K' : 'C$' + Math.round(v*1e6).toLocaleString();
const pct = v => v == null ? '–' : (v*100 >= 10 || v === 0 ? Math.round(v*100) : (v*100).toFixed(1)) + '%';
let D, W, sel = null, selCountry = null, act = 'adversary', share = 100;
const ledger = [];

Promise.all([fetch('trade_web.json').then(r => r.json()), fetch('world.json').then(r => r.json())]).then(([d, w]) => {
  D = d; W = w;
  for (const [c, p] of Object.entries(D.products)) p.code = c;
  $('loading').remove(); $('main').hidden = false; $('partners').hidden = false;
  $('key').innerHTML = ORDER.slice().reverse().map(b => `<span><i style="background:${BLOC[b]}"></i>${esc(BLOC_NAME[b])}</span>`).join('') +
    '<span>Bars under each name: who Canada imports it from, 2024</span>';
  layout();
  { const P = Object.values(D.products).filter(p => chainCodes.has(p.code) && !p.broad);
    const tot = d3.sum(P, p => p.imp), adv = d3.sum(P, p => p.imp * (p.shares.adversary || 0));
    const hot = P.filter(p => p.lines.length && (p.shares.adversary||0) >= 0.15).sort((a, b) => (b.shares.adversary||0)*b.imp - (a.shares.adversary||0)*a.imp).slice(0, 2);
    $('title').textContent = `Adversary states supply ${pct(adv / tot)} of the ${fmt(tot)} a year Canada imports in the product classes its space bills draw on, but ${hot.map(p => pct(p.shares.adversary) + ' of its ' + p.name.toLowerCase()).join(' and ')}`; }
  const ro = new ResizeObserver(() => { drawChain(); drawPartners(); if (sel) drawMap(); });
  ro.observe($('chainwrap'));
  route();
}).catch(e => { $('loading').textContent = 'Trade data did not load: ' + e.message; });

addEventListener('hashchange', route);
function route() {
  const h = location.hash.slice(1);
  if (h.startsWith('p-') && D.products[h.slice(2)]) { selCountry = null; select(h.slice(2), false); }
  else if (h.startsWith('c-') && D.countries[h.slice(2)]) { selectCountry(h.slice(2), false); }
  else select(defaultPick(), false);
}
function defaultPick() {
  const c = Object.values(D.products).filter(p => p.lines.length && p.imp > 5).sort((a, b) => (b.shares.adversary||0)*b.imp - (a.shares.adversary||0)*a.imp)[0];
  return c ? c.code : Object.keys(D.products)[0];
}

// ---------- chain layout ----------
let nodes = [], chainCodes = new Set();
function layout() {
  const P = D.products;
  // classes in the chain: in a bill, or linked up/down to one
  const keep = new Set();
  const walkUp = c => { if (keep.has(c) || !P[c]) return; keep.add(c); P[c].up.forEach(walkUp); };
  Object.values(P).filter(p => p.lines.length || p.in_bills).forEach(p => walkUp(p.code));
  Object.values(P).filter(p => keep.has(p.code)).forEach(p => p.down.forEach(d => P[d] && keep.add(d)));
  chainCodes = keep;
  const maxT = Math.min(4, Math.max(...[...keep].map(c => P[c].tier)));
  nodes = [...keep].map(c => ({p: P[c], t: Math.min(4, P[c].tier)}));
  // if no class reaches tier 4 keep the label set short
  nodes.maxT = maxT;
}
function drawChain() {
  const svg = d3.select('#chain'), wrap = $('chainwrap');
  const width = Math.max(760, wrap.clientWidth - 24);
  const cols = nodes.maxT + 1, colW = width / cols, rowH = 36, top = 34;
  const byT = d3.group(nodes, n => n.t);
  let maxRows = 0;
  for (const [t, arr] of byT) {
    arr.sort((a, b) => ((b.p.shares.adversary||0) - (a.p.shares.adversary||0)) || b.p.imp - a.p.imp);
    arr.forEach((n, i) => { n.x = t * colW + 10; n.y = top + i * rowH + 10; });
    maxRows = Math.max(maxRows, arr.length);
  }
  const height = top + maxRows * rowH + 20;
  svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height);
  const maxImp = d3.max(nodes, n => n.p.imp) || 1;
  const pos = new Map(nodes.map(n => [n.p.code, n]));
  const barW = Math.min(110, colW - 40);
  let h = '';
  for (let t = 0; t < cols; t++) h += `<text class="col" x="${t*colW+10}" y="16">${esc(TIER[t] || TIER[4])}</text>`;
  // edges: input (left) to product (right)
  const lit = litSet();
  for (const n of nodes) for (const u of n.p.up) {
    const a = pos.get(u); if (!a) continue;
    const x1 = a.x + 8, y1 = a.y, x2 = n.x - 8, y2 = n.y, mx = (x1 + x2) / 2;
    const on = lit && lit.has(u) && lit.has(n.p.code);
    h += `<path d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}" fill="none" stroke="${on ? '#2251FF' : '#D9D9D9'}" stroke-width="${on ? 1.6 : 1}" ${lit && !on ? 'class="fade"' : ''}/>`;
  }
  for (const n of nodes) {
    const p = n.p, r = 2.5 + 7 * Math.sqrt(p.imp / maxImp);
    const fade = lit && !lit.has(p.code);
    const isSel = sel === p.code;
    const cHit = selCountry && p.imp > 0 && ((p.sup.find(s => s.c === selCountry) || {}).v || 0) / p.imp >= 0.1;
    let x = 0, bars = '';
    for (const b of ORDER) { const s = p.shares[b] || 0; if (!s) continue; bars += `<rect x="${12 + x*barW}" y="9" width="${Math.max(0.5, s*barW)}" height="5" fill="${BLOC[b]}"/>`; x += s; }
    const name = shortName(p.name, Math.floor((colW - 24) / 6.6));
    h += `<g class="nd${fade ? ' fade' : ''}" tabindex="0" role="button" aria-label="${esc(p.name)}, Canada imports ${fmt(p.imp)}" data-c="${p.code}" transform="translate(${n.x},${n.y})">
      <rect class="hit" x="-10" y="-14" width="${colW - 8}" height="32" fill="${isSel ? '#E8F1FD' : cHit ? '#F6E8EA' : 'transparent'}" rx="4"/>
      <circle r="${r}" fill="${(p.shares.adversary||0) >= .25 ? '#141414' : p.exp > p.imp ? '#2251FF' : '#051C2C'}" ${p.lines.length ? '' : 'fill-opacity=".55"'}/>
      <text class="t" x="12" y="3">${esc(name)}</text>
      <text class="v" x="${12 + barW + 6}" y="15">${esc(fmt(p.imp))}</text>${bars}</g>`;
  }
  svg.html(h);
  svg.selectAll('.nd').on('click', function () { go('p-' + this.dataset.c); })
    .on('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go('p-' + this.dataset.c); } });
}
function shortName(s, n) { s = s.replace(/, nes$/, '').replace(/ nes$/, ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function litSet() {
  if (!sel || !chainCodes.has(sel)) return null;
  const P = D.products, s = new Set([sel]);
  const up = c => P[c] && P[c].up.forEach(u => { if (!s.has(u)) { s.add(u); up(u); } });
  const dn = c => P[c] && P[c].down.forEach(u => { if (!s.has(u)) { s.add(u); dn(u); } });
  up(sel); dn(sel); return s;
}
function go(h) { if (location.hash.slice(1) === h) route(); else location.hash = h; }

// ---------- product panel ----------
function select(code, push) {
  sel = code; selCountry = null; const p = D.products[code];
  drawChain(); drawPartners();
  const P = D.products;
  const ups = p.up.map(c => P[c]).filter(Boolean), dns = p.down.map(c => P[c]).filter(Boolean);
  const bills = d3.rollup(p.lines, v => d3.sum(v, l => l.mid), l => l.bill);
  const s = p.shares, s19 = p.shares19;
  const chg = (b) => (s[b]||0) - (s19[b]||0);
  const advT = chg('adversary');
  $('panel').innerHTML = `
    <div class="lab">Product class · HS ${esc(code)}${p.family ? ' · ' + esc(p.family) : ''}</div>
    <h2>${esc(p.name)}</h2><div class="basis" style="margin-top:0">Traded as: ${esc(p.long || p.hs_name)}</div>
    <p class="ser">Canada bought <b>${fmt(p.imp)}</b> of this abroad in 2024 and sold <b>${fmt(p.exp)}</b>. ${p.ca_rank ? `It is the world's number ${p.ca_rank} exporter, with ${pct(p.ca_world_share)} of world sales.` : ''} ${s.adversary ? `Adversary states supplied ${pct(s.adversary)} of Canada's imports, ${Math.abs(advT) < .005 ? 'about the same as' : advT > 0 ? 'up from' : 'down from'} ${pct(s19.adversary||0)} in 2019.` : 'No adversary state supplied it in 2024.'}</p>
    ${ups.length ? `<div class="lab" style="margin-top:8px">Made from</div><div class="chips">${ups.map(u => `<button data-go="p-${u.code}">${esc(u.name)}</button>`).join('')}</div>` : ''}
    ${dns.length ? `<div class="lab">Goes into</div><div class="chips">${dns.map(u => `<button data-go="p-${u.code}">${esc(u.name)}</button>`).join('')}</div>` : ''}
    <h3>Who Canada buys it from</h3>
    <svg id="map" role="img" aria-label="World map of Canada's suppliers"></svg>
    <div class="rows">${p.sup.slice(0, 8).map(x => supRow(x, p.sup[0].v)).join('')}</div>
    ${p.broad ? '<div class="basis" style="color:#051C2C">Broad class: it also carries commercial goods, so read the supplier mix more than the size.</div>' : ''}<div class="basis">Bar: 2024 imports. Dark tick: 2019. ${p.sup_rest ? fmt(p.sup_rest) + ' from other partners.' : ''} Concentration of Canada's suppliers (HHI): ${p.hhi == null ? '–' : p.hhi.toFixed(2)}, where 1 is a single supplier.</div>
    <h3>Who supplies the world</h3>
    ${stackBar(p.world.blocs)}
    <p style="font-size:14px">World exports ${fmt(p.world.exp)}. Largest exporter: ${p.world.top[0] ? esc(cn(p.world.top[0].c)) + ' at ' + pct(p.world.top[0].s) : '–'}. ${p.world.top.slice(1, 4).map(t => esc(cn(t.c)) + ' ' + pct(t.s)).join(', ')}.</p>
    ${p.buy.length ? `<h3>Who buys it from Canada</h3><div class="rows">${p.buy.slice(0, 5).map(x => supRow(x, p.buy[0].v, true)).join('')}</div>` : ''}
    <h3>Where it sits in the bills</h3>
    ${p.lines.length ? `<p style="font-size:14px">${[...bills].map(([b, v]) => `${esc(D.bills[b].name)}: ${fmt(v)} ${esc(unitOf(b))}`).join(' · ')}</p>
      <div class="chips">${p.lines.slice(0, 14).map(l => `<button title="${esc(l.parent)}" data-line="${esc(l.obj)}">${esc(l.name)} · ${esc(D.bills[l.bill].name)}</button>`).join('')}</div>` :
      `<p style="font-size:14px">No bill line uses this class directly; it reaches the bills through ${dns.length ? esc(dns.map(d => d.name).join(', ')) : 'related space trade'}.</p>`}
    <h3>Decide: change where Canada sources it</h3>
    <div class="acts" role="group" aria-label="Sourcing decision">
      <button data-act="adversary" aria-pressed="${act==='adversary'}">Exit adversary sources</button>
      <button data-act="us" aria-pressed="${act==='us'}">Move US share to allies</button>
      <button data-act="build" aria-pressed="${act==='build'}">Build in Canada</button>
    </div>
    <div class="slide"><label for="sh">Share moved</label><input id="sh" type="range" min="10" max="100" step="10" value="${share}"><span class="num" id="shv">${share}%</span></div>
    <svg id="ripple" role="img" aria-label="Ripple of the decision up and down the chain"></svg>
    <div id="rtext"></div>
    <div class="prop"><button id="propose">Propose this decision</button><span class="basis">Goes to the ledger for a second seat to approve.</span></div>
    <div id="ledger">${ledgerHtml()}</div>`;
  bindPanel();
  drawMap(); drawRipple();
  if (push !== false) {}
}
function unitOf(b) { const u = D.bills[b].unit || ''; return u.includes('per flight') ? 'per flight' : u.includes('per satellite') ? 'per satellite' : u.includes('programme') ? 'whole programme' : ''; }
function cn(c) { return (D.countries[c] || {}).name || c; }
function blocOf(c) { return (D.countries[c] || {}).bloc || 'other'; }
function supRow(x, max, sell) {
  const b = blocOf(x.c), w = Math.max(1, x.v / max * 100), t = x.v19 != null ? Math.min(100, x.v19 / max * 100) : null;
  return `<button class="row" data-go="c-${esc(x.c)}" aria-label="${esc(cn(x.c))} ${fmt(x.v)}"><span class="n">${esc(cn(x.c))}</span><span class="bar"><span style="width:${w}%;background:${BLOC[b]}"></span>${!sell && t != null ? `<em style="left:${t}%"></em>` : ''}</span><span class="v">${fmt(x.v)}</span></button>`;
}
function stackBar(bl) {
  const parts = ORDER.filter(b => bl[b] > 0.001);
  return `<div class="stack">${parts.map(b => `<span title="${esc(BLOC_NAME[b])} ${pct(bl[b])}" style="width:${bl[b]*100}%;background:${BLOC[b]}"></span>`).join('')}</div>
    <div class="stacklab">${parts.map(b => `<span>${esc(BLOC_NAME[b])} ${pct(bl[b])}</span>`).join('')}</div>`;
}
function bindPanel() {
  $('panel').querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  $('panel').querySelectorAll('[data-act]').forEach(b => b.onclick = () => { act = b.dataset.act; $('panel').querySelectorAll('[data-act]').forEach(x => x.setAttribute('aria-pressed', x === b)); drawRipple(); });
  const sh = $('sh'); if (sh) sh.oninput = () => { share = +sh.value; $('shv').textContent = share + '%'; drawRipple(); };
  const pr = $('propose'); if (pr) pr.onclick = propose;
  $('panel').querySelectorAll('[data-line]').forEach(b => b.onclick = () => { b.blur(); });
}

// ---------- world map ----------
let centroids = null;
function drawMap() {
  const svg = d3.select('#map'); if (svg.empty()) return;
  const node = svg.node(), width = node.clientWidth || 400, height = Math.round(width * 0.42);
  const proj = d3.geoNaturalEarth1().fitExtent([[4, 4], [width - 4, height - 4]], {type: 'MultiPoint', coordinates: [[-170, 75], [180, 75], [-170, -45], [180, -45], [0, 80]]});
  const path = d3.geoPath(proj);
  if (!centroids) {
    centroids = {};
    for (const f of W.features) {
      let g = f.geometry;
      if (g.type === 'MultiPolygon') { const big = g.coordinates.map(c => ({type: 'Polygon', coordinates: c})).sort((a, b) => d3.geoArea(b) - d3.geoArea(a))[0]; g = big; }
      centroids[f.id] = d3.geoCentroid(g);
    }
    centroids.USA = [-98, 39]; centroids.CAN = [-80, 47]; centroids.FRA = [2.5, 46.5]; centroids.NOR = [9, 61]; centroids.RUS = [45, 56];
    centroids.HKG = [114.2, 22.3]; centroids.SGP = [103.8, 1.35]; centroids.TWN = [121, 23.7];
  }
  const p = D.products[sel], sup = new Map(p.sup.map(s => [s.c, s]));
  const max = p.sup[0] ? p.sup[0].v : 1;
  let h = '';
  for (const f of W.features) {
    const s = sup.get(f.id), b = f.id === 'CAN' ? 'canada' : s ? blocOf(f.id) : null;
    const op = s ? 0.25 + 0.75 * Math.sqrt(s.v / max) : 1;
    h += `<path d="${path(f)}" fill="${b ? BLOC[b] : '#F0F0F0'}" fill-opacity="${b === 'canada' ? 1 : op}" stroke="#fff" stroke-width=".5"/>`;
  }
  const ca = proj(centroids.CAN);
  const top = p.sup.slice(0, 8);
  top.forEach((s, i) => {
    const c = centroids[s.c]; if (!c) return; const a = proj(c); if (!a) return;
    const dx = ca[0] - a[0], dy = ca[1] - a[1], mx = (a[0] + ca[0]) / 2, my = (a[1] + ca[1]) / 2 - Math.hypot(dx, dy) * 0.25;
    const w = 0.8 + 6 * Math.sqrt(s.v / max);
    h += `<path d="M${a[0]},${a[1]} Q${mx},${my} ${ca[0]},${ca[1]}" fill="none" stroke="${BLOC[blocOf(s.c)]}" stroke-width="${w}" stroke-opacity=".75" stroke-linecap="round"/>`;
  });
  const placed = [[ca[0], ca[1]]];
  top.slice(0, 6).forEach(s => {
    const c = centroids[s.c]; if (!c) return; const a = proj(c); if (!a) return;
    let ly = a[1] - 4;
    if (placed.some(q => Math.abs(q[0] - a[0]) < 90 && Math.abs(q[1] - ly) < 13)) ly = a[1] + 13;
    if (placed.some(q => Math.abs(q[0] - a[0]) < 90 && Math.abs(q[1] - ly) < 13)) { h += `<circle cx="${a[0]}" cy="${a[1]}" r="2.5" fill="#051C2C"/>`; return; }
    placed.push([a[0], ly]);
    h += `<circle cx="${a[0]}" cy="${a[1]}" r="2.5" fill="#051C2C"/><text x="${a[0] + 5}" y="${ly}" font-size="11.5" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(cn(s.c))} ${esc(fmt(s.v))}</text>`;
  });
  h += `<circle cx="${ca[0]}" cy="${ca[1]}" r="4" fill="#2251FF" stroke="#fff" stroke-width="1.5"/><text x="${ca[0] - 6}" y="${ca[1] - 8}" text-anchor="end" font-size="12" font-weight="600" fill="#2251FF" paint-order="stroke" stroke="#fff" stroke-width="3">Canada</text>`;
  svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height).html(h);
}

// ---------- decision model (EV planning rules, tier S) ----------
function model() {
  const p = D.products[sel], P = D.products, f = share / 100;
  const s = p.shares;
  const fromB = act === 'adversary' ? ['adversary'] : act === 'us' ? ['us'] : ['adversary', 'us', 'ally', 'other'];
  const fromShare = d3.sum(fromB, b => s[b] || 0);
  const moved = p.imp * fromShare * f;                       // C$M a year, national
  const losers = p.sup.filter(x => fromB.includes(blocOf(x.c)));
  const lsum = d3.sum(losers, x => x.v) || 1;
  const lose = losers.slice(0, 6).map(x => ({c: x.c, v: -moved * x.v / lsum}));
  let gain = [], cover = null;
  if (act === 'build') { gain = [{c: 'CAN', v: moved}]; cover = p.exp > 0 ? p.exp / Math.max(moved, 1e-9) : 0; }
  else {
    const ok = act === 'adversary' ? (b => b === 'ally' || b === 'us' || b === 'other') : (b => b === 'ally');
    const pool = p.world.top.filter(t => t.c !== 'CAN' && ok(blocOf(t.c)));
    const tot = d3.sum(pool, t => t.v);
    gain = tot ? pool.slice(0, 6).map(t => ({c: t.c, v: moved * t.v / tot})) : [];
    const poolAll = act === 'adversary' ? p.world.exp * (1 - (p.world.blocs.adversary || 0) - (p.world.blocs.canada || 0)) : p.world.exp * (p.world.blocs.ally || 0);
    cover = moved > 0 ? poolAll / moved : null;
  }
  const strong = p.ca_world_share >= 0.02;
  const prem = act === 'build' ? (strong ? [0.05, 0.15] : [0.15, 0.40]) : [0.05, 0.15];
  const lead = act === 'build' ? (strong ? [6, 18] : [12, 36]) : [6, 18];
  // downstream: bill lines not already sourced in Canada carry the national mix
  const lines = p.lines.map(l => {
    const exp = l.src === 'canada' ? 0 : l.mid * fromShare * f;
    return {...l, exp, cost: [exp * prem[0], exp * prem[1]]};
  });
  const byBill = d3.rollups(lines, v => ({exp: d3.sum(v, l => l.exp), lo: d3.sum(v, l => l.cost[0]), hi: d3.sum(v, l => l.cost[1]), n: v.length}), l => l.bill);
  // downstream classes also ride on it
  const dns = p.down.map(c => P[c]).filter(Boolean);
  // upstream residual exposure
  const ups = p.up.map(c => P[c]).filter(Boolean).map(u => ({p: u, adv: u.shares.adversary || 0, wadv: u.world.blocs.adversary || 0}));
  return {p, moved, lose, gain, cover, prem, lead, lines, byBill, dns, ups, fromShare};
}
function drawRipple() {
  const svg = d3.select('#ripple'); if (svg.empty()) return;
  const m = model(), p = m.p;
  const width = svg.node().clientWidth || 420;
  const colW = width / 3, rowH = 30;
  const left = m.ups.slice(0, 6), right = [...m.byBill.map(([b, v]) => ({t: 'bill', b, v})), ...m.dns.slice(0, 4).map(d => ({t: 'cls', d}))].slice(0, 7);
  const rows = Math.max(left.length, right.length, 3);
  const height = 40 + rows * rowH + 10;
  const cy = 40 + (rows * rowH) / 2 - 10;
  let h = `<text class="col" x="0" y="14">Upstream inputs</text><text class="col" x="${colW + 6}" y="14">This decision</text><text class="col" x="${2*colW + 10}" y="14">Downstream</text>`;
  // centre node: before / after mix
  const before = p.shares, after = {...before};
  const f = share / 100;
  if (act === 'adversary') { const mv = (before.adversary || 0) * f; after.adversary = (before.adversary || 0) - mv; const pool = (before.ally||0)+(before.us||0)+(before.other||0) || 1; ['ally','us','other'].forEach(b => after[b] = (before[b]||0) + mv * ((before[b]||0)/pool || 1/3)); }
  if (act === 'us') { const mv = (before.us || 0) * f; after.us = (before.us||0) - mv; after.ally = (before.ally||0) + mv; }
  if (act === 'build') { for (const b of ['adversary','us','ally','other']) after[b] = (before[b]||0) * (1 - f); after.canada = f; }
  const bw = colW - 20, cx = colW + 6;
  const mix = (o, y, lab) => { let x = 0, s = `<text x="${cx}" y="${y - 4}" font-size="11.5" fill="#4D4D4D">${lab}</text>`; for (const b of ORDER) { const v = o[b] || 0; if (v <= 0) continue; s += `<rect x="${cx + x*bw}" y="${y}" width="${v*bw}" height="9" fill="${BLOC[b]}"/>`; x += v; } return s; };
  h += `<text x="${cx}" y="${cy - 34}" font-size="13" font-weight="600" fill="#051C2C">${esc(shortName(p.name, 26))}</text>`;
  h += mix(before, cy - 18, 'Canada buys from, today') + mix(after, cy + 12, 'after this decision');
  h += `<text x="${cx}" y="${cy + 38}" font-size="11.5" fill="#2251FF" font-family="IBM Plex Mono">${esc(fmt(m.moved))} a year moves</text>`;
  left.forEach((u, i) => {
    const y = 40 + i * rowH + 6, red = u.adv >= 0.2;
    h += `<path d="M${colW - 18},${y} C${colW - 4},${y} ${colW - 4},${cy} ${cx - 4},${cy}" fill="none" stroke="${red ? '#141414' : '#D9D9D9'}" stroke-width="${red ? 1.4 : 1}"/>`;
    h += `<g class="nd" tabindex="0" role="button" data-c="${u.p.code}"><text class="t" x="0" y="${y}" font-size="12">${esc(shortName(u.p.name, Math.floor((colW - 24) / 6.3)))}</text><text x="0" y="${y + 12}" font-size="10.5" fill="${red ? '#141414' : '#4D4D4D'}" font-family="IBM Plex Mono">${pct(u.adv)} adversary</text></g>`;
  });
  right.forEach((r, i) => {
    const y = 40 + i * rowH + 6, x = 2 * colW + 10;
    h += `<path d="M${cx + bw + 2},${cy} C${x - 8},${cy} ${x - 14},${y} ${x - 4},${y}" fill="none" stroke="#C9D6FF" stroke-width="1.2"/>`;
    if (r.t === 'bill') {
      const B = D.bills[r.b];
      h += `<text x="${x}" y="${y}" font-size="12" fill="#051C2C" font-weight="600">${esc(B.name)}</text><text x="${x}" y="${y + 12}" font-size="10.5" fill="#4D4D4D" font-family="IBM Plex Mono">+${esc(fmt(r.v.lo))}–${esc(fmt(r.v.hi))} ${esc(unitOf(r.b))}</text>`;
    } else {
      h += `<g class="nd" tabindex="0" role="button" data-c="${r.d.code}"><text class="t" x="${x}" y="${y}" font-size="12">${esc(shortName(r.d.name, Math.floor((colW - 20) / 6.3)))}</text><text x="${x}" y="${y + 12}" font-size="10.5" fill="#4D4D4D" font-family="IBM Plex Mono">${esc(fmt(r.d.imp))} imported</text></g>`;
    }
  });
  svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height).html(h);
  svg.selectAll('.nd').on('click', function () { go('p-' + this.dataset.c); }).on('keydown', function (e) { if (e.key === 'Enter') go('p-' + this.dataset.c); });
  // partners and text
  const resid = m.ups.filter(u => u.adv >= 0.2).sort((a, b) => b.adv - a.adv);
  const yr = m.byBill.map(([b, v]) => { const B = D.bills[b]; const per = unitOf(b); const k = per === 'whole programme' ? 1 : (B.rate || 1); return {b, lo: v.lo * k, hi: v.hi * k, per}; });
  const gainTxt = m.gain.filter(g => g.v > 0.01).map(g => `<b style="color:${BLOC[blocOf(g.c)]}">${esc(cn(g.c))}</b> +${fmt(g.v)}`).join(', ');
  const loseTxt = m.lose.filter(g => g.v < -0.01).map(g => `${esc(cn(g.c))} −${fmt(-g.v)}`).join(', ');
  const coverTxt = m.cover == null ? '' : act === 'build'
    ? (m.cover >= 1 ? `Canada already exports ${fmt(p.exp)} a year of this class, ${m.cover.toFixed(1)} times the volume to be replaced: the capability exists and needs redirecting to home demand.` : `Canada exports only ${fmt(p.exp)} a year of this class against ${fmt(m.moved)} to replace: a new build, not a redirection.`)
    : `The suppliers that would take this business sell ${m.cover >= 100 ? 'more than 100' : m.cover.toFixed(m.cover < 10 ? 1 : 0)} times the volume Canada would move${m.cover < 3 ? ', so the market is tight and prices will rise' : ', so supply exists'}.`;
  $('rtext').innerHTML = `
    ${m.moved < 0.005 ? `<p style="font-size:14px">Nothing to move: Canada's imports of this class carry no ${act === 'us' ? 'US' : act === 'adversary' ? 'adversary' : ''} share.</p>` : `
    <p style="font-size:14px"><b>Partners.</b> ${gainTxt || '–'}${loseTxt ? `; ${loseTxt}` : ''}. ${esc(coverTxt)}</p>
    <p style="font-size:14px"><b>Bills.</b> ${yr.length ? yr.map(y => `${esc(D.bills[y.b].name)} +${fmt(y.lo)} to +${fmt(y.hi)} ${y.per === 'whole programme' ? 'over the programme' : 'a year at the planned rate'}`).join('; ') + `, with a new source qualified in ${m.lead[0]} to ${m.lead[1]} months.` : 'No bill line buys this class directly; the effect reaches the bills through the classes it goes into.'}</p>
    <p style="font-size:14px"><b>Upstream.</b> ${resid.length ? `A ${act === 'build' ? 'Canadian build' : 'new source'} still rests on ${resid.slice(0, 3).map(u => `${esc(u.p.name.toLowerCase())} (${pct(u.adv)} of Canada's imports from adversary states)`).join(', ')}. Move those too or the dependency moves one tier up.` : m.ups.length ? 'The inputs one tier up carry little adversary exposure.' : 'This is a primary input; the chain starts here.'}</p>`}
    <div class="basis">Decision rules (Element Ventures planning rules, tier S): moving to an allied or US source adds 5–15% to the line cost and 6–18 months to qualify; a Canadian build adds 5–15% where Canada already holds 2% or more of world exports, otherwise 15–40% and 12–36 months. Bill lines already sourced in Canada are not re-costed. Partner shifts are national, at Canada's 2024 import scale, shared by each supplier's world exports.</div>`;
}
function propose() {
  const m = model();
  const now = new Date();
  const actName = {adversary: 'Exit adversary sources', us: 'Move US share to allies', build: 'Build in Canada'}[act];
  ledger.unshift({t: now.toLocaleString(), txt: `${actName}, ${share}% · ${m.p.name} (HS ${m.p.code}) · ${fmt(m.moved)} a year moves · proposed by macro seat, awaiting a second seat`});
  $('ledger').innerHTML = ledgerHtml();
}
function ledgerHtml() { return ledger.map(l => `<div><span class="num">${esc(l.t)}</span> · ${esc(l.txt)}</div>`).join(''); }

// ---------- country panel ----------
function selectCountry(c, push) {
  selCountry = c; sel = null;
  const P = D.products, b = blocOf(c);
  const rows = [...chainCodes].map(k => P[k]).map(p => ({p, v: (p.sup.find(s => s.c === c) || {}).v || 0, x: (p.buy.find(s => s.c === c) || {}).v || 0, s: p.imp ? ((p.sup.find(s => s.c === c) || {}).v || 0) / p.imp : 0}))
    .filter(r => r.v || r.x).sort((a, b) => b.v - a.v);
  const tv = d3.sum(rows, r => r.v), tx = d3.sum(rows, r => r.x);
  drawChain(); drawPartners();
  const max = rows[0] ? rows[0].v : 1;
  $('panel').innerHTML = `<div class="lab">Partner · ${esc(BLOC_NAME[b])}</div><h2>${esc(cn(c))}</h2>
    <p class="ser">Across the classes in these bills, Canada bought <b>${fmt(tv)}</b> from ${esc(cn(c))} in 2024 and sold it <b>${fmt(tx)}</b>${tx ? ` (in the classes where it is one of Canada's top buyers)` : ''}. Highlighted in the chain: classes where it supplies a tenth or more of Canada's imports.</p>
    <h3>What Canada buys from ${esc(cn(c))}</h3>
    <div class="rows wide">${rows.filter(r => r.v).slice(0, 14).map(r => `<button class="row" data-go="p-${r.p.code}"><span class="n">${esc(r.p.name)}</span><span class="bar"><span style="width:${Math.max(1, r.v/max*100)}%;background:${BLOC[b]}"></span></span><span class="v">${fmt(r.v)} · ${pct(r.s)}</span></button>`).join('')}</div>
    <div class="basis">Right-hand figure: its share of Canada's imports of that class.</div>`;
  $('panel').querySelectorAll('[data-go]').forEach(x => x.onclick = () => go(x.dataset.go));
}

// ---------- partners band ----------
function drawPartners() {
  const svg = d3.select('#pbars'); if (svg.empty() || !D) return;
  const P = D.products, agg = new Map();
  const agK = [...chainCodes].filter(k => !P[k].broad);
  for (const k of agK) { const p = P[k];
    for (const s of p.sup) { const a = agg.get(s.c) || {c: s.c, v: 0, x: 0}; a.v += s.v; agg.set(s.c, a); }
    for (const s of p.buy) { const a = agg.get(s.c) || {c: s.c, v: 0, x: 0}; a.x += s.v; agg.set(s.c, a); }
  }
  const all = [...agg.values()].filter(a => a.c !== 'CAN');
  const tot = d3.sum(agK, k => P[k].imp);
  const byB = d3.rollup(agK.flatMap(k => ORDER.map(b => ({b, v: (P[k].shares[b] || 0) * P[k].imp}))), v => d3.sum(v, d => d.v), d => d.b);
  $('ptext').innerHTML = `Canada imported <b>${fmt(tot)}</b> in 2024 across the ${agK.length} product classes these bills draw on (leaving out ${chainCodes.size - agK.length} broad classes such as fuels, computers and wiring, which commercial trade swamps): ${ORDER.filter(b => byB.get(b) > 0).map(b => `${esc(BLOC_NAME[b].toLowerCase())} ${pct(byB.get(b) / tot)}`).join(', ')}. Left: what Canada buys from each partner. Right: what it sells to it in the same classes. Pick a partner to see its classes.`;
  const top = all.sort((a, b) => (b.v + b.x) - (a.v + a.x)).slice(0, 18);
  const width = $('partners').clientWidth - 40, rowH = 24, nameW = Math.min(150, width * 0.22), mid = nameW + (width - nameW) / 2;
  const max = d3.max(top, a => Math.max(a.v, a.x)) || 1, half = (width - nameW) / 2 - 70;
  const height = 24 + top.length * rowH;
  let h = `<text class="col" x="${mid - 6}" y="12" text-anchor="end">Canada buys</text><text class="col" x="${mid + 6}" y="12">Canada sells</text>`;
  top.forEach((a, i) => {
    const y = 22 + i * rowH, b = blocOf(a.c), wv = a.v / max * half, wx = a.x / max * half, on = selCountry === a.c;
    h += `<g class="nd" tabindex="0" role="button" data-k="${esc(a.c)}" aria-label="${esc(cn(a.c))}: Canada buys ${fmt(a.v)}, sells ${fmt(a.x)}">
      <rect class="hit" x="0" y="${y - 2}" width="${width}" height="${rowH - 2}" fill="${on ? '#E8F1FD' : 'transparent'}" rx="3"/>
      <text class="t" x="0" y="${y + 13}">${esc(cn(a.c))}</text>
      <rect x="${mid - wv}" y="${y + 3}" width="${wv}" height="13" fill="${BLOC[b]}"/>
      <rect x="${mid}" y="${y + 3}" width="${wx}" height="13" fill="${BLOC[b]}" fill-opacity=".45"/>
      <text class="v" x="${mid - wv - 5}" y="${y + 13}" text-anchor="end">${esc(fmt(a.v))}</text>
      <text class="v" x="${mid + wx + 5}" y="${y + 13}">${esc(fmt(a.x))}</text></g>`;
  });
  h += `<line x1="${mid}" x2="${mid}" y1="18" y2="${height}" stroke="#051C2C" stroke-width="1"/>`;
  svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height).html(h);
  svg.selectAll('.nd').on('click', function () { go('c-' + this.dataset.k); }).on('keydown', function (e) { if (e.key === 'Enter') go('c-' + this.dataset.k); });
}

// ---------- search ----------
const q = $('q'), hits = $('hits');
q.addEventListener('input', () => {
  const t = q.value.trim().toLowerCase(); if (!t || !D) { hits.style.display = 'none'; return; }
  const res = [];
  for (const p of Object.values(D.products)) {
    if (p.name.toLowerCase().includes(t) || (p.long || '').toLowerCase().includes(t) || p.code.startsWith(t)) res.push({h: 'p-' + p.code, a: p.name, b: 'Product class · HS ' + p.code + ' · imports ' + fmt(p.imp)});
    for (const l of p.lines) if (l.name.toLowerCase().includes(t)) res.push({h: 'p-' + p.code, a: l.name, b: D.bills[l.bill].name + ' line · traded as ' + p.name});
  }
  for (const [c, v] of Object.entries(D.countries)) if (v.name.toLowerCase().includes(t)) res.push({h: 'c-' + c, a: v.name, b: 'Partner · ' + BLOC_NAME[v.bloc]});
  hits.innerHTML = res.slice(0, 30).map(r => `<button data-h="${esc(r.h)}">${esc(r.a)}<small>${esc(r.b)}</small></button>`).join('') || '<div style="padding:10px;color:#4D4D4D">No match</div>';
  hits.style.display = 'block';
  hits.querySelectorAll('button').forEach(b => b.onclick = () => { hits.style.display = 'none'; q.value = ''; go(b.dataset.h); });
});
q.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = hits.querySelector('button'); if (b) b.click(); } if (e.key === 'Escape') hits.style.display = 'none'; });
document.addEventListener('click', e => { if (!hits.contains(e.target) && e.target !== q) hits.style.display = 'none'; });
addEventListener('claude:export', e => { if (!D) return; e.detail.setRows('#chain', Object.values(D.products).map(p => ({'HS code': p.code, 'Product class': p.name, 'Canada imports 2024 (C$M)': p.imp, 'Canada exports 2024 (C$M)': p.exp, 'Adversary share of imports': pct(p.shares.adversary || 0), 'US share': pct(p.shares.us || 0), 'Allied share': pct(p.shares.ally || 0), 'Largest supplier': p.sup[0] ? cn(p.sup[0].c) : '', 'Bill lines': p.lines.map(l => l.name).join('; ')}))); });
}
