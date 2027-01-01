/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Sovereign Capability Atlas: the same awards read by residency and by control. Funding brief Nov 2024-Nov 2026 (DIA, IDEaS, SEC filings). Public Beta 1.0
(function () {
  // who controls each recipient is read from its record, never typed here. ids: its record, or the parent the record names
  const A = [ // [recipient, programme, C$M, resident, record ids, note when the record is silent]
    ['Telesat LEO ULC', 'Enhanced Satellite Communication Project – Polar (ESCP-P)', 2300, 'Canada', ['e:0004']],
    ['MDA Space', 'Surveillance of Space 2', 32, 'Canada', ['e:0001']],
    ['NordSpace, Reaction Dynamics, Canada Rocket Company', 'Launch the North, round 1 (3 × C$8.33M)', 25, 'Canada', ['e:0098', 'e:0024', 'e:0023']],
    ['NorthStar', 'Commercial space domain awareness', 40, 'Canada', ['e:0008']],
    ['Airbus Defence and Space S.A.', 'CC-330 Husky support (non-competitive)', 374, 'Spain', [], 'part of the Airbus group'],
    ['General Dynamics OTS Canada', 'Directed ammunition agreements (CDIR)', 1055.6, 'Canada', [], 'its top parent is registered in the United States'],
    ['L3Harris MAS Inc.', 'CC-330 Husky in-service support', 1101, 'Canada', [], 'its top parent is registered in the United States']];
  const rd = id => REG.o.find(o => o.id === id), IN = { ca: 'controlled in Canada', al: 'controlled in an allied country', us: 'controlled in the United States', of: 'controlled in another country' };
  const ctl = r => { const K = [...new Set(r[4].map(id => (rd(id) || {}).k || 'un'))]; return K.length === 1 ? K[0] : 'un'; };
  const note = r => { const k = ctl(r), o = r[4].length === 1 && rd(r[4][0]); return k !== 'un' ? IN[k] : o && o.wh ? 'widely held, so it takes no country' : o && o.nc ? 'no controller found, so it takes no country' : 'who controls it is not on record' + (r[5] ? '; ' + r[5] : ''); };
  function view() {
    window.LIVE = 1;
    const tot = A.reduce((a, r) => a + r[2], 0), res = A.filter(r => r[3] === 'Canada').reduce((a, r) => a + r[2], 0), own = A.filter(r => ctl(r) === 'ca').reduce((a, r) => a + r[2], 0);
    const W = 1000, X0 = 40, BW = 920, sc = BW / tot, f = v => 'C$' + (v >= 1000 ? (v / 1000).toFixed(2) + 'B' : Math.round(v) + 'M');
    let g = '', x = X0;
    // bar 1: residency
    g += `<text x="${X0}" y="40" font-size="12" font-weight="600" fill="#051C2C">Read by residency: ${Math.round(100 * res / tot)}% Canadian</text>`;
    A.forEach(r => { const w = r[2] * sc; g += `<rect x="${x}" y="50" width="${Math.max(1, w - 1)}" height="26" fill="${r[3] === 'Canada' ? '#47657A' : '#47657A'}"><title>${esc(r[0])}: resident in ${r[3]}</title></rect>`; x += w; });
    // bar 2: control
    x = X0; g += `<text x="${X0}" y="120" font-size="12" font-weight="600" fill="#051C2C">Read by ownership and control: ${Math.round(100 * own / tot)}% known to be controlled in Canada</text>`;
    A.forEach((r, i) => { const w = r[2] * sc, cx = x + w / 2; g += `<rect x="${x}" y="130" width="${Math.max(1, w - 1)}" height="26" ${ctl(r) === 'un' ? SGN.svg('none') : `fill="${C[ctl(r)]}"`}><title>${esc(r[0])}: ${note(r)}</title></rect>`;
      const ly = 190 + i * 42, lx = Math.min(Math.max(cx, X0), X0 + BW);
      g += `<rect x="${X0}" y="${ly - 10}" width="8" height="24" ${ctl(r) === 'un' ? SGN.svg('none') : `fill="${C[ctl(r)]}"`}/>
        <text x="${X0 + 16}" y="${ly}" font-size="13" font-weight="600" fill="#051C2C">${esc(r[0])} <tspan fill="#051C2C">${f(r[2])}</tspan></text>
        <text x="${X0 + 16}" y="${ly + 16}" font-size="11.5" fill="#3E4A52">${esc(r[1])} · resident in ${r[3]} · ${note(r)}</text>`; x += w; });
    const html = `${topbar('Home', window.SEAT || 'Governance and project management')}
  <div style="position:absolute;left:0;right:0;top:52px;bottom:26px;padding:16px 24px;overflow:auto">
   <div class="h" style="font-size:21px;line-height:1.2">Residency calls ${Math.round(100 * res / tot)}% of these ${f(tot)} in awards Canadian; ${own ? Math.round(100 * own / tot) + '%' : 'none of it'} goes to an organization known to be controlled in Canada.</div>
   <div style="font-size:13px;color:#3E4A52;margin-top:4px;max-width:1100px">Sovereign Capability Atlas: the largest 2026 space and defence awards read two ways. <b style="color:#051C2C">${f(res - own)}</b> goes to companies resident in Canada that are widely held, or whose controller is not on record. Supplier data that stops at residency counts them as Canadian. This gap is why the Canada DND RFI asks for ownership and control, not location.</div>
   <svg width="${W}" height="${200 + A.length * 42}" style="margin-top:8px">${g}</svg>
   <div style="font-size:10.5px;color:#9A9A9A;max-width:1100px">Sources: Defence Investment Agency releases (4 Aug, 18 Mar, 30 Mar 2026), Government of Canada Launch the North agreements (6 Mar 2026), NorthStar release (17 Jun 2026), ISED and DND contract disclosures, via the Element Ventures (Canada) Ltd. funding brief, Nov 2024 to Nov 2026. Control is read from the registry and filings. <span data-go="forecast" style="color:#051C2C;cursor:pointer">Open the funding forecast ›</span></div>
  </div>
  ${foot(1, 'Sovereign Capability Atlas', 'Annex B specification: foreign ownership, control or influence')}`;
    window.LIVE = 0; return html;
  }
  ROUTES.push(['atlas', 'Sovereign Capability Atlas', view]);
})();
