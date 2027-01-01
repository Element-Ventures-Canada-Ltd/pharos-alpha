/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Entity 360 and Instance, generated from the registry, the four bills and the rules engine. Public Beta 1.0
window.OBJ = window.OBJ || { id: null, inst: 'mlv' };
(function () {
  const KN = { ca: 'Canada', al: 'an ally or middle power', us: 'the United States', of: 'another foreign country' };
  const FAM = { FIN: 'Financial', ECON: 'Economic', MFG: 'Manufacturing and supply', QUAL: 'Quality', INFRA: 'Infrastructure', COMP: 'Compliance', POL: 'Political and regulatory', FOCI: 'Foreign ownership, control and influence', TECH: 'Technology and cyber', HUM: 'Human capital', ENV: 'Environmental', TRANS: 'Transport and distribution', PLAN: 'Planning' };
  const LT = { could_supply: 'named as a possible source for', supplies: 'supplies', part_of: 'part of', child_of: 'part of', feeds: 'feeds', funds: 'funds', gates: 'gates', owns: 'owns', staffs: 'staffs', related: 'related to', located_at: 'located at' };
  const ISV = { could_supply: 1, part_of: 1, child_of: 1, related: 1, located_at: 1 };
  const TI = { company: 'company', part: 'part', 'material/input': 'material', system: 'system', person: 'person', 'occupation/crew': 'person', 'government body': 'agency', jurisdiction: 'agency', agreement: 'rule', policy: 'rule', programme: 'rule', bottleneck: 'bolt', 'risk card': 'bolt', indicator: 'eye', facility: 'test', milestone: 'check', 'mission area': 'mission', mission: 'mission', 'data source': 'db', 'chain role': 'part', service: 'out', segment: 'system', project: 'money', role: 'person', question: 'eye', workflow: 'bolt', decision: 'check', event: 'bolt', assumption: 'eye' };
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const short = (s, n) => { s = String(s); return s.length > n ? CUT(s, n) : s; };
  const two = (s, n) => { s = String(s); if (s.length <= n) return [s]; const i = s.lastIndexOf(' ', n); return [s.slice(0, i > 0 ? i : n), short(s.slice(i > 0 ? i + 1 : n), n)]; };
  const day = a => { if (!a) return ''; if (+String(a).split('-')[1] > 12) return String(a); const p = String(a).split('-'); if (p.length === 3) return +p[2] + ' ' + MON[+p[1] - 1] + ' ' + p[0]; if (p.length === 2) return MON[+p[1] - 1] + ' ' + p[0]; return a; };
  const cad = v => ENG.fmt(v / 1e6), yr = v => 'C$' + v.toFixed(v < 1 ? 2 : 1) + 'M';
  const key = s => String(s || '').replace(/\s*\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const kk = o => (o && KN[o.k]) ? o.k : 'un';
  // a name on a bill line matches a registry object when the plain names agree, or one is a word-boundary prefix of the other and has two words or more
  function nameMatch(cdName, o) {
    const a = key(cdName), b = key(o.n); if (a.length < 4 || b.length < 4) return false;
    if (a === b) return true;
    if (b.startsWith(a + ' ') && a.includes(' ')) return true;
    if (a.startsWith(b + ' ') && b.includes(' ')) return true;
    return false;
  }
  let IX = null;
  function ix() {
    if (IX) return IX;
    const R = REG, byId = {}, adj = R.o.map(() => []), deg = new Array(R.o.length).fill(0);
    R.o.forEach((o, i) => { byId[o.id] = i; });
    R.l.forEach(l => { const kd = l[4] ? '~' + l[4] : l[2]; adj[l[0]].push([l[1], kd, 'out']); adj[l[1]].push([l[0], kd, 'in']); deg[l[0]]++; deg[l[1]]++; });
    const best = t => { let bi = -1; R.o.forEach((o, i) => { if (o.t === t && (bi < 0 || deg[i] > deg[bi])) bi = i; }); return bi; };
    let co = -1; R.o.forEach((o, i) => { if (o.t === 'company' && o.m && o.m.dnd_cad && (co < 0 || deg[i] > deg[co])) co = i; });
    const go5 = [best('part'), best('bottleneck'), best('programme'), best('government body')].filter(i => i >= 0);
    return (IX = { byId, adj, deg, go5 });
  }
  function regFor(name) { // registry object for a firm named on a bill line (company first)
    const R = REG.o; let hit = null;
    for (const o of R) if (nameMatch(name, o)) { if (o.t === 'company') return o; hit = hit || o; }
    if (hit) return hit;
    const a = key(name); if (a.length < 4) return null;
    return R.find(o => o.t === 'company' && o.n.toLowerCase().startsWith(name.toLowerCase())) || null;
  }
  function ctlChip(o) { return ctl1(o); }
  function ctl1(o) {
    const k = kk(o), a = o.a ? ', as of ' + day(o.a) : '';
    const plain = t => `<span class="chip" data-where style="background:#fff;border:1px solid #9A9A9A;color:#3E4A52;white-space:nowrap" title="${esc(o.cb || '')}">${t}</span>`;
    // a bottleneck has no owner: it shows its live decision. A part or a site shows where it is, which is not control
    if (o.t === 'bottleneck') { const q = window.issuesAll && issuesAll().find(z => z.id === o.id); return SGN.chip(q && q.cases.length ? SGN.group(q.cases) : 'none'); }
    const L = /^line:/.test(o.id) && ENG.byId[o.id.slice(5)], at = L ? L.loc || L.k : o.site; if (at && k === 'un') return plain(at === 'un' ? 'No source on record' : `${L ? 'Made in' : 'Site in'} ${KN[at].replace(/^an? /, '')}. Who controls it: not on record`);
    if (o.open) return `<span class="chip" data-open style="background:#fff;border:2px solid #051C2C;color:#051C2C;font-weight:600;white-space:nowrap" title="${esc(o.cb)}">Who controls it: not yet settled</span>`;
    if (k === 'un') return `<span class="chip" style="background:#fff;border:1px dashed #9A9A9A;color:#3E4A52;white-space:nowrap" title="${esc(o.cb || '')}">Who controls it: ${o.wh ? 'widely held' : o.nc ? 'no controller found' : o.mb ? 'its members, nobody owns it' : 'not on record'}${a}</span>`;
    return `<span class="chip" style="background:${C[k]};color:${k === 'al' ? '#051C2C' : '#fff'};white-space:nowrap" title="${esc(o.cb || '')}">${L ? 'Source controlled' : 'Controlled'} in ${KN[k].replace(/^an? /, '')}${o.one ? ', one source' : ''}${a}</span>`;
  }
  const arrow = (x, y, col) => `<path d="M${x - 7} ${y - 4}L${x} ${y}L${x - 7} ${y + 4}z" fill="${col || '#8A8A8A'}"/>`;
  const legend = (x, y) => `<g transform="translate(${x},${y})">${[['ca', 'Canada', 0], ['al', 'Ally or middle power', 76], ['us', 'United States', 218], ['of', 'Other foreign', 320], ['un', 'Not on record', 420]].map(k => `<g transform="translate(${k[2]},0)">${k[0] === 'un' ? '<rect width="11" height="11" rx="3" fill="#fff" stroke="#9A9A9A" stroke-dasharray="2 2"/>' : `<rect width="11" height="11" rx="3" fill="${C[k[0]]}"/>`}<text x="16" y="10" font-size="11" fill="#3E4A52">${k[1]}</text></g>`).join('')}</g>`;

  function casesFor(o) {
    const lines = ENG.lines.filter(l => l.cd.some(c => nameMatch(c[0], o)));
    const ok = key(o.n), self = ok.length >= 4 ? Object.values(ENG.byId).filter(l => key(l.n) === ok) : [], sid = new Set(self.map(l => l.id));
    const under = l => { let c = l; while (c) { if (sid.has(c.id)) return true; c = ENG.byId[c.p]; } return false; };
    let runs = ENG.runs.filter(r => r.l.cd.some(c => nameMatch(c[0], o)) || (sid.size && under(r.l)));
    // a bottleneck carries the decisions its own test finds; a kind of work carries the lines named after it
    const iss = o.t === 'bottleneck' && window.issuesAll && issuesAll().find(q => q.id === o.id); if (iss) runs = iss.cases;
    if (!runs.length && /^(segment|chain role)$/.test(o.t)) { const w = o.n.toLowerCase().split(' / ')[0].replace(/ \(.*/, '').replace(/s$/, ''); if (w.length > 6 && w !== 'mission') runs = ENG.runs.filter(r => r.l.n.toLowerCase().includes(w)); }
    return { lines, self, runs, open: SGN.rank(runs.filter(r => !r.cleared)) };
  }

  window.OBJX = { cases: casesFor, icon: TI, FAM };
  window.objView = function objView() {
    const R = REG, X = ix();
    let i = OBJ.id != null ? X.byId[OBJ.id] : undefined;
    if (i === undefined) return objStart();
    const o = R.o[i], m = o.m || {}; OBJ.id = o.id;
    const k = kk(o);
    // neighbourhood
    const side = dir => {
      const gm = {};
      X.adj[i].filter(a => a[2] === dir && a[0] !== i).forEach(a => { (gm[a[1]] = gm[a[1]] || []); if (!gm[a[1]].includes(a[0])) gm[a[1]].push(a[0]); });
      const gs = Object.keys(gm).map(t => ({ t, ids: gm[t].sort((p, q) => X.deg[q] - X.deg[p]), n: 0 })).sort((p, q) => q.ids.length - p.ids.length);
      const cutG = gs.some(g => g.t[0] === '~') ? 6 : 4, shown = gs.slice(0, cutG), hidden = gs.slice(cutG);
      let budget = 7, any = true;
      while (budget > 0 && any) { any = false; for (const g of shown) if (budget > 0 && g.n < g.ids.length) { g.n++; budget--; any = true; } }
      return { shown, hidden, total: gs.reduce((s, g) => s + g.ids.length, 0) };
    };
    const IN = side('in'), OUT = side('out'), CX = 370, CY = 280;
    let links = '', nodes = '', heads = '', arrows = '';
    const lay = (S, left) => {
      const rowsH = S.shown.reduce((s, g) => s + 20 + g.n * 46 + (g.ids.length > g.n ? 16 : 0) + 6, 0) + (S.hidden.length ? 18 : 0);
      let y = Math.max(34, CY - rowsH / 2), cnt = 0; const tot = S.shown.reduce((s, g) => s + g.n, 0);
      const nx = left ? 172 : 568;
      S.shown.forEach(g => {
        const say = g.t[0] === '~', ph = say ? g.t.slice(1) : LT[g.t] || g.t.replace(/_/g, ' '), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
        const head = left ? cap(ph) + ' this' : 'This ' + (ISV[g.t] ? 'is ' : '') + ph, hs = short(head, 50);
        heads += `<text x="${left ? 12 : 735}" y="${y + 10}" text-anchor="${left ? 'start' : 'end'}" font-size="10.5" font-weight="600" fill="#3E4A52"><title>${esc(head)}</title>${esc(hs)}${g.ids.length > 1 || !say ? ' · ' + g.ids.length : ''}</text>`;
        y += 20;
        g.ids.slice(0, g.n).forEach(j => {
          const ny = y + 18, nb = R.o[j], ey = CY + Math.max(-36, Math.min(36, (cnt - (tot - 1) / 2) * 9)), dash = g.t === 'could_supply';
          if (left) { links += L(nx + 14, ny, CX - 62, ey, { dash }); arrows += arrow(CX - 61, ey); }
          else { links += L(CX + 62, ey, nx - 15, ny, { dash }); arrows += arrow(nx - 15, ny); }
          nodes += `<g data-obj="${esc(nb.id)}" style="cursor:pointer"><title>${esc(nb.n)}</title>${N(nx, ny, { c: kk(nb), i: TI[nb.t] || 'company', s: 26, t: two(nb.n, 22), side: left ? 'l' : 'r', fs: 11, sub: short(nb.t, 24) })}</g>`;
          y += 46; cnt++;
        });
        if (g.ids.length > g.n) { heads += `<text x="${left ? 149 : 591}" y="${y + 6}" text-anchor="${left ? 'end' : 'start'}" font-size="11" fill="#3E4A52">and ${g.ids.length - g.n} more</text>`; y += 16; }
        y += 6;
      });
      if (S.hidden.length) heads += `<text x="${left ? 12 : 735}" y="${y + 10}" text-anchor="${left ? 'start' : 'end'}" font-size="11" fill="#3E4A52">and ${S.hidden.reduce((s, g) => s + g.ids.length, 0)} more through ${S.hidden.length} other link type${S.hidden.length > 1 ? 's' : ''}</text>`;
      if (!S.total) heads += `<text x="${left ? 12 : 735}" y="${CY + 4}" text-anchor="${left ? 'start' : 'end'}" font-size="12" fill="#3E4A52">${left ? 'No incoming links on record' : 'No outgoing links on record'}</text>`;
    };
    lay(IN, 1); lay(OUT, 0);
    let g = `<text x="12" y="20" class="l" font-size="10.5" fill="#9A9A9A">POINTS TO IT</text><text x="735" y="20" text-anchor="end" font-size="10.5" fill="#9A9A9A">IT POINTS TO</text>`;
    g += links + N(CX, CY, { c: k, i: TI[o.t] || 'company', s: 48, halo: 1, t: two(o.n, 26), fs: 13, sub: o.t }) + arrows + nodes + heads;
    g += legend(14, 548) + `<g transform="translate(14,570)"><line x1="0" y1="0" x2="26" y2="0" stroke="#BDB8AB" stroke-width="1.4" stroke-dasharray="4 4"/><text x="32" y="4" font-size="11" fill="#3E4A52">named as a possible source, not as a supplier</text><line x1="330" y1="0" x2="356" y2="0" stroke="#BDB8AB" stroke-width="1.4"/>${arrow(362, 0)}<text x="370" y="4" font-size="11" fill="#3E4A52">arrow shows the direction of the link</text></g>`;

    // facts
    const sec = (lab, body) => body ? `<div style="padding:7px 16px 0"><span class="lab">${lab}</span><div style="font-size:12.5px;color:#051C2C;margin-top:2px;line-height:1.38">${body}</div></div>` : '';
    let fed = '';
    if (m.dnd_cad != null || m.fed_other_cad != null) {
      fed = `National Defence: <b>${m.dnd_cad != null ? cad(m.dnd_cad) : 'none on record'}</b>${m.dnd_n ? ' in ' + m.dnd_n + ' award' + (m.dnd_n > 1 ? 's' : '') : ''}<br>Other federal: <b>${m.fed_other_cad != null ? cad(m.fed_other_cad) : 'none on record'}</b>${m.fed_other_n ? ' in ' + m.fed_other_n + ' award' + (m.fed_other_n > 1 ? 's' : '') : ''}`;
      (m.top || []).slice(0, 3).forEach(t => { fed += `<div style="margin-top:5px;font-size:12px;line-height:1.3"><b style="font-weight:600">${esc(short(t[2], 40))}</b><br><span style="color:#3E4A52">${cad(t[1])} · ${esc(short(t[3], 28))} · ${day(t[0])}</span></div>`; });
      if (m.dnd_capped) fed += `<div style="margin-top:5px;font-size:11.5px;color:#3E4A52">The load keeps a group's first 25 awards${m.dnd_group ? ' (group: ' + esc(m.dnd_group) + ')' : ''}, so totals may be low.</div>`;
    }
    const tags = (o.tg || []).slice(0, 6).map(t => `<span style="display:inline-block;border:1px solid #DAD5C8;border-radius:5px;padding:1px 6px;margin:0 4px 3px 0;font-size:11.5px">${esc(String(t).replace(/_/g, ' '))}</span>`).join('');
    const ccTxt = o.cc ? esc(short(o.cc.split(' · ').map((s, n) => n === 0 ? day(s) : s).join(', '), 150)) : '';
    const idea = /^(role|question|workflow|decision|event|assumption|mission area)$/.test(o.t), facts = sec('What it is', esc(short(o.d || 'No description on record.', 200))) +
      sec('As of', (o.a ? day(o.a) : 'No date on record') + (o.st ? ' · ' + esc(o.st) : '')) +
      sec('Source', PUBSRC.html(o)) +
      (o.cb ? sec('Basis for control', esc(short(o.cb.replace(/_/g, ' '), 110))) : '') +
      (tags ? sec('Tags', tags) : '') +
      (o.ab ? sec('Annex B family', o.ab.map(a => FAM[a] || a).join(', ')) : '') +
      (ccTxt ? sec('Control change on record', ccTxt) : '') +
      (idea || !fed ? '' : sec('Federal contracts', fed));

    // what this means
    const cs = casesFor(o), bills = [...new Set(cs.lines.map(l => PD.bills[l.bill].name))];
    const openA = cs.open.reduce((s, r) => s + r.annual, 0);
    let ans = cs.lines.length ? `Named on <b>${cs.lines.length} bill line${cs.lines.length > 1 ? 's' : ''}</b> in ${bills.join(', ')}` : (m.lines_named ? `Named on <b>${m.lines_named} bill line${m.lines_named > 1 ? 's' : ''}</b> in the reference model` : 'No bill line names it');
    ans += cs.self.length ? `. It is itself a line on the ${[...new Set(cs.self.map(l => PD.bills[l.bill].name))].join(', ')} bill at ${ENG.fmt(cs.self[0].m)} a set` : '';
    ans += m.gated_cad_year ? (cs.lines.length || m.lines_named ? `, with <b>${yr(m.gated_cad_year)} a year</b> of bill value gated through it. ` : `. <b>${yr(m.gated_cad_year)} a year</b> of bill value is gated through it. `) : '. ';
    ans += cs.open.length ? `<b>${cs.open.length} open case${cs.open.length > 1 ? 's' : ''}</b> ${cs.open.length > 1 ? 'touch' : 'touches'} it, ${yr(openA)} a year at stake.` : (cs.runs.length ? `The engine flagged ${cs.runs.length} line${cs.runs.length > 1 ? 's' : ''} that touch it and cleared them.` : 'No engine case touches it.');
    const rows = cs.open.slice(0, 6).map(r => `<div data-case="${esc(r.l.id)}" style="padding:7px 16px;cursor:pointer;line-height:1.25;border-bottom:1px solid #F4F2ED"><b style="font-weight:600;color:#051C2C;font-size:12.5px">${esc(short(r.l.n, 46))}</b><br><span style="font-size:11.5px;color:#3E4A52">${r.call[0]} · ${esc(r.bill.name)} · ${esc(r.seat)} · ${yr(r.annual)} a year</span></div>`).join('') + (cs.open.length > 6 ? `<div style="padding:6px 16px;font-size:11.5px;color:#3E4A52">and ${cs.open.length - 6} more</div>` : '');
    const ncs = X.adj[i].filter(a => a[1] === 'could_supply').length;
    let step;
    if (cs.open.length) step = `Open the largest case, ${esc(short(cs.open[0].l.n, 50))}, and settle the ${cs.open[0].call[0]} call with ${esc(cs.open[0].seat)}.`;
    else if (k === 'un' && (o.t === 'company' || cs.lines.length)) step = 'Put a controller on record: who controls it is not on record in any store.';
    else if (o.cc) step = 'Review the control change on record before relying on it for any bill line.';
    else if ((k === 'us' || k === 'of') && cs.lines.length) step = 'Name a Canadian or allied alternative for the bill lines that name it.';
    else if (ncs && o.t !== 'company') step = `Confirm which of the ${ncs} firm${ncs > 1 ? 's' : ''} named as a possible source can make it; each supply relationship is to be determined.`;
    else if (ncs) step = `Ask it to confirm what it can make: it is named as a possible source in ${ncs} link${ncs > 1 ? 's' : ''}, and each supply relationship is to be determined.`;
    else step = 'No action needed now. Keep it under watch for changes in control, contracts or links.';
    const goRow = X.go5.map(j => { const p = R.o[j]; return `<span class="pill" data-obj="${esc(p.id)}" style="cursor:pointer;${p.id === o.id ? 'background:#F4F2ED;' : ''}flex:1 1 0;min-width:0;overflow:hidden;font-size:11.5px;padding:5px 8px" title="${esc(p.n)}">${ico(TI[p.t] || 'company', '#051C2C', 12)}<span style="overflow:hidden;text-overflow:ellipsis">${esc(p.n.replace(/ \(.*\)/, ''))}</span></span>`; }).join('');

    const chn = !!window.CHN && (!ORG.hop || ORG.hop === 3) && CHN.on(i), dep = window.MATTER && !chn && (!ORG.hop || ORG.hop === 3) && MATTER.has(i), org = o.t === 'company' || o.t === 'government body', ent = window.ENT && !dep && !org, dz = window.DASH && DASH.mine(i), wrap = h => window.DASH ? DASH.wrap(h, i) : h, full = dz || chn || dep || ent, asp = dz || window.DASH && !chn ? DASH.side(i) : chn ? CHN.side(i) : window.ENT && ENT.a && (ent || dep && ENT.on(i)) ? ENT.side(i) : null;
    window.LIVE = 1;
    const h = `${topbar('Galaxy')}
  <div style="position:absolute;left:0;right:0;top:52px;height:58px;display:flex;align-items:center;gap:10px;padding:0 20px;border-bottom:1px solid #DAD5C8"><span data-go="object" title="Back to the start: open anything on record" style="color:#051C2C;font-weight:600;font-size:12.5px;flex:none;cursor:pointer">Entity 360</span><span style="color:#9A9A9A">›</span>${window.LND ? LND.up(i) : ''}<b class="h" style="font-size:17px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(o.n)}">${esc(window.DASH ? DASH.name(o.n) : o.n)}</b><span class="chip" style="background:#F4F2ED;color:#051C2C;flex:none">${o.sch ? esc(o.sch.ty) : esc(o.t)}</span><span style="flex:none">${idea ? '' : ctlChip(o)}</span><span class="pill" data-obj-trace="${i}" role="button" tabindex="0" style="cursor:pointer;flex:none;white-space:nowrap;font-weight:600">Follow its links ›</span><span style="flex:none">${fedchip('Pharos public node')}</span></div>
  ${full ? '' : `<div class="pane" style="left:0;top:110px;width:300px;bottom:26px;border-top:0;overflow:hidden"><div class="ph"><span class="h">Facts on record</span></div>${facts}</div>`}
  <div class="pane vr" style="left:${full ? 0 : 300}px;top:110px;width:${full ? 1040 : 740}px;bottom:26px;border-top:0;overflow:hidden">${dz ? DASH.pane(i, facts) : chn ? wrap(CHN.pane(i)) : dep ? wrap(MATTER.pane(i)) : ent ? ENT.pane(i, `<div class="ph" style="height:64px;padding:0 18px"><div style="min-width:0"><b class="h" style="font-size:18px;display:block">${esc(short(o.n, 70))}</b><div data-keep style="font-size:13.5px;color:#3E4A52;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${IN.total + OUT.total} links on record. Pick a beam to read that aspect, or a link to open it.</div></div></div>`) : (o.t === 'company' || o.t === 'government body') && window.relPane && ORG.hop !== 1 ? relPane(i) : `<div class="ph"><span class="h">One hop out</span>${o.t === 'company' || o.t === 'government body' ? '<span class="pill" data-org-hop="0" style="cursor:pointer;color:#051C2C;font-weight:600">Related, and why</span>' : ''}<span style="font-size:12px;color:#3E4A52">${IN.total} link${IN.total === 1 ? '' : 's'} in, ${OUT.total} out · click a neighbour to make it the centre</span></div><svg width="740" height="584" style="display:block">${g}</svg>
   <div style="display:flex;align-items:center;gap:6px;padding:6px 14px;border-top:1px solid #ECE9E1"><span class="lab" style="flex:none">Go to</span>${goRow}</div>`}</div>
  <div class="pane vr" style="left:1040px;top:110px;width:400px;bottom:26px;border-top:0;overflow:auto">${asp ? asp : `${org && window.FOC ? FOC.box(i) : ''}${window.WEEK && WEEK.box ? WEEK.box(i) : ''}${dep ? '' : ent ? `<div class="ph"><span class="h">Facts on record</span></div><div style="padding-bottom:12px;border-bottom:1px solid #ECE9E1">${facts}</div>` : '<div class="ph"><span class="h">What this means</span></div>'}${dep ? MATTER.side(i) + (window.RELN ? RELN.box(i) : '') : `${window.RELN ? RELN.box(i) : ''}${window.scoreBox && !idea ? scoreBox(i) : ''}${window.tlBox && !idea ? tlBox(i) : ''}
   ${idea || o.t === 'government body' && !cs.lines.length ? '' : `<div style="padding:14px 16px 10px;font-size:15px;line-height:1.42;color:#051C2C">${ans}</div>`}
   ${idea || o.t === 'government body' && !cs.lines.length ? '' : (() => { const nm = o.n.toLowerCase(), kx = window.ORGX ? ORGX.key : s => String(s).toLowerCase(), Ls = Object.values(ENG.byId).filter(l => !(l.ch && l.ch.length) && ((l.cd || []).some(c => kx(c[0]) === kx(o.n)) || l.n.toLowerCase() === nm)); if (!Ls.length) return `<div style="margin:0 16px 10px;padding:10px 12px;border:1px solid #E2DED3;background:#F8F7F3;border-radius:8px"><div class="lab" style="margin-bottom:4px">AS A BILL ON THE 2030 OBJECTIVE</div><div style="font-size:13px;line-height:1.45;color:#051C2C">Not yet named on a bill line. <span data-go="home" style="color:#051C2C;cursor:pointer;font-weight:600">Pick your lens and see where you fit ›</span></div></div>`;
      const ids = new Set(Ls.map(l => l.id)), cs = SGN.rank(ENG.cases.filter(r => ids.has(r.l.id))), val = Ls.reduce((a, l) => a + (PD.demand[l.bill] || 0) * (l.m || 0) / (PD.bills[l.bill].top || 1), 0), risk = cs.reduce((a, r) => a + r.annual, 0), f = v => v >= 1 ? 'C$' + v.toFixed(1) + 'M' : 'C$' + Math.round(v * 1000) + 'K';
      return `<div style="margin:0 16px 10px;padding:10px 12px;border:1px solid #E2DED3;background:#F8F7F3;border-radius:8px"><div class="lab" style="margin-bottom:4px">AS A BILL ON THE 2030 OBJECTIVE</div><div style="font-size:13px;line-height:1.45;color:#051C2C">On <b>${Ls.length}</b> bill line${Ls.length === 1 ? '' : 's'}, worth <b style="color:#051C2C">${f(val)} a year</b>. ${risk ? `<b style="color:#051C2C">${f(risk)} a year at risk</b> on ${cs.length}.` : 'Nothing at risk on file.'}${cs[0] ? ` Fix: <span data-case="${esc(cs[0].l.id)}" style="color:#051C2C;cursor:pointer;font-weight:600">${esc(cs[0].call[0])} ${esc(cs[0].l.n.replace(/ \(.*\)/, ''))} ›</span>` : ''}</div></div>`; })()}
   ${idea ? '' : `<div class="ph" style="border-top:1px solid #ECE9E1;display:flex;align-items:center;height:30px;padding:0 16px"><span class="lab">Open cases that touch it</span></div>${rows || '<div style="padding:8px 16px;font-size:12.5px;color:#3E4A52">None open.</div>'}
   <div style="margin:16px"><span class="lab">Recommended next step</span><div style="font-size:13px;color:#051C2C;margin:4px 0 10px;line-height:1.4">${step}</div>${cs.open.length ? `<span class="btn" data-case="${esc(cs.open[0].l.id)}" style="display:flex;justify-content:center;padding:9px 0">Open the largest case</span>` : ''}<div style="font-size:11.5px;color:#3E4A52;margin-top:8px;line-height:1.35">Lead times and need dates sit on bill lines; open Late lines.</div></div>`}`}`}</div>
  ${foot(12, 'Entity 360', 'RFI 2.2(b) multi-tier mapping, Annex A Q3 confidence, Q7 sources and provenance')}`;
    window.LIVE = 0; return h;
  };

  const INST = { mlv: ['Medium-lift vehicle', 'CRC node'], escpp: ['ESCP-P', 'DND node'], tundra: ['Tundra and Wayfinder', 'NordSpace node'], wayfinder: ['Tundra and Wayfinder', 'NordSpace node'] };
  window.instView = function instView() {
    const id = INST[OBJ.inst] ? OBJ.inst : (OBJ.inst = 'mlv'), B = PD.bills[id], org = INST[id][0];
    const top = (l) => { let c = l; while (c.p && c.p !== id && ENG.byId[c.p]) c = ENG.byId[c.p]; return c.p === id ? c.id : null; };
    const leaves = ENG.lines.filter(l => l.bill === id), runs = ENG.runs.filter(r => r.bill.id === id), cases = SGN.rank(ENG.cases.filter(r => r.bill.id === id));
    const tot = cases.reduce((s, r) => s + r.annual, 0);
    const asm = B.lines.filter(l => l.p === id).map(a => {
      const ac = cases.filter(r => top(r.l) === a.id), ar = runs.filter(r => top(r.l) === a.id), al = leaves.filter(l => top(l) === a.id);
      const pick = (ar.length ? ar.map(r => r.l) : al).slice().sort((p, q) => q.m - p.m)[0];
      return { a, ac, pick, flagged: !!ar.length, ann: ac.reduce((s, r) => s + r.annual, 0) };
    });
    const bigA = asm.slice().sort((p, q) => q.ann - p.ann)[0];
    const sent = `${cases.length} of ${org}${/s$/.test(org) ? "'" : "'s"} ${leaves.length} costed ${B.name} lines went to a person, ${yr(tot)} a year at stake${bigA && bigA.ac.length ? `; the most sits in ${short(bigA.a.n.replace(/ \(.*\)/, ''), 44)}` : ''}.`;
    // (a) chain
    const n = asm.length, H = 330, gap = H / Math.max(n, 1), maxm = Math.max(...asm.map(x => x.a.m), 1);
    let g = `<text x="70" y="18" text-anchor="middle" font-size="10.5" fill="#9A9A9A">THE BILL</text><text x="340" y="18" font-size="10.5" fill="#9A9A9A">TOP-LEVEL ASSEMBLIES</text><text x="700" y="18" text-anchor="middle" font-size="10.5" fill="#9A9A9A">LARGEST FLAGGED LINE</text>`;
    const ys = asm.map((_, j) => 30 + gap * (j + 0.5)), RY = 30 + H / 2;
    asm.forEach((x, j) => { g += L(92, RY, 330 - 24, ys[j], { col: '#8FA0AC' }) + arrow(330 - 23, ys[j]); });
    g += N(70, RY, { col: '#051C2C', i: 'system', s: 44, t: two(B.lines[0].n, 18), sub: ENG.fmt(B.top) });
    asm.forEach((x, j) => {
      const s = Math.round(22 + 20 * Math.sqrt(x.a.m / maxm)), y = ys[j], pk = x.pick;
      let gg = N(330, y, { c: KN[x.a.k] ? x.a.k : 'un', i: partIcon(x.a.n), s, red: x.ac.length > 0, t: two(x.a.n, 28), side: 'r', fs: 12, sub: ENG.fmt(x.a.m) + ' · ' + (x.ac.length ? x.ac.length + ' open case' + (x.ac.length > 1 ? 's' : '') : 'no open case') });
      if (pk) {
        const r = runs.find(q => q.l.id === pk.id);
        gg += L(600, y, 686, y, x.flagged ? { red: !!(r && !r.cleared), col: '#8FA0AC' } : { dash: 1 }) + arrow(686, y, r && !r.cleared ? '#051C2C' : '#8A8A8A');
        gg += N(700, y, { c: KN[pk.k] ? pk.k : 'un', i: partIcon(pk.n), s: 22, t: two(pk.n, 24), side: 'r', fs: 11, sub: r ? (r.cleared ? 'flagged, cleared' : yr(r.annual) + ' a year') : 'no line flagged' });
      }
      g += `<g data-inst-line="${esc(pk ? pk.id : '')}" style="cursor:pointer"><title>Open ${esc(pk ? pk.n : x.a.n)} on the bill</title>${gg}</g>`;
    });
    g += legend(14, 372);
    // (b) bars
    const seats = [...new Set(ENG.cases.map(r => r.seat))], bar = (rows, col) => {
      const mx = Math.max(1, ...rows.map(r => r[1]));
      return `<svg width="520" height="${rows.length * 26 + 4}" style="display:block;margin:4px 16px 0">${rows.map((r, j) => `<text x="0" y="${j * 26 + 16}" font-size="12" fill="#051C2C" font-weight="600">${esc(r[0])}</text><rect x="200" y="${j * 26 + 5}" width="${Math.max(2, 200 * r[1] / mx)}" height="14" rx="3" fill="${r[1] ? (r[3] || col) : '#E2DED3'}"/><text x="${206 + Math.max(2, 200 * r[1] / mx)}" y="${j * 26 + 16}" font-size="11.5" fill="#3E4A52">${r[1]}${r[1] ? ' · ' + yr(r[2]) + ' a year' : ''}</text>`).join('')}</svg>`;
    };
    const bySeat = seats.map(s => { const c = cases.filter(r => r.seat === s); return [s, c.length, c.reduce((t, r) => t + r.annual, 0)]; }).sort((p, q) => q[1] - p[1]);
    const byCall = [['Build', '#051C2C'], ['Partner', '#051C2C'], ['Buy', '#47657A']].map(v => { const c = cases.filter(r => r.call[0] === v[0]); return [v[0], c.length, c.reduce((t, r) => t + r.annual, 0), v[1]]; });
    const top5 = cases.slice(0, 5).map(r => `<div data-case="${esc(r.l.id)}" style="padding:7px 16px;cursor:pointer;line-height:1.25;border-bottom:1px solid #F4F2ED"><b style="font-weight:600;color:#051C2C;font-size:12.5px">${esc(short(r.l.n, 66))}</b><br><span style="font-size:11.5px;color:#3E4A52">${r.call[0]} ${esc(short(r.call[1], 34))} · ${esc(r.seat)} · ${yr(r.annual)} a year</span></div>`).join('');
    // (c) firms
    const fm = {};
    leaves.forEach(l => l.cd.forEach(c => { if (c[2] !== 'company') return; const f = fm[c[0]] = fm[c[0]] || { n: c[0], c: 0, k: {} }; f.c++; f.k[c[1]] = (f.k[c[1]] || 0) + 1; }));
    const firms = Object.values(fm).sort((p, q) => q.c - p.c || p.n.localeCompare(q.n)).slice(0, 10);
    let fg = '';
    firms.forEach((f, j) => {
      const x = 88 + (j % 5) * 176, y = 40 + Math.floor(j / 5) * 112, kc = Object.keys(f.k).sort((p, q) => f.k[q] - f.k[p])[0], ro = regFor(f.n);
      const t = N(x, y, { c: KN[kc] ? kc : 'un', i: 'company', s: 30, t: two(f.n, 22), fs: 11.5, sub: 'named on ' + f.c + ' line' + (f.c > 1 ? 's' : '') + (ro ? '' : ', not in registry') });
      fg += ro ? `<g data-obj="${esc(ro.id)}" style="cursor:pointer"><title>Open ${esc(ro.n)} in Entity 360</title>${t}</g>` : t;
    });
    if (!firms.length) fg = `<text x="20" y="40" font-size="12.5" fill="#3E4A52">No firm is named on this bill's lines.</text>`;
    const pills = Object.keys(INST).filter(k2 => OWNW.shown(k2, id)).map(k2 => `<span class="pill" data-inst="${k2}" style="cursor:pointer;${k2 === id ? 'background:#E2DED3;color:#051C2C;border-color:#051C2C' : ''}">${INST[k2][0]} · ${esc(PD.bills[k2].name)}</span>`).join('');
    window.LIVE = 1;
    const h = `${topbar('Home')}
  <div style="position:absolute;left:0;right:0;top:52px;height:44px;display:flex;align-items:center;gap:8px;padding:0 20px"><span class="lab" style="margin-right:4px">Customer · programme</span>${pills}<span style="flex:1"></span>${fedchip(INST[id][1])}</div>
  <div style="position:absolute;left:20px;right:20px;top:96px;height:44px;display:flex;align-items:center;border-bottom:1px solid #DAD5C8"><b class="h" style="font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(sent)}</b></div>
  <div class="pane" style="left:0;top:140px;width:880px;height:420px;border-top:0;overflow:hidden"><div class="ph"><span class="h">${esc(B.name)} bill, top level</span><span style="font-size:12px;color:#3E4A52">navy ring: holds open cases · click an assembly to open its largest flagged line</span></div><svg width="880" height="386" style="display:block">${g}</svg></div>
  <div class="pane" style="left:0;top:560px;width:880px;bottom:26px;overflow:hidden"><div class="ph"><span class="h">Firms most often named on its lines</span><span style="font-size:12px;color:#3E4A52">colour shows who controls the firm on the line · click to open its Entity 360</span></div><svg width="880" height="270" style="display:block">${fg}</svg></div>
  <div class="pane vr" style="left:880px;top:140px;width:560px;bottom:26px;border-top:0;overflow:hidden"><div class="ph"><span class="h">Open cases</span><span class="chip c-per">${cases.length} waiting on a person</span></div>
   <div style="padding:10px 16px 0"><span class="lab">By owning lens</span></div>${bar(bySeat, '#051C2C')}
   <div style="padding:8px 16px 0"><span class="lab">By call</span></div>${bar(byCall, '#051C2C')}
   <div style="padding:8px 16px 4px;border-bottom:1px solid #ECE9E1"><span class="lab">Top five by value at stake</span></div>${top5 || '<div style="padding:8px 16px;font-size:12.5px;color:#3E4A52">No open case on this bill.</div>'}
   <div style="padding:10px 16px;font-size:12px;color:#3E4A52;line-height:1.4">Lead times and need dates are not in the data yet, so cases rank by value at stake a year and by who controls the source.</div></div>
  ${foot(6, 'Instance', 'RFI 2.2(a) one interface, Annex A Q1 overview, Q10 dashboards')}`;
    window.LIVE = 0; return h;
  };

  window.HOOKS = window.HOOKS || [];
  HOOKS.push((ev, q) => {
    let n = q('[data-inst-line]'); if (n) { if (n.dataset.instLine) openLine(n.dataset.instLine); return true; }
    n = q('[data-inst]'); if (n) { OBJ.inst = n.dataset.inst; render(); return true; }
    n = q('[data-obj]'); if (n) { OBJ.id = n.dataset.obj; go('object'); return true; }
    return false;
  });
})();
