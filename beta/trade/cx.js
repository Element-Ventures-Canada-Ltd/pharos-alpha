const FX = 1.3698; // Bank of Canada 2024 annual average, C$ per US$
// Handling: Unclassified — public
// PHAROS trade web 0.2 (20 Dec 2026): reverse-engineered economic complexity, the bet builder and the seven seats.
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = v => v == null || isNaN(v) ? '–' : Math.abs(v) >= 1000 ? 'C$' + (v/1000).toFixed(Math.abs(v) >= 10000 ? 0 : 1) + 'B' : Math.abs(v) >= 1 ? 'C$' + Math.round(v) + 'M' : 'C$' + Math.round(v*1000) + 'K';
const pct = v => v == null ? '–' : (v*100 >= 10 || v === 0 ? Math.round(v*100) : (v*100).toFixed(1)) + '%';
const int = v => Math.round(v).toLocaleString('en-CA');
const BLUE = '#2251FF', NAVY = '#051C2C', PALE = '#E8F1FD', PALE2 = '#C9D6FF', GREY = '#B3B3B3', LINE = '#D9D9D9', NECK = '#D0021B', MARK = '#8FB0FF', OX = '#8C1D2C', ROSE = '#E0697B';
const BLOCC = {canada: BLUE, ally: MARK, us: OX, adversary: '#141414', other: ROSE};
// planning rules (Element Ventures, tier S), stated on the page
const RULE = {perJob: 0.33, indirect: 1.0, va: 0.45, margin: 0.15, entry: 0.25, eng: 0.32, tech: 0.36, certE: 48, certEsim: 43, qual: [12, 36], plant: 100};
// Classes too broad to bet on as a whole (fuels, computers, phones, batteries, wiring, fasteners): pick their space lines in the supply-chain view instead.
const BROAD4 = new Set(['2710', '7318', '8471', '8507', '8525', '8529', '8536', '8537', '8544']);
const betAll = () => billCodes().filter(k => !P(k).ca.m && !BROAD4.has(k));
const SEATS = [
  {id:'macro', n:'Macro (portfolio)', q:'Which bets move Canada furthest, for the firm, the region and the country?', order:['fit','capital','exposure','people','near'], act:'Propose this bet', appr:'Approver: Governance and project management seat'},
  {id:'sci', n:'Science and engineering', q:'Which capabilities sit next door to what Canada already makes, and how hard is the step?', order:['fit','near','bills','people'], act:'Open a technology programme', appr:'Approver: Capital and commercial seat'},
  {id:'ops', n:'Operations and supply chain', q:'Where are the bills exposed, and what would a Canadian or allied source take?', order:['exposure','bills','partners','fit'], act:'Qualify a second source', appr:'Approver: Governance and project management seat'},
  {id:'legal', n:'Legal and regulatory', q:'Which bets carry export-control and foreign-control conditions before money moves?', order:['law','exposure','partners','bills'], act:'Screen under the Export Control List', appr:'Approver: Governance and project management seat'},
  {id:'trade', n:'Trade and cooperation', q:'Which ally already makes it, and where can Canada trade access for co-production?', order:['partners','exposure','near','fit'], act:'Open a co-production talk', appr:'Approver: Legal and regulatory seat'},
  {id:'hum', n:'Human capital and IP', q:'Who has to be trained or hired to build it, and how long until they are certified?', order:['people','bills','fit','near'], act:'Fund a training and simulation pathway', appr:'Approver: Capital and commercial seat'},
  {id:'cap', n:'Capital and commercial', q:'What revenue, jobs and complexity does each dollar of the bet buy?', order:['capital','bills','fit','near'], act:'Propose the investment', appr:'Approver: Governance and project management seat'},
  {id:'gov', n:'Governance and project management', q:'Which bets are in the portfolio, who signs, and what has to be true by when?', order:['capital','law','people','exposure'], act:'Send to the board', appr:'Approver: the board'},
];
let CX, BR, TW, seat = SEATS[0], sel = null, mode = 'canada', bets = [], wfCase = 'acc';
const ledger = [];
let peerEci = {};

Promise.all(['complexity.json', 'bridge.json', 'trade_web.json'].map(f => fetch(f).then(r => r.json()))).then(([cx, br, tw]) => {
  CX = cx; BR = br; TW = tw;
  for (const p of Object.values(CX.products)) { p.w *= FX; if (p.ca) { p.ca.x *= FX; p.ca.need *= FX; } } // complexity.json is US$M; screen is C$
  for (const [k, c] of Object.entries(CX.countries)) peerEci[k] = c.atlas['2024'];
  $('loading').remove(); ['main', 'betband', 'peopleband', 'rankband'].forEach(i => $(i).hidden = false);
  $('chk').textContent = `${CX.meta.check.pci_corr_atlas} for product complexity and ${CX.meta.check.eci_corr_atlas} for country complexity across ${CX.meta.check.countries} countries`;
  $('seat').innerHTML = SEATS.map(s => `<option value="${s.id}">${esc(s.n)}</option>`).join('');
  $('seat').onchange = () => { seat = SEATS.find(s => s.id === $('seat').value); try { localStorage.setItem('pharos-seat', seat.id); } catch (e) {} drawSeat(); if (sel) panel(); drawBet(); };
  try { const s = localStorage.getItem('pharos-seat'); if (s && SEATS.find(x => x.id === s)) { seat = SEATS.find(x => x.id === s); $('seat').value = s; } } catch (e) {}
  writeIntro(); drawSeat(); prep();
  const ro = new ResizeObserver(() => { drawSpace(); drawBet(); drawGap(); drawRanks(); });
  ro.observe($('spacewrap'));
  document.querySelectorAll('.toggles button').forEach(b => b.onclick = () => { mode = b.dataset.mode; document.querySelectorAll('.toggles button').forEach(x => x.setAttribute('aria-pressed', x === b)); drawSpace(); });
  addEventListener('hashchange', route); route();
}).catch(e => { $('loading').textContent = 'Data did not load: ' + e.message; });

