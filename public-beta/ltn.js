/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Finance tab: what Launch the North could cost, as ranges, with the launch records behind them and the assumptions.
(function () {
  const INK = '#051C2C', SL = '#3E4A52', S = window.LTNS = window.LTNS || { ai: false };
  (window.HOOKS = window.HOOKS || []).unshift((ev, q) => { if (q('[data-ltn-ai]')) { S.ai = !S.ai; render(); return true; } return false; });
  window.LTNV = () => {
    const L = window.LTN, k = S.ai ? 'ai' : 'noai', R = id => L.rows[id][k], B = v => (v / 1000).toFixed(1), x = v => 250 + v * 570 / 21000, c = R('cap'), n = R('need'), base = B(L.baseline);
    const T = (X, y, s, o = {}) => `<text x="${X}" y="${y}" font-size="${o.fs || 13}" fill="${o.c || INK}" text-anchor="${o.a || 'start'}" font-weight="${o.w || 400}">${s}</text>`;
    let g = T(20, 30, `C$${base} billion is enough in ${L.enough[S.ai ? 1 : 0]}% of runs; C$${B(c[3])} billion is enough in 80%`, { fs: 21, w: 700 })
      + T(20, 52, 'Launch the North: light and medium rockets, ground facilities and training, 2027 to 2035. Modelled.', { c: SL });
    [0, 3000, 6000, 9000, 12000, 15000, 18000, 21000].forEach(v => { g += `<line x1="${x(v)}" x2="${x(v)}" y1="80" y2="404" stroke="#ECE9E1"/>` + T(x(v), 74, v ? `C$${v / 1000}B` : '0', { fs: 11, c: SL, a: 'middle' }); });
    g += T(915, 74, 'Middle (8 in 10), C$B', { fs: 11, c: SL, a: 'middle' });
    const row = (y, label, id, strong) => { const a = R(id); g += T(238, y + 4, label, { a: 'end', w: strong ? 700 : 400 }) + `<line x1="${x(a[0])}" x2="${x(a[5])}" y1="${y}" y2="${y}" stroke="${SL}"/><rect x="${x(a[1])}" y="${y - 7}" width="${Math.max(2, x(a[4]) - x(a[1]))}" height="14" fill="${strong ? '#47657A' : '#AEBFCB'}"/><rect x="${x(a[2]) - 1.5}" y="${y - 10}" width="3" height="20" fill="${INK}"/>` + T(915, y + 4, a[2] ? `${B(a[2])} (${B(a[1])} to ${B(a[4])})` : `0 (0 to ${B(a[4])})`, { fs: 12, a: 'middle', w: strong ? 700 : 400 }); };
    g += `<line x1="${x(L.baseline)}" x2="${x(L.baseline)}" y1="88" y2="118" stroke="${INK}" stroke-dasharray="4 3"/>` + T(x(L.baseline), 92, `C$${base}B baseline`, { fs: 11, a: 'middle' });
    row(110, 'All, without heavy rockets', 'cap', 1); row(140, 'All, with heavy rockets', 'capH');
    g += T(20, 180, 'Parts, without heavy rockets', { w: 700 });
    [['Medium rocket', 'medium'], ['Light rockets, two organizations', 'light'], ['Medium launch failures', 'medfail'], ['Light launch failures', 'lightfail'], ['Workforce training', 'train'], ['Launch infrastructure', 'ground']].concat(S.ai ? [] : [['of which medium launch complex', 'complex'], ['of which engine test stands', 'stands'], ['of which two small-rocket sites', 'sites']]).forEach((z, i) => row(204 + i * 24, z[0], z[1]));
    g += T(20, 424, 'Line: 95 runs in 100. Box: 80 in 100. Dark mark: middle.', { fs: 11.5, c: SL });
    g += T(20, 460, 'What real launch records show', { fs: 15, w: 700 });
    [['First flights failed 50% of the time; flights two to five, 18%.', `22 rockets first flown 1990 to 2013. p = ${L.p.first}.`],
     ['Newcomers failed first flights more often than experienced organizations.', `Rockets first flown 1980 to 2002. p = ${L.p.newx}: too few to settle it.`],
     ['First flights were not shown to be safer after 2000.', `Same 22 rockets. p = ${L.p.recent}.`],
     [`A failure grounds a rocket for ${L.gap[0]} months on average (${L.gap[1]} to ${L.gap[2]}).`, 'Eight real gaps between flights.']].forEach((z, i) => { g += T(20, 484 + i * 40, z[0]) + T(20, 500 + i * 40, z[1], { fs: 11.5, c: SL }); });
    const lab = t => `<div style="font-size:14.5px;font-weight:600;color:${INK};margin:18px 0 6px">${t}</div>`, p = (t, s) => `<div style="margin:9px 0;font-size:13.5px;line-height:1.45;color:${INK}">${t}<div style="font-size:12px;color:${SL}">${s}</div></div>`;
    const side = `<div style="padding-bottom:14px;border-bottom:1px solid #ECE9E1"><div style="font-size:13px;color:${SL}">What to do on Monday</div><div class="h" style="font-size:20px;font-weight:700;line-height:1.25;margin:3px 0 8px;color:${INK}">Quote C$${base} billion with its range</div><div style="font-size:14.5px;line-height:1.5;color:${INK}">It is a central figure, not a cautious one. The middle is C$${B(c[2])} billion, and 8 runs in 10 fall between C$${B(c[1])} and C$${B(c[4])} billion. For 80% confidence, hold C$${B(c[3])} billion.</div><span class="btn gh" data-ltn-ai role="button" tabindex="0" style="display:flex;justify-content:center;margin-top:10px">AI gains ${S.ai ? 'on. Switch off' : 'off. Switch on'}</span></div>`
      + lab('Can investors be paid?') + p(`Medium rocket investors need C$${n[2]}M a year (${n[1]} to ${n[4]}) to earn 12%. At yearly demand of C$430M, that is more than all the revenue in ${L.nopay430}% of runs, without AI gains.`, 'Demand matters more to investors than any cost line.')
      + lab('What is assumed, and from where')
      + p('Rocket cost overrun is 0 to 64%, most likely 47%. It moves the total most.', 'Rests on two rockets, Ariane 6 and Neutron. Canadian medium launch papers, read Dec 2026.')
      + p(`Launch infrastructure is priced from comparable facilities, in November 2026 prices: C$${B(L.rows.ground.noai[2])} billion in the middle. Only about C$100M to C$110M of build work has a public price.`, 'Not included: port, power line, tracking, data line, weather station, flight termination, land. Ranges model v0.5, 30 Dec 2026.')
      + p('National Defence payments of C$200M and C$20M over ten years pay for use, so they are not counted as build money.', 'Lease payments, 2026.')
      + p('AI gains are 0 to 40% on 30 to 90% of rocket cost. Projected, not measured.', 'McKinsey, July 2024; BCG, April 2026.')
      + p('Failure odds come from launch records that are 13 or more years old and describe no Canadian organization.', 'The Space Review, May 2006; Seradata, launches 1990 to 2013.')
      + p('Not modelled: bankruptcy, a destroyed pad, insurance. No outside reviewer has checked it.', 'Our ranges model v0.5, 30 Dec 2026.')
      + `<div style="font-size:12.5px;line-height:1.5;color:${SL};margin-top:14px;border-top:1px solid #ECE9E1;padding-top:12px">Ranges v${L.version}, 30 Dec 2026, ${L.runs.toLocaleString('en-CA')} runs. Corrected on 30 Dec 2026: earlier versions said C$7.4 billion because some ground works were counted twice. Modelled, not independently reviewed. It counts more than the C$5.3 billion medium launch budget on the other tabs, and the two are not added.</div>`;
    if (window.PHONE && PHONE()) {
      const li = (t, v) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid #ECE9E1;font-size:14px;color:${INK}"><span>${t}</span><b style="text-align:right;white-space:nowrap">${v}</b></div>`, v = id => { const a = R(id); return `${B(a[2])} (${B(a[1])} to ${B(a[4])})`; };
      const svg = `<div data-keep style="padding:14px 20px"><div style="font-size:19px;font-weight:700;line-height:1.3;color:${INK}">C$${base} billion is enough in ${L.enough[S.ai ? 1 : 0]}% of runs; C$${B(c[3])} billion is enough in 80%</div><div style="font-size:13px;color:${SL};margin:4px 0 8px">2027 to 2035, modelled. Billions: middle, and 8 runs in 10.</div>`
        + [['All, without heavy rockets', 'cap'], ['All, with heavy rockets', 'capH'], ['Medium rocket', 'medium'], ['Light rockets', 'light'], ['Medium launch failures', 'medfail'], ['Light launch failures', 'lightfail'], ['Workforce training', 'train'], ['Launch infrastructure', 'ground']].concat(S.ai ? [] : [['of which medium launch complex', 'complex'], ['of which engine test stands', 'stands'], ['of which two small-rocket sites', 'sites']]).map(z => li(z[0], v(z[1]))).join('')
        + `<div style="font-size:15px;font-weight:600;margin:18px 0 4px;color:${INK}">What real launch records show</div>`
        + [`First flights failed 50% of the time; flights two to five, 18%. 22 rockets, 1990 to 2013, p = ${L.p.first}.`, `Newcomers failed first flights more often than experienced organizations. 1980 to 2002, p = ${L.p.newx}: too few to settle it.`, `First flights were not shown to be safer after 2000. p = ${L.p.recent}.`, `A failure grounds a rocket for ${L.gap[0]} months on average (${L.gap[1]} to ${L.gap[2]}). Eight real gaps.`].map(t => `<div style="padding:8px 0;border-top:1px solid #ECE9E1;font-size:14px;line-height:1.45;color:${INK}">${t}</div>`).join('') + '</div>';
      return { svg, side };
    }
    return { svg: `<svg width="1010" height="640" style="display:block" role="img" aria-label="Launch the North cost ranges">${g}</svg>`, side };
  };
})();
