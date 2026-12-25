/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Nothing to scroll. Each screen fits the window; where a list still runs longer than its space, it shows what fits, best first, and turns like a page with More and Back.
// Wheel, touch and keyboard still move it, so small windows, phones and enlarged text are never locked out. No scroll bar is drawn.
(function () {
  const PICK = '[style*="overflow"],.rail,#ov-l', D = 52, pg = document.createElement('div'); pg.id = 'pg'; document.body.appendChild(pg);
  let L = [];
  function look(e) {
    if (e === scr || e === app || e.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
    const c = getComputedStyle(e), pad = e.dataset.edge === 'y' ? 56 - (+e.dataset.pad || 0) : 0, y = /auto|scroll/.test(c.overflowY) && e.scrollHeight - pad > e.clientHeight + 3, x = !y && /auto|scroll/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 3;
    if (!x && !y) { if (e.dataset.edge) { e.style.maskImage = ''; e.style.paddingBottom = ''; delete e.dataset.edge; } return; }
    if (y && e.dataset.edge !== 'y') { e.dataset.pad = parseFloat(c.paddingBottom) || 0; e.style.paddingBottom = '56px'; } // room for the buttons after the last line
    const size = y ? e.clientHeight : e.clientWidth, at = y ? e.scrollTop : e.scrollLeft, left = (y ? e.scrollHeight : e.scrollWidth) - size - at;
    e.style.maskImage = `linear-gradient(to ${y ? 'bottom' : 'right'},#000 calc(100% - ${D}px),${left > 2 || at > 2 ? 'transparent' : '#000'} calc(100% - ${D - 22}px))`;
    e.dataset.edge = y ? 'y' : 'x'; if (!e.hasAttribute('tabindex')) e.tabIndex = 0; L.push({ e, y, at, left, size });
  }
  function draw() {
    if (window.PHONE && PHONE()) { pg.innerHTML = ''; return; } L = []; document.querySelectorAll(PICK).forEach(look);
    pg.innerHTML = L.map((o, i) => { const r = o.e.getBoundingClientRect(); if (o.e.id === 'ov-l' || !r.width || (window.ov && document.getElementById('ov').classList.contains('open'))) return '';
      const b = (d, t, on) => `<button data-pg="${i}:${d}" ${on ? '' : 'disabled'} style="cursor:pointer;border:1px solid #47657A;background:#fff;color:#051C2C;border-radius:6px;padding:3px 10px;font:600 12px 'Schibsted Grotesk',sans-serif;${on ? '' : 'visibility:hidden'}">${t}</button>`;
      return `<div style="position:fixed;z-index:8;left:${r.left + r.width / 2}px;top:${Math.min(r.bottom, innerHeight) - 30}px;transform:translateX(-50%);display:flex;gap:6px;white-space:nowrap">${b(-1, '‹ Back', o.at > 2)}${b(1, 'More ›', o.left > 2)}</div>`; }).join('');
  }
  let due = 0; const soon = () => { if (!due) due = requestAnimationFrame(() => { due = 0; draw(); }); };
  pg.addEventListener('click', ev => { const b = ev.target.closest('[data-pg]'); if (!b) return; ev.stopPropagation(); const [i, d] = b.dataset.pg.split(':').map(Number), o = L[i], step = d * Math.max(80, o.size - D - 30); o.e.scrollBy(o.y ? { top: step } : { left: step }); });
  new MutationObserver(m => { if (m.some(x => x.target !== pg && !pg.contains(x.target))) soon(); }).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', soon); document.addEventListener('scroll', e => { if (e.target.nodeType === 1) soon(); }, true); soon();
})();
