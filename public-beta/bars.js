/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// One list of labelled bars, used wherever a screen ranks things. Maps and pictures keep their own views.
// Each row is one thing to open: its name, a bar of its number, and the number itself. The title is the finding.
(function () {
  const NAVY = '#051C2C', SLATE = '#3E4A52';
  const C = { go: '#1F7A5C', wait: '#B07F2C', stop: '#A61C28', bar: '#47657A', rest: '#DAD5C8' }, phone = () => window.PHONE && PHONE();
  const key = (c, t) => `<span style="display:inline-flex;align-items:center;gap:7px"><span style="flex:none;width:0;height:12px;${c === 'ring' ? 'border:2px solid #1F7A5C;width:12px;box-sizing:border-box' : c === 'none' ? 'border:1px dashed #8A8A8A;width:10px;box-sizing:border-box' : `border-left:12px solid ${C[c] || c}`}"></span>${t}</span>`;
  // r: at attributes, n name, s small line, parts [[size, colour, words]], v value, on picked
  const row = (r, max, o) => { const P = r.parts.filter(p => p[0] > 0), all = P.map(p => p[2]).filter(Boolean).join(', '), ph = phone(), cols = ph ? 'minmax(0,1fr) auto' : `${o.name || 270}px minmax(0,1fr) ${o.val || 118}px`;
    return `<div data-ph-row data-bar ${r.at || ''}${r.at ? ` role="button" tabindex="0" aria-pressed="${!!r.on}"` : ''} aria-label="${esc(r.n + ': ' + r.v + (r.s ? ', ' + r.s : ''))}"${all ? ` data-tip="${esc(r.n + '|' + all)}"` : ''} style="${r.at ? 'cursor:pointer;' : ''}display:grid;grid-template-columns:${cols};gap:${ph ? '6px 12px' : '14px'};align-items:${ph ? 'start' : 'center'};min-height:${r.s ? 46 : 38}px;padding:${ph ? '9px 4px 11px' : '3px 10px'};border-top:1px solid #ECE9E1;background:${r.on ? '#F4F2ED' : '#fff'}">
      <div style="min-width:0;font-size:14px;line-height:1.25;color:${NAVY};font-weight:${r.on ? 700 : 600}">${esc(r.n)}${r.s ? `<div style="font-size:12.5px;font-weight:400;color:${SLATE}">${esc(r.s)}</div>` : ''}</div>
      <div style="height:${ph ? 12 : 16}px;display:flex;overflow:hidden${ph ? ';grid-column:1 / -1;order:3' : ''}">${P.map(p => `<span style="display:block;flex:none;height:16px;box-sizing:border-box;width:${Math.max(.4, p[0] / max * 100).toFixed(2)}%;${p[1] === 'ring' ? 'border:2px solid #1F7A5C;background:#fff' : p[1] === 'none' ? 'border:1px dashed #8A8A8A;background:#fff' : `background:${C[p[1]] || p[1]};border-right:1px solid #fff`}"></span>`).join('')}</div>
      <div style="text-align:right;font-size:14px;font-weight:600;color:${NAVY};white-space:nowrap">${r.v}</div></div>`; };
  const size = r => r.parts.reduce((a, p) => a + p[0], 0);
  // o: title, sub, keys, rows, max, more { n, what }, top (html above the title), after (html below the rows)
  const list = o => { const max = o.max || Math.max(...o.rows.map(size), 1e-9); return o.rows.map(r => row(r, max, o)).join(''); };
  const more = o => o.more ? `<div style="border-top:1px solid #ECE9E1;padding:10px"><span data-bar-all role="button" tabindex="0" style="cursor:pointer;font-size:14px;font-weight:600;color:#2251FF">${o.more}</span></div>` : '';
  const pane = o => `<div data-keep data-bars style="position:absolute;left:0;top:${o.y || 104}px;width:${o.w || 1000}px;bottom:26px;box-sizing:border-box;overflow:auto;background:#fff;padding:14px 24px 20px;color:${NAVY}">${o.top || ''}<div class="h" style="font-size:22px;font-weight:700;line-height:1.25;text-wrap:balance">${o.title}</div><div style="font-size:14px;line-height:1.45;color:${SLATE};margin:4px 0 10px;">${o.sub}</div>${o.keys ? `<div style="display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;color:${NAVY};margin-bottom:10px">${o.keys.map(k => key(k[0], k[1])).join('')}</div>` : ''}${list(o)}${more(o)}${o.after || ''}</div>`;
  window.BAR = { pane, list, key, C, open: false, cut: (L, n, on) => { if (window.BAR.open || L.length <= n) return L; const A = L.slice(0, n), x = on && L.slice(n).find(on); return x ? A.concat([x]) : A; } };
})();
