/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Trade and cooperation board (route trade): product space, space-bill dependence and complexity, from window.TRADE (Harvard Atlas open data). Public Beta 1.0
window.TR = window.TR || { tab: 'make', sel: null, basis: 'firm' };
const TRX = (() => {
  let D = null;
  const FX = 1.3698, BN = { mlv: 'MLV', escpp: 'ESCP-P', tundra: 'Tundra', wayfinder: 'Wayfinder' }, BL = { mlv: 'MLV', escpp: 'ESCP-P', tundra: 'NordSpace Tundra', wayfinder: 'NordSpace Wayfinder' };
  const KN = { ca: 'Canada', al: 'an ally or middle power', us: 'the United States', ad: 'an adversary state in the working definition', of: 'another foreign country' };
  const COLK = k => k === 'ca' ? C.ca : k === 'al' ? C.al : k === 'us' ? C.us : C.of;
  // sector tones: brand blues, navy and greys
  const SG = [['Machinery', '#051C2C', [0]], ['Electronics', '#051C2C', [1]], ['Vehicles', '#00A9F4', [2]], ['Metals', '#5F7A96', [3]], ['Chemicals', '#8FB0FF', [4]], ['Minerals and stone', '#8C96A0', [5, 6]], ['Farm, textiles, other', '#C3CAD2', [7, 8, 9, 10]]];
  const SC = []; SG.forEach(g => g[2].forEach(i => SC[i] = g[1]));
  const fm = v => v >= 1000 ? 'C$' + (v / 1000).toFixed(1) + 'B' : v >= 10 ? 'C$' + Math.round(v) + 'M' : v >= 0.1 ? 'C$' + v.toFixed(1) + 'M' : 'C$' + Math.round(v * 1000) + 'K';
  const pc = v => (v >= 0.1 || v === 0 ? Math.round(v * 100) : (v * 100).toFixed(1)) + '%';
  const tw = (s, fs) => String(s).length * fs * 0.55;
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  const THE = new Set(['United States', 'United Kingdom', 'Netherlands', 'Philippines', 'Czechia', 'United Arab Emirates', 'Dominican Republic']);
  const the = n => THE.has(n) ? 'the ' + n : n, lc = s => s.charAt(0).toLowerCase() + s.slice(1);
  const norm = s => String(s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

  function data() {
    if (D) return D;
    const T = window.TRADE, ix = {}; T.codes.forEach((c, i) => ix[c] = i);
    const S = Object.keys(T.space), P = c => T.p[ix[c]], name = c => T.n[ix[c]], cty = iso => T.cty[iso] || [iso, 'of'];
    const rate = b => (window.PD && PD.demand && PD.bills[b]) ? PD.demand[b] / PD.bills[b].top : ({ mlv: 4, escpp: 1 / 51.2, tundra: 3, wayfinder: 1 })[b];
    const blocOf = iso => iso === '_of' ? 'of' : iso === '_al' ? 'al' : cty(iso)[1];
    const kk = k => k === 'ad' ? 'of' : k;
    // registry firms, matched to a firm named on a bill line by lower-cased name prefix
    const CO = (window.REG ? REG.o : []).filter(o => o.t === 'company').map(o => [o.n.toLowerCase().trim(), o]);
    const regFind = n => { const s = String(n).toLowerCase().trim(); const r = CO.find(x => x[0] === s) || CO.find(x => x[0].startsWith(s)) || CO.find(x => x[0].length > 4 && s.startsWith(x[0])); return r ? r[1] : null; };
    const I23 = T.iso2 || {};
    const KOF = { canada: 'ca', us: 'us', middle_power: 'al', other: 'of', gap: 'un' };
    // bill lines with their value a year at the demand on file, the firms named on them and the line-level rule
    const lines = T.lines.map(l => {
      const e = window.ENG && ENG.byId[l[0]], m = e ? e.m : l[5], k = e ? e.k : (KOF[l[4]] || 'un');
      const firms = (e ? e.cd : []).filter(f => f[2] === 'company').map(f => { const r = regFind(f[0]), fk = (r && r.k) || f[1]; const iso = r && r.c && I23[r.c] ? I23[r.c] : fk === 'ca' ? 'CAN' : fk === 'us' ? 'USA' : null; return { n: f[0], k: fk, iso, id: r ? r.id : null, burl: /burloak/i.test(f[0]) }; });
      const L = { id: l[0], bill: l[1], n: l[2], hs6: l[3], hs4: T.hs6[l[3]][1], src: l[4], k, firms, a: m * rate(l[1]) };
      // rule: (1) source on record names the country; (2) firms named as possible sources, split evenly; (3) national imports
      const h = T.hs6[l[3]], natAll = h[2].map(x => [x[0], x[1]]).concat(h[3] ? [['_of', h[3]]] : []);
      const norm1 = arr => { const t = arr.reduce((s2, x) => s2 + x[1], 0); return t ? arr.map(x => [x[0], x[1] / t]) : []; };
      L.nat = norm1(natAll);
      if (k === 'ca' || k === 'us') { L.tier = 1; L.al = [[k === 'ca' ? 'CAN' : 'USA', 1]]; }
      else {
        const placed = firms.filter(f => f.iso), same = k === 'un' ? placed : placed.filter(f => kk(f.k) === k);
        if (same.length) { L.tier = 2; L.cand = same; const o = {}; same.forEach(f => o[f.iso] = (o[f.iso] || 0) + 1 / same.length); L.al = Object.keys(o).map(i => [i, o[i]]); }
        else {
          L.tier = 3; const fil = (k === 'al' || k === 'of') ? norm1(natAll.filter(x => x[0] !== '_of' && kk(blocOf(x[0])) === k)) : [];
          L.cls = fil.length ? k : null; L.al = fil.length ? fil : (L.nat.length ? L.nat : [['_of', 1]]);
        }
      }
      L.al.sort((x, y) => y[1] - x[1]);
      return L;
    });
    // national reading: source on record in Canada is drawn from Canada; any other line is split by Canada's 2024 import sources for its product line
    const Fn = [], Ff = []; // [country, hs4, bill, value, line id]
    lines.forEach(l => {
      l.al.forEach(x => Ff.push([x[0], l.hs4, l.bill, l.a * x[1], l.id]));
      if (l.src === 'canada') { Fn.push(['CAN', l.hs4, l.bill, l.a, l.id]); return; }
      if (!l.nat.length) { Fn.push(['_of', l.hs4, l.bill, l.a, l.id]); return; }
      l.nat.forEach(x => Fn.push([x[0], l.hs4, l.bill, l.a * x[1], l.id]));
    });
    const agg = F => {
      const sum = f => { const o = {}; F.forEach(x => { const k = f(x); o[k] = (o[k] || 0) + x[3]; }); return o; };
      const byC = sum(x => x[0]), byK = sum(x => x[1]), byB = sum(x => x[2]), total = F.reduce((s2, x) => s2 + x[3], 0);
      const byBloc = sum(x => kk(blocOf(x[0]))), byCK = sum(x => x[0] + '|' + x[1]);
      // allied replacement candidates: non-allied supply (adversary or other foreign) by value, where allies hold a real share of world exports
      const swap = S.map(c => { let v = 0; F.forEach(x => { if (x[1] === c && kk(blocOf(x[0])) === 'of') v += x[3]; }); const own = Object.keys(byCK).filter(k => k.endsWith('|' + c)).map(k => [k.split('|')[0], byCK[k]]).filter(x => kk(blocOf(x[0])) === 'of' && x[0][0] !== '_').sort((a2, b2) => b2[1] - a2[1]); return [c, v, own[0], (T.space[c].wb.al || 0)]; }).filter(x => x[1] > 0 && x[3] >= 0.25).sort((a2, b2) => b2[1] - a2[1]);
      return { F, byC, byK, byB, byBloc, byCK, total, swap };
    };
    const B = { firm: agg(Ff), nat: agg(Fn) };
    const tierV = [0, 0, 0, 0]; lines.forEach(l => tierV[l.tier] += l.a); tierV[0] = tierV[1] + tierV[2] + tierV[3];
    const noClass = window.ENG ? ENG.lines.filter(x => !(x.ch && x.ch.length) && !lines.find(l => l.id === x.id)).length : 0;
    const lineById = {}; lines.forEach(l => lineById[l.id] = l);
    // supplier countries per class from Canada's imports
    const supOf = c => { const s = T.space[c]; if (!s) return null; const tot = s.sup.reduce((a, x) => a + x[1], 0) + s.rest; return { tot, list: s.sup.map(x => [x[0], x[1] / (tot || 1)]), rest: s.rest / (tot || 1) }; };
    const blocShare = c => { const s = supOf(c), o = { ca: 0, al: 0, us: 0, of: 0 }; if (!s) return o; s.list.forEach(x => { o[kk(blocOf(x[0]))] += x[1]; }); o.of += s.rest; return o; };
    // distance ranking among space classes
    const dS = S.map(c => P(c)[6]).sort((a, b) => a - b), pS = S.map(c => P(c)[3]);
    const mu = a => a.reduce((s, x) => s + x, 0) / a.length, sd = a => { const m = mu(a); return Math.sqrt(mu(a.map(x => (x - m) ** 2))); };
    const zd = d => (d - mu(dS)) / sd(dS), zp = p => (p - mu(pS)) / sd(pS);
    const dMed = dS[dS.length >> 1], opp = S.filter(c => !P(c)[5] && P(c)[6] <= dMed && P(c)[3] > 0).map(c => [c, zp(P(c)[3]) - zd(P(c)[6])]).sort((a, b) => b[1] - a[1]);
    const read = c => {
      const p = P(c), s = T.space[c], wb = s ? s.wb : {}, rank = dS.indexOf(p[6]) + 1;
      if (p[5]) return ['Build', `Canada already exports it with advantage (export share ${p[4].toFixed(1)} times its world average).`];
      if (rank <= Math.ceil(S.length / 4) && p[3] > 0) return ['Build', `Among the nearest space classes to what Canada already makes (distance ${p[6].toFixed(2)}, ${rank} of ${S.length}) and complex enough to pay.`];
      if ((wb.al || 0) >= 0.3) return ['Partner', `Canada is far from it (distance ${p[6].toFixed(2)}); allies hold ${pc(wb.al)} of world exports, so co-produce with them.`];
      const top = s && s.wtop[0];
      return ['Buy', `Canada is far from it (distance ${p[6].toFixed(2)}) and allies hold only ${pc(wb.al || 0)} of world exports${top ? '; ' + the(cty(top[0])[0]) + ' leads with ' + pc(top[1]) : ''}, so buy and hold stock.`];
    };
    D = Object.assign({ dMed, T, ix, S, P, name, cty, lines, lineById, B, tierV, noClass, blocOf, supOf, blocShare, opp, read, dS }, B.firm);
    return D;
  }
  // the reading for the basis in hand: line by line (Pharos view, default) or national imports
  const dv = () => { const d = data(); return Object.assign(Object.create(d), d.B[TR.basis === 'nat' ? 'nat' : 'firm']); };

  // greedy label placement: tries positions around each anchor, keeps clear of other labels and of the marks given
  function place(items, box, marks) {
    const used = [], out = [];
    const hit = (r) => used.some(u => r.x < u.x + u.w && r.x + r.w > u.x && r.y < u.y + u.h && r.y + r.h > u.y) || marks.some(m => m.x + m.r > r.x && m.x - m.r < r.x + r.w && m.y + m.r > r.y && m.y - m.r < r.y + r.h);
    const angs = [0, 180, -30, 30, 150, -150, -90, 90, -60, 60, -120, 120];
    items.forEach(it => {
      const w = tw(it.t, it.fs) + 4, h = it.fs + 3; let got = null;
      for (const rad of (it.rads || [it.r + 3, it.r + 14, it.r + 26, it.r + 40, it.r + 56, it.r + 74, it.r + 95])) {
        for (const a of angs) {
          const ax = it.x + Math.cos(a * Math.PI / 180) * rad, ay = it.y + Math.sin(a * Math.PI / 180) * rad;
          const right = Math.cos(a * Math.PI / 180) > 0.2, left = Math.cos(a * Math.PI / 180) < -0.2;
          const x = right ? ax : left ? ax - w : ax - w / 2, y = ay - h / 2;
          const r = { x, y, w, h };
          if (x < box[0] || y < box[1] || x + w > box[2] || y + h > box[3] || hit(r)) continue;
          got = { ...r, ax: right ? x : left ? x + w : x + w / 2, an: right ? 'start' : left ? 'end' : 'middle', lead: rad > it.r + 10 }; break;
        }
        if (got) break;
      }
      if (got) { used.push(got); out.push({ it, ...got }); }
    });
    return out;
  }
  const lab = (o, col, wt) => `${o.lead ? `<line x1="${o.it.x}" y1="${o.it.y}" x2="${o.an === 'start' ? o.x : o.an === 'end' ? o.x + o.w : o.x + o.w / 2}" y2="${o.y + o.h / 2}" stroke="#9AA5B1" stroke-width=".8"/>` : ''}<text x="${o.ax + (o.an === 'start' ? 2 : o.an === 'end' ? -2 : 0)}" y="${o.y + o.h - 3.5}" text-anchor="${o.an}" font-size="${o.it.fs}" fill="${col || '#051C2C'}" font-weight="${wt || 600}" paint-order="stroke" stroke="#fff" stroke-width="3" data-tr-sel="${o.it.id}" style="cursor:pointer">${esc(o.it.t)}</text>`;

  // strength for the mission, 0 to 100: 60 for Canada's own export share against its world average, 40 for how safe the sources are that the space bills draw on
  const strength = c => { const d = dv(), w = { ca: 1, al: .7, us: .35, of: .1, ad: 0 }; let t = 0, v = 0; d.F.forEach(x => { if (x[1] === c) { t += x[3]; v += x[3] * (w[d.blocOf(x[0])] || 0); } }); return Math.round(60 * Math.min(1, d.P(c)[4]) + (t ? 40 * v / t : 0)); };
  // ---------- view 1: what Canada makes ----------
  function vMake(W, H) {
    const d = data(), T = d.T, sel = TR.sel, X0 = 24, Y0 = 16, X1 = W - 24, Y1 = H - 10;
    if (!d.fe) { // radial spread of the dense core, monotone, so neighbours stay neighbours
      const md = a => a.slice().sort((x, y) => x - y)[a.length >> 1], cx = md(T.p.map(p => p[0])), cy = md(T.p.map(p => p[1]));
      const rm = Math.max(...T.p.map(p => Math.hypot(p[0] - cx, p[1] - cy))), q = T.p.map(p => { const r = Math.hypot(p[0] - cx, p[1] - cy), k = r ? rm * Math.pow(r / rm, 0.55) / r : 0; return [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]; });
      const mnx = Math.min(...q.map(a => a[0])), mxx = Math.max(...q.map(a => a[0])), mny = Math.min(...q.map(a => a[1])), mxy = Math.max(...q.map(a => a[1]));
      d.fe = q.map(a => [(a[0] - mnx) / (mxx - mnx), (a[1] - mny) / (mxy - mny)]);
    }
    const px = i => X0 + d.fe[i][0] * (X1 - X0), py = i => Y0 + d.fe[i][1] * (Y1 - Y0);
    const rr = i => 1.6 + Math.sqrt(T.p[i][7] / 3.1e6) * 7.5;
    const space = new Set(d.S), big = T.codes.map((c, i) => [c, T.p[i][8]]).filter(x => !space.has(x[0]) && T.p[d.ix[x[0]]][2] < 9).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
    let g = '<g stroke="#E9EEF6" stroke-width="3" stroke-linecap="round">' + T.e.map(e => `<line x1="${px(e[0]).toFixed(1)}" y1="${py(e[0]).toFixed(1)}" x2="${px(e[1]).toFixed(1)}" y2="${py(e[1]).toFixed(1)}"/>`).join('') + '</g>';
    const selI = sel && d.ix[sel] != null ? d.ix[sel] : -1;
    if (selI >= 0) { // links of the selected class
      g += '<g stroke="#8FB0FF" stroke-width="8" stroke-linecap="round" opacity=".6">' + T.e.filter(e => e[0] === selI || e[1] === selI).map(e => `<line x1="${px(e[0]).toFixed(1)}" y1="${py(e[0]).toFixed(1)}" x2="${px(e[1]).toFixed(1)}" y2="${py(e[1]).toFixed(1)}"/>`).join('') + '</g>';
    }
    g += '<g>' + T.codes.map((c, i) => { const p = T.p[i], sp = space.has(c), col = sp ? scoreCol(strength(c)) : '#C3CAD2', f = sp || p[5]; return `<circle cx="${px(i).toFixed(1)}" cy="${py(i).toFixed(1)}" r="${(sp ? Math.max(6, rr(i)) : rr(i)).toFixed(1)}" fill="${f ? col : '#fff'}" stroke="${col}" stroke-width="${f ? 0 : 1}" opacity="${sp ? 1 : .7}"/>`; }).join('') + '</g>';
    const named = d.S.concat(big), marks = named.map(c => ({ x: px(d.ix[c]), y: py(d.ix[c]), r: rr(d.ix[c]) + 3 }));
    named.forEach(c => { const i = d.ix[c], sp = space.has(c); g += `<circle cx="${px(i).toFixed(1)}" cy="${py(i).toFixed(1)}" r="${((sp ? Math.max(6, rr(i)) : rr(i)) + (sp ? 3 : 2.2)).toFixed(1)}" fill="none" stroke="${c === sel ? '#051C2C' : sp ? scoreCol(strength(c)) : '#8C96A0'}" stroke-width="${c === sel ? 2.4 : sp ? 1.4 : 1}" ${sp ? '' : 'stroke-dasharray="2 2"'} data-tr-sel="${c}" style="cursor:pointer"/><circle cx="${px(i).toFixed(1)}" cy="${py(i).toFixed(1)}" r="${(rr(i) + 6).toFixed(1)}" fill="transparent" data-tr-sel="${c}" style="cursor:pointer"/>`; });
    // order: selected first, then space classes by value on the bills, then largest exports
    const ord = named.slice().sort((a, b) => (b === sel) - (a === sel) || (space.has(b) - space.has(a)) || ((d.byK[b] || 0) - (d.byK[a] || 0)));
    const pl = place(ord.map(c => ({ id: c, t: cut(d.name(c), 30) + (space.has(c) ? ' ' + strength(c) : ''), fs: space.has(c) ? 11.5 : 10, x: px(d.ix[c]), y: py(d.ix[c]), r: rr(d.ix[c]) + 3 })), [2, 2, W - 2, H - 2], marks);
    const placed = new Set(pl.map(o => o.it.id));
    g += pl.map(o => lab(o, o.it.id === sel ? '#051C2C' : space.has(o.it.id) ? '#051C2C' : '#4D4D4D', space.has(o.it.id) || o.it.id === sel ? 600 : 500)).join('');
    return { g, missed: named.filter(c => !placed.has(c)), big };
  }

  // ---------- view 2: space bills ----------
  function vBills(W, H) {
    const d = dv(), sel = TR.sel, sl = sel && sel.startsWith('l:') ? d.lineById[sel.slice(2)] : null;
    // countries: top by value, with the rest rolled up by bloc
    const cs = Object.keys(d.byC).filter(k => k[0] !== '_').sort((a, b) => d.byC[b] - d.byC[a]);
    const keepC = new Set(cs.slice(0, 9)); if (d.byC.CAN) keepC.add('CAN');
    const cKey = iso => keepC.has(iso) ? iso : (d.blocOf(iso) === 'al' ? '_al' : '_of');
    const ks = Object.keys(d.byK).sort((a, b) => d.byK[b] - d.byK[a]), keepK = new Set(ks.slice(0, 13)); if (sel && d.byK[sel]) keepK.add(sel); if (sl) keepK.add(sl.hs4);
    const kKey = k => keepK.has(k) ? k : '_more';
    const agg = {}; d.F.forEach(x => { const k = cKey(x[0]) + '|' + kKey(x[1]) + '|' + x[2]; agg[k] = (agg[k] || 0) + x[3]; });
    const fl = Object.keys(agg).map(k => { const [c, p, b] = k.split('|'); return { c, p, b, v: agg[k] }; });
    const tot = (key, id) => fl.filter(f => f[key] === id).reduce((s, f) => s + f.v, 0);
    const bo = { ca: 0, us: 1, al: 2, ad: 3, of: 3 };
    const colC = [...new Set(fl.map(f => f.c))].sort((a, b) => (bo[d.blocOf(a)] - bo[d.blocOf(b)]) || ((a[0] === '_') - (b[0] === '_')) || (tot('c', b) - tot('c', a)));
    const colK = [...new Set(fl.map(f => f.p))].sort((a, b) => (a === '_more') - (b === '_more') || tot('p', b) - tot('p', a));
    const colB = [...new Set(fl.map(f => f.b))].sort((a, b) => tot('b', b) - tot('b', a));
    const top = 30, avail = H - top - 14, MIN = 19, GAP = 5;
    const lay = (ids, key) => { let s = 1; const v = ids.map(i => tot(key, i)); for (let it = 0; it < 30; it++) { const used = v.reduce((a, x) => a + Math.max(x * s, MIN), 0) + GAP * (ids.length - 1); s *= Math.min(1.15, avail / used); } const o = {}; let y = top; ids.forEach((i, j) => { const h = Math.max(v[j] * s, 1.5), slot = Math.max(v[j] * s, MIN); o[i] = { y: y + (slot - h) / 2, h, v: v[j], s, inO: 0, outO: 0 }; y += slot + GAP; }); return o; };
    const LC = lay(colC, 'c'), LK = lay(colK, 'p'), LB = lay(colB, 'b');
    const sc = Math.min(LC[colC[0]].s, LK[colK[0]].s, LB[colB[0]].s);
    [LC, LK, LB].forEach(L => Object.values(L).forEach(n => { const nh = Math.max(n.v * sc, 1.5); n.y += (n.h - nh) / 2; n.h = nh; }));
    const xC = 196, xK = 520, xB = 870, bw = 11;
    const band = (x1, y1, x2, y2, h, col, op, key) => { const m = (x1 + x2) / 2; const a = y1 + h / 2, c = y2 + h / 2; return `<path d="M${x1} ${a}L${x2} ${c}" fill="none" stroke="${col}" stroke-width="${op > .6 ? 1.8 : 1.1}" opacity="${op > .4 ? .9 : .15}"${key ? ` data-tr-sel="${key}" style="cursor:pointer"` : ''}/>`; };
    const slC = sl ? new Set((TR.basis === 'nat' ? (sl.src === 'canada' ? [['CAN', 1]] : sl.nat) : sl.al).map(x => cKey(x[0]))) : null;
    const hl = f => !sel ? true : sl ? (f.p === sl.hs4 && f.b === sl.bill && slC.has(f.c)) : sel.startsWith('c:') ? f.c === sel.slice(2) : sel.startsWith('b:') ? f.b === sel.slice(2) : f.p === sel;
    let g = `<text x="${xC + bw}" y="16" class="l" font-size="10.5" fill="#4D4D4D" text-anchor="end">Where the supply comes from</text><text x="${xK}" y="16" class="l" font-size="10.5" fill="#4D4D4D">Product class</text><text x="${xB + bw}" y="16" class="l" font-size="10.5" fill="#4D4D4D" text-anchor="end">Bill</text>`;
    // left links, ordered by class position
    fl.slice().sort((a, b) => colC.indexOf(a.c) - colC.indexOf(b.c) || colK.indexOf(a.p) - colK.indexOf(b.p) || colB.indexOf(a.b) - colB.indexOf(b.b)).forEach(f => { const A = LC[f.c], B = LK[f.p], h = f.v * sc; f.y1 = A.y + A.outO; A.outO += h; f.y2 = B.y + B.inO; B.inO += h; f.h = h; });
    fl.slice().sort((a, b) => colK.indexOf(a.p) - colK.indexOf(b.p) || colB.indexOf(a.b) - colB.indexOf(b.b) || colC.indexOf(a.c) - colC.indexOf(b.c)).forEach(f => { const A = LK[f.p], B = LB[f.b], h = f.v * sc; f.y3 = A.y + A.outO; A.outO += h; f.y4 = B.y + B.inO; B.inO += h; });
    const colF = f => COLK(d.blocOf(f.c));
    fl.forEach(f => { const on = hl(f); g += band(xC + bw, f.y1, xK, f.y2, Math.max(f.h, .4), colF(f), on ? (sel ? .72 : .5) : .1); });
    fl.forEach(f => { const on = hl(f); g += band(xK + bw, f.y3, xB, f.y4, Math.max(f.h, .4), colF(f), on ? (sel ? .72 : .5) : .1); });
    const nm = { _al: 'Other allied countries', _of: 'Other countries', _more: (ks.length - keepK.size) + ' more classes' };
    colC.forEach(c => { const n = LC[c], k = d.blocOf(c), id = c[0] === '_' ? '' : 'c:' + c, on = sel === id;
      g += `<rect x="${xC}" y="${n.y}" width="${bw}" height="${Math.max(n.h, 1.5)}" fill="${COLK(k)}"${id ? ` data-tr-sel="${id}" style="cursor:pointer"` : ''}/>`;
      g += `<text x="${xC - 8}" y="${n.y + n.h / 2 + 4}" text-anchor="end" font-size="12" fill="${on ? '#051C2C' : '#051C2C'}" font-weight="600"${id ? ` data-tr-sel="${id}" style="cursor:pointer"` : ''}>${esc(c[0] === '_' ? nm[c] : d.cty(c)[0])} <tspan font-weight="500" fill="#4D4D4D" class="m" font-size="10.5">${fm(n.v)}</tspan></text>`; });
    colK.forEach(c => { const n = LK[c], on = sel === c || (sl && sl.hs4 === c), id = c === '_more' ? '' : c;
      g += `<rect x="${xK}" y="${n.y}" width="${bw}" height="${Math.max(n.h, 1.5)}" fill="${on ? '#051C2C' : '#051C2C'}"${id ? ` data-tr-sel="${id}" style="cursor:pointer"` : ''}/>`;
      g += `<text x="${xK + bw + 7}" y="${n.y + n.h / 2 + 4}" font-size="12" fill="#051C2C" font-weight="${on ? 700 : 600}" paint-order="stroke" stroke="#fff" stroke-width="3.5"${id ? ` data-tr-sel="${id}" style="cursor:pointer"` : ''}>${esc(id ? cut(d.name(c), 30) : nm[c])} <tspan font-weight="500" fill="#4D4D4D" class="m" font-size="10.5">${fm(n.v)}</tspan></text>`; });
    colB.forEach(b => { const n = LB[b], on = sel === 'b:' + b;
      g += `<rect x="${xB}" y="${n.y}" width="${bw}" height="${Math.max(n.h, 1.5)}" fill="#8FB0FF" data-tr-sel="b:${b}" style="cursor:pointer"/>`;
      g += `<text x="${xB + bw + 8}" y="${n.y + n.h / 2 - 2}" font-size="13" fill="${on ? '#051C2C' : '#051C2C'}" font-weight="700" data-tr-sel="b:${b}" style="cursor:pointer">${BN[b]}</text><text x="${xB + bw + 8}" y="${n.y + n.h / 2 + 12}" font-size="10.5" class="m" fill="#4D4D4D">${fm(n.v)} a year</text>`; });
    if (window.buyTree) return { g: buyTree(fl.map(f => ({ c: f.c, k: d.blocOf(f.c), n: f.c[0] === '_' ? nm[f.c] : d.cty(f.c)[0], id: f.c[0] === '_' ? '' : 'c:' + f.c, p: f.p, pn: f.p === '_more' ? nm._more : d.name(f.p), v: f.v })), H), n: fl.length };
    return { g, n: fl.length };
  }

  // ---------- view 3: complexity ----------
  function vCx(W, H) {
    const d = dv(), T = d.T, sel = TR.sel, P = d.P;
    const SW = 640, X0 = 54, X1 = SW - 20, Y0 = 26, Y1 = H - 44;
    const ds = d.S.map(c => P(c)[6]), ps = d.S.map(c => P(c)[3]);
    const dmin = Math.floor(Math.min(...ds) * 50) / 50, dmax = Math.ceil(Math.max(...ds) * 50) / 50, pmin = Math.floor(Math.min(...ps) * 2) / 2, pmax = Math.ceil(Math.max(...ps) * 2) / 2;
    const sx = v => X0 + (v - dmin) / (dmax - dmin) * (X1 - X0), sy = v => Y1 - (v - pmin) / (pmax - pmin) * (Y1 - Y0);
    let g = `<rect x="${X0}" y="${Y0}" width="${sx(d.dMed) - X0}" height="${sy(0) - Y0}" fill="#E8F1FD" opacity=".7"/><text x="${X0 + 8}" y="${Y0 + 15}" class="l" font-size="10" fill="#051C2C">Nearer than the median, more complex than average</text>`;
    for (let v = pmin; v <= pmax + 1e-9; v += 0.5) g += `<line x1="${X0}" x2="${X1}" y1="${sy(v)}" y2="${sy(v)}" stroke="${Math.abs(v) < 1e-9 ? '#B3B3B3' : '#EFEFEF'}"/><text x="${X0 - 6}" y="${sy(v) + 3.5}" text-anchor="end" font-size="10" class="m" fill="#6B6B6B">${v.toFixed(1)}</text>`;
    for (let v = dmin; v <= dmax + 1e-9; v += 0.04) g += `<text x="${sx(v)}" y="${Y1 + 16}" text-anchor="middle" font-size="10" class="m" fill="#6B6B6B">${v.toFixed(2)}</text>`;
    g += `<line x1="${X0}" x2="${X1}" y1="${Y1}" y2="${Y1}" stroke="#B3B3B3"/><text x="${X0}" y="${Y1 + 34}" font-size="11" fill="#4D4D4D">← nearer to what Canada already makes</text><text x="${X1}" y="${Y1 + 34}" font-size="11" fill="#4D4D4D" text-anchor="end">distance, further →</text><text x="14" y="${(Y0 + Y1) / 2}" font-size="11" fill="#4D4D4D" transform="rotate(-90 14 ${(Y0 + Y1) / 2})" text-anchor="middle">product complexity (Atlas)</text>`;
    const top3 = d.opp.slice(0, 3).map(x => x[0]), R = c => 4 + Math.sqrt((d.byK[c] || 0) / 50) * 6;
    const marks = d.S.map(c => ({ x: sx(P(c)[6]), y: sy(P(c)[3]), r: R(c) + 2 }));
    d.S.forEach(c => { const p = P(c), x = sx(p[6]), y = sy(p[3]), t3 = top3.includes(c), on = c === sel;
      if (t3) g += `<circle cx="${x}" cy="${y}" r="${R(c) + 6}" fill="#C9D6FF" opacity=".8"/>`;
      g += `<circle cx="${x}" cy="${y}" r="${R(c)}" fill="${p[5] ? '#C9D6FF' : '#fff'}" stroke="${on ? '#051C2C' : p[5] ? '#051C2C' : '#051C2C'}" stroke-width="${on ? 2.6 : 1.3}" data-tr-sel="${c}" style="cursor:pointer"/>`; });
    const ord = d.S.slice().sort((a, b) => (b === sel) - (a === sel) || top3.includes(b) - top3.includes(a) || (d.byK[b] || 0) - (d.byK[a] || 0));
    const pl = place(ord.map(c => ({ id: c, t: cut(d.name(c), 26), fs: top3.includes(c) ? 11 : 10, x: sx(P(c)[6]), y: sy(P(c)[3]), r: R(c) + 1 })), [X0 + 2, Y0 + 20, X1 + 16, Y1 - 2], marks);
    g += pl.map(o => lab(o, o.it.id === sel ? '#051C2C' : '#051C2C', top3.includes(o.it.id) || o.it.id === sel ? 700 : 500)).join('');
    const missed = d.S.filter(c => !pl.find(o => o.it.id === c));
    // country ladder
    const LX = SW + 70, cs = T.c, emin = -2, emax = Math.ceil(Math.max(...cs.map(x => x[2])));
    const ly = v => Y0 + 10 + (emax - Math.max(v, emin)) / (emax - emin) * (Y1 - Y0 - 10), nLow = cs.filter(x => x[2] < emin).length;
    g += `<line x1="${SW + 12}" x2="${SW + 12}" y1="${Y0 - 14}" y2="${Y1 + 30}" stroke="#ECECEC"/><text x="${LX - 30}" y="${Y0 - 2}" class="l" font-size="10.5" fill="#4D4D4D">Country complexity, 2024</text>`;
    for (let v = emin; v <= emax; v++) g += `<text x="${LX - 26}" y="${ly(v) + 3.5}" text-anchor="end" font-size="10" class="m" fill="#6B6B6B">${v > 0 ? '+' : ''}${v}</text>`;
    if (nLow) g += `<text x="${LX + 14}" y="${ly(emin) + 4}" font-size="10.5" fill="#6B6B6B">${nLow} countries below −2 sit at the floor</text>`;
    g += `<line x1="${LX}" x2="${LX}" y1="${ly(emax)}" y2="${ly(emin)}" stroke="#D9D9D9"/>` + cs.map(x => `<line x1="${LX - 7}" x2="${LX + 7}" y1="${ly(x[2]).toFixed(1)}" y2="${ly(x[2]).toFixed(1)}" stroke="#C3CAD2"/>`).join('');
    // name Canada, its main suppliers to the space bills and the top three
    const sup = Object.keys(d.byC).filter(k => k[0] !== '_' && k !== 'CAN').sort((a, b) => d.byC[b] - d.byC[a]).slice(0, 7);
    const nameSet = ['CAN', ...sup, ...cs.slice(0, 2).map(x => x[0])].filter((v, i, a) => a.indexOf(v) === i && cs.find(x => x[0] === v));
    const r14 = cs.slice().sort((a, b) => (b[3] ?? -9) - (a[3] ?? -9)).findIndex(x => x[0] === 'CAN');
    const rows = nameSet.map(iso => { const i = cs.findIndex(x => x[0] === iso); return { iso, i, y: ly(cs[i][2]), e: cs[i][2], e14: cs[i][3] }; }).sort((a, b) => a.y - b.y);
    for (let k = 1; k < rows.length; k++) rows[k].ly = Math.max(rows[k].y, (rows[k - 1].ly || rows[k - 1].y) + 15); rows[0].ly = rows[0].y;
    const over = (rows[rows.length - 1].ly) - (Y1 + 4); if (over > 0) for (let k = rows.length - 1; k >= 0; k--) { rows[k].ly -= over; if (k && rows[k - 1].ly > rows[k].ly - 15) rows[k - 1].ly = rows[k].ly - 15; else break; }
    rows.forEach(r => { const ca = r.iso === 'CAN', on = sel === 'c:' + r.iso, k = d.cty(r.iso)[1], col = ca ? '#051C2C' : COLK(k);
      if (ca && r.e14 != null) g += `<line x1="${LX - 14}" x2="${LX - 14}" y1="${ly(r.e14)}" y2="${r.y - 3}" stroke="#051C2C" stroke-width="1.4" marker-end="url(#trA)"/>`;
      g += `<line x1="${LX - 9}" x2="${LX + 9}" y1="${r.y}" y2="${r.y}" stroke="${col}" stroke-width="3"/><path d="M${LX + 24} ${r.y}L${LX + 34} ${r.ly}L${LX + 40} ${r.ly}" fill="none" stroke="#C3CAD2" stroke-width=".8"/>`;
      g += `<text x="${LX + 44}" y="${r.ly + 4}" font-size="${ca ? 12.5 : 11.5}" fill="${on ? '#051C2C' : ca ? '#051C2C' : '#051C2C'}" font-weight="${ca || on ? 700 : 600}" data-tr-sel="c:${r.iso}" style="cursor:pointer">${esc(d.cty(r.iso)[0])} <tspan class="m" font-size="10" font-weight="500" fill="#6B6B6B">#${r.i + 1}${ca && r14 >= 0 ? ', was #' + (r14 + 1) + ' in 2014' : ''}</tspan></text>`; });
    g += `<defs><marker id="trA" viewBox="0 0 8 8" refX="4" refY="7" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L4 7L7 1" fill="none" stroke="#051C2C" stroke-width="1.4"/></marker></defs>`;
    return { g, missed, top3, cs };
  }

  // ---------- line-level words ----------
  const TWD = { 1: 'source on record', 2: 'named as possible sources', 3: 'national imports, no firm on record' };
  const CLW = { ca: 'Canadian-controlled', us: 'US-controlled', al: 'controlled from an ally or middle power', of: 'controlled from another foreign country' };
  const cn = (d, iso) => iso === '_of' ? 'other countries' : d.cty(iso)[0];
  const andJ = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  // what the line-level reading says against the national import mix for the same product line
  function contrast(d, l) {
    const nt = l.nat.filter(x => x[0] !== '_of')[0], lt = l.al[0], prod = lc(d.T.hs6[l.hs6][0]);
    if (!nt) return 'No import mix is on file for this product line.';
    if (lt && lt[0] === nt[0]) return `Both readings agree: ${the(cn(d, nt[0]))} leads, as it does in Canada's imports of ${prod} (${pc(nt[1])}).`;
    const head = `Canada imports ${prod} mostly from ${the(cn(d, nt[0]))} (${pc(nt[1])}), but `;
    if (l.tier === 1) return head + `the source on record for this line is ${CLW[l.k]}.`;
    if (l.tier === 2) { const cs = [...new Set(l.cand.map(f => the(cn(d, f.iso))))]; return head + (l.cand.length > 1 ? `the firms named on this line as possible sources are controlled from ${andJ(cs)}.` : `the firm named on this line as a possible source is controlled from ${cs[0]}.`); }
    return head + (l.cls ? `the source on record is ${CLW[l.cls]}, so the Pharos view reads ${the(cn(d, lt[0]))} first.` : `no firm is on record, so the Pharos view keeps the import mix.`);
  }
  const firmH = (d, f) => `${f.id ? `<span data-tr-obj="${esc(f.id)}" style="cursor:pointer;color:#051C2C;font-weight:600">${esc(cut(f.n, 38))}</span>` : `<b style="font-weight:600">${esc(cut(f.n, 38))}</b>`} <span style="color:#4D4D4D">${f.iso ? 'controlled from ' + esc(the(cn(d, f.iso))) : 'country not on record'}${f.burl ? ', supply relationship to be determined' : ''}</span>`;

  // ---------- right panel ----------
  function panel() {
    const d = dv(), T = d.T, sel = TR.sel, nat = TR.basis === 'nat'; let h = '';
    const sec = (t, body) => `<div style="padding:7px 18px 0"><span class="lab">${t}</span><div style="font-size:12.5px;color:#051C2C;margin-top:2px;line-height:1.38">${body}</div></div>`;
    const bar = segs => `<svg width="364" height="10" style="display:block;margin-top:4px">${(() => { let x = 0; return segs.filter(s => s[1] > 0).map(s => { const w = s[1] * 364, r = `<rect x="${x}" y="0" width="${Math.max(w - 1, 0.5)}" height="10" fill="${s[0]}"/>`; x += w; return r; }).join(''); })()}</svg>`;
    const mix = (a, n) => a.slice(0, n).map(x => `${esc(cn(d, x[0]))} ${pc(x[1])}`).join(', ') + (a.length > n ? ', and others' : '');
    const segOf = a => a.map(x => [COLK(d.blocOf(x[0])), x[1]]);
    const L = sel && sel.startsWith('l:') ? d.lineById[sel.slice(2)] : null;
    if (L) {
      const nF = L.firms.length;
      h += `<div style="padding:12px 18px 2px"><div class="h" style="font-size:16px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${esc(L.n)}">${esc(L.n)}</div><div style="font-size:11.5px;color:#4D4D4D;margin-top:3px;line-height:1.35">${BL[L.bill]} bill line · ${fm(L.a)} a year · product class <span data-tr-sel="${L.hs4}" style="cursor:pointer;color:#051C2C;font-weight:600">${esc(cut(d.name(L.hs4), 34))}</span> · <span data-tr-line="${L.id}" style="cursor:pointer;color:#051C2C;font-weight:600">open on the Operations board ›</span></div></div>`;
      h += sec(`Pharos view: ${TWD[L.tier]}`, `${L.tier === 1 ? `The source on record is ${CLW[L.k]}, so the line is read from ${the(cn(d, L.al[0][0]))}.` : L.tier === 2 ? `No country on record; split evenly across the firms named as possible sources: ${mix(L.al, 3)}.` : `No firm on record${L.cls ? `; the source on record is ${CLW[L.cls]}, so only those import partners count` : ''}: ${mix(L.al, 2)}.`}${bar(segOf(L.al))}`);
      h += sec(`Firms named on the line${nF ? ' (' + nF + ')' : ''}`, nF ? L.firms.slice(0, 3).map(f => firmH(d, f)).join('<br>') + (nF > 3 ? `<br><span style="color:#4D4D4D">and ${nF - 3} more</span>` : '') : 'No firm is named on this line.');
      h += sec('National imports of this product line', `${mix(L.nat, 3)}.${bar(segOf(L.nat))}<div style="margin-top:5px">${contrast(d, L)}</div>`);
    } else if (sel && sel.startsWith('c:')) {
      const iso = sel.slice(2), c = d.cty(iso), i = T.c.findIndex(x => x[0] === iso), r = T.c[i];
      const ks = Object.keys(d.byCK).filter(k => k.startsWith(iso + '|')).map(k => [k.split('|')[1], d.byCK[k]]).sort((a, b) => b[1] - a[1]);
      const v = d.byC[iso] || 0;
      h += `<div style="padding:12px 18px 2px"><div class="h" style="font-size:17px">${esc(c[0])}</div><div style="font-size:11.5px;color:#4D4D4D;margin-top:2px">${iso === 'CAN' ? 'Home economy' : 'Counted as ' + KN[c[1]]}</div></div>`;
      h += sec('Complexity', r ? `Ranks ${i + 1} of ${T.c.length} on the Atlas country complexity index in 2024 (${r[2] > 0 ? '+' : ''}${r[2].toFixed(2)})${r[3] != null ? `, ${r[2] < r[3] ? 'down' : 'up'} from ${r[3] > 0 ? '+' : ''}${r[3].toFixed(2)} in 2014` : ''}.` : 'Not ranked by the Atlas.');
      h += sec(iso === 'CAN' ? 'On the space bills' : 'What it supplies to the space bills', v ? `${fm(v)} a year, ${pc(v / d.total)} of the mapped bill value, ${nat ? 'read through Canada\'s imports' : 'on the Pharos view, line by line'}. Largest: ${ks.slice(0, 3).map(k => `<span data-tr-sel="${k[0]}" style="cursor:pointer;color:#051C2C;font-weight:600">${esc(d.name(k[0]))}</span> ${fm(k[1])}`).join(', ')}${ks.length > 3 ? `, and ${ks.length - 3} more` : ''}.` : 'Not among the supply countries on the mapped bill lines.');
      if (!nat) { const fs = []; d.lines.forEach(l => l.tier === 2 && l.cand.forEach(f => { if (f.iso === iso && !fs.find(x => x.n === f.n)) fs.push(f); })); if (fs.length) h += sec('Firms named as possible sources', fs.slice(0, 4).map(f => firmH(d, f)).join('<br>') + (fs.length > 4 ? `<br><span style="color:#4D4D4D">and ${fs.length - 4} more</span>` : '')); }
    } else if (sel && sel.startsWith('b:')) {
      const b = sel.slice(2), ks = Object.keys(d.byK).map(k => [k, d.F.filter(x => x[2] === b && x[1] === k).reduce((s, x) => s + x[3], 0)]).filter(x => x[1] > 0).sort((a, b2) => b2[1] - a[1]);
      const bb = { ca: 0, al: 0, us: 0, of: 0 }; d.F.filter(x => x[2] === b).forEach(x => { const k = d.blocOf(x[0]); bb[k === 'ad' ? 'of' : k] += x[3]; }); const v = d.byB[b];
      const bl = d.lines.filter(l => l.bill === b), tv = [0, 0, 0, 0]; bl.forEach(l => tv[l.tier] += l.a);
      h += `<div style="padding:12px 18px 2px"><div class="h" style="font-size:17px">${BL[b]}</div><div style="font-size:11.5px;color:#4D4D4D;margin-top:2px">Bill of materials · ${bl.length} goods lines mapped to a product class</div></div>`;
      h += sec(`Who it depends on, ${nat ? 'by national imports' : 'Pharos view'}`, `${fm(v)} a year mapped: Canada ${pc(bb.ca / v)}, United States ${pc(bb.us / v)}, allied ${pc(bb.al / v)}, other foreign ${pc(bb.of / v)}.${bar([[C.ca, bb.ca / v], [C.us, bb.us / v], [C.al, bb.al / v], [C.of, bb.of / v]])}`);
      if (!nat) h += sec('How the Pharos view reads it', `${pc(tv[1] / v)} from the source on record, ${pc(tv[2] / v)} from firms named as possible sources, ${pc(tv[3] / v)} from national imports.`);
      h += sec('Largest classes', ks.slice(0, 4).map(k => `<span data-tr-sel="${k[0]}" style="cursor:pointer;color:#051C2C;font-weight:600">${esc(d.name(k[0]))}</span> ${fm(k[1])}`).join(', ') + (ks.length > 4 ? `, and ${ks.length - 4} more.` : '.'));
    } else if (sel && d.ix[sel] != null) {
      const p = d.P(sel), s = T.space[sel], sp = d.supOf(sel), rd = s ? d.read(sel) : null, bills = TR.tab === 'bills';
      const caX = p[8] * FX, wsh = p[7] ? p[8] / p[7] : 0;
      h += `<div style="padding:12px 18px 2px"><div class="h" style="font-size:17px;line-height:1.2">${esc(d.name(sel))} <span class="mono" style="font-size:10.5px;color:#9A9A9A;font-weight:400">HS ${sel}</span></div><div style="font-size:11.5px;color:#4D4D4D;margin-top:3px;line-height:1.35">${bills && s ? 'On the bills as ' + cut([...new Set(d.lines.filter(l => l.hs4 === sel).map(l => T.hs6[l.hs6][0].toLowerCase()))].slice(0, 2).join(', '), 58) + '.' : `${s ? 'On the bills as ' + [...new Set(d.lines.filter(l => l.hs4 === sel).map(l => T.hs6[l.hs6][0].toLowerCase()))].slice(0, 3).join(', ') : d.T.sec[p[2]] + ' class, not drawn on by the mapped space bills'}. World trade US$${p[7] >= 1000 ? (p[7] / 1000).toFixed(1) + 'B' : Math.round(p[7]) + 'M'}.`}</div></div>`;
      if (s) { const v = strength(sel); h += `<div data-keep style="display:flex;gap:12px;align-items:center;padding:8px 18px 0">${scoreRing(v, 4.5, 25)}<div style="font-size:13px;line-height:1.35;color:#051C2C"><b>${v >= 75 ? 'Strong for the mission' : v >= 50 ? 'Fairly strong for the mission' : v >= 25 ? 'Weak for the mission' : 'Very weak for the mission'}</b><br><span style="color:#4D4D4D;font-size:12px">60 for Canada’s exports, 40 for safe sources</span></div></div>`; }
      if (!bills || !s) h += sec("Canada's position", `${p[5] ? '<b style="color:#051C2C">Exports with advantage</b>' : 'No export advantage yet'}: export share ${(Math.floor(p[4] * 100) / 100).toFixed(2)} times the world average, ${fm(caX)} exported, ${pc(wsh)} of world exports. Complexity ${p[3] > 0 ? '+' : ''}${p[3].toFixed(2)}, distance ${p[6].toFixed(2)}${s ? ` (${d.dS.indexOf(p[6]) + 1} of ${d.S.length} space classes by nearness)` : ''}.`);
      if (s) {
        const segs = [];
        sp.list.forEach(x => segs.push([COLK(d.blocOf(x[0])), x[1]])); segs.push([C.of, sp.rest]);
        h += sec('Who supplies Canada', `${fm(s.imp)} imported in 2024 (${fm(s.imp19)} in 2019): ${sp.list.slice(0, 3).map(x => `${esc(d.cty(x[0])[0])} ${pc(x[1])}`).join(', ')}.${bar(segs)}`);
        const ls = d.lines.filter(l => l.hs4 === sel).sort((a, b) => b.a - a.a);
        if (bills) {
          const fb = d.B.firm, own = Object.keys(fb.byCK).filter(k => k.endsWith('|' + sel)).map(k => [k.split('|')[0], fb.byCK[k]]).sort((a, b) => b[1] - a[1]), ot = own.reduce((a, x) => a + x[1], 0);
          const nt = sp.list[0], lt = own[0];
          const cx = !nt || !lt ? '' : lt[0] === nt[0] ? `Both readings put ${the(cn(d, nt[0]))} first.` : `Canada imports this class mostly from ${the(cn(d, nt[0]))} (${pc(nt[1])}), but line by line the Pharos view reads ${the(cn(d, lt[0]))} first (${pc(lt[1] / ot)} of its bill value).`;
          h += sec('Pharos view, line by line', `${own.slice(0, 3).map(x => `${esc(cn(d, x[0]))} ${pc(x[1] / ot)}`).join(', ')}${own.length > 3 ? ', and others' : ''}.${bar(own.map(x => [COLK(d.blocOf(x[0])), x[1] / ot]))}<div style="margin-top:4px">${cx}</div>`);
          h += sec('Bill lines in this class, by tier', ls.slice(0, 3).map(l => `<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><span data-tr-sel="l:${l.id}" style="cursor:pointer;color:#051C2C;font-weight:600">${esc(cut(l.n.replace(/ \(.*\)/, ''), 26))}</span> <span style="color:#4D4D4D">${BN[l.bill]} · ${fm(l.a)} · ${l.tier === 1 ? 'on record' : l.tier === 2 ? 'possible sources' : 'imports'}</span></div>`).join('') + (ls.length > 3 ? `<span style="color:#4D4D4D">and ${ls.length - 3} more line${ls.length - 3 > 1 ? 's' : ''}</span>` : ''));
        } else h += sec('Bills that use it', ls.slice(0, 3).map(l => `<span data-tr-line="${l.id}" style="cursor:pointer;color:#051C2C;font-weight:600">${esc(cut(l.n.replace(/ \(.*\)/, ''), 34))}</span> <span style="color:#4D4D4D">${BN[l.bill]} · ${fm(l.a)} a year</span>`).join('<br>') + (ls.length > 3 ? `<br><span style="color:#4D4D4D">and ${ls.length - 3} more line${ls.length - 3 > 1 ? 's' : ''}</span>` : ''));
        if (!bills) h += `<div style="padding:8px 18px 0;display:flex;gap:10px;align-items:baseline"><span class="chip c-per" style="background:${rd[0] === 'Build' ? '#C9D6FF' : '#C9D6FF'}">${rd[0]}</span><span style="font-size:12px;color:#051C2C;line-height:1.35">${rd[1]}</span></div>`;
      } else h += sec('Supply', `Partner and bill detail is held only for the ${d.S.length} classes the space bills draw on.`);
    } else h += `<div style="padding:14px 18px;font-size:13px;color:#4D4D4D">Select a named mark to read it here.</div>`;
    return h;
  }

  function recs() {
    const d = dv(), T = d.T, tab = TR.tab;
    if (tab === 'make') return d.S.filter(c => !d.P(c)[5] && d.P(c)[3] > 0).sort((a, b) => d.P(a)[6] - d.P(b)[6]).slice(0, 3).map(c => [c, 'Build', `Distance ${d.P(c)[6].toFixed(2)}, complexity +${d.P(c)[3].toFixed(2)}; ${fm(d.byK[c] || 0)} a year on the bills.`]);
    if (tab === 'bills') return d.swap.slice(0, 3).map(x => { const ls = d.lines.filter(l => l.hs4 === x[0]), n3 = ls.filter(l => l.tier === 3).length; return [x[0], TR.basis === 'nat' ? 'Move to an allied source' : n3 ? 'Name an allied source' : 'Move to an allied source', `${fm(x[1])} a year on non-allied supply${x[2] ? ', most from ' + the(d.cty(x[2][0])[0]) : ''}; ${TR.basis !== 'nat' && n3 ? `${n3} of ${ls.length} line${ls.length > 1 ? 's' : ''} with no firm on record; ` : ''}allies hold ${pc(x[3])} of world exports.`]; });
    return d.opp.slice(0, 3).map(x => [x[0], d.read(x[0])[0], `Complexity +${d.P(x[0])[3].toFixed(2)} at distance ${d.P(x[0])[6].toFixed(2)}; Canada exports ${pc(d.P(x[0])[8] / d.P(x[0])[7])} of world trade today.`]);
  }

  function view() {
    const d = dv(), T = d.T, tab = TR.tab = ['make', 'bills', 'cx'].includes(TR.tab) ? TR.tab : 'make';
    const rc = recs();
    
    const W = 1040, H = (tab === 'bills' ? 556 : 590) + extraH(), nat = TR.basis === 'nat';
    const fr = k => 1 - (d.B[k].byBloc.ca || 0) / d.B[k].total, tv = d.tierV;
    const nAdv = T.p.filter(p => p[5]).length, sAdv = d.S.filter(c => d.P(c)[5]).length;
    const bb = d.byBloc, foreign = 1 - (bb.ca || 0) / d.total;
    const topC = Object.keys(d.byC).filter(k => k[0] !== '_' && k !== 'CAN').sort((a, b) => d.byC[b] - d.byC[a])[0];
    const pair = Object.keys(d.byCK).filter(k => !k.startsWith('CAN|') && k[0] !== '_').sort((a, b) => d.byCK[b] - d.byCK[a])[0].split('|');
    const can = T.c.findIndex(x => x[0] === 'CAN'), can14 = T.c.slice().sort((a, b) => (b[3] ?? -9) - (a[3] ?? -9)).findIndex(x => x[0] === 'CAN');
    const answer = tab === 'bills' ? (nat ? `By national imports, ${pc(foreign)} of the space bills' goods value is foreign-supplied, most from ${the(d.cty(topC)[0])}; line by line, the Pharos view reads ${pc(fr('firm'))}.` : `On the Pharos view, read line by line, ${pc(foreign)} of the space bills' goods value is foreign-supplied, most from ${the(d.cty(topC)[0])}; national imports alone would say ${pc(fr('nat'))}.`) : `Canada has export advantage in ${sAdv} of the ${d.S.length} product classes its space bills use; ${pc(foreign)} of their goods value is foreign-supplied, most from ${the(d.cty(topC)[0])}.`;
    if (!TR.sel || (TR.sel[1] !== ':' && d.ix[TR.sel] == null)) TR.sel = tab === 'bills' ? pair[1] : rc[0] ? rc[0][0] : d.S[0];
    let body, title, sub, note;
    if (tab === 'make') {
      const r = vMake(W, H); body = r.g;
      title = `Canada exports with advantage in ${nAdv.toLocaleString('en-CA')} of ${T.codes.length.toLocaleString('en-CA')} product classes, but in only ${sAdv} of the ${d.S.length} the space bills draw on`;
      sub = 'Each dot is a traded product class, placed near the classes the same countries export together; lines join the most related pairs; the crowded core is spread out.';
      note = `<b style="color:#051C2C">Coloured, with a score</b>: the ${d.S.length} classes the launch needs. A high score means Canada exports it well and the sources are Canadian or allied. <b style="color:#051C2C">Grey</b>: everything else, filled where Canada exports with advantage; dashed rings, Canada's ${r.big.length} largest other exports. Unlabelled dots are the other ${(T.codes.length - d.S.length - r.big.length).toLocaleString('en-CA')} classes, sized by world trade.${r.missed.length ? ` ${r.missed.length} names did not fit; select from the lists at right.` : ''}<br>${scoreKey}`;
    } else if (tab === 'bills') {
      const r = vBills(W, H); body = r.g;
      const c = d.cty(pair[0])[0];
      title = `${pc(foreign)} of the space bills' goods value rests on foreign supply; the heaviest single dependence is ${lc(d.name(pair[1]))} from ${the(c)}, ${fm(d.byCK[pair.join('|')])} a year`;
      sub = nat ? 'Width: value a year at demand on file. A line with a Canadian source on record flows from Canada; any other line follows Canada\'s 2024 imports of its product line.' : 'Rule, line by line: the source on record, else the firms named as possible sources split evenly, else Canada\'s 2024 imports of the product line.';
      note = `<span style="white-space:nowrap"><svg width="12" height="10"><rect width="12" height="10" fill="${C.ca}"/></svg> Canada ${pc((bb.ca || 0) / d.total)}</span> &nbsp; <span style="white-space:nowrap"><svg width="12" height="10"><rect width="12" height="10" fill="${C.us}"/></svg> United States ${pc((bb.us || 0) / d.total)}</span> &nbsp; <span style="white-space:nowrap"><svg width="12" height="10"><rect width="12" height="10" fill="${C.al}"/></svg> Allied and middle powers ${pc((bb.al || 0) / d.total)}</span> &nbsp; <span style="white-space:nowrap"><svg width="12" height="10"><rect width="12" height="10" fill="${C.of}"/></svg> Other foreign, adversary states included ${pc((bb.of || 0) / d.total)}</span><br>${nat ? '' : (() => { const segs = [[1, '#051C2C'], [2, '#5F7A96'], [3, '#C3CAD2']]; let x = 0; return `<svg width="150" height="10" style="vertical-align:-1px">${segs.map(sg => { const w = tv[sg[0]] / tv[0] * 150, r = `<rect x="${x.toFixed(1)}" y="0" width="${Math.max(w - 1, .5).toFixed(1)}" height="10" fill="${sg[1]}"/>`; x += w; return r; }).join('')}</svg> <b style="color:#051C2C">${pc(tv[1] / tv[0])}</b> of value is read from the source on record, <b style="color:#5F7A96">${pc(tv[2] / tv[0])}</b> from firms named as possible sources, <b style="color:#6B6B6B">${pc(tv[3] / tv[0])}</b> falls back to national imports.<br>`; })()}${d.lines.length} goods lines shown; ${d.noClass} lines without a product class are not. ${nat ? 'National imports describe Canada as a whole, not the firm on each line.' : 'A firm named as a possible source is not a confirmed supplier; its country comes from the registry.'}`;
    } else {
      const r = vCx(W, H); body = r.g;
      title = `The nearest complex opportunities are ${r.top3.map(c => d.name(c).toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}; Canada ranks ${can + 1} of ${T.c.length} on complexity, ${can14 >= 0 ? 'down from ' + (can14 + 1) + ' in 2014' : ''}`;
      sub = 'Left: the space classes by complexity and by distance from what Canada already exports with advantage. Right: every ranked country, with Canada and its main suppliers to the space bills named.';
      note = `<svg width="10" height="10" style="vertical-align:-1px"><circle cx="5" cy="5" r="4.5" fill="#C9D6FF"/></svg> Canada exports with advantage &nbsp; <svg width="10" height="10" style="vertical-align:-1px"><circle cx="5" cy="5" r="4" fill="#fff" stroke="#051C2C" stroke-width="1.2"/></svg> no advantage yet &nbsp; <svg width="14" height="14" style="vertical-align:-3px"><circle cx="7" cy="7" r="6.5" fill="#C9D6FF"/></svg> called out: the three best scores for complexity against distance in the shaded area, no advantage yet. Dot size: value a year on the bills. Grey ticks: the other ranked countries.`;
    }
    const pills = [['make', 'What Canada makes'], ['bills', 'Space bills'], ['cx', 'Complexity']].map(p => `<span data-tr-tab="${p[0]}" style="cursor:pointer;padding:6px 14px;border-radius:16px;font-size:13px;font-weight:600;${tab === p[0] ? 'background:#C9D6FF;color:#051C2C' : 'border:1px solid #D9D9D9;color:#051C2C'}">${p[1]}</span>`).join('');
    const rh = rc.map((r, i) => `<div data-tr-sel="${r[0]}" style="display:flex;gap:10px;padding:7px 18px;cursor:pointer;border-top:1px solid #F0F0F0;${TR.sel === r[0] ? 'background:#E8F1FD' : ''}"><span class="mono" style="flex:none;width:20px;height:20px;border-radius:50%;background:#C9D6FF;color:#051C2C;font-size:10.5px;display:flex;align-items:center;justify-content:center">${i + 1}</span><div style="line-height:1.3;min-width:0"><b style="font-weight:600;color:#051C2C;font-size:12.5px">${esc(d.name(r[0]))}</b> <span style="font-size:11.5px;color:#051C2C;font-weight:600">${r[1]}</span><div style="font-size:11.5px;color:#4D4D4D">${r[2]}</div></div></div>`).join('');
    window.LIVE = 1;
    const out = `${topbar('Galaxy', 'Trade and cooperation')}
    <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:14px;padding:0 20px;border-bottom:1px solid #D9D9D9"><span style="width:36px;height:36px;border-radius:8px;background:#C9D6FF;display:flex;align-items:center;justify-content:center;flex:none">${ico('out', '#051C2C', 20)}</span><div style="min-width:0"><div style="font-size:12px;color:#4D4D4D"><span data-go="galaxy" style="cursor:pointer;color:#051C2C;font-weight:600">Galaxy</span> › Trade and cooperation › Trade dependence and complexity</div><div class="h" style="font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${answer}</div></div></div>
    <div style="position:absolute;left:0;right:0;top:110px;height:44px;display:flex;align-items:center;gap:8px;padding:0 20px;border-bottom:1px solid #D9D9D9">${pills}${tab === 'bills' ? `<span style="width:1px;height:22px;background:#D9D9D9;margin:0 6px"></span>${[['firm', 'By firm on the line'], ['nat', 'By national imports']].map(p => `<span data-tr-basis="${p[0]}" style="cursor:pointer;padding:5px 12px;border-radius:14px;font-size:12px;font-weight:600;${(nat ? 'nat' : 'firm') === p[0] ? 'background:#C9D6FF;color:#051C2C' : 'border:1px solid #D9D9D9;color:#051C2C'}">${p[1]}</span>`).join('')}` : ''}<span style="flex:1"></span><span style="font-size:11.5px;color:#4D4D4D">${T.meta.src.replace(' (CC0 1.0)', '')}, ${T.meta.year}; firms and control from the registry.</span></div>
    <div class="pane" style="left:0;top:154px;width:1040px;bottom:26px;border-top:0"><div style="padding:10px 20px 0"><div class="h" style="font-size:14.5px;line-height:1.3">${title}</div><div style="font-size:11.5px;color:#4D4D4D;margin-top:2px">${sub}</div></div>
     <svg width="${W}" height="${H}" style="display:block;margin-top:6px">${body}</svg>
     <div style="position:absolute;left:20px;right:20px;bottom:8px;font-size:11px;color:#4D4D4D;line-height:1.5">${note}</div></div>
    <div class="pane vr" style="left:1040px;top:154px;width:400px;bottom:26px;border-top:0"><div class="ph"><span class="h">Selected</span><span style="font-size:11.5px;color:#4D4D4D">click any named mark</span></div>${panel()}
     <div style="position:absolute;left:0;right:0;bottom:62px"><div class="ph" style="border-top:1px solid #D9D9D9;display:flex;align-items:center;height:32px;padding:0 18px;gap:8px"><span class="h" style="font-size:13px">Recommendations</span><span style="font-size:11.5px;color:#4D4D4D">computed from the measures</span></div>${rh}</div>
     <div style="position:absolute;left:18px;right:18px;bottom:12px;display:flex;gap:10px;align-items:center"><span class="btn" data-tr-propose="1" style="padding:9px 16px">Propose to the ledger</span><span style="font-size:11px;color:#4D4D4D;line-height:1.3">A different seat approves it.</span></div></div>
    ${foot(18, 'Trade and cooperation board', 'RFI 2.2(b) multi-tier mapping, Annex A Q5 Annex B risks, Q10 dashboards by role')}`;
    window.LIVE = 0; return out;
  }

  function line(text) {
    if (!window.TRADE || !text) return '';
    const d = dv(), t = norm(text); if (!t) return '';
    let c = null;
    const l = d.lines.find(x => norm(x.n) === t) || d.lines.find(x => { const n = norm(x.n); return n.length > 5 && (t.startsWith(n) || n.startsWith(t)); });
    if (l) c = l.hs4;
    if (!c) c = d.S.find(k => norm(d.name(k)) === t) || Object.keys(d.T.hs6).map(h => [h, d.T.hs6[h]]).filter(x => norm(x[1][0]) === t).map(x => x[1][1])[0] || null;
    if (!c) return '';
    const p = d.P(c), s = d.T.space[c], sp = d.supOf(c), top = sp && sp.list[0];
    const adv = `${p[5] ? 'Canada exports the class with advantage' : 'Canada has no export advantage in the class'} (complexity ${p[3] > 0 ? '+' : ''}${p[3].toFixed(2)}, distance ${p[6].toFixed(2)})`;
    if (l) return `${l.n}: the Pharos view reads it from ${l.al.slice(0, 2).map(x => cn(d, x[0]) + ' ' + pc(x[1])).join(', ')} (${TWD[l.tier]}). ${contrast(d, l)} ${adv}.`;
    const fb = d.B.firm, own = Object.keys(fb.byCK).filter(k => k.endsWith('|' + c)).map(k => [k.split('|')[0], fb.byCK[k]]).sort((a, b) => b[1] - a[1]), ot = own.reduce((a, x) => a + x[1], 0);
    return `${d.name(c)}: line by line, the Pharos view reads ${own.length ? own.slice(0, 2).map(x => cn(d, x[0]) + ' ' + pc(x[1] / ot)).join(', ') : 'no bill line in this class'}; Canada imported ${fm(s.imp)} in 2024${top ? ', ' + pc(top[1]) + ' from ' + the(d.cty(top[0])[0]) : ''}. ${adv}.`;
  }
  return { view, line, data };
})();
function tradeView() { return TRX.view(); }
function tradeLine(text) { try { return TRX.line(text); } catch (e) { return ''; } }
HOOKS.push((ev, q) => {
  let n = q('[data-tr-tab]'); if (n) { TR.tab = n.dataset.trTab; TR.sel = null; render(); return true; }
  n = q('[data-tr-basis]'); if (n) { TR.basis = n.dataset.trBasis === 'nat' ? 'nat' : 'firm'; render(); return true; }
  n = q('[data-tr-obj]'); if (n) { window.OBJ = window.OBJ || {}; OBJ.id = n.dataset.trObj; go('object'); return true; }
  n = q('[data-tr-sel]'); if (n) { TR.sel = n.dataset.trSel; render(); return true; }
  n = q('[data-tr-line]'); if (n) { openLine(n.dataset.trLine); return true; }
  n = q('[data-tr-propose]'); if (n) { toast('Proposed to the ledger. Preview only: a different seat would approve it.'); return true; }
  return false;
});