function route() {
  const h = location.hash.slice(1);
  if (h.startsWith('p-') && CX.products[h.slice(2)]) select(h.slice(2));
  else select('8482');
}
function go(code) { if (location.hash === '#p-' + code) route(); else location.hash = 'p-' + code; }
const P = c => CX.products[c];
const B = c => BR.hs4[c];
const billCodes = () => Object.keys(BR.hs4).filter(k => BR.hs4[k].lines.length);

function writeIntro() {
  const r = BR.ranks.CAN, y0 = 2000, y1 = 2024;
  const bc = billCodes(), miss = bc.filter(k => !P(k).ca.m);
  const avg = a => d3.mean(a, k => P(k).pci);
  const canMean = d3.mean(Object.values(CX.products).filter(p => p.ca.m), p => p.pci);
  $('title').textContent = `Canada has fallen from ${r[y0][0]}th to ${r[y1][0]}th in economic complexity since 2000; ${miss.length} of the ${bc.length} product classes in its space bills are ones it does not yet make competitively`;
  $('lead').innerHTML = `Those ${miss.length} classes average a product complexity of <em>${avg(miss).toFixed(2)}</em>, against <em>${canMean.toFixed(2)}</em> for what Canada exports today: the bills are a map of the capabilities Canada lacks. Pick any product to see where it sits, who makes it, what it would take, and what a bet on it does for the firm, the region and the country.`;
}
function drawSeat() {
  $('seatq').innerHTML = `<div class="q"><b>${esc(seat.n)} seat</b>${esc(seat.q)}</div>`;
  $('propose').textContent = seat.act; $('approver').textContent = seat.appr + '. Goes to the ledger; a second seat approves.';
}

