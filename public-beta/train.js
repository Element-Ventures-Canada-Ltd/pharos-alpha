/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Training and simulation: sub-workflow of the Human capital seat. Occupations -> the bottleneck they staff -> the objective.
// Built from the open workforce E-File dataset (train_data.js). Public Beta 1.0
window.TRN = window.TRN || { sel: null, hired: [] }; TRN.hired = TRN.hired || [];
(function () {
  const RC = { present: ['#2251FF', 'training route in place'], thin: ['#E0697B', 'thin route'], unverified: ['#B3B3B3', 'route not yet checked'], none: ['#D0021B', 'no route'] };
  // which narrow point each occupation staffs (keyword reading; Pharos view)
  function staffs(o) { const s = o.toLowerCase();
    if (/additive|ndt|quality|weld|composite/.test(s)) return ['bn:hot-section-metal-am', 'Hot-section manufacturing'];
    if (/test|instrumentation|range|propellant|ground support/.test(s)) return ['bn:engine-test', 'Large engine test'];
    if (/propulsion|engine/.test(s)) return ['bn:turbopump-design-and-test', 'Turbopump design and integration'];
    if (/cyber/.test(s)) return ['bn:export-control-flow-down', 'Export control and security'];
    return ['bn:skilled-workforce', 'Integration and flight operations']; }
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
  function view() {
    window.LIVE = 1;
    const M = TRD.m.slice().sort((a, b) => b[2] - a[2]), tot = M.reduce((a, m) => a + m[2], 0), crit = M.filter(m => m[4]).length;
    const sel = M.find(m => m[0] === TRN.sel) || M[0];
    const W = 900, H = 720, XO = 190, XB = 520, XG = 790, dy = (H - 60) / M.length, mx = Math.max(...M.map(m => m[2]));
    const B = []; M.forEach(m => { const b = staffs(m[1]); let e = B.find(x => x[0] === b[0]); if (!e) B.push(e = [b[0], b[1], 0, 0]); e[2] += m[2]; e[3]++; });
    const by = {}; B.forEach((b, k) => by[b[0]] = 90 + k * (H - 180) / Math.max(1, B.length - 1));
    let g = `<style>@keyframes tfl{to{stroke-dashoffset:-24}}.tfl{stroke-dasharray:6 6;animation:tfl 1.2s linear infinite}</style>`;
    M.forEach((m, k) => { const y = 34 + k * dy, b = staffs(m[1])[0], on = m === sel; m.y = y;
      g += `<path d="M${XO + 10} ${y} C ${XO + 160} ${y}, ${XB - 160} ${by[b]}, ${XB - 14} ${by[b]}" fill="none" stroke="${on ? '#2251FF' : RC[m[3]][0]}" stroke-width="${0.8 + 4 * m[2] / mx}" opacity="${on ? .9 : .35}" class="${on ? 'tfl' : ''}"/>`; });
    B.forEach(b => { const y = by[b[0]]; g += `${L(XB + 14, y, XG - 40, H / 2)}<g data-t-iss="${b[0]}" style="cursor:pointer"><rect x="${XB - 9}" y="${y - 9}" width="18" height="18" rx="3" transform="rotate(45 ${XB} ${y})" fill="#D0021B"/><text x="${XB + 18}" y="${y - 4}" font-size="12.5" font-weight="600" fill="#051C2C">${esc(b[1])}</text><text x="${XB + 18}" y="${y + 12}" font-size="11.5" fill="#4D4D4D">${b[2]} people · ${b[3]} occupations</text></g>`; });
    g += `<g data-go="home" style="cursor:pointer"><circle cx="${XG}" cy="${H / 2}" r="46" fill="#fff" stroke="#051C2C" stroke-width="2"/><text x="${XG}" y="${H / 2 - 4}" text-anchor="middle" font-size="12" font-weight="600" fill="#051C2C">MLV launches</text><text x="${XG}" y="${H / 2 + 12}" text-anchor="middle" font-size="12" font-weight="600" fill="#051C2C">ESCP-P, 2030</text></g>`;
    M.forEach(m => { const r = 4 + 7 * Math.sqrt(m[2] / mx), on = m === sel;
      g += `<g data-t-occ="${m[0]}" style="cursor:pointer"><circle cx="${XO}" cy="${m.y}" r="${r + (on ? 3 : 0)}" fill="${RC[m[3]][0]}" stroke="${on ? '#051C2C' : '#fff'}" stroke-width="${on ? 2 : 1}"/><text x="${XO - r - 8}" y="${m.y + 4}" text-anchor="end" font-size="12" font-weight="${on ? 600 : 400}" fill="#051C2C">${esc(cut(m[1].split(' — ')[0], 26))}${m[4] ? ' ★' : ''}</text><text x="${XO + r + 6}" y="${m.y + 4}" font-size="11" fill="#4D4D4D">${m[2]}</text></g>`; });
    const lg = Object.keys(RC).map(k => `<span style="display:inline-flex;align-items:center;gap:5px;margin-right:12px"><span style="width:9px;height:9px;border-radius:50%;background:${RC[k][0]}"></span>${RC[k][1]}</span>`).join('');
    const html = `${topbar('Home', 'Human capital and IP')}
  <div style="position:absolute;left:0;top:52px;width:262px;bottom:26px;border-right:1px solid #D9D9D9;padding:16px 18px;overflow:auto">
   <div class="lab" style="margin-bottom:6px">HUMAN CAPITAL · TRAINING AND SIMULATION</div>
   <div class="h" style="font-size:26px;line-height:1;color:#2251FF">31%</div>
   <div style="font-size:13px;line-height:1.4;margin:4px 0 10px;color:#051C2C">less time to competence when half of training runs in accredited simulation. The cost of closing the 2035 gap falls from <b>C$420M to C$315M</b>.</div>
   <div style="font-size:13px;line-height:1.4;color:#051C2C;padding-top:10px;border-top:1px solid #ECECEC"><b>${M.length} core occupations</b> carry an estimated <b style="color:#D0021B">${tot.toLocaleString()} people short</b> for two missions; <b>${crit}</b> are critical (★). Only ${M.filter(m => m[3] === 'present').length} has a training route in place.</div>
   <div style="font-size:13px;line-height:1.4;color:#051C2C;padding-top:10px;margin-top:10px;border-top:1px solid #ECECEC">Each occupation has an <b>E-File</b>: the competencies an assessor scores 0 to 3, the simulated scenarios that test them, and the credential it should earn.</div>
   <div style="font-size:10.5px;color:#9A9A9A;margin-top:12px;line-height:1.35">${esc(TRD.src)}. Simulation saving: Element Ventures (Canada) Ltd. interim report v0.3. Staffing links are the Pharos view.</div>
  </div>
  <div style="position:absolute;left:262px;top:52px;width:${W}px;bottom:26px">
   <div style="padding:14px 22px 0"><div class="h" style="font-size:20px;line-height:1.2">Who has to be trained, for which narrow point, to launch by 2030</div><div style="font-size:12px;color:#4D4D4D;margin-top:4px">${lg}</div></div>
   <svg width="${W}" height="${H}" style="position:absolute;left:0;top:58px">${g}</svg>
  </div>
  <div style="position:absolute;right:0;top:52px;width:278px;bottom:26px;border-left:1px solid #D9D9D9;padding:16px 18px;overflow:auto">
   <div class="lab" style="margin-bottom:4px">E-FILE${sel[4] ? ' · CRITICAL' : ''}</div><div class="h" style="font-size:17px;line-height:1.25">${esc(sel[1])}</div>
   <div style="font-size:12.5px;margin:6px 0 10px;color:#051C2C"><b style="color:#D0021B">${sel[2]} people short</b> · ${RC[sel[3]][1]} · credential ${esc(sel[5])}</div>
   <div style="font-size:12.5px;color:#4D4D4D;margin-bottom:10px">Staffs: <b style="color:#051C2C">${esc(staffs(sel[1])[1])}</b></div>
   <div class="lab" style="margin-bottom:4px">COMPETENCIES AN ASSESSOR SCORES 0-3</div>
   ${sel[7].map(c => `<div style="font-size:12.5px;padding:6px 0;border-bottom:1px solid #F0F0F0;color:#051C2C">${esc(c)}</div>`).join('')}
   <div class="lab" style="margin:12px 0 4px">SIMULATED SCENARIOS</div>
   ${sel[8].length ? sel[8].map(s => `<div style="font-size:12.5px;padding:6px 0;border-bottom:1px solid #F0F0F0;color:#051C2C">${esc(s[0])} <span style="color:#4D4D4D">· ${s[1]} min</span></div>`).join('') : '<div style="font-size:12px;color:#4D4D4D">No scenario written yet: the next one to build.</div>'}
   ${(() => { const h = TRN.hired.find(x => x[0] === sel[0]); return h ? `<div style="margin-top:14px;background:#EEF2FF;border-radius:10px;padding:10px 12px;font-size:12.5px;color:#051C2C"><b style="color:#2251FF">Recruited: ${h[1]} trainees</b> into the simulation route. ${sel[2] - h[1]} still short here. <span data-go="home" style="color:#2251FF;cursor:pointer">Back to the board ›</span></div>` : `<div data-t-hire="${esc(sel[0])}" style="cursor:pointer;margin-top:14px;background:#2251FF;color:#fff;border-radius:18px;padding:8px 12px;text-align:center;font-weight:600;font-size:13px">${TRN.mission ? 'Mission 1, step 2: ' : ''}Recruit ${Math.min(sel[2], Math.max(1, Math.round(sel[2] / 4)))} trainees ›</div><div style="font-size:11px;color:#4D4D4D;margin-top:4px">A quarter of the gap a year, trained on the scenarios above (31% faster to competence with simulation).</div>`; })()}
   <div data-seat-tile="Human capital and IP" style="cursor:pointer;margin-top:14px;color:#2251FF;font-size:12.5px">Open the Human capital issues ›</div>
  </div>
  ${foot(1, 'Training and simulation', 'Annex A: workforce and training')}`;
    window.LIVE = 0; return html;
  }
  HOOKS.push((ev, q) => {
    if (cur()[0] !== 'training') return false;
    let n;
    if ((n = q('[data-t-hire]'))) { const m = TRD.m.find(x => x[0] === n.dataset.tHire); if (m && !TRN.hired.find(x => x[0] === m[0])) TRN.hired.push([m[0], Math.min(m[2], Math.max(1, Math.round(m[2] / 4)))]); const was = TRN.mission; TRN.mission = 0; render(); toast(was ? 'Mission 1 complete: Operations placed the order and Human capital recruited the crew to make it. Seats move together; pick one for your next mission.' : 'Recruited into the training route. Written to this session only.'); return true; }
    if ((n = q('[data-t-occ]'))) { TRN.sel = n.dataset.tOcc; render(); return true; }
    if ((n = q('[data-t-iss]'))) { ISS.sel = n.dataset.tIss; go('issues'); return true; }
    return false;
  });
  ROUTES.splice(ROUTES.findIndex(r => r[0] === 'record') + 1, 0, ['training', 'Training and simulation', view]);
  // Black Sheep plant product opens its object (red-team memo linked from the Capital board)
  ROUTES.push(['cyber', 'Space cyber security', () => { OBJ.id = 'crew:CYB'; return objView(); }]);
  ROUTES.push(['blacksheep', 'Black Sheep plant', () => { OBJ.id = 'bn:black-sheep-plant-printed-turbopump-scenario'; return objView(); }]);
})();
