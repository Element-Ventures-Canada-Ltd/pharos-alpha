/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Three panels over every screen: left rail, centre workspace, right rail of threads. A phone gets the top menu instead.
window.LAY = { l: null, r: null, pins: [], menu: 0 };
(function () {
  if (window.draftView) ROUTES.push(['fit', 'Where an organization would sit', draftView]);
  const KEY = 'pharos-layout', BAR = () => 0;
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (Array.isArray(s.pins)) LAY.pins = s.pins.filter(p => p && typeof p.s === 'string' && typeof p.t === 'string') .slice(0, 8); if (typeof s.l === 'boolean') LAY.l = s.l; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ pins: LAY.pins, l: LAY.l })); } catch (e) { } };
  Object.assign(IC, { pen: 'M4 16l1-4L13.5 3.5l3 3L8 15zM12 5l3 3', flag: 'M5 17.5V3M5 4h10l-2.2 3.3L15 10.6H5', pulsar: 'M10 7.6a2.4 2.4 0 1 0 0 4.8a2.4 2.4 0 0 0 0-4.8zM10 5V2.5M10 17.5V15M15 10h2.5M2.5 10H5M13.6 6.4l1.7-1.7M4.7 15.3l1.7-1.7M13.6 13.6l1.7 1.7M4.7 4.7l1.7 1.7', plus: 'M10 4v12M4 10h12', search: 'M9 3.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 0 0 0-11zM13 13l4 4', home: 'M3 9.5L10 3.5l7 6M5 8.2V16.5h10V8.2', web: 'M5 7a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM15 10a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM7 17a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM6.8 5.8l6.3 1.7M13.6 9.4L8.5 13.7M5.3 7l1.3 6', chart: 'M4 16.5v-6M10 16.5v-13M16 16.5v-9', box: 'M4 6.5l6-3l6 3v7l-6 3l-6-3zM4 6.5l6 3l6-3M10 9.5v7', bag: 'M3.5 7h13v9.5h-13zM7.5 7V4h5v3', pin: 'M10 12v5M5.5 12h9l-2-3V4h-5v5z', thread: 'M3.5 4.5h13v9H9l-3.5 3v-3h-2z', swap: 'M4 7h11l-3-3M16 13H5l3 3', school: 'M2.5 8L10 4.5L17.5 8L10 11.5zM5.5 9.6v4c2.5 2 6.5 2 9 0v-4M17.5 8v4.5', clock: 'M10 3.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13zM10 6.5V10l2.5 1.5', side: 'M3.5 4.5h13v11h-13zM8 4.5v11' });
  const MAIN = [['Home', 'home', 'home'], ['Your numbers', 'mine', 'pen'], ['Watchtower', 'horizon', 'eye'], ['Galaxy', 'constellation', 'web'], ['Entity 360', 'object', 'pulsar'], ['Impact', 'impact', 'chart'], ['Endeavours', 'products', 'flag'], ['Stakeholders', 'stake', 'person'], ['Cases', 'cases', 'bag'], ['Data architecture', 'sources', 'db']];
  const UNDER = { macro: 'horizon', pump: 'products', fit: 'home', watchtower: 'horizon', rules: 'horizon', rule: 'horizon', backtest: 'horizon', galaxy: 'object', lineage: 'sources', run: 'cases', case: 'cases', late: 'cases', path: 'home', record: 'home', issues: 'home', instance: 'home', training: 'products', cyber: 'products', atlas: 'products', ops: 'products', cfo: 'products', capital: 'products', trade: 'products', forecast: 'stake', quarters: 'stake' };
  const fm = v => 'C$' + (v >= 1000 ? (v / 1000).toFixed(1) + 'B' : (v < 10 ? v.toFixed(1) : Math.round(v)) + 'M'), line = id => (ENG.byId[id] || {}).n, clean = t => t.replace(/ \(.*\)/, '');
  const style = document.createElement('style');
  style.textContent = `
.rail{position:fixed;z-index:8;background:#051C2C;font:500 13px 'Schibsted Grotesk',sans-serif;color:#E2DED3;overflow-y:auto;overflow-x:hidden;box-sizing:border-box}#rl{left:0;border-right:1px solid #24485F;padding:10px 8px}#rr{right:0;border-left:1px solid #24485F;padding:10px 12px}
.rail button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;width:100%;padding:7px 9px;border-radius:3px;line-height:1.25}.rail button:hover{background:#0B2A40}.rail button.on{background:#123952;color:#fff;font-weight:600;box-shadow:inset 3px 0 0 #2251FF}.rail button:focus-visible{outline:2px solid #fff;outline-offset:-2px}.rail .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rail .n{color:#fff;font-size:12px;font-weight:600}.rail p{margin:16px 9px 4px;font:600 11px 'Schibsted Grotesk',sans-serif;color:#B3BDC6}
#rl.slim,#rr.slim{padding:8px 3px}.rail.slim .t{letter-spacing:-.01em}.rail.slim button{flex-direction:column;gap:3px;padding:7px 0;font-size:10px;text-align:center}.rail.slim .t{width:100%;flex:none}.rail .brand{color:#fff;font-weight:700;font-size:14px}.thr{display:block!important;padding:8px 9px!important}.thr b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.thr small{display:block;font-size:12px;color:#B3BDC6;margin-top:1px}.thr small.nx{color:#fff;font-weight:600;white-space:normal;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.thr i{display:block;height:4px;border-radius:2px;margin-top:5px}
.rail .ap{border:1px solid #47657A;display:inline-block;width:auto;background:#fff;color:#051C2C;font-weight:600;padding:4px 10px;margin:0 0 6px 9px}.rail .ap:hover{background:#E2DED3}`;
  document.head.appendChild(style);
  const mk = (id, tag, c, l) => { const e = document.createElement(tag); e.id = id; e.className = c; if (l) e.setAttribute('aria-label', l); document.body.appendChild(e); return e; };
  const rl = mk('rl', 'nav', 'rail', 'Main'), rr = mk('rr', 'aside', 'rail', 'Threads');

  // Threads start closed on every visit; one click opens them.
  // how wide each rail is; a phone gets the top menu
  function geo() {
    const w = document.documentElement.clientWidth, A = w >= 700, wide = w >= 1240, lo = LAY.l === null ? wide && cur()[0] !== 'home' : LAY.l, ro = !!LAY.r;
    // an opened rail pushes the workspace when there is room, and floats over it when there is not
    return { A, w, lo, ro, L: !A ? 0 : lo && wide ? 204 : 68, R: !A ? 0 : ro && wide ? 256 : 62, top: BAR() };
  }
  window.layGeo = geo; window.layA = () => geo().A;

  // installing a workflow puts it in the left menu; removing it takes it out again. Nothing else changes.
  window.WFI = { has: id => LAY.pins.some(p => p.wf === id), flip: p => { const k = LAY.pins.findIndex(x => x.wf === p.id); if (k >= 0) LAY.pins.splice(k, 1); else LAY.pins = [{ s: '', t: p.n, r: 'products', i: p.i, wf: p.id }].concat(LAY.pins).slice(0, 8); save(); draw(); } };
  // a name for a step, so recents and pins read as what was open
  function label(s) {
    const o = JSON.parse(s), v = o.v, r = ROUTES.find(x => x[0] === o.r); if (!r) return null; let t = '';
    if (o.r === 'run' || o.r === 'case') t = line(v.CASE.id); else if (o.r === 'object') { const x = REG.o.find(x => x.id === v.OBJ.id); t = x && x.n; }
    else if (o.r === 'constellation' && v.CON.sel) { const x = REG.o.find(x => x.id === v.CON.sel); t = x && x.n; }
    else if (o.r === 'watchtower' && v.WTB && v.WTB.mode === 'time') t = 'Timeline'; else if (o.r === 'watchtower' && v.WTB && v.WTB.mode === 'gap') t = 'Investment gap'; else if (o.r === 'watchtower' && v.WTB && v.WTB.mode === 'rfi') t = 'The National Defence request'; else if (o.r === 'watchtower' && v.WTB && v.WTB.sel) t = (issuesAll().find(i => i.id === v.WTB.sel) || {}).title;
    else if (o.r === 'issues' && v.ISS.sel) t = (issuesAll().find(i => i.id === v.ISS.sel) || {}).title;
    else if (o.r === 'watchtower' && v.WTB && v.WTB.mode === 'risk') t = 'Risk ranking'; else if (o.r === 'products' && v.ENDV && v.ENDV.at && v.PRD && v.PRD.mode === 'all' && window.ENDV) t = (ENDV.list.find(x => x.id === v.ENDV.at) || {}).n; else if (o.r === 'ops' && v.OPS && v.OPS.line) t = line(v.OPS.line); else if (o.r === 'rule') t = (ENG.rules.find(x => x.id === v.RR.id) || {}).name;
    return { t: t ? clean(t) : r[1], r: o.r, sub: t ? r[1] : '' };
  }
  window.placeOf = label;
  const icon = r => (MAIN.find(m => m[1] === (UNDER[r] || r)) || [0, 0, 'web'])[2];

  // threads: decisions waiting, then the open cases tied to what is on screen
  function threads() {
    const T = THR.read(), L = ledgerRows();
    return Object.assign(T, { wait: L.filter(x => !APPR[x.ref]), done: L.filter(x => APPR[x.ref]) });
  }
  const txt = s => esc(String(s).replace(/\bfirms\b/g, 'organizations').replace(/\bfirm\b/g, 'organization'));
  let REC = [];
  function draw() {
    const g = geo(), now = cur()[0], w0 = (NAV[NAVI] || {}).way || [], root = w0.length ? w0[0].r : now, main = UNDER[root] || root, slimL = !(g.lo), slimR = !(g.ro);
    rl.style.display = rr.style.display = g.A ? 'block' : 'none'; if (!g.A) return;
    [rl, rr].forEach(e => { e.style.top = g.top + 'px'; e.style.bottom = '0'; });
    rl.className = 'rail' + (slimL ? ' slim' : ''); rr.className = 'rail' + (slimR ? ' slim' : '');
    rl.style.width = (slimL ? 68 : 204) + 'px'; rr.style.width = (slimR ? 62 : 256) + 'px';
    rl.style.boxShadow = !slimL && g.L === 68 ? '6px 0 20px rgba(5,28,44,.14)' : ''; rr.style.boxShadow = !slimR && g.R === 62 ? '-6px 0 20px rgba(5,28,44,.14)' : '';
    const b = (at, i, t, on, n) => `<button ${at} title="${esc(t)}" class="${on ? 'on' : ''}"${on ? ' aria-current="page"' : ''}>${ico(i, on ? '#fff' : '#B3BDC6', 18)}<span class="t">${esc(t)}</span>${n && !slimL ? `<span class="n">${n}</span>` : ''}</button>`;
    REC = []; const seen = new Set(), s0 = NAV[NAVI] && NAV[NAVI].s, l0 = s0 && label(s0); if (l0) seen.add(l0.r + l0.t);
    const rec = NAV.slice().reverse().map(x => ({ s: x.s, l: label(x.s) })).filter(x => x.l && !seen.has(x.l.r + x.l.t) && seen.add(x.l.r + x.l.t)).slice(0, 6);
    const pinned = l0 && LAY.pins.some(p => p.r === l0.r && p.t === l0.t);
    const tog = `<button data-rl-open title="${slimL ? 'Open' : 'Close'} the left panel" aria-label="${slimL ? 'Open' : 'Close'} the left panel" style="${slimL ? '' : 'width:auto;flex:none'}">${ico('side', '#B3BDC6', 18)}</button>`;
    const logo = `<button data-logo data-r="home" title="PHAROS, back to Home" aria-label="PHAROS, back to Home"><img src="${window.EV_MARK_DARK || EV_MARK}" width="${slimL ? 28 : 24}" height="${slimL ? 28 : 24}" alt="">${slimL ? '' : '<span class="t brand">PHAROS</span>'}</button>`;
    let h = slimL ? logo + tog : `<div style="display:flex">${logo}${tog}</div>`;
    h += b('data-new', 'plus', 'New', LAY.menu) + (LAY.menu ? [['Decision', 'watchtower', 'Decide a bottleneck'], ['Investigation', 'run', 'Investigate the largest line'], ['Workflow', 'products', 'Publish a workflow'], ['Data', 'sources:add', 'Add your data']].map(x => `<button data-newgo="${x[1]}" title="${x[2]}" style="${slimL ? '' : 'padding-left:37px'}"><span class="t">${slimL ? x[0] : x[2]}</span></button>`).join('') : '');
    h += b('data-srch', 'search', 'Search') + '<div style="height:8px"></div>' + MAIN.map(m => b(`data-r="${m[1]}"`, m[2], m[0], main === m[1], m[0] === 'Cases' ? ENG.person : '')).join('');
    if (!slimL) {
      h += `<p>Pinned</p>${LAY.pins.map((p, i) => `<button data-pin="${i}" title="${esc(p.t)}">${ico(p.i && IC[p.i] ? p.i : icon(p.r), '#B3BDC6', 16)}<span class="t">${txt(p.t)}</span></button>`).join('')}<button data-pinit style="color:#FFFFFF">${ico('pin', '#FFFFFF', 16)}<span class="t">${pinned ? 'Unpin this view' : 'Pin this view'}</span></button>`;
      if (rec.length) h += `<p>Recents</p>${rec.map(x => `<button data-rec="${REC.push(x.s) - 1}" title="${esc(x.l.t + (x.l.sub ? ' · ' + x.l.sub : ''))}">${ico(icon(x.l.r), '#B3BDC6', 16)}<span class="t">${txt(x.l.t)}</span></button>`).join('')}`;
    }
    if (window.NEWS) h += `<button data-news="1" title="What’s new" style="margin-top:14px;color:#FFFFFF">${ico('clock', '#FFFFFF', 16)}<span class="t">What’s new · v${NEWS.v.replace('1.0.0-alpha.', '')}</span></button>`;
    rl.innerHTML = h;
    const T = threads(), H = window.atPowers && atPowers() ? NEEDS() : null, mx = Math.max(1, ...T.here.slice(0, 6).map(c => c.annual));
    if (slimR) { rr.innerHTML = `<button data-rr-open title="Open the threads panel" style="font-weight:600;color:#FFFFFF">${ico('side', '#B3BDC6', 18)}<span class="t">Threads</span></button>` + [['thread', H ? H.length : T.here.length, 'Open'], ['clock', T.wait.length, 'Waiting'], ['check', T.done.length, 'Approved']].map(x => `<button data-rr-open title="Open the threads panel: ${x[1]} ${x[2].toLowerCase()}">${ico(x[0], x[2] === 'Approved' ? '#7FC2A6' : x[1] ? '#E0A94A' : '#B3BDC6', 18)}<span class="n">${x[1]}</span><span class="t">${x[2]}</span></button>`).join(''); return; }
    const dec = (x, w) => `<button class="thr" data-led><b>${txt(clean(x.line))}</b><small>${x.ref} · ${txt(x.call.split(' ')[0])} · ${w ? 'proposed by ' + esc(x.by) : 'approved'}</small></button>${w && x.by !== me() ? `<button class="ap" data-ok="${x.ref}">Approve</button>` : ''}`;
    rr.innerHTML = `<button data-rr-open title="Close the threads panel" aria-label="Close the threads panel"><span class="t" style="font-weight:700;font-size:15px">Threads</span><span style="font-weight:600;font-size:12px;border:1px solid #8FA0AC;border-radius:3px;padding:3px 9px">Close</span></button>
      ${T.wait.length ? `<p>Waiting for approval · ${T.wait.length}</p>${T.wait.slice(-4).reverse().map(x => dec(x, 1)).join('')}` : ''}
      <p style="text-transform:none;letter-spacing:0;font:600 13.5px/1.3 'Schibsted Grotesk',sans-serif;color:#FFFFFF;margin-bottom:0">${H ? 'Needs a person now, most value first' : txt(T.t) + (T.here.length ? ' · ' + T.here.length : '')}</p>
      <div data-thr-for style="padding:2px 9px 5px;font-size:12px;line-height:1.35;color:#B3BDC6">${H ? 'Value a year' : T.other || (T.seat ? 'For ' + esc(T.seat) : 'For all lenses')}</div>
      ${T.gates.map(i => `<button class="thr" data-th-gate="${i.id}" title="${esc(i.title)}"><b>${txt(clean(i.title))}</b><small class="nx">${i.go === 'capital' ? 'Set a status on each gate' : 'Name who moves the awards'}</small></button>`).join('')}
      ${H ? H.slice(0, 6).map(i => `<button class="thr" data-th-iss="${i.id}" title="${esc(i.title)}"><b style="white-space:normal">${txt(i.title)}</b><small>${esc(i.seat)}</small><small>${i.cases.length} decision${i.cases.length === 1 ? '' : 's'} · ${fm(i.annual)}</small><i style="width:${Math.max(3, 100 * i.annual / H[0].annual)}%;background:#8FA0AC"></i></button>`).join('') : T.here.slice(0, T.gates.length ? 4 : 6).map(c => `<button class="thr ${CASE.id === c.l.id && (now === 'run' || now === 'case') ? 'on' : ''}" data-th="${c.l.id}" title="${esc(c.l.n + ': ' + T.next(c))}"><b>${txt(clean(c.l.n))}</b><small class="nx">${txt(T.next(c))}</small><small>${T.date && T.due(c) ? T.due(c) + ' · ' : ''}${fm(c.annual)} a year</small><i style="width:${Math.max(3, 100 * c.annual / mx)}%;background:${c.l.k === 'un' ? '#BDB8AB' : C[c.l.k]}"></i></button>`).join('') || (T.gates.length ? '' : '<div style="padding:4px 9px;color:#B3BDC6">Nothing is open here for this lens.</div>')}
      <button data-r="cases" style="color:#FFFFFF;font-weight:600">All cases</button>
      <p>What we know so far</p><div data-thr-mel style="padding:0 9px 6px;font-size:12.5px;line-height:1.4;color:#FFFFFF"><div style="margin-bottom:5px"><b style="color:#FFFFFF">Measure</b> ${fm(T.value)} a year is waiting here.</div><div style="margin-bottom:5px"><b style="color:#FFFFFF">Evaluate</b> ${T.decided ? `${T.decided} decided${T.rows ? `, ${T.same} of ${T.rows} as PHAROS suggested` : ''}.` : 'Nothing decided here yet.'}</div><div><b style="color:#FFFFFF">Learn</b> No results on record yet, so advice comes from the rules, not from past outcomes.</div></div>
      ${T.done.length ? `<p>Approved · ${T.done.length}</p>${T.done.slice(-3).reverse().map(x => dec(x, 0)).join('')}` : ''}`;
  }
  window.shellDraw = draw;
  const jump = s => { const r = restore(s); window.__back = 0; if (location.hash.slice(1) === r) render(); else location.hash = r; };
  window.jumpTo = jump;
  const redo = () => { save(); fit(); render(); };
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s); if (!q('.rail')) { const g = geo(); if (g.A && g.w < 1240 && (LAY.l || LAY.r)) { LAY.l = LAY.r = null; draw(); } return; } let n;
    const shut = () => { if (geo().w < 1240) LAY.l = LAY.r = null; LAY.menu = 0; };
    if (q('[data-rl-open]')) { LAY.l = !geo().lo; return redo(); }
    if (q('[data-rr-open]')) { LAY.r = !geo().ro; return redo(); }
    if (q('[data-new]')) { LAY.menu = !LAY.menu; return draw(); }
    if ((n = q('[data-newgo]'))) { const [r, sub] = n.dataset.newgo.split(':'); shut(); if (sub) ARC.v = sub; if (r === 'watchtower') { const i = issuesAll().find(i => i.cases.length && !WTB.rows.some(x => x.id === i.id)); if (i) { WTB.sel = i.id; WTB.mode = 'lines'; } } if (r === 'run') { const c = threads().here[0]; if (c) CASE.id = c.l.id; } return go(r); }
    if (q('[data-srch]')) { shut(); draw(); return openSearch(); }
    if ((n = q('[data-r]'))) { shut(); if (n.dataset.r === 'object') OBJ.id = null; return go(n.dataset.r); }
    if ((n = q('[data-pin]'))) { shut(); const pn = LAY.pins[+n.dataset.pin]; if (pn.wf) { PRD.sel = pn.wf; PRD.mode = 'one'; return go('products'); } return jump(pn.s); }
    if (q('[data-pinit]')) { const s = NAV[NAVI].s, l = label(s), k = LAY.pins.findIndex(p => p.r === l.r && p.t === l.t); if (k >= 0) LAY.pins.splice(k, 1); else LAY.pins = [{ s, t: l.t, r: l.r }].concat(LAY.pins).slice(0, 8); save(); return draw(); }
    if ((n = q('[data-rec]'))) { shut(); return jump(REC[+n.dataset.rec]); }
    if ((n = q('[data-th-gate]'))) { shut(); const i = issuesAll().find(i => i.id === n.dataset.thGate); return go(i.go); }
    if ((n = q('[data-agt-now]')) && n.closest('#rr')) { shut(); return agentNow(n.dataset.agtNow); }
    if ((n = q('[data-th-iss]'))) { shut(); const i = NEEDS().find(i => i.id === n.dataset.thIss); ISS.sel = i.id; ISS.seat = i.seat; return go('issues'); }
    if ((n = q('[data-th]'))) { shut(); CASE.id = n.dataset.th; return go('run'); }
    if ((n = q('[data-ok]'))) { if (!mayApprove(n.dataset.ok)) return true; APPR[n.dataset.ok] = me(); toast('Approved by ' + me() + '.'); return render(); }
    if (q('[data-led]')) return openLedger();
  });
  // approvals and seat changes made in the overlay show up in the rail
  new MutationObserver(() => { if (!document.getElementById('ov').classList.contains('open')) draw(); }).observe(document.getElementById('ov'), { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', draw); fit();
})();
