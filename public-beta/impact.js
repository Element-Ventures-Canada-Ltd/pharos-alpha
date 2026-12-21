/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Impact (route 'impact'). Every figure is computed from ENG, PD, REG, FC_SHIFT/FCD, CAP and the session ledger. Public Beta 1.0
window.IMP = window.IMP || {};
function impactView() {
  const E = ENG, cases = E.cases, M = m => 'C$' + (m >= 100 ? Math.round(m).toLocaleString('en-CA') : m.toFixed(1)) + 'M';
  const short = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  const wrap = (s, n) => { const w = s.split(' '), o = []; let c = ''; w.forEach(x => { if ((c + ' ' + x).trim().length > n && c) { o.push(c); c = x; } else c = (c + ' ' + x).trim(); }); if (c) o.push(c); return o.slice(0, 2).map((t, i, a) => i === 1 && w.join(' ').length > a.join(' ').length + 1 ? short(t + '…', n) : t); };
  const total = cases.reduce((a, r) => a + r.annual, 0);
  // ---- pane 1 data
  const CALLS = ['Build', 'Partner', 'Buy'], CC = { Build: '#2251FF', Partner: '#8FB0FF', Buy: '#AEB8C4' };
  const seats = [...new Set(cases.map(r => r.seat))].map(s => [s, cases.filter(r => r.seat === s).reduce((a, r) => a + r.annual, 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const cv = {}; CALLS.forEach(c => { cv[c] = {}; seats.forEach(s => cv[c][s] = 0); });
  cases.forEach(r => { if (cv[r.call[0]]) cv[r.call[0]][r.seat] += r.annual; });
  const callTot = c => seats.reduce((a, s) => a + cv[c][s], 0), seatTot = s => CALLS.reduce((a, c) => a + cv[c][s], 0);
  const callN = c => cases.filter(r => r.call[0] === c).length;
  const ex = extraH(), K = (290 + ex * .85) / (total || 1), top0 = 40;
  let g = `<text x="14" y="22" class="l" font-size="10.5" fill="#4D4D4D">Open cases</text><text x="200" y="22" class="l" font-size="10.5" fill="#4D4D4D">The call</text><text x="376" y="22" class="l" font-size="10.5" fill="#4D4D4D">Owning seat</text>`;
  const hc = CALLS.map(c => Math.max(callTot(c) * K, 3)), hs = seats.map(s => Math.max(seatTot(s) * K, 3));
  const callY = [], seatY = []; let dots = ''; let y = top0 + 6; hc.forEach(h => { callY.push(y); y += h + 16; });
  y = top0; hs.forEach(h => { seatY.push(y); y += h + 12; });
  const so = {}; seats.forEach(s => so[s] = 0); let c1 = top0 + 40;
  CALLS.forEach((c, i) => {
    let off = 0;
    // case -> call
    const a = callTot(c) * K, sy = c1 + a / 2; c1 += a;
    g += `<path d="M34 ${sy}C120 ${sy},120 ${callY[i] + hc[i] / 2},200 ${callY[i] + hc[i] / 2}" fill="none" stroke="${CC[c]}" stroke-opacity=".32" stroke-width="${Math.max(a, 1)}"/>`; dots += pulse(curve(34, sy, 200, callY[i] + hc[i] / 2), "#051C2C", 3, i * .5, 3);
    seats.forEach((s, j) => { const v = cv[c][s] * K; if (v <= 0) return; const y1 = callY[i] + off + v / 2, y2 = seatY[j] + so[s] + v / 2; off += v; so[s] += v;
      g += `<path d="M214 ${y1}C300 ${y1},300 ${y2},376 ${y2}" fill="none" stroke="${CC[c]}" stroke-opacity=".34" stroke-width="${Math.max(v, 1)}"/>`; if (v > 14) dots += pulse(curve(214, y1, 376, y2), "#051C2C", 3, 1.5 + j * .4, 3); });
  });
  g += `<rect x="20" y="${top0 + 40}" width="7" height="${total * K}" fill="#051C2C"/><text x="14" y="${top0 + 28}" font-size="12" font-weight="600" fill="#051C2C">${cases.length} cases</text><text x="14" y="${top0 + 40 + total * K + 16}" font-size="11.5" fill="#4D4D4D">${M(total)} a year</text>`;
  CALLS.forEach((c, i) => { g += `<rect x="200" y="${callY[i]}" width="14" height="${hc[i]}" fill="${CC[c] === '#AEB8C4' ? '#7F8C9B' : CC[c]}"/><text x="196" y="${callY[i] + hc[i] / 2 - 2}" text-anchor="end" font-size="12.5" font-weight="600" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="3">${c}</text><text x="196" y="${callY[i] + hc[i] / 2 + 12}" text-anchor="end" font-size="11" fill="#4D4D4D" paint-order="stroke" stroke="#fff" stroke-width="3">${M(callTot(c))} · ${callN(c)} cases</text>`; });
  seats.forEach((s, j) => { const mid = seatY[j] + hs[j] / 2, ls = wrap(s, 24); g += `<rect x="376" y="${seatY[j]}" width="7" height="${hs[j]}" fill="#051C2C"/>${ls.map((t, k) => `<text x="398" y="${mid - 6 + k * 13 - (ls.length - 1) * 0}" font-size="11.5" font-weight="${k ? 500 : 600}" fill="#051C2C">${esc(t)}</text>`).join('')}<text x="398" y="${mid - 6 + ls.length * 13}" font-size="11" fill="#4D4D4D">${M(seatTot(s))} a year</text>`; });
  // ---- ledger
  const rows = window.ledgerRows ? ledgerRows() : [], ap = typeof APPR !== 'undefined' ? APPR : {};
  const rv = r => { const x = E.runs.find(q => q.l.n === r.line && q.bill.name === r.bill); return x ? x.annual : 0; };
  const dec = rows.filter(r => ap[r.ref]), prop = rows.filter(r => !ap[r.ref]);
  const decV = dec.reduce((a, r) => a + rv(r), 0), propV = prop.reduce((a, r) => a + rv(r), 0);
  const openN = Math.max(cases.length - rows.length, 0), openV = Math.max(total - decV - propV, 0), BW = 520;
  const seg = (v, col, x) => v > 0 ? `<rect x="${x}" y="0" width="${Math.max(v / total * BW, 3)}" height="22" fill="${col}"/>` : '';
  const ledger = `<div class="lab" style="padding:0 20px 8px">Decided in this session</div><svg width="560" height="30" style="display:block;margin-left:20px"><rect x="0" y="0" width="${BW}" height="22" rx="3" fill="#fff" stroke="#9A9A9A" stroke-dasharray="4 3"/>${seg(decV, '#051C2C', 0)}${seg(propV, '#2251FF', decV / total * BW)}</svg>
  <div style="padding:6px 20px 0;font-size:12.5px;color:#051C2C;line-height:1.45">${rows.length ? `<b>${dec.length}</b> approved (${M(decV)} a year), <b>${prop.length}</b> proposed and waiting for a second seat (${M(propV)}), <b>${openN}</b> still open (${M(openV)} a year).` : `No decision recorded yet in this session. <b>${openN}</b> cases still open, ${M(openV)} a year.`}</div>
  <div style="padding:8px 20px 0"><span class="btn gh" data-ledger style="padding:5px 12px;font-size:12px">Open the ledger</span></div>`;
  // ---- pane 2: bridge per bill
  const leaves = b => b.lines.filter(l => l.l);
  const land = new Set(cases.filter(r => r.call[0] === 'Build' || r.call[0] === 'Partner').map(r => r.l.id));
  const bills = Object.values(PD.bills).map(b => { const ls = leaves(b), tot = ls.reduce((a, l) => a + l.m, 0), ca = ls.filter(l => l.k === 'ca').reduce((a, l) => a + l.m, 0), mv = ls.filter(l => l.k !== 'ca' && land.has(l.id)), mvm = mv.reduce((a, l) => a + l.m, 0), al = ls.filter(l => l.k !== 'ca' && !land.has(l.id) && cases.some(r => r.l === l && r.call[0] === 'Buy' && l.cd.some(c => c[1] === 'al' && r.call[1].indexOf(c[0]) >= 0))).reduce((a, l) => a + l.m, 0); return { b, tot, ca, mvm, n: mv.length, al, t: ca / tot, a: (ca + mvm) / tot }; });
  const pc = x => Math.round(x * 100), BX = 20, BWD = 400;
  let g2 = '';
  bills.forEach((r, i) => { const y0 = 6 + i * 116, w1 = r.t * BWD, w2 = r.mvm / r.tot * BWD;
    g2 += `<text x="${BX}" y="${y0 + 14}" font-size="12.5" font-weight="600" fill="#051C2C">${esc(short(r.b.name, 38))}</text><text x="${BX}" y="${y0 + 32}" font-size="11.5" fill="#4D4D4D">${pc(r.t)}% Canadian-controlled today, ${pc(r.a)}% after the calls · ${M(r.tot)} bill</text>
    <rect x="${BX}" y="${y0 + 42}" width="${BWD}" height="22" rx="3" fill="#F0F0F0"/><rect x="${BX}" y="${y0 + 42}" width="${w1}" height="22" rx="3" fill="#2251FF"/><rect x="${BX + w1}" y="${y0 + 42}" width="${w2}" height="22" fill="#C9D6FF" stroke="#2251FF" stroke-dasharray="3 2" stroke-width="1"/>
    <text x="${BX + 6}" y="${y0 + 57}" font-size="11.5" font-weight="600" fill="#fff">${pc(r.t)}%</text><text x="${BX + w1 + w2 + 6}" y="${y0 + 57}" font-size="11.5" font-weight="600" fill="#051C2C" ${BX + w1 + w2 + 40 > BX + BWD ? 'text-anchor="end" x="' + (BX + BWD - 4) + '"' : ''}>${pc(r.a)}%</text>
    <text x="${BX}" y="${y0 + 80}" font-size="11.5" fill="#4D4D4D">${r.n ? r.n + ' line' + (r.n > 1 ? 's' : '') + ' (' + M(r.mvm) + ') would move to Canadian control' : 'No Build or Partner call lands on this bill'}</text>${r.al > 0 ? `<text x="${BX}" y="${y0 + 95}" font-size="11.5" fill="#4D4D4D">${M(r.al)} more goes to a named allied source, not counted as Canadian</text>` : ''}`; });
  const first = bills[0];
  // ---- pane 3: gap bars
  const GW = 340, gb = [];
  const D = window.FCD, sh = D && D.shift ? D.shift.slice().sort((a, b) => b[2] - a[2]) : [], shT = sh.reduce((a, s) => a + s[2], 0);
  const stackBar = (segs, tot) => { let x = 0; return segs.map(s => { const w = s[0] / tot * GW, o = `<rect x="${x}" y="0" width="${Math.max(w - 1, 1)}" height="20" fill="${s[1]}" ${s[2] ? 'stroke="#D0021B" stroke-dasharray="4 3"' : ''}/>`; x += w; return o; }).join(''); };
  const shCols = ['#8C1D2C', '#E0697B', '#B9697A'];
  const shSegs = sh.map((s, i) => [s[2], i < 3 ? shCols[i] : '#C9A0A8']);
  const shTxt = window.FC_SHIFT ? FC_SHIFT.sentence : 'The forecast is not on file.';
  const shLab = sh.slice(0, 2).map(s => s[0] + ' ' + M(s[2])).join(' · ') + (sh.length > 2 ? ' · and ' + (sh.length - 2) + ' more' : '');
  const wf = REG.wf, supT = wf.sup.reduce((a, s) => a + s[1], 0), wfCols = ['#2251FF', '#8FB0FF', '#C9D6FF'];
  const wfSegs = wf.sup.map((s, i) => [s[1], wfCols[i]]).concat([[wf.gap, '#fff', 1]]);
  const cp = window.CAP, capGap = cp.budget - cp.committed;
  const capSegs = [[cp.committed, '#2251FF'], [capGap, '#fff', 1]];
  const sec = (t, txt, bar, lab, go, lk) => `<div style="padding:12px 20px 0"><span class="lab">${t}</span><div style="font-size:12px;color:#051C2C;line-height:1.4;margin:3px 0 8px;min-height:50px">${txt}</div><svg width="${GW}" height="22" style="display:block">${bar}</svg><div style="font-size:11.5px;color:#4D4D4D;margin-top:5px;line-height:1.35">${lab}</div><div style="margin-top:6px"><span data-go="${go}" style="cursor:pointer;color:#2251FF;font-weight:600;font-size:12px">${lk} ›</span></div></div>`;
  const pane3 = sec('Awards that must move to Canadian-controlled firms', esc(shTxt), stackBar(shSegs, shT || 1), esc(shLab), 'forecast', 'Open the funding forecast')
    + sec('Workforce gap to 2035', `Launch needs <b>${wf.need.toLocaleString('en-CA')}</b> people by 2035; the named supply covers ${supT.toLocaleString('en-CA')}. The gap is <b style="color:#D0021B">${wf.gap.toLocaleString('en-CA')}</b>.`, stackBar(wfSegs, wf.need), wf.sup.map(s => esc(s[0]) + ' ' + s[1].toLocaleString('en-CA')).join(' · '), 'issues', 'Open the issues')
    + sec('Capital gap to a 2030 launch', `Budget ${M(cp.budget)}, ${M(cp.committed)} committed, <b style="color:#D0021B">${M(capGap)}</b> still to raise. Odds of a first test flight by 2030: ${pc(cp.attempt['2030'])}%; by 2031: ${pc(cp.attempt['2031'])}%.`, stackBar(capSegs, cp.budget), 'Capital model as at ' + cp.asat + ', modelled figures', 'capital', 'Open the capital screen');
  const bp = cases.filter(r => r.call[0] !== 'Buy').reduce((a, r) => a + r.annual, 0);
  const title = `${cases.length} open calls put ${M(total)} a year at stake; ${pc(bp / total)}% of it rides on Build and Partner calls that lift Canadian control of the ${first.b.name} bill from ${pc(first.t)}% to ${pc(first.a)}%.`;
  window.LIVE = 1;
  const h = `${topbar('Impact')}
  <div style="position:absolute;left:0;right:0;top:52px;height:66px;padding:10px 20px 0;border-bottom:1px solid #D9D9D9"><div class="h" style="font-size:18px;line-height:1.25;max-width:1300px">${esc(title)}</div><div style="font-size:12px;color:#4D4D4D;margin-top:3px">Computed from the open cases, the bills on file and the session ledger. Whether past decisions changed outcomes is not in the data, so no backtest is shown.</div></div>
  <div class="pane vr" style="left:0;top:118px;width:600px;bottom:26px;border-top:0"><div class="ph"><span class="h">Value at stake, by call and by seat</span><span style="font-size:12px;color:#4D4D4D">band width is C$ a year</span></div><svg width="600" height="${400 + ex}" style="display:block">${g}${dots}${credit(580, 392 + ex)}</svg>${ledger}</div>
  <div class="pane vr" style="left:600px;top:118px;width:440px;bottom:26px;border-top:0"><div class="ph"><span class="h">Canadian control, today to after the calls</span></div><div class="lab" style="padding:8px 20px 0;font-size:10px">by cost of the bill's lines · pale block is the lines the calls would move</div><svg width="440" height="470" style="display:block">${g2}</svg></div>
  <div class="pane" style="left:1040px;top:118px;width:400px;bottom:26px;border-top:0"><div class="ph"><span class="h">What it adds up to nationally</span></div>${pane3}</div>
  ${foot(11, 'Impact', 'RFI 2.2(d) likelihood, impact and scenarios, Annex A Q10 customisable dashboards, Q9 DND-defined metrics')}`;
  window.LIVE = 0; return h;
}
