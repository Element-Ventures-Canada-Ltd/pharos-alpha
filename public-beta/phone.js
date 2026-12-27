/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Phones. Every screen is drawn once, for a wide window; under 700 px this file lays the same screen out as one column at reading size.
// Panels stack, small type grows, and a wide picture becomes a list of what is in it, each line opening what the picture opens. Nothing is removed and no figure changes.
(function () {
  const INK = '#051C2C', SLATE = '#3E4A52', LINE = '#DAD5C8', PALE = '#F4F2ED', on = window.PHONE = () => !!window.layGeo && !layGeo().A, root = document.documentElement, W = () => root.clientWidth;
  const css = document.createElement('style'); css.textContent = `
html.phn{scroll-padding-top:64px}html.phn body{overflow:clip visible!important;font-size:15px;padding-bottom:62px;-webkit-text-size-adjust:100%}
html.phn #app{width:auto!important;height:auto!important;margin:0!important}html.phn #app::before,html.phn #app::after{display:none}
html.phn #scr{transform:none!important;width:auto!important;height:auto!important;min-height:calc(100vh - 62px);overflow:visible!important}
html.phn #scr>.top,html.phn #scr>.foot .rfi,html.phn #pg,html.phn #nav-b{display:none!important}
html.phn #scr>.foot{order:99;position:static;height:auto;flex-wrap:wrap;white-space:normal;gap:10px 16px;padding:18px 16px 26px;font-size:13px;margin-top:18px}html.phn #scr>.foot .sp{display:none}
html.phn #scr .pane{border-left:0}html.phn #scr .btn,html.phn #scr .pill{min-height:44px;font-size:15px!important;box-sizing:border-box;align-items:center;white-space:normal}
html.phn #scr .btn{justify-content:center;text-align:center}html.phn #scr .chip{font-size:13px;white-space:normal;min-height:26px}html.phn #scr .lab{font-size:13px}
html.phn #scr .ph{height:auto!important;min-height:44px;flex-wrap:wrap;padding:8px 16px}
html.phn #scr input[type=range]{height:44px!important}html.phn #scr input:not([type=range]),html.phn #scr select,html.phn #scr textarea{font-size:16px!important;min-height:44px}
html.phn #scr a{overflow-wrap:anywhere}
#pt{display:none}html.phn #pt{display:flex;position:sticky;top:0;z-index:12;height:56px;align-items:center;gap:4px;padding:0 6px 0 4px;background:${INK};color:#fff}
#pt b{flex:1;min-width:0;font-size:17px;font-weight:700;line-height:1.2;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#pt button{padding:0 10px}#pt button,#pb button{border:0;background:none;color:#fff;font:600 15px 'Schibsted Grotesk',sans-serif;min-height:48px;min-width:48px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px}
#pb{display:none}html.phn #pb{display:flex;position:fixed;z-index:12;left:0;right:0;bottom:0;height:62px;background:${INK};padding-bottom:env(safe-area-inset-bottom)}
#pb button{flex:1;flex-direction:column;font-size:12.5px;gap:3px;color:#DAD5C8}#pb button.on{color:#fff;box-shadow:inset 0 3px 0 #2251FF}
#pm{display:none}html.phn #pm.open{display:block;position:fixed;inset:0 0 62px;z-index:13;background:#fff;overflow:auto;padding:8px 0 24px;font-size:16px;color:${INK}}
#pm .r{display:flex;align-items:center;gap:14px;min-height:52px;padding:4px 18px;border:0;border-bottom:1px solid #ECE9E1;background:none;width:100%;box-sizing:border-box;font:600 16px 'Schibsted Grotesk',sans-serif;color:${INK};text-align:left;cursor:pointer}
#pm .r small{display:block;font-weight:500;font-size:14px;color:${SLATE}}#pm h2{font-size:15px;margin:22px 18px 4px;color:${SLATE};font-weight:600}
.pl{list-style:none;margin:0;padding:0 16px}.pl>li{display:flex;gap:12px;padding:11px 0;border-bottom:1px solid #ECE9E1;font-size:15px;line-height:1.35;color:${INK}}.pl>li[role=button]{cursor:pointer;min-height:44px;box-sizing:border-box}
.pl>li>i{flex:none;width:14px;height:12px;border-radius:2px;box-sizing:border-box;margin-top:4px}.pl>li>span{flex:1;min-width:0;overflow-wrap:anywhere}.pl>li b{font-weight:600}.pl>li small{display:block;font-size:14px;color:${SLATE}}.pl>li.on{background:${PALE};box-shadow:0 0 0 8px ${PALE}}.pl>li[role=button]::after{content:'›';flex:none;color:${SLATE};font-size:18px;line-height:1.2}
.pl>li.h{border-bottom:0;padding:20px 0 4px;font-size:17px}.pl>li.h small{font-size:14px;font-weight:500}.pl>li small.v{display:flex;gap:12px;justify-content:space-between;padding:4px 0;border-bottom:1px solid #ECE9E1;color:${INK}!important}.pl>li small.v b{flex:none}.pl>li.k{font-size:14px;color:${SLATE}}
html.phn #scr{display:flex;flex-direction:column}html.phn #scr>*{flex:none}
html.phn [data-h-top]{max-height:none!important;flex:none!important}html.phn .hcd{height:auto!important;flex:none!important}html.phn #scr input:not([type=range]):not([type=checkbox]):not([type=radio]):not([data-mkt-b]){min-width:180px}html.phn [data-rr-line]{flex-wrap:wrap!important}html.phn [data-ops-node]{min-height:36px!important;align-items:center!important}html.phn [data-ops-node]>*{align-self:center!important}html.phn [data-ops-node]>span:last-child{flex:0 0 auto!important}html.phn .hmv>span>span>span:nth-child(2){display:none!important}html.phn .hmv>span>span>span:first-child{width:auto!important}html.phn [data-does]>svg{display:none}
html.phn [data-mkt-out]{grid-template-columns:1fr 1fr!important;row-gap:4px!important;font-size:14px}html.phn [data-mkt-out]>span{grid-column:1/-1!important}html.phn [data-mkt-out]>b{text-align:left!important}html.phn [data-mkt-out]:not([data-mkt-out=all])>b:nth-child(2):not(:empty)::before,html.phn [data-mkt-out=all]>b:nth-child(4):not(:empty)::before{content:'Market pays ';font-weight:500;color:${SLATE}}html.phn [data-mkt-out]:not([data-mkt-out=all])>b:nth-child(3):not(:empty)::before,html.phn [data-mkt-out=all]>b:nth-child(5):not(:empty)::before{content:'Public money ';font-weight:500;color:${SLATE}}html.phn [data-mkt-out=all]{padding-top:10px!important;padding-bottom:10px!important}
html.phn #scr [data-rfi^="B:"]{display:flex;align-items:center;gap:12px;text-align:left!important;min-height:44px;padding:2px 16px!important;box-sizing:border-box}html.phn #scr [data-rfi^="B:"]>svg{width:44px!important;flex:none}html.phn #scr [data-rfi^="B:"]>div{min-height:0!important;margin:0!important}html.phn #scr [data-rfi^="B:"]>div:last-child{margin-left:auto!important}
.psee{margin:10px 16px 2px;min-height:44px;border:1px solid #47657A;border-radius:6px;background:#fff;color:${INK};font:600 15px 'Schibsted Grotesk',sans-serif;padding:0 14px;cursor:pointer}.pbox{overflow:auto;-webkit-overflow-scrolling:touch;border-top:1px solid ${LINE};border-bottom:1px solid ${LINE};margin-top:10px;max-height:78vh}.pbox[hidden]{display:none}
.pbar{height:8px;border-radius:4px;background:#ECE9E1;margin-top:7px;position:relative;overflow:hidden;display:block}.pbar u{position:absolute;top:0;bottom:0;border-radius:4px}
`; document.head.appendChild(css);

  // ---- the tree every "one question, its branches" screen uses, as a list under headings
  const ST = { ready: '#1F7A5C', ally: '#8DB8A8', way: '#B07F2C', open: '#B07F2C', risk: '#A61C28', num: '#47657A', none: '' }, dot = s => `<i style="${s === 'ring' ? 'box-sizing:border-box;background:#fff;border:2.5px solid #1F7A5C' : ST[s] ? 'background:' + ST[s] : 'border:1.5px dashed #9A9A9A'}"></i>`;
  const tree = (r, B) => `<ul class="pl" data-mt-tree>${B.map(b => { const s = b.s || (b.L.find(q => q.s === 'risk') || b.L[0] || {}).s; return `<li class="h" ${b.at ? b.at + ' role="button" tabindex="0"' : ''}>${dot(s)}<span><b>${esc(b.t)}</b>${b.sub ? `<small>${esc(b.sub)}</small>` : ''}</span></li>` + b.L.map(q => { const y = v => (Math.max(2019, Math.min(2035, v)) - 2019) / 16 * 100; return `<li data-mt-leaf ${q.at ? q.at + ' role="button" tabindex="0"' : ''} class="${q.on ? 'on' : ''}">${dot(q.s)}<span><b>${esc(q.t)}</b>${q.d ? `<small>${esc(q.d)}</small>` : ''}${q.bar ? `<span class="pbar" title="${Math.floor(q.bar[0])} to ${Math.floor(q.bar[1])}"><u style="left:${y(q.bar[0])}%;width:${Math.max(3, y(q.bar[1]) - y(q.bar[0]))}%;background:${ST[q.s] || '#9A9A9A'}"></u></span>` : ''}</span></li>`; }).join(''); }).join('')}</ul>`;

  // ---- a wide picture, read back as text: words that open the same thing make one line, in the order the eye takes them
  function words(svg) {
    const box = svg.getBoundingClientRect(), k = box.width / (svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width || +svg.getAttribute('width') || box.width) || 1, L = [], by = new Map();
    svg.querySelectorAll('text').forEach(t => {
      const s0 = t.textContent.replace(/\s+/g, ' ').trim(), s = { '?': 'Assumption, no evidence yet', '!': 'Evidence points against it', '✓': 'Evidence supports it' }[s0] || s0; if (!s) return; const r = t.getBoundingClientRect(); if (!r.width) return; const c = getComputedStyle(t); if (c.visibility === 'hidden' || +c.opacity < .15) return;
      let g = t.parentElement, hit = null, op = 1; while (g && g !== svg) { if (!hit && [...g.attributes].some(a => /^data-/.test(a.name) && !/^data-(named|keep|mt-bar|k|i|x|y|ph)$/.test(a.name))) hit = g; op *= +getComputedStyle(g).opacity; g = g.parentElement; } if (op < .3) return;
      const o = { s, x: (r.left - box.left) / k, y: (r.top - box.top) / k, x2: (r.right - box.left) / k, y2: (r.bottom - box.top) / k, f: parseFloat(c.fontSize), w: +c.fontWeight, c: c.fill, a: c.textAnchor };
      const key = hit || t.closest('g[data-ph-row]'); if (key && by.has(key)) { by.get(key).t.push(o); return; } const b = { t: [o], hit }; L.push(b); if (key) by.set(key, b);
    });
    // loose words that sit right under one another are one block
    for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.hit) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (b.hit) continue; const p = a.t[a.t.length - 1], q = b.t[0]; if (Math.abs((p.x + p.x2) / 2 - (q.x + q.x2) / 2) < 6 || Math.abs(p.x - q.x) < 3) if (q.y - p.y > 0 && q.y - p.y < Math.max(p.f, q.f) * 1.75) { a.t.push(...b.t); L.splice(j--, 1); } } }
    L.forEach(b => { b.t.sort((p, q) => Math.abs(p.y - q.y) < 5 ? p.x - q.x : p.y - q.y); b.x = Math.min(...b.t.map(t => t.x)); b.y = Math.min(...b.t.map(t => t.y)); b.x2 = Math.max(...b.t.map(t => t.x2)); });
    return L;
  }
  const NUM = /^[\d.,%+−\-–]+$/, VAL = /^[+−-]?(C\$|US\$)?[\d.,]+[KMB%]?( a year)?$|^you C\$[\d.]+[MB] of C\$[\d.]+[MB]$|^(no record|none waiting|no decision yet)$/, KEY = /^(Stop|Pay attention|Go|Not known yet|Not on record|Works today|Works in part|Not built yet)\b/;
  // text cut short to fit the picture is given back in full from the group's own title
  const full = (b, t) => { if (!/…$/.test(t)) return t; if (CUT.all.has(t)) return CUT.all.get(t); const h = b.hit && [b.hit, ...b.hit.querySelectorAll('title')].map(e => e.tagName === 'title' ? e.textContent : e.getAttribute('aria-label') || e.getAttribute('title') || '').join('\n'), q = t.slice(0, -1).trim(), k = h ? h.indexOf(q) : -1; if (k < 0) return CUT.all.get(t) || t; const w = h.slice(k).split(/\n|: | · /)[0]; return w.length > 60 ? w.split(', ')[0] : w; };
  function mark(b) { const g = b.hit; if (!g) return ''; const m = [...g.querySelectorAll('circle,rect')].map(e => { const c = getComputedStyle(e); return [c.fill, c.stroke]; }).flat().find(c => /rgb\((166, 28, 40|176, 127, 44|31, 122, 92|141, 184, 168)\)/.test(c)); return m || ''; }
  function list(svg) {
    const A = words(svg).sort((a, b) => a.y - b.y), S = [[]]; let L = [];
    // a number standing alone belongs to the words on its own line, or to the words under its bar
    for (let i = 0; i < A.length; i++) { const b = A[i], n = b.t[0]; if (b.hit || b.t.length > 1 || !(VAL.test(n.s) || NUM.test(n.s)) || /^20\d\d$/.test(n.s)) continue; const free = q => q !== b && !q.v && !(q.t.length === 1 && (VAL.test(q.t[0].s) || NUM.test(q.t[0].s))), mid = q => (q.x + q.x2) / 2;
      const o = n.a === 'middle' && A.filter(q => free(q) && q.t[0].a === 'middle' && q.y > n.y && Math.abs(mid(q) - mid(b)) < 3).sort((p, q) => p.y - q.y)[0] || A.filter(q => free(q) && !q.hit && q.x2 <= n.x + 4 && q.t.some(t => Math.abs(t.y - n.y) < 7)).sort((p, q) => q.x2 - p.x2)[0] || A.filter(q => free(q) && q.y > n.y && Math.abs(mid(q) - mid(b)) < 8).sort((p, q) => p.y - q.y)[0]; if (o) { o.v = n.s; A.splice(i--, 1); } }
    // a heading at the left starts a new part; inside one, several columns are read one column at a time
    A.forEach(b => { if (!b.hit && b.x < 40 && b.t[0].f >= 14.5 && S[S.length - 1].length) S.push([]); S[S.length - 1].push(b); });
    S.forEach(P => {
      const xs = P.map(b => b.x).sort((a, b) => a - b), C = []; xs.forEach(x => { if (!C.length || x - C[C.length - 1][1] > 40) C.push([x, x, 1]); else { C[C.length - 1][1] = x; C[C.length - 1][2]++; } }); const col = b => C.findIndex(c => b.x >= c[0] - 1 && b.x <= c[1] + 1);
      if (C.length > 2 && C.filter(c => c[2] > 2).length > 1 && P.length / C.length >= 2.4) { P.sort((a, b) => col(a) - col(b) || a.y - b.y); P.forEach((b, i) => { if (!b.hit && (!i || col(P[i - 1]) !== col(b))) b.top = 1; }); L = L.concat(P); return; }
      P.sort((a, b) => Math.abs(a.y - b.y) < 14 ? a.x - b.x : a.y - b.y); L = L.concat(P);
    });
    // keys and axis labels that share a line stay on one line
    for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if (!a.hit && !b.hit && !a.top && !b.top && !a.v && !b.v && b.t.length === 1 && (a.key || a.t.length === 1) && Math.abs(a.y - b.y) < 8 && a.t[0].f < 14.5) { a.t[0].s += ' · ' + b.t[0].s; a.key = 1; L.splice(i + 1, 1); i--; } }
    L = L.filter(b => !(b.key && KEY.test(b.t[0].s)));
    // the reason an organization is related sits on the organization's own line, and still opens by itself
    if (svg.querySelector('[data-org-why]')) L = L.filter(b => { if (!b.hit || b.hit.dataset.orgWhy == null) return true; const o = L.find(q => q !== b && q.hit && q.hit.closest('[data-obj]') && Math.abs((q.y + q.t[q.t.length - 1].y2) / 2 - (b.y + b.t[0].y2) / 2) < 16); if (!o) return true; o.why = b; return false; });
    // a chart or a map whose words are only axes and labels reads better as a picture
    if (L.length > 14 && L.filter(b => b.hit).length < L.length * .25 && L.filter(b => b.v).length < L.length * .3) return null;
    const ul = document.createElement('ul'); ul.className = 'pl';
    L.forEach(b => {
      const j = []; b.t.forEach(t => { const p = j[j.length - 1]; if (p && Math.abs(p.f - t.f) < .6 && p.w === t.w && p.c === t.c && t.y > p.y + 4 && t.y - p.y < t.f * 1.6 && !/[.:…]$/.test(p.s)) { p.s += ' ' + t.s; p.y = t.y; } else j.push(Object.assign({}, t)); });
      j.forEach(t => { t.s = full(b, t.s); }); const li = document.createElement('li'); for (let i = 1; i < j.length; i++) if ((Math.abs(j[i].y - j[i - 1].y) < 6 && j[i].x > j[i - 1].x || svg.closest('#mkt-b') || svg.id === 'mkt-b') && VAL.test(j[i].s) && !VAL.test(j[i - 1].s) && j.length > 3) { j[i - 1].v = j[i]; j.splice(i, 1); }
      if (!b.hit && j.every(t => NUM.test(t.s)) && j.length < 2 && !b.v) return; const n1 = b.hit && j.find(t => /^\d+$/.test(t.s)); if (n1) n1.s = svg.textContent.includes('kinds of goods') && n1.f < 14 ? `Top-five seller of ${n1.s} kinds of goods` : cur()[0] === 'science' ? 'Level ' + n1.s : n1.s; const m = mark(b);
      let h = j.slice().sort((p, q) => (q.w >= 600) - (p.w >= 600) || q.f - p.f)[0]; const first = j[0]; if (h.f < first.f - .5) h = first; if (VAL.test(h.s)) h = j.find(t => !VAL.test(t.s)) || h;
      if (b.hit && j.length > 5) { for (let i = 1; i < j.length; i++) if (j[i] !== h && /^\d{1,3}$/.test(j[i].s) && !j[i].v) j.splice(i--, 1); for (let i = 1; i < j.length; i++) { const p = j[i - 1]; if (j[i] !== h && p !== h && !p.v && !j[i].v && p.c === j[i].c && p.w === j[i].w) { p.s += ' · ' + j[i].s; j.splice(i--, 1); } } }
      li.innerHTML = `${m ? `<i style="background:${m}"></i>` : ''}<span>${b.hit || h.w >= 600 ? `<b>${esc(h.s)}</b>` : esc(h.s)}${j.filter(t => t !== h).map(t => `<small style="${t.c !== 'rgb(5, 28, 44)' ? 'color:' + (/255, 255, 255/.test(t.c) ? SLATE : t.c) : ''}"${t.v ? ' class="v"' : ''}>${t.v ? `<span>${esc(t.s)}</span><b>${esc(t.v.s)}</b>` : esc(t.s)}</small>`).join('')}</span>`;
      if (b.v) { const v = document.createElement('b'); v.textContent = b.v; v.style.flex = 'none'; li.appendChild(v); }
      if (!b.hit && (b.top || b.t[0].f >= 14.5 && b.x < 40)) { li.className = 'h'; } else if (b.key) li.className = 'k';
      if (b.hit) { li.setAttribute('role', 'button'); li.tabIndex = 0; li.addEventListener('click', e => { e.stopPropagation(); tapped = 1; (b.hit.querySelector('text') || b.hit).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }); }
      if (b.why) { const w = document.createElement('small'), g = b.why.hit; w.innerHTML = `<u style="text-underline-offset:3px;display:inline-block;padding:6px 0">${esc(b.why.t.map(t => t.s).join(' '))}</u>`; w.setAttribute('role', 'button'); w.tabIndex = 0; w.addEventListener('click', e => { e.stopPropagation(); g.querySelector('text').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }); li.querySelector('span').appendChild(w); }
      ul.appendChild(li);
    });
    return ul;
  }
  let SEE = '', tapped = 0;
  function picture(svg) {
    const w = svg.getBoundingClientRect().width || +svg.getAttribute('width') || 0; const vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width, k0 = vb ? w / vb : 1, T0 = [...svg.querySelectorAll('text')]; if (w <= W() - 8 && !(k0 < .9 && T0.length > 3 && Math.min(...T0.map(t => parseFloat(getComputedStyle(t).fontSize))) * k0 < 10.5)) { T0.forEach(t => { if (parseFloat(getComputedStyle(t).fontSize) * k0 < 11) t.style.fontSize = 11.2 / k0 + 'px'; }); return; } const h = +svg.getAttribute('height') || svg.getBoundingClientRect().height, vw = Math.max(vb || 0, +svg.getAttribute('width') || w);
    const fs = [...svg.querySelectorAll('text')].map(t => parseFloat(getComputedStyle(t).fontSize)), small = fs.length && Math.min(...fs) * (W() - 24) / vw < 10.5, ul = small && svg.dataset.ph !== 'fit' ? list(svg) : null;
    if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', `0 0 ${vw} ${h}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); svg.style.cssText += ';width:100%;height:auto;position:static;display:block';
    if (small && svg.dataset.ph !== 'fit' && ul && !ul.children.length && !svg.dataset.phAgain) { svg.dataset.phAgain = 1; setTimeout(() => { if (svg.isConnected && on()) { delete svg.dataset.phDone; svg.style.width = svg.style.height = svg.style.position = ''; lay(); } }, 700); return; }
    if (small && ul === null && svg.dataset.ph !== 'fit') { const d = document.createElement('div'); d.className = 'pbox'; d.dataset.phDone = 1; d.tabIndex = 0; d.setAttribute('aria-label', 'Picture. Slide to see all of it.'); svg.after(d); d.appendChild(svg); const q = Math.min(1, Math.max(.5, 11 / Math.min(...fs))), z = vw * Math.max(q, 11 / Math.max(11, Math.min(...fs))); svg.style.width = z + 'px'; svg.style.maxWidth = 'none'; d.scrollLeft = cur()[0] === 'constellation' ? (z - W()) / 2 : 0; return; }
    if (!ul || !ul.children.length) return;
    const box = svg.parentElement; if (box !== scr && /flex|grid/.test(getComputedStyle(box).display) && getComputedStyle(box).flexDirection !== 'column') box.style.setProperty('display', 'block', 'important');
    // the picture itself stays one tap away, at full size, to move around in
    const d = document.createElement('div'), b = document.createElement('button'), k = cur()[0]; d.className = 'pbox'; d.dataset.phDone = b.dataset.phDone = ul.dataset.phDone = 1; d.hidden = SEE !== k; b.className = 'psee'; b.type = 'button'; const say = () => { b.textContent = d.hidden ? 'See the picture' : 'Hide the picture'; }; say();
    b.addEventListener('click', e => { e.stopPropagation(); d.hidden = !d.hidden; SEE = d.hidden ? '' : k; say(); }); if (vw < 560) { svg.style.display = 'none'; svg.after(ul); return; } const long = ul.children.length > 12; svg.after(long ? b : ul); (long ? b : ul).after(long ? d : b); (long ? d : b).after(long ? ul : d); d.appendChild(svg); svg.style.width = vw + 'px'; svg.style.maxWidth = 'none';
  }

  // ---- one column. Only positions, sizes and wrapping change
  const px = v => parseFloat(v) || 0;
  function col(e, avail, depth) {
    if (e.nodeType !== 1 || e.closest('.pl') || e.dataset.phDone) return; e.dataset.phDone = 1; const T = e.tagName.toLowerCase(); if (e.matches('[data-ph-row]')) return; if (T === 'svg') return picture(e); if (e.namespaceURI !== 'http://www.w3.org/1999/xhtml' || T === 'canvas' || T === 'input' || T === 'select' || T === 'style' || T === 'script') return; if (e.id === 'tp3' || e.id === 'c3' || e.matches('[data-ph-fixed]')) { e.style.position = 'relative'; e.style.inset = 'auto'; e.style.width = '100%'; e.style.height = '300px'; return; }
    const c = getComputedStyle(e), s = e.style, wide = e.scrollWidth > avail + 1 || e.offsetWidth > avail + 1, set = (k, v) => s.setProperty(k, v, 'important');
    if (c.position === 'absolute' && depth > 0 && !e.textContent.trim() && e.offsetWidth < 30 && !e.children.length && getComputedStyle(e.parentElement).position === 'relative') return;
    if (c.position === 'absolute' || c.position === 'fixed') { set('position', 'static'); set('width', 'auto'); set('height', 'auto'); set('transform', 'none'); } else if (c.position === 'relative') { s.left = s.top = ''; }
    if (/hidden|auto|scroll/.test(c.overflowX + c.overflowY) && e.offsetHeight > 14) { set('overflow', 'visible'); set('max-height', 'none'); }
    const kids = [...e.children], text = kids.length === 0 || kids.every(k => /^(b|i|u|small|span|br|a|em|strong|svg)$/i.test(k.tagName));
    if (px(c.fontSize) < 13 && e.textContent.trim()) set('font-size', px(c.fontSize) < 11.5 ? '13px' : '14px'); else if (px(c.fontSize) < 14.5 && px(c.fontSize) >= 13) set('font-size', '15px');
    if (c.whiteSpace === 'nowrap' && e.textContent.length > 18 && !(e.matches('.btn,.pill,.chip,[role=tab]') && e.textContent.length < 34)) set('white-space', 'normal'); if (c.textOverflow === 'ellipsis') { set('white-space', 'normal'); set('text-overflow', 'clip'); set('overflow', 'visible'); }
    if (e.textContent.trim() && e.scrollHeight > e.offsetHeight + 2 && e.offsetHeight > 30) { set('height', 'auto'); set('max-height', 'none'); set('flex', 'none'); }
    if (px(c.lineHeight) > px(c.fontSize) * 1.9 && e.textContent.length > 45) set('line-height', '1.45');
    if (e.textContent.trim() && s.height && px(s.height) > 16) { set('height', 'auto'); if (!e.matches('.btn,.pill')) s.minHeight = '0'; }
    if (px(c.width) > avail * .9 && s.width && !/%/.test(s.width)) { set('width', 'auto'); set('max-width', '100%'); }
    const ow = k => k.getBoundingClientRect().width, len = k => k.textContent.trim().length, tiny = k => k.matches('.pill,.btn,.chip,[role=tab]') || k.tagName === 'BUTTON', LONG = K => { const L = K.some(k => k.matches('.c-node')) ? [] : K.filter(k => len(k) > 14 && !tiny(k) && k.tagName !== 'svg').sort((a, b) => len(b) - len(a)), rest = K.filter(k => k !== L[0]).reduce((a, k) => a + (+getComputedStyle(k).flexGrow > 0 && !len(k) ? 0 : (k.tagName === 'svg' ? ow(k) : Math.min(ow(k), len(k) ? len(k) * 9 + 8 : 64))) + 6, 0); return L.length && !(len(L[0]) > 90 && rest > 40) && !K[0].parentElement.matches('.ph') && !(L[1] && len(L[1]) > 14) && rest < avail * (K.some(k => k.matches('.btn')) ? .3 : .42) && L[0]; }, two = n => n > 2 && cur()[0] !== 'gov' && kids.every(k => len(k) < 75);
    if (kids.filter(k => k.querySelector('input[type=range]')).length > 2 && !kids.some(k => k.matches('.pill,.btn'))) { set('display', 'grid'); set('grid-template-columns', '1fr 1fr'); set('gap', '10px 18px'); set('height', 'auto'); kids.forEach(k => { k.style.minWidth = 0; k.style.margin = 0; }); }
    else if (/grid/.test(c.display)) { const n = c.gridTemplateColumns.split(' ').length, bars = kids.length && kids.every(k => ow(k) < 70 && !len(k)); if (n > 1 && !bars) { const cw = avail / n; if (n > 2 || wide || cw < 200) set('grid-template-columns', two(n) ? 'repeat(2,minmax(0,1fr))' : 'minmax(0,1fr)'); set('grid-template-rows', 'none'); set('grid-auto-rows', 'auto'); set('row-gap', '10px'); if (e.querySelector(':scope>[data-mkt-b]')) { set('grid-template-columns', 'minmax(0,1fr) 140px'); kids[1].style.width = '140px'; set('padding', '8px 16px'); } kids.forEach(k => { k.style.gridRow = 'auto'; k.style.gridColumn = k.dataset.mktOut ? '1/-1' : 'auto'; k.style.minWidth = 0; if (n > 2 && !k.children.length && !len(k) && /^(SPAN|DIV|I)$/.test(k.tagName) && !k.id && ![...k.attributes].some(a => /^data-(?!ph)/.test(a.name))) k.style.setProperty('display', 'none', 'important'); }); } }
    else if (/flex/.test(c.display) && c.flexDirection === 'row' && kids.length > 1 && !e.matches('.btn,.chip,.pill')) {
      const need = kids.reduce((a, k) => a + (k.tagName === 'svg' ? Math.min(ow(k) + 24, avail) : len(k) ? Math.max(tiny(k) ? 24 + len(k) * 8 : 0, Math.min(len(k), 60) * 7.2) : ow(k) > avail * .6 ? (+getComputedStyle(k).flexGrow > 0 ? 0 : ow(k)) : ow(k)) + px(c.columnGap), 0);
      if (kids.length > 2 && kids.every(k => len(k) && len(k) < 75 && k.children.length > 1 && !tiny(k)) && avail / kids.length < 125) { set('display', 'grid'); set('grid-template-columns', '1fr 1fr'); set('gap', '10px'); kids.forEach(k => { k.style.setProperty('width', 'auto', 'important'); k.style.setProperty('max-width', 'none', 'important'); k.style.minWidth = 0; }); }
      else if (LONG(kids)) { const m = LONG(kids); set('height', 'auto'); set('flex-wrap', 'nowrap'); if (px(c.columnGap) < 6) set('column-gap', '8px'); kids.forEach(k => { if (k !== m) { k.style.flexShrink = 0; if (!len(k) && ow(k) > 60 && k.tagName !== 'svg') k.style.setProperty('max-width', '64px', 'important'); if (len(k) < 3 && ow(k) < 52) k.style.alignSelf = 'flex-start'; } }); m.style.setProperty('flex', '1 1 0', 'important'); m.style.setProperty('width', 'auto', 'important'); m.style.setProperty('white-space', 'normal', 'important'); m.style.minWidth = 0; }
      else if (need > avail) { set('flex-wrap', 'wrap'); set('height', 'auto'); if (px(c.columnGap) < 8) set('column-gap', '8px'); set('row-gap', '8px'); kids.forEach(k => { if (k.matches('input:not([type=range]):not([type=checkbox]):not([type=radio]),textarea')) k.style.setProperty('flex', '1 1 100%', 'important'); else if (tiny(k)) { k.style.setProperty('flex', '0 1 auto', 'important'); if (len(k) < 30) k.style.setProperty('white-space', 'nowrap', 'important'); } else if (len(k) > 26 && !(kids[0].tagName.toLowerCase() === 'svg' && kids.length === 2)) { k.style.setProperty('flex', '1 1 100%', 'important'); k.style.setProperty('max-width', '100%', 'important'); } else if (!len(k) && !k.querySelector('input,svg,canvas,img') && k.tagName === 'SPAN') k.style.setProperty('display', 'none', 'important'); }); }
    }
    if (/flex/.test(c.display) && c.flexDirection === 'column') kids.forEach(k => { if (len(k)) { k.style.setProperty('flex', 'none', 'important'); if (px(k.style.height) > 16) k.style.setProperty('height', 'auto', 'important'); } }); if (c.display === '-webkit-box' || c.webkitLineClamp !== 'none') { set('display', 'block'); set('-webkit-line-clamp', 'none'); set('max-height', 'none'); }
    const pad = px(c.paddingLeft) + px(c.paddingRight); if (depth === 0 && !e.matches('.pane')) { set('padding-top', '14px'); set('padding-bottom', '12px'); if (pad < 8 || pad > 40) { set('padding-left', '16px'); set('padding-right', '16px'); } } else if (depth === 1 && pad < 8 && !e.closest('[data-mkt-out]') && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && px(getComputedStyle(e.parentElement).paddingLeft) < 8) { set('padding-left', '16px'); set('padding-right', '16px'); }
    const a2 = Math.max(120, Math.min(avail, avail - Math.min(pad, 40))); kids.forEach(k => col(k, a2, depth + 1));
  }
  // anything still wider than the phone gets its own sideways scroll, so the page itself never slides
  function tidy() { const w = W(); scr.querySelectorAll('*').forEach(e => { if (e.closest('svg') || !e.offsetWidth) return; const r = e.getBoundingClientRect(); if (r.right <= w + 1) return; if (r.width <= w && r.left > 0 || r.width > w) { e.style.setProperty('max-width', '100%', 'important'); e.style.setProperty('min-width', '0', 'important'); e.style.setProperty('margin-left', '0', 'important'); if (!e.children.length) e.style.setProperty('white-space', 'normal', 'important'); } }); }
  const LAST = new Set(['mine', 'run', 'case', 'gov', 'record', 'macro', 'late', 'rule', 'rules', 'horizon', 'alpha', 'ops', 'fit', 'galaxy', 'pump', 'object']);
  const lay = window.phoneLay = () => {
    root.classList.toggle('phn', on()); if (!on()) return; const K = [...scr.children].filter(e => !e.matches('.top,.foot,style')), first = K.some(e => !e.dataset.phDone), at = first && K.map(e => { const q = e.getBoundingClientRect(); return [q.top, q.left, q.height]; });
    // reading order: the strip at the top, then what to do, then the picture it came from
    if (first) { const main = LAST.has(cur()[0]) || cur()[0] === 'cfo' && /^(market|site)$/.test(INV.v), side = K.map((e, i) => e.matches('.pane.vr') && at[i][1] > 850 && at[i][0] < 200 ? i : -1).filter(i => i >= 0).pop(); K.map((e, i) => i).sort((a, b) => Math.abs(at[a][0] - at[b][0]) < 6 ? at[a][1] - at[b][1] : at[a][0] - at[b][0]).forEach((i, n) => { K[i].style.order = K[i].matches('.pane') || at[i][0] > 170 && !/^Middle powers/.test(K[i].textContent) || K[i].tagName === 'svg' || cur()[0] === 'constellation' && !/^Middle powers/.test(K[i].textContent) ? (i === side && !main ? 2 : 10 + n) : 1; if (i === side) K[i].dataset.phSide = 1; }); }
    K.forEach(e => { const o = e.style.order; col(e, W(), 0); [...scr.children].forEach(x => { if (x.matches('.pl,.psee,.pbox') && !x.style.order) x.style.order = o; }); });
    // words never touch the edge of the glass
    K.forEach(p => { if (p.matches('.pane')) [...p.children].forEach(k => { if (k.matches('.pl,.psee,.pbox,svg') || k.dataset.phPad) return; const w = document.createTreeWalker(k, 4); let n, i = 0; while ((n = w.nextNode()) && i < 40) { if (!n.data.trim() || n.parentElement.closest('svg,.pl')) continue; i++; const g = document.createRange(); g.selectNode(n); const q = g.getBoundingClientRect(), z = n.parentElement.firstElementChild, bt = n.parentElement.closest('.btn,.pill'), zl = bt ? bt.getBoundingClientRect().left : z && z.offsetWidth && z.offsetWidth < 16 ? z.getBoundingClientRect().left : 99; if (q.width && (q.left < 8 || zl < 4)) { k.dataset.phPad = 1; k.style.setProperty('padding-left', '16px', 'important'); k.style.setProperty('padding-right', '16px', 'important'); k.style.boxSizing = 'border-box'; break; } } }); }); tidy();
  };

  // ---- the bar at the top, the four buttons at the bottom, and the menu
  const mk = (id, tag) => { const e = document.createElement(tag); e.id = id; return e; }, pt = mk('pt', 'header'), pb = mk('pb', 'nav'), pm = mk('pm', 'div'); pb.setAttribute('aria-label', 'Main'); document.body.prepend(pt); document.body.append(pb, pm);
  const BAR = [['Home', 'home', 'home'], ['Your numbers', 'mine', 'pen'], ['Cases', 'cases', 'bag'], ['Menu', '', 'rule']];
  const name = () => { const p = NAV[NAVI] && window.placeOf && placeOf(NAV[NAVI].s); return p && p.t || cur()[1]; };
  function chrome() {
    if (!on()) { pm.className = ''; return; } const r = cur()[0], open = pm.className === 'open';
    pt.innerHTML = `${NAVI > 0 ? '<button data-p="back" aria-label="Back">‹ Back</button>' : `<img src="${EV_MARK}" alt="" style="width:28px;height:28px;margin:0 8px 0 10px;background:#fff;border-radius:6px">`}<b>${esc(open ? 'Menu' : name())}</b><button data-p="find" >Search</button>`;
    pb.innerHTML = BAR.map(b => `<button data-p="${b[1] ? 'go:' + b[1] : 'menu'}" class="${(b[1] ? !open && b[1] === r : open) ? 'on' : ''}">${ico(b[2], '#fff', 20)}${b[0]}</button>`).join('');
  }
  function menu() {
    const row = (p, t, i, s) => `<button class="r" data-p="${p}">${i ? ico(i, INK, 20) : ''}<span>${t}${s ? `<small>${s}</small>` : ''}</span></button>`;
    pm.innerHTML = row('seat', 'Change lens', 'person', 'Now: ' + esc(window.SEAT || 'All lenses')) + row('agent', 'Run your agent', 'bolt') + row('go:home', 'Home', 'home') + IDX.G.map(g => `<h2>${g[0]}</h2>` + g[1].map(x => row('idx:' + x[1], x[0], '', x[2])).join('')).join('');
  }
  const shut = () => { pm.className = ''; };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-p]'); if (!b) return; e.stopPropagation(); const p = b.dataset.p, was = pm.className === 'open'; shut();
    if (p === 'back') { if (!was) step(-1); } else if (p === 'find') openSearch(); else if (p === 'menu') { if (!was) { menu(); pm.className = 'open'; pm.scrollTop = 0; } } else if (p === 'seat') { const s = scr.querySelector('.top [data-seatpill]'); if (s) s.click(); } else if (p === 'agent') agentNow('');
    else if (p.startsWith('go:')) { WAY.fresh = true; go(p.slice(3)); } else if (p.startsWith('idx:')) { const a = [...document.querySelectorAll('#nav-l [data-idx]')].find(x => x.dataset.idx === p.slice(4)); if (a) a.click(); }
    chrome();
  });
  // after each drawing: lay it out, and go to the top unless the person is still on the same screen
  let at = '', busy = 0; scr.addEventListener('click', e => { tapped = !!e.target.closest('.pl li,svg'); }, true); const d0 = window.shellDraw; window.shellDraw = () => { d0(); const r = cur()[0]; lay(); chrome(); const p = scr.querySelector('[data-ph-side]'); if (on() && r !== at) scrollTo(0, 0); else if (on() && tapped && p) { const y = p.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .6) scrollTo(0, scrollY + y - 64); } tapped = 0; at = r; };
  addEventListener('resize', () => { const p = on(); if (p !== root.classList.contains('phn')) { fit(); render(); } });
  // parts of a screen that redraw themselves are laid out again
  new MutationObserver(m => { if (busy || !on()) return; const add = m.flatMap(x => [...x.addedNodes]).filter(n => n.nodeType === 1 && n.isConnected && !n.dataset.phDone && !n.closest('.pl,.pbox,[data-ph-fixed],[data-ph-row],#tp3,#c3') && !n.parentElement.closest('svg')); if (!add.length) return; busy = 1;
    add.forEach(n => { if (n.isConnected && n.parentElement !== scr) col(n, W() - (n.parentElement.closest('.pane') && n.parentElement.className !== 'pane' ? 24 : 0), 1); }); lay(); requestAnimationFrame(() => { busy = 0; }); }).observe(scr, { childList: true, subtree: true });
  Object.assign(PHONE, { tree, fit: () => { scr.style.height = '900px'; scr.style.width = '1440px'; scr.style.transform = 'none'; } });
})();
