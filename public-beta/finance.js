/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Finance: one screen in place of three (the investment case, the capital plan, the infrastructure case), with one set of assumptions above all of it.
// Three questions: what the market can pay for (market.js), who pays for the launch, and what an investor earns. State lives in INV, so a change made on one tab is the same on the other.
(function () {
  const INK = '#051C2C', SLATE = '#3E4A52', STOP = '#A61C28', WAIT = '#B07F2C', GO = '#1F7A5C', PALE = '#F4F2ED', S = window.INV;
  Object.assign(S, { v: 'market', over: 0 });
  const mm = v => v >= 995 ? 'C$' + (v / 1000).toFixed(1) + 'B' : 'C$' + Math.round(v) + 'M', r10 = v => v >= 995 ? mm(v) : 'C$' + Math.round(v / 10) * 10 + 'M', pc = v => Math.round(v * 100) + '%', sg = v => v ? (v > 0 ? '+' : '−') + Math.abs(Math.round(v * 100)) + '%' : 'as planned';
  // ---- the one set of assumptions. Those a tab does not use are dimmed there, never hidden
  const LV = [['share', 'Public share of the money', .2, .6, .05, pc, 'pay earn'], ['hurdle', 'Return investors need', .08, .25, .01, pc, 'earn'], ['flights', 'Flights signed a year', 0, 12, 1, v => v, 'earn'], ['price', 'Price a flight', 80, 220, 1, mm, 'earn'], ['over', 'Build cost', -.1, .5, .05, sg, 'pay earn']];
  const levers = () => LV.map(([k, n, a, b, st, f, on]) => { const u = on.includes(S.v); return `<label ${u ? '' : 'title="Does not change this tab"'} style="flex:1;min-width:0;font-size:12.5px;color:${SLATE};display:block;opacity:${u ? 1 : .45}"><span style="display:flex;justify-content:space-between;gap:6px;white-space:nowrap"><span>${n}</span><b data-inv-v="${k}" style="color:${INK};font-size:13.5px">${f(S[k])}</b></span><input type="range" data-inv="${k}" min="${a}" max="${b}" step="${st}" value="${S[k]}" aria-label="${n}" style="width:100%;margin:5px 0 0;height:22px"></label>`; }).join('');
  const TABS = [['market', 'What the market can pay'], ['site', 'Launch infrastructure'], ['pay', 'Who pays for the launch'], ['earn', 'What investors earn']];
  const btn = (a, t, gh) => `<span class="btn${gh ? ' gh' : ''}" ${a} role="button" tabindex="0" style="display:flex;justify-content:center;margin-top:10px">${t}</span>`;
  const mon = (t, d, b) => `<div style="padding-bottom:16px;margin-bottom:16px;border-bottom:1px solid #ECE9E1;color:${INK}"><div style="font-size:13px;color:${SLATE}">What to do on Monday</div><div class="h" style="font-size:20px;font-weight:700;line-height:1.25;margin:3px 0 8px">${t}</div><div style="font-size:14.5px;line-height:1.5">${d}</div>${b || ''}</div>`;
  const lab = t => `<div style="font-size:14.5px;font-weight:600;color:${INK};margin:18px 0 6px">${t}</div>`, line = (n, v, f, k) => `<div style="margin:8px 0;font-size:14px;color:${INK}"><div style="display:flex;justify-content:space-between"><span>${n}</span><b>${v}</b></div><div style="height:7px;background:#F4F2ED;border-radius:3px;margin-top:4px"><div style="width:${(100 * Math.max(0, Math.min(1, f))).toFixed(1)}%;height:7px;border-radius:3px;background:${k}"></div></div></div>`;
  window.FNC = { mon, btn }; // market.js uses the same words and buttons
  // ---- tab 2: who pays, on the same assumptions
  const leaf = (t, d, s, at) => ({ t, d, s, at });
  function pay(H) {
    const A = CAP, B = A.budgetX * (1 + S.over), r = FIN.model({ share: S.share, flights: S.flights, price: S.price, capx: 1 + S.over }), src = A.stack[String(+S.share.toFixed(1))], G = S.share * A.budgetX, pub = r.cib, priv = B - G, q = (src || A.stack['0.4']).src.filter(x => x[1] === 'private'), qt = q.reduce((a, x) => a + x[2], 0), part = k => priv * q[k][2] / qt, f = fidEval(), st = { Met: 'ready', 'In progress': 'way', Open: 'risk' };
    const gates = A.fid.map((n, i) => { const e = f[i] || {}; return leaf(n.replace('flights/yr', 'flights a year'), { Met: 'signed', 'In progress': 'started, not signed', Open: 'nobody has started it' }[e.status] || '', st[e.status] || 'open'); });
    return MATTER.tree({ t: mm(B) + ' to first orbit', i: 'money' }, [
      { t: 'The first yes', sub: `${mm(A.fidBudget)} by the end of 2027`, i: 'bolt', s: 'risk', L: A.fidLines.slice().sort((a, b) => b[1] - a[1]).slice(0, 3).map(l => leaf(l[0], `${mm(l[1])}, nobody named to pay it yet`, 'risk', 'data-gap-yes data-tr-yes')) },
      { t: 'Public money goes in first', sub: `${mm(G)}, ${pc(G / B)} of the total`, i: 'agency', s: 'way', L: [leaf('Government of Canada grants, paid on milestones', mm(G - pub), 'way'), leaf('Canada Infrastructure Bank loan, for the sites', mm(pub), 'way')] },
      { t: 'Private money follows', sub: `${mm(B - G)}, ${pc(1 - G / B)} of the total`, i: 'company', s: 'way', L: [leaf('Launch investors', mm(part(2)), 'way', 'data-fin-v="earn" data-sib'), leaf('Bank loans, for the sites', mm(part(1)), 'way'), leaf('An engine partner', mm(part(3)), 'way'), leaf('Site owners', mm(part(0)), 'way')] },
      { t: 'Before the final decision', sub: `${gates.filter(x => x.s === 'ready').length} of ${gates.length} signed`, i: 'rule', s: gates.some(x => x.s === 'risk') ? 'risk' : 'way', L: gates }], H - 38) + `<div style="height:36px;display:flex;align-items:center;padding:0 20px">${MATTER.key()}</div>`;
  }
  const paySide = () => mon(`Name who commits the first ${mm(CAP.fidBudget)}`, 'It pays for the engine licence, the design and the first test hardware. Nothing else starts without it.', btn('data-gap-yes data-tr-yes', 'See who can say yes') + btn('data-cp-propose', 'Propose it', 1))
    + lab('The pad lease is not build money') + `<div style="font-size:14px;line-height:1.5;color:${INK}">National Defence’s C$200M for the Nova Scotia pad is ten years of rent, C$20M a year. It counts as signed income for the sites, not as money towards the build.</div>`
    + lab('If it costs more') + `<div style="font-size:14px;line-height:1.5;color:${INK}">Half of our simulated programmes cost ${mm(CAP.pct[1])} or more, and one in ten costs ${mm(CAP.pct[2])} or more. Move the build cost above to see who carries it.</div>`
    + `<div data-keep style="font-size:12.5px;line-height:1.5;color:${SLATE};margin-top:18px;border-top:1px solid #ECE9E1;padding-top:12px">Our model at 21 Dec 2026. No funder has agreed to these amounts.</div>`;
  // ---- the screen
  function view() {
    const H = (parseFloat(scr.style.height) || 900) - 52 - 58 - 66 - 26, W = 1010; if (!TABS.some(t => t[0] === S.v)) S.v = 'market'; window.LIVE = 1;
    const tabs = TABS.map(([k, t]) => `<span data-fin-v="${k}" data-sib role="button" tabindex="0" aria-pressed="${S.v === k}" class="pill" style="cursor:pointer;padding:8px 14px;border-radius:18px;font-size:14px;font-weight:600;border:1px solid ${S.v === k ? INK : '#DAD5C8'};background:${S.v === k ? '#E2DED3' : '#fff'};color:${INK}">${t}</span>`).join('');
    const Z = S.v === 'site', M = S.v === 'market' || Z, E = S.v === 'earn' ? INV.parts(W, H) : null, body = M ? '' : S.v === 'pay' ? pay(H) : E.body, side = M ? '' : S.v === 'pay' ? paySide() : E.side;
    const o = `${topbar('Impact', 'Capital and commercial')}
    <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:10px;padding:0 20px;border-bottom:1px solid #DAD5C8">${tabs}<span style="flex:1"></span>${Z ? LSI.clear() : M ? MKT.clear() : E ? E.top : ''}</div>
    ${Z ? LSI.panes() : M ? MKT.panes(H) : `<div data-fin-set style="position:absolute;left:0;right:0;top:110px;height:66px;box-sizing:border-box;display:flex;gap:26px;padding:12px 20px 0;border-bottom:1px solid #ECE9E1;background:${PALE}">${levers()}<span data-inv-reset role="button" tabindex="0" style="cursor:pointer;align-self:center;font-size:13px;font-weight:600;color:${INK};margin-top:-8px">Reset</span></div>
    <div class="pane" style="left:0;top:176px;width:${W}px;bottom:26px;overflow:hidden" id="fin-b">${body}</div>
    <div class="pane vr" data-keep style="left:${W}px;top:176px;width:430px;bottom:26px;overflow:auto"><div id="inv-out" style="padding:16px 20px">${side}</div></div>`}
    ${foot(0, 'Finance', 'RFI 2.2(d) likelihood, impact and scenarios, Annex A Q10 dashboards by role, Q12 predictive analytics')}`; window.LIVE = 0; return o;
  }
  const live = () => { const b = document.getElementById('fin-b'), s = document.getElementById('inv-out'); if (!b || !s) return; const H = b.clientHeight; if (S.v === 'pay') { b.innerHTML = pay(H); s.innerHTML = paySide(); } else { const E = INV.parts(1010, H); b.innerHTML = E.body; s.innerHTML = E.side; } };
  let raf = 0; document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.inv; if (!k) return; S[k] = +(+e.target.value).toFixed(3); const l = LV.find(x => x[0] === k), b = document.querySelector(`[data-inv-v="${k}"]`); if (b) b.textContent = l ? l[5](S[k]) : mm(S[k]); cancelAnimationFrame(raf); raf = requestAnimationFrame(live); });
  const R = ROUTES.find(r => r[0] === 'cfo'); R[1] = 'Finance'; R[2] = view; ROUTES.find(r => r[0] === 'capital')[2] = view;
  HOOKS.unshift((ev, q) => { const n = q('[data-fin-v]'); if (!n) return false; S.v = n.dataset.finV; if (cur()[0] === 'cfo') render(); else go('cfo'); return true; });
})();
