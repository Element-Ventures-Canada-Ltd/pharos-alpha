/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// PHAROS Public Beta 1.0 preview shell: routes, clicks, scaling.
RUNS.splice(0, RUNS.length, ...ENG.rows);
window.CFO = { si: 2, fl: 8, h: '0.15' };
const live = f => () => { window.LIVE = 1; const h = f(); window.LIVE = 0; return h; };
const ROUTES = [['home', 'Home', S0[0]], ['macro', 'Macro dashboard', S3[0]], ['products', 'Products', S0[1]], ['galaxy', 'Galaxy, supply chain', galaxyView], ['lineage', 'Galaxy, data lineage', S3[1]], ['instance', 'Instance', instView], ['cases', 'Cases', live(S[0])], ['run', 'Investigation', runView], ['case', 'Case and write-back', S[2]], ['watchtower', 'Watchtower', watchView], ['rule', 'Rule review', S3[2]], ['object', 'Object 360', objView], ['sources', 'Sources and federation', S[5]], ['impact', 'Impact', S[6]], ['cfo', 'CFO board', live(S3[3])], ['ops', 'Operations and supply chain board', opsBoard], ['trade', 'Trade and cooperation board', tradeView], ['capital', 'Capital to first orbit', capView], ['forecast', 'Funding forecast', fcView], ['issues', 'Open issues by seat', issuesView], ['rfi', 'Against the RFI', rfiView]];
const TXT = [['Open in Galaxy', 'galaxy'], ['Supply chain', 'galaxy'], ['Data lineage', 'lineage'], ['Open the case', 'case'], ['Open the rule', 'rule'], ['See the impact', 'impact'], ['Canada Rocket Company', 'instance'], ['All instances', 'macro'], ['Operations and supply chain', 'ops'], ['Capital and commercial', 'cfo'], ['Trade and cooperation', 'trade'], ['Macro view', 'macro'], ['Watch', 'run'], ['Review', 'rule'], ['Escalate', 'case'], ['Show all', 'cases'], ['All cases', 'cases'], ['Burloak Technologies', 'object'], ['Open the model', 'cfo'], ['Add a source', 'sources'], ['Manage installed products', 'products'], ['Approve', 'watchtower'], ['Send back', 'watchtower'], ['Click to open this instance', 'instance'], ['NordSpace Ventures', 'instance']];
const TABS = { Home: 'home', Cases: 'cases', Watchtower: 'watchtower', Galaxy: 'galaxy', Sources: 'sources', Impact: 'impact', Products: 'products' };
const app = document.getElementById('app'), scr = document.getElementById('scr');
function fit() { const k = Math.min(1, innerWidth / 1440); scr.style.transform = `scale(${k})`; app.style.height = 900 * k + 'px'; app.style.width = 1440 * k + 'px'; }
function cur() { const h = location.hash.slice(1); return ROUTES.find(r => r[0] === h) || ROUTES[0]; }
const DRAWN = { products: 1, lineage: 1, case: 1, rule: 1, sources: 1, impact: 1 };
function render() { const r = cur(); window.__n = 0; scr.innerHTML = r[2]() + (DRAWN[r[0]] ? '<div style="position:absolute;left:50%;transform:translateX(-50%);bottom:36px;z-index:5;background:#051C2C;color:#fff;border-radius:6px;padding:5px 12px;font:600 12px \'Schibsted Grotesk\',sans-serif;box-shadow:0 4px 14px rgba(5,28,44,.2)">Planned · this screen is a design with sample content, not yet running on data</div>' : ''); document.title = 'PHAROS Public Beta 1.0 · ' + r[1]; document.getElementById('nav-l').innerHTML = ROUTES.map(x => `<a href="#${x[0]}" class="${x === r ? 'on' : ''}">${x[1]}</a>`).join(''); }
function go(id) { if (location.hash === '#' + id) render(); else location.hash = id; }
function toast(t) { const e = document.getElementById('toast'); e.textContent = t; e.className = 'show'; clearTimeout(toast.t); toast.t = setTimeout(() => e.className = '', 2600); }
scr.addEventListener('click', ev => {
  let e = ev.target;
  const q = s => e.closest(s);
  let n;
  for (const hk of HOOKS) if (hk(ev, q)) return;
  if ((n = q('[data-case-send]'))) { const id = n.dataset.caseSend; if (!CASE.sent[id]) { CASE.sent[id] = 'CS-' + String(Object.keys(CASE.sent).length + 1).padStart(4, '0'); CASE.by = CASE.by || {}; CASE.by[id] = me(); toast('Written to the ledger. Preview only: nothing was sent to an outside system.'); } return render(); }
  if ((n = q('[data-case-line]'))) return openLine(n.dataset.caseLine);
  if ((n = q('[data-case-step]'))) { const i = ENG.cases.findIndex(r => r.l.id === CASE.id), k = (Math.max(0, i) + +n.dataset.caseStep + ENG.cases.length) % ENG.cases.length; CASE.id = ENG.cases[k].l.id; return render(); }
  if ((n = q('[data-case]')) && n.dataset.case) { CASE.id = n.dataset.case; return go('run'); }
  if ((n = q('[data-ops-act]'))) { const id = n.dataset.opsAct; const add = l => { if (!OPS.ledger.find(x => x.id === l.id)) OPS.ledger.push({ id: l.id, ref: 'PR-' + String(OPS.ledger.length + 1).padStart(4, '0'), by: me() }); }; if (id === 'all') OPS._top.forEach(add); else add(ENG.byId[id]); toast('Written to the ledger. Preview only: nothing was sent to an outside system.'); return render(); }
  if ((n = q('[data-ops-line]'))) { OPS.line = n.dataset.opsLine; return render(); }
  if ((n = q('[data-ops-node]'))) { const id = n.dataset.opsNode, l = ENG.byId[id]; if (l.l) { OPS.line = id; } else { OPS.open[id] = OPS.sel === id ? !OPS.open[id] : true; OPS.sel = id; } return render(); }
  if ((n = q('[data-ops-bill]'))) { const b = n.dataset.opsBill, root = PD.bills[b].lines[0]; OPS.bill = b; OPS.sel = root.id; OPS.open = { [root.id]: 1 }; OPS.line = null; return render(); }
  if ((n = q('[data-cfo]'))) { const k = n.dataset.cfo; if (k === 'si') CFO.si = (CFO.si + 1) % 5; if (k === 'fl') CFO.fl = { 3: 6, 6: 8, 8: 3 }[CFO.fl]; if (k === 'h') CFO.h = CFO.h === '0.15' ? '0.12' : '0.15'; return render(); }
  if ((n = q('[data-seat-tile]'))) { const s = n.dataset.seatTile, r = { 'Operations and supply chain': 'ops', 'Capital and commercial': 'cfo', 'Trade and cooperation': 'trade', 'Governance and project management': 'forecast', 'Macro view': 'macro' }[s]; window.SEAT = s === 'Macro view' ? null : s; if (r) return go(r); ISS.seat = s; ISS.sel = null; return go('issues'); }
  if ((n = q('[data-ledger]'))) return openLedger();
  if ((n = q('[data-nav]'))) { ev.stopPropagation(); return document.getElementById('nav').classList.toggle('open'); }
  if ((n = q('[data-go]'))) return go(n.dataset.go);
  if ((n = q('.tab'))) { const t = n.firstChild.textContent.trim(); if (TABS[t]) return go(TABS[t]); }
  const e0 = e;
  if ((n = q('.pill')) && /^Search( Ctrl K)?$|^Go to any object/.test(n.textContent.trim().replace(/\s+/g, ' '))) return openSearch();
  if ((n = q('.pill')) && /^Seat /.test(n.textContent.trim())) return openSeats();
  if ((n = q('.pill')) && n.textContent.trim() === 'EN / FR') return toast('French is planned for this build and is not in the preview yet.');
  for (let i = 0; i < 4 && e && e !== scr; i++, e = e.parentElement) { const t = (e.textContent || '').trim().replace(/\s+/g, ' '); if (t.length > 70) break; const m = TXT.find(x => t.startsWith(x[0])); if (m && m[1] !== cur()[0]) return go(m[1]); if (m) break; }
  const bt = e0.closest('.btn, .pill'); if (bt) { const t = bt.textContent.trim().replace(/\s+/g, ' '); const m = BTN.find(x => t.startsWith(x[0])); if (m && m[1] && m[1] !== cur()[0]) return go(m[1]); toast(m && m[2] ? m[2] : 'This control is drawn but not wired in the preview yet.'); }
});
const BTN = [['Open a case', 'case'], ['Ask an agent', 'run'], ['Propose a rule', 'rule'], ['Open the model', 'capital'], ['Open', '', 'The product page is planned and is not in the preview yet.'], ['Install', '', 'Installed in this preview only. Nothing was added to an outside system.'], ['Propose to the ledger', '', 'Proposed to the ledger. Preview only: a different seat would approve it.'], ['Save as a view', '', 'Saved as a view in this preview.'], ['Board pack', '', 'The printed board pack is planned and is not in the preview yet.'], ['Request a correction', '', 'Correction request noted. Preview only: nothing was sent.'], ['Written back', '', 'Preview only: nothing was sent to an outside system.'], ['Add a source', '', 'Connecting a new source is planned and is not in the preview yet.']];
// ledger: one list of everything written back, approved by a different seat
const APPR = {}; const me = () => window.SEAT || 'Macro view, all seats';
window.ledgerRows = () => OPS.ledger.map(x => { const r = ENG.runs.find(y => y.l.id === x.id), l = ENG.byId[x.id]; return { ref: x.ref, kind: 'Purchase request', line: l.n, bill: PD.bills[l.bill].name, call: r ? r.call[0] + ' ' + r.call[1] : 'Buy', value: l.m, by: x.by }; }).concat(Object.keys(CASE.sent).map(id => { const r = ENG.runs.find(y => y.l.id === id); return { ref: CASE.sent[id], kind: 'Case escalated to ' + r.seat, line: r.l.n, bill: r.bill.name, call: r.call[0] + ' ' + r.call[1], value: r.l.m, by: (CASE.by || {})[id] }; }));
function openLedger() { ov.dataset.mode = 'ledger'; ovi.style.display = 'none'; ov.classList.add('open'); fill(); }
function csv() { const q = s => '"' + String(s).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"'; return ['Reference,Kind,Line,Programme,Call,Should-cost C$M,Proposed by,Approved by'].concat(ledgerRows().map(r => [r.ref, r.kind, r.line, r.bill, r.call, r.value, r.by, APPR[r.ref] || ''].map(q).join(','))).join('\n'); }
// search and seat switch
const ov = document.getElementById('ov'), ovi = document.getElementById('ov-i'), ovl = document.getElementById('ov-l');
const INST = { mlv: 'Canada Rocket Company', escpp: '3 Canadian Space Division', tundra: 'NordSpace Ventures', wayfinder: 'NordSpace Ventures' };
function openLine(id) { const l = ENG.byId[id]; if (!l) return; const b = l.bill; OPS.bill = b; OPS.open = { [PD.bills[b].lines[0].id]: 1 }; let p = l.p; while (p) { OPS.open[p] = 1; p = (ENG.byId[p] || {}).p; } OPS.sel = l.p || id; OPS.line = id; go('ops'); }
function fill() { const t = ovi.value.trim().toLowerCase(); let h = '';
  if (ov.dataset.mode === 'ledger') { const rows = ledgerRows(); ovl.innerHTML = '<p>Ledger · acting as ' + me() + '</p>' + (rows.length ? rows.map(r => `<div class="off" style="color:#051C2C;align-items:center"><b style="font-weight:600"><span class="mono" style="color:#051C2C;font-size:12px">${r.ref}</span> · ${r.line.slice(0, 60)}<br><span style="font-weight:500">${r.kind} · ${r.call.slice(0, 44)} · proposed by ${r.by}</span></b>${APPR[r.ref] ? '<span>approved by ' + APPR[r.ref] + '</span>' : r.by === me() ? '<span>needs a different seat</span>' : `<span data-appr="${r.ref}" style="background:#2251FF;color:#fff;border-radius:6px;padding:5px 10px;font-weight:600;cursor:pointer">Approve</span>`}</div>`).join('') + '<div data-csv="1" style="color:#2251FF;font-weight:600">Download the ledger as a CSV file</div>' : '<div class="off">Nothing has been written back yet. Escalate a case or send a purchase request and it lands here.</div>'); return; }
  if (ov.dataset.mode === 'seat') { h = '<p>Switch seat</p>' + [['Macro view, all seats', 'macro'], ['Operations and supply chain', 'ops'], ['Capital and commercial', 'cfo'], ['Governance and project management', 'forecast'], ['Science and engineering', 'issues'], ['Legal and regulatory', 'issues'], ['Trade and cooperation', 'trade'], ['Human capital and IP', 'issues']].map(s => s[1] ? `<div data-r="${s[1]}" data-seat="${s[0]}">${s[0]}<span>${s[1] === 'issues' ? 'open issues' : s[1] === 'macro' ? 'all seats' : 'board ready'}</span></div>` : `<div data-seat="${s[0]}">${s[0]}<span>board in build</span></div>`).join(''); ovl.innerHTML = h; return; }
  const scrn = ROUTES.filter(r => !t || r[1].toLowerCase().includes(t)).slice(0, t ? 5 : 6);
  if (t) { const ls = ENG.lines.filter(l => l.n.toLowerCase().includes(t)).slice(0, 8); const fs = {}; ENG.lines.forEach(l => l.cd.forEach(c => { if (c[0].toLowerCase().includes(t) && !fs[c[0]]) fs[c[0]] = l; })); const fk = Object.keys(fs).slice(0, 6);
    if (ls.length) h += '<p>Parts and lines</p>' + ls.map(l => `<div data-l="${l.id}">${l.n}<span>${PD.bills[l.bill].name} · ${ENG.fmt(l.m)}</span></div>`).join('');
    if (fk.length) h += '<p>Firms named as a source</p>' + fk.map(k => `<div data-l="${fs[k].id}">${k}<span>on ${fs[k].n.slice(0, 30)}</span></div>`).join(''); }
  if (scrn.length) h += '<p>Screens</p>' + scrn.map(r => `<div data-r="${r[0]}">${r[1]}</div>`).join('');
  ovl.innerHTML = h || '<div class="off">Nothing on file matches that.</div>'; }
function openSearch() { ov.dataset.mode = 'search'; ovi.style.display = ''; ovi.value = ''; ov.classList.add('open'); fill(); ovi.focus(); }
function openSeats() { ov.dataset.mode = 'seat'; ovi.style.display = 'none'; ov.classList.add('open'); fill(); }
ovi.addEventListener('input', fill);
ov.addEventListener('click', e => { const ap = e.target.closest('[data-appr]'); if (ap) { APPR[ap.dataset.appr] = me(); return fill(); }
  const d = e.target.closest('#ov-l div'); if (d && d.dataset.csv) { const u = URL.createObjectURL(new Blob([csv()], { type: 'text/csv' })), x = document.createElement('a'); x.href = u; x.download = 'pharos-ledger.csv'; x.click(); return toast('Ledger file made on this device. Nothing was sent to an outside system.'); }
  if (d && d.dataset.seat) { window.SEAT = d.dataset.seat; if (d.dataset.r === 'issues') { ISS.seat = window.SEAT; ISS.sel = null; } ov.classList.remove('open'); if (d.dataset.r) return go(d.dataset.r); toast('Now acting as ' + window.SEAT + '. Its own board is still in build.'); return render(); } if (d && d.dataset.l) { ov.classList.remove('open'); return openLine(d.dataset.l); } if (d && d.dataset.r) { ov.classList.remove('open'); return go(d.dataset.r); } if (!e.target.closest('#ov-b')) ov.classList.remove('open'); });
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } if (e.key === 'Escape') ov.classList.remove('open'); if (e.key === 'Enter' && ov.classList.contains('open')) { const d = ovl.querySelector('div[data-l],div[data-r]'); if (d) d.click(); } });
addEventListener('hashchange', render); addEventListener('resize', fit);
addEventListener('keydown', e => { if (ov.classList.contains('open')) return; const i = ROUTES.indexOf(cur()); if (e.key === 'ArrowRight') go(ROUTES[(i + 1) % ROUTES.length][0]); if (e.key === 'ArrowLeft') go(ROUTES[(i + ROUTES.length - 1) % ROUTES.length][0]); });
document.getElementById('nav-b').addEventListener('click', () => document.getElementById('nav').classList.toggle('open'));
document.getElementById('nav-l').addEventListener('click', () => document.getElementById('nav').classList.remove('open'));
document.addEventListener('click', e => { if (!e.target.closest('[data-nav]') && !e.target.closest('#nav')) document.getElementById('nav').classList.remove('open'); });
fit(); render();
