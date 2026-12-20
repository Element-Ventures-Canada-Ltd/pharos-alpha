/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Home: the path to orbit. One knowledge graph from the seven seats, through each seat's open issues, to Orbit by 2030. Public Beta 1.0
// Line width is C$ a year at risk; a gap opens into the supply lines waiting on a person; every node clicks through.
window.HOME = { sel: null };
(function () {
  const SEATS = [['agency', 'Governance and project management'], ['test', 'Science and engineering'], ['part', 'Operations and supply chain'], ['rule', 'Legal and regulatory'], ['out', 'Trade and cooperation'], ['person', 'Human capital and IP'], ['money', 'Capital and commercial']];
  const W = 900, H = 720, XS = 262, XG = 440, XC = 656, XO = 848, LW = 262, RW = 278;
  const m = v => v == null ? '' : v >= 1 ? 'C$' + Math.round(v) + 'M' : 'C$' + (v * 1000).toFixed(0) + 'K';
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
  function view() {
    window.LIVE = 1;
    const G = issuesAll().slice().sort((a, b) => (b.annual || 0) - (a.annual || 0));
    const sel = G.find(g => g.id === HOME.sel) || G[0];
    const tot = G.reduce((a, g) => a + (g.annual || 0), 0), costed = G.filter(g => g.annual).length;
    const sy = i => 70 + i * ((H - 140) / 6), gy = i => 52 + i * ((H - 84) / (G.length - 1)), oy = H / 2;
    const seatY = {}; SEATS.forEach((s, i) => seatY[s[1]] = sy(i));
    const wid = v => v ? 1.2 + Math.sqrt(v) * 0.9 : 1;
    let g = '';
    // gap -> goal
    G.forEach((x, i) => { const y = gy(i), on = x === sel; g += `<path d="M${XG} ${y}C${(XG + XO) / 2} ${y},${(XG + XO) / 2} ${oy},${XO - 40} ${oy}" fill="none" stroke="${on ? '#D0021B' : x.annual ? '#F2B8BF' : '#D9D9D9'}" stroke-opacity="${on ? 0.22 : 0.6}" stroke-width="${wid(x.annual)}"${x.annual ? '' : ' stroke-dasharray="4 4"'}/>`; });
    // seat -> gap
    G.forEach((x, i) => { const y = gy(i), y0 = seatY[x.seat]; if (y0 == null) return; g += `<path d="M${XS + 20} ${y0}C${(XS + XG) / 2} ${y0},${(XS + XG) / 2} ${y},${XG - 10} ${y}" fill="none" stroke="${x === sel ? '#051C2C' : '#AEB8C4'}" stroke-width="${x === sel ? 1.8 : 1.1}"/>`; });
    // selected gap -> its supply lines
    const cs = sel.cases.slice().sort((a, b) => b.annual - a.annual), shown = cs.slice(0, 9), y0 = gy(G.indexOf(sel));
    const top0 = Math.max(46, Math.min(H - 60 - (shown.length - 1) * 60, y0 - (shown.length - 1) * 30)), cy = k => top0 + k * 60;
    shown.forEach((r, k) => { const y = cy(k), col = C[r.l.k] || C.un; g += `<path d="M${XG + 12} ${y0}C${(XG + XC) / 2 + 60} ${y0},${(XG + XC) / 2 + 60} ${y},${XC - 8} ${y}" fill="none" stroke="#D0021B" stroke-opacity=".5" stroke-width="1.3"/>`;
      g += `<g data-case="${esc(r.l.id)}" style="cursor:pointer"><title>Open the investigation</title><circle cx="${XC}" cy="${y}" r="${4 + Math.sqrt(r.annual) * 1.6}" fill="${col}"${r.l.k === 'un' || !C[r.l.k] ? ' stroke="#7A7A7A" stroke-dasharray="2 2" fill-opacity=".5"' : ''}/><text x="${XC + 14}" y="${y - 1}" font-size="11.5" font-weight="600" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(cut(r.l.n.replace(/ \(.*\)/, ''), 22))}</text><text x="${XC + 14}" y="${y + 12}" font-size="10.5" fill="#4D4D4D" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(r.bill.name)} · ${m(r.annual)} a year · agent leans ${esc(r.call[0])}</text></g>`; });
    if (cs.length > shown.length) g += `<text data-h-open="${esc(sel.id)}" x="${XC + 14}" y="${cy(shown.length - 1) + 34}" font-size="11.5" font-weight="600" fill="#2251FF" style="cursor:pointer">and ${cs.length - shown.length} more ›</text>`;
    if (!cs.length) g += `<text x="${XC - 20}" y="${y0 + 4}" font-size="12" fill="#4D4D4D">A gate, not a costed line: open it to see what is decided ›</text>`;
    // seats
    SEATS.forEach(s => { const y = seatY[s[1]], n = ENG.cases.filter(r => r.seat === s[1]).length; g += `<g data-seat-tile="${s[1]}" style="cursor:pointer"><title>Open this seat's board</title>${N(XS, y, { col: '#051C2C', i: s[0], s: 30, t: [s[1], n ? n + ' to decide' : 'no costed lines yet'], side: 'l', fs: 12 })}</g>`; });
    // gaps
    G.forEach((x, i) => { const y = gy(i), on = x === sel, r = x.annual ? 6 + Math.sqrt(x.annual) * 0.9 : 6; g += `<g data-h-gap="${esc(x.id)}" style="cursor:pointer"><title>Trace this gap</title><rect x="${XG - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="2" transform="rotate(45 ${XG} ${y})" fill="${x.annual ? '#D0021B' : '#fff'}" stroke="#D0021B" stroke-width="${on ? 3 : 1.4}"/>${on ? `<circle cx="${XG}" cy="${y}" r="${r + 9}" fill="none" stroke="#D0021B" stroke-opacity=".3" stroke-width="5"/>` : ''}<text x="${XG + r + 12}" y="${y - 1}" font-size="${on ? 13 : 12}" font-weight="${on ? 700 : 600}" fill="${on ? '#D0021B' : '#051C2C'}" paint-order="stroke" stroke="#fff" stroke-width="3.5">${esc(cut(x.title, 27))}</text><text x="${XG + r + 12}" y="${y + 12}" font-size="10.5" fill="#4D4D4D" paint-order="stroke" stroke="#fff" stroke-width="3.5">${x.annual ? m(x.annual) + ' a year · ' + x.cases.length + ' to decide' : 'a gate on the plan'}</text></g>`; });
    // goal
    g += `<g data-go="macro" style="cursor:pointer"><title>Open the macro dashboard</title><circle cx="${XO}" cy="${oy}" r="44" fill="#E8F1FD"/><circle cx="${XO}" cy="${oy}" r="27" fill="#051C2C"/><g transform="translate(${XO - 11},${oy - 11}) scale(1.1)"><path d="${IC.mission}" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g><text x="${XO}" y="${oy - 54}" text-anchor="middle" font-size="14" font-weight="700" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="4">Orbit by 2030</text></g>`;
    const E = ENG, seatN = window.SEAT || null;
    const dec = (sel.cases.length ? sel.cases : E.cases).slice().sort((a, b) => b.annual - a.annual).slice(0, 6);
    const al = (typeof alphaFor === 'function') ? alphaFor(seatN || 'Operations and supply chain') : null;
    const rows = dec.map(r => `<div data-case="${esc(r.l.id)}" style="display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid #F0F0F0;cursor:pointer"><span style="width:9px;height:9px;border-radius:50%;background:${C[r.l.k] || C.un};flex:none"></span><div style="flex:1;line-height:1.25"><b style="font-weight:600;color:#051C2C;font-size:12.5px">${esc(cut(r.l.n.replace(/ \(.*\)/, ''), 30))}</b><div style="font-size:11px;color:#4D4D4D">${esc(r.bill.name)} · ${m(r.annual)} a year</div></div><b style="color:#2251FF;font-size:12px">${esc(r.call[0])} ›</b></div>`).join('');
    const html = `${topbar('Home')}
  <div style="position:absolute;left:0;top:52px;width:${LW}px;bottom:26px;border-right:1px solid #D9D9D9;padding:16px 18px;overflow:auto">
   <div class="lab" style="margin-bottom:6px">WHAT IS AT STAKE</div>
   <div class="h" style="font-size:26px;line-height:1;color:#2251FF">24%</div>
   <div style="font-size:13px;line-height:1.4;margin:4px 0 8px;color:#051C2C">of Canadian output rests on services from orbit: <b>C$826B a year and 5.1 million jobs</b>. The industry that serves it earns about C$5B.</div>
   <div style="font-size:13px;line-height:1.4;color:#051C2C">Losing those services costs an expected <b style="color:#D0021B">C$2.4B a year</b>, five times today’s run-rate, and rare severe outages carry 70% of it.</div>
   <div style="font-size:10.5px;color:#9A9A9A;margin:6px 0 14px;line-height:1.35">Canadian Space Agency, State of the Canadian Space Sector (2024 data); Element Ventures (Canada) Ltd. outage model v0.3, interim report, 19 Dec 2026.</div>
   <div class="lab" style="margin-bottom:6px;padding-top:12px;border-top:1px solid #ECECEC">WHAT YOU ARE LOOKING AT</div>
   <div class="h" style="font-size:15px;line-height:1.3">The path from today’s supply chain to a sovereign launch by 2030, and the decisions that clear it.</div>
   <div style="margin:14px 0 0;padding:10px 0 0;border-top:1px solid #ECECEC;font-family:Newsreader,Georgia,serif;font-size:14px;line-height:1.45;color:#051C2C">“Sovereign launch means Canada can replace damaged or threatened systems on our own terms and on our own timelines.”</div>
   <div style="font-size:11.5px;color:#4D4D4D;margin:6px 0 12px">The Hon. David J. McGuinty, Minister of National Defence, SpaceBound 2026, 21 Oct 2026</div>
   <div style="font-size:12.5px;line-height:1.45"><b style="font-weight:600">Sovereign Manoeuvre</b> is the ability to act in space on our own, by choice, for Canadian goals. <span style="color:#4D4D4D">BGen Christopher Horner, 3 Canadian Space Division</span></div>
   <div style="font-size:12px;line-height:1.45;color:#4D4D4D;margin-top:12px">Red diamonds are the gaps, sized by money a year at risk. Dots are dependencies waiting on a person, coloured by who controls the source.</div></div>
  <div style="position:absolute;left:${LW}px;top:52px;width:${W}px;height:88px;padding:14px 22px 0">
   <div class="h" style="font-size:20px;line-height:1.15">${costed} gaps stand between Canada and orbit by 2030, worth ${m(tot)} a year.</div>
   <div style="font-size:12.5px;color:#4D4D4D;margin-top:5px">Counted on costed supply lines; C$618M a year sits behind all 10 narrow points. The largest is <b style="color:#D0021B">${esc(G[0].title.toLowerCase())}</b>. Agents left ${E.person} lines for a person to call.</div></div>
  <div style="position:absolute;left:${LW}px;top:140px;width:${W}px;bottom:26px"><svg width="${W}" height="${H}">
   <text x="${XS}" y="18" text-anchor="end" font-size="10.5" fill="#9A9A9A" letter-spacing=".6">SEATS</text><text x="${XG}" y="18" text-anchor="middle" font-size="10.5" fill="#9A9A9A" letter-spacing=".6">OPEN ISSUES</text><text x="${XC}" y="18" font-size="10.5" fill="#9A9A9A" letter-spacing=".6">${cs.length ? 'DEPENDENCIES WAITING ON A PERSON' : ''}</text>${g}</svg></div>
  <div style="position:absolute;left:${LW + W}px;top:52px;right:0;bottom:26px;border-left:1px solid #D9D9D9;padding:16px 18px;overflow:auto">
   <div class="lab" style="margin-bottom:2px">DECIDE NEXT</div><div style="font-size:12px;color:#4D4D4D;margin-bottom:4px">${sel.cases.length ? 'On ' + esc(sel.title.toLowerCase()) + ', largest first' : 'Largest value first'}. Each is a Build, Partner or Buy call.</div>${rows}
   <div style="display:flex;flex-direction:column;gap:7px;margin-top:12px;font-size:12.5px;font-weight:600;color:#2251FF"><span data-go="cases" style="cursor:pointer">All ${E.person} dependencies waiting on a person ›</span></div>
   ${al ? `<div class="lab" style="margin:18px 0 4px">ALPHA · ${esc((seatN || 'Operations and supply chain').toUpperCase())}</div><div class="h" style="font-size:18px">${esc(al.value)}</div><div style="font-size:12px;line-height:1.4;color:#4D4D4D;margin:2px 0 6px">${esc(al.label)}. ${esc(al.basis)}</div><span data-go="alpha" style="cursor:pointer;color:#2251FF;font-weight:600;font-size:12.5px">Return against the hurdle rate ›</span>` : ''}
   <div class="lab" style="margin:18px 0 6px">ELSEWHERE</div><div style="display:flex;flex-direction:column;gap:7px;font-size:12.5px;font-weight:600;color:#2251FF"><span data-go="constellation" style="cursor:pointer">The whole ecosystem in the Galaxy ›</span><span data-go="macro" style="cursor:pointer">Macro dashboard ›</span></div></div>
  ${foot(0, 'Home, the path to orbit', 'RFI 2.2(a) one interface, Annex A Q1 overview and workflow, Q5 Annex B risks')}`;
    window.LIVE = 0; return html;
  }
  window.homeView = view;
  HOOKS.push((ev, q) => {
    if (cur()[0] !== 'path') return false;
    let n;
    if ((n = q('[data-h-gap]'))) { if (HOME.sel === n.dataset.hGap || (!HOME.sel && issuesAll().slice().sort((a, b) => (b.annual || 0) - (a.annual || 0))[0].id === n.dataset.hGap)) { ISS.sel = n.dataset.hGap; go('issues'); } else { HOME.sel = n.dataset.hGap; render(); } return true; }
    if ((n = q('[data-h-open]'))) { ISS.sel = n.dataset.hOpen; go('issues'); return true; }
    if ((n = q('[data-h-o]'))) { if (n.dataset.hO) { OBJ.id = n.dataset.hO; go('object'); } else { ISS.seat = n.dataset.hSeat || null; ISS.sel = null; go('issues'); } return true; }
    return false;
  });
  ROUTES[ROUTES.findIndex(r => r[0] === 'home')][2] = view; // rec.js then moves this to route 'path'
})();
