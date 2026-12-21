/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Three panels over every screen: left rail, centre workspace, right rail of threads. A phone gets the top menu instead.
window.LAY = { l: null, r: null, pins: [], menu: 0 };
(function () {
  if (window.draftView) ROUTES.push(['fit', 'Where an organization would sit', draftView]);
  const KEY = 'pharos-layout', BAR = () => 0;
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (Array.isArray(s.pins)) LAY.pins = s.pins.filter(p => p && typeof p.s === 'string' && typeof p.t === 'string').slice(0, 8); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ pins: LAY.pins })); } catch (e) { } };
  Object.assign(IC, { plus: 'M10 4v12M4 10h12', search: 'M9 3.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 0 0 0-11zM13 13l4 4', home: 'M3 9.5L10 3.5l7 6M5 8.2V16.5h10V8.2', web: 'M5 7a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM15 10a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM7 17a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM6.8 5.8l6.3 1.7M13.6 9.4L8.5 13.7M5.3 7l1.3 6', chart: 'M4 16.5v-6M10 16.5v-13M16 16.5v-9', box: 'M4 6.5l6-3l6 3v7l-6 3l-6-3zM4 6.5l6 3l6-3M10 9.5v7', bag: 'M3.5 7h13v9.5h-13zM7.5 7V4h5v3', pin: 'M10 12v5M5.5 12h9l-2-3V4h-5v5z', thread: 'M3.5 4.5h13v9H9l-3.5 3v-3h-2z', clock: 'M10 3.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13zM10 6.5V10l2.5 1.5', side: 'M3.5 4.5h13v11h-13zM8 4.5v11' });
  const MAIN = [['Home', 'home', 'home'], ['Watchtower', 'watchtower', 'eye'], ['Galaxy', 'constellation', 'web'], ['Impact', 'impact', 'chart'], ['Projects', 'products', 'box'], ['Cases', 'cases', 'bag'], ['Sources', 'sources', 'db']];
  const UNDER = { fit: 'home', rules: 'watchtower', rule: 'watchtower', backtest: 'watchtower', galaxy: 'constellation', lineage: 'constellation', object: 'constellation', run: 'cases', case: 'cases', late: 'cases', path: 'home', record: 'home', issues: 'home', macro: 'home', instance: 'home', training: 'products', cyber: 'products', blacksheep: 'products', atlas: 'products', ops: 'products', cfo: 'products', capital: 'products', trade: 'products', forecast: 'products', quarters: 'products', stake: 'products' };
  const fm = v => 'C$' + (v < 10 ? v.toFixed(1) : Math.round(v)) + 'M', line = id => (ENG.byId[id] || {}).n, clean = t => t.replace(/ \(.*\)/, '');
  const style = document.createElement('style');
  style.textContent = `
.rail{position:fixed;z-index:8;background:#FCFCFD;font:500 13px 'Schibsted Grotesk',sans-serif;color:#051C2C;overflow-y:auto;overflow-x:hidden;box-sizing:border-box}#rl{left:0;border-right:1px solid #D9D9D9;padding:10px 8px}#rr{right:0;border-left:1px solid #D9D9D9;padding:10px 12px}
.rail button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;width:100%;padding:7px 9px;border-radius:7px;line-height:1.25}.rail button:hover{background:#F0F3F7}.rail button.on{background:#E8F1FD;color:#2251FF;font-weight:600}.rail button:focus-visible{outline:2px solid #2251FF;outline-offset:-2px}.rail .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rail .n{color:#2251FF;font-size:12px;font-weight:600}.rail p{margin:16px 9px 4px;font:600 11px 'Sofia Sans Condensed',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#6B6B6B}
#rl.slim,#rr.slim{padding:8px 3px}.rail.slim .t{letter-spacing:-.01em}.rail.slim button{flex-direction:column;gap:3px;padding:7px 0;font-size:10px;text-align:center}.rail.slim .t{width:100%;flex:none}.rail .brand{font-weight:700;letter-spacing:.12em;font-size:14px}.thr{display:block!important;padding:8px 9px!important}.thr b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.thr small{display:block;font-size:12px;color:#4D4D4D;margin-top:1px}.thr i{display:block;height:4px;border-radius:2px;margin-top:5px}
.rail .ap{display:inline-block;width:auto;background:#2251FF;color:#fff;font-weight:600;padding:4px 10px;margin:0 0 6px 9px}.rail .ap:hover{background:#1A41CC}`;
  document.head.appendChild(style);
  const mk = (id, tag, c, l) => { const e = document.createElement(tag); e.id = id; e.className = c; if (l) e.setAttribute('aria-label', l); document.body.appendChild(e); return e; };
  const rl = mk('rl', 'nav', 'rail', 'Main'), rr = mk('rr', 'aside', 'rail', 'Threads');

  // how wide each rail is; a phone gets the top menu
  function geo() {
    const w = document.documentElement.clientWidth, A = w >= 700, wide = w >= 1240, lo = LAY.l === null ? wide : LAY.l, ro = LAY.r === null ? wide : LAY.r;
    // an opened rail pushes the workspace when there is room, and floats over it when there is not
    return { A, w, lo, ro, L: !A ? 0 : lo && wide ? 204 : 68, R: !A ? 0 : ro && wide ? 256 : 62, top: BAR() };
  }
  window.layGeo = geo; window.layA = () => geo().A;

  // a name for a step, so recents and pins read as what was open
  function label(s) {
    const o = JSON.parse(s), v = o.v, r = ROUTES.find(x => x[0] === o.r); if (!r) return null; let t = '';
    if (o.r === 'run' || o.r === 'case') t = line(v.CASE.id); else if (o.r === 'object') { const x = REG.o.find(x => x.id === v.OBJ.id); t = x && x.n; }
    else if (o.r === 'constellation' && v.CON.sel) { const x = REG.o.find(x => x.id === v.CON.sel); t = x && x.n; }
    else if (o.r === 'watchtower' && v.WTB && v.WTB.mode === 'gap') t = 'Investment gap'; else if (o.r === 'watchtower' && v.WTB && v.WTB.sel) t = (issuesAll().find(i => i.id === v.WTB.sel) || {}).title;
    else if (o.r === 'issues' && v.ISS.sel) t = (issuesAll().find(i => i.id === v.ISS.sel) || {}).title;
    else if (o.r === 'rule') t = (ENG.rules.find(x => x.id === v.RR.id) || {}).name;
    return { t: t ? clean(t) : r[1], r: o.r, sub: t ? r[1] : '' };
  }
  const icon = r => (MAIN.find(m => m[1] === (UNDER[r] || r)) || [0, 0, 'web'])[2];

  // threads: decisions waiting, then the open cases tied to what is on screen
  function threads() {
    const r = cur()[0], open = ENG.cases.filter(c => !(window.CASE && CASE.sent[c.l.id]) && !CWB.rows.some(x => x.id === c.l.id) && !OPS.ledger.some(x => x.id === c.l.id)); let t = 'Largest open cases', f = null;
    const iss = id => issuesAll().find(i => i.id === id);
    if (r === 'watchtower' && iss(WTB.sel)) { const i = iss(WTB.sel); t = i.title; f = c => i.cases.includes(c); }
    else if (r === 'issues' && iss(ISS.sel)) { const i = iss(ISS.sel); t = i.title; f = c => i.cases.includes(c); }
    else if (r === 'run' || r === 'case') { const i = issuesAll().find(x => x.cases.some(c => c.l.id === CASE.id)); if (i) { t = 'Same bottleneck: ' + i.title; f = c => i.cases.includes(c) && c.l.id !== CASE.id; } }
    else if (r === 'ops') { t = PD.bills[OPS.bill].name + ' bill'; f = c => c.bill.id === OPS.bill; }
    else if (r === 'instance' && PD.bills[OBJ.inst]) { t = PD.bills[OBJ.inst].name; f = c => c.bill.id === OBJ.inst; }
    else if (r === 'rule' && RR.id) { t = 'Raised by this rule'; f = c => c.rs.some(x => x.id === RR.id); }
    else if (r === 'object' || (r === 'constellation' && CON.sel)) { const o = REG.o.find(x => x.id === (r === 'object' ? OBJ.id : CON.sel)); if (o) { const k = clean(o.n).toLowerCase(); f = c => c.l.cd.some(d => clean(d[0]).toLowerCase() === k); if (open.some(f)) t = 'Lines that name it'; else f = null; } }
    if (!f && window.SEAT && open.some(c => c.seat === SEAT)) { t = SEAT; f = c => c.seat === SEAT; }
    const here = (f ? open.filter(f) : open.slice()).sort((a, b) => b.annual - a.annual), L = ledgerRows();
    return { t, here, wait: L.filter(x => !APPR[x.ref]), done: L.filter(x => APPR[x.ref]) };
  }
  const txt = s => esc(String(s).replace(/\bfirms\b/g, 'organizations').replace(/\bfirm\b/g, 'organization'));
  let REC = [];
  function draw() {
    const g = geo(), now = cur()[0], main = UNDER[now] || now, slimL = !(g.lo), slimR = !(g.ro);
    rl.style.display = rr.style.display = g.A ? 'block' : 'none'; if (!g.A) return;
    [rl, rr].forEach(e => { e.style.top = g.top + 'px'; e.style.bottom = '0'; });
    rl.className = 'rail' + (slimL ? ' slim' : ''); rr.className = 'rail' + (slimR ? ' slim' : '');
    rl.style.width = (slimL ? 68 : 204) + 'px'; rr.style.width = (slimR ? 62 : 256) + 'px';
    rl.style.boxShadow = !slimL && g.L === 68 ? '6px 0 20px rgba(5,28,44,.14)' : ''; rr.style.boxShadow = !slimR && g.R === 62 ? '-6px 0 20px rgba(5,28,44,.14)' : '';
    const b = (at, i, t, on, n) => `<button ${at} title="${esc(t)}" class="${on ? 'on' : ''}"${on ? ' aria-current="page"' : ''}>${ico(i, on ? '#2251FF' : '#4D4D4D', 18)}<span class="t">${esc(t)}</span>${n && !slimL ? `<span class="n">${n}</span>` : ''}</button>`;
    REC = []; const seen = new Set(), s0 = NAV[NAVI] && NAV[NAVI].s, l0 = s0 && label(s0); if (l0) seen.add(l0.r + l0.t);
    const rec = NAV.slice().reverse().map(x => ({ s: x.s, l: label(x.s) })).filter(x => x.l && !seen.has(x.l.r + x.l.t) && seen.add(x.l.r + x.l.t)).slice(0, 6);
    const pinned = l0 && LAY.pins.some(p => p.r === l0.r && p.t === l0.t);
    const tog = `<button data-rl-open title="${slimL ? 'Open' : 'Close'} the left panel" aria-label="${slimL ? 'Open' : 'Close'} the left panel" style="${slimL ? '' : 'width:auto;flex:none'}">${ico('side', '#6B6B6B', 17)}</button>`;
    const logo = `<button data-r="home" title="PHAROS, back to Home" aria-label="PHAROS, back to Home"><img src="ev-mark.svg" width="${slimL ? 28 : 24}" height="${slimL ? 28 : 24}" alt="">${slimL ? '' : '<span class="t brand">PHAROS</span>'}</button>`;
    let h = slimL ? logo + tog : `<div style="display:flex">${logo}${tog}</div>`;
    h += b('data-new', 'plus', 'New', LAY.menu) + (LAY.menu ? [['Decision', 'watchtower', 'Decide a bottleneck'], ['Investigation', 'run', 'Investigate the largest line'], ['Project', 'products', 'Publish a project']].map(x => `<button data-newgo="${x[1]}" title="${x[2]}" style="${slimL ? '' : 'padding-left:37px'}"><span class="t">${slimL ? x[0] : x[2]}</span></button>`).join('') : '');
    h += b('data-srch', 'search', 'Search') + '<div style="height:8px"></div>' + MAIN.map(m => b(`data-r="${m[1]}"`, m[2], m[0], main === m[1], m[0] === 'Cases' ? ENG.person : '')).join('');
    if (!slimL) {
      h += `<p>Pinned</p>${LAY.pins.map((p, i) => `<button data-pin="${i}" title="${esc(p.t)}">${ico(icon(p.r), '#4D4D4D', 16)}<span class="t">${txt(p.t)}</span></button>`).join('')}<button data-pinit style="color:#2251FF">${ico('pin', '#2251FF', 16)}<span class="t">${pinned ? 'Unpin this view' : 'Pin this view'}</span></button>`;
      if (rec.length) h += `<p>Recents</p>${rec.map(x => `<button data-rec="${REC.push(x.s) - 1}" title="${esc(x.l.t + (x.l.sub ? ' · ' + x.l.sub : ''))}">${ico(icon(x.l.r), '#4D4D4D', 16)}<span class="t">${txt(x.l.t)}</span></button>`).join('')}`;
    }
    if (window.NEWS) h += `<button data-news="1" title="What’s new" style="margin-top:14px;color:#2251FF">${ico('clock', '#2251FF', 16)}<span class="t">What’s new · v${NEWS.v.replace('1.0.0-alpha.', '')}</span></button>`;
    rl.innerHTML = h;
    const T = threads(), mx = T.here.length ? T.here[0].annual : 1;
    if (slimR) { rr.innerHTML = [['thread', T.here.length, 'Open'], ['clock', T.wait.length, 'Waiting'], ['check', T.done.length, 'Approved']].map(x => `<button data-rr-open title="Open the threads panel: ${x[1]} ${x[2].toLowerCase()}">${ico(x[0], '#4D4D4D', 18)}<span class="n">${x[1]}</span><span class="t">${x[2]}</span></button>`).join(''); return; }
    const dec = (x, w) => `<button class="thr" data-led><b>${txt(clean(x.line))}</b><small>${x.ref} · ${txt(x.call.split(' ')[0])} · ${w ? 'proposed by ' + esc(x.by) : 'approved'}</small></button>${w && x.by !== me() ? `<button class="ap" data-ok="${x.ref}">Approve</button>` : ''}`;
    rr.innerHTML = `<button data-rr-open title="Close the threads panel" aria-label="Close the threads panel"><span class="t" style="font-weight:700;font-size:15px">Threads</span>${ico('side', '#6B6B6B', 16)}</button>
      ${T.wait.length ? `<p>Waiting for approval · ${T.wait.length}</p>${T.wait.slice(-4).reverse().map(x => dec(x, 1)).join('')}` : ''}
      <p style="text-transform:none;letter-spacing:0;font:600 13px 'Schibsted Grotesk',sans-serif;color:#051C2C">${txt(T.t)} · ${T.here.length}</p>
      ${T.here.slice(0, 8).map(c => `<button class="thr ${CASE.id === c.l.id && (now === 'run' || now === 'case') ? 'on' : ''}" data-th="${c.l.id}" title="${esc(c.l.n)}"><b>${txt(clean(c.l.n))}</b><small>${c.call[0]} · ${fm(c.annual)} a year</small><i style="width:${Math.max(3, 100 * c.annual / mx)}%;background:${c.l.k === 'un' ? '#B3B3B3' : C[c.l.k]}"></i></button>`).join('') || '<div style="padding:4px 9px;color:#4D4D4D">No open case here.</div>'}
      <button data-r="cases" style="color:#2251FF;font-weight:600">All cases</button>
      ${T.done.length ? `<p>Approved · ${T.done.length}</p>${T.done.slice(-3).reverse().map(x => dec(x, 0)).join('')}` : ''}`;
  }
  window.shellDraw = draw;
  const jump = s => { const r = restore(s); window.__back = 0; if (location.hash.slice(1) === r) render(); else location.hash = r; };
  const redo = () => { save(); fit(); render(); };
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s); if (!q('.rail')) { const g = geo(); if (g.A && g.w < 1240 && (LAY.l || LAY.r)) { LAY.l = LAY.r = null; draw(); } return; } let n;
    const shut = () => { if (geo().w < 1240) LAY.l = LAY.r = null; LAY.menu = 0; };
    if (q('[data-rl-open]')) { LAY.l = !geo().lo; return redo(); }
    if (q('[data-rr-open]')) { LAY.r = !geo().ro; return redo(); }
    if (q('[data-new]')) { LAY.menu = !LAY.menu; return draw(); }
    if ((n = q('[data-newgo]'))) { const r = n.dataset.newgo; shut(); if (r === 'watchtower') { const i = issuesAll().find(i => i.cases.length && !WTB.rows.some(x => x.id === i.id)); if (i) { WTB.sel = i.id; WTB.mode = 'lines'; } } if (r === 'run') { const c = threads().here[0]; if (c) CASE.id = c.l.id; } return go(r); }
    if (q('[data-srch]')) { shut(); draw(); return openSearch(); }
    if ((n = q('[data-r]'))) { shut(); return go(n.dataset.r); }
    if ((n = q('[data-pin]'))) { shut(); return jump(LAY.pins[+n.dataset.pin].s); }
    if (q('[data-pinit]')) { const s = NAV[NAVI].s, l = label(s), k = LAY.pins.findIndex(p => p.r === l.r && p.t === l.t); if (k >= 0) LAY.pins.splice(k, 1); else LAY.pins = [{ s, t: l.t, r: l.r }].concat(LAY.pins).slice(0, 8); save(); return draw(); }
    if ((n = q('[data-rec]'))) { shut(); return jump(REC[+n.dataset.rec]); }
    if ((n = q('[data-th]'))) { shut(); CASE.id = n.dataset.th; return go('run'); }
    if ((n = q('[data-ok]'))) { APPR[n.dataset.ok] = me(); toast('Approved by ' + me() + '.'); return render(); }
    if (q('[data-led]')) return openLedger();
  });
  // approvals and seat changes made in the overlay show up in the rail
  new MutationObserver(() => { if (!document.getElementById('ov').classList.contains('open')) draw(); }).observe(document.getElementById('ov'), { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', draw); fit();
})();
