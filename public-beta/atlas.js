/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Sovereign Capability Atlas: the same awards read by residency and by control. Funding brief Nov 2024-Nov 2026 (DIA, IDEaS, SEC filings). Public Beta 1.0
(function () {
  const A = [ // [recipient, programme, C$M, resident, control k]
    ['Telesat LEO ULC', 'Enhanced Satellite Communication Project – Polar (ESCP-P)', 2300, 'Canada', 'ca'],
    ['MDA Space', 'Surveillance of Space 2', 32, 'Canada', 'ca'],
    ['NordSpace, Reaction Dynamics, Canada Rocket Company', 'Launch the North, round 1 (3 × C$8.33M)', 25, 'Canada', 'ca'],
    ['NorthStar', 'Commercial space domain awareness', 40, 'Canada', 'un'],
    ['Airbus Defence and Space S.A.', 'CC-330 Husky support (non-competitive)', 374, 'Spain', 'al'],
    ['General Dynamics OTS Canada', 'Directed ammunition agreements (CDIR)', 1055.6, 'Canada', 'us'],
    ['L3Harris MAS Inc.', 'CC-330 Husky in-service support', 1101, 'Canada', 'us']];
  const NOTE = { un: 'change of control pending through a US special-purpose acquisition company', us: 'US ultimate parent', al: 'allied, Spanish parent', ca: 'Canadian-controlled' };
  function view() {
    window.LIVE = 1;
    const tot = A.reduce((a, r) => a + r[2], 0), res = A.filter(r => r[3] === 'Canada').reduce((a, r) => a + r[2], 0), ctl = A.filter(r => r[4] === 'ca').reduce((a, r) => a + r[2], 0);
    const W = 1000, X0 = 40, BW = 920, sc = BW / tot, f = v => 'C$' + (v >= 1000 ? (v / 1000).toFixed(2) + 'B' : Math.round(v) + 'M');
    let g = '', x = X0;
    // bar 1: residency
    g += `<text x="${X0}" y="40" font-size="12" font-weight="600" fill="#051C2C">Read by residency: ${Math.round(100 * res / tot)}% Canadian</text>`;
    A.forEach(r => { const w = r[2] * sc; g += `<rect x="${x}" y="50" width="${Math.max(1, w - 1)}" height="26" fill="${r[3] === 'Canada' ? '#2251FF' : '#8FB0FF'}"><title>${esc(r[0])}: resident in ${r[3]}</title></rect>`; x += w; });
    // bar 2: control
    x = X0; g += `<text x="${X0}" y="120" font-size="12" font-weight="600" fill="#051C2C">Read by ownership and control: ${Math.round(100 * ctl / tot)}% Canadian</text>`;
    A.forEach((r, i) => { const w = r[2] * sc, cx = x + w / 2; g += `<rect x="${x}" y="130" width="${Math.max(1, w - 1)}" height="26" fill="${C[r[4]] || C.un}"><title>${esc(r[0])}: ${NOTE[r[4]]}</title></rect>`;
      const ly = 190 + i * 42, lx = Math.min(Math.max(cx, X0), X0 + BW);
      g += `<rect x="${X0}" y="${ly - 10}" width="8" height="24" fill="${C[r[4]] || C.un}"/>
        <text x="${X0 + 16}" y="${ly}" font-size="13" font-weight="600" fill="#051C2C">${esc(r[0])} <tspan fill="${r[4] === 'ca' ? '#2251FF' : '#D0021B'}">${f(r[2])}</tspan></text>
        <text x="${X0 + 16}" y="${ly + 16}" font-size="11.5" fill="#4D4D4D">${esc(r[1])} · resident in ${r[3]} · ${NOTE[r[4]]}</text>`; x += w; });
    const html = `${topbar('Home', window.SEAT || 'Governance and project management')}
  <div style="position:absolute;left:0;right:0;top:52px;bottom:26px;padding:16px 24px;overflow:auto">
   <div class="h" style="font-size:21px;line-height:1.2">Residency calls ${Math.round(100 * res / tot)}% of these ${f(tot)} in awards Canadian; ownership and control calls ${Math.round(100 * ctl / tot)}%.</div>
   <div style="font-size:13px;color:#4D4D4D;margin-top:4px;max-width:1100px">Sovereign Capability Atlas: the largest 2026 space and defence awards read two ways. <b style="color:#2251FF">${f(res - ctl)}</b> goes to firms that are resident in Canada but controlled from abroad, which residency-only supplier data counts as Canadian. This gap is why the Canada DND RFI asks for ownership and control, not location.</div>
   <svg width="${W}" height="${200 + A.length * 42}" style="margin-top:8px">${g}</svg>
   <div style="font-size:10.5px;color:#9A9A9A;max-width:1100px">Sources: Defence Investment Agency releases (4 Aug, 18 Mar, 30 Mar 2026), IDEaS Launch the North agreements (6 Mar 2026), NorthStar release (17 Jun 2026), ISED and DND contract disclosures, via the Element Ventures (Canada) Ltd. funding brief, Nov 2024 to Nov 2026. Control readings are the Pharos view from the registry and filings. <span data-go="forecast" style="color:#2251FF;cursor:pointer">Open the funding forecast ›</span></div>
  </div>
  ${foot(1, 'Sovereign Capability Atlas', 'Annex B specification: foreign ownership, control or influence')}`;
    window.LIVE = 0; return html;
  }
  ROUTES.push(['atlas', 'Sovereign Capability Atlas', view]);
})();
