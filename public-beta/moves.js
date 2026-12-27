/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Views moved where they belong. Impact opens on the animation, with tabs beside it: Decide first, Workflows, Bottlenecks.
// Workflows and Bottlenecks are the same screens as under Endeavours and Home, shown inside Impact while you came in through its tabs.
(function () {
  const NAVY = '#051C2C', H = 44, TABS = [['world', 'The picture'], ['work', 'Decide first'], ['flows', 'Workflows'], ['necks', 'Bottlenecks']], AT = { products: 'flows', issues: 'necks' };
  window.IMPTAB = null;
  const strip = on => `<div data-imp-tabs style="position:absolute;left:24px;top:60px;display:flex;gap:7px;z-index:4">${TABS.map(([k, t]) => `<span class="pill" data-imp-tab="${k}" role="button" tabindex="0" aria-pressed="${on === k}" style="cursor:pointer;font-size:14px;font-weight:600;padding:7px 15px;white-space:nowrap;color:${NAVY};border:1px solid ${on === k ? NAVY : '#DAD5C8'};background:${on === k ? '#E2DED3' : '#fff'}">${t}</span>`).join('')}</div>`;
  // the top bar is the first block on every screen; everything after it moves down by one row
  const place = (html, on) => { const re = /<\/?div\b/g; let d = 0, m, start = html.indexOf('<div class="top"'); if (start < 0) return html; re.lastIndex = start; while ((m = re.exec(html))) { d += m[0][1] === '/' ? -1 : 1; if (!d) break; } if (!m) return html; const end = html.indexOf('>', m.index) + 1, top = html.slice(0, end); return top + strip(on) + `<div data-imp-body style="position:absolute;left:0;right:0;top:${H}px;bottom:0">${html.slice(end)}</div>`; };
  ['impact', 'products', 'issues'].forEach(id => { const r = ROUTES.find(x => x[0] === id); if (!r) return; const view = r[2]; r[2] = function () {
    if (id === 'impact') { window.IMPH = H; try { return place(view(), TOC.at === 'world' ? 'world' : 'work'); } finally { window.IMPH = 0; } }
    return IMPTAB === AT[id] ? place(view(), AT[id]) : view();
  }; });
  // picking another main screen on the left rail leaves Impact
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#rl [data-r],#nav a,#ov [data-r],[data-logo]')) IMPTAB = null; }, true);
  HOOKS.unshift((ev, q) => { const n = q('[data-imp-tab]'); if (n) { const k = n.dataset.impTab; IMPTAB = k === 'flows' || k === 'necks' ? k : null; if (k === 'world' || k === 'work') { TOC.at = k; if (k === 'world') { TOC.lv = 0; TOC.pt = null; } go('impact'); if (cur()[0] === 'impact') render(); } else go(k === 'flows' ? 'products' : 'issues'); return true; }
    const t = q('[data-obj-trace]'); if (t) { const k = 'r:' + t.dataset.objTrace; Object.assign(GAL, { start: k, open: { [k]: 1 }, order: [k], sel: k, more: {}, off: null, want: null }); go('galaxy'); return true; }
    const a = q('[data-arc-v]'); if (a && cur()[0] === 'lineage') { ARC.v = a.dataset.arcV; go('sources'); return true; }
    return false; });
})();
