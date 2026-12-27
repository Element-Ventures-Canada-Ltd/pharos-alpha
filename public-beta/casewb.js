/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Case and write-back, computed for any case the engine raised. Public Beta 1.0
// State: window.CWB. Rows written here are exposed through window.caseLedgerRows().
window.CWB = window.CWB || { pick: {}, reason: {}, rows: [], appr: {} };
window.caseLedgerRows = () => CWB.rows;
function caseView() {
  const E = ENG, list = E.cases, st = CWB, CS = window.CASE || (window.CASE = { id: null, sent: {} });
  const r = E.runs.find(x => x.l.id === CS.id) || list[0], l = r.l, b = r.bill, idx = list.indexOf(r);
  CS.id = l.id;
  const rec = r.call[0], row = st.rows.find(x => x.id === l.id), pick = row ? row.course : (st.pick[l.id] || rec), reason = row ? row.reason : st.reason[l.id];
  const short = (s, n) => s.length > n ? CUT(s, n) : s;
  const wrap3 = (s, n) => { const out = []; let rest = s; while (rest.length > n && out.length < 2) { const i = rest.lastIndexOf(' ', n); out.push(rest.slice(0, i > 0 ? i : n)); rest = rest.slice(i > 0 ? i + 1 : n); } out.push(short(rest, n)); return out; };
  const two = (s, n) => { if (s.length <= n) return [s]; const i = s.lastIndexOf(' ', n); return [s.slice(0, i > 0 ? i : n), short(s.slice(i > 0 ? i + 1 : n), n)]; };
  const node = ({ mlv: 'CRC node', escpp: 'DND node' })[b.id] || 'NordSpace node';
  const kn = { ca: 'Canada', al: 'an ally or middle power', us: 'the United States', of: 'another foreign country', un: 'not on record' };
  const ends = { ca: ['ends', 'Canadian'], al: ['ends', 'allied'], us: ['stays', 'US'], of: ['stays', 'other foreign'], un: ['control', 'not on record'] };
  const sq = k => k === 'un' ? '<span style="flex:none;width:10px;height:10px;border-radius:2px;border:1.2px dashed #7A7A7A;display:inline-block"></span>' : `<span style="flex:none;width:10px;height:10px;border-radius:2px;background:${C[k]};display:inline-block"></span>`;
  const co = l.cd.filter(c => c[2] === 'company'), caC = co.filter(c => c[1] === 'ca'), alC = co.filter(c => c[1] === 'al'), othC = co.filter(c => c[1] !== 'ca' && c[1] !== 'al');
  const cost = 'Should-cost of the line on file: ' + E.fmt(l.m) + ' a set' + (l.c ? ', range ' + E.fmt(l.c[0]) + ' to ' + E.fmt(l.c[1]) : '') + '.';
  const none = 'Should-cost is not on file for this course.';
  const lev = k => (l.lv || []).filter(v => ({ Build: ['Make in Canada', 'Automate the service', 'Design for cost'], Partner: caC.length ? ['Add a second source'] : [], Buy: ['Add a second source'], Accept: ['Relax the requirement'] })[k].includes(v));
  // what the data supports for each course
  const C4 = {
    Build: { cand: l.cd.filter(c => c[1] === 'ca'), end: 'ca', text: rec === 'Build' ? r.call[1] : 'capacity in Canada', note: l.cd.some(c => c[1] === 'ca') ? 'Canadian entries named on the line' : 'No Canadian entry is named on the line', cost: none },
    Partner: { cand: caC.length ? caC : alC, end: caC.length ? 'ca' : alC.length ? 'al' : 'un', text: rec === 'Partner' ? r.call[1] : caC.length ? 'with ' + caC[0][0] : alC.length ? 'with ' + alC[0][0] : 'with a firm still to be named', note: caC.length ? 'Canadian firms named' : alC.length ? 'Allied firms named' : 'No Canadian or allied firm is named', cost: none },
    Buy: { cand: alC.length ? alC : othC.length ? othC : caC, end: alC.length ? 'al' : othC.length ? othC[0][1] : caC.length ? 'ca' : 'un', text: rec === 'Buy' ? r.call[1] : alC.length ? 'from ' + alC[0][0] + ', an allied source' : co.length ? 'from ' + (othC[0] || caC[0])[0] : 'from a source still to be named', note: alC.length ? 'Allied firms named' : co.length ? 'Firms named' : 'No firm is named on the line', cost },
    Accept: { cand: [], end: l.k, text: 'the source on record', note: 'The source on record ' + (l.k === 'un' ? 'is not on record' : 'is controlled in ' + kn[l.k]), cost }
  };
  // middle pane: the drawn comparison
  let g = `<text x="20" y="20" class="l" font-size="10.5" fill="#3E4A52">Course</text><text x="186" y="20" class="l" font-size="10.5" fill="#3E4A52">Named on the line</text><text x="400" y="20" class="l" font-size="10.5" fill="#3E4A52">Where the line ends</text><text x="600" y="20" class="l" font-size="10.5" fill="#3E4A52" text-anchor="end">A year at stake</text>`;
  ['Build', 'Partner', 'Buy', 'Accept'].forEach((k, i) => {
    const c = C4[k], y0 = 28 + i * 122, on = k === pick, cy = y0 + 58, cand = c.cand.slice(0, 3), more = c.cand.length - cand.length;
    g += `<g data-cwb-course="${k}" style="cursor:${row ? 'default' : 'pointer'}"><rect x="6" y="${y0}" width="608" height="116" rx="8" fill="${on ? '#F4F2ED' : '#fff'}" stroke="${on ? '#051C2C' : '#ECE9E1'}" stroke-width="${on ? 1.6 : 1}"/>`;
    if (k === rec) g += `<rect x="6" y="${y0}" width="4" height="116" rx="2" fill="#47657A"/>`;
    g += `<text x="22" y="${y0 + 26}" font-size="17" font-weight="700" fill="#051C2C">${k}</text>`;
    g += `<text x="22" y="${y0 + 44}" font-size="11" fill="${k === rec ? '#051C2C' : '#3E4A52'}" font-weight="600">${k === rec ? 'Pharos recommends' : on ? 'Your choice' : 'Click to choose'}</text>`;
    wrap3(k + ' ' + c.text, 23).forEach((s, j) => { g += `<text x="22" y="${y0 + 61 + j * 13.2}" font-size="11.5" fill="#051C2C">${esc(s)}</text>`; });
    // candidates
    const ys = cand.map((_, j) => cand.length === 1 ? cy : cy - (cand.length - 1) * 12 + j * 24);
    cand.forEach((cd, j) => { g += L(352, ys[j], 396, cy, { col: on ? '#051C2C' : '#BDB8AB', dash: cd[2] !== 'company' }); });
    if (k === 'Accept' || !cand.length) g += L(300, cy, 396, cy, { dash: 1 });
    cand.forEach((cd, j) => { g += N(196, ys[j], { c: cd[1], i: cd[2] === 'company' ? 'company' : 'test', s: 18, side: 'r', fs: 11, t: [short(cd[0], 21)] }); });
    if (!cand.length) g += `<text x="188" y="${cy - 4}" font-size="11.5" fill="#3E4A52">${k === 'Accept' ? 'Source on record,' : 'None named'}</text><text x="188" y="${cy + 11}" font-size="11" fill="#3E4A52">${k === 'Accept' ? 'not named here' : 'for this course'}</text>`;
    if (more > 0) g += `<text x="208" y="${cy + 40}" font-size="10.5" fill="#3E4A52">and ${more} more</text>`;
    g += N(412, cy, { c: c.end, i: k === 'Build' ? 'part' : k === 'Accept' ? 'lock' : 'company', s: 30, side: 'r', fs: 11.5, t: [ends[c.end][0], ends[c.end][1]] });
    // value bar coloured by where the line ends
    const bw = 80;
    g += c.end === 'un' ? `<rect x="520" y="${cy - 8}" width="${bw}" height="16" rx="3" fill="#fff" stroke="#9A9A9A" stroke-dasharray="3 3"/>` : `<rect x="520" y="${cy - 8}" width="${bw}" height="16" rx="3" fill="${C[c.end]}"/>`;
    g += `<text x="600" y="${cy - 14}" text-anchor="end" font-size="12" font-weight="600" fill="#051C2C" class="m">${E.fmt(r.annual)}</text>`;
    const lv = lev(k);
    g += `<text x="22" y="${y0 + 109}" font-size="11" fill="#3E4A52">${esc(short(c.note + '. ' + c.cost + (lv.length ? ' Lever on file: ' + lv.join(', ') + '.' : ''), 104))}</text></g>`;
  });
  // reasons from the rules that fired
  const RS = { fin: 'Capital or insurance is not yet placed', infra: 'A shared test stand or facility is the constraint', hum: 'The work needs crews with a pathway', tech: 'Software or electronics are controlled outside Canada and its allies', foreign: 'The source is controlled outside Canada and its allies', nosrc: 'No source is on record for this line', nocand: 'No named candidate is Canadian or allied', one: 'Only one source is named', qual: 'Test and inspection is over a fifth of the cost', econ: 'A large line is bought outside Canada', permit: 'A US-origin line needs an export permit' };
  const reasons = r.rs.map(x => RS[x.id] || x.name).concat(lev(pick).map(v => 'Lever on file: ' + v));
  const needReason = pick !== rec;
  const rsBox = needReason ? `<div style="padding:4px 20px 0"><div class="lab" style="margin-bottom:6px">Why ${pick} over ${rec}: choose the reason</div><div style="display:flex;flex-wrap:wrap;gap:6px">${reasons.map((x, i) => `<span data-cwb-reason="${i}" style="cursor:${row ? 'default' : 'pointer'};border:1px solid ${x === reason ? '#051C2C' : '#DAD5C8'};background:${x === reason ? '#E2DED3' : '#fff'};color:${x === reason ? '#051C2C' : '#051C2C'};border-radius:6px;padding:3px 8px;font-size:11px;font-weight:600;max-width:575px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x)}</span>`).join('')}</div></div>`
    : `<div style="padding:4px 20px 0;font-size:12px;color:#3E4A52;line-height:1.4">The recommended course is selected. Choosing another course asks for a reason drawn from the rules that fired.</div>`;
  // left pane: the case file
  const path = []; let p = l.p; while (p && E.byId[p]) { path.push(E.byId[p].n); p = E.byId[p].p; }
  const fact = (k, v) => `<div style="padding:8px 18px;border-bottom:1px solid #F4F2ED"><span class="lab">${k}</span><div style="font-size:13px;color:#051C2C;font-weight:600;margin-top:1px;line-height:1.35">${v}</div></div>`;
  const srcs = l.cd.slice(0, 5).map(c => `<div style="display:flex;gap:8px;align-items:center;padding:3px 0;font-size:12.5px;color:#051C2C">${sq(c[1])}<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b style="font-weight:600">${esc(c[0])}</b> <span style="color:#3E4A52;font-size:11.5px">${c[2] === 'company' ? 'named as a possible source' : 'a narrow point, not a firm'}</span></span></div>`).join('') + (l.cd.length > 5 ? `<div style="font-size:11.5px;color:#3E4A52">and ${l.cd.length - 5} more</div>` : '') || '<div style="font-size:12.5px;color:#3E4A52">No firm is named on this line.</div>';
  const file = fact('Line', esc(l.n)) + fact('Bill', `${esc(b.name)} <span style="font-weight:500;color:#3E4A52">· ${esc(short(path.slice(0, 2).reverse().join(' › ') || b.name, 40))}</span>`)
    + fact('Should-cost on file', E.fmt(l.m) + ' a set' + (l.c ? ' <span style="font-weight:500;color:#3E4A52">(' + E.fmt(l.c[0]) + ' to ' + E.fmt(l.c[1]) + ')</span>' : '') + ' · source ' + (l.k === 'un' ? 'not on record' : 'in ' + kn[l.k].replace(/^an? /, '')))
    + fact('Rules that fired', r.rs.map(x => `<div style="font-weight:600">${esc(x.name)} <span style="color:#3E4A52;font-weight:500;font-size:11.5px">· ${esc(x.fam)}</span></div>`).join(''))
    + fact('Why', esc(r.why)) + fact('Owning lens', esc(r.seat))
    + `<div style="padding:8px 18px"><span class="lab">Named possible sources</span><div style="margin-top:3px">${srcs}</div></div>`;
  // right pane: write-back chain
  const ap = row && st.appr[row.ref], proposer = row ? row.by : me(), approver = ap || '';
  const alt = proposer !== r.seat ? r.seat : 'Governance and project management';
  const steps = [['person', 'Proposed by', proposer, row ? 'recorded' : 'not yet', !!row], ['person', 'Approval', ap ? approver : 'a different lens', ap ? 'given' : 'waiting', !!ap], ['db', 'Ledger', row ? row.ref : 'not yet written', row ? 'written' : 'waiting', !!row], ['out', 'Write-back', "the firm's own purchasing system", ap ? 'Not connected yet' : 'waiting', false]];
  let ch = '';
  steps.forEach((s, i) => { const x = 62 + i * 118; if (i) ch += L(x - 118 + 22, 40, x - 22, 40, s[4] ? { col: '#051C2C', w: 2 } : { dash: 1 }); });
  steps.forEach((s, i) => { const x = 62 + i * 118; ch += N(x, 40, s[4] ? { col: '#051C2C', i: s[0], s: 36, t: [s[1]].concat(two(s[2], 17)), fs: 11 } : { c: 'un', i: s[0], s: 36, t: [s[1]].concat(two(s[2], 17)), fs: 11 }); ch += `<text x="${x}" y="${126}" text-anchor="middle" font-size="11" font-weight="600" fill="${s[3] === 'Not connected yet' ? '#051C2C' : s[4] ? '#051C2C' : '#9A9A9A'}">${s[3]}</text>`; });
  const callTxt = caseCallText(r, pick);
  const canRec = !row && (!needReason || reason);
  let act;
  if (!row) act = `<div style="font-size:12.5px;color:#051C2C;line-height:1.4;margin-bottom:8px">Proposing as <b>${esc(me())}</b>: ${esc(callTxt)}.${needReason && !reason ? ' <span style="color:#051C2C">Choose a reason in the middle pane first.</span>' : ''}</div>${canRec && window.WORTH ? (() => { const w = WORTH.of(l.id, callTxt.split(' ')[0], l.cd.filter(c => callTxt.includes(c[0])).map(c => [c[0], c[1]])); return w ? `<div data-cwb-worth style="font-size:13px;line-height:1.45;margin-bottom:10px;padding:10px 12px;background:#F8F7F3;border-radius:8px"><b>${esc(w.line)}</b><br>${w.moves ? 'Worth C$' + w.annual.toFixed(2) + 'M a year moved to a Canadian or allied source.' : 'No spending moves to a Canadian or allied source.'}<br><span style="color:#3E4A52">This records a sourcing decision. Nothing is purchased.</span></div>` : ''; })() : ''}<span class="btn" data-cwb-rec="${l.id}" style="width:100%;justify-content:center;padding:9px 0;${canRec ? '' : 'background:#F4F2ED;color:#9A9A9A'}">Record the decision</span>`;
  else {
    const same = me() === row.by;
    act = `<div style="font-size:12.5px;color:#051C2C;line-height:1.4;margin-bottom:8px">On the ledger as <b class="mono">${row.ref}</b>: ${esc(row.call)}, proposed by ${esc(row.by)}.</div>`
      + (ap ? `<div style="font-size:12.5px;color:#051C2C;margin-bottom:6px">Approval given by <b>${esc(ap)}</b>.</div>`
        : `<div style="display:flex;gap:8px"><span class="btn" data-cwb-appr="${row.ref}" style="flex:1;justify-content:center;padding:9px 0;${same ? 'background:#F4F2ED;color:#9A9A9A' : ''}">Approve</span>${same ? `<span class="btn gh" data-cwb-seat="${esc(alt)}" style="padding:9px 10px;font-size:12px">Sign off as ${esc(short(alt, 26))}</span>` : ''}</div><div style="font-size:12px;color:#3E4A52;margin-top:6px;line-height:1.35">${same ? `${MON.of(r, row.by).ok}, and it has to be someone other than you. In this preview, sign off from the other lens.` : 'You are acting as ' + esc(me()) + ', a different lens from the proposer, so you can approve.'}</div>`);
  }
  let pay = '';
  if (ap) {
    const P = { object_type: 'Supply decision', line_id: l.id, line: l.n, programme: b.name, call: row.call, reason: row.reason || 'Recommended course', proposed_by: row.by, approved_by: ap, date: REG.as_of, ledger_ref: row.ref, rules: r.rs.map(x => x.name) };
    pay = `<div style="margin-top:10px;display:flex;align-items:center;gap:8px"><span class="lab">Write-back to the firm's own purchasing system</span><span class="chip c-run">Not connected yet</span></div><div style="font-size:11.5px;color:#3E4A52;margin:3px 0 5px">The payload is real; the live connection to an outside system is not built yet.</div><pre class="mono" style="margin:0;background:#F8F7F3;border:1px solid #ECE9E1;border-radius:6px;padding:8px 10px;font-size:10.5px;line-height:1.38;color:#051C2C;white-space:pre-wrap;word-break:break-word;max-height:268px;overflow:auto">${esc(JSON.stringify(P, null, 2))}</pre>`;
  }
  window.LIVE = 1;
  const h = `${topbar('Cases')}<div data-cwb-root="1">
  <div style="position:absolute;left:0;right:0;top:52px;height:104px;border-bottom:1px solid #DAD5C8;padding:10px 20px 0">
   <div style="display:flex;align-items:center;gap:10px;height:28px"><span data-go="cases" style="cursor:pointer;color:#051C2C;font-weight:600;font-size:12.5px">Cases</span><span style="color:#9A9A9A">›</span><b class="h" style="font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:520px">${esc(l.n)}</b><span class="chip ${idx < 0 ? 'c-clr' : 'c-per'}">${idx < 0 ? 'cleared by the agent' : 'case ' + (idx + 1) + ' of ' + list.length}</span>${fedchip(node)}<span style="flex:1"></span><span class="btn gh" data-cwb-step="-1" style="padding:5px 11px">‹ Previous</span><span class="btn gh" data-cwb-step="1" style="padding:5px 11px">Next ›</span><span class="btn gh" data-go="run" style="padding:5px 11px">Back to the investigation</span><span class="btn gh" data-cwb-line="${l.id}" style="padding:5px 11px">Open the bill line</span></div>
   <div style="display:flex;align-items:flex-end;gap:24px;margin-top:6px"><div class="ser" style="flex:1;font-size:20px;line-height:1.3;color:#051C2C;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(l.n)}, on ${esc(b.name)}, puts ${E.fmt(r.annual)} a year at stake. Pharos recommends: ${esc(rec + ' ' + r.call[1])}.</div><div style="text-align:right;flex:none"><div class="mono" style="font-size:24px;color:#051C2C">${E.fmt(r.annual)} a year</div><div style="font-size:11.5px;color:#3E4A52">at the demand on file for ${esc(b.name)}</div></div></div></div>
  <div class="pane" style="left:0;top:156px;width:340px;bottom:26px;border-top:0;overflow:hidden"><div class="ph"><span class="h">The case file</span></div>${file}</div>
  <div class="pane vr" style="left:340px;top:156px;width:620px;bottom:26px;border-top:0"><div class="ph"><span class="h">The decision</span><span style="font-size:12px;color:#3E4A52">four courses, drawn from the line data</span></div><svg width="620" height="518" style="display:block">${g}</svg>${rsBox}</div>
  <div class="pane vr" style="left:960px;top:156px;width:480px;bottom:26px;border-top:0;overflow:auto">${window.MON && !ap ? MON.html(r, window.THR ? THR.seatNow() : null) : ""}<div style="padding:12px 18px 0;border-top:1px solid #ECE9E1">${act}${pay}</div><details data-cwb-chain style="padding:10px 18px 16px"><summary style="cursor:pointer;font-size:12.5px;font-weight:600;color:#3E4A52">How a decision is signed off</summary><svg width="480" height="138" style="display:block;margin-left:-18px">${ch}</svg></details></div>
  </div>${foot(9, 'Case and write-back', 'RFI 2.1(c) decide and act, 2.2(e) and Annex A Q13 mitigation and risk register')}`;
  window.LIVE = 0; return h;
}
HOOKS.push((ev, q) => {
  if (!q('[data-cwb-root]')) return false;
  const st = CWB, id = (window.CASE || {}).id, r = ENG.runs.find(x => x.l.id === id); let n;
  const row = st.rows.find(x => x.id === id);
  if ((n = q('[data-cwb-step]'))) { const L = ENG.cases, i = L.findIndex(x => x.l.id === id), k = (Math.max(0, i) + +n.dataset.cwbStep + L.length) % L.length; CASE.id = L[k].l.id; render(); return true; }
  if ((n = q('[data-cwb-line]'))) { openLine(n.dataset.cwbLine); return true; }
  if ((n = q('[data-cwb-course]'))) { if (row) { toast('This decision is on the ledger; the course is fixed.'); return true; } st.pick[id] = n.dataset.cwbCourse; delete st.reason[id]; render(); return true; }
  if ((n = q('[data-cwb-reason]'))) { if (!row) { const el = n.textContent; st.reason[id] = el; render(); } return true; }
  if ((n = q('[data-cwb-rec]'))) {
    if (row) return true; const pick = st.pick[id] || r.call[0];
    if (pick !== r.call[0] && !st.reason[id]) { toast('Choose a reason for the course you selected first.'); return true; }
    const ref = 'DC-' + String(st.rows.length + 1).padStart(4, '0');
    const callTxt = pick === r.call[0] ? pick + ' ' + r.call[1] : caseCallText(r, pick);
    st.rows.push({ ref, id, line: r.l.n, bill: r.bill.name, call: callTxt, by: me(), course: pick, reason: pick === r.call[0] ? '' : st.reason[id] });
    toast('Written to the ledger as ' + ref + '. Someone in a different lens approves it.'); render(); return true;
  }
  if ((n = q('[data-cwb-appr]'))) { if (!row || st.appr[row.ref]) return true; if (me() === row.by) { toast('Someone in a different lens must approve. Change lens with the Lens control in the top bar.'); return true; } st.appr[row.ref] = me(); if (typeof APPR === 'object') APPR[row.ref] = me(); toast('Approval recorded. The write-back payload is ready; the live connection is not built yet.'); render(); return true; }
  if ((n = q('[data-cwb-seat]'))) { window.SEAT = n.dataset.cwbSeat; toast('Now acting as ' + window.SEAT + '.'); render(); return true; }
  if ((n = q('[data-go]'))) { go(n.dataset.go); return true; }
  return true; // swallow other clicks inside this screen so free text never navigates
});
// the call text for a course the person chose, from the same line data the screen draws
function caseCallText(r, k) {
  const l = r.l, co = l.cd.filter(c => c[2] === 'company'), ca = co.filter(c => c[1] === 'ca'), al = co.filter(c => c[1] === 'al'), oth = co.filter(c => c[1] !== 'ca' && c[1] !== 'al');
  if (k === r.call[0]) return k + ' ' + r.call[1];
  if (k === 'Build') return 'Build capacity in Canada';
  if (k === 'Partner') return 'Partner ' + (ca.length ? 'with ' + ca[0][0] : al.length ? 'with ' + al[0][0] : 'with a firm still to be named');
  if (k === 'Buy') return 'Buy ' + (al.length ? 'from ' + al[0][0] + ', an allied source' : co.length ? 'from ' + (oth[0] || ca[0])[0] : 'from a source still to be named');
  return 'Accept the source on record';
}
