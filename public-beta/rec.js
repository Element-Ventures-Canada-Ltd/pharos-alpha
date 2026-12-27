/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Home: one object as a record (QuickNode 1:18:41 "Keystone" pattern). Opens on the MLV; any line of any bill opens the same way.
// Shows what it is made of, what it costs against target, where value is at risk, and the calls that fix it. Public Beta 1.0
window.REC = window.REC || { id: 'mlv' };
(function () {
  const m = v => v >= 1 ? 'C$' + (Math.round(v * 10) / 10) + 'M' : 'C$' + Math.round(v * 1000) + 'K';
  const cut = (s, n) => s.length > n ? CUT(s, n) : s;
  const KN = { ca: 'Canadian-controlled', al: 'allied', us: 'US-controlled', of: 'other foreign', un: 'control not on record' };
  function under(lid, id) { let x = ENG.byId[lid]; while (x) { if (x.id === id) return true; x = ENG.byId[x.p]; } return false; }
  function view() {
    window.LIVE = 1;
    const n = ENG.byId[REC.id] || ENG.byId.mlv, B = PD.bills[n.bill], root = B.lines[0], dem = PD.demand[n.bill] || 1;
    const cs = SGN.rank(ENG.cases.filter(r => under(r.l.id, n.id)));
    const risk = cs.reduce((a, r) => a + r.annual, 0), val = dem * n.m / B.top, score = Math.min(100, Math.round(100 * risk / Math.max(val, 0.001)));
    const path = []; let p = n; while (p) { path.unshift(p); p = ENG.byId[p.p]; }
    const lbl = x => x.p ? x.n.replace(/ \(.*\)/, '') : 'Medium-lift vehicle';
    const crumb = path.map((x, i) => i === path.length - 1 ? `<b style="color:#051C2C">${esc(cut(lbl(x), 30))}</b>` : `<span data-rec="${esc(x.id)}" style="cursor:pointer;color:#051C2C">${esc(cut(lbl(x), 22))}</span>`).join(' <span style="color:#9A9A9A">›</span> ');
    // bill graph: this line and what it is made of
    const kids = (n.ch || []).slice().sort((a, b) => b.m - a.m).slice(0, 9), GW = 880, GH = 420, X0 = 150, X1 = 470, cy = GH / 2;
    const kr = k => { const c = ENG.cases.filter(r => under(r.l.id, k.id)); return [c.reduce((a, r) => a + r.annual, 0), c.length, SGN.group(c)]; };
    let g = '';
    const ky = i => kids.length < 2 ? cy : 30 + i * ((GH - 60) / (kids.length - 1));
    kids.forEach((k, i) => { const [ar] = kr(k); g += `<path d="M${X0 + 34} ${cy}H${(X0 + X1) / 2}V${ky(i)}H${X1 - 14}" fill="none" stroke="${ar ? '#051C2C' : '#BDB8AB'}" stroke-opacity="${ar ? .6 : 1}" stroke-width="${ar ? 2 : 1.3}"/>`; });
    kids.forEach((k, i) => { const [ar, nc, sg] = kr(k), y = ky(i), r = 7 + Math.sqrt(k.m / n.m) * 16, un = !C[k.k] || k.k === 'un';
      g += `<g data-rec="${esc(k.id)}" style="cursor:pointer"><title>Open ${esc(k.n)}</title>${ar ? `<circle cx="${X1}" cy="${y}" r="${r + 5}" fill="none" stroke="${sg === 'none' ? '#7A7A7A' : SGN[sg][0]}" stroke-width="3"${sg === 'none' ? ' stroke-dasharray="4 3"' : ''}/>` : ''}<circle cx="${X1}" cy="${y}" r="${r}" fill="${un ? '#fff' : C[k.k]}" stroke="${un ? '#9A9A9A' : 'none'}" stroke-dasharray="${un ? '3 3' : ''}"/>
      <text x="${X1 + r + 14}" y="${y - 2}" font-size="13" font-weight="600" fill="#051C2C" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(cut(k.n.replace(/ \(.*\)/, ''), 34))}</text>
      <text x="${X1 + r + 14}" y="${y + 13}" font-size="11.5" fill="#3E4A52" paint-order="stroke" stroke="#fff" stroke-width="3">${m(k.m)} a set${ar ? ` · <tspan fill="${SGN[sg][2]}" font-weight="600">${m(ar)} a year waits on ${nc} line${nc > 1 ? 's' : ''}</tspan>` : ' · nothing open'}</text></g>`; });
    if (!kids.length) g += `<text x="${X1 - 20}" y="${cy - 8}" font-size="13" fill="#051C2C" font-weight="600">A single supply line: ${esc(n.cd.length ? n.cd.length + ' named sources' : 'no named source')}</text><text x="${X1 - 20}" y="${cy + 12}" font-size="12" fill="#3E4A52">${cs.length ? 'Open the investigation on the right to make the call.' : 'Nothing open on this line.'}</text>`;
    g += `<g><rect x="${X0 - 34}" y="${cy - 34}" width="68" height="68" rx="14" fill="${score ? '#051C2C' : '#051C2C'}"/>${score ? `<rect x="${X0 - 40}" y="${cy - 40}" width="80" height="80" rx="18" fill="none" stroke="#051C2C" stroke-width="2"/>` : ''}<g transform="translate(${X0 - 13},${cy - 13}) scale(1.3)"><path d="${IC[n.p ? 'part' : 'mission']}" fill="none" stroke="#051C2C" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g><text x="${X0}" y="${cy + 58}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#051C2C">${esc(n.p ? cut(n.n.replace(/ \(.*\)/, ''), 24) : 'Medium-lift vehicle')}</text><text x="${X0}" y="${cy + 73}" text-anchor="middle" font-size="11.5" fill="#3E4A52">${m(n.m)} a set</text></g>`;
    // cost against target
    const tgt = n.p ? n.c[0] : B.target, tl = n.p ? 'should-cost low end' : 'price that competes', mx = Math.max(n.m, n.c[1] || n.m) * 1.05;
    const bar = `<svg width="520" height="58"><rect x="0" y="18" width="${520 * n.m / mx}" height="16" rx="2" fill="#47657A"/><rect x="${520 * tgt / mx - 1}" y="10" width="3" height="32" fill="#051C2C"/><text x="${520 * tgt / mx + 6}" y="10" font-size="11" fill="#051C2C" font-weight="600">${m(tgt)} ${tl}</text><text x="0" y="52" font-size="11.5" fill="#3E4A52">${m(n.m)} today · gap ${m(Math.max(0, n.m - tgt))} a set · ${m(dem)} a year on the plan for the whole vehicle</text></svg>`;
    // suppliers named under this line, by value
    const sup = {}; (function walk(x) { if (x.l || !(x.ch || []).length) { x.cd.filter(c => c[2] === 'company').forEach(c => { const s = sup[c[0]] || (sup[c[0]] = { n: c[0], k: c[1], v: 0 }); s.v += x.m; }); } (x.ch || []).forEach(walk); })(n);
    const sl = Object.values(sup).sort((a, b) => b.v - a.v).slice(0, 10), nm = s => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[.,]/g, '').replace(/\b(inc|ltd|limited|corp|corporation|co|llc)\b/g, '').trim();
    const ro = s => { const k = nm(s); const o = REG.o.find(o => nm(o.n) === k) || REG.o.find(o => nm(o.n).startsWith(k)); return o ? o.id : ''; };
    const sups = sl.map(s => { const id = ro(s.n); return `<span ${id ? `data-obj="${esc(id)}"` : ''} style="display:inline-flex;align-items:center;gap:6px;margin:0 14px 8px 0;font-size:12.5px;${id ? 'cursor:pointer' : ''}"><span style="width:10px;height:10px;border-radius:50%;background:${C[s.k] && s.k !== 'un' ? C[s.k] : '#fff'};${C[s.k] && s.k !== 'un' ? '' : 'border:1.2px dashed #9A9A9A'}"></span>${esc(cut(s.n, 28))}</span>`; }).join('') || '<span style="font-size:12.5px;color:#3E4A52">No source named on these lines yet.</span>';
    // risk by Annex B family
    const fam = {}; cs.forEach(r => r.rs.forEach(x => { const f = fam[x.fam] || (fam[x.fam] = { n: 0, v: 0 }); f.n++; f.v += r.annual; }));
    const fl = Object.keys(fam).sort((a, b) => fam[b].v - fam[a].v).slice(0, 5), fmx = Math.max(1, ...fl.map(f => fam[f].v));
    const famRows = fl.map(f => `<div style="display:flex;align-items:center;gap:8px;height:22px;font-size:12px"><span style="width:190px;color:#051C2C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f)}</span><span style="flex:1;height:6px;background:#F4F2ED;border-radius:3px"><span style="display:block;height:6px;width:${100 * fam[f].v / fmx}%;background:#47657A;border-radius:3px"></span></span><span class="mono" style="width:56px;text-align:right;color:#3E4A52">${m(fam[f].v)}</span></div>`).join('') || '<div style="font-size:12.5px;color:#3E4A52">No rule has fired under this line.</div>';
    const todo = cs.slice(0, 4).map(r => `<div data-case="${esc(r.l.id)}" style="padding:10px 0;border-bottom:1px solid #F4F2ED;cursor:pointer"><div style="display:flex;gap:8px;align-items:baseline"><b style="flex:1;font-weight:600;color:#051C2C;font-size:13px">${esc(cut(r.l.n.replace(/ \(.*\)/, ''), 34))}</b><span class="mono" style="color:#051C2C;font-size:12px">${m(r.annual)}/yr</span></div><div style="font-size:11.5px;color:#3E4A52;margin:2px 0 5px">${esc(r.why)} · owner: ${esc(r.seat)}</div><span style="display:inline-block;background:${SGN[SGN.of(r)][1]};color:${SGN[SGN.of(r)][2]};border-radius:5px;padding:3px 9px;font-size:12px;font-weight:600">${esc(r.call[0])}: ${esc(cut(r.call[1], 40))} ›</span></div>`).join('');
    const stake = n.p ? `Part of the medium-lift vehicle: ${Math.round(100 * n.m / root.m)}% of what one flight costs.` : `24% of Canada’s gross output, C$826B a year, rests on services from orbit. A Canadian medium-lift vehicle is how Canada reaches medium Earth orbit on its own terms by 2030. Every supplier, buyer, funder and regulator holds a piece of this bill.`;
        const html = `${topbar('Home')}
  <div style="position:absolute;left:0;top:52px;right:0;height:96px;padding:12px 24px 0;border-bottom:1px solid #DAD5C8">
   <div style="font-size:12px;color:#3E4A52">${crumb}</div>
   <div style="display:flex;align-items:baseline;gap:14px;margin-top:4px"><span class="h" style="font-size:22px">${n.p ? esc(n.n) : 'Canada’s medium-lift vehicle: medium Earth orbit by 2030'}</span><span class="mono" style="font-size:17px;color:#051C2C">${m(n.m)}</span><span style="font-size:13px;color:#3E4A52">${n.p ? 'a set' : 'a flight today, against ' + m(B.target) + ' to compete with any launcher'}</span></div>
   <div style="font-size:13px;color:#051C2C;margin-top:5px">${stake}</div></div>
  <div style="position:absolute;left:0;top:148px;width:${GW}px;height:${GH + 40}px"><div style="padding:10px 24px 0" class="lab">What it is made of · circle size is cost · the fill is who controls it · the ring is the decision: red stop, amber pay attention, green go, dashed not known · click any part to open it</div><svg width="${GW}" height="${GH}" style="margin-top:4px">${g}</svg></div>
  <div style="position:absolute;left:0;top:${148 + GH + 40}px;width:${GW}px;bottom:26px;border-top:1px solid #DAD5C8;display:flex">
   <div style="padding:12px 24px;width:560px"><div class="lab" style="margin-bottom:6px">Cost against target</div>${bar}</div>
   <div style="padding:12px 20px;flex:1;border-left:1px solid #ECE9E1;overflow:hidden"><div class="lab" style="margin-bottom:8px">Named as possible sources · largest first · supply relationship to be determined</div>${sups}</div></div>
  <div style="position:absolute;left:${GW}px;top:148px;right:0;bottom:26px;border-left:1px solid #DAD5C8;padding:14px 20px;overflow:auto">
   <div style="display:flex;align-items:baseline;gap:10px"><span class="lab">Value at risk</span><span class="mono" style="font-size:20px;color:${cs.length ? SGN[SGN.group(cs)][2] : '#051C2C'}">${m(risk)}</span><span style="font-size:12px;color:#3E4A52">a year, ${score} of 100 on this line’s value</span></div>
   <div style="margin:8px 0 14px">${famRows}</div>
   <div class="lab">What to do · ${cs.length} call${cs.length === 1 ? '' : 's'} waiting${cs.length > 4 ? ', first four' : ''}</div>${todo || '<div style="font-size:12.5px;color:#3E4A52;margin-top:6px">Nothing to decide here.</div>'}
   <div style="display:flex;flex-direction:column;gap:7px;margin-top:14px;font-size:12.5px;font-weight:600;color:#051C2C"><span data-go="path" style="cursor:pointer">Every gap between Canada and medium Earth orbit ›</span><span data-go="cases" style="cursor:pointer">All ${ENG.person} calls waiting ›</span>${n.p ? '' : `<span data-go="ops" style="cursor:pointer">The full bill of materials ›</span>`}</div></div>
  ${foot(0, 'Home: ' + (n.p ? n.n : 'medium-lift vehicle, medium Earth orbit by 2030'), 'RFI 2.2(a) one interface, Annex A Q1 overview, Q3 tier depth, Q13 mitigation advice')}`;
    window.LIVE = 0; return html;
  }
  window.recView = view;
  HOOKS.push((ev, q) => { const n = q('[data-rec]'); if (!n || cur()[0] !== 'home') return false; REC.id = n.dataset.rec; render(); return true; });
  const hi = ROUTES.findIndex(r => r[0] === 'home');
  ROUTES.splice(hi + 1, 0, ['path', 'Path to orbit', ROUTES[hi][2]]);
  ROUTES[hi][2] = view;
})();
