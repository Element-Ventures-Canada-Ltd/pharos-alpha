/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Galaxy, Registry: the registry drawn around the decisions it helps settle, not around who owns what.
// Each bottleneck is a bar of the spending that waits behind it. Pick one to see its decisions and the organizations that could settle them.
// Who controls each one is one layer among four. The amounts are the same yearly spending shown on the Risk ranking and in Cases.
(function () {
  const NAVY = '#051C2C', SLATE = '#3E4A52', PALE = '#F4F2ED', STEEL = '#47657A', BLUE = '#2251FF', W = 1010;
  Object.assign(CON, { bn: null, lens: 'all' }); SEEN.CON = SEEN.CON.concat(['bn', 'lens']);
  const LENS = [['all', 'All four'], ['value', 'Money'], ['supply', 'Supply chain'], ['timing', 'Timing'], ['foci', 'Foreign control']];
  // the workflow that settles each bottleneck
  const FLOW = { 'bn:export-control-flow-down': 'sb:legal', 'bn:skilled-workforce': 'sb:training', 'bn:capital-to-first-launch': 'sb:capital', 'bn:hot-section-metal-am': 'sb:ops', 'bn:engine-test': 'sb:science', 'bn:ownership-blind-spot': 'sb:atlas', 'bn:powders-and-forgings': 'sb:trade', 'bn:turbopump-design-and-test': 'sb:science', 'bn:turbopump-seals': 'sb:ops', 'bn:cryogenic-bearings': 'sb:ops', rest: 'sb:ops' };
  const money = v => 'C$' + (v >= 1000 ? (v / 1000).toFixed(1) + 'B' : v >= 10 ? Math.round(v) + 'M' : v.toFixed(1) + 'M'), num = n => n.toLocaleString('en-CA'), sum = L => L.reduce((a, c) => a + c.annual, 0), pl = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`, clean = s => String(s).replace(/ \([^)]*\)/g, ''), low = s => /^[A-Z][a-z]/.test(s) && !/^Rocks to/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  const col = k => SGN[k] ? SGN[k][0] : '#DAD5C8', open = c => !SGN.decided(c), byKey = {}; REG.o.forEach((o, i) => { const k = ORGX.key(o.n); if (ORGX.org(o) && byKey[k] == null) byKey[k] = i; });
  const ofDec = c => CON.lens === 'all' ? SGN.of(c) : RISK.one(c)[CON.lens][0], ofOrg = i => { const D = RISK.of(i); return CON.lens === 'all' ? D.all : D[CON.lens][0]; };
  // the same rule as SGN.group, read on the layer in view; decisions not assessed on it are left out
  const grp = L => { if (CON.lens === 'all') return SGN.group(L); const A = L.filter(c => ofDec(c) !== 'none'), v = B => sum(B) + B.length * .001; return !A.length ? 'none' : v(A.filter(c => ofDec(c) === 'stop')) >= v(A) / 2 ? 'stop' : A.every(c => ofDec(c) === 'go') ? 'go' : 'wait'; };
  function data() {
    const L = ENG.cases.filter(open), seen = new Set(), G0 = issuesAll().filter(i => i.cases.some(open)).sort((a, b) => b.annual - a.annual).map(i => { const all = i.cases.filter(open); return { id: i.id, n: i.title, seat: i.seat, all, v: sum(all) }; });
    // a decision that waits on two bottlenecks is drawn once, beside the smaller one
    const G = G0; G.slice().reverse().forEach(g => { g.own = g.all.filter(c => !seen.has(c.l.id) && seen.add(c.l.id)); });
    const rest = L.filter(c => !seen.has(c.l.id)); if (rest.length) G.push({ id: 'rest', n: 'No shared bottleneck', seat: '', all: rest, own: rest, v: sum(rest) });
    // the organizations named as a source for a waiting decision, set beside the bottleneck they matter most to
    const O = {}; G.forEach(g => g.all.forEach(c => c.l.cd.forEach(x => { const i = byKey[ORGX.key(x[0])]; if (i == null) return; const o = O[i] = O[i] || { i, at: {}, L: new Set() }; o.at[g.id] = (o.at[g.id] || 0) + c.annual; o.L.add(c.l.id); })));
    const org = Object.values(O).map(o => Object.assign(o, { g: Object.keys(o.at).sort((a, b) => o.at[b] - o.at[a])[0] })); let tied = 0; REG.o.forEach((o, i) => { if (!unlinked(i)) tied++; });
    return { L, G, org, v: sum(L), n: REG.o.length, tied };
  }
  const could = (D, g) => D.org.filter(o => o.at[g.id]);
  const KEYS = [['stop', 'Stop'], ['wait', 'Pay attention'], ['go', 'Go'], ['none', 'Not known']], split = L => KEYS.map(k => { const A = L.filter(c => ofDec(c) === k[0]); return [sum(A), k[0], A.length ? `${k[1]}: ${pl(A.length, 'decision')}, ${money(sum(A))}` : '']; });
  // every bottleneck as a bar of the money that waits behind it, split by what each decision needs. Pick one and its own decisions take the list
  function bars(D) {
    const b = D.G.find(x => x.id === CON.bn), t = D.G[0], lens = `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:7px;font-size:13px;color:${SLATE};margin-bottom:12px"><span style="margin-right:3px">Colour by</span>${LENS.map(l => `<span data-rv-lens="${l[0]}" role="button" tabindex="0" aria-pressed="${CON.lens === l[0]}" class="pill" style="cursor:pointer;font-size:13px;font-weight:600;color:${NAVY};background:${CON.lens === l[0] ? '#E2DED3' : '#fff'}">${l[1]}</span>`).join('')}</div>`, all = `<div style="border-top:1px solid #ECE9E1;padding:12px 10px;font-size:14px"><span data-rv-all role="button" tabindex="0" style="cursor:pointer;font-weight:600;color:${BLUE}">See who controls every organization</span></div>`;
    if (!t) return BAR.pane({ w: W, top: lens, title: 'No decision is waiting', sub: '', rows: [], after: all });
    if (b) { const L = b.all.slice().sort((x, y) => y.annual - x.annual), S = BAR.cut(L, 14), O = could(D, b).sort((x, y) => y.at[b.id] - x.at[b.id]);
      return BAR.pane({ w: W, top: lens, title: `${esc(b.n)}: ${pl(L.length, 'decision')} wait${L.length === 1 ? 's' : ''}, worth ${money(b.v)} a year`, sub: 'Largest first. Click one to open the decision.', keys: KEYS, name: 330,
        rows: S.map(c => ({ at: `data-case="${esc(c.l.id)}"`, n: clean(c.l.n), s: c.bill.name, parts: [[c.annual, ofDec(c)]], v: money(c.annual) + ' a year' })), more: L.length > S.length ? `See all ${L.length}` : BAR.open && L.length > 14 ? 'Show fewer' : '',
        after: O.length ? `<div style="padding:20px 10px 8px"><b class="h" style="font-size:16px">Who could settle them</b><div style="font-size:13.5px;color:${SLATE}">Named as a possible source on the parts list. The bar is the money each could help settle.</div></div>` + BAR.list({ name: 330, rows: O.slice(0, 8).map(o => ({ at: `data-obj="${esc(REG.o[o.i].id)}"`, n: LND.clean(REG.o[o.i].n), parts: [[o.at[b.id], ofOrg(o.i)]], v: money(o.at[b.id]) + ' a year' })) }) : '' }); }
    return BAR.pane({ w: W, top: lens, title: `Start with ${esc(low(t.id === 'rest' ? 'the largest decision' : t.n))}: ${pl(t.all.length, 'decision')}, ${money(t.v)} a year`, sub: `${pl(D.L.length, 'decision')} worth ${money(D.v)} a year wait on what this registry holds. Click a bottleneck to see its decisions and who could settle them.`, keys: KEYS, name: 330, val: 190,
      rows: D.G.map(g => ({ at: `data-rv-bn="${g.id}"`, n: g.n, s: g.seat || '', parts: split(g.all), v: `${money(g.v)} · ${pl(g.all.length, 'decision')}` })), after: all });
  }
  const sub = t => `<div style="font-size:15px;font-weight:700;margin:20px 0 4px">${t}</div>`, link = (at, t, r) => `<div ${at} role="button" tabindex="0" style="cursor:pointer;display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid #ECE9E1;font-size:14.5px;line-height:1.35"><b style="font-weight:600;min-width:0">${t}</b><span style="white-space:nowrap">${r || ''} ›</span></div>`, btn = (at, t, gh) => `<span class="btn${gh ? ' gh' : ''}" ${at} role="button" tabindex="0" style="display:flex;justify-content:center;margin-top:11px">${t}</span>`;
  // the same decision, seen by each side
  const gains = (c, e) => sub('Who gains when it is settled') + [['The customer', c], ['The ecosystem', e]].map(x => `<div style="padding:8px 0;border-top:1px solid #ECE9E1;font-size:14px;line-height:1.45"><b style="font-size:14.5px;font-weight:600">${x[0]}</b><div>${x[1]}</div></div>`).join('');
  const friend = L => L.filter(o => /^(ca|al)$/.test(REG.o[o.i].k)).length;
  function panel(D) {
    const b = D.G.find(x => x.id === CON.bn), f0 = id => PFLOW.find(p => p.id === FLOW[id]) || PFLOW.find(p => p.id === 'sb:ops');
    if (!b) {
      const t = D.G[0], f = t && f0(t.id), reuse = D.G.filter(g => g.all.length > 1).length; if (!t) return `<div class="h" style="font-size:20px;font-weight:700">No decision is waiting</div>`;
      return `<div class="h" style="font-size:20px;font-weight:700;line-height:1.25">What the registry is for: settling decisions</div><div style="font-size:14.5px;line-height:1.5;color:${SLATE};margin:5px 0 14px">It holds ${num(D.n)} records. ${num(D.tied)} connect to this launch, and they feed ${pl(D.L.length, 'open decision')}.</div>
      <div style="background:${PALE};border-radius:8px;padding:14px 16px"><div style="font-size:13px;color:${SLATE}">Where to start</div><div class="h" style="font-size:18px;font-weight:700;line-height:1.3;margin:2px 0 6px">${t.id === 'rest' ? 'Start with the largest decision' : `Start with ${esc(low(t.n))}`}</div><div style="font-size:14.5px;line-height:1.5">${pl(t.all.length, 'decision')} there can follow one workflow, “${esc(f.n)}”. ${money(t.v)} a year waits on them.</div>${btn(`data-rv-bn="${t.id}"`, 'See how it gets settled')}</div>
      ${gains('Spending it has already planned can go ahead, on time.', `${friend(D.org)} Canadian and allied organizations are named as a possible source.`)}
      <div style="font-size:14px;line-height:1.5;padding:10px 0 0;border-top:1px solid #ECE9E1">Each settled decision stays on the record, so the next one takes less work.</div><div style="font-size:13px;line-height:1.5;color:${SLATE};padding-top:8px">Some decisions wait on two bottlenecks, so the bars add up to more than ${money(D.v)}.</div>`;
    }
    const f = f0(b.id), did = /^sb:(ops|legal|trade|atlas|late)$/.test(f.id), O = could(D, b), fr = friend(O), L = b.all.slice().sort((x, y) => y.annual - x.annual), n = L.length;
    return `<span data-rv-bn="" role="button" tabindex="0" style="cursor:pointer;font-size:14px;font-weight:600;color:${BLUE}">‹ All bottlenecks</span><div class="h" style="font-size:20px;font-weight:700;line-height:1.25;margin:10px 0 3px">${esc(b.n)}</div><div style="font-size:14.5px;line-height:1.5;color:${SLATE}">${money(b.v)} a year waits on ${pl(n, 'decision')}.${b.id === 'rest' ? ' No shared cause ties them together.' : ''}</div>
      ${sub(n > 1 && b.id !== 'rest' ? `One workflow for ${n === 2 ? 'both' : 'all ' + n}: ${esc(low(f.n))}` : b.id === 'rest' ? 'Where to start: find a second source' : `The workflow: ${esc(low(f.n))}`)}${f.st.map((s, i) => `<div style="display:flex;gap:11px;align-items:center;padding:6px 0;border-top:1px solid #ECE9E1;font-size:14px;line-height:1.35"><b style="flex:none;width:22px;height:22px;border-radius:50%;background:${i || !did ? '#fff' : SGN.go[0]};color:${i || !did ? NAVY : '#fff'};border:1px solid ${i || !did ? '#BDB8AB' : SGN.go[0]};display:flex;align-items:center;justify-content:center;font-size:12px;box-sizing:border-box">${i || !did ? i + 1 : '✓'}</b><span style="flex:1">${esc(s[0])}</span><span style="font-size:12.5px;color:${SLATE};text-align:right">${i || !did ? esc(s[1]) : 'PHAROS has done this'}</span></div>`).join('')}${n > 1 ? `<div style="font-size:14px;line-height:1.5;padding-top:8px;border-top:1px solid #ECE9E1">A person makes each decision.${did ? ' Saved as a rule, it checks the next part like it.' : ''}</div>` : ''}${btn(`data-rv-flow="${f.id}"`, 'Open the workflow')}
      ${sub('Largest decisions waiting')}${L.slice(0, 4).map(c => link(`data-case="${esc(c.l.id)}"`, esc(clean(c.l.n)), money(c.annual))).join('')}${n > 4 && b.id !== 'rest' ? link(`data-rv-iss="${b.id}"`, `See all ${n}`) : ''}
      ${gains(`${money(b.v)} a year of planned spending can go ahead.`, fr ? `${pl(fr, 'Canadian or allied organization')} could win some of the work.` : O.length ? 'The parts list names no Canadian or allied source yet. Finding one opens the work to them.' : 'The parts list names no source yet. Finding one brings a new supplier in.')}`;
  }
  function view() {
    window.LIVE = 1; if (CON.bn && !issuesAll().some(i => i.id === CON.bn && i.cases.some(open)) && CON.bn !== 'rest') CON.bn = null; const D = data();
    const h = `${topbar('Galaxy')}${bars(D)}
      <div class="pane vr" data-keep style="left:${W}px;top:52px;right:0;bottom:26px;overflow:auto"><div style="padding:18px 20px;color:${NAVY}">${panel(D)}</div></div>${foot(1, 'Galaxy, the registry around its decisions', 'RFI 2.2(a) one interface, Annex A Q2 ecosystem view, knowledge graph over the whole registry')}`;
    window.LIVE = 0; return h;
  }
  window.REGV = { scope: () => { const g = CON.bn && data().G.find(x => x.id === CON.bn), S = g && new Set(g.all.map(c => c.l.id)); return g ? { t: g.n, f: c => S.has(c.l.id) } : { t: 'Every open decision', f: () => true }; } };
  const old = window.constView; window.constView = function () { if (CON.mode !== 'value') return old(); const m = CON.mode, h = view(); return h + GXTABS('all'); };
  HOOKS.unshift((ev, q) => {
    let n; if (cur()[0] !== 'constellation' || CON.mode !== 'value') return false;
    if ((n = q('[data-rv-bn]'))) { BAR.open = false; CON.bn = n.dataset.rvBn && n.dataset.rvBn !== CON.bn ? n.dataset.rvBn : null; render(); return true; }
    if ((n = q('[data-rv-lens]'))) { CON.lens = n.dataset.rvLens; render(); return true; }
    if (q('[data-rv-all]')) { Object.assign(CON, { mode: 'canada', sel: null }); render(); return true; }
    if ((n = q('[data-rv-flow]'))) { PRD.sel = n.dataset.rvFlow; PRD.mode = 'one'; ENDV.at = 'mlv'; go('products'); return true; }
    if ((n = q('[data-rv-iss]'))) { const i = issuesAll().find(x => x.id === n.dataset.rvIss); ISS.sel = i.id; ISS.seat = i.seat; go('issues'); return true; }
    return false; });
})();
