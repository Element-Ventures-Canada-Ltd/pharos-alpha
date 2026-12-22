/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Timeline: money and risk by year, past to 2035, with the work underneath on the same years. Third Watchtower view, and a small one on every organization's page.
// Three kinds of money sit side by side and are never added together:
//   actual   = federal contracts on record (REG, each organization's largest awards)
//   forecast = named calls for proposals, value times chance (FCD.calls)
//   assumed  = what the 2030 launch would cost by year (capital gap model, 21 Dec 2026; adds up to CAP.spend)
(function () {
  const NAVY = '#051C2C', BLUE = '#051C2C', RED = '#8C1D2C', SLATE = '#4D4D4D', PALE = '#AEB8C4', NOW = 2026.97, FIRST = 2019, LAST = 2036;
  window.TL = { a: 2026, z: 2031, s: 2028, e: 2028, org: null, row: null };
  const Y0 = 2027, W = (id, n, bn, y) => ({ id, n, bn, y });
  // C$M by year from 2027. The medium-orbit additions sit in the vehicle (2028-30) and in flight test (2031)
  const WORK = [
    W('engine', 'Engine and turbopump', ['bn:turbopump-design-and-test'], [146.4, 353.6, 353.6, 146.4]),
    W('test', 'Engine and stage test complex', ['bn:engine-test'], [95, 190, 95]),
    W('supply', 'Canadian supply sources', ['bn:powders-and-forgings', 'bn:hot-section-metal-am', 'bn:cryogenic-bearings', 'bn:turbopump-seals'], [32.2, 77.8, 77.8, 32.2]),
    W('people', 'People: 1,400 crew trained', ['bn:skilled-workforce'], [13.4, 35, 43.3, 35, 13.4]),
    W('factory', 'Factory and hot-section cell', ['bn:hot-section-metal-am'], [0, 65.9, 159.1, 159.1, 65.9]),
    W('vehicle', 'Vehicle, avionics and software', [], [117.2, 362.8, 392.8, 177.2]),
    W('pad', 'Medium-lift pad and hall', [], [0, 87.5, 175, 87.5]),
    W('integration', 'Integration and flight test', [], [0, 73.2, 176.8, 176.8, 153.2]),
    W('ramp', 'Ramp to break-even', [], [0, 0, 0, 0, 100, 200, 100]),
    W('reserve', 'Management reserve', [], [60.6, 186.9, 221, 122.1, 49.9, 30, 15])];
  window.TLWORK = WORK;
  const BUY = [['3 CSD and DIA', '3 Canadian Space Division calls'], ['DRDC, IDEaS, BOREALIS', 'DRDC portfolio and IDEaS calls'], ['DIA and ADM(Mat)', 'Defence Investment Agency calls'], ['NORAD modernization', 'NORAD modernization calls'], [null, 'Other federal calls']];
  const MS = [['Gas-generator hot-fire', 2026.96], ['Prototype turbopump', 2027.99], ['Engine with turbopump', 2028.25], ['Suborbital test flight', 2028.5], ['Test stand above 1 MN', 2028.99], ['Crews trained, launch licence', 2029.9], ['Flight to medium Earth orbit', 2030.83]];
  const f0 = v => v >= 995 ? 'C$' + (v / 1000).toFixed(1) + 'B' : v >= 10 ? 'C$' + Math.round(v) + 'M' : v >= 1 ? 'C$' + v.toFixed(1) + 'M' : v > 0 ? 'C$' + Math.max(1, Math.round(v * 1000)) + 'K' : 'C$0', nm = s => s.replace(/ \(.*/, ''), at = q => Math.floor(q) + (Math.round((q % 1) * 10) - 0.5) / 4, qn = q => 'Q' + Math.round((q % 1) * 10) + ' ' + Math.floor(q);
  const wy = (w, y) => w.y[y - Y0] || 0, open = w => w.bn.length > 0;
  let AW = null, nb = null;
  const awards = () => { if (AW) return AW; const s = {}; AW = []; REG.o.forEach((o, i) => ((o.m && o.m.top) || []).forEach(r => { if (!/^\d{4}-\d{2}/.test(r[0])) return; const k = r.join('|'); if (s[k]) { s[k].o.push(i); return; } AW.push(s[k] = { t: +r[0].slice(0, 4) + (+r[0].slice(5, 7) - .5) / 12, y: +r[0].slice(0, 4), v: r[1] / 1e6, d: r[2] || '', o: [i] }); })); return AW; };
  const near = i => { if (!nb || nb.length !== REG.o.length) { nb = REG.o.map(() => []); REG.l.forEach(l => { nb[l[0]].push(l[1]); nb[l[1]].push(l[0]); }); } return nb[i]; };
  // what one organization has on this timeline: its own awards, the calls it runs, and the work whose bottleneck it is linked to
  const pick = id => {
    const i = id == null ? -1 : REG.o.findIndex(o => o.id === id); if (i < 0) return { i: -1, aw: awards(), calls: FCD.calls, work: WORK };
    const o = REG.o[i], b = new Set(); near(i).forEach(j => { if (REG.o[j].t === 'bottleneck') b.add(REG.o[j].id); else if (REG.o[j].t === 'part') near(j).forEach(k => { if (REG.o[k].t === 'bottleneck') b.add(REG.o[k].id); }); });
    const gov = o.t === 'government body', drdc = /DRDC|Defence R&D|IDEaS|BOREALIS/.test(o.n), dnd = !drdc && gov && /National Defence|DND/.test(o.n), who = drdc ? c => /DRDC/.test(c.b) : dnd ? () => true : gov && /Canadian Space Division/.test(o.n) ? c => /3 CSD/.test(c.b) : gov && /Defence Investment Agency/.test(o.n) ? c => /DIA/.test(c.b) : () => false;
    return { i, o, gov, drdc, aw: awards().filter(a => a.o.includes(i)), calls: FCD.calls.filter(who), work: gov ? [] : WORK.filter(w => w.bn.some(x => b.has(x)) || (w.id === 'pad' && /Maritime Launch|Spaceport Nova/.test(o.n))) };
  };
  const sums = (D, y) => { const w = D.work.reduce((a, x) => a + wy(x, y), 0), direct = D.work.filter(x => x.id !== 'reserve'), t = direct.reduce((a, x) => a + wy(x, y), 0); return { act: D.aw.filter(a => a.y === y).reduce((a, x) => a + x.v, 0), fc: D.calls.filter(c => Math.floor(c.q) === y).reduce((a, c) => a + c.v * c.p, 0), as: w, risk: t ? direct.filter(open).reduce((a, x) => a + wy(x, y), 0) / t : null }; };
  const ribbon = (w, X, a, z, cy, k, col, op) => { const p = [[Y0, 0]]; for (let y = Y0; y < Y0 + w.y.length; y++) p.push([y + .5, w.y[y - Y0] * k / 2]); p.push([Y0 + w.y.length, 0]); while (p.length > 2 && p[1][1] === 0) p.shift(); const side = (g, s) => g.map((q, i) => { if (!i) return ''; const o = g[i - 1], m = (X(o[0]) + X(q[0])) / 2; return `C${m.toFixed(1)} ${(cy + s * o[1]).toFixed(1)} ${m.toFixed(1)} ${(cy + s * q[1]).toFixed(1)} ${X(q[0]).toFixed(1)} ${(cy + s * q[1]).toFixed(1)}`; }).join(''); const r = p.slice().reverse(); return `<path d="M${X(p[0][0]).toFixed(1)} ${cy}${side(p, -1)}${side(r, 1)}Z" fill="${col}" fill-opacity="${op}"/>`; };
  const pill = (attr, t, on, tip) => `<span ${attr} role="button"${tip ? ` title="${tip}"` : ''} class="pill" style="cursor:pointer;padding:6px 12px;border-radius:16px;font-size:13px;font-weight:600;border:1px solid ${on ? BLUE : '#C9CED4'};background:${on ? '#C9D6FF' : '#fff'};color:${on ? '#051C2C' : NAVY}">${t}</span>`;

  window.timeView = function () {
    const D = pick(TL.org), { a, z } = TL, H = (parseFloat(scr.style.height) || 900) - 136, X0 = 252, X1 = 962, px = (X1 - X0) / (z - a), X = y => X0 + (y - a) * px, inn = (t, m) => t >= a - (m || 0) && t <= z + (m || 0);
    const yrs = []; for (let y = a; y < z; y++) yrs.push(y);
    const S = yrs.map(y => sums(D, y)), top = Math.max(1, ...S.map(s => Math.max(s.act, s.fc, s.as))), T = 122, nr = 1 + D.work.length + new Set(D.calls.map(q => BUY.some(x => x[0] === q.b) ? q.b : 0)).size + (D.drdc ? 1 : 0) + (D.aw.length ? 1 : 0), B = T + Math.max(Math.min(210, H * .2), Math.min(430, H - 90 - T - nr * 46)), hy = v => (B - T) * v / top;
    let g = '', c = '', r = '', tags = '';
    const s0 = Math.max(a, TL.s), s1 = Math.min(z, TL.e + 1);
    if (s1 > s0) g += `<rect x="${X(s0)}" y="${T - 22}" width="${(s1 - s0) * px}" height="${Math.min(H - 48, B + 44 + nr * 46) - T + 22}" rx="6" fill="#E8F1FD" opacity=".75"/>`;
    const bw = Math.min(26, (px - 14) / 3);
    yrs.forEach((y, i) => { const s = S[i], cx = X(y + .5), sel = y >= TL.s && y <= TL.e, tag = px > 60 || y === TL.s;
      const kinds = [[s.act, 0], [s.fc, 1], [s.as, 2]].filter(k => k[0] > 0), n = kinds.length, big = Math.max(...kinds.map(k => k[0]), 0);
      kinds.forEach(([v, k], j) => { const h = Math.max(2, hy(v)), x = cx + (j - n / 2) * (bw + 3) + 1.5; c += `<rect x="${x.toFixed(1)}" y="${(B - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2" ${k === 0 ? `fill="#8FB0FF"` : k === 1 ? `fill="#fff" stroke="${BLUE}" stroke-width="1.6"` : `fill="#C9D6FF"`}><title>${y}: ${f0(v)}, ${['contracts on record', 'named calls, value times chance', 'assumed launch cost'][k]}</title></rect>`;
        if (v === big && tag) { const q = !TL.org && s.risk != null ? B - (B - T) * s.risk : -99, ty = Math.abs(B - h - 10 - q) < 17 ? q - 12 : B - h - 6; tags += `<text x="${(x + bw / 2).toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="${NAVY}" paint-order="stroke" stroke="#fff" stroke-width="3">${f0(v)}</text>`; } });
      c += `<text x="${cx}" y="${B + 18}" text-anchor="middle" font-size="${px < 46 ? 11 : 13}" font-weight="${sel ? 700 : 500}" fill="${sel ? BLUE : NAVY}">${y}</text>`; });
    // the other axis: share of that year's launch money that waits on an open bottleneck
    const rk = yrs.map((y, i) => [X(y + .5), S[i].risk]).filter(q => q[1] != null), ry = v => B - (B - T) * v;
    if (!TL.org && rk.length > 1) { const d = rk.map((q, i) => i ? `C${(rk[i - 1][0] + q[0]) / 2} ${ry(rk[i - 1][1]).toFixed(1)} ${(rk[i - 1][0] + q[0]) / 2} ${ry(q[1]).toFixed(1)} ${q[0]} ${ry(q[1]).toFixed(1)}` : `M${q[0]} ${ry(q[1]).toFixed(1)}`).join('');
      c += `<path d="${d}" fill="none" stroke="#fff" stroke-width="5"/><path d="${d}" fill="none" stroke="${RED}" stroke-width="2.4"/>${rk.map(q => `<circle cx="${q[0]}" cy="${ry(q[1]).toFixed(1)}" r="4" fill="#fff" stroke="${RED}" stroke-width="2.2"><title>${Math.round(q[1] * 100)}% waits on an open bottleneck</title></circle>`).join('')}${pulse(d, RED, 6, 0, 3)}`;
      c += [0, .5, 1].map(v => `<text x="${X1 + 8}" y="${ry(v) + 4}" font-size="12" fill="${RED}">${v * 100}%</text>`).join(''); }
    // rows
    const rows = [{ k: 'ms', n: 'Milestones' }].concat(D.work.map(w => ({ k: 'w', w, n: w.n })));
    BUY.forEach(([b, n]) => { const L = D.calls.filter(q => b ? q.b === b : !BUY.some(x => x[0] === q.b)); if (L.length) rows.push({ k: 'c', b, n: TL.org && D.drdc ? 'Its calls for proposals' : n, L }); });
    if (D.drdc) rows.push({ k: 'x', n: 'Its own portfolio' });
    if (D.aw.length) rows.push({ k: 'a', n: TL.org ? 'Its contracts on record' : 'Federal contracts on record', L: Object.values(D.aw.reduce((m, x) => { const e = m[x.y] = m[x.y] || { t: x.y === 2026 ? 2026.48 : x.y + .5, y: x.y, v: 0, n: 0 }; e.v += x.v; e.n++; return m; }, {})) });
    const R0 = B + 40, RH = Math.min(46, (H - 44 - R0) / rows.length), k = Math.min(RH - 5, 34) / 393;
    const spread = L => { const o = []; L.slice().sort((p, q) => p.x - q.x).forEach(d => { const l = o[o.length - 1]; if (l && d.x < l.x + l.r + d.r + 2) d.x = l.x + l.r + d.r + 2; o.push(d); }); const e = o[o.length - 1]; if (e && e.x + e.r > X1) { let lim = X1; for (let i = o.length - 1; i >= 0; i--) { if (o[i].x + o[i].r > lim) o[i].x = lim - o[i].r; lim = o[i].x - o[i].r - 2; } } return o; };
    rows.forEach((q, i) => { const cy = R0 + RH * (i + .5), on = q.w && TL.row === q.w.id; let m = '';
      const tot = q.w ? q.w.y.reduce((p, v) => p + v, 0) : q.k === 'c' ? q.L.reduce((p, v) => p + v.v * v.p, 0) : 0;
      r += `<line x1="${X0}" x2="${X1}" y1="${(cy + RH / 2).toFixed(1)}" y2="${(cy + RH / 2).toFixed(1)}" stroke="#ECECEC"/>`;
      if (q.k === 'ms') MS.filter(x => inn(x[1])).forEach((x, j, A) => { const last = x[0].startsWith('Flight'), cx = X(x[1]); m += last ? `<g data-tl-y="${Math.floor(x[1])}" style="cursor:pointer"><title>${x[0]}, 2030</title>${flagBadge(cx, cy, 11)}</g>` : `<g data-tl-y="${Math.floor(x[1])}" style="cursor:pointer"><title>${x[0]}, ${Math.floor(x[1])}</title><path d="M${cx} ${cy - 7}l7 7l-7 7l-7 -7Z" fill="#fff" stroke="${NAVY}" stroke-width="2"/></g>`; });
      if (q.k === 'w') m += ribbon(q.w, X, a, z, cy, k, open(q.w) ? RED : '#8FB0FF', on ? .75 : open(q.w) ? .5 : .6);
      if (q.k === 'c' || q.k === 'a') { if (q.b === 'DRDC, IDEaS, BOREALIS' && !TL.org) m += `<rect x="${X0}" y="${cy - RH * .28}" width="${X1 - X0}" height="${RH * .56}" fill="url(#tlh)"/><text x="${X1 - 8}" y="${cy + 4}" text-anchor="end" font-size="12" fill="${SLATE}" paint-order="stroke" stroke="#fff" stroke-width="5">DRDC’s own spending is not on file</text>`;
        spread(q.L.map(d => ({ d, x: X(q.k === 'c' ? at(d.q) : d.t), r: Math.max(2.6, Math.min(RH / 2 - 3, 11, px / 6, Math.sqrt(d.v) / 2.6)) })).filter(d => d.x >= X0 && d.x <= X1)).forEach(({ d, x, r: rr }) => { m += q.k === 'c' ? `<circle data-tl-y="${Math.floor(d.q)}" cx="${x.toFixed(1)}" cy="${cy}" r="${rr.toFixed(1)}" fill="#fff" stroke="${BLUE}" stroke-width="1.8" style="cursor:pointer"><title>${esc(d.t)}: ${f0(d.v)}, ${Math.round(d.p * 100)}% chance, ${qn(d.q)}</title></circle>` : `<circle data-tl-y="${d.y}" cx="${x.toFixed(1)}" cy="${cy}" r="${rr.toFixed(1)}" fill="#C9D6FF" style="cursor:pointer"><title>${d.y}: ${f0(d.v)} in ${d.n} contract${d.n > 1 ? 's' : ''} on record</title></circle>`; }); }
      if (q.k === 'x') m += `<rect x="${X0}" y="${cy - RH * .3}" width="${X1 - X0}" height="${RH * .6}" fill="url(#tlh)"/><text x="${(X0 + X1) / 2}" y="${cy + 4}" text-anchor="middle" font-size="13" fill="${SLATE}" paint-order="stroke" stroke="#fff" stroke-width="6">Spending by project is not on file</text>`;
      r += `<g ${q.w ? `data-tl-row="${q.w.id}" data-t="${esc(q.n)}" style="cursor:pointer"` : ''}><title>${esc(q.n)}${tot ? ': ' + f0(tot) : ''}</title>${q.w ? `<rect x="0" y="${(cy - RH / 2).toFixed(1)}" width="${X1}" height="${RH.toFixed(1)}" fill="#fff" fill-opacity=".01"/>` : ''}<text x="${X0 - 12}" y="${(cy + (q.w && RH > 34 ? -3 : 4)).toFixed(1)}" text-anchor="end" font-size="13" font-weight="${on ? 700 : 500}" fill="${on ? BLUE : NAVY}">${esc(q.n)}</text>${q.w && RH > 34 ? `<text x="${X0 - 12}" y="${(cy + 13).toFixed(1)}" text-anchor="end" font-size="12" fill="${open(q.w) ? RED : SLATE}">${f0(tot)}${open(q.w) ? ' · waits on a bottleneck' : ''}</text>` : ''}<g clip-path="url(#tlc)">${m}</g></g>`; });
    const nowX = X(NOW), now = inn(NOW) ? `<line x1="${nowX}" x2="${nowX}" y1="${T - 18}" y2="${Math.min(H - 48, B + 44 + nr * 46)}" stroke="${BLUE}" stroke-width="1.4" stroke-dasharray="3 4"/><text x="${nowX}" y="${T - 26}" text-anchor="middle" font-size="12" font-weight="600" fill="${BLUE}">Today</text>` : '';
    const hit = yrs.map(y => `<rect data-tl-y="${y}" data-t="${y}" role="button" x="${X(y)}" y="${T - 22}" width="${px}" height="${B - T + 48}" fill="#fff" fill-opacity=".01" style="cursor:pointer"><title>Pick ${y}</title></rect>`).join('');
    const who = D.i >= 0 ? nm(D.o.n) : '', head = D.i < 0 ? 'Money and risk, year by year' : `${who}: its years on file`;
    const svg = `<svg ${TL.org ? 'data-named="1" ' : ''}width="1010" height="${H}" style="display:block" role="img" aria-label="Timeline of money and risk by year, with the work underneath"><defs><clipPath id="tlc"><rect x="${X0}" y="0" width="${X1 - X0}" height="${H}"/></clipPath><pattern id="tlh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#F7F8FA"/><rect width="1.6" height="7" fill="#C9CED4"/></pattern></defs>
      <text x="505" y="34" text-anchor="middle" font-size="16" font-weight="600" fill="#051C2C">${esc(head)}</text>${g}<text x="${X0 - 12}" y="${T + 8}" text-anchor="end" font-size="13" font-weight="600" fill="${NAVY}">Money that year</text>${TL.org ? '' : `<text x="${X0 - 12}" y="${T + 28}" text-anchor="end" font-size="12" fill="${RED}">Line: share that waits</text><text x="${X0 - 12}" y="${T + 44}" text-anchor="end" font-size="12" fill="${RED}">on an open bottleneck</text>`}<line x1="${X0}" x2="${X1}" y1="${B}" y2="${B}" stroke="${PALE}"/>${now}${c}${tags}${hit}${r}</svg>`;
    const zoom = `<div style="position:absolute;left:20px;right:20px;top:50px;display:flex;gap:6px;align-items:center;justify-content:center">${pill('data-tl-pan="-1"', '‹', 0, 'Earlier')}${[['To 2030', 2026, 2031], ['To 2035', 2026, 2036], ['Look back to 2019', 2019, 2036]].map(v => pill(`data-tl-view="${v[1]},${v[2]}"`, v[0], a === v[1] && z === v[2])).join('')}${pill('data-tl-zoom="1"', '+', 0, 'Zoom in')}${pill('data-tl-zoom="-1"', '−', 0, 'Zoom out')}${pill('data-tl-pan="1"', '›', 0, 'Later')}</div>`;
    const key = (sw, t) => `<span style="white-space:nowrap"><i style="display:inline-block;width:12px;height:12px;border-radius:2px;margin-right:5px;vertical-align:-2px;box-sizing:border-box;${sw}"></i>${t}</span>`;
    // right: the slice
    const sy = []; for (let y = TL.s; y <= TL.e; y++) sy.push(y);
    const Q = sy.map(y => sums(D, y)), add = f => Q.reduce((p, s) => p + s[f], 0), act = add('act'), fc = add('fc'), as = add('as'), wl = D.work.map(w => [w, sy.reduce((p, y) => p + wy(w, y), 0)]).filter(x => x[1] > 0).sort((p, q) => q[1] - p[1]), dir = wl.filter(x => x[0].id !== 'reserve'), dt = dir.reduce((p, x) => p + x[1], 0), wait = dir.filter(x => open(x[0])).reduce((p, x) => p + x[1], 0);
    const cl = D.calls.filter(q => sy.includes(Math.floor(q.q))).sort((p, q) => q.v * q.p - p.v * p.p), al = D.aw.filter(x => sy.includes(x.y)).sort((p, q) => q.v - p.v), ml = MS.filter(x => sy.includes(Math.floor(x[1])));
    const lab = t => `<div class="lab" style="margin:16px 0 6px">${t}</div>`, big = (v, t, col) => `<div style="display:flex;align-items:baseline;gap:8px;margin-top:6px"><b class="h" style="font-size:21px;color:${col}">${v}</b><span style="font-size:13px;color:${SLATE}">${t}</span></div>`;
    const one = WORK.find(w => w.id === TL.row), oneOk = one && D.work.includes(one);
    const mx = Math.max(1, ...wl.map(x => x[1])), bars = wl.slice(0, 7).map(([w, v]) => `<div data-tl-row="${w.id}" role="button" style="position:relative;cursor:pointer;height:27px;margin-bottom:4px;display:flex;align-items:center;padding:0 8px;font-size:13px;color:${NAVY};font-weight:${TL.row === w.id ? 700 : 500}"><i style="position:absolute;left:0;top:0;bottom:0;width:${(100 * v / mx).toFixed(1)}%;background:${open(w) ? RED : '#8FB0FF'};opacity:${TL.row === w.id ? .3 : open(w) ? .14 : .35};border-radius:3px"></i><span style="position:relative;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${w.n}</span><span style="position:relative">${f0(v)}</span></div>`).join('');
    const issue = id => issuesAll().find(i => i.id === id), oneBox = oneOk ? `<div style="border-left:3px solid ${open(one) ? RED : NAVY};padding:2px 0 2px 11px;margin:14px 0 0"><b style="font-size:14px;color:${NAVY}">${one.n}</b><div style="font-size:13px;color:${SLATE};margin:2px 0 4px">${f0(one.y.reduce((p, v) => p + v, 0))} in all, most in ${Y0 + one.y.indexOf(Math.max(...one.y))}</div>${one.bn.map(issue).filter(Boolean).map(t => `<div data-tl-bn="${t.id}" role="button" style="cursor:pointer;font-size:13px;font-weight:600;color:${BLUE};padding:2px 0">Waits on: ${esc(t.title)} ›</div>`).join('') || `<div style="font-size:13px;color:${SLATE}">No named bottleneck holds it up.</div>`}</div>` : '';
    const od = CAP.meoOdds[TL.e], odds = !TL.org && TL.e >= 2030 && od != null ? `<div style="font-size:13px;line-height:1.45;color:${NAVY};margin-top:6px">Chance the satellite is in medium Earth orbit by the end of ${TL.e}: <b>${Math.round(od * 100)}%</b>.</div>` : '';
    const none = !as && !fc && !act, side = `<div style="display:flex;align-items:center;gap:8px"><b class="h" style="font-size:22px;color:${NAVY};flex:1">${TL.s === TL.e ? TL.s : TL.s + ' to ' + TL.e}</b>${pill('data-tl-grow="-1"', '−', 0, 'One year less')}${pill('data-tl-grow="1"', '+ a year', 0, 'Add the next year')}</div>
      ${as ? big(f0(as), D.i < 0 ? 'launch cost, assumed' : 'needed for work it could supply', NAVY) : ''}${fc ? big(f0(fc), D.gov ? 'its named calls, value times chance' : 'named calls, value times chance', BLUE) : ''}${act ? big(f0(act), 'contracts on record', NAVY) : ''}
      ${none ? `<div data-keep style="font-size:14px;line-height:1.45;color:${NAVY};margin-top:8px">${D.i < 0 ? 'No money is on file for these years. The launch model ends its spending in 2033.' : 'Nothing dated is on file for these years.'}</div>` : ''}
      ${D.drdc ? `<div data-keep style="font-size:13px;line-height:1.45;color:${NAVY};margin-top:10px">What DRDC spends project by project is not on file, so its portfolio is drawn as a gap. The dots are calls it is expected to run.</div>` : ''}
      ${wl.length ? lab(D.i < 0 ? 'What it goes to' : 'Work it could supply; not promised to it') + bars : ''}${oneBox}
      ${dt && !TL.org ? lab('At what risk') + `<svg width="390" height="12" style="display:block"><rect width="390" height="12" rx="3" fill="#ECECEC"/><rect width="${390 * wait / dt}" height="12" rx="3" fill="${RED}"/></svg><div data-keep style="font-size:13px;line-height:1.45;color:${NAVY};margin-top:6px"><b style="color:${RED}">${Math.round(100 * wait / dt)}%</b> of the work waits on a bottleneck nobody has cleared.</div>${odds}` : odds}
      ${ml.length && !TL.org ? lab('Milestones') + ml.map(x => `<div style="font-size:13px;color:${NAVY};padding:2px 0">${x[0]}</div>`).join('') : ''}
      ${cl.length ? lab('Largest calls') + cl.slice(0, 3).map(q => `<div data-go="forecast" style="cursor:pointer;font-size:13px;line-height:1.35;color:${NAVY};padding:3px 0"><b style="font-weight:600;color:${BLUE}">${esc(q.t)}</b><br>${f0(q.v)}, ${Math.round(q.p * 100)}% chance, ${qn(q.q)}</div>`).join('') : ''}
      ${al.length ? lab('Largest contracts') + al.slice(0, 3).map(x => `<div data-obj="${esc(REG.o[x.o[0]].id)}" style="cursor:pointer;font-size:13px;line-height:1.35;color:${NAVY};padding:3px 0"><b style="font-weight:600;color:${BLUE}">${esc(nm(REG.o[x.o[0]].n))}</b> ${f0(x.v)}, ${x.y}</div>`).join('') : ''}
      <span class="btn" ${D.i < 0 ? 'data-wtb-mode="gap"' : `data-obj="${esc(D.o.id)}"`} style="width:100%;justify-content:center;box-sizing:border-box;margin:16px 0 6px">${D.i < 0 ? 'Open the investment gap' : 'Open its page'}</span>`;
    const pk = Object.entries(CAP.spend).sort((p, q) => q[1] - p[1])[0], ttl = D.i < 0 ? `The launch needs its largest year of money in ${pk[0]}: ${f0(pk[1])}.` : `${esc(who)} on the timeline`;
    window.LIVE = 1;
    const out = `${topbar('Watchtower')}
    <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:16px;padding:0 20px;border-bottom:1px solid #D9D9D9">${wtTabs()}<div style="flex:1;min-width:0"><b ${TL.org ? 'data-named="1" ' : ''}class="h" style="font-size:18px;display:block;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${ttl}</b><span style="font-size:12px;color:${SLATE}">Click a year for how much, in what, and at what risk.</span></div>${D.i >= 0 ? `<span class="btn gh" data-tl-all="1" style="flex:none">Show everyone</span>` : ''}</div>
    <div class="pane" style="left:0;top:110px;width:1010px;bottom:26px;overflow:hidden">${svg}${zoom}<div style="position:absolute;left:20px;right:20px;bottom:8px;font-size:12px;color:${SLATE};display:flex;gap:16px">${key(`background:#8FB0FF`, 'actual')}${key(`border:1.6px solid ${BLUE}`, 'forecast')}${key(`background:#C9D6FF`, 'assumed')}${key(`background:${RED};opacity:.5`, 'waits on a bottleneck')}<span>Never added together. Contracts: largest on record.</span><span style="margin-left:auto;color:#8A8A8A">${STYLE_CREDIT}</span></div></div>
    <div class="pane vr" style="left:1010px;top:110px;width:430px;bottom:26px;overflow:auto"><div style="padding:16px 20px">${side}</div></div>
    ${foot(10, 'Watchtower', 'RFI 2.2(c) sensing, 2.2(e) mitigation options, Annex A Q11 automated alerts')}`;
    window.LIVE = 0; return out;
  };

  // the small one on an organization's page
  window.tlBox = function (i) {
    const o = REG.o[i]; if (!o || (o.t !== 'company' && o.t !== 'government body') || !window.CAP) return '';
    const D = pick(o.id), X = y => 8 + (y - FIRST) * 352 / (LAST - FIRST), S = []; for (let y = FIRST; y < LAST; y++) S.push([y, sums(D, y)]);
    const top = Math.max(...S.map(s => Math.max(s[1].act, s[1].fc, s[1].as))), h = v => 44 * Math.sqrt(v / top), any = top > 0;
    const body = any ? S.map(([y, s]) => { const L = [[s.act, `fill="#8FB0FF"`], [s.fc, `fill="#fff" stroke="${BLUE}" stroke-width="1.4"`], [s.as, `fill="${RED}" fill-opacity=".32"`]].filter(q => q[0] > 0), w = Math.min(9, 17 / L.length); return L.map((q, j) => `<rect x="${(X(y + .5) + (j - L.length / 2) * (w + 1)).toFixed(1)}" y="${(58 - Math.max(2, h(q[0]))).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(2, h(q[0])).toFixed(1)}" rx="1.5" ${q[1]}/>`).join(''); }).join('') : '';
    const say = D.drdc ? 'Calls it is expected to run. Its own portfolio is not on file.' : any ? [D.aw.length && 'contracts on record', D.calls.length && 'calls it is expected to run', D.work.length && 'work it could supply'].filter(Boolean).join(', ').replace(/^./, x => x.toUpperCase()) + '.' : 'Nothing dated is on file yet.';
    return `<div data-tl-org="${esc(o.id)}" role="button" style="margin:10px 16px;padding:10px 0 8px;cursor:pointer;border-top:1px solid #ECECEC"><div style="display:flex"><b style="font-size:13px;color:${NAVY};flex:1">Its timeline, 2019 to 2035</b><span style="font-size:13px;color:${BLUE};font-weight:600">Open ›</span></div><svg width="368" height="78" style="display:block"><line x1="8" x2="360" y1="58" y2="58" stroke="${PALE}"/><line x1="${X(NOW)}" x2="${X(NOW)}" y1="8" y2="58" stroke="${BLUE}" stroke-dasharray="3 3"/>${body}${[2019, 2023, 2027, 2031, 2035].map(y => `<text x="${X(y + .5)}" y="73" text-anchor="middle" font-size="11" fill="${SLATE}">${y}</text>`).join('')}</svg><div style="font-size:12px;color:${SLATE}">${say}</div></div>`;
  };

  const base = window.towerView, view = () => WTB.mode === 'time' && window.CAP ? timeView() : base();
  window.towerView = view; ROUTES.find(r => r[0] === 'watchtower')[2] = view;
  const span = (a, z) => { const n = Math.max(2, Math.min(LAST - FIRST, z - a)); a = Math.max(FIRST, Math.min(LAST - n, a)); TL.a = a; TL.z = a + n; };
  HOOKS.unshift((ev, q) => {
    let n;
    if ((n = q('[data-tl-org]'))) { TL.org = n.dataset.tlOrg; TL.row = null; const D = pick(TL.org), last = Math.max(0, ...D.aw.map(x => x.y)); TL.a = D.aw.length ? FIRST : 2026; TL.z = LAST; TL.s = TL.e = D.work.length ? 2028 : D.calls.length ? 2027 : last || 2028; WTB.mode = 'time'; go('watchtower'); return true; }
    if (q('[data-tl-open]')) { TL.org = null; WTB.mode = 'time'; go('watchtower'); return true; }
    if (cur()[0] !== 'watchtower' || WTB.mode !== 'time') return false;
    if (q('[data-tl-all]')) { TL.org = null; TL.a = 2026; TL.z = 2031; TL.s = TL.e = 2028; render(); return true; }
    if ((n = q('[data-tl-view]'))) { const [a, z] = n.dataset.tlView.split(',').map(Number); TL.a = a; TL.z = z; render(); return true; }
    if ((n = q('[data-tl-pan]'))) { const d = +n.dataset.tlPan; span(TL.a + d, TL.z + d); render(); return true; }
    if ((n = q('[data-tl-zoom]'))) { const l = TL.z - TL.a, m = (TL.s + TL.e + 1) / 2, w = +n.dataset.tlZoom > 0 ? Math.max(2, Math.floor(l * .6)) : Math.ceil(l * 1.6), a = Math.round(m - w / 2); span(a, a + w); render(); return true; }
    if ((n = q('[data-tl-grow]'))) { if (+n.dataset.tlGrow > 0) TL.e = Math.min(LAST - 1, TL.e + 1); else if (TL.e > TL.s) TL.e--; else toast('One year is the smallest slice.'); if (TL.e >= TL.z) span(TL.a, TL.e + 1); render(); return true; }
    if ((n = q('[data-tl-bn]'))) { WTB.sel = n.dataset.tlBn; WTB.mode = 'lines'; render(); return true; }
    if ((n = q('[data-tl-row]'))) { TL.row = TL.row === n.dataset.tlRow ? null : n.dataset.tlRow; render(); return true; }
    if ((n = q('[data-tl-y]'))) { TL.s = TL.e = +n.dataset.tlY; render(); return true; }
    return false;
  });
})();
