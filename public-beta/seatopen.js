/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// The centre follows the seat and the left panel together. Opening a section from the left panel, or changing seat, opens that section on the answer the seat needs.
// Previous and Next, and anything the person has picked since, are left alone.
(function () {
  const OP = 'Operations and supply chain', LG = 'Legal and regulatory', SC = 'Science and engineering', HC = 'Humans and Productivity', CA = 'Capital and commercial', TR8 = 'Trade and cooperation', GV = 'Governance and project management';
  const seat = () => { const s = window.SEAT; return s && !/^Macro view/.test(s) ? s : null; };
  const worst = f => { let b = null, v = 0; issuesAll().forEach(i => { if (!/^bn:/.test(i.id)) return; const t = i.cases.filter(f).reduce((a, c) => a + c.annual, 0); if (t > v) { v = t; b = i.id; } }); return b; }, has = (id, d) => issuesAll().some(i => i.id === id && i.cases.length) ? id : d;
  const NECK = { [SC]: () => has('bn:engine-test', worst(THR.MINE[SC])), [OP]: () => worst(c => c.seat === OP), [LG]: () => has('bn:export-control-flow-down', worst(THR.MINE[LG])), [HC]: () => has('bn:skilled-workforce', worst(THR.MINE[HC])), [TR8]: () => worst(c => c.l.k === 'us' || c.l.k === 'of') };
  const PROD = { [HC]: 'training', [LG]: 'legal', [SC]: 'science', [OP]: 'ops', [CA]: 'cfo', [TR8]: 'trade', [GV]: 'forecast' };
  const DEC = { [SC]: 'infra', [HC]: 'hum', [LG]: 'tech', [CA]: 'fin', [TR8]: 'foreign', [OP]: 'one' };
  // Galaxy always opens on the middle powers constellation, the same picture as Home
  const OPEN = {
    home: s => { GAME.seat = s; if (s) GAME.lvl = 'ca'; else if (rail) { GAME.lvl = 'mp'; GAME.mp = null; } },
    // opens on the National Defence request; changing seat inside another tab stays on that tab, and on a decision still waiting for approval
    watchtower: s => { const id = s && NECK[s] && NECK[s](), stay = window.__secR === 'watchtower' && WTB.mode !== 'rfi'; if (!stay) WTB.mode = 'rfi'; if (id && !(stay && WTB.rows.some(x => x.id === WTB.sel))) WTB.sel = id; },
    constellation: () => { CON.mode = 'mid'; CON.sel = null; Object.assign(WSC, { grp: null, c: null, p: null }); },
    products: () => { PRD.mode = 'all'; },
    cases: () => { TODO.d = null; if (window.CDS) Object.assign(CDS, { v: 'dash', f: null, k: 0, s: null }); },
    stake: () => { STK.c = null; STK.sel = null; STK.v = 'map'; },
    impact: () => { TOC.go(null); },
    sources: s => { ARC.v = s === LG || s === GV ? 'map' : 'flow'; } };
  window.openFor = r => { if (OPEN[r]) OPEN[r](seat()); };
  let last = seat(), rail = false, moved = false;
  document.addEventListener('click', e => { rail = !!(e.target.closest && e.target.closest('#rl button')); }, true);
  const draw = window.render, rest = window.restore;
  window.restore = s => { moved = true; return rest(s); };
  removeEventListener('hashchange', draw);
  window.render = function () { const s = seat(), r = cur()[0]; if (!moved && !window.__back && ((s !== last && r === 'home') || (rail && r !== window.__secR))) openFor(r); last = s; rail = false; moved = false; window.__secR = r; const g = layGeo(), k = g.L + '|' + g.R + '|' + (r === 'home') + '|' + (window.SIXH ? SIXH() : 0); if (k !== window.__geo) { window.__geo = k; fit(); } return draw.apply(this, arguments); };
  addEventListener('hashchange', () => render());
})();