// ---------- product space ----------
let pos = {}, nbr = {}, zoomT = d3.zoomIdentity;
function prep() {
  const xs = CX.codes.map(c => P(c).x), ys = CX.codes.map(c => P(c).y);
  const cx = d3.mean(xs), cy = d3.mean(ys);
  for (const c of CX.codes) {
    const p = P(c), dx = p.x - cx, dy = p.y - cy, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), r2 = Math.pow(r, 0.55);
    pos[c] = [Math.cos(a) * r2, Math.sin(a) * r2];
  }
  const q = (k, p) => d3.quantile(Object.values(pos).map(d => d[k]).sort(d3.ascending), p);
  const ex = [q(0, .02), q(0, .98)], ey = [q(1, .02), q(1, .98)], cl = v => Math.max(-.04, Math.min(1.04, v));
  for (const c of CX.codes) pos[c] = [cl((pos[c][0] - ex[0]) / (ex[1] - ex[0])), cl((pos[c][1] - ey[0]) / (ey[1] - ey[0]))];
  for (const [i, j] of CX.edges) { const a = CX.codes[i], b = CX.codes[j]; (nbr[a] = nbr[a] || []).push(b); (nbr[b] = nbr[b] || []).push(a); }
}
function nodeFill(c) {
  const p = P(c), b = B(c);
  if (mode === 'pci') return d3.interpolateRgb('#F0F0F0', BLUE)(Math.max(0, Math.min(1, (p.pci + 2) / 4.5)));
  if (mode === 'bills') return b && b.lines.length ? (p.ca.m ? BLUE : NAVY) : '#EBEBEB';
  return p.ca.m ? BLUE : '#DADADA';
}
function drawSpace() {
  const svg = d3.select('#space'), wrap = $('spacewrap');
  const W = wrap.clientWidth, H = Math.max(420, Math.min(700, Math.round(W * 0.66)));
  const pad = 46, X = v => pad + v * (W - 2 * pad), Y = v => pad + 20 + v * (H - 2 * pad - 30);
  const maxW = d3.max(CX.codes, c => P(c).w);
  const rad = c => 1.6 + 7 * Math.sqrt(P(c).w / maxW);
  const hi = sel ? new Set([sel, ...(nbr[sel] || []), ...P(sel).near]) : null;
  let e = '', n = '', lab = '';
  for (const [i, j] of CX.edges) {
    const a = CX.codes[i], b = CX.codes[j], on = hi && (a === sel || b === sel);
    e += `<line x1="${X(pos[a][0]).toFixed(1)}" y1="${Y(pos[a][1]).toFixed(1)}" x2="${X(pos[b][0]).toFixed(1)}" y2="${Y(pos[b][1]).toFixed(1)}" stroke="${on ? BLUE : '#E4E4E4'}" stroke-width="${on ? 1.4 : 0.6}"/>`;
  }
  const betSet = new Set(bets);
  for (const c of CX.codes) {
    const p = P(c), b = B(c), r = rad(c), x = X(pos[c][0]), y = Y(pos[c][1]);
    const choke = b && b.lines.length && b.adv >= 0.15;
    const ring = betSet.has(c) ? `stroke="${BLUE}" stroke-width="3"` : choke && mode !== 'pci' ? `stroke="${NECK}" stroke-width="1.6"` : (b && b.lines.length && mode === 'canada') ? `stroke="${NAVY}" stroke-width="1.2"` : 'stroke="#fff" stroke-width=".4"';
    const op = hi && !hi.has(c) ? 0.35 : 1;
    n += `<circle class="nd" tabindex="-1" data-c="${c}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(c === sel ? r + 2.5 : r).toFixed(1)}" fill="${nodeFill(c)}" fill-opacity="${op}" ${ring}><title>${esc(p.n)} · complexity ${p.pci.toFixed(2)}</title></circle>`;
  }
  // sector names sit on the map, so the reader knows where Machinery, Chemicals, Textiles are
  const secs = d3.group(CX.codes, c => P(c).sec), sl = [];
  for (const [name, cs] of secs) { if (cs.length < 30) continue; sl.push({name, x: d3.median(cs, c => X(pos[c][0])), y: d3.median(cs, c => Y(pos[c][1]))}); }
  for (let it = 0; it < 60; it++) for (const p of sl) for (const q of sl) { if (p === q) continue; const dx = p.x - q.x, dy = p.y - q.y; if (Math.abs(dx) < 120 && Math.abs(dy) < 22) { const m = (dy >= 0 ? 1 : -1) * 1.5; p.y += m; q.y -= m; if (Math.abs(dx) < 120) { p.x += dx >= 0 ? 1 : -1; q.x -= dx >= 0 ? 1 : -1; } } }
  for (const p of sl) lab += `<text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" text-anchor="middle" font-family="Sofia Sans Condensed,sans-serif" font-size="${W < 640 ? 11 : 15}" font-weight="700" letter-spacing=".12em" fill="#8FB0FF" fill-opacity=".85" paint-order="stroke" stroke="#fff" stroke-width="4" pointer-events="none">${esc(p.name.toUpperCase())}</text>`;
  // labels: selected, its near neighbours, bets
  const placed = [];
  const label = (c, strong) => {
    const x = X(pos[c][0]), y = Y(pos[c][1]), t = shortN(P(c).n, strong ? 34 : 26), w = t.length * (strong ? 7 : 6.2);
    const anchor = x > W - 140 ? 'end' : x < 140 ? 'start' : 'middle';
    const x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2;
    const hit = ly => placed.some(q => x0 < q[1] && x0 + w > q[0] && Math.abs(q[2] - ly) < 14);
    let ly = y - rad(c) - 4;
    if (hit(ly)) ly = y + rad(c) + 12;
    if (hit(ly)) return;
    placed.push([x0, x0 + w, ly]);
    lab += `<text x="${x.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="${strong ? 13 : 11.5}" font-weight="${strong ? 600 : 500}" fill="${strong ? NAVY : '#4D4D4D'}" paint-order="stroke" stroke="#fff" stroke-width="3.5" pointer-events="none">${esc(t)}</text>`;
  };
  if (sel) { label(sel, true); P(sel).near.slice(0, 4).forEach(c => label(c, false)); }
  if (W >= 640) bets.filter(c => c !== sel).forEach(c => label(c, false));
  if (W >= 640 && mode === 'bills' && !sel) billCodes().sort((p, q) => P(q).w - P(p).w).slice(0, 26).forEach(c => label(c, false));
  svg.attr('viewBox', `0 0 ${W} ${H}`).attr('height', H)
    .html(`<g id="zg" transform="${zoomT}">${e}${n}${lab}</g>`);
  svg.selectAll('.nd').on('click', function (ev) { ev.stopPropagation(); go(this.dataset.c); });
  svg.call(d3.zoom().scaleExtent([1, 8]).on('zoom', ev => { zoomT = ev.transform; svg.select('#zg').attr('transform', zoomT); }));
  $('skey').innerHTML = mode === 'pci'
    ? `<span><i style="background:#F0F0F0;border:1px solid #ccc"></i>Low complexity</span><span><i style="background:${BLUE}"></i>High complexity</span><span>Size: world trade. Scroll or pinch to zoom.</span>`
    : mode === 'bills' ? `<span><i style="background:${BLUE}"></i>In the bills, Canada competitive</span><span><i style="background:${NAVY}"></i>In the bills, Canada not yet competitive</span><span><i style="border:2px solid ${NECK}"></i>Adversary share of imports 15%+</span>`
    : `<span><i style="background:${BLUE}"></i>Canada exports competitively (RCA 1+)</span><span><i style="background:#DADADA"></i>Not yet</span><span><i style="border:2px solid ${NAVY}"></i>In the space bills</span><span><i style="border:2px solid ${NECK}"></i>Chokepoint: adversary 15%+</span>`;
}
const shortN = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;

