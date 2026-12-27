/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Data architecture, Rules: every rule in one of four lists. In use, waiting for approval, merged, removed.
// A change is proposed by one seat and approved by another, and lands on the ledger. The screening itself is not re-run.
(function () {
  const NAVY = '#051C2C', SLATE = '#3E4A52', X = ARCX, W = X.W, S = window.RUL = window.RUL || { sel: null, p: {}, n: 0 };
  const PH = 'PHAROS', nm = id => ENG.rules.find(r => r.id === id).name, pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const okd = p => p && APPR[p.ref];
  // the engine's own merge and tighten suggestions wait in the list until a person settles them
  function all() { const st = wtStats(), L = {}; ENG.rules.forEach(r => { const p = S.p[r.id], q = st[r.id].prop; if (p) { if (p.act !== 'Keep') L[r.id] = p; } else if (q[0] !== 'Keep') L[r.id] = { act: q[0], into: q[1] || null, by: PH, ref: null }; }); return { st, L }; }
  function put(id, act, into, by) { const p = S.p[id]; if (okd(p)) return p; S.p[id] = { act, into: into || null, by, ref: act === 'Keep' ? null : (p && p.ref) || 'RC-' + String(++S.n).padStart(4, '0') }; return S.p[id]; }
  const only = id => { const R = ENG.rules.find(r => r.id === id), H = ENG.runs.filter(x => x.rs.includes(R)); return { n: H.length, alone: H.filter(x => x.rs.length === 1).length }; };
  // lines that would stop being flagged by any rule if this change went ahead
  const say = p => p.act === 'Merge' ? 'Merge into “' + nm(p.into) + '”' : p.act === 'Remove' ? 'Remove this rule' : 'Tighten this rule';
  const card = (id, st, extra) => { const s = st[id], on = S.sel === id; return `<div data-rul="${id}" role="button" tabindex="0" style="cursor:pointer;margin:0 10px 8px;padding:9px 11px;border-radius:9px;border:1px solid ${on ? '#47657A' : '#E2DED3'};background:${on ? '#F4F2ED' : '#fff'}"><div style="font-size:13.5px;font-weight:600;line-height:1.3;color:${NAVY}">${esc(s.r.name)}</div>${extra || `<div style="font-size:12.5px;color:${SLATE};margin-top:2px">flags ${s.n} · ${s.per} to a person</div>`}</div>`; };
  const lane = (t, n, x, w, body, none) => `<div class="pane${x ? ' vr' : ''}" data-keep style="left:${x}px;top:110px;width:${w}px;bottom:26px;overflow:auto"><div style="padding:14px 16px 10px;font-size:15px;font-weight:600;color:${NAVY}">${t} <span class="chip" style="margin-left:4px">${n}</span></div>${body || `<div style="padding:0 16px;font-size:13.5px;line-height:1.45;color:${SLATE}">${none}</div>`}</div>`;
  const sm = t => `<div style="font-size:12.5px;line-height:1.4;color:${SLATE};margin-top:3px">${t}</div>`;
  function side(st, L, done) {
    const id = S.sel, s = st[id], p = L[id], ok = okd(p), o = only(id), I = window.RULESAY || { say: {}, reads: {} }, seat = me(), b = (a, t, g) => X.btn(a, t, g);
    const best = Object.keys(s.ov).filter(k => s.ov[k].n && !done(k)).sort((a, c) => s.ov[c].n - s.ov[a].n)[0];
    let act;
    if (ok) act = X.box(p.act === 'Merge' ? 'Merged' : p.act === 'Remove' ? 'Removed' : 'Approved', `${esc(say(p))}. Proposed by ${esc(p.by)}, approved by ${esc(APPR[p.ref])}. Reference ${p.ref}.`) + `<div style="padding:0 18px 14px">${b('data-rul-undo="' + id + '"', 'Put it back in use', 1)}</div>`;
    else if (p) { const other = p.by === seat ? (/^Governance/.test(seat) ? 'Science and engineering' : 'Governance and project management') : null;
      act = X.box('Waiting for approval', `<b>${esc(say(p))}.</b><br>${p.by === PH ? 'Suggested by PHAROS. ' + esc(s.reason) : 'Proposed by ' + esc(p.by) + '. Someone in a different lens approves it.'}`) + `<div style="padding:0 18px 14px">${b(`data-rul-ok="${id}"${other ? ` data-as="${other}"` : ''}`, other ? 'Sign off as ' + other.split(' ')[0] : 'Approve')}${b(`data-rul-keep="${id}"`, 'Keep the rule as it is', 1)}</div>`; }
    else act = `<div style="padding:12px 18px 14px;border-top:1px solid #ECE9E1"><div style="font-size:12.5px;font-weight:600;color:${SLATE};margin-bottom:6px">Propose a change</div>${best ? b(`data-rul-merge="${id}:${best}"`, 'Merge it into its closest match') + sm(`${esc(nm(best))}: ${s.ov[best].n} of ${s.n} flags are the same.`) : ''}${b(`data-rul-remove="${id}"`, 'Remove it', 1)}</div>`;
    return X.head(esc(s.r.name), esc(s.r.fam)) + X.box('What it flags', esc(I.say[id] || '')) + X.box('What it reads', (I.reads[id] || []).map(r => esc(r[0])).join('<br>') || 'Not on file.')
      + X.box('If it were removed', o.alone ? `${pl(o.alone, 'line')} would no longer be flagged by any rule. The other ${o.n - o.alone} would still be caught.` : `Nothing would be missed. All ${pl(o.n, 'line')} would still be caught by another rule.`) + act + `<div style="padding:0 18px 16px">${b('data-rul-open="' + id + '"', 'See its ten checks', 1)}</div>`;
  }
  function view() {
    const { st, L } = all(), done = id => okd(L[id]) && L[id].act !== 'Tighten', ids = ENG.rules.map(r => r.id);
    const auto = Object.keys(CASE.auto || {}).filter(k => CASE.auto[k]).map(k => ENG.runs.find(r => r.l.id === k)).filter(Boolean);
    const act = ids.filter(i => !done(i)).sort((a, b) => st[b].n - st[a].n), wait = ids.filter(i => L[i] && !okd(L[i])), mer = ids.filter(i => done(i) && L[i].act === 'Merge'), rem = ids.filter(i => done(i) && L[i].act === 'Remove');
    if (!S.sel || !st[S.sel]) S.sel = wait[0] || act[0];
    const who = i => sm(`${L[i].by === PH ? 'Suggested by PHAROS' : 'Proposed by ' + esc(L[i].by)}`);
    const body = lane('In use', act.length, 0, 350, act.map(i => card(i, st)).join(''), '')
      + lane('Waiting for approval', wait.length + auto.length, 350, 250, auto.map(r => `<div data-case="${esc(r.l.id)}" role="button" tabindex="0" style="cursor:pointer;margin:0 10px 8px;padding:9px 11px;border-radius:9px;border:1px solid #E2DED3;background:#fff"><div style="font-size:13.5px;font-weight:600;line-height:1.3;color:${NAVY}">Answer ${esc(CWB.pick[r.l.id] || r.call[0])} on cases like ${esc(String(r.l.n).replace(/ \([^)]*\)/g, ''))}</div>${sm('New rule, proposed from a case.')}</div>`).join('') + wait.map(i => card(i, st, sm(esc(say(L[i]))) + who(i))).join(''), 'No change is waiting.')
      + lane('Merged', mer.length, 600, 220, mer.map(i => card(i, st, sm('Now part of “' + esc(nm(L[i].into)) + '”') + sm('Approved by ' + esc(APPR[L[i].ref])))).join(''), 'No rule has been merged yet.')
      + lane('Removed', rem.length, 820, W - 820, rem.map(i => card(i, st, sm('Approved by ' + esc(APPR[L[i].ref])))).join(''), 'No rule has been removed yet.');
    return X.frame(body, side(st, L, done));
  }
  const R = ROUTES.find(r => r[0] === 'sources'), old = R[2]; R[2] = () => ARC.v === 'rules' ? view() : old();
  const led = window.ledgerRows; window.ledgerRows = () => led().concat(Object.keys(S.p).filter(i => S.p[i].ref).map(i => ({ ref: S.p[i].ref, kind: 'Rule change', line: nm(i), bill: '', call: say(S.p[i]), value: '', by: S.p[i].by })));
  HOOKS.unshift((ev, q) => { let n;
    // a choice made on the Watchtower or on a rule's own page lands in the same lists
    if ((n = q('[data-wt-decide]')) && WT.sel) { const x = wtStats()[WT.sel].prop; put(WT.sel, n.dataset.wtDecide === 'accept' ? x[0] : 'Keep', x[1], me()); return false; }
    if ((n = q('[data-rr-act]')) && RR.id) { const a = n.dataset.rrAct, r = ENG.rules.find(z => z.id === RR.id), t = a === 'Merge' && ruleStats(r).target; if (a !== 'Merge' || t) put(RR.id, a, t && t.id, me()); return false; }
    if ((n = q('[data-rul-open]'))) { RR.id = n.dataset.rulOpen; go('rule'); return true; }
    if ((n = q('[data-rul-merge]'))) { const [a, b] = n.dataset.rulMerge.split(':'); put(a, 'Merge', b, me()); render(); return true; }
    if ((n = q('[data-rul-remove]'))) { put(n.dataset.rulRemove, 'Remove', null, me()); render(); return true; }
    if ((n = q('[data-rul-keep]'))) { put(n.dataset.rulKeep, 'Keep', null, me()); render(); return true; }
    if ((n = q('[data-rul-ok]'))) { const id = n.dataset.rulOk, x = all().L[id], as = n.dataset.as || me(); if (!x || x.by === as) return true; const D = all().L, gone = i => okd(D[i]) && D[i].act !== 'Tighten'; if (x.act === 'Merge' && gone(x.into)) { toast('The rule it would merge into is no longer in use.'); return true; } if (x.act !== 'Tighten' && Object.keys(D).some(i => D[i].act === 'Merge' && D[i].into === id && gone(i))) { toast('Another rule was merged into this one. Put that rule back in use first.'); return true; } const p = x.ref ? x : put(id, x.act, x.into, PH); APPR[p.ref] = as; toast('Recorded on the ledger. Today’s cases do not change.'); render(); return true; }
    if ((n = q('[data-rul-undo]'))) { const p = S.p[n.dataset.rulUndo]; if (p) { delete APPR[p.ref]; S.p[n.dataset.rulUndo] = { act: 'Keep', into: null, by: me(), ref: null }; } render(); return true; }
    if ((n = q('[data-rul]'))) { S.sel = n.dataset.rul; render(); return true; }
    return false; });
})();
