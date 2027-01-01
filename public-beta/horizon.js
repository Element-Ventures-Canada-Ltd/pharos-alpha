/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Watchtower, the horizon
// Time to act runs across, the seven lenses run down, each block is sized by money and coloured by the decision. Macro first: programme, then bottleneck, then part, then supplier.
(function () {
  const INK = '#051C2C', SLATE = '#3E4A52', LINE = '#DAD5C8', PALE = '#F4F2ED', V = window.HZ = { p: null, b: null, c: null, at: null };
  const LENS = ['Governance and project management', 'Science and engineering', 'Operations and supply chain', 'Legal and regulatory', 'Trade and cooperation', 'Humans and Productivity', 'Capital and commercial'];
  const WHEN = [['late', 'Late', s => s < 0], ['now', 'Within 6 months', s => s >= 0 && s <= 6], ['year', '6 to 12 months', s => s > 6 && s <= 12], ['two', '1 to 2 years', s => s > 12 && s <= 24], ['far', 'Later', s => s > 24], ['none', 'No date', () => false]];
  const big = v => v >= 1000 ? `C$${(v / 1000).toFixed(1)}B` : v >= 10 ? `C$${Math.round(v)}M` : `C$${v.toFixed(1)}M`, sum = L => L.reduce((a, c) => a + (c.annual || 0), 0);
  const col = k => k === 'none' ? '#8A8A8A' : SGN[k][0], tint = k => ({ stop: '#F3DFE1', wait: '#F3E9D5', go: '#DCEDE5', ring: '#fff', none: '#fff' })[k];
  const RK = { stop: 0, wait: 1, none: 2, ring: 3, go: 4 }, worst = L => L.map(c => SGN.of(c)).sort((a, b) => RK[a] - RK[b])[0] || 'none';
  const when = c => { const x = LEAD.by[c.l.id]; if (!x || x.slack == null) return 'none'; return WHEN.find(w => w[2](x.slack))[0]; };
  const bill = c => c.l.bill, billName = id => PD.bills[id].name;
  const neck = c => { const b = (c.l.cd || []).find(x => x[2] === 'bottleneck'); if (b) return b[0]; const p = ENG.byId[c.l.p]; return p ? p.n : billName(bill(c)); };
  const short = n => String(n).replace(/\s*\([^)]*\)/g, '');
  const all = () => ENG.cases.filter(c => !c.cleared && !(window.SGN && SGN.decided(c)));
  const scope = () => all().filter(c => (!V.p || bill(c) === V.p) && (!V.b || neck(c) === V.b));
  // what one block stands for at this depth
  const keyOf = c => V.b ? c.l.id : V.p ? neck(c) : bill(c), nameOf = (k, L) => V.b ? short(L[0].l.n) : V.p ? k : billName(k);
  const groups = L => { const g = {}; L.forEach(c => (g[keyOf(c)] = g[keyOf(c)] || []).push(c)); return Object.entries(g).map(([k, l]) => ({ k, L: l, v: sum(l), s: worst(l), n: short(nameOf(k, l)) })).sort((a, b) => RK[a.s] - RK[b.s] || b.v - a.v); };
  const urgent = L => L.slice().sort((a, b) => WHEN.findIndex(w => w[0] === when(a)) - WHEN.findIndex(w => w[0] === when(b)) || RK[SGN.of(a)] - RK[SGN.of(b)] || b.annual - a.annual)[0];
  const card = (g, mx, extra) => `<div data-hz="${esc(g.k)}" role="button" tabindex="0" title="${esc(g.n)}: ${big(g.v)} a year, ${g.L.length} decision${g.L.length > 1 ? 's' : ''}. ${SGN[g.s][3] || 'Not known'}" style="position:relative;cursor:pointer;border:1px ${g.s === 'none' ? 'dashed #8A8A8A' : 'solid ' + LINE};border-left:5px ${g.s === 'none' ? 'dashed' : 'solid'} ${col(g.s)};border-radius:5px;padding:3px 7px;margin-bottom:4px;overflow:hidden;background:#fff;line-height:1.25;${extra || ''}"><i style="position:absolute;left:0;top:0;bottom:0;width:${Math.max(4, 100 * Math.sqrt(g.v / mx)).toFixed(0)}%;background:${tint(g.s)}"></i><span style="position:relative;display:block;font-size:12.5px;font-weight:600;color:${INK};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(g.n)}</span><span style="position:relative;display:block;font-size:11.5px;color:${SLATE};white-space:nowrap">${big(g.v)}${g.L.length > 1 ? ', ' + g.L.length + ' decisions' : ''}</span></div>`;
  const crumb = () => { const P = [['All programmes', 0]]; if (V.p) P.push([billName(V.p), 1]); if (V.b) P.push([V.b, 2]); if (V.c) P.push([short((ENG.byId[V.c] || {}).n || ''), 3]); return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:14px;min-height:22px">${P.map((p, j) => j < P.length - 1 ? `<span data-hz-up="${p[1]}" role="button" tabindex="0" style="cursor:pointer;font-weight:600;text-decoration:underline;text-underline-offset:3px">${esc(p[0])}</span><span style="color:#8A8A8A">›</span>` : `<b>${esc(p[0])}</b>`).join('')}<span style="flex:1"></span><span style="font-size:13px;color:${SLATE}">${V.c ? 'Who could supply this part' : V.b ? 'Pick a part to see who could supply it' : V.p ? 'Pick a bottleneck to see its parts' : 'Pick a programme to look inside it'}</span></div>`; };
  function grid() {
    const L = scope(), mx = Math.max(.01, ...groups(L).map(g => g.v)), G = 'display:grid;grid-template-columns:150px repeat(6,minmax(0,1fr));gap:0';
    const head = `<div style="${G};margin-top:10px;font-size:13px;color:${SLATE};border-bottom:1px solid ${INK}"><span style="padding:0 0 6px">Lens</span>${WHEN.map(w => { const l = L.filter(c => when(c) === w[0]); return `<span style="padding:0 6px 6px"><b style="display:block;color:${INK}">${w[1]}</b>${l.length ? big(sum(l)) + ' a year' : 'nothing'}</span>`; }).join('')}</div>`;
    const rows = LENS.map(s => { const R = L.filter(c => c.seat === s), mine = window.SEAT === s;
      return `<div style="${G};border-bottom:1px solid #ECE9E1;min-height:${R.length ? 76 : 34}px;${mine ? 'background:' + PALE : ''}"><span style="padding:7px 8px 7px 0;font-size:13px;font-weight:700;line-height:1.25;color:${INK}">${s}${R.length ? '' : `<span style="display:block;font-weight:500;color:${SLATE};font-size:12px">nothing waiting</span>`}</span>${WHEN.map(w => { const g = groups(R.filter(c => when(c) === w[0])), k = s + '|' + w[0], open = V.at === k, show = open ? g : g.slice(0, 2); return `<span style="min-width:0;padding:5px 4px;border-left:1px solid #ECE9E1">${show.map(x => card(x, mx)).join('')}${g.length > 2 ? `<span data-hz-more="${esc(k)}" role="button" tabindex="0" style="cursor:pointer;font-size:12px;font-weight:600;text-decoration:underline">${open ? 'Show less' : `and ${g.length - 2} more`}</span>` : ''}</span>`; }).join('')}</div>`; }).join('');
    return head + rows;
  }
  // the deepest level: the part, and every organization on record that could supply it
  function chain() {
    const c = all().find(x => x.l.id === V.c); if (!c) { V.c = null; return grid(); }
    const S = (c.l.cd || []).filter(x => x[2] === 'company'), k = SGN.of(c), x = LEAD.by[c.l.id], H = Math.max(260, S.length * 62 + 20), my = H / 2;
    const oid = n => { const key = ORGX.key(n), z = REG.o.find(o => o.t === 'company' && ORGX.key(o.n) === key); return z && z.id; }, WHO = { ca: 'Controlled in Canada', al: 'Controlled in an allied country', us: 'Controlled in the United States', of: 'Controlled in another country', un: 'Control not known' };
    let g = `<rect x="0" y="${my - 46}" width="330" height="92" rx="9" fill="${tint(k)}" stroke="${col(k)}" stroke-width="2" ${k === 'none' ? 'stroke-dasharray="6 4"' : ''}/><text x="16" y="${my - 18}" font-size="15" font-weight="700" fill="${INK}">${esc(short(c.l.n).slice(0, 38))}</text><text x="16" y="${my + 6}" font-size="13" fill="${INK}">${big(c.annual)} a year</text><text x="16" y="${my + 28}" font-size="13" fill="${SLATE}">${x ? (x.slack < 0 ? 'Order was due ' : 'Order by ') + LEAD.fmtT(x.order_by) : 'No order date'}</text>`;
    if (!S.length) g += `<rect x="560" y="${my - 30}" width="420" height="60" rx="9" fill="#fff" stroke="#8A8A8A" stroke-dasharray="6 4"/><text x="578" y="${my + 5}" font-size="14" fill="${INK}">No supplier is named for it yet</text>`;
    S.forEach((s, i) => { const y = 10 + (H - 20) * (i + .5) / S.length, id = oid(s[0]); g += `<path d="M330 ${my}L560 ${y}" stroke="#8A8A8A" stroke-width="1.4"/><g ${id ? `data-obj="${esc(id)}" role="button" tabindex="0" style="cursor:pointer"` : ''}><rect x="560" y="${y - 25}" width="420" height="50" rx="25" fill="#fff" stroke="${LINE}"/><text x="584" y="${y - 3}" font-size="14" font-weight="700" fill="${INK}">${esc(s[0].slice(0, 44))}</text><text x="584" y="${y + 15}" font-size="12" fill="${SLATE}">${WHO[s[1]] || WHO.un}</text></g>`; });
    return `<svg data-named width="100%" viewBox="0 0 990 ${H}" style="display:block;margin-top:26px" role="group" aria-label="The part and who could supply it">${g}<text x="445" y="${my - 8}" text-anchor="middle" font-size="12" fill="${SLATE}">${S.length ? 'line: could supply' : ''}</text></svg><div style="margin-top:18px"><span class="btn" data-case="${esc(c.l.id)}" role="button" tabindex="0">Open the decision</span></div>`;
  }
  function side() {
    const c = V.c ? all().find(x => x.l.id === V.c) : urgent(scope()), x = c && LEAD.by[c.l.id];
    const mon = c ? window.FNC.mon(`${c.call[0]}: ${esc(short(c.l.n))}`, `${esc(c.seat)} acts first. ${big(c.annual)} a year waits${x ? (x.slack < 0 ? ', and the order was due ' : ', and the order is due by ') + LEAD.fmtT(x.order_by) : ''}.`, window.FNC.btn(`data-case="${esc(c.l.id)}"`, 'Open the decision')) : '';
    const sig = (window.SIG || []).slice().sort((a, b) => a.d < b.d ? 1 : -1).slice(0, 7).map(s => `<a href="${esc(/^https:\/\//.test(s.u) ? s.u : '#')}" target="_blank" rel="noopener noreferrer" style="display:block;padding:9px 0;border-top:1px solid #ECE9E1;color:${INK};text-decoration:none;font-size:13.5px;line-height:1.4"><span style="color:${SLATE};font-size:12px">${esc(s.w)} · ${esc(s.n)}</span><b style="display:block;font-weight:600">${esc(s.t.charAt(0).toUpperCase() + s.t.slice(1))}</b></a>`).join('');
    return `${mon}<div class="h" style="font-size:16px;font-weight:700;margin:14px 0 4px">Signals on the horizon</div>${sig}<div style="font-size:12.5px;color:${SLATE};border-top:1px solid #ECE9E1;padding-top:8px">Dated items from public sources. Each opens its source.</div>`;
  }
  const KEY = () => `<div style="display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px;color:${SLATE};margin-top:12px">${[['stop', 'Stop'], ['wait', 'Pay attention'], ['go', 'Go'], ['none', 'Not known']].map(k => `<span style="display:inline-flex;gap:6px;align-items:center"><i style="width:12px;height:12px;border:2px ${k[0] === 'none' ? 'dashed' : 'solid'} ${col(k[0])};background:${tint(k[0])}"></i>${k[1]}</span>`).join('')}<span>The fuller the block, the more money waits. Time is until the order has to be placed, on our planning lead times.</span></div>`;
  // which parts list the late orders sit on, when it is one and not the rocket or ESCP-P: every screen that counts late orders says it the same way
  window.LATEON = late => { const on = [...new Set(late.map(c => { const b = c.l.bill; return (b && b.name) || (PD.bills[b] || {}).name; }).filter(Boolean))]; return on.length === 1 && !/^(MLV|ESCP-P)$/.test(on[0]) ? ` on the ${on[0].toLowerCase()}, not on a rocket or ESCP-P order` : ''; };
  function title() { const L = scope(), late = L.filter(c => when(c) === 'late'), now = L.filter(c => when(c) === 'now');
    return late.length ? `${late.length} decision${late.length > 1 ? 's are' : ' is'} late${now.length ? ` and ${now.length} more come${now.length > 1 ? '' : 's'} due within six months` : `, worth ${big(sum(late))} a year`}` : now.length ? `Nothing is late yet. ${now.length} decision${now.length > 1 ? 's come' : ' comes'} due within six months, worth ${big(sum(now))} a year` : L.length ? `Nothing comes due within six months. ${L.length} decisions are on the horizon` : 'No decision is waiting here'; }
  function view() {
    window.LIVE = 1; const ph = window.PHONE && PHONE();
    const phone = () => WHEN.map(w => { const l = scope().filter(c => when(c) === w[0]); return l.length ? `<div style="font-size:15px;font-weight:700;margin:16px 0 6px">${w[1]}, ${big(sum(l))} a year</div>${groups(l).slice(0, 6).map(g => card(g, Math.max(.01, sum(l)), 'padding:8px 10px')).join('')}` : ''; }).join('');
    const h = `${topbar('Watchtower')}<div style="position:absolute;left:0;right:0;top:52px;height:60px;display:flex;align-items:center;gap:14px;padding:0 20px;border-bottom:1px solid ${LINE}">${window.wtTabs ? wtTabs() : ''}<b class="h" style="font-size:16px;line-height:1.2;min-width:0">${title()}</b></div>
    <div class="pane" data-keep data-named style="left:0;top:112px;width:1040px;bottom:26px;overflow:auto"><div style="padding:12px 20px 20px;color:${INK}">${crumb()}${V.c ? chain() : ph ? phone() : grid()}${V.c ? '' : KEY()}</div></div>
    <div class="pane vr" data-keep data-named style="left:1040px;top:112px;width:400px;bottom:26px;overflow:auto"><div style="padding:14px 20px;color:${INK}">${side()}</div></div>${foot(0, 'Watchtower, horizon', 'RFI 2.2(c) sensing, 2.2(d) likelihood, impact and scenarios')}`;
    window.LIVE = 0; return h;
  }
  ROUTES.push(['horizon', 'Watchtower, horizon', view]); SEEN.HZ = ['p', 'b', 'c'];
  HOOKS.unshift((ev, q) => { let n;
    if (cur()[0] !== 'horizon') return false;
    if ((n = q('[data-hz]'))) { const k = n.dataset.hz; if (V.b) V.c = k; else if (V.p) V.b = k; else V.p = k; V.at = null; render(); return true; }
    if ((n = q('[data-hz-up]'))) { const d = +n.dataset.hzUp; V.c = null; if (d < 2) V.b = null; if (d < 1) V.p = null; V.at = null; render(); return true; }
    if ((n = q('[data-hz-more]'))) { V.at = V.at === n.dataset.hzMore ? null : n.dataset.hzMore; render(); return true; }
    return false; });
  // Watchtower opens on the horizon; the other views are the tabs beside it
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#rl [data-r="horizon"],#nav a[href="#horizon"]')) { V.p = V.b = V.c = V.at = null; } }, true);
})();
