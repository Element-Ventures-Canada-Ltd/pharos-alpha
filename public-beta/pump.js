/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// The turbopump, taken apart: the whole reference model on one screen, what flows in and out, who controls each part, and the part to act on first.
// The model is TP-MLV-REF, our own notional reference in the Merlin class. What is said about Merlin itself is public record, with its source.
(function () {
  const INK = '#051C2C', SLATE = '#3E4A52', K = l => SGN.line(l), BG = { none: 'background:#A9B2BA;outline:1px dashed #5C6A72;outline-offset:1px' };
  const WHO = { ca: 'Canadian source', al: 'Allied source', us: 'US-controlled source', of: 'Other foreign source', un: 'No source named yet' }, name = l => l.n.replace(/ \(.*/, '');
  const LINK = (t, u) => `<a href="${u}" target="_blank" rel="noopener" style="color:${INK};font-weight:600">${t}</a>`;
  const parts = () => ENG.lines.filter(l => l.id.startsWith('mlv-1.1.1.1.') && l.l), bad = l => l.k !== 'ca';
  const sub = t => `<div style="font-size:15px;font-weight:700;margin:20px 0 4px">${t}</div>`, row = (k, t) => `<div style="padding:8px 0;border-top:1px solid #ECE9E1;font-size:14px;line-height:1.45">${k ? `<span style="display:block;font-size:12.5px;font-weight:600;color:${SLATE}">${k}</span>` : ''}${t}</div>`;
  const swatch = k => `<span style="flex:none;display:inline-block;box-sizing:border-box;width:12px;height:12px;${BG[k] || SGN.css(k)}"></span>`;
  const months = l => { const L = LEAD.by[l.id]; return L ? Math.max(1, Math.round(L.base || L.lead)) : 0; };
  function side(P) {
    const l = P.find(x => x.id === OPS.line) || P[0], sp = SPEC.of(l), o = window.optsOf ? optsOf(l) : [], m = months(l), pickd = o.find(x => (x.k === 'ca' || x.k === 'al') && x.how !== 'nearest'), mk = pickd ? esc(optName(pickd)) : '';
    const say = bad(l) ? (mk ? `Ask ${mk} for a price and a delivery time` : 'Find a maker, in Canada or in an allied country') : 'Get a second quote, so one maker cannot stop the engine';
    return `<div style="font-size:12.5px;font-weight:600;color:${SLATE}">What to do on Monday</div><div class="h" style="font-size:21px;font-weight:700;line-height:1.25;margin:3px 0 12px">${say}</div>
      ${row('For which part', `<b>${esc(name(l))}</b>. ${sp[0] ? esc(sp[0][0]) : ''}`)}
      ${row('The decision', `<span style="display:flex;align-items:center;gap:8px">${swatch(K(l))}<b style="color:${SGN[K(l)][2]}">${SGN[K(l)][3]}</b></span>${esc(DECIDE.why(ENG.runs.find(r => r.l.id === l.id) || { l, rs: [] }))}.`)}
      ${row('Who controls the source', WHO[l.k])}
      ${bad(l) && mk ? row('Why them', pickd.how === 'inferred' ? `${pickd.k === 'ca' ? 'Canadian' : 'Allied'}-controlled. That they could make this part is our inference, not a supply agreement.` : `${pickd.k === 'ca' ? 'Canadian' : 'Allied'}-controlled, and listed as a candidate in our reference model. No supply agreement is on record.`) : ''}
      ${row('If it waits', `${m ? `It takes about ${m} months to make. ` : ''}${ENG.fmt(l.m)} of parts a flight, modelled, and the pump cannot fly without it.`)}
      <span class="btn" data-case="${esc(l.id)}" role="button" tabindex="0" style="display:flex;justify-content:center;margin-top:10px">Open the decision</span>
      ${sub('How it compares with Merlin')}
      ${row('', `Same class. Merlin burns kerosene and liquid oxygen, with one shaft driving both pumps and a gas generator to spin it (${LINK('Wikipedia', 'https://en.wikipedia.org/wiki/SpaceX_Merlin')}). Ours is laid out the same way, with methane as the first choice of fuel.`)}
      ${row('', `SpaceX did not start alone. Barber-Nichols, in Colorado, made the first Merlin turbopumps from 2002 (${LINK('Barber-Nichols', 'https://barber-nichols.com/turbopumps-supplied-by-barber-nichols-power-falcon-9-into-orbit/')}).`)}
      ${row('', 'Who makes the bearings and seals in a Merlin today is not public. Those are the same parts Canada has to buy abroad.')}`;
  }
  function list(P) {
    const mx = Math.max(...P.map(l => l.m)), L = P.slice().sort((a, b) => SGN.RK[K(a)] - SGN.RK[K(b)] || b.m - a.m);
    return `<div style="display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline;margin-bottom:6px"><b style="font-size:16px">Every part, by what it costs in one flight</b><span style="font-size:13px;color:${SLATE}">Modelled, in Canadian dollars. Parts at stop come first, then those that need attention.</span></div>
      <div data-pump-list style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:0 34px">${L.map(l => `<div data-tp-pick="${esc(l.id)}" role="button" tabindex="0" style="cursor:pointer;padding:7px 0;border-top:1px solid #ECE9E1;${l.id === OPS.line ? 'background:#F4F2ED' : ''}"><div style="display:flex;gap:10px;justify-content:space-between;font-size:14px;line-height:1.35"><span style="font-weight:${l.id === OPS.line ? 700 : 500}">${esc(name(l))}</span><b style="flex:none">${ENG.fmt(l.m)}</b></div><div style="display:flex;align-items:center;gap:8px;margin-top:3px"><span style="flex:1;height:8px"><span style="display:block;height:8px;border-radius:2px;width:${(100 * l.m / mx).toFixed(1)}%;box-sizing:border-box;${SGN.css(K(l))}"></span></span><span style="flex:none;font-size:12.5px;color:${SGN[K(l)][2]}">${SGN[K(l)][3]}</span></div></div>`).join('')}</div>`;
  }
  function view() {
    if (!ENG.byId[OPS.line] || !OPS.line.startsWith('mlv-1.1.1.1.')) OPS.line = 'mlv-1.1.1.1.8';
    const P = parts(), H = (parseFloat(scr.style.height) || 900), ph = PHONE(), h3 = ph ? 380 : Math.max(420, H - 312), pill = (a, t) => `<span class="pill" ${a} role="button" tabindex="0" style="cursor:pointer;color:${INK};font-weight:600">${t}</span>`;
    window.LIVE = 1;
    const at = k => P.filter(l => K(l) === k).length, key = SGN.ALL.filter(at).map(k => [k, `${SGN[k][3]}, ${at(k)}`]).map(k => `<span style="display:flex;align-items:center;gap:6px">${swatch(k[0])}${k[1]}</span>`).join(''), ar = (c, t) => `<span style="display:flex;align-items:center;gap:6px"><b style="color:${c};font-size:15px;line-height:1">→</b>${t}</span>`;
    const flows = ph ? `<div data-pump-flows style="display:grid;gap:5px;padding:8px 16px;font-size:13.5px">${['Liquid oxygen in, from its tank', 'Fuel in, from its tank', 'Hot gas in, to spin the turbine', 'Purge gas in, keeps the two apart', 'Oxygen out, to the engine', 'Fuel out, to the engine', 'Spent gas out, overboard', 'Seal leakage out, overboard'].map((t, i) => `<div style="display:flex;gap:9px;align-items:center"><span style="flex:none;width:20px;height:20px;border-radius:10px;background:${i < 4 ? INK : '#2251FF'};color:#fff;font-size:12px;font-weight:700;line-height:20px;text-align:center">${i + 1}</span>${t}</div>`).join('')}</div>` : '';
    const o = `${topbar('The turbopump')}
    <div class="pane" data-keep style="left:0;top:52px;width:1010px;bottom:26px;overflow:auto;color:${INK}"><div style="padding:16px 20px 4px"><div class="h" style="font-size:22px;font-weight:700;line-height:1.25">${at('go') ? `${at('go')} of` : 'None of'} the turbopump’s ${P.length} parts can go today: ${[at('stop') && `${at('stop')} ${at('stop') === 1 ? 'is' : 'are'} at stop`, at('wait') && `${at('wait')} need attention`, at('none') && `${at('none')} are not known`].filter(Boolean).join(', ')}</div><div style="font-size:14px;line-height:1.45;color:${SLATE};margin-top:4px">It is the pump that feeds the engine. This is a Merlin-class pump, our own reference model and not a design. Pick a part to see what to do about it.</div></div>
      <div style="display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:8px 20px">${pill('data-tp-cut', TP3.cut ? 'Show it whole' : 'Cut it open')}${pill('data-tp-home', 'Reset the view')}<label style="font-size:13px;color:${SLATE};display:flex;align-items:center;gap:8px">Take it apart <input id="tp3-x" type="range" min="0" max="100" value="${Math.round(TP3.t * 100)}" style="width:150px"></label>${ph ? '' : `<span style="font-size:13px;color:${SLATE}">Drag to turn it</span>`}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px 18px;padding:2px 20px 10px;font-size:13px;color:${INK}">${key}${ph ? '' : ar(INK, 'flows in') + ar('#2251FF', 'flows out')}<span style="color:${SLATE}">Colour is the decision: the worst of who controls it, whether it can be supplied, and timing.</span></div>
      ${TP3.off ? `<div style="padding:14px 20px;font-size:14px">This browser cannot draw the model in 3D. Every part is listed below.</div>` : `<div id="tp3" data-tp-big="1" data-ph-fixed style="position:relative;height:${h3}px;border-top:1px solid #ECE9E1;border-bottom:1px solid #ECE9E1"></div>`}${flows}
      ${ph ? '' : `<div style="padding:14px 20px 24px">${list(P)}</div>`}</div>
    <div class="pane vr" data-keep style="left:1010px;top:52px;width:430px;bottom:26px;overflow:auto"><div style="padding:16px 20px;color:${INK}">${side(P)}${ph ? `<div style="margin-top:26px">${list(P)}</div>` : ''}</div></div>
    ${foot(0, 'The turbopump, part by part', 'RFI 2.2(b) multi-tier mapping by item, Annex A Q4 mapping by item')}`;
    window.LIVE = 0; return o;
  }
  ROUTES.push(['pump', 'The turbopump', view]); DO.pump = 'Click a part, then open its decision';
  window.pumpLink = t => `<span data-go="pump" role="button" tabindex="0" style="cursor:pointer;font-weight:600;text-decoration:underline;text-underline-offset:3px;color:${INK}">${t || 'See the whole pump in 3D'} ›</span>`;
})();
