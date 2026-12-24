/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Pathways: the name of an open case or of an entity opens it, wherever it is written. Screens that already wire a node keep their own click.
// Nothing else jumps: the name of a screen, a seat or a rule in running text is only text.
(function () {
  const nz = s => String(s).toLowerCase().replace(/\s+/g, ' ').replace(/\s*\(.*?\)/g, '').replace(/^★\s*/, '').trim();
  let IX = null, OB = null;
  function index() {
    if (IX) return IX;
    IX = new Map(); const add = (t, a) => { const k = nz(t); if (k.length > 2 && !IX.has(k)) IX.set(k, a); };
    ENG.cases.forEach(r => add(r.l.n, ['data-case', r.l.id, 'Open this case']));
    OB = new Map(); const dg = ORGX.ix().adj; REG.o.forEach((o, i) => { const k = nz(o.n); if (k.length > 2 && !OB.has(k) && (k.includes(' ') || dg[i].length > 6)) OB.set(k, o.id); }); // one common word is not enough to be sure it is that entity
    return IX;
  }
  function find(t) {
    const ix = index(); let k = nz(t); if (k.length < 3 || k.length > 90) return null;
    if (ix.has(k)) return ix.get(k);
    if (OB.has(k)) return ['data-obj', OB.get(k), 'Open Entity view'];
    if (/ (mlv|escp-p)$/.test(k)) { const a = find(k.replace(/ (mlv|escp-p)$/, '')); if (a) return a; }
    if (!/…$/.test(k) && k.length > 13) { for (const [n, a] of ix) if (n.startsWith(k)) return a; for (const [n, id] of OB) if (n.startsWith(k + ' ')) return ['data-obj', id, 'Open Entity view']; }
    if (/…$/.test(k)) { k = k.slice(0, -1).trim(); if (k.length < 8) return null; for (const [n, a] of ix) if (n.startsWith(k)) return a; for (const [n, id] of OB) if (n.startsWith(k)) return ['data-obj', id, 'Open Entity view']; }
    return null;
  }
  const live = e => getComputedStyle(e).cursor === 'pointer';
  window.pathFind = find;
  window.pathways = function () {
    if (cur()[0] === 'run' || (cur()[0] === 'cases' && CDS.v !== 'all')) return; // every link on these is drawn as one
    const here = cur()[0], arm = (e, a) => { if (a[0] === 'data-go' && a[1] === here) return;
      if ((a[0] === 'data-obj' && here === 'object' && a[1] === OBJ.id) || (a[0] === 'data-case' && here === 'run' && a[1] === CASE.id)) return; e.setAttribute(a[0], a[1]); e.style.cursor = 'pointer'; e.dataset.path = a[2]; };
    scr.querySelectorAll('.nd').forEach(e => { if (live(e)) return; const a = find(e.dataset.t); if (a) arm(e, a); });
    scr.querySelectorAll('span,b,div,td,text,tspan').forEach(e => { if (e.childElementCount || e.closest('.nd,.foot,.top,[data-moretog]')) return; const t = e.textContent; if (t.length < 3 || t.length > 90 || live(e)) return; const a = find(t); if (a) arm(e, a); });
  };
  HOOKS.unshift((ev, q) => {
    let n;
    if ((n = q('[data-path-rule]'))) { RR.id = n.dataset.pathRule; go('rule'); return true; }
    if ((n = q('[data-path-watch]'))) { WT.sel = n.dataset.pathWatch; go('rules'); return true; }
    if ((n = q('[data-path-fam]'))) { PRD.sel = 'rp:' + n.dataset.pathFam; PRD.mode = 'one'; go('products'); return true; }
    if ((n = q('[data-path-call]'))) { const i = +n.dataset.pathCall; FC.stream = FCD.calls[i].d; FC.sel = i; SB.full = 'forecast'; go('forecast'); return true; }
    if ((n = q('[data-path-iss]'))) { ISS.seat = null; ISS.sel = n.dataset.pathIss; go('issues'); return true; }
    if ((n = q('[data-ops-bill-go]'))) { const b = n.dataset.opsBillGo, root = PD.bills[b].lines[0]; OPS.bill = b; OPS.sel = root.id; OPS.open = { [root.id]: 1 }; OPS.line = null; go('ops'); return true; }
    if ((n = q('[data-path][data-ledger]'))) { openLedger(); return true; }
    return false;
  });
})();
