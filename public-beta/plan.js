/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// The opening Monday step of each seat: one standard plan that works for whatever the person picks. It turns specific once something is open.
window.PLAN = (function () {
  const P = {
    'Operations and supply chain': { t: 'Get a quote for any part', s: ['Pick a part on the bill', 'Ask its maker for a price, a delivery time and who owns the company', 'Ask a second maker the same, then compare'], b: 'Pick a part', go: 'ops' },
    'Science and engineering': { t: 'Get one test moving', s: ['Pick a test', 'Ask the lab when it has room, what it costs and what it needs from you', 'Name who signs the result'], b: 'Pick a test', go: 'science' },
    'Trade and cooperation': { t: 'Find an allied source for any part', s: ['Pick a part bought abroad', 'Ask an allied maker for a price and a delivery time', 'Check who owns the maker'], b: 'Pick a part', go: 'trade' },
    'Legal and regulatory': { t: 'Settle one open legal matter', s: ['Pick a matter', 'Ask whoever decides it for an answer in writing', 'Put the answer on the part’s file'], b: 'Pick a matter', go: 'legal' },
    'Governance and project management': { t: 'Get ready for the next funding call', s: ['Pick a call', 'Ask its office for the date and the rules', 'Name one person to own the application'], b: 'Pick a call', go: 'forecast' },
    'Humans and Productivity': { t: 'Start training one crew', s: ['Pick a crew', 'Ask a school or a partner for seats and a start date', 'Name who pays for the seats'], b: 'Pick a crew', go: 'training' },
    cyber: { t: 'Find out what software is inside', s: ['Pick a system', 'Ask its supplier for the software parts list', 'Ask who can update it, and from which country'], b: 'Pick a system', go: 'cyber' } };
  // the panel a seat board shows until something is picked. first = [name, attributes] of the most urgent item
  const panel = (k, short, first) => { const p = P[k]; return `<div style="font-size:13px;color:#3E4A52">Monday, for ${short}</div><div class="h" data-plan style="font-size:21px;font-weight:700;line-height:1.25;margin:3px 0 12px">${p.t}</div>${p.s.map((x, i) => `<div style="display:flex;gap:10px;margin-bottom:10px;font-size:14.5px;line-height:1.4"><span style="flex:none;width:22px;height:22px;border-radius:50%;border:1px solid #47657A;font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:center">${i + 1}</span><span>${x}</span></div>`).join('')}${first ? `<div style="border-top:1px solid #ECE9E1;margin-top:14px;padding:13px 0 16px;font-size:14px;line-height:1.45"><div style="font-size:13px;color:#3E4A52;margin-bottom:3px">Most urgent today</div><span ${first[1]} role="button" tabindex="0" style="cursor:pointer;text-decoration:underline;text-underline-offset:3px">${esc(first[0])}</span></div>` : ''}`; };
  // Operations opens with a part already lit in the drawing; that does not count as the person's choice
  let line = OPS.line; OPS.pk = 0; Object.defineProperty(OPS, 'line', { enumerable: true, get: () => line, set: v => { line = v; OPS.pk = v ? 1 : 0; } });
  // the bill line that is open right now, if any
  const open = () => { const r = cur()[0], id = r === 'ops' ? OPS.pk && OPS.line : r === 'case' || r === 'run' || r === 'late' ? CASE.id : r === 'object' && window.OBJ && ENG.byId[OBJ.id] ? OBJ.id : null; return id && ENG.byId[id] || null; };
  return { of: s => P[s] || null, panel, open };
})();
