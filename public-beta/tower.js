/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Watchtower: the bottlenecks on the supply chain, live from the bills and the rules, with a Build, Partner or Buy decision on each.
// The rules that raise them sit one click behind, on the 'rules' screen. A decision goes to the shared ledger and a different seat approves it.
window.WTB = window.WTB || { sel: null, pick: {}, rows: [], n: 0 };
(function () {
  const NAVY = '#051C2C', BLUE = '#051C2C', RED = '#051C2C', SLATE = '#4D4D4D', COURSES = ['Build', 'Partner', 'Buy'];
  const CTL = [['us', 'United States'], ['of', 'Other foreign'], ['un', 'Control not on record'], ['al', 'Allied or middle power'], ['ca', 'Canada']];
  const fm = v => 'C$' + (v < 10 ? v.toFixed(1) : Math.round(v)) + 'M', pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  const row = id => WTB.rows.find(r => r.id === id), approved = r => !!(r && typeof APPR !== 'undefined' && APPR[r.ref]);

  function read(i) {
    const by = f => { const m = {}; i.cases.forEach(r => { const k = f(r); m[k] = (m[k] || 0) + r.annual; }); return m; };
    const call = by(r => r.call[0]), n = {}; i.cases.forEach(r => n[r.call[0]] = (n[r.call[0]] || 0) + 1);
    const named = k => i.cases.filter(r => r.l.cd.some(c => c[1] === k && c[2] === 'company')).length, rules = {};
    i.cases.forEach(r => r.rs.forEach(x => rules[x.id] = (rules[x.id] || 0) + 1));
    return { i, call, n, ctl: by(r => r.l.k), bill: by(r => r.bill.id), ca: named('ca'), al: named('al'), rec: COURSES.slice().sort((a, b) => (call[b] || 0) - (call[a] || 0))[0], rules: Object.keys(rules).sort((a, b) => rules[b] - rules[a]) };
  }
  const list = () => issuesAll().filter(i => i.cases.length).map(read);

  // a ribbon from (x1,y1) to (x2,y2), w wide throughout
  const rib = (x1, y1, x2, y2, w, col, op) => { const m = (x1 + x2) / 2; return `<path d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}" fill="none" stroke="${col}" stroke-width="${op > .6 ? 2 : 1.3}" stroke-opacity="${Math.max(op, .55)}"/>`; };
  function view() {
    const B = list(), sel = B.find(b => b.i.id === WTB.sel) || B.find(b => !row(b.i.id)) || B[0]; WTB.sel = sel.i.id;
    const open = B.filter(b => !row(b.i.id)), lines = {}; open.forEach(b => b.i.cases.forEach(r => lines[r.l.id] = r.annual));
    const left = Object.values(lines).reduce((a, v) => a + v, 0);
    const head = open.length ? `${pl(open.length, 'bottleneck')} ${open.length === 1 ? 'holds' : 'hold'} ${fm(left)} a year with no decision. The largest is ${open[0].i.title.charAt(0).toLowerCase() + open[0].i.title.slice(1)}.` : 'Every bottleneck has a decision on the ledger.';
    // geometry: who controls the source, the narrow point, the programme it holds up
    const W = 1010, X1 = 176, X2 = 392, X3 = 612, X4 = 838, top = 104, ph = (parseFloat(scr.style.height) || 900) - 136, pitch = Math.max(60, Math.min(110, (ph - 140) / B.length)), SC = Math.min(40, pitch * .36) / Math.max(...B.map(b => b.i.annual)), w = v => Math.max(1.4, v * SC);
    const bills = Object.values(PD.bills), ks = CTL.filter(k => B.some(b => b.ctl[k[0]])), H = top + pitch * B.length, by = i => top + 20 + i * pitch, spread = (n, i) => top + (H - top) * (i + .5) / n - 14;
    const cy = {}, py = {}; ks.forEach((k, i) => cy[k[0]] = spread(ks.length, i)); bills.forEach((b, i) => py[b.id] = spread(bills.length, i));
    const every = {}; B.forEach(b => b.i.cases.forEach(r => every[r.l.id] = r)); const held = f => Object.values(every).filter(f).reduce((a, r) => a + r.annual, 0); // each line once
    let back = '', front = '', beat = '';
    B.forEach((b, i) => {
      const y = by(i), on = b === sel, d = row(b.i.id), op = on ? .95 : .3, tot = w(b.i.annual), col = d ? BLUE : RED, mid = (X2 + X3) / 2, h = tot / 2, nk = approved(d) ? h : d ? Math.max(1.5, h * .6) : Math.max(1, h * .22);
      let r = '', o = -h; ks.forEach(k => { const v = b.ctl[k[0]]; if (!v) return; const t = v / b.i.annual * tot; r += rib(X1 + 18, cy[k[0]], X2, y + o + t / 2, Math.max(1.2, t), C[k[0]], op); o += t; });
      o = -h; bills.forEach(p => { const v = b.bill[p.id]; if (!v) return; const t = v / b.i.annual * tot; r += rib(X3, y + o + t / 2, X4, py[p.id], Math.max(1.2, t), on ? NAVY : '#AEB8C4', on ? .75 : .45); o += t; });
      if (on) front += r; else back += r;
      if (window.pulse) { const k = ks.slice().sort((p, q) => (b.ctl[q[0]] || 0) - (b.ctl[p[0]] || 0))[0][0]; beat += pulse(`M${X1 + 18} ${cy[k]}C${(X1 + 18 + X2) / 2} ${cy[k]} ${(X1 + 18 + X2) / 2} ${y} ${X2} ${y}L${mid} ${y}`, d ? BLUE : RED, 3.4, i * .45, 2.8); }
      const neck = `M${X2} ${y - h}C${mid - 40} ${y - h} ${mid - 40} ${y - nk} ${mid} ${y - nk}C${mid + 40} ${y - nk} ${mid + 40} ${y - h} ${X3} ${y - h}L${X3} ${y + h}C${mid + 40} ${y + h} ${mid + 40} ${y + nk} ${mid} ${y + nk}C${mid - 40} ${y + nk} ${mid - 40} ${y + h} ${X2} ${y + h}Z`;
      front += `<g data-wtb="${b.i.id}" style="cursor:pointer"><title>${esc(b.i.title)}</title><rect x="${X2 - 8}" y="${y - h - 25}" width="${X3 - X2 + 16}" height="${2 * h + 44}" rx="8" fill="${on ? '#E8F1FD' : '#fff'}" fill-opacity="${on ? 1 : .01}" stroke="${on ? BLUE : 'none'}"/><path d="${neck}" fill="${col}" fill-opacity="${on ? 1 : .8}"/><text x="${mid}" y="${y - h - 8}" text-anchor="middle" font-size="14" font-weight="600" fill="${NAVY}" paint-order="stroke" stroke="${on ? '#E8F1FD' : '#fff'}" stroke-width="3">${esc(cut(b.i.title, 34))}</text></g>`;
      front += `<g data-wtb="${b.i.id}" style="cursor:pointer"><text x="${mid}" y="${y + h + 14}" text-anchor="middle" font-size="12" font-weight="500" fill="${d ? BLUE : NAVY}" paint-order="stroke" stroke="#fff" stroke-width="3.5">${fm(b.i.annual)} a year${d ? ' · ' + d.course + (approved(d) ? ', approved' : ', proposed') : ''}</text></g>`;
    });
    ks.forEach(k => { const v = B.reduce((a, b) => a + (b.ctl[k[0]] || 0), 0); back += ''; front += N(X1, cy[k[0]], { c: k[0], i: 'company', s: 32, side: 'l', t: k[1].length > 18 ? [k[1].slice(0, k[1].lastIndexOf(' ', 17)), k[1].slice(k[1].lastIndexOf(' ', 17) + 1)] : [k[1]], fs: 13, sub: fm(held(r => r.l.k === k[0])) }); });
    bills.forEach(p => { front += `<g data-ops-bill-go="${p.id}" style="cursor:pointer">${N(X4 + 18, py[p.id], { col: NAVY, i: 'system', s: 34, side: 'r', t: [p.name], fs: 14, sub: fm(held(r => r.bill.id === p.id)) + ' held up' })}</g>`; });
    const lab = (x, t, a) => `<text x="${x}" y="22" class="l" font-size="10.5" fill="${SLATE}" text-anchor="${a}">${t}</text>`;
    const svg = `<svg width="${W}" height="${H + 6}" style="display:block">${lab(X1 + 16, 'Who controls the source today', 'end')}${lab((X2 + X3) / 2, 'The bottleneck', 'middle')}${lab(X4, 'Programme it holds up', 'start')}${back}${front}${beat}<text x="${W / 2}" y="52" text-anchor="middle" font-size="16" font-weight="600" fill="#051C2C">What we buy each year squeezes through ${B.length} bottlenecks</text></svg>`;
    // the decision
    const d = row(sel.i.id), look = WTB.pick[sel.i.id] || (d ? d.course : sel.rec), pick = d ? d.course : look, max = Math.max(...COURSES.map(c => sel.call[c] || 0), .01), N0 = sel.i.cases.length;
    const why = { Build: 'make it in Canada', Partner: `${sel.ca} of ${N0} parts and services ${sel.ca === 1 ? 'names' : 'name'} a Canadian organization`, Buy: `${sel.al} of ${N0} parts and services ${sel.al === 1 ? 'names' : 'name'} an allied source` };
    // the organizations that could do it, open under the choice being looked at
    const CN = { ca: 'Canada', al: 'allied', us: 'United States', of: 'other foreign', un: 'control not on record' }, HD = { Build: 'Canadian organizations that could build it', Partner: 'Canadian and allied organizations to team with', Buy: 'Could supply it today, from outside Canada' };
    const cands = c => { const A = candsFor(sel.i, c), all = WTB.all === sel.i.id + c, S = A.slice(0, all ? 15 : 4); return `<div data-keep data-wtb-cands="${c}" style="margin-top:8px;padding-top:8px;border-top:1px solid #C9D6FF"><div style="font-size:12px;font-weight:600;color:${NAVY};margin-bottom:2px">${HD[c]}</div>${S.map(e => `<div ${e.id ? `data-obj="${esc(e.id)}" role="button"` : ''} style="display:flex;gap:9px;align-items:flex-start;padding:5px 0;cursor:${e.id ? 'pointer' : 'default'}"><i style="flex:none;width:11px;height:11px;margin-top:3px;border-radius:50%;background:${e.k === 'un' ? '#B3B3B3' : C[e.k]}"></i><span style="flex:1;min-width:0;line-height:1.3"><b style="font-size:13.5px;font-weight:600;color:${NAVY}">${esc(e.n)}</b><span style="display:block;font-size:12px;color:${SLATE}">${e.k === 'un' && e.home ? 'based in Canada, control not on record' : CN[e.k]} · ${esc(e.why)}</span></span>${e.id && window.scoreChip ? scoreChip(e.id) : ''}${e.id ? `<span style="color:${BLUE}">›</span>` : ''}</div>`).join('')}${A.length > 4 ? `<span data-wtb-all="${sel.i.id + c}" role="button" style="cursor:pointer;color:${BLUE};font-weight:600;font-size:12px">${all ? 'Show fewer' : `${A.length - 4} more`} ›</span>` : ''}${A.length ? '' : `<div style="font-size:13px;color:${RED};padding:4px 0">A gap: no ${c === 'Build' ? 'Canadian' : c === 'Partner' ? 'Canadian or allied' : 'outside'} organization is on record for this yet.</div>`}</div>`; };
    const opts = COURSES.map(c => { const on = c === pick, v = sel.call[c] || 0; return `<div data-wtb-pick="${c}" role="button" style="cursor:pointer;border:1.5px solid ${on ? BLUE : '#D9D9D9'};background:${on ? '#E8F1FD' : '#fff'};border-radius:8px;padding:8px 12px;margin-bottom:7px"><div style="display:flex;align-items:baseline;gap:8px"><b style="font-size:16px;color:${NAVY}">${c}</b>${c === sel.rec ? `<span style="font-size:11.5px;font-weight:600;color:${BLUE}">Pharos view</span>` : ''}<span class="mono" style="margin-left:auto;font-size:12px;color:${NAVY}">${v ? fm(v) + ' · ' + pl(sel.n[c], 'part') : ''}</span></div><svg width="100%" height="8" viewBox="0 0 360 8" preserveAspectRatio="none" style="display:block;margin:5px 0 4px"><rect width="360" height="8" rx="2" fill="#ECECEC"/><rect width="${(360 * v / Math.max(sel.i.annual, .01)).toFixed(0)}" height="8" rx="2" fill="${on ? BLUE : '#9FB0C3'}"/></svg><div style="font-size:12px;color:${SLATE}">${v ? '' : 'Not recommended for any part here. '}${why[c].charAt(0).toUpperCase() + why[c].slice(1)}.</div>${c === look ? cands(c) : ''}</div>`; }).join('');
    const act = !d ? `<span class="btn" data-wtb-rec="1" style="width:100%;justify-content:center;box-sizing:border-box">Record the decision: ${pick}</span>`
      : `<div style="font-size:13px;color:${NAVY};line-height:1.4"><b style="color:${BLUE}">${d.ref} · ${d.course}</b>, proposed by ${esc(d.by)}. ${approved(d) ? 'Approved by ' + esc(APPR[d.ref]) + '.' : 'A different seat approves it.'}</div><div style="display:flex;gap:8px;margin-top:8px"><span class="btn" data-wtb-ledger="1">Open the ledger</span>${approved(d) ? '' : '<span class="btn gh" data-wtb-undo="1">Withdraw</span>'}</div>`;
    const big = sel.i.cases.slice().sort((a, b) => b.annual - a.annual).slice(0, 4), bm = big[0].annual;
    const rows = big.map(r => `<div data-case="${r.l.id}" style="cursor:pointer;padding:5px 0"><div style="display:flex;gap:8px;font-size:12.5px"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;color:${NAVY}">${esc(r.l.n)}</span><span style="color:${SLATE};white-space:nowrap">${r.call[0]} · ${fm(r.annual)}</span></div><div style="height:5px;margin-top:3px;border-radius:2px;width:${Math.max(2, 100 * r.annual / bm)}%;${r.l.k === 'un' ? 'background:#B3B3B3' : 'background:' + C[r.l.k]}"></div></div>`).join('');
    const rn = id => ENG.rules.find(x => x.id === id).name, chips = sel.rules.slice(0, 3).map(id => `<div data-path-rule="${id}" style="cursor:pointer;color:${BLUE};font-weight:600;font-size:12.5px;padding:2px 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(rn(id))} ›</div>`).join('');
    window.LIVE = 1;
    const out = `${topbar('Watchtower')}
    <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:16px;padding:0 20px;border-bottom:1px solid #D9D9D9">${window.wtTabs ? wtTabs() : ''}<div style="flex:1;min-width:0"><b class="h" style="font-size:18px;display:block;line-height:1.2">${esc(head)}</b><span style="font-size:12px;color:${SLATE}">The money is yearly spending on parts and services waiting for a decision. The investment gap is counted separately.</span></div><span class="btn gh" data-go="rules">The rules behind it</span></div>
    <div class="pane" style="left:0;top:110px;width:1010px;bottom:26px;overflow:hidden">${svg}<div style="position:absolute;left:20px;right:20px;bottom:8px;font-size:12px;color:${SLATE};display:flex;gap:18px"><span><i style="display:inline-block;width:18px;height:8px;background:${RED};margin-right:6px"></i>no decision yet</span><span><i style="display:inline-block;width:18px;height:8px;background:#C9D6FF;margin-right:6px"></i>decided</span><span>A narrower neck holds up less. One part can sit under several bottlenecks.</span><span style="margin-left:auto;color:#8A8A8A">${window.STYLE_CREDIT || ''}</span></div></div>
    <div class="pane vr" style="left:1010px;top:110px;width:430px;bottom:26px;overflow:auto"><div style="padding:14px 20px"><div class="h" style="font-size:19px;font-weight:700;line-height:1.2;color:${NAVY}">${esc(sel.i.title)}</div><div style="font-size:12.5px;color:${SLATE};margin:4px 0 12px"><b style="color:${d ? BLUE : RED}">${d ? 'Decided: ' + d.course + (approved(d) ? ', approved' : ', waiting for approval') : 'No decision made yet'}</b> · Owned by <span data-iss-seat="${esc(sel.i.seat)}" style="cursor:pointer;color:${BLUE};font-weight:600">${esc(sel.i.seat)}</span></div>
      <div class="lab" style="margin-bottom:6px">Your decision</div>${opts}<div style="margin:10px 0 16px">${act}</div>
      <div class="lab" style="margin-bottom:2px">Largest parts and services, investigate one</div>${rows}<div class="lab" style="margin:12px 0 2px">Raised by</div>${chips}</div></div>
    ${foot(10, 'Watchtower', 'RFI 2.2(c) sensing, 2.2(e) mitigation options, Annex A Q11 automated alerts')}`;
    window.LIVE = 0; return out;
  }
  window.towerView = view;
  const old = window.ledgerRows;
  window.ledgerRows = () => old().concat(WTB.rows.map(r => ({ ref: r.ref, kind: 'Bottleneck decision', line: r.title, bill: r.bills, call: r.course + (r.course === r.rec ? '' : ' (Pharos view: ' + r.rec + ')'), value: r.value, by: r.by })));
  HOOKS.unshift((ev, q) => {
    if (cur()[0] !== 'watchtower') return false; let n;
    if ((n = q('[data-wtb-cands] [data-obj]'))) { OBJ.id = n.dataset.obj; go('object'); return true; }
    if ((n = q('[data-wtb-all]'))) { WTB.all = WTB.all === n.dataset.wtbAll ? null : n.dataset.wtbAll; render(); return true; }
    if ((n = q('[data-wtb-pick]'))) { WTB.pick[WTB.sel] = n.dataset.wtbPick; render(); if (row(WTB.sel) && row(WTB.sel).course !== n.dataset.wtbPick) toast('Looking only. The decision on the ledger is ' + row(WTB.sel).course + '.'); return true; }
    if (q('[data-wtb-rec]')) { const b = list().find(x => x.i.id === WTB.sel), course = WTB.pick[WTB.sel] || b.rec, ref = 'BN-' + String(++WTB.n).padStart(4, '0'); WTB.rows.push({ ref, id: b.i.id, title: b.i.title, course, rec: b.rec, value: b.i.cases.reduce((a, r) => a + r.l.m, 0), bills: Object.keys(b.bill).map(k => PD.bills[k].name).join(', '), by: me() }); toast('Written to the ledger as ' + ref + '. A different seat approves it.'); render(); return true; }
    if (q('[data-wtb-undo]')) { const r = row(WTB.sel); if (r && !approved(r)) WTB.rows.splice(WTB.rows.indexOf(r), 1); render(); return true; }
    if (q('[data-wtb-ledger]')) { openLedger(); return true; }
    if ((n = q('[data-wtb]'))) { WTB.sel = n.dataset.wtb; render(); return true; }
    return false;
  });
  const i = ROUTES.findIndex(r => r[0] === 'watchtower'); ROUTES[i][2] = view; ROUTES.splice(i + 1, 0, ['rules', 'Watchtower rules', watchView]);
})();