// ---------- panel ----------
function select(c) { sel = c; drawSpace(); panel(); }
function panel() {
  const c = sel, p = P(c), b = B(c) || {lines: [], imp: 0, adv: 0, us: 0, ally: 0, ecl: [], occ: [], hs6: []};
  const inBet = bets.includes(c);
  const S = {
    fit: () => {
      const maxD = 0.95, minD = 0.6;
      return `<h3>Can Canada make it?</h3>
      ${gauge('Complexity', (p.pci + 3) / 6, p.pci.toFixed(2), 'Product complexity index: how few, and how diversified, the countries that make it are. 0 is the world average.')}
      ${gauge('Canada today', Math.min(1, p.ca.rca / 3), p.ca.rca.toFixed(2), 'Revealed comparative advantage: 1 or more means Canada exports it competitively.', 1 / 3)}
      ${gauge('Step distance', (p.ca.d - minD) / (maxD - minD), p.ca.d.toFixed(2), 'How far the product sits from what Canada already makes, 0 to 1. Lower is a shorter step.')}
      <p class="ser">${p.ca.m ? `Canada already exports ${esc(p.n.toLowerCase())} competitively (${fmt(p.ca.x)} a year).` : `Canada exports ${fmt(p.ca.x)} a year; it needs <b>${fmt(p.ca.need)}</b> more a year to hold a comparative advantage.`} ${p.pci14 != null ? `Its complexity was ${p.pci14.toFixed(2)} in 2014.` : ''}</p>`;
    },
    near: () => `<h3>What it unlocks next door</h3><p style="font-size:14px">Products most often made together with it. A capability in one shortens the step to the others.</p>
      <div class="chips">${p.near.map((n, i) => `<button data-go="${n}">${esc(shortN(P(n).n, 34))}${P(n).ca.m ? ' · made' : ''}</button>`).join('')}</div>`,
    bills: () => b.lines.length ? `<h3>Where it sits in the bills</h3>
      <p style="font-size:14px">${b.lines.length} line${b.lines.length > 1 ? 's' : ''} worth <b>${fmt(d3.sum(b.lines, l => l.yr))}</b> a year at planned rates, ${fmt(d3.sum(b.lines.filter(l => l.src !== 'canada'), l => l.yr))} of it sourced outside Canada today.</p>
      <div class="chips">${b.lines.slice(0, 10).map(l => `<button title="${esc(TW.bills[l.bill].name)}">${esc(shortN(l.name, 30))} · ${esc(TW.bills[l.bill].name)}</button>`).join('')}</div>` : `<h3>Where it sits in the bills</h3><p style="font-size:14px">No bill line uses this class directly.</p>`,
    exposure: () => `<h3>How exposed Canada is</h3>
      ${b.imp ? `<p style="font-size:14px">Canada imports ${fmt(b.imp)} a year in the space-relevant parts of this class.</p>${bloc(b)}` : `<p style="font-size:14px">${p.ca.m ? 'Canada is a competitive exporter here.' : 'Trade detail by partner for this class sits in the supply-chain view.'}</p>`}
      ${b.hs6.length ? `<p style="font-size:13px"><a href="chain.html#p-${b.hs6[0]}">Open the supplier map in the supply-chain view</a></p>` : ''}`,
    partners: () => { const t = b.hs6.length ? TW.products[b.hs6[0]] : null;
      return `<h3>Who makes it for the world</h3>${t ? `<p style="font-size:14px">${t.world.top.slice(0, 6).map(x => `<b style="color:${BLOCC[(TW.countries[x.c] || {}).bloc || 'other']}">${esc((TW.countries[x.c] || {}).name || x.c)}</b> ${pct(x.s)}`).join(', ')}. ${(t.world.blocs.ally || 0) > 0.3 ? 'Allies and middle powers hold ' + pct(t.world.blocs.ally) + ' of world supply: co-production partners exist.' : 'Allied supply is thin: a Canadian build carries more of the load.'}</p>` : `<p style="font-size:14px">${p.ub} countries export it competitively; the fewer, the more complex.</p>`}`; },
    law: () => `<h3>Conditions before money moves</h3><p style="font-size:14px">${b.ecl.length ? `Parts in this class carry Export Control List entries ${b.ecl.map(esc).join(', ')}: a permit for every export, and Controlled Goods registration for the firms that handle them.` : 'No Export Control List entry on the parts mapped here; check the final design before export.'} ${b.adv >= 0.15 ? `Adversary states supply ${pct(b.adv)} of Canada's imports: foreign-investment review applies to any buyer from those states.` : ''}</p>`,
    people: () => { const jobs = (d3.sum(b.lines.filter(l => l.src !== 'canada'), l => l.yr) + Math.min(p.ca.need, RULE.plant)) / RULE.perJob;
      return `<h3>Who has to build it</h3>${b.occ.length ? `<div class="chips">${b.occ.slice(0, 6).map(o => `<button>${esc(shortN(o, 36))}</button>`).join('')}</div>` : ''}
      <p style="font-size:14px">A first Canadian plant at this scale needs about <b>${int(jobs)}</b> direct jobs, ${int(jobs * RULE.eng)} of them engineers who take ${RULE.certE} months to certify (${RULE.certEsim} with simulation-based training). ${p.pci > 0.5 ? 'High-complexity work: the hires come from the same small pool the 2035 gap already drains.' : ''}</p>`; },
    capital: () => { const cap = d3.sum(b.lines.filter(l => l.src !== 'canada'), l => l.yr), st = Math.min(p.ca.need, RULE.plant), out = cap + st;
      return `<h3>What a bet buys</h3><p style="font-size:14px">Firm: ${fmt(cap)} a year of bill demand to win, plus a first plant exporting ${fmt(st)} (the full step to advantage is ${fmt(p.ca.need)}), so <b>${fmt(out)}</b> of output and ${fmt(out * RULE.margin)} of operating profit. Region: about ${int(out / RULE.perJob * (1 + RULE.indirect))} jobs with suppliers. Canada: complexity ${p.ca.m ? 'unchanged (already competitive)' : `+${(p.ca.eci_if).toFixed(3)} on its own`}.</p>`; },
  };
  const hdr = `<div class="lab">${esc(p.sec)} · HS ${esc(c)}</div><h2>${esc(p.n)}</h2>
    <div class="betbar"><button class="act ${inBet ? 'sec' : ''}" id="betbtn">${inBet ? 'Remove from the bet' : 'Add to the bet'}</button>${!bets.length ? '<button class="act sec" id="betall">Bet on every bill class Canada lacks</button>' : ''}</div>`;
  $('panel').innerHTML = hdr + seat.order.map(k => S[k]()).join('') + Object.keys(S).filter(k => !seat.order.includes(k)).map(k => S[k]()).join('');
  $('panel').querySelectorAll('[data-go]').forEach(x => x.onclick = () => go(x.dataset.go));
  $('betbtn').onclick = () => { bets = inBet ? bets.filter(x => x !== c) : [...bets, c]; panel(); drawSpace(); drawBet(); };
  const ba = $('betall'); if (ba) ba.onclick = () => { bets = betAll(); panel(); drawSpace(); drawBet(); $('betband').scrollIntoView({behavior: 'smooth'}); };
}
function gauge(n, f, v, tip, mark) {
  f = Math.max(0, Math.min(1, f));
  return `<div class="gauge" title="${esc(tip)}"><span>${esc(n)}</span><span class="t">${mark != null ? `<em style="left:${mark*100}%;width:2px;background:${NAVY}"></em>` : ''}<span style="left:calc(${f*100}% - 1px)"></span></span><span class="v">${esc(v)}</span></div>`;
}
function bloc(b) {
  const parts = [['adversary', b.adv], ['us', b.us], ['ally', b.ally], ['other', Math.max(0, 1 - b.adv - b.us - b.ally)]].filter(x => x[1] > 0.005);
  const nm = {adversary: 'Adversary states', us: 'United States', ally: 'Allies', other: 'Other'};
  return `<div style="display:flex;height:14px;border-radius:2px;overflow:hidden;margin:6px 0 2px">${parts.map(([k, v]) => `<span style="width:${v*100}%;background:${BLOCC[k]}"></span>`).join('')}</div>
    <div style="font-size:12.5px;color:#4D4D4D;display:flex;gap:12px;flex-wrap:wrap">${parts.map(([k, v]) => `<span>${nm[k]} ${pct(v)}</span>`).join('')}</div>`;
}

