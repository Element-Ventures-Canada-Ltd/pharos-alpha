/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Galaxy, Registry: who controls each organization on file, as bars. A bar opens the names behind it in Entity 360; the panel names whom to ask first.
window.CON = { mode: 'canada', sel: null, trail: [] };
(function () {
  const NAVY = '#051C2C', SLATE = '#3E4A52', W = 1000, num = n => n.toLocaleString('en-CA'), big = v => 'C$' + (v >= 10 ? Math.round(v) : v.toFixed(1)) + 'M';
  const GRP = [['un', 'Owner not known yet', 'none'], ['of', 'Controlled in another country', 'stop'], ['us', 'Controlled in the United States', 'wait'], ['al', 'Controlled by an ally', 'go'], ['ca', 'Controlled in Canada', 'go']];
  let D = null;
  function data() {
    if (D && D.n === REG.o.length) return D; const O = REG.o.map((o, i) => ({ o, i })).filter(x => ORGX.org(x.o) && !x.o.sch && x.o.t !== 'government body');
    const G = GRP.map(g => { const L = O.filter(x => (/^(ca|al|us|of)$/.test(x.o.k) ? x.o.k : 'un') === g[0]), dec = {}; L.forEach(x => { x.L = RISK.of(x.i).L; x.v = x.L.reduce((a, c) => a + c.annual, 0); x.L.forEach(c => { dec[c.l.id] = c.annual; }); }); return { k: g[0], n: g[1], c: g[2], L, act: L.filter(x => x.L.length).sort((a, b) => b.v - a.v), dec: Object.keys(dec).length, v: Object.values(dec).reduce((a, b) => a + b, 0) }; });
    return (D = { n: REG.o.length, all: O.length, G });
  }
  window.constView = function () {
    CON.sel = null; window.LIVE = 1; const d = data(), un = d.G[0], a = un.act[0], pl = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`;
    const left = BAR.pane({ w: W, title: `We don’t yet know who controls ${num(un.L.length)} of the ${num(d.all)} organizations on file`, sub: 'Colour here shows only who controls them. An address is not an owner, so an organization stays unknown until a public source names its owner. Click a bar to see the names.', keys: [['none', 'Not known'], ['stop', 'Another country'], ['wait', 'United States'], ['go', 'Canada or an ally']], name: 300, val: 90,
      rows: d.G.map(g => ({ at: `data-lnd="org|${g.n}"`, n: g.n, s: g.act.length ? `${num(g.act.length)} could settle ${pl(g.dec, 'open decision')}` : 'None is named on an open decision', parts: [[g.L.length, g.c]], v: num(g.L.length) })) });
    const side = `<div class="h" style="font-size:20px;font-weight:700;line-height:1.25">${a ? `Ask who owns ${un.act.length === 1 ? 'one organization' : `these ${num(un.act.length)} first`}` : 'Every organization on an open decision has a known owner'}</div><div style="font-size:14px;line-height:1.5;color:${SLATE};margin:5px 0 0">${a ? 'They could supply a part Canada is about to order, and their owner is not known. The rest can wait.' : ''}</div>`
      + (a ? `<div style="background:#F4F2ED;border-radius:8px;padding:14px 16px;margin:14px 0"><div style="font-size:13px;color:${SLATE}">What to do on Monday</div><div class="h" style="font-size:17px;font-weight:700;line-height:1.3;margin:2px 0 5px">Write to ${esc(LND.clean(a.o.n))}</div><div style="font-size:14px;line-height:1.45">Ask who owns more than half of it, and in which country. ${pl(a.L.length, 'decision')} worth ${big(a.v)} a year could go to it.</div><div style="margin-top:11px"><span class="btn" data-obj="${esc(a.o.id)}" role="button" tabindex="0">Open it</span></div></div>`
        + un.act.slice(1, 9).map(x => `<div data-obj="${esc(x.o.id)}" role="button" tabindex="0" style="cursor:pointer;display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid #ECE9E1;font-size:14px"><b style="font-weight:600;min-width:0">${esc(LND.clean(x.o.n))}</b><span style="white-space:nowrap">${big(x.v)} a year ›</span></div>`).join('') : '')
      + `<div style="font-size:14px;border-top:1px solid #ECE9E1;padding-top:12px"><span data-tmode="value" role="button" tabindex="0" style="cursor:pointer;font-weight:600;color:#2251FF">‹ Back to the bottlenecks</span></div>`;
    const h = `${topbar('Galaxy')}${left}<div class="pane vr" data-keep style="left:${W}px;top:52px;width:440px;bottom:26px;border-top:0;overflow:auto"><div style="padding:22px 24px;color:${NAVY}">${side}</div></div>${foot(1, 'Galaxy, who controls each organization', 'RFI 2.2(a) one interface, Annex A Q2 ecosystem view, knowledge graph over the whole registry')}`;
    window.LIVE = 0; return h;
  };
  const gi = ROUTES.findIndex(r => r[0] === 'galaxy');
  ROUTES.splice(gi, 0, ['constellation', 'Galaxy, the ecosystem', constView]);
  ROUTES[gi + 1][1] = 'Builds, supply chain path';
  TABS.Galaxy = 'constellation';
})();
