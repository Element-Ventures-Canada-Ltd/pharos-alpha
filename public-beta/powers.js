/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Home, top level: the middle powers space supply chain. Canada space is the first instance; its Home (game.js) opens one step in.
// Middle powers here = Canada and the 36 allied countries in trade_data.js (bloc 'al'), without the United States. World exports 2024, Harvard Atlas open data.
(function () {
  const INK = '#051C2C', SLATE = '#4D4D4D', WATER = '#8FB0FF', PALE = '#E8F1FD', OX = '#8C1D2C', GREY = '#B3B3B3';
  const LK = 'cursor:pointer;text-decoration:underline;text-underline-offset:3px;color:#051C2C;white-space:nowrap';
  const low = s => s.charAt(0).toLowerCase() + s.slice(1), pc = v => Math.round(v * 100) + '%';
  const mid = c => { const t = (TRADE.cty[c] || [])[1]; return t === 'al' || t === 'ca'; };
  let D;
  const data = () => D || (D = (() => {
    const X = TRX.data(), goods = X.S.map(k => { const s = TRADE.space[k], w = s.wb; return { k, n: X.name(k), mp: (w.al || 0) + (w.ca || 0), ad: w.ad || 0, us: w.us || 0, of: w.of || 0, top: s.wtop.map(x => ({ c: x[0], v: x[1] })) }; }).sort((a, b) => a.mp - b.mp);
    const all = Object.keys(TRADE.cty).filter(mid), C = {};
    goods.forEach(g => g.top.forEach(t => { if (mid(t.c)) (C[t.c] = C[t.c] || { c: t.c, n: TRADE.cty[t.c][0], g: [] }).g.push({ g, v: t.v }); }));
    const L = Object.values(C).sort((a, b) => b.g.length - a.g.length || a.n.localeCompare(b.n)); L.forEach(c => c.g.sort((a, b) => b.v - a.v));
    return { goods, L, by: C, all: all.length, most: goods.filter(g => g.mp >= .5).length, weak: goods.filter(g => g.mp < 1 / 3) };
  })());
  window.MPW = { data };
  // the visitor's country, read from this device's clock setting. Nothing is looked up, collected or sent; a choice made here is kept on this device only.
  const TZ = { AUS: 'Australia/', CAN: 'Canada/ America/Toronto America/Vancouver America/Edmonton America/Winnipeg America/Halifax America/St_Johns America/Regina America/Montreal America/Moncton America/Glace_Bay America/Goose_Bay America/Iqaluit America/Whitehorse America/Yellowknife America/Dawson America/Dawson_Creek America/Fort_Nelson America/Inuvik America/Cambridge_Bay America/Rankin_Inlet America/Resolute America/Creston America/Swift_Current America/Thunder_Bay America/Nipigon America/Rainy_River America/Pangnirtung America/Atikokan America/Coral_Harbour America/Blanc-Sablon', NLD: 'Europe/Amsterdam', GBR: 'Europe/London Europe/Belfast', KOR: 'Asia/Seoul', DEU: 'Europe/Berlin Europe/Busingen', FRA: 'Europe/Paris', BEL: 'Europe/Brussels', ESP: 'Europe/Madrid Atlantic/Canary Africa/Ceuta', IND: 'Asia/Kolkata Asia/Calcutta', SGP: 'Asia/Singapore', CHE: 'Europe/Zurich', CZE: 'Europe/Prague', UKR: 'Europe/Kiev Europe/Kyiv Europe/Uzhgorod Europe/Zaporozhye', ITA: 'Europe/Rome', POL: 'Europe/Warsaw', SVK: 'Europe/Bratislava', HUN: 'Europe/Budapest', AUT: 'Europe/Vienna', PRT: 'Europe/Lisbon Atlantic/Azores Atlantic/Madeira', JPN: 'Asia/Tokyo', DNK: 'Europe/Copenhagen', NOR: 'Europe/Oslo', SWE: 'Europe/Stockholm', NZL: 'Pacific/Auckland Pacific/Chatham', IRL: 'Europe/Dublin', GRC: 'Europe/Athens', SVN: 'Europe/Ljubljana', FIN: 'Europe/Helsinki', BGR: 'Europe/Sofia', ROU: 'Europe/Bucharest', LTU: 'Europe/Vilnius', MLT: 'Europe/Malta', LVA: 'Europe/Riga', EST: 'Europe/Tallinn', HRV: 'Europe/Zagreb', LUX: 'Europe/Luxembourg' };
  const YKEY = 'pharos-country', okC = c => !!(TRADE.cty[c] && mid(c));
  const fromClock = window.countryOfZone = z => { const m = z && Object.entries(TZ).find(([, L]) => L.split(' ').some(p => p.endsWith('/') ? z.startsWith(p) : z === p)); return m && okC(m[0]) ? m[0] : ''; };
  let Y; const you = window.visitor = () => { if (Y != null) return Y; let s = null; try { s = localStorage.getItem(YKEY); } catch (e) { } if (s === '' || (s && okC(s))) return (Y = s); let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { } return (Y = fromClock(z)); };
  const pickYou = c => { Y = okC(c) ? c : ''; try { localStorage.setItem(YKEY, Y); } catch (e) { } };
  const chooser = () => { const L = Object.keys(TRADE.cty).filter(mid).map(c => [c, TRADE.cty[c][0]]).sort((a, b) => a[1].localeCompare(b[1])), y = you(); return `<label data-you data-tip="Read from this device’s clock. It stays on this device." style="display:flex;align-items:center;gap:8px;font-size:14px;color:#4D4D4D;white-space:nowrap">Your country<select data-you-c aria-label="Your country" style="height:38px;max-width:190px;border:1px solid #C9CED4;border-radius:8px;background:#fff;color:#051C2C;font:600 14px 'Schibsted Grotesk',sans-serif;padding:0 8px;cursor:pointer"><option value=""${y ? '' : ' selected'}>Not chosen</option>${L.map(c => `<option value="${c[0]}"${c[0] === y ? ' selected' : ''}>${esc(c[1])}</option>`).join('')}</select></label>`; };
  const youLine = d => { const c = you(); if (!c || c === 'CAN') return ''; const n = TRADE.cty[c][0], g = (d.by[c] || { g: [] }).g, r = window.STKR && STKR().find(x => x.c === c), o = r ? r.orgs : 0;
    return `<div data-you-line data-keep style="font-size:14px;color:#051C2C;margin-top:10px;white-space:nowrap"><b style="font-weight:600">Starting from ${esc(n)}:</b> ${g.length ? `a top-five exporter of ${g.length} of the ${d.goods.length} goods` : `not yet a top-five exporter of any of the ${d.goods.length} goods`}, ${o ? o + (o === 1 ? ' organization' : ' organizations') : 'no organization'} on file${!g.length || o < 5 ? '. A thin record so far' : ''}. <span data-you-go="${c}" role="button" tabindex="0" style="${LK}">Who to ask there</span></div>`; };
  const colour = g => g.mp >= .5 ? WATER : g.mp >= 1 / 3 ? '#fff' : OX;
  function picture(d) {
    const cx = 500, cy = 236, R = 142, n = d.goods.length, sel = GAME.mp || {}, W = d.weak.length, me = you() || 'CAN';
    // weakest goods sit on the right, where their names are; the rest run round the ring in order
    const slots = d.goods.map((g, i) => { const j = i < W ? i - (W - 1) / 2 : i - (W - 1) / 2, a = j * 2 * Math.PI / n; return { g, x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }; });
    const at = {}; slots.forEach(s => at[s.g.k] = s);
    const rest = d.L.filter(c => c.c !== 'CAN').concat(d.by[me] ? [] : [{ c: me, n: TRADE.cty[me][0], g: [] }]), order = [d.by.CAN]; rest.forEach((c, i) => i % 2 ? order.push(c) : order.unshift(c));
    const N = order.length, pos = order.map((c, i) => { const a = Math.PI + (i - (N - 1) / 2) * (Math.PI * 1.36) / (N - 1); return { c, a, x: cx + 330 * Math.cos(a), y: cy + 206 * Math.sin(a), r: 9 + Math.sqrt(c.g.length) * 3 }; });
    const on = (c, g) => sel.c ? sel.c === c : sel.g ? sel.g === g : false;
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#D9D9D9"/>`;
    pos.forEach(p => p.c.g.forEach(x => { const t = at[x.g.k], hot = on(p.c.c, x.g.k); if (hot || (!sel.c && !sel.g && p.c.c === me)) { // straight in to the ring, then round it to the dot, so nothing crosses the words in the middle
      const Q = R + 17, a0 = Math.atan2(p.y - cy, p.x - cx), a1 = Math.atan2(t.y - cy, t.x - cx), da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), P = (a, r) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
      s += `<path data-mp-line d="M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${P(a0, Q)}A${Q} ${Q} 0 0 ${da > 0 ? 1 : 0} ${P(a1, Q)}L${P(a1, R)}" fill="none" stroke="${hot ? INK : WATER}" stroke-width="1.2"/>`; } }));
    s += `<circle cx="${cx}" cy="${cy}" r="${R - 26}" fill="#fff"/><text x="${cx}" y="${cy - 14}" text-anchor="middle" font-size="42" font-weight="600" fill="${INK}">${d.most} of ${n}</text>${['kinds of goods a launch needs:', 'middle powers export most', 'of what the world trades'].map((t, i) => `<text x="${cx}" y="${cy + 14 + i * 19}" text-anchor="middle" font-size="14" fill="${INK}">${t}</text>`).join('')}`;
    slots.forEach((q, i) => { const g = q.g, sl = sel.g === g.k, lit = sel.c && d.by[sel.c] && d.by[sel.c].g.some(x => x.g === g), dim = (sel.c && !lit) || (sel.g && !sl);
      const lb = i < W ? (() => { const y = cy + (i - (W - 1) / 2) * 34, x = cx + R + 62; return `<path d="M${(q.x + 9).toFixed(1)} ${q.y.toFixed(1)}L${x - 8} ${y}" stroke="#D9D9D9" fill="none"/><text x="${x}" y="${y + 1}" font-size="14" fill="${INK}" font-weight="${sl ? 600 : 400}">${esc(g.n)}</text><text x="${x}" y="${y + 16}" font-size="12" fill="${OX}">${pc(g.mp)} from middle powers</text><rect x="${x - 6}" y="${y - 14}" width="240" height="33" fill="#fff" fill-opacity="0"/>`; })() : '';
      s += `<g data-mp-g="${g.k}" role="button" tabindex="0" aria-label="${esc(g.n)}" data-tip="${esc(`${g.n}: ${pc(g.mp)} of world exports come from middle powers|China and Russia ${pc(g.ad)}, United States ${pc(g.us)}, others ${pc(g.of)}`)}" style="cursor:pointer"><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="11" fill="#fff" fill-opacity="0"/><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${sl ? 10 : 8}" fill="${colour(g)}" stroke="${sl || lit ? INK : g.mp >= 1 / 3 && g.mp < .5 ? GREY : colour(g)}" stroke-width="${sl || lit ? 2 : 1}"${dim ? ' opacity=".3"' : ''}/>${lb}</g>`; });
    pos.forEach(p => { const ca = p.c.c === 'CAN', mine = p.c.c === me && !ca, sl = sel.c === p.c.c, lit = sel.g && p.c.g.some(x => x.g.k === sel.g), dim = (sel.g && !lit) || (sel.c && !sl), top = Math.abs(Math.cos(p.a)) < .4, r = ca ? 25 : p.r;
      const rt = Math.cos(p.a) > .4, tx = top ? p.x : rt ? p.x + r + 8 : p.x - r - 8, ty = top ? (p.y < cy ? p.y - r - 7 : p.y + r + 16) : p.y + 5, ax = top ? 'middle' : rt ? 'start' : 'end';
      s += `<g ${ca ? 'data-mp-open' : `data-mp-c="${p.c.c}"`} role="button" tabindex="0" aria-label="${esc(ca ? 'Canada: step in' : p.c.n)}" data-tip="${esc(`${p.c.n}: a top-five world exporter of ${p.c.g.length} of the ${n} goods|${ca ? 'The first instance. Click to step in' : 'Click to see which ones'}`)}" style="cursor:pointer"><g${dim ? ' opacity=".35"' : ''}><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${ca && me === 'CAN' || mine ? '#C9D6FF' : sl || lit || ca ? PALE : '#fff'}" stroke="${ca || mine || sl || lit ? INK : WATER}" stroke-width="${ca && me === 'CAN' || mine || sl ? 2 : 1.3}"/><text x="${p.x.toFixed(1)}" y="${(p.y + 5).toFixed(1)}" text-anchor="middle" font-size="${ca ? 15 : 13}" font-weight="600" fill="${INK}">${p.c.g.length}</text><text x="${tx.toFixed(1)}" y="${(ca ? ty - 6 : ty).toFixed(1)}" text-anchor="${ax}" font-size="${ca ? 16 : 13.5}" font-weight="${ca || sl || mine ? 600 : 400}" fill="${INK}">${esc(p.c.n)}${mine ? ' (you)' : ''}</text>${ca ? `<text x="${tx.toFixed(1)}" y="${(ty + 12).toFixed(1)}" text-anchor="end" font-size="13" fill="${INK}" text-decoration="underline">Step in</text>` : ''}</g></g>`; });
    return `<svg data-mp-map viewBox="40 0 940 474" width="100%" height="100%" style="display:block" role="img" aria-label="Middle powers around the goods a launch needs">${s}</svg>`;
  }
  // one step by Monday, for the thing in focus
  function line(d) {
    const s = GAME.mp || {}, g = s.g && d.goods.find(x => x.k === s.g), c = s.c && (d.by[s.c] || { c: s.c, n: (TRADE.cty[s.c] || [s.c])[0], g: [] }), back = `<span data-mp-x role="button" tabindex="0" style="${LK}">Clear</span>`;
    if (c && !c.g.length) return `<span><b style="font-weight:600">${esc(c.n)}</b> is not a top-five exporter of any of these goods yet.</span><span data-you-go="${c.c}" role="button" tabindex="0" style="${LK}">Who to ask there</span>${back}`;
    if (c) return `<span><b style="font-weight:600">${esc(c.n)}</b> is a top-five exporter of ${c.g.length === 1 ? 'one of the goods' : c.g.length + ' of the goods'}. Strongest: ${esc(low(c.g[0].g.n))}.</span><span data-mp-buy="${c.c}" role="button" tabindex="0" style="${LK}">What Canada buys there</span>${back}`;
    if (g) { const b = g.top.filter(t => mid(t.c)).slice(0, 2), ch = g.top.find(t => t.c === 'CHN');
      return `<span><b style="font-weight:600">${esc(g.n)}:</b> ${ch ? `China exports ${pc(ch.v)}. ` : ''}${b.length ? `By Monday, ask ${esc(b.map(t => TRADE.cty[t.c][0]).join(' or '))} for a quote.` : 'No middle power is in the top five. A place to build together.'}</span><span data-mp-src="${g.k}" role="button" tabindex="0" style="${LK}">See the suppliers</span>${back}`; }
    const dot = (f, st) => `<span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${f};border:1px solid ${st};vertical-align:-2px;margin-right:7px"></span>`;
    return `<span>Number = goods where it is a top-five exporter</span><span style="color:#4D4D4D">Share of world exports:</span><span>${dot(WATER, WATER)}half or more</span><span>${dot('#fff', GREY)}a third to half</span><span>${dot(OX, OX)}under a third</span>`;
  }
  const HI = ROUTES.findIndex(r => r[0] === 'home'), canada = ROUTES[HI][2];
  window.atPowers = () => cur()[0] === 'home' && GAME.lvl !== 'ca' && !GAME.seat;
  function view() {
    if (!atPowers()) return canada();
    const T = document.createElement('template'); T.innerHTML = canada(); const q = s => T.content.querySelector(s), road = q('[data-road]'), start = q('[data-start]'), score = start.nextElementSibling, why = start.previousElementSibling, find = q('#g-find').parentElement, midW = q('[data-home-mid]').style.left, foot0 = q('[data-home-mid]').nextElementSibling;
    find.querySelector('input').setAttribute('placeholder', 'Type your organization\'s name'); road.children[0].children[0].textContent = 'Canada goes first'; find.style.marginTop = '14px'; find.querySelector('[data-go]').remove(); find.insertAdjacentHTML('beforeend', '<span data-mp-open role="button" tabindex="0" style="cursor:pointer;background:#C9D6FF;border:2px solid #051C2C;color:#051C2C;border-radius:8px;padding:10px 18px;font-weight:600;font-size:15px;white-space:nowrap">Step into Canada</span>' + chooser()); why.querySelector('.lab').textContent = 'WHY THIS MATTERS: CANADA';
    const d = data(), nm = d.weak.length, step = (i, a, b) => `<div style="display:flex;gap:10px;margin-bottom:11px"><span style="width:22px;height:22px;border-radius:50%;border:1px solid #C9D6FF;color:#051C2C;font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:center;flex:none">${i}</span><div style="line-height:1.35"><b style="font-weight:600;font-size:14px;color:#051C2C">${a}</b><div style="font-size:13px;color:#4D4D4D">${b}</div></div></div>`;
    window.LIVE = 1; const top = topbar('Home'); window.LIVE = 0;
    return `${top}<div data-mp style="position:absolute;left:0;top:52px;width:${midW};box-sizing:border-box;bottom:26px;border-right:1px solid #ECECEC;padding:28px 32px 24px;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between">
     ${why.outerHTML}
     <div data-start style="padding-top:22px;border-top:1px solid #ECECEC"><div class="lab" style="margin-bottom:8px">HOW TO START</div>${step(1, 'Pick a dark red dot', 'a good the middle powers are short of')}${step(2, 'See who could supply it', 'the countries that already export it')}${step(3, 'Step into Canada', 'take a seat and make the first call')}</div>${score.outerHTML}</div>
    <div data-home-mid style="position:absolute;left:${midW};top:52px;right:0;bottom:26px;overflow:hidden;display:flex;flex-direction:column">
     <div data-theme style="flex:none;padding:26px 44px 0"><div style="font-size:16px;color:#051C2C;white-space:nowrap">Most countries can’t reach orbit without asking another country</div><div class="h" style="font-size:30px;line-height:1.2;color:#051C2C;margin-top:4px;white-space:nowrap">Middle powers could do it together</div><div data-keep style="font-size:14px;line-height:1.45;color:#4D4D4D;margin-top:6px">The middle powers space supply chain: Canada and ${d.all - 1} partner countries, without the United States. What they lack is electronics.</div>${find.outerHTML}${youLine(d)}</div>
     <div style="flex:1;min-height:0;padding:6px 30px 0">${picture(d)}</div>
     <div data-home-line data-keep style="flex:none;height:52px;box-sizing:border-box;padding:0 44px;display:flex;align-items:center;justify-content:center;gap:22px;font-size:14px;line-height:1.4;color:#222222">${line(d)}</div>${road.outerHTML}</div>${foot0 ? foot0.outerHTML : ''}`;
  }
  ROUTES[HI][2] = view;
  const canadaHome = () => { GAME.lvl = 'ca'; GAME.mp = null; }, up = () => { GAME.lvl = 'mp'; GAME.seat = null; GAME.num = null; };
  // the instance menu, called from app.js: Middle powers always goes to the top; Canada keeps the person on a screen that is already Canada's
  window.pickLevel = l => { const at = cur()[0]; if (l === 'ca' && !['home', 'macro', 'instance'].includes(at)) return false; l === 'ca' ? canadaHome() : up(); window.INSTMENU = 0; at === 'home' ? render() : go('home'); return true; };
  HOOKS.unshift((ev, q) => {
    let n;
    if (cur()[0] !== 'home') return false;
    if ((n = q('[data-you-go]'))) { STK.v = 'mid'; STK.mc = n.dataset.youGo; STK.sel = null; go('stake'); return true; }
    if (q('[data-mp-up]')) { up(); render(); return true; }
    if (q('[data-mp-open]')) { canadaHome(); render(); return true; }
    if (q('[data-mp-x]')) { GAME.mp = null; render(); return true; }
    const show = (c, p) => { CON.mode = 'world'; CON.sel = null; Object.assign(WSC, { grp: null, c, p, m: null }); go('constellation'); };
    if ((n = q('[data-mp-buy]'))) { show(n.dataset.mpBuy, null); return true; }
    if ((n = q('[data-mp-src]'))) { show(null, n.dataset.mpSrc); return true; }
    if ((n = q('[data-mp-g]'))) { const k = n.dataset.mpG; GAME.mp = (GAME.mp || {}).g === k ? null : { g: k }; render(); return true; }
    if ((n = q('[data-mp-c]'))) { const k = n.dataset.mpC; GAME.mp = (GAME.mp || {}).c === k ? null : { c: k }; render(); return true; }
    return false;
  });
  document.addEventListener('change', e => { if (e.target.matches && e.target.matches('[data-you-c]')) { pickYou(e.target.value); GAME.mp = null; render(); } });
})();