// ---------- the bet ----------
function betModel() {
  const M = CX.meta.canada;
  let sum = M.sum_pci, k = M.div, cap = 0, need = 0, step = 0, adv = 0, unl = new Set();
  for (const c of bets) {
    const p = P(c), b = B(c);
    if (!p.ca.m) { sum += p.pci; k += 1; need += p.ca.need; step += Math.min(p.ca.need, RULE.plant); }
    if (b) { cap += d3.sum(b.lines.filter(l => l.src !== 'canada'), l => l.yr); adv += b.imp * b.adv; }
    p.near.forEach(n => { if (!P(n).ca.m && !bets.includes(n)) unl.add(n); });
  }
  const dE = ((sum / k - M.mu) / M.sd) - M.proxy;
  const now = peerEci.CAN, after = now + dE;
  const vals = Object.entries(peerEci).filter(([i, v]) => v != null);
  const rank = e => vals.filter(([i, v]) => i !== 'CAN' && v > e).length + 1;
  const out = cap + step, jobs = out / RULE.perJob;
  return {dE, now, after, r0: rank(now), r1: rank(after), of: vals.length, cap, need, step, out, jobs, ind: jobs * RULE.indirect, gdp: out * RULE.va, profit: out * RULE.margin, adv, unl: [...unl],
    eng: jobs * RULE.eng, tech: jobs * RULE.tech, entryLost: jobs * RULE.entry * BR.canaries.entry_gap[1] * BR.canaries.exposed_share};
}
function drawBet() {
  if (!CX) return;
  const m = betModel();
  $('betbar').innerHTML = bets.length ? bets.map(c => `<span class="bet">${esc(shortN(P(c).n, 30))}<button aria-label="Remove ${esc(P(c).n)}" data-x="${esc(c)}">×</button></span>`).join('') + `<button class="act sec" id="clr">Clear</button>`
    : `<span class="basis">No product in the bet yet. Add one from the panel, or take every bill class Canada lacks.</span> <button class="act sec" id="betall2">Bet on every bill class Canada lacks</button>`;
  $('betbar').querySelectorAll('[data-x]').forEach(x => x.onclick = () => { bets = bets.filter(y => y !== x.dataset.x); drawBet(); drawSpace(); if (sel) panel(); });
  const cl = $('clr'); if (cl) cl.onclick = () => { bets = []; drawBet(); drawSpace(); if (sel) panel(); };
  const b2 = $('betall2'); if (b2) b2.onclick = () => { bets = betAll(); drawBet(); drawSpace(); if (sel) panel(); };
  $('bettitle').textContent = bets.length
    ? `First plants put ${fmt(m.out)} a year of output in Canada; once each class holds an export advantage, Canada moves from ${m.r0}th to ${m.r1}th in complexity`
    : 'Build a bet: pick the parts, components or lines Canada should make';
  $('betlead').innerHTML = bets.length
    ? `${bets.length} product class${bets.length > 1 ? 'es' : ''}. Firms win <em>${fmt(m.cap)}</em> a year of bill demand now sourced abroad, and a first plant in each class exports up to ${fmt(RULE.plant)} a year (<em>${fmt(m.step)}</em> in all). The region gains about <em>${int(m.jobs + m.ind)}</em> jobs. The rank move needs the full step to advantage, <em>${fmt(m.need)}</em> more exports a year: that is the national programme, not one firm. Canada cuts <em>${fmt(m.adv)}</em> a year of imports from adversary states out of its exposure, and ${m.unl.length} neighbouring products come a step closer.`
    : 'Every product carries what it does at three levels: the firm that makes it, the region around it and the country. Add products and the effects stack. Fuels, computers, phones, batteries, wiring and fasteners are too broad to bet on whole; pick their space lines in the supply-chain view.';
  drawFlow(m); drawLadder(m); drawGap();
  $('betbasis').textContent = `Planning rules (Element Ventures, tier S): a first plant exports up to C$${RULE.plant}M a year per class, C$${RULE.perJob * 1000}K of output per direct job, one indirect job per direct job, value added ${RULE.va * 100}% of output, operating margin ${RULE.margin * 100}%, ${RULE.entry * 100}% of new hires entry-level, ${RULE.qual[0]} to ${RULE.qual[1]} months to qualify a new source. Complexity change: Canada's mean product complexity over the products it exports competitively, re-standardised against the 2024 country distribution and applied to the Atlas 2024 index; neighbours from the product space.`;
}
function drawFlow(m) {
  const svg = d3.select('#betflow'), W = svg.node().clientWidth || 900, narrow = W < 640;
  const cols = [
    {t: 'Firm', a: fmt(m.out) + ' a year of output', b: `${fmt(m.profit)} operating profit · ${fmt(m.cap)} won from imports`},
    {t: 'Region', a: int(m.jobs + m.ind) + ' jobs', b: `${int(m.jobs)} direct, ${int(m.ind)} with suppliers · ${fmt(m.gdp)} of GDP a year`},
    {t: 'Canada', a: bets.length ? `${m.r0}th → ${m.r1}th in complexity` : 'Complexity rank ' + m.r0 + 'th', b: `${fmt(m.adv)} of adversary imports addressed · ${m.unl.length} products a step closer`},
    {t: 'People', a: int(m.eng) + ' engineers', b: `${int(m.tech)} technicians · ${RULE.certE} months to certify (${RULE.certEsim} with simulation) · about ${int(m.entryLost)} entry hires a year lost to the AI entry gap`},
  ];
  const RH = 96, H = narrow ? 4 * RH + 10 : 120, cw = narrow ? W : W / 4;
  let h = '';
  cols.forEach((c, i) => {
    const x = narrow ? 0 : i * cw, y = narrow ? i * RH : 0;
    if (!narrow && i < 3) h += `<path d="M${x + cw - 26},${54} L${x + cw - 6},${54}" stroke="${BLUE}" stroke-width="2" marker-end="url(#ar)"/>`;
    h += `<text class="cap" x="${x}" y="${y + 16}">${c.t.toUpperCase()}</text>
      <text x="${x}" y="${y + 44}" font-size="${narrow ? 21 : Math.min(24, cw / 11)}" font-weight="700" fill="${bets.length ? BLUE : GREY}">${esc(c.a)}</text>
      ${wrapText(c.b, x, y + 64, narrow ? W : cw - 30, 12.5)}`;
  });
  svg.attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).html(`<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="${BLUE}"/></marker></defs>` + h);
}
function wrapText(s, x, y, w, fs) {
  const words = s.split(' '), lines = []; let cur = '';
  const per = Math.max(12, Math.floor(w / (fs * 0.53)));
  for (const wd of words) { if ((cur + ' ' + wd).trim().length > per) { lines.push(cur.trim()); cur = wd; } else cur += ' ' + wd; }
  if (cur.trim()) lines.push(cur.trim());
  return lines.slice(0, 3).map((l, i) => `<text x="${x}" y="${y + i * (fs + 4)}" font-size="${fs}" fill="#4D4D4D">${esc(l)}</text>`).join('');
}
function drawLadder(m) {
  const svg = d3.select('#ladder'), W = svg.node().clientWidth || 900;
  const peers = (W < 640 ? ['JPN', 'KOR', 'DEU', 'USA', 'CHN', 'MEX', 'IND', 'AUS', 'CAN'] : ['JPN', 'CHE', 'KOR', 'DEU', 'SWE', 'GBR', 'USA', 'FIN', 'FRA', 'ITA', 'CHN', 'ISR', 'MEX', 'NOR', 'IND', 'AUS', 'CAN']).filter(k => peerEci[k] != null);
  const H = 128, x = d3.scaleLinear().domain(d3.extent([...peers.map(k => peerEci[k]), m.after])).nice().range([30, W - 30]);
  let h = `<text class="cap" x="30" y="14">${W < 640 ? 'COMPLEXITY, 2024 (ATLAS)' : 'ECONOMIC COMPLEXITY, 2024 (ATLAS INDEX) · PEERS IN GREY'}</text><line x1="30" x2="${W - 30}" y1="66" y2="66" stroke="${LINE}"/>`;
  const placed = [];
  for (const k of peers.filter(k => k !== 'CAN')) {
    const xx = x(peerEci[k]); const nm0 = CX.countries[k].n.replace('United States of America', 'United States').replace('United Kingdom', 'UK').replace('Republic of Korea', 'Korea'); const hw = nm0.length * 3.4 + 6;
    const rows = [50, 94, 36, 108]; let row = rows.find(r => !placed.some(q => q.r === r && Math.abs(q.x - xx) < q.hw + hw)) || 36; placed.push({x: xx, r: row, hw}); const up = row;
    h += `<circle cx="${xx}" cy="66" r="4.5" fill="${GREY}"/><text x="${xx}" y="${up}" text-anchor="middle" font-size="11.5" fill="#4D4D4D">${esc(CX.countries[k].n.replace('United States of America', 'United States').replace('United Kingdom', 'UK').replace('Republic of Korea', 'Korea'))}</text>`;
  }
  const a = x(m.now), b = x(m.after);
  if (bets.length && Math.abs(b - a) > 2) h += `<path d="M${a},66 L${b - 6},66" stroke="${BLUE}" stroke-width="3" marker-end="url(#ar2)"/>`;
  h += `<circle cx="${a}" cy="66" r="6" fill="#fff" stroke="${BLUE}" stroke-width="2"/><text x="${Math.max(140, Math.min(W - 140, bets.length ? (a + b) / 2 : a))}" y="126" text-anchor="middle" font-size="12.5" font-weight="600" fill="${BLUE}">Canada ${m.r0}th${bets.length ? ` today → ${m.r1}th with the bet` : ''}</text>`;
  if (bets.length) h += `<circle cx="${b}" cy="66" r="6" fill="${BLUE}"/>`;
  svg.attr('viewBox', `0 0 ${W} ${H + 8}`).attr('height', H + 8).html(`<defs><marker id="ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="${BLUE}"/></marker></defs>` + h);
}

