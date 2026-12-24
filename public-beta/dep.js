/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Dependencies: raw material to part to subsystem to vehicle to mission, on the costed bills. Leads the page of every organization.
window.DEP = { bill: null, sub: null, sel: null, pg: 0, own: false, for: null };
(function () {
  const RAW = /\b(powder|bar|forging stock|billet|feedstock|sheet|plate|steels?|helium|propellants|kerosene|liquid oxygen|blanks|resin)\b/i;
  const MISSION = { mlv: 'Carry the ESCP-P satellite to medium Earth orbit, 2030', escpp: 'Polar communications for the Canadian Armed Forces', tundra: 'Small payloads to orbit', wayfinder: 'A small satellite in service' };
  const BN = { mlv: 'Medium-lift vehicle', escpp: 'ESCP-P satellite', tundra: 'Light launcher', wayfinder: 'Small satellite' };
  const m = v => 'C$' + (v >= 1000 ? (v / 1000).toFixed(2) + 'B' : v >= 10 ? Math.round(v) + 'M' : v.toFixed(1) + 'M'), sum = a => a.reduce((x, r) => x + r.annual, 0);
  const co = l => (l.cd || []).filter(c => c[2] === 'company'), ca = l => co(l).filter(c => c[1] === 'ca'), clean = s => s.replace(/ \((TP|SAT|LV)-.*?\)/g, '').replace(/ \(shared design.*?\)/, '');
  const up = l => { const a = []; for (let p = ENG.byId[l.p]; p; p = ENG.byId[p.p]) a.push(p); return a; };
  // a link is weak when a rule is open on it and there is no second organization, or none in Canada, to make it
  const lone = r => co(r.l).length < 2, away = r => !ca(r.l).length, weak = r => !r.cleared && (lone(r) || away(r));
  // which parts a raw material is typically made into, so a line on the map means something
  const FIT = [[/nickel alloy powder/i, /volute|manifold|gas generator (injector|chamber)|heat exchanger/i], [/nickel alloy bar/i, /blisk|nozzle ring|shaft/i], [/titanium/i, /fuel (inducer|impeller)/i], [/ceramic/i, /bearings/i], [/steels/i, /shaft|bearings|fasteners|ducts|valve/i], [/copper/i, /chamber liner|main injector|thrust chamber/i], [/aluminium.*(sheet|plate)/i, /barrel|dome|intertank|tank/i], [/carbon fibre/i, /fairing|interstage/i], [/helium/i, /pressure|regulator|purge/i], [/oxygen|kerosene|propellant/i, /fuelling|loading/i]];
  const fits = (mat, l) => { const f = FIT.find(z => z[0].test(mat)); return !!f && f[1].test(l.n); };
  const cache = {};
  function chain(b) {
    if (cache[b]) return cache[b];
    const R = ENG.runs.filter(r => r.bill.id === b), S = {}, M = {}, P = [];
    R.forEach(r => { const u = up(r.l).reverse(), s = u[Math.min(3, u.length - 1)]; (S[s.id] = S[s.id] || { l: s, R: [] }).R.push(r); if (RAW.test(r.l.n) && r.l.kind !== 'service') { const k = clean(r.l.n).toLowerCase(); (M[k] = M[k] || { k, n: clean(r.l.n), R: [], s: new Set() }).R.push(r); M[k].s.add(s.id); } else P.push({ r, s: s.id }); });
    return (cache[b] = { R, M: Object.values(M), P, S: Object.values(S), top: ENG.byId[b] || R[0] && up(R[0].l).pop() });
  }
  // the lines an organization sits on: named on the bill, reached by its programmes, or placed by what it makes on the registry
  const memo = {};
  // the lines that match what the registry says it makes or could supply
  function makes(i) { const ws = t => t.toLowerCase().replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).filter(y => y.length > 3), w = REG.l.filter(l => l[0] === i && /supplies|could_supply|feeds/.test(l[2])).map(l => REG.o[l[1]]).filter(x => /part|chain role|service|material|system/.test(x.t)), hit = new Set();
    w.forEach(x => { const code = (x.n.match(/TP-\d{3}/) || [])[0], t = ws(x.n); ENG.runs.forEach(r => { const hay = r.l.n.toLowerCase(), pa = (up(r.l)[0] || { n: '' }).n.toLowerCase(); if (code && (r.l.n.includes(code) || (/[1-9]00$/.test(code) && r.l.n.includes(code.slice(0, 4))) || up(r.l).slice(0, 2).some(p => p.n.includes(code)))) hit.add(r); else if (t.length && (t.every(y => hay.includes(y)) || (t.length > 1 && t.every(y => pa.includes(y))))) hit.add(r); }); }); return [...hit]; }
  window.depMakes = makes;
  function place(i) {
    if (memo[i]) return memo[i];
    const o = REG.o[i], K = ORGX.key; let L = [], how = 'named on';
    if (o.t === 'government body') { L = reachOf(i).L; how = 'reached by its programmes on'; } else {
      const ks = [o.n].concat(o.al || []).map(K); L = ENG.runs.filter(r => (r.l.cd || []).some(c => { const k = K(c[0]); return ks.some(x => x === k || x.startsWith(k + ' ') || k.startsWith(x + ' ')); }));
      if (!L.length) { L = makes(i); how = 'placed by what it makes on'; }
    }
    return (memo[i] = { L, how, set: new Set(L.map(r => r.l.id)) });
  }
  const start = i => { if (DEP.for === REG.o[i].id) return; const L = place(i).L, by = {}; L.forEach(r => by[r.bill.id] = (by[r.bill.id] || 0) + r.annual); Object.assign(DEP, { for: REG.o[i].id, bill: Object.keys(by).sort((a, b) => by[b] - by[a])[0] || 'mlv', sub: null, sel: null, pg: 0, own: false }); };
  const cut = (s, w) => { if (s.length <= w) return [s]; const c = s.lastIndexOf(' ', w), a = s.slice(0, c > 0 ? c : w), b = s.slice(a.length).trim(); return [a, b.length > w ? b.slice(0, w - 1).trim() + '…' : b]; };
  const lineCol = k => C[k] && k !== 'un' ? C[k] : '#B3B3B3';

  window.depPane = function (i) {
    start(i); const o = REG.o[i], pl = place(i), D = chain(DEP.bill), own = r => pl.set.has(r.l.id), H = Math.max(660, Math.min(1060, (parseFloat(scr.style.height) || 900) - 252)), W = 1040;
    const X = [96, 316, 566, 780, 950], sv = s => sum(s.R.filter(weak));
    let S = D.S.slice().sort((a, b) => (b.R.some(own) - a.R.some(own)) || sv(b) - sv(a) || sum(b.R) - sum(a.R)).slice(0, 10); if (DEP.sub && !S.some(s => s.l.id === DEP.sub)) S = S.slice(0, 9).concat(D.S.filter(s => s.l.id === DEP.sub));
    const so = Object.fromEntries(S.map((s, k) => [s.l.id, k]));
    let pool = D.P.filter(p => (DEP.sub ? p.s === DEP.sub : p.s in so) && (!DEP.own || own(p.r))); if (DEP.own && !pool.length) { pool = D.P.filter(p => p.s in so); }
    pool.sort((a, b) => own(b.r) - own(a.r) || weak(b.r) - weak(a.r) || b.r.annual - a.r.annual);
    const n = 12, pages = Math.ceil(pool.length / n); if (DEP.pg >= pages) DEP.pg = 0;
    const P = pool.slice(DEP.pg * n, DEP.pg * n + n).sort((a, b) => so[a.s] - so[b.s]);
    let Ms = D.M.filter(x => DEP.sub ? x.s.has(DEP.sub) : [...x.s].some(s => s in so)); const at = x => Math.min(...[...x.s].map(s => so[s] ?? 99));
    Ms = Ms.sort((a, b) => b.R.some(weak) - a.R.some(weak) || sum(b.R) - sum(a.R)).slice(0, 11).sort((a, b) => at(a) - at(b));
    const ys = c => k => 40 + (H - 60) * (c === 1 ? .5 : (k + .5) / c), ym = ys(Ms.length), yp = ys(P.length), yv = ys(S.length), mid = 40 + (H - 60) / 2;
    const sel = DEP.sel && ENG.byId[DEP.sel], ps = sel && P.find(p => p.r.l.id === sel.id), ms = sel && Ms.find(x => x.R.some(r => r.l.id === sel.id)), hot = ps ? new Set([ps.s]) : ms ? ms.s : null;
    const mxE = Math.max(sum(D.R), 1), e = (a, b, c, d, red, on, dim, v) => { // a band as wide as the yearly spending it carries, pale until it matters
      const w = red || on ? 2 : 1.3; const q = `M${a} ${b}C${(a + c) / 2} ${b} ${(a + c) / 2} ${d} ${c} ${d}`; return `<path d="${q}" fill="none" stroke="${red ? '#051C2C' : on ? '#051C2C' : '#B3B3B3'}" stroke-width="${w.toFixed(1)}" opacity="${dim ? .15 : 1}"/>` + (red && !dim && window.pulse ? pulse(q, '#051C2C', 2.6, ((b * 7) % 23) / 10, 2.4) : ''); };
    let l = '', g = '';
    Ms.forEach((x, k) => { const kids = P.filter(p => x.s.has(p.s) && fits(x.n, p.r.l)), red = x.R.some(weak), mine = x.R.some(own), dim = sel && x !== ms && !(ps && kids.includes(ps));
      if (kids.length) kids.forEach(p => { l += e(X[0] + 12, ym(k), X[1] - 13, yp(P.indexOf(p)), red && (!ps || p === ps) && (kids.length < 4 || ms === x || ps), mine, dim || (ps && p !== ps), p.r.annual * .25); }); else [...x.s].filter(s => s in so).forEach(s => { l += e(X[0] + 12, ym(k), X[2] - 14, yv(so[s]), red, mine, dim, sum(x.R) / x.s.size); });
      g += node(X[0], ym(k), lineCol(x.R[0].l.k), 'material', 24, x.n, 'l', red, mine, dim, `data-dep="${x.R[0].l.id}"`, x.n + ', raw material. Lines go to the parts it is typically made into'); });
    P.forEach((p, k) => { const red = weak(p.r), mine = own(p.r), dim = sel && p !== ps && !(ms && ms.s.has(p.s) && fits(ms.n, p.r.l)); l += e(X[1] + 12, yp(k), X[2] - 14, yv(so[p.s]), red, mine, dim, p.r.annual); g += node(X[1], yp(k), lineCol(p.r.l.k), p.r.l.kind === 'service' ? 'rule' : 'part', 25, clean(p.r.l.n), 'b', red, mine, dim, `data-dep="${p.r.l.id}"`, clean(p.r.l.n)); });
    S.forEach((s, k) => { const red = sv(s) > 0, mine = s.R.some(own), dim = (hot && !hot.has(s.l.id)) || (DEP.sub && !hot && DEP.sub !== s.l.id); l += e(X[2] + 14, yv(k), X[3] - 26, mid, red, mine, dim, sum(s.R)); g += node(X[2], yv(k), '#051C2C', 'system', 28, s.l.n, 'b', red, mine, dim, `data-dep-sub="${s.l.id}"`, `${s.l.n}: ${s.R.filter(weak).length} weak links, click to open its parts`); });
    l += e(X[3] + 26, mid, X[4] - 24, mid, D.R.some(weak), 1, 0, sum(D.R));
    g += `<g data-inst-pick="instance" data-inst-k="${DEP.bill}" style="cursor:pointer"><title>Open the ${BN[DEP.bill]}</title>${N(X[3], mid, { col: '#051C2C', i: 'system', s: 52, t: cut(BN[DEP.bill], 16), fs: 13 })}</g><g data-go="home" style="cursor:pointer"><title>Open the objective</title>${N(X[4], mid, { c: 'ca', i: 'mission', s: 46, halo: 1, t: cut3(MISSION[DEP.bill], 17), fs: 12.5 })}</g>`;
    const hd = ['Raw material', 'Part or service', 'Subsystem', 'Vehicle', 'Mission'].map((t, k) => `<text x="${X[k]}" y="18" text-anchor="middle" font-size="12.5" font-weight="600" fill="#3E4A52">${t}</text>${k ? `<path d="M${(X[k - 1] + X[k]) / 2 - 5} 10l5 4l-5 4" fill="none" stroke="#B3B3B3" stroke-width="1.4"/>` : ''}`).join('');
    const pill = (at, t, on) => `<span class="pill" ${at} role="button" style="cursor:pointer;${on ? 'background:#E2DED3;color:#051C2C;border-color:#051C2C' : 'color:#051C2C;font-weight:600'}">${t}</span>`;
    return `<div class="ph" style="height:auto;padding-top:8px;padding-bottom:8px;gap:7px;flex-wrap:wrap"><span class="h" style="white-space:nowrap">Dependencies</span>${Object.keys(BN).map(b => pill(`data-dep-bill="${b}"`, BN[b], b === DEP.bill)).join('')}<span style="flex:1"></span>${pl.L.some(r => r.bill.id === DEP.bill) ? pill('data-dep-own', 'Only its links', DEP.own) : ''}${o.t === 'government body' ? pill('data-org-hop="3"', 'Its money') : ''}${pill('data-org-hop="2"', 'Related')}${pill('data-org-hop="1"', 'Facts')}</div>
     <svg data-dep-map width="${W}" height="${H}" style="display:block">${hd}${l}${g}</svg>
     <div data-keep style="display:flex;align-items:center;gap:16px;padding:9px 18px;border-top:1px solid #ECE9E1;font-size:12.5px;color:#3E4A52"><span><b style="color:#051C2C">Navy:</b> no second source, or none in Canada</span><span><b style="color:#051C2C">Ring:</b> where ${esc(short(o))} sits</span><span style="flex:1;text-align:right;color:#8A8A8A;font-size:11.5px">${window.STYLE_CREDIT || ''}</span>${DEP.sub ? pill('data-dep-sub=""', 'All subsystems') : ''}${pages > 1 ? pill('data-dep-pg', `Next ${Math.min(n, pool.length - ((DEP.pg + 1) % pages) * n)} of ${pool.length} parts`) : ''}</div>`;
  };
  const short = o => (o.al || [])[0] && o.t === 'government body' ? o.al[0] : o.n.replace(/ \(.*?\)/g, '');
  const cut3 = (s, w) => { const out = []; let c = ''; s.split(' ').forEach(x => { if ((c + ' ' + x).trim().length > w) { out.push(c); c = x; } else c = (c + ' ' + x).trim(); }); out.push(c); return out; };
  function node(x, y, col, ic, s, t, side, red, mine, dim, at, tip) {
    const L = cut(t, side === 'l' ? 24 : 27), below = L.map((z, k) => `<text x="${x}" y="${y + s / 2 + 13 + k * 13}" text-anchor="middle" font-size="11.5" font-weight="${red || mine ? 600 : 500}" fill="${red ? '#051C2C' : '#051C2C'}" paint-order="stroke" stroke="#fff" stroke-width="3.5">${esc(z)}</text>`).join('');
    return `<g ${at} style="cursor:pointer"${dim ? ' opacity=".22"' : ''}><title>${esc(tip)}</title>${mine ? `<circle cx="${x}" cy="${y}" r="${s / 2 + 4.5}" fill="#fff" stroke="#051C2C" stroke-width="2.2"/>` : ''}${N(x, y, { col: red ? '#051C2C' : col, i: ic, s, t: [], fs: 11 })}${below}</g>`;
  }

  // the reading beside the map: resilience (what stops, who else) and competitiveness (cost now against the cost that wins)
  window.depRead = function (i) {
    start(i); const D = chain(DEP.bill), o = REG.o[i], pl = place(i), B = PD.bills[DEP.bill], r = DEP.sel && ENG.runs.find(x => x.l.id === DEP.sel), W = 368;
    const bar = (y, t, v, mx, col, lab) => `<text x="0" y="${y}" font-size="12.5" fill="#051C2C">${t}</text><rect x="0" y="${y + 6}" width="${Math.max(3, (W - 74) * v / mx)}" height="13" rx="3" fill="${col}"/><text x="${Math.max(3, (W - 74) * v / mx) + 7}" y="${y + 17}" font-size="12.5" font-weight="600" fill="${col === '#051C2C' ? col : '#051C2C'}">${lab}</text>`;
    const wrap = (h, b) => `<div data-keep data-dep-read style="padding:12px 16px;border-bottom:1px solid #ECE9E1"><div class="lab" style="margin-bottom:6px">${h}</div>${b}</div>`, P = v => (v < 10 ? v.toFixed(v < 1 ? 2 : 1) : v.toLocaleString('en-CA', { maximumFractionDigits: 0 }));
    const drop = Math.round(100 * (1 - B.target / B.top)), unit = B.tl.replace('C$M ', '');
    if (!r) {
      const w = D.R.filter(weak), a = D.R.filter(away), one = D.R.filter(lone), tot = sum(D.R), mine = pl.L.filter(x => x.bill.id === DEP.bill);
      return wrap('RESILIENCE', `<div style="font-size:14.5px;line-height:1.4;color:#051C2C"><b style="color:#051C2C">${w.length} of ${D.R.length} links</b> on the ${BN[DEP.bill]} would break with no ready replacement.</div><svg width="${W}" height="124" style="display:block;margin-top:8px">${bar(12, 'No Canadian source', sum(a), tot, '#051C2C', m(sum(a)) + '/yr')}${bar(54, 'One source or none', sum(one), tot, '#051C2C', m(sum(one)) + '/yr')}${bar(96, 'All parts and services', tot, tot * 1.12, '#B3B3B3', m(tot) + '/yr')}</svg>${mine.length ? `<div style="font-size:13px;color:#3E4A52;margin-top:6px">${esc(short(o))} is ${pl.how} <b style="color:#051C2C">${mine.length} link${mine.length > 1 ? 's' : ''}</b>${mine.some(weak) ? `, <b style="color:#051C2C">${mine.filter(weak).length} weak</b>` : ''}.</div>` : ''}`)
        + wrap('GLOBAL COMPETITIVENESS', `<div style="font-size:14.5px;line-height:1.4;color:#051C2C">Cost must fall <b style="color:#051C2C">${drop}%</b> to win against the world price.</div><svg width="${W}" height="82" style="display:block;margin-top:8px">${bar(12, 'Built in Canada today, ' + unit, B.top, B.top * 1.12, '#051C2C', 'C$' + P(B.top) + 'M')}${bar(54, 'Price that wins, ' + unit, B.target, B.top * 1.12, '#051C2C', 'C$' + P(B.target) + 'M')}</svg><div style="font-size:12.5px;color:#3E4A52;margin-top:4px">Click any link to see what stops without it.</div>`);
    }
    const u = up(r.l), l = r.l, cs = co(l), k = ca(l), ld = window.LEAD && LEAD.by[l.id], oid = c => { const kk = ORGX.key(c[0]), z = REG.o.find(q => ORGX.org(q) && (ORGX.key(q.n) === kk || ORGX.key(q.n).startsWith(kk + ' '))); return z && z.id; }, steps = [clean(l.n)].concat(u.slice(0, -1).filter((x, q) => q < 2).map(x => x.n), [BN[DEP.bill], MISSION[DEP.bill]]);
    return wrap('IF THIS LINK GOES', `<div style="font-size:15px;font-weight:600;line-height:1.3;color:${weak(r) ? '#051C2C' : '#051C2C'}">${esc(clean(l.n))}</div><svg width="${W}" height="${steps.length * 30 + 4}" style="display:block;margin-top:6px">${steps.map((s, q) => `${q < steps.length - 1 ? `<path d="M8 ${q * 30 + 19}v18" stroke="${weak(r) ? '#051C2C' : '#B3B3B3'}" stroke-width="2"/>` : ''}<circle cx="8" cy="${q * 30 + 12}" r="6" fill="${weak(r) ? '#E2DED3' : '#051C2C'}"/><text x="24" y="${q * 30 + 16}" font-size="12.5" fill="#051C2C">${esc(s.length > 50 ? s.slice(0, 49) + '…' : s)}</text>`).join('')}</svg><div style="font-size:13px;color:#3E4A52;margin-top:4px"><b style="color:#051C2C">${m(r.annual)} a year</b> stops${ld && ld.lead ? `, and a replacement takes about <b style="color:#051C2C">${Math.round(ld.lead)} month${Math.round(ld.lead) === 1 ? '' : 's'}</b>` : ''}.</div>`)
      + wrap(cs.length < 2 ? 'NO SECOND SOURCE' : 'SECOND SOURCE', `<div style="font-size:13.5px;color:#051C2C;margin-bottom:6px"><b>${k.length}</b> in Canada, <b>${cs.length - k.length}</b> elsewhere on record</div>${window.routesBox ? routesBox(l, 2, 1) : cs.slice(0, 7).map(c => { const id = oid(c); return `<div ${id ? `data-obj="${esc(id)}" role="button"` : ''} style="display:flex;align-items:center;gap:8px;padding:5px 0;font-size:13px;${id ? 'cursor:pointer;color:#051C2C;font-weight:600' : 'color:#051C2C'}"><span style="width:10px;height:10px;border-radius:50%;background:${lineCol(c[1])};flex:none"></span>${esc(c[0])}</div>`; }).join('')}`)
      + wrap('GLOBAL COMPETITIVENESS', `<svg width="${W}" height="82" style="display:block">${bar(12, 'Its cost today, ' + unit, l.m, l.m * 1.15, '#051C2C', 'C$' + P(l.m) + 'M')}${bar(54, `If it falls ${drop}% with the rest of the bill`, l.m * B.target / B.top, l.m * 1.15, '#051C2C', 'C$' + P(l.m * B.target / B.top) + 'M')}</svg>`)
      + `<div style="display:flex;gap:8px;padding:12px 16px;border-bottom:1px solid #ECE9E1"><span class="btn" data-case="${esc(l.id)}">${r.cleared ? 'Open this line' : 'Open the case'}</span><span class="btn gh" data-dep="">Whole chain</span></div>`;
  };
  window.depHas = i => { const o = REG.o[i]; return !!o && (o.t === 'government body' || o.t === 'company') && !!window.ORGX && (o.t === 'government body' || place(i).L.length > 0); };
  window.depPlace = place;
  // the raw materials that go into the parts an organization sits on, most urgent first
  window.depNeeds = L => { const out = {}; L.forEach(r => chain(r.bill.id).M.forEach(x => { if (!fits(x.n, r.l) || out[x.k]) return; const w = x.R.slice().sort((a, b) => a.cleared - b.cleared || b.annual - a.annual)[0]; out[x.k] = { n: x.n, part: r.l.n, r: w }; })); return Object.values(out).sort((a, b) => a.r.cleared - b.r.cleared || b.r.annual - a.r.annual); };

  // nothing picked yet: ways in, with a search at the centre
  const WAYS = [['Organizations', 'company', o => ORGX.org(o)], ['Parts', 'part', o => o.t === 'part'], ['Raw materials', 'material', o => o.t === 'material/input'], ['Programmes', 'money', o => o.t === 'programme'], ['Facilities', 'test', o => /facility/.test(o.t)], ['Bottlenecks', 'lock', o => o.t === 'bottleneck']];
  window.objStart = function () {
    window.LIVE = 1; const cx = 720, cy = 430, W6 = WAYS.map((w, k) => { const a = -Math.PI / 2 + k * Math.PI / 3; return [cx + Math.cos(a) * 330, cy + Math.sin(a) * 245, w, REG.o.filter(w[2]).length]; });
    const h = `${topbar('Galaxy')}<div style="position:absolute;left:0;right:0;top:78px;text-align:center"><b class="h" style="font-size:24px">Open anything on record</b><div data-keep style="font-size:15px;color:#3E4A52;margin-top:6px">Pick anything to see it from every side: who controls it, what it depends on, what depends on it, cost and risk.</div></div><svg width="1440" height="780" style="position:absolute;left:0;top:52px;display:block">${W6.map((w, k) => { const q = `M${cx} ${cy}L${w[0]} ${w[1]}`; return `<path d="${q}" stroke="#47657A" stroke-width="1.6"/>${window.pulse ? pulse(q, '#051C2C', 3, k * .4, 3) : ''}`; }).join('')}<g data-osearch role="button" style="cursor:pointer"><title>Search every record</title>${N(cx, cy, { c: 'ca', i: 'search', s: 84, halo: 1, t: ['Search by name'], fs: 16 })}</g>${W6.map(w => `<g data-ostart="${w[2][0]}" role="button" style="cursor:pointer"><title>Search ${w[2][0].toLowerCase()}</title>${N(w[0], w[1], { col: w[2][0] === 'Bottlenecks' ? '#051C2C' : '#051C2C', i: w[2][1], s: 54, t: [w[2][0], w[3].toLocaleString() + ' on record'], fs: 14 })}</g>`).join('')}</svg>${foot(12, 'Entity view', 'RFI 2.2(b) multi-tier mapping, Annex A Q3 confidence')}`;
    window.LIVE = 0; return h;
  };
  HOOKS.unshift((ev, q) => {
    let n; const R = () => { render(); return true; };
    if ((n = q('[data-dep-bill]'))) { Object.assign(DEP, { bill: n.dataset.depBill, sub: null, sel: null, pg: 0, own: false }); return R(); }
    if ((n = q('[data-dep-sub]'))) { const s = n.dataset.depSub; DEP.sub = DEP.sub === s ? null : s || null; DEP.sel = null; DEP.pg = 0; return R(); }
    if ((n = q('[data-dep]'))) { const s = n.dataset.dep; DEP.sel = DEP.sel === s ? null : s || null; return R(); }
    if (q('[data-dep-own]')) { DEP.own = !DEP.own; DEP.sel = null; DEP.pg = 0; return R(); }
    if (q('[data-dep-pg]')) { DEP.pg++; DEP.sel = null; return R(); }
    if ((n = q('[data-ostart]'))) { openSearch(); const w = WAYS.find(z => z[0] === n.dataset.ostart); window.OSTYPE = { n: w[0], f: w[2] }; ovi.dispatchEvent(new Event('input')); return true; }
    return false;
  });
})();
