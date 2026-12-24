/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Point at anything on a map and it answers at once: data-tip (parts split by |) or the element's own title, shown straight away and read out by a screen reader.
(function () {
  let t = null, cur = null; const hide = () => { if (t) t.style.display = 'none'; cur = null; };
  const find = e => { for (let n = e; n && n !== document.body && n.closest; n = n.parentNode) { if (n.dataset && n.dataset.tip) return n; if (n.namespaceURI === 'http://www.w3.org/2000/svg' && n.tagName !== 'svg') { const c = [...n.children].find(z => z.tagName === 'title'); if (c) { n.dataset.tip = c.textContent; n.setAttribute('aria-label', c.textContent); c.remove(); return n; } } } return null; };
  addEventListener('pointerover', e => {
    const n = e.target.closest && !e.target.closest('[data-to]') ? find(e.target) : null; if (!n) return hide(); if (n === cur) return; cur = n;
    if (!t) { t = document.createElement('div'); t.id = 'maptip'; t.setAttribute('role', 'tooltip'); t.style.cssText = 'position:fixed;z-index:60;pointer-events:none;background:#E2DED3;color:#051C2C;border-radius:7px;padding:9px 12px;font-size:13px;line-height:1.45;max-width:300px;box-shadow:0 4px 16px rgba(5,28,44,.2)'; document.body.appendChild(t); }
    t.innerHTML = ''; n.dataset.tip.split('|').forEach((s, i) => { const d = document.createElement('div'); d.textContent = s; if (!i) d.style.fontWeight = 600; t.appendChild(d); }); t.style.display = 'block'; move(e); });
  const move = e => { if (!cur || !t) return; const w = t.offsetWidth, h = t.offsetHeight; t.style.left = Math.max(6, Math.min(e.clientX + 16, innerWidth - w - 8)) + 'px'; t.style.top = (e.clientY + 18 + h > innerHeight ? e.clientY - h - 12 : e.clientY + 18) + 'px'; };
  addEventListener('pointermove', move); addEventListener('click', hide, true); addEventListener('hashchange', hide);
})();
