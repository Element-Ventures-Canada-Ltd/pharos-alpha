/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Rule review, one rule end to end, computed from ENG. PHAROS Public Beta 1.0. Plain JS, no build step.
window.RR = window.RR || { id: null, done: {} };
(function () {
  const NOISE_MAX = 0.6, BREADTH_MAX = 0.5;
  const SAY = {
    fin: 'A line is flagged when "Capital to first orbit" is named on it, or its cost profile is insurance.',
    infra: 'A line is flagged when "Large engine test" is named on it, or any named candidate is a shared facility.',
    hum: 'A line is flagged when the test, build and flight workforce is named on it, or when labour is at least half its cost, it is at least 2% of its bill and its name reads as integration, assembly, operations, crew, engineering, management, software, range or ground work (launch lines excluded).',
    tech: 'A line is flagged when its cost profile is software or electronics and the source is controlled in the United States or another foreign country.',
    foreign: 'A line is flagged when its source is controlled in the United States or another foreign country.',
    nosrc: 'A line is flagged when no source is on record for it.',
    nocand: 'A line is flagged when firms are named on it and none is Canadian or allied.',
    one: 'A line is flagged when exactly one firm is named on it as a possible source.',
    qual: 'A line is flagged when test and inspection is a fifth or more of its cost.',
    econ: 'A line is flagged when it is at least 5% of its bill and its source on record is outside Canada.',
    permit: 'A line is flagged when its source is controlled in the United States, so an export permit may be needed.'
  };
  // fields each rule reads; req = every hit line must carry it
  const READS = {
    fin: [['Named firms and needs', 'cd', 1], ['Cost profile', 'b', 0]],
    infra: [['Named firms and facilities', 'cd', 1]],
    hum: [['Named firms and needs', 'cd', 0], ['Labour share of cost', 'b', 0], ['Line cost', 'm', 1], ['Line name', 'n', 1]],
    tech: [['Cost profile', 'b', 1], ['Who controls the source', 'k', 1]],
    foreign: [['Who controls the source', 'k', 1]],
    nosrc: [['Who controls the source', 'k', 1]],
    nocand: [['Named firms', 'cd', 1]],
    one: [['Named firms', 'cd', 1]],
    qual: [['Test and inspection share of cost', 'b', 1]],
    econ: [['Line cost', 'm', 1], ['Who controls the source', 'k', 1]],
    permit: [['Who controls the source', 'k', 1]]
  };
  const KN = { ca: 'Canada', al: 'Allied or middle power', us: 'United States', of: 'Other foreign', un: 'Not on record' };
  const pc = v => Math.round(v * 100) + '%', pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const cm = v => 'C$' + (v >= 100 ? Math.round(v) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + 'M';
  const short = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  const two = (s, n) => { s = s.replace(/ \(.*\)/, ''); if (s.length <= n) return [s]; const i = s.lastIndexOf(' ', n); const a = s.slice(0, i > 0 ? i : n), b = s.slice(i > 0 ? i + 1 : n); return [a, short(b, n)]; };
  const hasF = (l, f) => f === 'b' ? !!l.b : f === 'cd' ? Array.isArray(l.cd) : l[f] !== undefined && l[f] !== null && l[f] !== '';

  function stats(R) {
    const E = ENG, runs = E.runs, hits = runs.filter(x => x.rs.includes(R));
    const W = typeof wtStats === 'function' ? wtStats() : null;
    const idx = new Map(); runs.forEach((x, i) => idx.set(x, i));
    const mine = new Set(hits.map(x => idx.get(x)));
    const ov = E.rules.filter(o => o !== R).map(o => { let c = 0, n = 0; runs.forEach((x, i) => { if (x.rs.includes(o)) { n++; if (mine.has(i)) c++; } }); return { r: o, n: c, share: hits.length ? c / hits.length : 0, theirs: n, back: n ? c / n : 0 }; }).sort((a, b) => b.n - a.n);
    const bills = {}, ctl = {};
    hits.forEach(x => { const b = bills[x.bill.id] = bills[x.bill.id] || { n: 0, v: 0, name: x.bill.name }; b.n++; b.v += x.annual; const c = ctl[x.l.k] = ctl[x.l.k] || { n: 0, v: 0 }; c.n++; c.v += x.annual; });
    const clr = hits.filter(x => x.cleared).length, per = hits.length - clr, val = hits.filter(x => !x.cleared).reduce((s, x) => s + x.annual, 0), all = hits.reduce((s, x) => s + x.annual, 0);
    const reads = READS[R.id] || [], miss = reads.filter(f => f[2]).map(f => [f[0], hits.filter(x => !hasF(x.l, f[1])).length]).filter(f => f[1]);
    const tight = ov.filter(o => o.n && o.share >= 0.999), mutual = ov.filter(o => o.share >= 0.9 && o.back >= 0.9);
    let target = null; const wp = W && W[R.id] && W[R.id].prop;
    if (wp && wp[0] === 'Merge') target = E.rules.find(o => o.id === wp[1]);
    else if (tight.length) target = tight.slice().sort((a, b) => b.back - a.back)[0].r;
    else if (mutual.length) target = mutual[0].r;
    const fallback = ov.find(o => o.n > 0); const shareAll = hits.length / E.screened;
    const checks = [
      ['Has an owning seat', !!R.seat, R.seat ? 'Owned by ' + R.seat + '.' : 'The rule names no owning seat. Lines it leads fall to ' + (Array.from(new Set(hits.filter(x => x.rs[0] === R).map(x => x.seat))).slice(0, 2).join(' or ') || 'no seat today') + '.'],
      ['Has a DND specification family', !!R.fam, R.fam ? 'Family: ' + R.fam + '.' : 'No family is set.'],
      ['Hits at least one line', hits.length >= 1, pl(hits.length, 'line') + ' hit of ' + E.screened + ' screened.'],
      ['Hits under half of all lines', shareAll < BREADTH_MAX, 'It hits ' + pc(shareAll) + ' of screened lines; the limit is under ' + pc(BREADTH_MAX) + ', so it is not a blanket rule.'],
      ['Noise at or under 60%', hits.length > 0 && clr / hits.length <= NOISE_MAX, hits.length ? 'The agent cleared ' + clr + ' of ' + hits.length + ' hits (' + pc(clr / hits.length) + ') without a person; the limit is ' + pc(NOISE_MAX) + '.' : 'No hits, so noise cannot be measured.'],
      ['Not contained in another rule', tight.length === 0, tight.length ? 'Every hit is also a hit of "' + tight[0].r.name + '" (100% overlap).' : 'Its largest overlap is ' + (fallback ? pc(Math.max.apply(null, ov.map(o => o.share))) + ', under 100%' : '0%, no other rule shares a line') + '.'],
      ['Fires on more than one programme', Object.keys(bills).length > 1, 'It fires on ' + pl(Object.keys(bills).length, 'programme') + ' of ' + Object.keys(PD.bills).length + '.'],
      ['Every hit line has the fields it reads', hits.length > 0 && miss.length === 0, hits.length ? (miss.length ? miss.map(m => m[1] + ' hit' + (m[1] === 1 ? '' : 's') + ' lack "' + m[0].toLowerCase() + '"').join('; ') + '.' : 'All ' + hits.length + ' hits carry ' + reads.filter(f => f[2]).map(f => f[0].toLowerCase()).join(', ') + '.') : 'No hits to test.'],
      ['Value at stake above zero', val > 0, val > 0 ? cm(val) + ' a year sits on hits sent to a person.' : 'No annual value is waiting on a person.'],
      (window.BT && BT.rules && BT.rules[R.id] ? ['Passes its backtest', !!BT.rules[R.id].pass, btRule(R.id)] : ['Threshold has a backtest on file', false, 'No backtest on file.'])
    ];
    const pass = checks.filter(c => c[1]).length;
    let act = 'Keep', why;
    if (wp && wp[0] !== 'Keep') { act = wp[0]; why = W[R.id].reason; }
    else if (tight.length) { const ld = hits.filter(x => x.rs[0] === R).length; why = 'Every hit is also a hit of "' + tight[0].r.name + '", but it is the lead rule on ' + pl(ld, 'case') + ', so Watchtower keeps it.'; }
    else if (hits.length && !checks[4][1]) { act = 'Tighten'; why = checks[4][2]; }
    else if (hits.length && !checks[3][1]) { act = 'Tighten'; why = checks[3][2]; }
    else if (hits.length && !checks[7][1]) { act = 'Tighten'; why = checks[7][2]; }
    else why = hits.length ? 'It clears the checks that can be run today and no other rule contains it.' : 'It fires on nothing today, so there is nothing to tighten or merge; it stays on watch.';
    if (act === 'Merge' && !target) { act = 'Tighten'; }
    const mt = target || (fallback ? fallback.r : null);
    return { R, hits, ov, bills, ctl, clr, per, val, all, checks, pass, act, why, target: mt, recTarget: act === 'Merge' ? target : null };
  }

  function ruleView() {
    const E = ENG, rules = E.rules, st = {}; rules.forEach(r => { st[r.id] = null; });
    const cnt = {}; rules.forEach(r => cnt[r.id] = E.runs.filter(x => x.rs.includes(r)).length);
    if (!RR.id || !E.rules.find(r => r.id === RR.id)) RR.id = rules.slice().sort((a, b) => cnt[b.id] - cnt[a.id])[0].id;
    RR.done = RR.done || {};
    const R = rules.find(r => r.id === RR.id), S = stats(R), i = rules.indexOf(R);
    const n = S.hits.length, d = RR.done[R.id];
    const head = `“${esc(R.name)}” hits ${n} of ${E.screened} screened lines, and ${S.pass} of 10 checks pass.`;
    // left
    const fams = []; rules.forEach(r => { if (!fams.includes(r.fam)) fams.push(r.fam); });
    const reads = (READS[R.id] || []).map(f => f[0]).join(', ');
    let pick = '';
    fams.forEach(f => { pick += `<div style="padding:5px 16px 0;font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:#5B646A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f)}</div>`;
      rules.filter(r => r.fam === f).forEach(r => { const on = r.id === R.id, dn = RR.done[r.id];
        pick += `<div data-rr-pick="${r.id}" style="margin:0 8px;padding:3px 8px;border-radius:6px;cursor:pointer;display:flex;gap:6px;align-items:center;${on ? 'background:#F4F2ED;box-shadow:inset 3px 0 0 #051C2C' : ''}"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:${on ? 700 : 500};color:#051C2C">${esc(r.name)}</span>${dn ? `<span style="font-size:10.5px;color:#051C2C;font-weight:600">${dn.act}</span>` : ''}<span style="font-size:11px;color:#3E4A52">${cnt[r.id]}</span></div>`; }); });
    const fact = (a, b) => `<div style="padding:5px 16px"><span class="lab">${a}</span><div style="font-size:12.5px;color:#051C2C;margin-top:1px;line-height:1.35">${b}</div></div>`;
    const left = `<div class="ph"><span class="h">The rule</span></div>
      <div style="padding:8px 16px 4px;font-size:13px;color:#051C2C;line-height:1.4;font-weight:600">${esc(SAY[R.id] || R.name)}</div>
      ${fact('Annex B family', esc(R.fam))}${fact('Owning seat', R.seat ? esc(R.seat) : 'None set on the rule')}${fact('Line fields it reads', esc(reads || 'not listed'))}
      <div class="ph" style="border-top:1px solid #DAD5C8;margin-top:6px"><span class="h">Move to another rule</span><span style="font-size:11px;color:#3E4A52">hits</span></div>${pick}`;
    // middle: bars
    const W2 = 340, bars = (rows, title, colour) => { const mx = Math.max(...rows.map(r => r.v), 0.0001); let g = `<text x="0" y="12" font-size="11" fill="#3E4A52" font-weight="600">${title}</text>`;
      rows.forEach((r, k) => { const y = 24 + k * 27, w = Math.max(r.v > 0 ? 3 : 0, r.v / mx * 110);
        g += `<text x="0" y="${y + 10}" font-size="11.5" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(short(r.name, 21))}</text><rect x="138" y="${y}" width="${w.toFixed(1)}" height="14" rx="3" fill="${r.col}" ${r.dash ? 'stroke="#9A9A9A" stroke-dasharray="3 3"' : ''}/><text x="${(138 + w + 6).toFixed(1)}" y="${y + 11}" font-size="11" fill="#3E4A52">${cm(r.v)} · ${r.n}</text>`; });
      return g; };
    const brows = Object.values(S.bills).sort((a, b) => b.v - a.v).map(b => ({ name: b.name, v: b.v, n: b.n, col: '#051C2C' }));
    const crows = Object.keys(KN).filter(k => S.ctl[k]).sort((a, b) => S.ctl[b].v - S.ctl[a].v).map(k => ({ name: KN[k], v: S.ctl[k].v, n: S.ctl[k].n, col: k === 'un' ? '#fff' : C[k], dash: k === 'un' }));
    const nb = Math.max(brows.length, crows.length, 1);
    const barsSvg = n ? `<svg width="740" height="${30 + nb * 27}" style="display:block;margin:6px 20px 0;overflow:visible"><g>${bars(brows, 'By programme · annual value · lines', '')}</g><g transform="translate(385,0)">${bars(crows, 'By who controls the line', '')}</g></svg>` : `<div style="padding:12px 20px;font-size:12.5px;color:#3E4A52">This rule hits no line today, so there is nothing to draw.</div>`;
    const topL = S.hits.slice().sort((a, b) => b.annual - a.annual).slice(0, 5), tm = Math.max(...topL.map(x => x.annual), 0.0001);
    const lines = topL.map(x => `<div data-rr-line="${x.l.id}" style="display:flex;align-items:center;gap:10px;padding:4px 20px;cursor:pointer;border-bottom:1px solid #F4F2ED"><span style="width:10px;height:10px;border-radius:2px;flex:none;${x.l.k === 'un' ? 'border:1px dashed #9A9A9A' : 'background:' + C[x.l.k]}"></span><span style="width:215px;flex:none;font-size:12.5px;font-weight:600;color:#051C2C;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.l.n)}</span><span style="width:125px;flex:none;font-size:11.5px;color:#3E4A52;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.bill.name)}</span><svg width="170" height="12" style="flex:none"><rect x="0" y="1" width="${Math.max(2, x.annual / tm * 70).toFixed(1)}" height="10" rx="2" fill="${SGN[SGN.of(x)][0]}"/><text x="${(Math.max(2, x.annual / tm * 70) + 5).toFixed(1)}" y="10" font-size="11" fill="#3E4A52">${cm(x.annual)} a year</text></svg></div>`).join('');
    // overlap graph
    const o8 = S.ov.filter(o => o.n > 0).slice(0, 8), more = S.ov.filter(o => o.n > 0).length - o8.length, none = S.ov.filter(o => !o.n).length;
    const cx = 370, cy = 170, rx = 200, ry = 108; let gr = '';
    let lbs = '';
    o8.forEach((o, k) => { const a = -Math.PI / 2 + (k / o8.length) * Math.PI * 2, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a), c = Math.cos(a);
      gr += L(cx, cy, x, y, { col: '#051C2C', w: 1 + o.share * 5 }); lbs += `<text x="${(cx + (x - cx) * 0.56).toFixed(1)}" y="${(cy + (y - cy) * 0.56 - 5).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="#3E4A52" paint-order="stroke" stroke="#fff" stroke-width="3.5">${o.n} shared · ${pc(o.share)}</text>`; o.x = x; o.y = y; o.side = c > 0.3 ? 'r' : c < -0.3 ? 'l' : (Math.sin(a) < 0 ? 't' : 'b'); });
    gr += N(cx, cy, { col: '#051C2C', i: 'rule', s: 38, halo: 1, t: [], side: 'b' }) + lbs;
    o8.forEach(o => { gr += `<g data-rr-pick="${o.r.id}" style="cursor:pointer">${N(o.x, o.y, { col: '#051C2C', i: 'rule', s: 26, t: two(o.r.name, 22), side: o.side, fs: 11 })}</g>`; });
    gr += `<text x="20" y="14" font-size="12" font-weight="700" fill="#051C2C">Centre: ${esc(short(R.name, 70))} · ${n} hits</text>`;
    const ovNote = !n ? 'No hits, so no overlap.' : o8.length ? `Line width is the share of this rule's hits that the other rule also catches.${more > 0 ? ' And ' + more + ' more with smaller overlap.' : ''}${none ? ' ' + pl(none, 'rule') + ' share no line.' : ''}` : 'No other rule catches any of its lines.';
    const mid = `<div class="ph"><span class="h">What it catches</span><span style="font-size:12px;color:#3E4A52">${pl(n, 'line')} · ${cm(S.all)} a year in all</span></div>${barsSvg}
      <div class="ph" style="margin-top:8px;border-top:1px solid #ECE9E1"><span class="h">Largest lines it hits</span><span style="font-size:12px;color:#3E4A52">click a line to open it</span></div>${lines || '<div style="padding:8px 20px;font-size:12.5px;color:#3E4A52">No lines.</div>'}
      <div class="ph" style="margin-top:8px;border-top:1px solid #ECE9E1"><span class="h">Overlap with the other rules</span></div><div style="padding:4px 20px 0;font-size:11.5px;color:#3E4A52">${esc(ovNote)}</div>
      <svg width="740" height="${n && o8.length ? 310 : 6}" style="display:block;overflow:visible;margin-left:0">${n && o8.length ? gr : ''}</svg>`;
    // right
    const rows = S.checks.map(c => `<div style="display:flex;gap:10px;padding:5px 18px;line-height:1.3"><span style="flex:none;width:18px;height:18px;border-radius:50%;margin-top:1px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;background:${c[1] ? '#1F7A5C' : '#A61C28'}">${c[1] ? '✓' : '✕'}</span><div style="min-width:0"><div style="font-size:12.5px;font-weight:600;color:${c[1] ? '#051C2C' : '#3E4A52'}">${c[0]} <span style="font-weight:600;color:${c[1] ? '#17604A' : '#A61C28'}">· ${c[1] ? 'pass' : 'fail'}</span></div><div style="font-size:11.5px;color:#3E4A52">${esc(c[2])}</div></div></div>`).join('');
    const mt = S.target, mtn = mt ? mt.name : null;
    const btn = (a, label, on) => `<span class="btn ${on ? '' : 'gh'}" data-rr-act="${a}" style="flex:1;justify-content:center;padding:8px 6px;font-size:12.5px;${d && d.act === a ? 'outline:2px solid #051C2C;outline-offset:1px;' : ''}${a === 'Merge' && !mt ? 'opacity:.45;' : ''}">${label}</span>`;
    const right = `<div class="ph"><span class="h">Agent checks</span><span style="font-size:12px;color:#3E4A52">graded before any person reads it</span></div>
      <div style="padding:10px 18px 2px;font-size:26px;font-weight:700;color:#051C2C;line-height:1">${S.pass} of 10 <span style="font-size:13px;font-weight:500;color:#3E4A52">checks pass</span></div>${rows}
      <div style="position:absolute;left:0;right:0;bottom:0;padding:10px 18px 12px;border-top:1px solid #DAD5C8;background:#fff"><div style="font-size:12px;color:#051C2C;line-height:1.35;margin-bottom:7px"><b>Recommended: ${S.act}${S.act === 'Merge' && S.recTarget ? ' into ' + esc(S.recTarget.name) : ''}.</b> ${esc(S.why)}</div>
      <div style="display:flex;gap:6px">${btn('Keep', 'Keep', S.act === 'Keep')}${btn('Tighten', 'Tighten', S.act === 'Tighten')}${btn('Merge', mt ? 'Merge into ' + esc(short(mtn, 22)) : 'Merge (no overlap)', S.act === 'Merge')}</div>
      <div style="font-size:11.5px;color:#3E4A52;margin-top:6px">${mt ? 'Merge target: ' + esc(short(mtn, 40)) + ' (' + (S.ov.find(o => o.r === mt) || { n: 0 }).n + ' shared lines, ' + pc((S.ov.find(o => o.r === mt) || { share: 0 }).share) + ' of this rule\'s hits).' : ''}</div><div style="font-size:12px;color:#051C2C;font-weight:600;min-height:16px;margin-top:3px">${d ? 'Recorded: ' + d.act + (d.act === 'Merge' && d.target ? ' into ' + esc(d.target) : '') + '. A different seat approves it.' : 'Thresholds: noise at most ' + pc(NOISE_MAX) + ', hits under ' + pc(BREADTH_MAX) + ' of lines.'}</div>
      <div style="margin-top:4px"><span class="btn gh" data-go="rules" style="padding:6px 12px;font-size:12.5px">Back to the rules</span></div></div>`;
    window.LIVE = 1;
    const h = `${topbar('Watchtower')}
  <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:12px;padding:0 20px;border-bottom:1px solid #DAD5C8"><span data-go="watchtower" style="cursor:pointer;color:#051C2C;font-weight:600;font-size:12.5px;white-space:nowrap">Watchtower</span><span style="color:#9A9A9A">›</span><b class="h" style="font-size:16.5px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${head}</b><span style="flex:1"></span><span class="chip" style="background:#F4F2ED;color:#3E4A52">rule ${i + 1} of ${rules.length}</span><span class="btn gh" data-rr-step="-1">‹ Previous</span><span class="btn gh" data-rr-step="1">Next ›</span></div>
  <div class="pane" style="left:0;top:110px;width:300px;bottom:26px;border-top:0;overflow:hidden">${left}</div>
  <div class="pane vr" style="left:300px;top:110px;width:740px;bottom:26px;border-top:0;overflow:hidden">${mid}</div>
  <div class="pane vr" style="left:1040px;top:110px;width:400px;bottom:26px;border-top:0;overflow:hidden">${right}</div>
  ${foot(11, 'Rule review', 'RFI 2.2(c) sensing rules, Annex A Q11 automated alerts, Q16 trainable rules')}`;
    window.LIVE = 0; return h;
  }
  window.ruleView = ruleView; window.ruleStats = stats; window.RULESAY = { say: SAY, reads: READS };
  HOOKS.push((ev, q) => { let n;
    if ((n = q('[data-rr-pick]'))) { RR.id = n.dataset.rrPick; render(); return true; }
    if ((n = q('[data-rr-step]'))) { const rs = ENG.rules, k = (rs.findIndex(r => r.id === RR.id) + (+n.dataset.rrStep) + rs.length) % rs.length; RR.id = rs[k].id; render(); return true; }
    if ((n = q('[data-rr-line]'))) { openLine(n.dataset.rrLine); return true; }
    if ((n = q('[data-rr-act]'))) { const R = ENG.rules.find(r => r.id === RR.id), S = stats(R), a = n.dataset.rrAct;
      if (a === 'Merge' && !S.target) { toast('No other rule shares a line with this one, so there is nothing to merge into.'); return true; }
      RR.done[R.id] = { act: a, target: a === 'Merge' ? S.target.name : null }; toast('Recorded in this preview. A different seat would approve the rule change.'); render(); return true; }
    return false; });
})();
