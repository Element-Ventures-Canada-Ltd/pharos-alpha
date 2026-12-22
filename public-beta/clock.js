/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Home game board: milestone clock (from interim report v0.3 turbopump clock) and RFI radial scoreboard. Public Beta 1.0
(function () {
  // milestones to the 2030 attempt; each waits on the gaps named (issue ids). Dates: interim report v0.3; attempt and odds: capital model.
  const MS = [
    ['Gas-generator hot-fire', 2026.96, []],
    ['Prototype turbopump', 2027.99, ['bn:cryogenic-bearings', 'bn:turbopump-seals', 'bn:turbopump-design-and-test']],
    ['Engine with turbopump', 2028.25, ['bn:hot-section-metal-am', 'bn:powders-and-forgings']],
    ['Suborbital test flight', 2028.5, ['bn:hot-section-metal-am', 'bn:engine-test']],
    ['Test stand above 1 MN', 2028.99, ['bn:engine-test']],
    ['Crews trained (engineers start 48 months ahead), launch licence', 2029.9, ['bn:skilled-workforce', 'bn:export-control-flow-down', 'bn:ownership-blind-spot']],
    ['Flight to medium Earth orbit carrying ESCP-P', 2030.83, ['gov:fid', 'bn:capital-to-first-launch']]];
  const ym = y => { const yr = Math.floor(y), mo = Math.min(11, Math.round((y - yr) * 12)); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mo] + ' ' + yr; };
  // slip: each open mission pushes its milestone by up to 6 months, in proportion to the money still at risk on it
  // the same clock for the picture on Home: [short name, planned, waits on, seat]. The investment decision date comes from the capital model's stages
  const SQ = { S: 'Science and engineering', O: 'Operations and supply chain', H: 'Human capital and IP', L: 'Legal and regulatory', C: 'Capital and commercial', G: 'Governance and project management' };
  const HM = [['Gas-generator test', MS[0][1], [], SQ.S], ['Investment decision', 2027.95, ['gov:fid', 'bn:capital-to-first-launch'], SQ.C], ['First turbopump', MS[1][1], MS[1][2], SQ.S], ['Engine with turbopump', MS[2][1], MS[2][2], SQ.O], ['Suborbital flight', MS[3][1], MS[3][2], SQ.G], ['Large test stand', MS[4][1], MS[4][2], SQ.S], ['Crews trained', MS[5][1], ['bn:skilled-workforce'], SQ.H], ['Launch licence', MS[5][1], ['bn:export-control-flow-down', 'bn:ownership-blind-spot'], SQ.L], ['Orbit', MS[6][1], MS[6][2], null]];
  window.CLOCK = { ym, rows: function (done) {
    const I = {}; issuesAll().forEach(i => { const tot = i.cases.reduce((a, r) => a + r.annual, 0) || 1, got = i.cases.filter(r => done.has(r.l.id)).reduce((a, r) => a + r.annual, 0); I[i.id] = { id: i.id, t: i.title, i, left: Math.max(0, 1 - got / tot) }; });
    let carry = 0;
    return HM.map(m => { const own = m[2].reduce((a, id) => Math.max(a, I[id] ? 6 * I[id].left : 0), 0) / 12; carry = Math.max(carry, own); return { n: m[0], seat: m[3], plan: m[1], d: m[1] + carry, late: Math.round(carry * 12), on: m[2].map(id => I[id]).filter(x => x && x.left > .02) }; });
  } };
  // RFI radial: a spoke for every Annex A line (length = how complete) and every Annex B family (fills as your decisions clear its lines)
  window.rfiRadial = function (done, mini) {
    const A = (typeof RFI_A !== 'undefined' ? RFI_A : []), B = (typeof RFI_B !== 'undefined' ? RFI_B : []), SA = { Built: 1, Partial: 0.6, Gap: 0.25, 'Not testable': 0.12 };
    const fam = {}; ENG.cases.forEach(r => r.rs.forEach(x => { const f = x.fam; if (!f) return; fam[f] = fam[f] || { t: 0, g: 0 }; fam[f].t += r.annual; if (done.has(r.l.id)) fam[f].g += r.annual; }));
    const S = 176, c = S / 2, r0 = 20, r1 = 80; let g = '';
    const all = A.map(a => ['A', a[0] + ' ' + a[3], SA[a[4]] || 0.1, a[4]]).concat(B.map(b => { const f = Object.keys(fam).find(k => k.toLowerCase().startsWith(b[1].toLowerCase().slice(0, 6))); const p = f && fam[f].t ? fam[f].g / fam[f].t : 0; return ['B', b[0], b[2] === 'Some' ? 0.35 + 0.65 * p : 0.12, f ? Math.round(p * 100) + '% of its at-risk money cleared by your calls' : 'no lines on file']; }));
    all.forEach((s, k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / all.length, x = c + (r0 + (r1 - r0) * s[2]) * Math.cos(a), y = c + (r0 + (r1 - r0) * s[2]) * Math.sin(a), xe = c + r1 * Math.cos(a), ye = c + r1 * Math.sin(a);
      g += `<line x1="${c + r0 * Math.cos(a)}" y1="${c + r0 * Math.sin(a)}" x2="${xe}" y2="${ye}" stroke="#ECECEC" stroke-width="2"/><line x1="${c + r0 * Math.cos(a)}" y1="${c + r0 * Math.sin(a)}" x2="${x}" y2="${y}" stroke="${s[0] === 'A' ? '#8FB0FF' : '#C9D6FF'}" stroke-width="2.4" stroke-linecap="round"><title>${esc(s[1])}: ${esc(s[3])}</title></line>`; });
    const score = Math.round(100 * all.reduce((a, s) => a + s[2], 0) / Math.max(1, all.length));
    g += `<circle cx="${c}" cy="${c}" r="${r0 - 2}" fill="#C9D6FF"/><text x="${c}" y="${c + 5}" text-anchor="middle" font-size="14" font-weight="600" fill="#051C2C">${score}</text>`;
    if (mini) return `<div data-score data-go="rfi" role="button" tabindex="0" style="cursor:pointer;display:flex;gap:20px;align-items:center;padding-top:22px;border-top:1px solid #ECECEC"><svg viewBox="0 0 ${S} ${S}" width="116" height="116" style="flex:none">${g}</svg><div style="line-height:1.35"><div class="lab" style="margin-bottom:4px">SCORE</div><b style="font-size:15px;font-weight:600;color:#051C2C">${score} of 100</b><div style="font-size:12px;color:#4D4D4D;margin-top:3px">against what National Defence asked for. Our own reading.</div></div></div>`;
    return `<div class="lab" style="margin:14px 0 2px;padding-top:12px;border-top:1px solid #ECECEC">SCORE · CANADA DND RFI</div>
      <div data-go="rfi" style="cursor:pointer;display:flex;justify-content:center"><svg width="${S}" height="${S}">${g}</svg></div>
      <div data-keep style="font-size:11.5px;color:#4D4D4D;line-height:1.35">DND RFI is the Department of National Defence’s request for information from industry across Canada on a supply chain control tower. This is our build.<br><b style="color:#051C2C">Water blue</b>: ${A.length} things it asks for. <span style="color:#051C2C">Pale blue</span>: ${B.length} kinds of risk. The score is our own reading.</div>`;
  };
})();
