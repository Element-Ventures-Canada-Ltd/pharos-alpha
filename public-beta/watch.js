/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Watchtower (rule hygiene) and Against the RFI. PHAROS Public Beta 1.0. Plain JS, no build step.
window.WT = window.WT || { sel: null, decided: {} };
window.RFIS = window.RFIS || { sel: '2.1a' };

function wtStats() {
  const E = ENG, runs = E.runs, st = {};
  E.rules.forEach(r => { st[r.id] = { r, set: new Set(), per: 0, clr: 0, val: 0, lead: 0 }; });
  runs.forEach((run, i) => run.rs.forEach((r, k) => { const s = st[r.id]; s.set.add(i); if (run.cleared) s.clr++; else { s.per++; s.val += run.annual; } if (k === 0) s.lead++; }));
  const ids = E.rules.map(r => r.id);
  ids.forEach(a => { const A = st[a]; A.n = A.set.size; A.noise = A.n ? A.clr / A.n : 0; A.ov = {}; ids.forEach(b => { if (a === b) return; let c = 0; A.set.forEach(i => { if (st[b].set.has(i)) c++; }); A.ov[b] = { n: c, share: A.n ? c / A.n : 0 }; }); });
  ids.forEach(a => {
    const A = st[a]; A.prop = ['Keep', '']; if (!A.n) { A.reason = 'It did not fire on any line today.'; return; }
    let best = null;
    ids.forEach(b => { if (b === a || !st[b].n) return; const x = A.ov[b].share, y = st[b].ov[a].share, mutual = x >= 0.9 && y >= 0.9, contained = A.lead === 0 && x >= 0.999;
      if (mutual || contained) { const sc = x + y; if (!best || sc > best.sc) best = { b, x, y, mutual, sc }; } });
    const pc = v => Math.round(v * 100) + '%';
    if (best) { A.prop = ['Merge', best.b]; const o = st[best.b].r.name; A.reason = best.mutual ? `${pc(best.x)} of its lines also fire "${o}", and ${pc(best.y)} of that rule's lines fire this one. They are one check written twice.` : `It never leads a case and every line it flags is also flagged by "${o}".`; }
    else if (A.noise > 0.6) { A.prop = ['Tighten', '']; A.reason = `${pc(A.noise)} of its hits are noise: the agent cleared ${A.clr} of ${A.n} without a person.`; }
    else A.reason = `Noise is ${pc(A.noise)}, under the 60% line, and it leads ${A.lead} case${A.lead === 1 ? '' : 's'}. No other rule overlaps it enough to merge.`;
  });
  ids.forEach(a => { const A = st[a]; let drop = 0, dbl = 0;
    if (A.prop[0] === 'Merge') { const B = st[A.prop[1]]; A.set.forEach(i => { if (B.set.has(i)) dbl++; else drop++; }); }
    else if (A.prop[0] === 'Tighten') A.set.forEach(i => { const run = runs[i]; if (!run.cleared) return; if (run.rs.length === 1) drop++; else dbl++; });
    A.drop = drop; A.dbl = dbl; });
  return st;
}
function wtView() { return watchView(); }
function watchView() {
  const E = ENG, st = wtStats(), rules = E.rules, ids = rules.map(r => r.id), cnt = Math.max(...ids.map(i => st[i].n), 1);
  const nM = ids.filter(i => st[i].prop[0] === 'Merge').length, nT = ids.filter(i => st[i].prop[0] === 'Tighten').length;
  if (!WT.sel || !st[WT.sel]) WT.sel = (ids.find(i => st[i].prop[0] !== 'Keep' && st[i].n) || ids.find(i => st[i].n) || ids[0]);
  const S = st[WT.sel], R = S.r, pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'), fm = v => 'C$' + v.toFixed(v < 10 ? 1 : 0) + 'M';
  const head = `${rules.length} rules ran on ${E.screened} lines. ${nM ? pl(nM, 'rule') + ' could merge' : 'None could merge'} and ${nT ? pl(nT, 'rule') + (nT === 1 ? ' should' : ' should') + ' be tightened' : 'none need tightening'}.`;
  const col = { Merge: ['#E8F1FD', '#051C2C'], Tighten: ['#F0F0F0', '#4D4D4D'], Keep: ['#F0F0F0', '#4D4D4D'] };
  const fams = []; rules.forEach(r => { if (!fams.includes(r.fam)) fams.push(r.fam); });
  let left = '';
  fams.forEach(f => { left += `<div class="lab" style="padding:6px 14px 1px;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#6B6B6B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f)}</div>`;
    rules.filter(r => r.fam === f).forEach(r => { const s = st[r.id], d = WT.decided[r.id], on = r.id === WT.sel, w = s.n / cnt * 250, wp = s.n ? w * s.per / s.n : 0, c = col[s.prop[0]];
      left += `<div data-wt-rule="${r.id}" style="margin:0 8px;padding:3px 8px 4px;border-radius:7px;cursor:pointer;${on ? 'background:#E8F1FD;box-shadow:inset 3px 0 0 #051C2C' : ''}"><div style="display:flex;align-items:center;gap:8px"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;font-weight:600;color:#051C2C">${esc(r.name)}</span>${d ? `<span style="font-size:11px;color:#051C2C;font-weight:600;white-space:nowrap">${d === 'accept' ? 'accepted' : 'kept'}</span>` : ''}<span class="chip" style="background:${c[0]};color:${c[1]};flex:none">${s.prop[0]}</span></div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:2px"><svg width="250" height="12" style="flex:none"><rect x="0" y="1" width="${wp.toFixed(1)}" height="10" fill="#8FB0FF" rx="2"/><rect x="${wp.toFixed(1)}" y="1" width="${Math.max(0, w - wp).toFixed(1)}" height="10" fill="#C4C8CE" rx="2"/>${s.n ? '' : '<line x1="0" y1="6" x2="40" y2="6" stroke="#B3B3B3" stroke-dasharray="3 3"/>'}</svg><span style="font-size:11.5px;color:#4D4D4D;white-space:nowrap">${s.n} · ${s.per} to a person · ${s.clr} cleared</span></div></div>`; });
  });
  const lg = `<div style="padding:10px 14px;font-size:11.5px;color:#4D4D4D;display:flex;gap:16px;border-top:1px solid #ECECEC;position:absolute;bottom:0;left:0;right:0;background:#fff"><span><span style="display:inline-block;width:12px;height:10px;background:#C9D6FF;border-radius:2px;margin-right:5px"></span>sent to a person</span><span><span style="display:inline-block;width:12px;height:10px;background:#C4C8CE;border-radius:2px;margin-right:5px"></span>cleared by the agent</span></div>`;
  // middle: overlap drawing
  const ov = ids.filter(b => b !== R.id && S.ov[b].n > 0).sort((a, b) => S.ov[b].n - S.ov[a].n), shown = ov.slice(0, 7), more = ov.length - shown.length, W = 470;
  let mid = `<div style="padding:12px 20px 4px;font-size:12px;color:#4D4D4D">Selected rule</div><div style="padding:0 20px"><div style="font-size:13.5px;font-weight:600;color:#051C2C;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(R.name)}</div><svg width="${W}" height="16" style="display:block;margin-top:4px"><rect x="0" y="2" width="${W}" height="12" rx="3" fill="#8FB0FF"/></svg><div style="font-size:11.5px;color:#4D4D4D;margin-top:2px">${S.n} lines in all</div></div>
  <div style="padding:14px 20px 4px;font-size:12px;color:#4D4D4D">${ov.length ? 'Other rules that fire on the same lines' : ''}</div>`;
  if (!ov.length) mid += `<div style="padding:0 20px;font-size:12.5px;color:#4D4D4D">No other rule fires on the same lines.</div>`;
  shown.forEach(b => { const o = S.ov[b], w = W * o.share; mid += `<div style="padding:5px 20px 3px"><div style="display:flex;gap:8px;font-size:12.5px"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#051C2C;font-weight:600">${esc(st[b].r.name)}</span><span style="white-space:nowrap;color:#4D4D4D;font-size:11.5px">${o.n} shared · ${Math.round(o.share * 100)}%</span></div><svg width="${W}" height="14" style="display:block;margin-top:2px"><rect x="0" y="2" width="${W}" height="10" rx="3" fill="#EEF1F5"/><rect x="0" y="2" width="${Math.max(2, w).toFixed(1)}" height="10" rx="3" fill="#8FB0FF"/></svg></div>`; });
  if (more > 0) mid += `<div style="padding:2px 20px;font-size:11.5px;color:#4D4D4D">and ${more} more with smaller overlap</div>`;
  const top = E.runs.filter(x => !x.cleared && x.rs.includes(R)).sort((a, b) => b.annual - a.annual).slice(0, 5);
  mid += `<div class="ph" style="margin-top:12px;border-top:1px solid #ECECEC"><span class="h">Largest lines it sent to a person</span></div>` + (top.length ? top.map(x => `<div data-case="${x.l.id}" style="padding:6px 20px;cursor:pointer;border-bottom:1px solid #F0F0F0;line-height:1.25"><div style="font-size:12.5px;font-weight:600;color:#051C2C;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.l.n)}</div><div style="font-size:11.5px;color:#4D4D4D;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.bill.name)} · C$${x.annual.toFixed(1)}M a year · ${x.call[0]}</div></div>`).join('') : `<div style="padding:8px 20px;font-size:12.5px;color:#4D4D4D">This rule sent nothing to a person today.</div>`);
  // right: proposal
  const p = S.prop, pt = p[0] === 'Merge' ? 'Merge with ' + st[p[1]].r.name : p[0] === 'Tighten' ? 'Tighten' : 'Keep', d = WT.decided[R.id];
  const chg = p[0] === 'Keep' ? 'Nothing changes. All ' + S.n + ' lines stay flagged as today.' : p[0] === 'Merge' ? `${pl(S.dbl, 'line')} would no longer be flagged twice. ${pl(S.drop, 'line')} would no longer be flagged, because the other rule does not fire on ${S.drop === 1 ? 'it' : 'them'}.` : `${pl(S.drop, 'line')} would no longer be flagged at all and ${pl(S.dbl, 'line')} would no longer be flagged twice, both from the cleared hits.`;
  const right = `<div style="padding:16px 18px"><span class="lab">Proposal for</span><div style="font-size:12.5px;color:#051C2C;margin-top:2px;line-height:1.3">${esc(R.name)}</div>
  <div style="font-size:20px;font-weight:700;color:#051C2C;margin-top:12px;line-height:1.2">${esc(pt)}</div><div style="font-size:13px;color:#051C2C;margin-top:8px;line-height:1.45">${esc(S.reason)}</div>
  <div style="margin-top:14px;font-size:12.5px;color:#4D4D4D;line-height:1.5"><span class="lab">If accepted</span><div style="color:#051C2C;margin-top:2px">${chg}</div></div>
  <div style="margin-top:12px;font-size:12.5px;color:#4D4D4D;line-height:1.5">It leads ${pl(S.lead, 'case')} and put ${fm(S.val)} a year in front of a person.</div>
  <div style="display:flex;gap:8px;margin-top:18px"><span class="btn" data-wt-decide="accept" style="flex:1;justify-content:center">Accept the proposal</span><span class="btn gh" data-wt-decide="keep" style="flex:1;justify-content:center">Keep as is</span></div>
  <div style="margin-top:10px;font-size:12px;color:#051C2C;font-weight:600;min-height:16px">${d ? (d === 'accept' ? 'Recorded: proposal accepted.' : 'Recorded: kept as is.') : ''}</div>
  <div style="margin-top:18px;padding-top:12px;border-top:1px solid #ECECEC;font-size:12px;color:#4D4D4D;line-height:1.45">A backtest on history needs dated history of the bills, which is not in the data yet. These figures are today's run.</div></div>`;
  window.LIVE = 1;
  const h = `${topbar('Watchtower')}
  <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;padding:0 20px;border-bottom:1px solid #D9D9D9"><span data-go="watchtower" style="cursor:pointer;color:#051C2C;font-weight:600;margin-right:12px">Watchtower ›</span><b class="h" style="font-size:18px">${head}</b></div>
  <div class="pane" style="left:0;top:110px;width:520px;bottom:26px;overflow:hidden"><div class="ph"><span class="h">Rules by Canada DND RFI Annex B specification family</span></div><div style="position:absolute;top:34px;bottom:40px;left:0;right:0;overflow:hidden">${left}</div>${lg}</div>
  <div class="pane vr" style="left:520px;top:110px;width:520px;bottom:26px;overflow:hidden"><div class="ph"><span class="h">Overlap with the other rules</span></div>${mid}</div>
  <div class="pane vr" style="left:1040px;top:110px;width:400px;bottom:26px;overflow:hidden"><div class="ph"><span class="h">The proposal</span></div>${right}</div>
  ${foot(10, 'Watchtower rules', 'RFI 2.2(c) sensing rules, Annex A Q11 automated alerts, Q16 trainable rules')}`;
  window.LIVE = 0; return h;
}
HOOKS.push((ev, q) => { let n;
  if ((n = q('[data-wt-rule]'))) { WT.sel = n.dataset.wtRule; render(); return true; }
  if ((n = q('[data-wt-decide]'))) { if (WT.sel) { WT.decided[WT.sel] = n.dataset.wtDecide; toast('Recorded in this preview. A different seat would approve the rule change.'); render(); } return true; }
  return false; });

