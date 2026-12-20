/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Galaxy, the constellation of the ecosystem: every registry record as a named, linked, zoomable dot, coloured by who controls it. Public Beta 1.0
// Records sit in clusters by kind; links are the registry's own links. Click a dot to read it, open its Object 360, or follow a link.
window.CON = { mode: 'canada', sel: null, z: 1, x: 0, y: 0, moved: 0 };
(function () {
  const COL = { ca: '#2251FF', al: '#8FB0FF', us: '#8C1D2C', of: '#E0697B', un: '#B3B3B3' };
  const KN = { ca: 'Canadian-controlled', al: 'Allied or middle power', us: 'United States', of: 'Other foreign', un: 'Control not stated' };
  const KL = { company: 'Companies', 'government body': 'Government bodies', part: 'Parts', 'material/input': 'Materials', 'occupation/crew': 'Occupations', person: 'People', programme: 'Programmes', 'chain role': 'Chain roles', service: 'Services', project: 'Projects' };
  const W = 1040, H = 822, CX = W / 2, CY = H / 2 + 8;
  let D = null;
  const kc = o => COL[o.k] ? o.k : 'un';
  function data() {
    if (D && D.n === REG.o.length) return D;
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
      const a = gs[k], r = 2.3 * Math.sqrt(a.length) + 4, ang = -Math.PI / 2 + (j - 1) * 2 * Math.PI / Math.max(1, ring.length) + 0.3;
      const cx = j === 0 ? CX : CX + Math.cos(ang) * 400, cy = j === 0 ? CY : CY + Math.sin(ang) * 315;
      cl.push({ k, n: a.length, cx, cy, r, name: k === 'other' ? 'Other records' : (KL[k] || k) });
      a.forEach((i, m) => { const rr = 2.3 * Math.sqrt(m + 0.5), th = m * 2.39996; pos[i] = [cx + Math.cos(th) * rr, cy + Math.sin(th) * rr]; });
    });
    const nmz = t => t.toLowerCase().replace(/\(.*?\)/g, '').replace(/[.,]/g, '').replace(/\b(inc|ltd|limited|corp|corporation|co|llc|plc|ltee)\b/g, '').replace(/\s+/g, ' ').trim();
    const feeds = new Set(); ENG.cases.forEach(r => r.l.cd.forEach(c => feeds.add(nmz(c[0]))));
    const orbit = O.map(o => feeds.has(nmz(o.n)));
    const BAND = { ca: [26, 150], al: [166, 262], us: [276, 336], of: [350, 380], un: [394, 436] }, pc = new Array(O.length), cnt2 = {};
    O.forEach((o, i) => { const k = kc(o), b = BAND[k], n = cnt2[k] = (cnt2[k] || 0) + 1, tot = O.filter(x => kc(x) === k).length; const rr = Math.sqrt(b[0] * b[0] + (b[1] * b[1] - b[0] * b[0]) * (n / tot)), th = n * 2.39996; pc[i] = [CX + Math.cos(th) * rr * 1.18, CY + Math.sin(th) * rr * 0.8]; });
    const hubs = O.map((o, i) => i).sort((a, b) => deg[b] - deg[a]).slice(0, 14);
    return (D = { n: O.length, O, deg, adj, pos, pc, orbit, cl, hubs, byId: Object.fromEntries(O.map((o, i) => [o.id, i])) });
  }
  const tr = () => `translate(${CON.x} ${CON.y}) scale(${CON.z})`;
  window.constView = function constView() {
    window.LIVE = 1;
    const d = data(), O = d.O, pos = CON.mode === 'canada' ? d.pc : d.pos, can = CON.mode === 'canada', sel = CON.sel != null ? d.byId[CON.sel] : undefined, nb = new Set();
    if (sel !== undefined) d.adj[sel].forEach(j => { const l = REG.l[j]; nb.add(l[0] === sel ? l[1] : l[0]); });
    let lk = '';
    let lo = ''; for (const l of REG.l) { const a = pos[l[0]], b = pos[l[1]]; if (a && b) { if (can && (d.orbit[l[0]] || d.orbit[l[1]]) && /^(supplies|feeds|funds)$/.test(l[2])) lo += `M${a[0].toFixed(0)} ${a[1].toFixed(0)}L${b[0].toFixed(0)} ${b[1].toFixed(0)}`; else lk += `M${a[0].toFixed(0)} ${a[1].toFixed(0)}L${b[0].toFixed(0)} ${b[1].toFixed(0)}`; } }
    let hl = '';
    if (sel !== undefined) d.adj[sel].forEach(j => { const l = REG.l[j], a = pos[l[0]], b = pos[l[1]]; hl += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`; });
    let dots = '';
    O.forEach((o, i) => { const p = pos[i], r = 1.5 + Math.sqrt(d.deg[i]) * 0.55, on = i === sel || nb.has(i); dots += `<circle data-c-o="${esc(o.id)}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${on ? Math.max(r, 4) : r.toFixed(1)}" fill="${COL[kc(o)]}"${on ? ' stroke="#051C2C" stroke-width="1.4"' : ''} style="cursor:pointer"><title>${esc(o.n)}</title></circle>`; });
    const lab = i => { const p = pos[i]; return `<text x="${p[0] + 7}" y="${p[1] + 3}" font-size="10.5" font-weight="600" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="3" style="pointer-events:none">${esc(O[i].n.replace(/ \(.*/, '').slice(0, 34))}</text>`; };
    let labs = d.hubs.filter(i => !nb.has(i) && i !== sel && !(can && Math.hypot(pos[i][0] - CX, pos[i][1] - CY) < 110)).map(lab).join('') + [...nb].slice(0, 30).concat(sel !== undefined ? [sel] : []).map(lab).join('');
    const cls = d.cl.map(c => `<text data-c-cl="${c.k}" x="${c.cx}" y="${c.cy - c.r - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="#4D4D4D" paint-order="stroke" stroke="#fff" stroke-width="3.5" style="cursor:pointer">${c.name} · ${c.n}</text>`).join('');
    const o = sel !== undefined ? O[sel] : null;
    const ns = o ? [...nb].sort((a, b) => d.deg[b] - d.deg[a]) : [];
    const types = {}; ns.forEach(i => { types[O[i].t] = (types[O[i].t] || 0) + 1; });
    const side = o ? `<div class="h" style="font-size:16px;line-height:1.2">${esc(o.n)}</div><div style="font-size:12px;color:#4D4D4D;margin:4px 0 8px">${esc(o.t)}${o.c ? ' · ' + esc(o.c) : ''} · <span style="color:${COL[kc(o)]};font-weight:700">${KN[kc(o)]}</span></div>
      ${o.d ? `<div style="font-size:12.5px;line-height:1.45;margin-bottom:8px">${esc(o.d.slice(0, 200))}</div>` : ''}
      <div style="display:flex;gap:8px;margin-bottom:10px"><span class="btn" data-c-open="${esc(o.id)}" style="cursor:pointer">Open Object 360</span><span class="btn gh" data-c-clear style="cursor:pointer">Clear</span></div>
      <div class="lab" style="margin-bottom:4px">Linked to ${ns.length}: ${Object.keys(types).slice(0, 4).map(t => types[t] + ' ' + t).join(', ')}</div>
      <div style="max-height:380px;overflow:auto">${ns.slice(0, 60).map(i => `<div data-c-o="${esc(O[i].id)}" style="display:flex;align-items:center;gap:8px;height:30px;border-bottom:1px solid #F0F0F0;cursor:pointer;font-size:12.5px"><span style="width:9px;height:9px;border-radius:50%;background:${COL[kc(O[i])]};flex:none"></span><span style="flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${esc(O[i].n)}</span><span style="color:#9A9A9A;font-size:11px">${esc(O[i].t)}</span></div>`).join('')}</div>`
      : `<div class="h" style="font-size:16px;line-height:1.25">The ecosystem as one map</div><div style="font-size:12.5px;line-height:1.5;margin:6px 0 10px">Every dot is a named record on file. Lines are the registry’s own links. Colour is who controls it. Click a dot to read it, follow its links or open its Object 360. Scroll to zoom, drag to move, or click a group name to zoom into it.</div>
      <div class="lab" style="margin-bottom:4px">Who controls it</div>${Object.keys(COL).map(k => `<div style="display:flex;align-items:center;gap:8px;height:26px;font-size:12.5px"><span style="width:11px;height:11px;border-radius:50%;background:${COL[k]}"></span>${KN[k]}<span class="mono" style="margin-left:auto;color:#4D4D4D">${O.filter(x => kc(x) === k).length}</span></div>`).join('')}
      <div class="lab" style="margin:12px 0 4px">Other views of the same web</div><div style="display:flex;flex-direction:column;gap:6px;font-size:12.5px;font-weight:600;color:#2251FF"><span data-go="galaxy" style="cursor:pointer">Builds: follow a bill of materials hop by hop ›</span><span data-go="lineage" style="cursor:pointer">Data lineage: where each figure comes from ›</span><span data-go="issues" style="cursor:pointer">Open issues by seat ›</span></div>`;
    const html = `${topbar('Galaxy')}
  <div style="position:absolute;left:0;top:52px;width:${W}px;bottom:26px;overflow:hidden;background:#fff"><svg id="cmap" width="${W}" height="${H}" style="display:block;cursor:grab"><style>@keyframes cflow{to{stroke-dashoffset:-14}}.cfl{stroke-dasharray:5 4;animation:cflow .8s linear infinite}</style><g id="cg" transform="${tr()}"><path d="${lk}" fill="none" stroke="#AEB8C4" stroke-opacity="${can ? .1 : .28}" stroke-width=".5"/>${lo ? `<path class="cfl" d="${lo}" fill="none" stroke="#D0021B" stroke-opacity=".5" stroke-width=".9"/>` : ''}${hl ? `<path class="cfl" d="${hl}" fill="none" stroke="#051C2C" stroke-width="1.4"/>` : ''}${can ? `<g data-go="macro" style="cursor:pointer"><title>Canada space, Orbit by 2030</title><rect x="${CX - 33}" y="${CY - 17}" width="66" height="34" fill="#fff" fill-opacity=".9" stroke="#D9D9D9" stroke-width=".8"/><rect x="${CX - 33}" y="${CY - 17}" width="16.5" height="34" fill="#D80621" fill-opacity=".85"/><rect x="${CX + 16.5}" y="${CY - 17}" width="16.5" height="34" fill="#D80621"/><path transform="translate(${CX} ${CY}) scale(1.35)" fill="#D80621" d="M0-10L2-6L4-7L3.2-2.5L7-4L6.2-1L8 .5L4.5 3.5L5 5.5L.8 4.6L.8 9L-.8 9L-.8 4.6L-5 5.5L-4.5 3.5L-8 .5L-6.2-1L-7-4L-3.2-2.5L-4-7L-2-6Z"/><text x="${CX}" y="${CY + 34}" text-anchor="middle" font-size="13" font-weight="700" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="3.5">Canada · Orbit by 2030</text></g>${[['ca',150],['al',262],['us',336],['of',380],['un',436]].map(b => `<ellipse cx="${CX}" cy="${CY}" rx="${b[1] * 1.18}" ry="${b[1] * .8}" fill="none" stroke="#E3E8EE" stroke-dasharray="3 5"/><text x="${CX}" y="${CY - b[1] * .8 - 4}" text-anchor="middle" font-size="10.5" font-weight="600" fill="${COL[b[0]]}" paint-order="stroke" stroke="#fff" stroke-width="3">${KN[b[0]]}</text>`).join('')}` : ''}${dots}${can ? '' : cls}${labs}</g></svg>
   <div style="position:absolute;left:16px;top:12px;font-size:12px;color:#4D4D4D"><span data-go="home" style="cursor:pointer;color:#2251FF;font-weight:600">Home</span> › Galaxy · ${O.length.toLocaleString()} records, ${REG.l.length.toLocaleString()} links</div>
   <div style="position:absolute;right:14px;top:10px;display:flex;gap:6px"><span class="pill" data-c-mode="${can ? 'kind' : 'canada'}" style="cursor:pointer;background:#051C2C;color:#fff;border-color:#051C2C">${can ? 'By kind of record' : 'Canada’s view'}</span><span class="pill" data-c-z="1.4" style="cursor:pointer">+</span><span class="pill" data-c-z="0.7" style="cursor:pointer">−</span><span class="pill" data-c-z="0" style="cursor:pointer">Reset</span></div></div>
  <div style="position:absolute;left:${W}px;top:52px;right:0;bottom:26px;border-left:1px solid #D9D9D9;padding:16px 18px;overflow:auto">${side}</div>
  ${foot(0, 'Galaxy, the constellation of the ecosystem', 'RFI 2.2(a) one interface, Annex A Q2 ecosystem view, knowledge graph over the whole registry')}`;
    window.LIVE = 0; return html;
  };
  function apply() { const g = document.getElementById('cg'); if (g) g.setAttribute('transform', tr()); }
  function zoomAt(f, px, py) { const nz = Math.max(0.6, Math.min(14, CON.z * f)), k = nz / CON.z; CON.x = px - (px - CON.x) * k; CON.y = py - (py - CON.y) * k; CON.z = nz; apply(); }
  const sv = () => document.getElementById('cmap');
  scr.addEventListener('wheel', e => { const s = e.target.closest && e.target.closest('#cmap'); if (!s) return; e.preventDefault(); const r = s.getBoundingClientRect(), k = W / r.width; zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, (e.clientX - r.left) * k, (e.clientY - r.top) * k); }, { passive: false });
  let drag = null;
  scr.addEventListener('mousedown', e => { const s = e.target.closest && e.target.closest('#cmap'); if (!s) return; drag = { x: e.clientX, y: e.clientY, ox: CON.x, oy: CON.y, k: W / s.getBoundingClientRect().width }; CON.moved = 0; });
  addEventListener('mousemove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) CON.moved = 1; if (CON.moved) { CON.x = drag.ox + dx * drag.k; CON.y = drag.oy + dy * drag.k; apply(); } });
  addEventListener('mouseup', () => { drag = null; setTimeout(() => { CON.moved = 0; }, 0); });
  HOOKS.push((ev, q) => {
    let n;
    if (cur()[0] !== 'constellation') return false;
    if (CON.moved && q('#cmap')) return true;
    if ((n = q('[data-c-z]'))) { const f = +n.dataset.cZ; if (!f) { CON.z = 1; CON.x = 0; CON.y = 0; apply(); } else zoomAt(f, W / 2, H / 2); return true; }
    if ((n = q('[data-c-open]'))) { OBJ.id = n.dataset.cOpen; go('object'); return true; }
    if ((n = q('[data-c-mode]'))) { CON.mode = n.dataset.cMode; CON.z = 1; CON.x = 0; CON.y = 0; render(); return true; }
    if ((n = q('[data-c-clear]'))) { CON.sel = null; render(); return true; }
    if ((n = q('[data-c-cl]'))) { const c = data().cl.find(x => x.k === n.dataset.cCl), z = Math.min(6, 330 / (c.r + 24)); CON.z = z; CON.x = W / 2 - c.cx * z; CON.y = H / 2 - c.cy * z; apply(); return true; }
    if ((n = q('[data-c-o]'))) { CON.sel = n.dataset.cO; render(); return true; }
    return false;
  });
  const gi = ROUTES.findIndex(r => r[0] === "galaxy");
  ROUTES.splice(gi, 0, ['constellation', 'Galaxy, the ecosystem', constView]);
  ROUTES[gi + 1][1] = 'Builds, supply chain path';
  TABS.Galaxy = 'constellation';
})();