// ---------- people ----------
function drawGap() {
  if (!BR) return;
  const wf = BR.workforce, cs = wf.cases[wfCase], yrs = wf.years, svg = d3.select('#gap'), W = svg.node().clientWidth || 900;
  const m = bets.length ? betModel() : null, extra = m ? m.jobs : 0;
  const sens = wf.sensitivity.find(s => s.setting === '0.5 times' && s.lever.startsWith('Experienced'));
  const g30 = cs.gap[1][yrs.indexOf(2030)], lo = cs.gap[0][yrs.indexOf(2030)], hi = cs.gap[2][yrs.indexOf(2030)];
  $('ptitle').textContent = `People are traded too: the launch workforce is ${int(g30)} people short in 2030 (range ${int(lo)} to ${int(hi)}), and halving experienced and immigrant hires makes it ${int(sens[wfCase][1])}`;
  $('plead').innerHTML = `Every product in the bet needs people as well as parts. Canada imports skills the way it imports bearings: the model rests on experienced and immigrant hires, and early-career hiring in AI-exposed jobs is falling (Brynjolfsson, Chandar and Chen: entry-level employment in exposed occupations down <em>${pct(BR.canaries.entry_gap[1])}</em> against less-exposed work, central case). That costs the launch workforce about <em>${BR.canaries.entry_hires_lost_yr[1]}</em> entry hires a year (${BR.canaries.entry_hires_lost_yr[0]} to ${BR.canaries.entry_hires_lost_yr[2]}). Simulation-based training at half of all hours cuts engineer certification from 48 to 43 months.
    <span style="display:inline-flex;gap:6px;margin-left:6px"><button class="act ${wfCase === 'acc' ? '' : 'sec'}" data-case="acc" style="min-height:36px;padding:4px 10px">2030 first flight</button><button class="act ${wfCase === 'dft' ? '' : 'sec'}" data-case="dft" style="min-height:36px;padding:4px 10px">2034 first flight</button></span>`;
  $('plead').querySelectorAll('[data-case]').forEach(b => b.onclick = () => { wfCase = b.dataset.case; drawGap(); });
  const H = Math.max(240, Math.min(320, W * 0.32)), L = 56, R = W < 600 ? 20 : 170, T = 16, Bm = 30;
  const x = d3.scaleLinear().domain([yrs[0], yrs[yrs.length - 1]]).range([L, W - R]);
  const dem = cs.demand.map((v, i) => v + (extra && yrs[i] >= 2028 ? extra * Math.min(1, (yrs[i] - 2027) / 4) : 0));
  const y = d3.scaleLinear().domain([Math.min(...cs.supply) * 0.9, Math.max(...dem) * 1.04]).nice().range([H - Bm, T]);
  const line = a => a.map((v, i) => `${i ? 'L' : 'M'}${x(yrs[i]).toFixed(1)},${y(v).toFixed(1)}`).join('');
  let area = '';
  for (let i = 0; i < yrs.length - 1; i++) {
    const d0 = cs.demand[i], s0 = cs.supply[i], d1 = cs.demand[i + 1], s1 = cs.supply[i + 1];
    if (d0 > s0 || d1 > s1) area += `<path d="M${x(yrs[i])},${y(Math.max(d0, s0))} L${x(yrs[i + 1])},${y(Math.max(d1, s1))} L${x(yrs[i + 1])},${y(s1)} L${x(yrs[i])},${y(s0)}Z" fill="${NECK}" fill-opacity=".22"/>`;
  }
  let h = y.ticks(4).map(t => `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" stroke="#F0F0F0"/><text x="${L - 6}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="#4D4D4D" font-family="IBM Plex Mono">${int(t)}</text>`).join('');
  h += yrs.filter((v, i) => i % 2 === 0 || W > 700).map(v => `<text x="${x(v)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#4D4D4D">${v}</text>`).join('');
  h += area + `<path d="${line(cs.supply)}" fill="none" stroke="${GREY}" stroke-width="2"/><path d="${line(cs.demand)}" fill="none" stroke="${BLUE}" stroke-width="2.5"/>`;
  if (extra) h += `<path d="${line(dem)}" fill="none" stroke="${BLUE}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  const lx = x(yrs[yrs.length - 1]) + 8, last = yrs.length - 1;
  if (R > 100) {
    h += `<text x="${lx}" y="${y(cs.demand[last]) - 4}" font-size="12.5" font-weight="600" fill="${BLUE}">People needed</text><text x="${lx}" y="${y(cs.supply[last]) + 14}" font-size="12.5" fill="#4D4D4D">People supplied</text>`;
    if (extra) h += `<text x="${lx}" y="${y(dem[last]) - 18}" font-size="12" fill="${BLUE}">+ this bet (${int(extra)})</text>`;
  }
  const i30 = yrs.indexOf(2030);
  h += `<line x1="${x(2030)}" x2="${x(2030)}" y1="${y(cs.demand[i30])}" y2="${y(cs.supply[i30])}" stroke="${NECK}" stroke-width="2"/><text x="${x(2030) + 6}" y="${(y(cs.demand[i30]) + y(cs.supply[i30])) / 2 + 4}" font-size="12.5" font-weight="600" fill="${NECK}">${int(g30)} short</text>`;
  svg.attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).html(h);
  $('pbasis').textContent = `Element Ventures launch workforce model, 17 Dec 2026: Rocks to Rockets 50 organisations, modelled (tier S), median with 10th to 90th percentile. ${extra ? 'Dashed line adds the bet\'s direct jobs, ramped from 2028 to 2031. ' : ''}Canaries transfer: central entry gap 13% on the 72.5% of roles that are AI-exposed (approved 16 Dec 2026).`;
}

// ---------- complexity rank over time ----------
function drawRanks() {
  if (!BR) return;
  const svg = d3.select('#ranks'), W = svg.node().clientWidth || 900;
  const ks = ['CAN', 'USA', 'DEU', 'JPN', 'KOR', 'GBR', 'FRA', 'SWE', 'AUS', 'NOR', 'CHN', 'MEX', 'ISR'].filter(k => BR.ranks[k]);
  const yrs = Object.keys(BR.ranks.CAN).map(Number).sort();
  const r = BR.ranks.CAN;
  $('rtitle').textContent = `Canada slipped ${r[yrs[yrs.length - 1]][0] - r[yrs[0]][0]} places in complexity between 2000 and 2024 while Korea, China and Israel climbed`;
  $('rlead').innerHTML = `Rank among the ${r[2024][1]} countries the Atlas ranks. Complexity predicts income growth: countries that make more, and harder, things grow faster. The space bills are one of the few places where Canada has buyers, programmes and money lined up behind high-complexity products at once.`;
  const H = 300, L = 40, R = W < 600 ? 92 : 120, T = 14, Bm = 26;
  const x = d3.scaleLinear().domain([yrs[0], yrs[yrs.length - 1]]).range([L, W - R]);
  const maxR = d3.max(ks, k => d3.max(yrs, y => (BR.ranks[k][y] || [0])[0]));
  const y = d3.scaleLinear().domain([1, maxR + 2]).range([T, H - Bm]);
  let h = [1, 10, 20, 30, 40, 50, 60].filter(v => v <= maxR + 2).map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#F0F0F0"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#4D4D4D" font-family="IBM Plex Mono">${v}</text>`).join('');
  h += yrs.filter((v, i) => i % 2 === 0).map(v => `<text x="${x(v)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#4D4D4D">${v}</text>`).join('');
  const labs = [];
  for (const k of ks.filter(k => k !== 'CAN').concat(['CAN'])) {
    const pts = yrs.filter(yy => BR.ranks[k][yy]).map(yy => [x(yy), y(BR.ranks[k][yy][0])]);
    const can = k === 'CAN';
    h += `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('')}" fill="none" stroke="${can ? BLUE : '#C8C8C8'}" stroke-width="${can ? 3 : 1.3}"/>`;
    const lp = pts[pts.length - 1];
    const nm = CX.countries[k].n.replace('United States of America', 'United States').replace('United Kingdom', 'UK').replace('Republic of Korea', 'Korea').replace('United States', W < 600 ? 'US' : 'United States');
    labs.push({k, can, x: lp[0] + 6, y0: lp[1] + 4, t: `${nm} ${BR.ranks[k][yrs[yrs.length - 1]][0]}`});
  }
  labs.sort((a, b) => a.y0 - b.y0);
  labs.forEach((l, i) => { l.y = Math.max(l.y0, i ? labs[i - 1].y + 12.5 : T); });
  for (let i = labs.length - 1; i >= 0; i--) { const lim = i < labs.length - 1 ? labs[i + 1].y - 12.5 : H - Bm; if (labs[i].y > lim) labs[i].y = lim; }
  for (const l of labs) h += `<text x="${l.x}" y="${l.y}" font-size="${l.can ? 13 : 11.5}" font-weight="${l.can ? 700 : 400}" fill="${l.can ? BLUE : '#4D4D4D'}">${esc(l.t)}</text>`;
  h += `<text x="${x(yrs[0])}" y="${y(r[yrs[0]][0]) - 8}" font-size="12.5" font-weight="600" fill="${BLUE}">${r[yrs[0]][0]}th</text>`;
  svg.attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).html(h);
}

