/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Home as an invitation (game board, Azon 20 Dec 2026 23:15): pick a seat, take its missions (gaps), make the calls; alpha and the 2030 clock move.
// No company is plugged: programmes are sub-workflows. Public Beta 1.0
window.GAME = window.GAME || { seat: null };
(function () {
  const SE = [['agency', 'Governance and project management'], ['test', 'Science and engineering'], ['part', 'Operations and supply chain'], ['rule', 'Legal and regulatory'], ['out', 'Trade and cooperation'], ['person', 'Human capital and IP'], ['money', 'Capital and commercial']];
  const OCC = ["Additive manufacturing technician", "Aerospace welder — cryogenic / pressure vessel", "Avionics integration technician", "Cleanroom / payload integration technician", "Composite structures technician", "Cybersecurity specialist (space systems)", "Flight software engineer", "GNC engineer", "Ground support equipment technician", "Launch conductor / launch operations", "Launch vehicle systems engineer", "Liquid rocket engine assembly technician", "NDT inspector (aerospace)", "Propellant handling / hazmat specialist", "Propulsion engineer", "Propulsion test technician", "Quality assurance / AS9100 auditor", "Range safety officer", "Test stand instrumentation technician"];
  const OQ = { 'bn:skilled-workforce': 'Workforce training', 'bn:hot-section-metal-am': 'Turbopump supply and buying', 'bn:engine-test': 'Test site and static fire', 'bn:export-control-flow-down': 'Export control', 'bn:ownership-blind-spot': 'Ownership and control' };
  const PR = [['mlv', 'Medium-lift vehicle'], ['escpp', 'ESCP-P satellite']];
  const m = v => !v ? 'C$0' : v >= 1 ? 'C$' + Math.round(v) + 'M' : 'C$' + Math.round(v * 1000) + 'K';
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
  function months() { const d = new Date(), t = new Date(2030, 5, 30); return Math.max(0, (t.getFullYear() - d.getFullYear()) * 12 + t.getMonth() - d.getMonth()); }
  function view() {
    window.LIVE = 1;
    const E = window.ENG, all = issuesAll(), tot = all.reduce((s, x) => s + (x.annual || 0), 0);
    const S = SE.map(s => { const is = issuesFor(s[1]), cs = E.cases.filter(r => r.seat === s[1]); return { i: s[0], n: s[1], is, cs, risk: is.reduce((a, x) => a + (x.annual || 0), 0) || cs.reduce((a, r) => a + (r.annual || 0), 0) }; });
    const LV = Object.values(E.byId).filter(l => !(l.ch && l.ch.length)), nonCa = LV.filter(l => l.k !== 'ca').length, outAl = LV.filter(l => l.k === 'of' || l.k === 'un').length, cp = window.CAP;
    const NEED = { 'Human capital and IP': ['person', '4,090 short by 2035 in ' + OCC.length + ' core occupations'], 'Capital and commercial': ['money', cp ? 'C$' + ((cp.budget - cp.committed) / 1000).toFixed(1) + 'B not yet committed' : ''], 'Operations and supply chain': ['part', nonCa + ' of ' + LV.length + ' parts not Canadian-controlled'], 'Trade and cooperation': ['out', outAl + ' parts from outside allies or unknown'], 'Governance and project management': ['agency', cp ? Math.round(cp.attempt['2030'] * 100) + '% odds of a 2030 attempt today' : ''] };
    
    const OL = LV.filter(l => l.bill === 'mlv' || l.bill === 'escpp'), cv = l => (l.c ? (l.c[0] + l.c[1]) / 2 : 0), ct = OL.reduce((a, l) => a + cv(l), 0), cc = OL.filter(l => l.k === 'ca').reduce((a, l) => a + cv(l), 0), share = ct ? Math.round(100 * cc / ct) : 0;
    const done = new Set([].concat((window.OPS && OPS.ledger || []).map(x => x.id), Object.keys(window.CASE && CASE.sent || {})));
    let safe = 0; S.forEach(s => { s.got = s.cs.filter(r => done.has(r.l.id)).reduce((a, r) => a + r.annual, 0); safe += s.got; s.left = Math.max(0, s.risk - s.got); s.pct = s.risk ? Math.min(1, s.got / s.risk) : 0; s.cs = s.cs.filter(r => !done.has(r.l.id)).concat(s.cs.filter(r => done.has(r.l.id))); });
    if (GAME.safe != null && safe > GAME.safe + 1e-6) { const d = safe - GAME.safe; setTimeout(() => toast(m(d) + ' a year made safe. ' + m(safe) + ' cleared so far; the board has moved.'), 60); }
    GAME.safe = safe;
    S.forEach(s => { s.need = NEED[s.n] || ['part', s.cs.filter(r => !done.has(r.l.id)).length + ' parts to call']; });
    const sel = S.find(s => s.n === GAME.seat) || null, mx = Math.max(...S.map(s => s.risk), 1);
    const W = 900, H = 700, cx = 450, cy = 262, R = 200;
    let g = `<style>@keyframes gfl{to{stroke-dashoffset:-24}}.gfl{stroke-dasharray:6 6;animation:gfl 1.2s linear infinite}</style>`;
    // tracks: seat -> orbit, thickness = money at risk
    S.forEach((s, k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / 7; s.x = cx + R * 1.38 * Math.cos(a); s.y = cy + R * 0.8 * Math.sin(a); s.a = a;
      const on = !sel || sel === s; g += `<line x1="${s.x}" y1="${s.y}" x2="${cx}" y2="${cy}" stroke="${s.risk && !s.left ? '#2251FF' : s.left ? '#D0021B' : '#B3B3B3'}" stroke-width="${1.5 + 7 * (s.left || (s.risk && !s.left ? s.risk : 0)) / mx}" opacity="${on ? .55 : .15}" class="${s.risk && on ? 'gfl' : ''}"/>`; });
    // goal
    g += `<g data-g-rec="mlv" style="cursor:pointer"><title>Open the medium-lift vehicle, part by part</title><circle cx="${cx}" cy="${cy}" r="70" fill="#fff" stroke="#051C2C" stroke-width="2"/>
      <rect x="${cx - 24}" y="${cy - 40}" width="12" height="24" fill="#D0021B" opacity=".85"/><rect x="${cx + 12}" y="${cy - 40}" width="12" height="24" fill="#D0021B" opacity=".85"/><rect x="${cx - 12}" y="${cy - 40}" width="24" height="24" fill="#fff" stroke="#ECECEC"/>
      <path d="M${cx} ${cy - 37} l2.5 5 3-1.5 -1 6.5 3-2.5 1 2.5 -4 1.5 0 3 -4.5-1 -4.5 1 0-3 -4-1.5 1-2.5 3 2.5 -1-6.5 3 1.5z" fill="#D0021B"/>
      <text x="${cx}" y="${cy}" text-anchor="middle" font-size="12" font-weight="600" fill="#051C2C">MLV launches ESCP-P</text>
      <text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="11" fill="#051C2C">by 2030 · 70% Canadian</text>
      <text x="${cx}" y="${cy + 31}" text-anchor="middle" font-size="11" font-weight="600" fill="#2251FF">${share}% Canadian today</text>
      <text x="${cx}" y="${cy + 46}" text-anchor="middle" font-size="11" fill="#D0021B">${months()} months left</text>${safe ? `<text x="${cx}" y="${cy + 88}" text-anchor="middle" font-size="12.5" font-weight="600" fill="#2251FF">${m(safe)} a year made safe so far</text>` : ''}</g>`;
    // seats
    S.forEach(s => { const r = 24 + 16 * Math.sqrt(s.risk / mx), on = sel === s, dim = sel && !on, ly = s.y + r + 16, p = s.is[0];
      g += `<g data-g-seat="${esc(s.n)}" style="cursor:pointer" opacity="${dim ? .45 : 1}"><title>${on ? 'Play as this seat' : 'Pick this seat'}</title>
        <circle cx="${s.x}" cy="${s.y}" r="${r + (on ? 7 : 0)}" fill="${s.risk && !s.left ? '#DCE5FF' : on ? '#EEF2FF' : '#fff'}" stroke="${on ? '#2251FF' : '#051C2C'}" stroke-width="${on ? 3 : 1.5}"/>
        ${s.pct ? `<circle cx="${s.x}" cy="${s.y}" r="${r + 4}" fill="none" stroke="#2251FF" stroke-width="4" stroke-dasharray="${(2 * Math.PI * (r + 4) * s.pct).toFixed(1)} 999" transform="rotate(-90 ${s.x} ${s.y})"/>` : ''}
        <g transform="translate(${s.x - 11},${s.y - 11})">${ico(s.i, '#051C2C', 22)}</g>
        <text x="${s.x}" y="${ly}" text-anchor="middle" font-size="13" font-weight="600" fill="#051C2C">${esc(s.n)}</text>
        <text x="${s.x}" y="${ly + 16}" text-anchor="middle" font-size="12" fill="${s.left ? '#D0021B' : s.risk ? '#2251FF' : '#4D4D4D'}">${s.risk ? (s.left ? m(s.left) + ' a year at risk' + (s.got ? ' · ' + Math.round(s.pct * 100) + '% cleared' : '') : 'cleared, ' + m(s.risk) + ' made safe') : 'no costed gap yet'}</text>
        <text x="${s.x}" y="${ly + 31}" text-anchor="middle" font-size="12" font-weight="600" fill="#2251FF">${esc(s.need[1])}</text>
        <text x="${s.x}" y="${ly + 46}" text-anchor="middle" font-size="11.5" fill="#4D4D4D">${(() => { const q = s.is.filter(x => OQ[x.id]).map(x => OQ[x.id]); return q.length ? `<tspan fill="#D0021B" font-weight="600">★ ${esc(cut(q.join(', '), 34))}</tspan>` : p ? 'Gap: ' + esc(cut(p.title, 30)) : s.cs.length + ' lines to call'; })()}</text></g>`; });
    // the payoff: what hitting 2030 is worth, nation down to part
    const py = H - 84, sh = window.FC_SHIFT ? FC_SHIFT.value_b : 21.9, alS = sel && typeof alphaFor === 'function' ? alphaFor(sel.n) : null;
    const PAY = [['NATION', 'C$2.4B a year', 'expected outage loss avoided; 24% of output kept on our own terms'], ['INDUSTRIAL BASE', '15,130 jobs', 'in ' + OCC.length + ' core occupations by 2035; simulation cuts training time 31%; C$' + sh + 'B awards shift home'], [sel ? 'YOUR SEAT' : 'FIRM', alS ? String(alS.value) : '15% return', alS ? alS.label : 'private equity return when launch is bought as a toll, 8 flights a year'], ['PART', 'C$128M to C$42-51M', 'a flight: C$60M at 8 a year on a standard build, 15-30% less in a lights-out factory (AutoSpace Pilot)']];
    g += `<line x1="20" y1="${py - 34}" x2="${W - 20}" y2="${py - 34}" stroke="#ECECEC"/><text x="20" y="${py - 16}" font-size="10.5" letter-spacing=".08em" fill="#2251FF" font-weight="600">THE PAYOFF IF CANADA HITS THE OBJECTIVE · FROM NATION DOWN TO ONE PART</text>`;
    PAY.forEach((p, k) => { const x = 20 + k * 218; g += `<text x="${x}" y="${py + 4}" font-size="10" letter-spacing=".06em" fill="#9A9A9A">${p[0]}</text><text x="${x}" y="${py + 26}" font-size="19" font-weight="600" fill="#2251FF">${esc(p[1])}</text><foreignObject x="${x}" y="${py + 32}" width="206" height="54"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:11.5px;line-height:1.3;color:#4D4D4D">${esc(p[2])}</div></foreignObject>`; });
    const al = sel && typeof alphaFor === 'function' ? alphaFor(sel.n) : null;
    const moves = (sel ? sel.cs : E.cases).filter(r => !done.has(r.l.id)).sort((a, b) => b.annual - a.annual).slice(0, 4);
    const right = sel ? `<div class="lab" style="margin-bottom:4px">YOUR SEAT</div><div class="h" style="font-size:17px;line-height:1.25">${esc(sel.n)}</div>
      <div style="font-size:13px;margin:6px 0 10px;color:#051C2C"><b style="color:#D0021B">${m(sel.left)} a year</b> at risk${sel.got ? ` (<b style="color:#2251FF">${m(sel.got)} made safe</b>)` : ''}; <b style="color:#2251FF">${esc(sel.need[1])}</b>; ${sel.is.length} mission${sel.is.length === 1 ? '' : 's'}, ${sel.cs.length} lines to call.</div>
      ${al ? `<div style="padding:10px 0;border-top:1px solid #ECECEC"><div class="lab">YOUR ALPHA</div><div class="h" style="font-size:22px;color:#2251FF;margin:2px 0">${esc(String(al.value))}</div><div style="font-size:11.5px;color:#4D4D4D;line-height:1.35">${esc(al.label)}</div></div>` : ''}
      <div class="lab" style="margin:4px 0 2px">YOUR MISSIONS</div>${sel.is.length ? sel.is.map(x => `<div data-g-mis="${esc(x.id)}" style="display:flex;gap:9px;align-items:center;padding:8px 0;border-bottom:1px solid #F0F0F0;cursor:pointer"><span style="width:10px;height:10px;background:#D0021B;transform:rotate(45deg);border-radius:2px;flex:none"></span><div style="flex:1;line-height:1.25">${OQ[x.id] ? `<div style="font-size:10.5px;color:#D0021B;font-weight:600;letter-spacing:.03em">★ OPEN QUESTION · ${esc(OQ[x.id].toUpperCase())}</div>` : ''}<b style="font-weight:600;font-size:12.5px;color:#051C2C">${esc(cut(x.title, 34))}</b><div style="font-size:11.5px;color:#D0021B">${m(x.annual)} a year · ${x.cases.length} lines</div></div><span style="color:#2251FF">›</span></div>`).join('') : '<div style="font-size:12px;color:#4D4D4D;padding:6px 0">No costed gap on file for this seat yet; its calls are below.</div>'}
      ${sel.n === 'Human capital and IP' ? `<div class="lab" style="margin:8px 0 4px">CORE OCCUPATIONS TO FILL · ${OCC.length}</div><div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px">${OCC.map(o => `<span style="font-size:11px;border:1px solid #C9D6FF;background:#E8F1FD;color:#051C2C;border-radius:10px;padding:2px 7px">${esc(o.split(' — ')[0].split(' / ')[0])}</span>`).join('')}</div><div style="font-size:12px;color:#051C2C;line-height:1.4;margin-bottom:8px"><b style="color:#2251FF">Training and simulation</b> cut time to competence by 31% and the cost of closing the gap from C$420M to C$315M. <span data-go="training" style="color:#2251FF;cursor:pointer;font-weight:600">Open training and simulation ›</span></div>` : ''}
      <div data-seat-tile="${esc(sel.n)}" style="cursor:pointer;margin:6px 0 14px;background:#051C2C;color:#fff;border-radius:20px;padding:9px 14px;text-align:center;font-weight:600;font-size:13px">Play as this seat ›</div>`
      : `<div class="lab" style="margin-bottom:4px">START HERE</div><div class="h" style="font-size:17px;line-height:1.3">Pick the seat closest to your job.</div><div style="font-size:12.5px;color:#4D4D4D;margin:6px 0 14px;line-height:1.4">Each seat sees its own gaps, money at risk and the calls only it can make. Bigger circles carry more at risk.</div>`;
    const mv = moves.map(r => `<div data-case="${esc(r.l.id)}" style="display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #F0F0F0;cursor:pointer"><span style="width:9px;height:9px;border-radius:50%;background:${C[r.l.k] || C.un};flex:none"></span><div style="flex:1;line-height:1.25"><b style="font-weight:600;font-size:12.5px;color:#051C2C">${esc(cut(r.l.n.replace(/ \(.*\)/, ''), 28))}</b><div style="font-size:11.5px;color:#4D4D4D">${esc(r.call[0])} · ${m(r.annual)} a year</div></div><span style="color:#2251FF">›</span></div>`).join('');
    const html = `${topbar('Home')}
  <div style="position:absolute;left:0;top:52px;width:262px;bottom:26px;border-right:1px solid #D9D9D9;padding:16px 18px;overflow:auto">
   <div class="lab" style="margin-bottom:6px">WHY THIS MATTERS TO CANADA AND MIDDLE POWERS</div>
   <div class="h" style="font-size:26px;line-height:1;color:#2251FF">24%</div>
   <div style="font-size:13px;line-height:1.4;margin:4px 0 8px;color:#051C2C">of Canadian output, <b>C$826B a year and 5.1 million jobs</b>, rests on services from orbit. Losing them costs an expected <b style="color:#D0021B">C$2.4B a year</b>.</div>
   <div style="font-family:Newsreader,Georgia,serif;font-size:14px;line-height:1.45;color:#051C2C;padding-top:10px;border-top:1px solid #ECECEC">“Sovereign launch means Canada can replace damaged or threatened systems on our own terms and on our own timelines.”</div>
   <div style="font-size:11px;color:#4D4D4D;margin:4px 0 14px">The Hon. David J. McGuinty, Minister of National Defence, SpaceBound 2026</div>
   ${typeof rfiRadial === 'function' ? rfiRadial(done) : ''}
   <div class="lab" style="margin-bottom:6px;padding-top:12px;border-top:1px solid #ECECEC">HOW TO PLAY</div>
   <div data-g-tour="1" style="cursor:pointer;margin:2px 0 12px;background:#2251FF;color:#fff;border-radius:18px;padding:8px 12px;text-align:center;font-weight:600;font-size:13px">Play your first mission: a turbopump order ›</div>
   ${[['1', 'Pick your seat', 'the role closest to your job'], ['2', 'Take a mission', 'each gap on the path is a mission'], ['3', 'Make the call', 'build, partner or buy; your alpha and the clock move'], ['4', 'Automate it', 'turn the call into a rule so it never waits again']].map(x => `<div style="display:flex;gap:10px;margin-bottom:9px"><span style="width:22px;height:22px;border-radius:50%;background:#2251FF;color:#fff;font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:center;flex:none">${x[0]}</span><div style="line-height:1.3"><b style="font-weight:600;font-size:13px;color:#051C2C">${x[1]}</b><div style="font-size:11.5px;color:#4D4D4D">${x[2]}</div></div></div>`).join('')}
   <div style="font-size:10.5px;color:#9A9A9A;margin-top:10px;line-height:1.35">Canadian Space Agency, State of the Canadian Space Sector (2024 data); Element Ventures (Canada) Ltd. outage model v0.3, 19 Dec 2026. People short: EV workforce model, hiring gap to 2035. Capital: medium-launch capital model, 19 Dec 2026. Jobs: EV workforce model to 2035; occupations: workforce E-File accreditation map; simulation: interim report v0.3. Awards shift: federal contracts, Pharos view.</div>
  </div>
  <div style="position:absolute;left:262px;top:52px;width:${W}px;bottom:26px">
   <div style="padding:14px 22px 0"><div class="h" style="font-size:21px;line-height:1.2">The objective: a Canadian medium-lift vehicle launches the ESCP-P satellite by 2030, with 70% Canadian content.</div>
   <div style="font-size:13px;color:#4D4D4D;margin-top:3px">Pick a seat and clear its gaps; people, parts, capital, rules and partners all have to come together. ${all.length} gaps hold back ${m(tot)} a year on costed supply lines. Agents cleared ${E.cleared} lines and left ${E.person} calls for a person. <b style="color:#D0021B">★</b> marks the five standing open questions, each on its seat.</div></div>
   <svg width="${W}" height="${H}" style="position:absolute;left:0;top:62px">${g}</svg>
  </div>
  <div style="position:absolute;right:0;top:52px;width:278px;bottom:26px;border-left:1px solid #D9D9D9;padding:16px 18px;overflow:auto">
   <div class="lab" style="margin-bottom:4px">FIND YOUR ORGANIZATION</div>
   <input id="g-find" placeholder="Type your organization's name" autocomplete="off" style="width:100%;box-sizing:border-box;border:1px solid #2251FF;border-radius:18px;padding:8px 12px;font:inherit;font-size:13px;outline:none">
   <div id="g-find-r" style="margin:4px 0 12px;font-size:12.5px"></div>${right}
   ${!sel && typeof clockHTML === 'function' ? clockHTML(done) + '<div style="height:12px"></div>' : ''}<div class="lab" style="margin-bottom:2px">${sel ? 'YOUR NEXT MOVES' : 'BIGGEST MOVES ON THE BOARD'}</div>${mv}${sel && typeof clockHTML === 'function' ? clockHTML(done) : ''}
   <div style="margin-top:14px;font-size:12.5px;line-height:1.9"><span data-go="path" style="color:#2251FF;cursor:pointer">See the whole path to orbit ›</span><br><span data-g-rec="mlv" style="color:#2251FF;cursor:pointer">Open the medium-lift vehicle, part by part ›</span><br><span data-g-rec="escpp" style="color:#2251FF;cursor:pointer">Open the ESCP-P satellite, part by part ›</span><br><span data-go="macro" style="color:#2251FF;cursor:pointer">All instances, macro view ›</span></div>
  </div>
  ${foot(1, 'Home', 'Annex A: decision support, role-based views')}`;
    window.LIVE = 0; return html;
  }
  HOOKS.push((ev, q) => {
    if (cur()[0] !== 'home') return false;
    let n;
    if ((n = q('[data-g-seat]'))) { const s = n.dataset.gSeat; window.SEAT = s; if (GAME.seat === s) { const r = { 'Operations and supply chain': 'ops', 'Capital and commercial': 'cfo', 'Trade and cooperation': 'trade', 'Governance and project management': 'stake' }[s]; if (r) { go(r); return true; } ISS.seat = s; ISS.sel = null; go('issues'); return true; } GAME.seat = s; render(); return true; }
    if ((n = q('[data-g-mis]'))) { ISS.sel = n.dataset.gMis; ISS.seat = GAME.seat; go('issues'); return true; }
    if ((n = q('[data-g-tour]'))) { HOME.sel = 'bn:hot-section-metal-am'; go('path'); setTimeout(() => toast('Mission 1: the turbopump hot section has no qualified Canadian maker. Open a dependency, investigate, decide, then automate it with a rule.'), 300); return true; }
    if ((n = q('[data-g-org]'))) { OBJ.id = n.dataset.gOrg; go('object'); return true; }
    if ((n = q('[data-g-rec]'))) { REC.id = n.dataset.gRec; go('record'); return true; }
    return false;
  });
  // live search over organizations in the registry (companies, agencies, universities, associations)
  document.addEventListener('input', e => { if (e.target.id !== 'g-find') return; const v = e.target.value.trim().toLowerCase(), out = document.getElementById('g-find-r'); if (!out) return; if (v.length < 2) { out.innerHTML = ''; return; }
    const hit = REG.o.filter(o => (o.t === 'company' || o.t === 'facility') && o.n && o.n.toLowerCase().includes(v)).sort((a, b) => a.n.toLowerCase().indexOf(v) - b.n.toLowerCase().indexOf(v) || a.n.length - b.n.length).slice(0, 6);
    out.innerHTML = hit.length ? hit.map(o => `<div data-g-org="${esc(o.id)}" style="cursor:pointer;padding:6px 0;border-bottom:1px solid #F0F0F0;display:flex;gap:8px;align-items:center"><span style="width:9px;height:9px;border-radius:50%;background:${C[o.k] || C.un};flex:none"></span><span style="flex:1;color:#051C2C">${esc(o.n)}</span><span style="color:#2251FF">›</span></div>`).join('') : '<div style="color:#4D4D4D;padding:6px 0">Not on the register yet. Pick the seat closest to your job below.</div>'; });
  const hi = ROUTES.findIndex(r => r[0] === 'home');
  ROUTES.splice(hi + 1, 0, ['record', 'Medium-lift vehicle, part by part', ROUTES[hi][2]]);
  ROUTES[hi][2] = view;
})();