// ---- Against the RFI. Source: RED_TEAM_3.md, 20 Dec 2026, PHAROS Public Beta 1.0 read against RFI W6381-26-0024 (builder's own strict reading).
// [key, group, short name, requirement in plain words, score, evidence, route]
const RFI_A = [
 ['2.1a','Sense','Sense','Sense risks across the supply chain','Partial','Rules flag on load; nothing pushes.','cases'],
 ['2.2c','Sense','Continuous sensing','Keep watching the supply chain without being asked','Partial','A feed of signals checked against a named source is refreshed by the daily research loop; nothing pushes between refreshes.','cases'],
 ['QA11','Sense','Automated alerts','Raise alerts automatically','Partial','Rules flag on load, nothing pushes.','watchtower'],
 ['QA12','Sense','Real time, predictive','Work in real time and look ahead','Partial','Predictive: forecast and odds are computed. Real time: no live feed.','forecast'],
 ['QA07','Sense','Sources, provenance','Show where each fact came from','Built','Data lineage traces every figure from source to screen; 294 of 3,035 records cite no source and the screen says so.','lineage'],
 ['QA09','Sense','New feeds, products','Take in new data feeds and products','Partial','29 projects listed from the build and a seat can publish one; it lasts for the session, and no new feed can be connected.','products'],
 ['2.1b','Make sense','Make sense','Turn signals into understanding','Built','Every case opens its own trace, the Galaxy and Object 360 read the registry.','run'],
 ['2.2b','Make sense','Multi-tier mapping','Map the supply chain through its tiers','Built','3,035 registry objects and four bills walk hop by hop in the Galaxy and Object 360.','galaxy'],
 ['QA02','Make sense','Illumination defined','Define what illuminating the chain means','Gap','No definition is carried in the product.','home'],
 ['QA03','Make sense','Tier depth','Show how deep the mapping goes','Partial','Levels are shown; no confidence grade.','run'],
 ['QA04','Make sense','Mapping by item','Map by item','Partial','Every bill line is mapped; no NSN or NCAGE keys.','ops'],
 ['QA05','Make sense','Annex B risks','Cover the Annex B risk families','Partial','Rules or models now cover 10 of 13 families.','macro'],
 ['QA08','Make sense','Confidence testing','Test how far the findings can be trusted','Partial','Rules are tested against narrow points named separately; 1 of 11 passes. No third-party test.','backtest'],
 ['2.3','Make sense','Annex B informs','Let Annex B shape the analysis','Partial','Some families feed rules, most do not.','watchtower'],
 ['2.1c','Decide','Decide','Support decisions','Built','Every case compares Build, Partner, Buy and Accept; a person picks with a reason and a different seat approves.','case'],
 ['2.2d','Decide','Scenarios','Test scenarios','Built','Funding forecast by stream with a fan to 2030, and capital levers that recompute the anchor price.','forecast'],
 ['2.2e','Decide','Mitigation options','Offer mitigation options','Partial','A Build, Partner or Buy call on every case, and line-level supply by rule.','run'],
 ['QA10','Decide','Dashboards','Give each seat a dashboard','Partial','Four seat boards and a stakeholder map run on data; three seats open their issues graph.','issues'],
 ['QA13','Decide','Mitigation register','Advise on mitigation and keep a register','Partial','Calls and purchase requests go to a ledger with a second seat approving; it lives in the browser.','ops'],
 ['QA16','Decide','Trainable rules','Rules that can be trained, AI or ML','Partial','Rule review runs ten checks on each rule, one of them a backtest; 1 of 11 rules passes it today.','rule'],
 ['2.1d','Act','Act','Help carry out the response','Partial','A recorded decision goes to the ledger with a second seat approving; the ledger lives in the browser.','case'],
 ['2.2g','Act','Data back to DND','Give DND the data','Partial','The ledger downloads as a CSV file; no feed into a DND system.','ops'],
 ['QA20','Act','Import to DND systems','Import into DND systems','Partial','An approved decision produces the write-back record; the live connection to an outside system is planned.','case'],
 ['2.2a','Platform and terms','One interface','One interface for all of it','Partial','One shell, no sign-in, not deployed.','home'],
 ['QA01','Platform and terms','Overview, workflow','Give an overview and a workflow','Partial','Home hub and a case workflow.','home'],
 ['2.2f','Platform and terms','Training, support','Train and support users','Gap','None in the product.','home'],
 ['QA06','Platform and terms','French','Work in French','Gap','English only; the EN / FR switch does not translate.','home'],
 ['QA14','Platform and terms','Sovereignty','Keep the data under Canadian control','Not testable','The sharing dial shows the design on real bills in one browser; real control depends on hosting and separate nodes.','sources'],
 ['QA15','Platform and terms','Security','Meet security requirements','Gap','No sign-in; post-quantum sealing is planned.','sources'],
 ['QA17','Platform and terms','Specialist support','Provide specialist support','Gap','Not in the product.','home'],
 ['QA18','Platform and terms','IP terms','Settle intellectual property terms','Not testable','A contract matter.','home'],
 ['QA19','Platform and terms','Accessibility','Be accessible to all users','Gap','Fixed canvas; controls not keyboard reachable.','home'],
 ['QA21','Platform and terms','Pricing','Price the service','Not testable','A commercial matter.','home'],
 ['QA22','Platform and terms','Anything else','Anything else the RFI asks','Not testable','Nothing to test.','home']
];
const RFI_B = [
 ['Foreign ownership, control and influence','Foreign ownership','Some','Control of the source on each line; no ownership-change feed yet.','galaxy'],
 ['Manufacturing and supply','Manufacturing','Some','No source, one source, no Canadian or allied candidate.','cases'],
 ['Compliance','Compliance','Some','US-origin lines needing an export permit.','cases'],
 ['Technology and cyber','Technology, cyber','Some','Software and electronics controlled outside Canada and its allies are flagged.','cases'],
 ['Quality','Quality','Some','Lines where test and inspection carry over a fifth of cost are flagged.','cases'],
 ['Human capital','Human capital','Some','Labour-heavy lines and the workforce gap to 2035.','cases'],
 ['Infrastructure','Infrastructure','Some','Lines that depend on a shared test stand or facility.','cases'],
 ['Financial','Financial','Some','Capital and insurance lines, and the capital gap model.','cfo'],
 ['Economic','Economic','Some','Large lines bought outside Canada, and trade dependence by product class.','macro'],
 ['Political and regulatory','Political, regulatory','Some','Funding forecast by stream with a Pharos view on each.','cases'],
 ['Transport and distribution','Transport','None','No coverage in the reading.','cases'],
 ['Environmental','Environmental','None','No coverage in the reading.','cases'],
 ['Planning','Planning','None','No coverage in the reading.','cases']
];
function rfiMark(sc, x, y, s) { // blue = built, pale blue = partial, white red outline = gap, dashed grey = not testable
  const f = { Built: '<rect width="S" height="S" rx="5" fill="#8FB0FF"/>', Partial: '<rect width="S" height="S" rx="5" fill="#C9D6FF" stroke="#8FB0FF"/>', Some: '<rect width="S" height="S" rx="5" fill="#C9D6FF" stroke="#8FB0FF"/>', Gap: '<rect x="1" y="1" width="S-2" height="S-2" rx="5" fill="#fff" stroke="#051C2C" stroke-width="2"/>', None: '<rect x="1" y="1" width="S-2" height="S-2" rx="5" fill="#fff" stroke="#051C2C" stroke-width="2"/>', 'Not testable': '<rect x="1" y="1" width="S-2" height="S-2" rx="5" fill="#fff" stroke="#9A9A9A" stroke-dasharray="3 3" stroke-width="1.4"/>' }[sc];
  return f.replace(/S-2/g, s - 2).replace(/"S"/g, `"${s}"`);
}
function rfiView() {
  const A = RFI_A, B = RFI_B, cnt = k => A.filter(a => a[4] === k).length, bc = k => B.filter(b => b[2] === k).length;
  const sel = RFIS.sel, isB = sel.startsWith('B:'), a = !isB && A.find(x => x[0] === sel) || A[0], b = isB ? B.find(x => 'B:' + x[0] === sel) : null;
  const groups = ['Sense', 'Make sense', 'Decide', 'Act', 'Platform and terms'], gw = [196, 214, 196, 196, 214];
  const sub = `Built ${cnt('Built')}, Partial ${cnt('Partial')}, Gap ${cnt('Gap')}, Not testable ${cnt('Not testable')}`;
  const fh = B.reduce((s, x) => s + (ENG.famHits[x[0]] || 0), 0), nf = B.filter(x => (ENG.famHits[x[0]] || 0) > 0).length, nfn = B.filter(x => x[2] === 'None' && (ENG.famHits[x[0]] || 0) > 0).length;
  const head = `Of ${A.length} Annex A items, ${cnt('Built')} are built, ${cnt('Partial')} partly, ${cnt('Gap')} are gaps and ${cnt('Not testable')} cannot be tested. Annex B: ${bc('Some')} families some, ${bc('None')} none.`;
  let x = 20, cols = '';
  groups.forEach((g, gi) => { const items = A.filter(i => i[1] === g);
    cols += `<div style="position:absolute;left:${x}px;top:14px;width:${gw[gi] - 12}px"><div class="lab" style="font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:#051C2C;font-weight:600;padding-bottom:5px;border-bottom:2px solid #051C2C">${g}</div>`;
    items.forEach(i => { const on = i[0] === sel;
      cols += `<div data-rfi="${i[0]}" style="display:flex;align-items:center;gap:8px;height:30px;margin-top:3px;padding:0 4px;border-radius:6px;cursor:pointer;${on ? 'background:#E8F1FD' : ''}"><svg width="20" height="20" style="flex:none">${rfiMark(i[4], 0, 0, 20)}</svg><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:#051C2C;font-weight:${on ? 700 : 500}">${esc(i[2])}</span></div>`; });
    cols += '</div>'; x += gw[gi]; });
  const lgd = [['Built', 'built'], ['Partial', 'partial'], ['Gap', 'gap'], ['Not testable', 'not testable']].map(k => `<span style="display:inline-flex;align-items:center;gap:6px"><svg width="14" height="14">${rfiMark(k[0], 0, 0, 14)}</svg>${k[1]} ${cnt(k[0])}</span>`).join('');
  let strip = ''; const cw = 76;
  B.forEach((f, i) => { const hits = ENG.famHits[f[0]], on = 'B:' + f[0] === sel;
    strip += `<div data-rfi="B:${esc(f[0])}" style="position:absolute;left:${20 + i * (cw + 1)}px;top:0;width:${cw}px;cursor:pointer;${on ? 'background:#E8F1FD;border-radius:6px' : ''}padding:4px 2px;text-align:center"><svg width="${cw - 4}" height="22" style="display:block">${rfiMark(f[2], 0, 0, 22).replace('width="22"', `width="${cw - 4}"`).replace(/width="20"/, `width="${cw - 6}"`)}</svg><div style="font-size:10.5px;line-height:1.2;color:#051C2C;margin-top:5px;height:40px;overflow:hidden;font-weight:${on ? 700 : 500}">${esc(f[1])}</div><div style="font-size:11px;color:${hits ? '#051C2C' : '#9A9A9A'};font-weight:600;margin-top:2px">${hits ? hits + ' hits' : 'no hits'}</div></div>`; });
  const it = isB ? { t: b[0], req: 'Annex B risk family', sc: b[2], ev: b[3], route: b[4], extra: (ENG.famHits[b[0]] ? `The engine now fires ${ENG.famHits[b[0]]} hit${ENG.famHits[b[0]] === 1 ? '' : 's'} in this family today.` : 'The engine fires no rule in this family today.') } : { t: a[2], req: a[3], sc: a[4], ev: a[5], route: a[6], extra: 'Item ' + a[0] + ', grouped under ' + a[1] + '.' };
  const rn = ROUTES.find(r => r[0] === it.route);
  const scn = { Built: 'Built', Partial: 'Partial', Gap: 'Gap', None: 'None', Some: 'Some', 'Not testable': 'Not testable' };
  const right = `<div style="padding:18px"><span class="lab">${isB ? 'Annex B family' : 'Annex A item'}</span><div style="font-size:18px;font-weight:700;color:#051C2C;margin-top:3px;line-height:1.25">${esc(it.t)}</div>
  <div style="display:flex;align-items:center;gap:8px;margin-top:12px"><svg width="20" height="20">${rfiMark(it.sc, 0, 0, 20)}</svg><b style="font-size:14px;color:#051C2C">${scn[it.sc]}</b></div>
  <div style="margin-top:14px"><span class="lab">What the RFI asks</span><div style="font-size:13px;color:#051C2C;margin-top:2px;line-height:1.45">${esc(it.req)}</div></div>
  <div style="margin-top:12px"><span class="lab">Evidence in the preview</span><div style="font-size:13px;color:#051C2C;margin-top:2px;line-height:1.45">${esc(it.ev)}</div></div>
  <div style="margin-top:12px;font-size:12.5px;color:#4D4D4D;line-height:1.45">${esc(it.extra)}</div>
  <div style="margin-top:18px"><span class="btn" data-go="${it.route}">Go to the screen${rn ? ': ' + esc(rn[1]) : ''}</span></div></div>`;
  window.LIVE = 1;
  const h = `${topbar('Home')}
  <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;padding:0 20px;border-bottom:1px solid #D9D9D9"><b class="h" style="font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${head}</b></div>
  <div class="pane" style="left:0;top:110px;width:1040px;bottom:26px;border-top:0;overflow:hidden"><div style="position:absolute;left:0;right:0;top:0;height:430px">${cols}</div>
   <div style="position:absolute;left:20px;top:432px;display:flex;gap:20px;font-size:11.5px;color:#4D4D4D">${lgd}</div>
   <div style="position:absolute;left:0;right:0;top:468px;border-top:1px solid #ECECEC"><div class="lab" style="padding:8px 20px 6px;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:#051C2C;font-weight:600">Annex B, 13 risk families: ${bc('Some')} some, ${bc('None')} none in the reading</div><div style="position:relative;height:110px">${strip}</div>
   <div style="padding:8px 20px 0;font-size:12px;color:#4D4D4D;line-height:1.45">Hit counts are the engine's own today: ${fh} hits across ${nf} families${nfn ? `, including ${nfn} the reading marked none` : ''}. This is the builder's own strict reading, not an independent review.</div></div></div>
  <div class="pane vr" style="left:1040px;top:110px;width:400px;bottom:26px;border-top:0;overflow:hidden"><div class="ph"><span class="h">Requirement and evidence</span></div>${right}</div>
  ${foot(17, 'Against the RFI', 'RFI W6381-26-0024 Annex A and Annex B, own strict reading')}`;
  window.LIVE = 0; return h;
}
HOOKS.push((ev, q) => { const n = q('[data-rfi]'); if (!n) return false; RFIS.sel = n.dataset.rfi; render(); return true; });