// ---------- ledger ----------
$('propose').onclick = () => {
  if (!bets.length) { $('ledger').innerHTML = '<div>Add at least one product to the bet first.</div>' + ledgerHtml(); return; }
  const m = betModel();
  ledger.unshift({t: new Date().toLocaleString('en-CA'), s: `${seat.act} · ${bets.map(c => P(c).n).join(', ')} · ${fmt(m.out)} a year of output, ${m.r0}th → ${m.r1}th in complexity · proposed by ${seat.n} seat; ${seat.appr.replace('Approver: ', 'awaiting ')}`});
  $('ledger').innerHTML = ledgerHtml();
};
const ledgerHtml = () => ledger.map(l => `<div><span class="num">${esc(l.t)}</span> · ${esc(l.s)}</div>`).join('');

// ---------- search ----------
const q = $('q'), hits = $('hits');
q.addEventListener('input', () => {
  const t = q.value.trim().toLowerCase(); if (!t || !CX) { hits.style.display = 'none'; return; }
  const res = [];
  for (const c of CX.codes) { const p = P(c); if (p.n.toLowerCase().includes(t) || c.startsWith(t)) res.push({c, a: p.n, b: 'Product · HS ' + c + (p.ca.m ? ' · Canada competitive' : '')}); }
  for (const [c, b] of Object.entries(BR.hs4)) for (const l of b.lines) if (l.name.toLowerCase().includes(t)) res.push({c, a: l.name, b: TW.bills[l.bill].name + ' line · ' + P(c).n});
  hits.innerHTML = res.slice(0, 30).map(r => `<button data-c="${r.c}">${esc(r.a)}<small>${esc(r.b)}</small></button>`).join('') || '<div style="padding:10px;color:#4D4D4D">No match</div>';
  hits.style.display = 'block';
  hits.querySelectorAll('button').forEach(b => b.onclick = () => { hits.style.display = 'none'; q.value = ''; go(b.dataset.c); });
});
q.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = hits.querySelector('button'); if (b) b.click(); } if (e.key === 'Escape') hits.style.display = 'none'; });
document.addEventListener('click', e => { if (!hits.contains(e.target) && e.target !== q) hits.style.display = 'none'; });
addEventListener('claude:export', e => { if (!CX) return; e.detail.setRows('#space', CX.codes.map(c => ({'HS code': c, 'Product': P(c).n, 'Complexity (PCI)': P(c).pci, 'Canada RCA': P(c).ca.rca, 'Distance': P(c).ca.d, 'Exports needed for advantage (C$M)': P(c).ca.need, 'In the bills': B(c) && B(c).lines.length ? 'yes' : ''}))); });
}
