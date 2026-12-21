/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Pathways: any named thing on any screen opens the next step. Screens that already wire a node keep their own click;
// this fills the rest by looking the name up (rule, seat, product family, bill, supply line, open issue, screen, registry object).
(function () {
  const nz = s => String(s).toLowerCase().replace(/\s+/g, ' ').replace(/\s*\(.*?\)/g, '').replace(/^★\s*/, '').trim();
  let IX = null, OB = null;
  function index() {
    if (IX) return IX;
    IX = new Map(); const add = (t, a) => { const k = nz(t); if (k.length > 2 && !IX.has(k)) IX.set(k, a); };
    ENG.rules.forEach(r => add(r.name, ['data-path-rule', r.id, 'Open this rule']));
    [...new Set(ENG.runs.map(r => r.seat).concat(['Governance and project management', 'Trade and cooperation', 'Capital and commercial', 'Human capital and IP', 'Legal and regulatory', 'Science and engineering', 'Operations and supply chain']))].filter(Boolean).forEach(s => add(s, ['data-seat-tile', s, 'Open this seat']));
    ENG.rules.forEach(r => add(r.fam, ['data-path-fam', r.fam, 'Open this rule family']));
    Object.values(PD.bills).forEach(b => { const a = ['data-ops-bill-go', b.id, 'Open this bill of materials']; add(b.name, a); if (b.product) add(b.product, a); });
    issuesAll().forEach(i => add(i.title, ['data-path-iss', i.id, 'Open this issue']));
    ENG.cases.forEach(r => add(r.l.n, ['data-case', r.l.id, 'Investigate this line']));
    Object.values(ENG.byId).forEach(l => add(l.n, ['data-case-line', l.id, 'Open this line in its bill']));
    FCD.calls.forEach((c, i) => add(c.t, ['data-path-call', i, 'Open this funding call']));
    ROUTES.forEach(r => add(r[1], ['data-go', r[0], 'Open this screen']));
    OB = new Map(); REG.o.forEach(o => { const k = nz(o.n); if (k.length > 2 && !OB.has(k)) OB.set(k, o.id); });
    return IX;
  }
  function find(t) {
    const ix = index(); let k = nz(t); if (k.length < 3 || k.length > 90) return null;
    if (AL[k]) return AL[k];
    if (ix.has(k)) return ix.get(k);
    if (OB.has(k)) return ['data-obj', OB.get(k), 'Open Object 360'];
    if (/ (mlv|escp-p)$/.test(k)) { const a = find(k.replace(/ (mlv|escp-p)$/, '')); if (a) return a; }
    if (!/…$/.test(k) && k.length > 13) { for (const [n, a] of ix) if (n.startsWith(k)) return a; for (const [n, id] of OB) if (n.startsWith(k + ' ')) return ['data-obj', id, 'Open Object 360']; }
    if (/…$/.test(k)) { k = k.slice(0, -1).trim(); if (k.length < 8) return null; for (const [n, a] of ix) if (n.startsWith(k)) return a; for (const [n, id] of OB) if (n.startsWith(k)) return ['data-obj', id, 'Open Object 360']; }
    return null;
  }
  // names that are not records: milestones, tabs, measures and steps, each sent to the screen that answers it
  const G = r => ['data-go', r, 'Follow this'], I = id => ['data-path-iss', id, 'Open the gap behind it'], LD = ['data-ledger', '1', 'Open the ledger'];
  const AL = {
    'orbit by 2030': G('path'), 'gas-generator hot-fire': G('late'), 'prototype turbopump': I('bn:turbopump-design-and-test'), 'engine with turbopump': I('bn:hot-section-metal-am'), 'suborbital test flight': I('bn:engine-test'), 'test stand above 1 mn': I('bn:engine-test'), 'crews trained': I('bn:skilled-workforce'), 'orbital mlv flight carrying escp-p': I('gov:fid'),
    'suppliers': G('constellation'), 'cost-down to target': G('cfo'), 'where used': G('galaxy'), 'lead times and need dates': G('late'), 'buy list': LD,
    'concept and design': G('capital'), 'engine qualification': G('capital'), 'stage and vehicle test': G('capital'), 'qualify and fly': G('capital'), 'operate and refinance': G('capital'), 'odds of an attempt in 2030 are 22%, and 63% by 2031.': G('capital'), 'price the anchor as a toll.': G('alpha'), 'raise only c$505m now.': G('capital'), 'two companies, two costs of capital.': G('capital'), 'reserve to the p90, share the upside.': G('capital'),
    'people short by 2035': G('training'), 'e-file': G('training'), 'canadian-controlled share of mlv': G('atlas'), 'federal contracts over c$10,000': G('sources'), 'company registers': G('sources'), 'medium-lift programme bill of materials': G('sources'), 'research feed, checked signals': G('sources'),
    'ledger not yet written': LD, 'approval a different seat': LD, "write-back the firm's own purchasing system": LD, 'proposed by macro view, all seats': LD, 'take a mission': G('issues'), 'make the call': G('run'), 'automate it': G('rules'), 'concept select': G('capital'), 'engine heritage partner signed': G('capital'),
    'line name and place in the bill': G('lineage'), 'should-cost and range': G('lineage'), 'who controls the source': G('lineage'), 'organizations named on the line': G('lineage'), 'cost make-up': G('lineage'), 'levers on file': G('lineage'), 'rule results': G('rules')
  };
  const live = e => getComputedStyle(e).cursor === 'pointer';
  window.pathFind = find;
  window.pathways = function () {
    const here = cur()[0], arm = (e, a) => { if (a[0] === 'data-go' && a[1] === here) return;
      if (a[0] === 'data-path-call' && here === 'forecast') a = G('quarters');
      if (a[0] === 'data-obj' && here === 'object' && a[1] === OBJ.id) a = G('constellation');
      if (a[0] === 'data-case' && (here === 'run' || here === 'case') && a[1] === CASE.id) a = ['data-case-line', a[1], 'Open this line in its bill'];
      if (a[0] === 'data-case-line' && here === 'ops') a = ['data-ops-node', a[1], 'Open this line']; e.setAttribute(a[0], a[1]); e.style.cursor = 'pointer'; e.dataset.path = a[2]; };
    scr.querySelectorAll('.nd').forEach(e => { if (live(e)) return; const h = { macro: 'constellation', cases: 'watchtower', rule: 'rules', cfo: 'capital', ops: 'galaxy', blacksheep: 'instance' }[here], a = find(e.dataset.t) || (h && G(h)); if (a) arm(e, a); });
    scr.querySelectorAll('span,b,div,td,text,tspan').forEach(e => { if (e.childElementCount || e.closest('.nd,.foot,.top,[data-moretog]')) return; const t = e.textContent; if (t.length < 3 || t.length > 90 || live(e)) return; const a = find(t); if (a) arm(e, a); });
  };
  HOOKS.unshift((ev, q) => {
    let n;
    if ((n = q('[data-path-rule]'))) { RR.id = n.dataset.pathRule; go('rule'); return true; }
    if ((n = q('[data-path-watch]'))) { WT.sel = n.dataset.pathWatch; go('rules'); return true; }
    if ((n = q('[data-path-fam]'))) { PRD.sel = 'rp:' + n.dataset.pathFam; go('products'); return true; }
    if ((n = q('[data-path-call]'))) { const i = +n.dataset.pathCall; FC.stream = FCD.calls[i].d; FC.sel = i; go('forecast'); return true; }
    if ((n = q('[data-path-iss]'))) { ISS.seat = null; ISS.sel = n.dataset.pathIss; go('issues'); return true; }
    if ((n = q('[data-ops-bill-go]'))) { const b = n.dataset.opsBillGo, root = PD.bills[b].lines[0]; OPS.bill = b; OPS.sel = root.id; OPS.open = { [root.id]: 1 }; OPS.line = null; go('ops'); return true; }
    if (cur()[0] === 'case' && (n = q('[data-path][data-seat-tile]'))) { ISS.seat = n.dataset.seatTile; ISS.sel = null; go('issues'); return true; }
    if (cur()[0] === 'case' && (n = q('[data-path][data-case-line]'))) { openLine(n.dataset.caseLine); return true; }
    if ((n = q('[data-path][data-ledger]'))) { openLedger(); return true; }
    return false;
  });
})();
