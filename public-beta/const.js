/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Galaxy, the constellation of the ecosystem: every registry record as a named, linked, zoomable dot, coloured by who controls it. Public Beta 1.0
// Records sit in clusters by kind; links are the registry's own links. Click a dot to read it, open its Entity view, or follow a link.
window.CON = { mode: 'canada', sel: null, trail: [], z: 0.6, x: 208, y: 164, moved: 0 };
(function () {
  const COL = { ca: '#1F7A5C', al: '#8DB8A8', us: '#C9A45C', of: '#A61C28', un: '#E2DED3' };
  const KN = { ca: 'Canadian-controlled', al: 'Allied or middle power', us: 'United States', of: 'Other foreign', un: 'We don’t yet know who controls it' };
  const KL = { company: 'Companies', 'government body': 'Government bodies', part: 'Parts', 'material/input': 'Materials', 'occupation/crew': 'Occupations', person: 'People', programme: 'Programmes', 'chain role': 'Chain roles', service: 'Services', project: 'Projects' };
  const W = 1040, H = 822, CX = W / 2, CY = H / 2 + 8;
  const FY = () => window.layA && layA() ? 1.1 : .8; let D = null; const SP = 7.4, RAD = (d, i) => 1.6 + Math.min(3, Math.sqrt(d.deg[i]) * 0.4);
  const kc = o => COL[o.k] ? o.k : 'un';
  function data() {
    if (D && D.n === REG.o.length && D.fy === FY()) return D; const fy = FY();
    const O = REG.o, deg = new Array(O.length).fill(0), adj = O.map(() => []);
    REG.l.forEach((l, j) => { deg[l[0]]++; deg[l[1]]++; adj[l[0]].push(j); adj[l[1]].push(j); });
    const cnt = {}; O.forEach(o => { cnt[o.t] = (cnt[o.t] || 0) + 1; });
    const big = Object.keys(cnt).filter(t => cnt[t] >= 80 && t !== 'company').sort((a, b) => cnt[b] - cnt[a]);
    const grp = o => o.t === 'company' ? 'company' : big.includes(o.t) ? o.t : 'other';
    const gs = { company: [] }; big.forEach(t => gs[t] = []); gs.other = [];
    O.forEach((o, i) => gs[grp(o)].push(i));
    Object.values(gs).forEach(a => a.sort((p, q) => deg[q] - deg[p]));
    const keys = ['company'].concat(big, ['other']).filter(k => gs[k].length), ring = keys.slice(1), pos = new Array(O.length), cl = [];
    keys.forEach((k, j) => {
      const a = gs[k], r = SP * Math.sqrt(a.length) + 4, ang = -Math.PI / 2 + (j - 1) * 2 * Math.PI / Math.max(1, ring.length) + 0.3;
      const cx = j === 0 ? CX : CX + Math.cos(ang) * 900, cy = j === 0 ? CY : CY + Math.sin(ang) * 720;
      cl.push({ k, n: a.length, cx, cy, r, name: k === 'other' ? 'Other records' : (KL[k] || k) });
      a.forEach((i, m) => { const rr = SP * Math.sqrt(m + 0.5), th = m * 2.39996; pos[i] = [cx + Math.cos(th) * rr, cy + Math.sin(th) * rr]; });
    });
    const nmz = t => t.toLowerCase().replace(/\(.*?\)/g, '').replace(/[.,]/g, '').replace(/\b(inc|ltd|limited|corp|corporation|co|llc|plc|ltee)\b/g, '').replace(/\s+/g, ' ').trim();
    const feeds = new Set(); ENG.cases.forEach(r => r.l.cd.forEach(c => feeds.add(nmz(c[0]))));
    const orbit = O.map(o => feeds.has(nmz(o.n)));
    const BAND = { ca: [70, 230], al: [250, 400], us: [420, 520], of: [540, 590], un: [610, 680] }, pc = new Array(O.length), cnt2 = {};
    O.forEach((o, i) => { const k = kc(o), b = BAND[k], n = cnt2[k] = (cnt2[k] || 0) + 1, tot = O.filter(x => kc(x) === k).length; const rr = Math.sqrt(b[0] * b[0] + (b[1] * b[1] - b[0] * b[0]) * (n / tot)), th = n * 2.39996; pc[i] = [CX + Math.cos(th) * rr * 1.18, CY + Math.sin(th) * rr * fy]; });
    const hubs = O.map((o, i) => i).sort((a, b) => deg[b] - deg[a]).slice(0, 14);
    window.CON.data = () => D; return (D = { n: O.length, fy, O, deg, adj, pos, pc, orbit, cl, hubs, byId: Object.fromEntries(O.map((o, i) => [o.id, i])) });
  }
  const fl = () => { const s = Math.min(1, 0.6 / CON.z); return `translate(${CX} ${CY}) scale(${s.toFixed(3)}) translate(${-CX} ${-CY})`; };
  const home = () => { if (CON.mode === 'canada') { const A = Math.max(H, scr.offsetHeight - 78), r = 680 * data().fy, z = Math.min(.6, (A - 112) / (2 * r)); CON.z = z; CON.x = W / 2 - CX * z; CON.y = 92 + (A - 112) / 2 - CY * z; CON.fit = 1; return; } const z = 0.36; CON.z = z; CON.x = W / 2 * (1 - z); CON.y = Math.max(H, scr.offsetHeight - 78) / 2 + 8 - (H / 2 + 8) * z; CON.fit = 1; };
  const tr = () => `translate(${CON.x} ${CON.y}) scale(${CON.z})`;
  window.constView = function constView() {
    window.LIVE = 1;
    if (CON.fit === undefined) home();
    const d = data(), O = d.O, pos = CON.mode === 'canada' ? d.pc : d.pos, can = CON.mode === 'canada', sel = CON.sel != null ? d.byId[CON.sel] : undefined, nb = new Set();
    if (sel !== undefined) d.adj[sel].forEach(j => { const l = REG.l[j]; nb.add(l[0] === sel ? l[1] : l[0]); });
    let lk = '';
    let lo = ''; for (const l of REG.l) { const a = pos[l[0]], b = pos[l[1]]; if (a && b) { if (can && (d.orbit[l[0]] || d.orbit[l[1]]) && /^(supplies|feeds|funds)$/.test(l[2])) lo += `M${a[0].toFixed(0)} ${a[1].toFixed(0)}Q${((a[0] + b[0]) / 2 * .55 + CX * .45).toFixed(0)} ${((a[1] + b[1]) / 2 * .55 + CY * .45).toFixed(0)} ${b[0].toFixed(0)} ${b[1].toFixed(0)}`; else lk += `M${a[0].toFixed(0)} ${a[1].toFixed(0)}L${b[0].toFixed(0)} ${b[1].toFixed(0)}`; } }
    let hl = '';
    if (sel !== undefined) d.adj[sel].forEach(j => { const l = REG.l[j], a = pos[l[0]], b = pos[l[1]]; hl += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`; });
    let dots = '';
    O.forEach((o, i) => { const p = pos[i], r = RAD(d, i), on = i === sel || nb.has(i); dots += `<circle data-c-o="${esc(o.id)}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${on ? (r + 0.4).toFixed(1) : r.toFixed(1)}" fill="${COL[kc(o)]}"${sel !== undefined && !on ? ' fill-opacity=".14"' : !on && window.unlinked && unlinked(i) ? ' fill-opacity=".3"' : ''}${on ? ' stroke="#051C2C" stroke-width="1"' : ' stroke="transparent" stroke-width="6"'} style="cursor:pointer"></circle>`; });
    const cls = d.cl.map(c => `<text data-c-cl="${c.k}" x="${c.cx}" y="${c.cy - c.r - 8}" text-anchor="middle" font-weight="700" fill="#3E4A52" paint-order="stroke" stroke="#fff" style="cursor:pointer;font-size:calc(var(--iz,1)*13px);stroke-width:calc(var(--iz,1)*3.5px)">${c.name} · ${c.n}</text>`).join('');
    const o = sel !== undefined ? O[sel] : null;
    const ns = o ? [...nb].sort((a, b) => d.deg[b] - d.deg[a]) : [];
    const types = {}; ns.forEach(i => { types[O[i].t] = (types[O[i].t] || 0) + 1; });
    const bk = o && CON.trail.length ? O[d.byId[CON.trail[CON.trail.length - 1]]] : null;
    const side = o ? `<div data-c-bar style="display:flex;align-items:center;gap:8px;margin:-4px 0 10px;font-size:12.5px;font-weight:600">${bk ? `<span data-c-back role="button" tabindex="0" style="cursor:pointer;color:#2251FF;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">‹ ${esc(bk.n.replace(/ \(.*/, ''))}</span>` : ''}<span data-c-clear role="button" tabindex="0" aria-label="Close and show the whole map" style="cursor:pointer;margin-left:auto;white-space:nowrap;color:#051C2C">Whole map ×</span></div><div class="h" style="font-size:16px;line-height:1.2">${esc(o.n)}</div><div style="font-size:12px;color:#3E4A52;margin:4px 0 8px">${esc(o.t)}${o.c ? ' · ' + esc(o.c) : ''} · <span style="color:${COL[kc(o)]};font-weight:700">${KN[kc(o)]}</span></div>${window.whyBox ? whyBox(sel) : ''}
      ${o.d ? `<div style="font-size:12.5px;line-height:1.45;margin-bottom:8px">${esc(o.d.length > 200 ? o.d.slice(0, 200).replace(/\s+\S*$/, '…') : o.d)}</div>` : ''}
      <div style="display:flex;gap:8px;margin-bottom:10px"><span class="btn" data-c-open="${esc(o.id)}" style="cursor:pointer">Open full record</span><span class="btn gh" data-c-near style="cursor:pointer">Zoom to it</span></div>
      <div class="lab" style="margin-bottom:4px">Linked to ${ns.length}: ${Object.keys(types).slice(0, 4).map(t => types[t] + ' ' + t).join(', ')}</div>
      <div style="max-height:380px;overflow:auto">${ns.slice(0, 60).map(i => `<div data-c-o="${esc(O[i].id)}" style="display:flex;align-items:center;gap:8px;height:30px;border-bottom:1px solid #F4F2ED;cursor:pointer;font-size:12.5px"><span style="width:9px;height:9px;border-radius:50%;background:${COL[kc(O[i])]};flex:none"></span><span style="flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${esc(O[i].n)}</span><span style="color:#9A9A9A;font-size:11px">${esc(O[i].t)}</span></div>`).join('')}</div>`
      : `<div class="h" style="font-size:16px;line-height:1.25">The ecosystem as one map</div><div style="font-size:12.5px;line-height:1.5;margin:6px 0 10px">Every dot is a named record on file. Lines are the registry’s own links. Colour is who controls it; faint dots have no link to this launch yet. Click a dot to read it, follow its links or open its full record. Scroll to zoom, drag to move, or click a group name to zoom into it.</div>
      <div class="lab" style="margin-bottom:4px">Who controls it</div>${Object.keys(COL).map(k => `<div style="display:flex;align-items:center;gap:8px;height:26px;font-size:12.5px"><span style="width:11px;height:11px;border-radius:50%;background:${COL[k]}"></span>${KN[k]}<span class="mono" style="margin-left:auto;color:#3E4A52">${O.filter(x => kc(x) === k).length}</span></div>`).join('')}
      <div class="lab" style="margin:12px 0 4px">Other views of the same web</div><div style="display:flex;flex-direction:column;gap:6px;font-size:12.5px;font-weight:600;color:#051C2C"><span data-go="galaxy" style="cursor:pointer">Builds: follow a bill of materials hop by hop ›</span><span data-go="lineage" style="cursor:pointer">Data lineage: where each figure comes from ›</span><span data-go="issues" style="cursor:pointer">Open issues by seat ›</span></div>`;
    const html = `${topbar('Galaxy')}
  <div style="position:absolute;left:0;top:52px;width:${W}px;bottom:26px;overflow:hidden;background:#fff"><svg id="cmap" width="${W}" height="100%" style="display:block;cursor:grab"><style>@keyframes cflow{to{stroke-dashoffset:-14}}.cfl{stroke-dasharray:5 4;animation:cflow .8s linear infinite}</style><g id="cg" transform="${tr()}" style="--iz:${(1 / CON.z).toFixed(3)}">${can ? [["un",680],["of",590],["us",520],["al",400],["ca",230]].map(b => `<ellipse cx="${CX}" cy="${CY}" rx="${b[1] * 1.18}" ry="${b[1] * d.fy}" fill="${{ un: "#FBFBFB", of: "#F4F2ED", us: "#F8F7F3", al: "#F4F2ED", ca: "#E2DED3" }[b[0]]}"/>`).join("") : ""}<path d="${lk}" fill="none" stroke="#B3B3B3" vector-effect="non-scaling-stroke" stroke-opacity="${sel !== undefined ? .04 : can ? .07 : .08}" stroke-width=".6"/>${lo && sel === undefined ? `<path d="${lo}" fill="none" stroke="#E2DED3" vector-effect="non-scaling-stroke" stroke-opacity=".28" stroke-width="3.2"/>` : ''}${hl ? `<path d="${hl}" fill="none" stroke="${nb.size > 60 ? '#051C2C' : '#051C2C'}" vector-effect="non-scaling-stroke" stroke-opacity="${nb.size > 300 ? .13 : nb.size > 60 ? .4 : 1}" stroke-width="${nb.size > 60 ? .7 : 1.8}"/>` : ''}${can ? `<g id="cflag" transform="${fl()}"><g data-go="macro" style="cursor:pointer"><title>Canada space, Medium Earth orbit by 2030</title>${flagBadge(CX, CY, 32)}<text x="${CX}" y="${CY + 50}" text-anchor="middle" font-size="13" font-weight="700" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="3.5">Canada</text></g></g>${[['ca',230],['al',400],['us',520],['of',590],['un',680]].map(b => `<ellipse cx="${CX}" cy="${CY}" rx="${b[1] * 1.18}" ry="${b[1] * d.fy}" fill="none" stroke="#E2DED3" stroke-dasharray="3 5"/><text x="${CX}" y="${CY - b[1] * d.fy - 4}" text-anchor="middle" font-weight="600" fill="#3E4A52" paint-order="stroke" stroke="#fff" style="font-size:calc(var(--iz,1)*11px);stroke-width:calc(var(--iz,1)*3px)">${KN[b[0]]}</text>`).join('')}` : ''}${dots}${can ? '' : cls}<g id="clab"></g></g></svg>
   ${can && !o ? '<div class="h" style="position:absolute;left:26px;top:58px;width:225px;font-size:18px;line-height:1.25;font-weight:600;color:#051C2C;pointer-events:none">The space supply chain, with Canada at the centre<div style="font-size:12px;font-weight:400;color:#3E4A52;margin-top:4px">' + O.length.toLocaleString('en-CA') + ' records, ' + REG.l.length.toLocaleString('en-CA') + ' links</div></div>' : ''}<div style="position:absolute;right:16px;bottom:10px;font-size:11px;color:#8A8A8A">${window.STYLE_CREDIT || ''}</div>
   <div style="position:absolute;right:14px;top:56px;display:flex;gap:6px"><span class="pill" data-c-mode="${can ? 'kind' : 'canada'}" style="cursor:pointer;background:#E2DED3;color:#051C2C;border-color:#051C2C">${can ? 'By kind of record' : 'Canada’s view'}</span><span class="pill" data-c-z="1.4" style="cursor:pointer">+</span><span class="pill" data-c-z="0.7" style="cursor:pointer">−</span><span class="pill" data-c-z="0" style="cursor:pointer">Reset</span></div></div>
  <div style="position:absolute;left:${W}px;top:52px;right:0;bottom:26px;border-left:1px solid #DAD5C8;padding:16px 18px;overflow:auto">${side}</div>
  ${foot(0, 'Galaxy, the constellation of the ecosystem', 'RFI 2.2(a) one interface, Annex A Q2 ecosystem view, knowledge graph over the whole registry')}`;
    window.LIVE = 0; setTimeout(() => names(), 0); return html;
  };
  function apply() { const g = document.getElementById('cg'); if (g) { g.setAttribute('transform', tr()); g.style.setProperty('--iz', (1 / CON.z).toFixed(3)); } const f = document.getElementById('cflag'); if (f) f.setAttribute('transform', fl()); names(); }
  function names() {
    const L = document.getElementById('clab'); if (!L) return;
    
    const d = data(), pos = CON.mode === 'canada' ? d.pc : d.pos, z = CON.z, x0 = -CON.x / z, y0 = -CON.y / z, x1 = x0 + W / z, y1 = y0 + (scr.offsetHeight - 78) / z, v = [];
    const si = CON.sel != null ? d.byId[CON.sel] : undefined; let only = si !== undefined ? new Set([si]) : null; if (only) d.adj[si].forEach(j => { only.add(REG.l[j][0]); only.add(REG.l[j][1]); });
    if (z >= 5) only = null;
    const cap = only ? 220 : CON.z < 1.2 ? 9 : CON.z < 2.4 ? 60 : 220, hubset = only || (CON.z < 1.2 ? new Set(d.hubs.filter(i => d.O[i].t !== 'company' || /^(United States|United Kingdom|China|France|Japan|Germany|Italy|Canada)$/.test(d.O[i].n))) : null);
    for (let i = 0; i < d.O.length; i++) { const p = pos[i]; if (hubset && !hubset.has(i)) continue; if (z < 8 && i !== si && window.unlinked && unlinked(i)) continue; if (p && p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1) v.push(i); }
    v.sort((a, b) => (b === si) - (a === si) || d.deg[b] - d.deg[a]);
    const fs = (11 / z).toFixed(2), sw = (3 / z).toFixed(2);
    const box = CON.mode === 'canada' ? [230, 400, 520, 590, 680].map(b => [CX * z, (CY - b * d.fy - 4) * z, 140]).concat([[CX * z, CY * z, 150], [CX * z, CY * z + 14, 150], [CX * z, CY * z + 27, 150]]) : d.cl.map(c => [c.cx * z, (c.cy - c.r - 8) * z, 150]), keep = []; for (const i of v) { const p = pos[i], sx = p[0] * z, sy = p[1] * z, w = Math.min(30, d.O[i].n.replace(/ \(.*/, '').length) * 6 + 8; if (sy + CON.y < 60 || (sx + CON.x < 330 && sy + CON.y < 75) || (sx + CON.x > W - 300 && sy + CON.y < 70)) continue; if (box.some(b => Math.abs(b[0] - sx) < (b[2] + w) / 2 && Math.abs(b[1] - sy) < 15)) continue; box.push([sx, sy, w]); keep.push(i); if (keep.length > cap) break; }
    L.innerHTML = keep.map(i => { const p = pos[i], r = RAD(d, i); return `<text x="${p[0].toFixed(1)}" y="${(p[1] - r - 2 / z).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="600" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="${sw}" style="pointer-events:none">${esc(d.O[i].n.replace(/ \(.*/, '').slice(0, 30))}</text>`; }).join('');
  }
  // the dots are small, so a click or a pointer near one counts as that one
  const nearest = e => { const s = e.target.closest && e.target.closest('#cmap'); if (!s || e.target.closest('[data-go],[data-c-cl]')) return null; const r = s.getBoundingClientRect(), k = W / r.width, x = ((e.clientX - r.left) * k - CON.x) / CON.z, y = ((e.clientY - r.top) * k - CON.y) / CON.z, d = data(), P = CON.mode === 'canada' ? d.pc : d.pos, si = CON.sel != null ? d.byId[CON.sel] : -1, nb = si >= 0 ? new Set(d.adj[si].flatMap(j => [REG.l[j][0], REG.l[j][1]])) : null; let b = -1, m = 12 * k / CON.z; for (let i = 0; i < P.length; i++) { if (!P[i]) continue; const q = Math.hypot(P[i][0] - x, P[i][1] - y) - RAD(d, i) - (nb && nb.has(i) ? 5 / CON.z : 0); if (q < m) { m = q; b = i; } } return b < 0 ? null : d.O[b].id; };
  // glide the map to a record picked from the panel, so it is never off screen; a dot clicked on the map leaves the map where it is
  let gl = 0; const glide = (id, zoom) => { const d = data(), p = (CON.mode === 'canada' ? d.pc : d.pos)[d.byId[id]]; if (!p) return; const z1 = Math.max(CON.z, zoom || 1.5), h = scr.offsetHeight - 78, x1 = W / 2 - p[0] * z1, y1 = h / 2 - p[1] * z1, sx = p[0] * CON.z + CON.x, sy = p[1] * CON.z + CON.y; if (!zoom && sx > 60 && sx < W - 60 && sy > 90 && sy < h - 40) return; const a = [CON.z, CON.x, CON.y], t0 = performance.now(), me = ++gl; if (matchMedia('(prefers-reduced-motion: reduce)').matches) { CON.z = z1; CON.x = x1; CON.y = y1; return apply(); } const fr = t => { if (me !== gl || !document.getElementById('cg')) return; const u = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - u, 3); CON.z = a[0] * Math.pow(z1 / a[0], e); const g = (CON.z - a[0]) / ((z1 - a[0]) || 1), v = z1 === a[0] ? e : g; CON.x = a[1] + (x1 - a[1]) * v; CON.y = a[2] + (y1 - a[2]) * v; if (u < 1) { const c = document.getElementById('cg'); c.setAttribute('transform', tr()); c.style.setProperty('--iz', (1 / CON.z).toFixed(3)); requestAnimationFrame(fr); } else apply(); }; requestAnimationFrame(fr); };
  const pick = (id, from) => { if (CON.sel != null && CON.sel !== id) { CON.trail.push(CON.sel); if (CON.trail.length > 30) CON.trail.shift(); } CON.sel = id; render(); if (from === 'panel') glide(id); };
  addEventListener('mousemove', e => { if (drag || !e.target.closest) return; const m = e.target.closest('#cmap'); if (!m) { const t = document.getElementById('ctip'); if (t) t.style.display = 'none'; return; } const id = nearest(e); m.style.cursor = id ? 'pointer' : 'grab'; tipFor(id); });
  function tipFor(id) { let t = document.getElementById('ctip'); if (id == null) { if (t) t.style.display = 'none'; return; } const d = data(), i = d.byId[id], o = d.O[i]; if (!o) return; if (!t) { t = document.createElement('div'); t.id = 'ctip'; t.style.cssText = 'position:absolute;z-index:9;pointer-events:none;background:#E2DED3;color:#051C2C;padding:6px 9px;font-size:12px;line-height:1.35;max-width:260px;box-shadow:0 2px 8px rgba(0,0,0,.25)'; scr.appendChild(t); } t.innerHTML = `<b>${esc(o.n)}</b><br><span style="opacity:.8">${esc(o.t)}${o.c ? ' · ' + esc(o.c) : ''} · ${KN[kc(o)]} · ${d.deg[i]} links</span>`; t.style.display = 'block'; }
  addEventListener('mousemove', e => { const t = document.getElementById('ctip'); if (!t || t.style.display === 'none') return; const r = scr.getBoundingClientRect(), k = scr.offsetWidth / r.width; t.style.left = ((e.clientX - r.left) * k + 14) + 'px'; t.style.top = ((e.clientY - r.top) * k - 44) + 'px'; });
  function zoomAt(f, px, py) { const nz = Math.max(0.3, Math.min(14, CON.z * f)), k = nz / CON.z; CON.x = px - (px - CON.x) * k; CON.y = py - (py - CON.y) * k; CON.z = nz; apply(); }
  const sv = () => document.getElementById('cmap');
  scr.addEventListener('wheel', e => { const s = e.target.closest && e.target.closest('#cmap'); if (!s) return; e.preventDefault(); gl++; const r = s.getBoundingClientRect(), k = W / r.width; zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, (e.clientX - r.left) * k, (e.clientY - r.top) * k); }, { passive: false });
  let drag = null;
  scr.addEventListener('mousedown', e => { const s = e.target.closest && e.target.closest('#cmap'); if (!s) return; gl++; drag = { x: e.clientX, y: e.clientY, ox: CON.x, oy: CON.y, k: W / s.getBoundingClientRect().width }; CON.moved = 0; });
  addEventListener('mousemove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) CON.moved = 1; if (CON.moved) { CON.x = drag.ox + dx * drag.k; CON.y = drag.oy + dy * drag.k; apply(); } });
  addEventListener('mouseup', () => { drag = null; setTimeout(() => { CON.moved = 0; }, 0); });
  HOOKS.push((ev, q) => {
    let n;
    if (cur()[0] !== 'constellation') return false;
    if (CON.moved && q('#cmap')) return true;
    if ((n = q('[data-c-z]'))) { const f = +n.dataset.cZ; if (!f) { home(); apply(); } else zoomAt(f, W / 2, H / 2); return true; }
    if ((n = q('[data-c-open]'))) { cam(); OBJ.id = n.dataset.cOpen; go('object'); return true; }
    if ((n = q('[data-c-mode]'))) { CON.mode = n.dataset.cMode; home(); render(); if (CON.sel != null) glide(CON.sel); return true; }
    if ((n = q('[data-c-clear]'))) { CON.sel = null; CON.trail = []; home(); render(); return true; }
    if (q('[data-c-back]')) { CON.sel = CON.trail.pop(); const id = CON.sel; render(); glide(id); return true; }
    if (q('[data-c-near]')) { glide(CON.sel, 4); return true; }
    if ((n = q('[data-c-cl]'))) { const c = data().cl.find(x => x.k === n.dataset.cCl), z = Math.min(6, 330 / (c.r + 24)); CON.z = z; CON.x = W / 2 - c.cx * z; CON.y = H / 2 - c.cy * z; apply(); return true; }
    if (q('#cmap')) { if (q('[data-go]')) return false; const id = ev && ev.clientX ? nearest(ev) : (n = q('[data-c-o]')) && n.dataset.cO; if (id) pick(id); else if (CON.sel != null) { CON.sel = null; CON.trail = []; render(); } return true; }
    if ((n = q('[data-c-o]'))) { pick(n.dataset.cO, 'panel'); return true; }
    return false;
  });
  const gi = ROUTES.findIndex(r => r[0] === "galaxy");
  ROUTES.splice(gi, 0, ['constellation', 'Galaxy, the ecosystem', constView]);
  ROUTES[gi + 1][1] = 'Builds, supply chain path';
  TABS.Galaxy = 'constellation';
})();
