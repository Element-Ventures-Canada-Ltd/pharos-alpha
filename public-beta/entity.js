/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Entity 360: every record is an entity, still, with no motion. Eight lines run from it, one for each question.
// A line is always whole and in one colour: green go, amber pay attention, red stop. The only dashed line is grey, and means nothing on record. The dots at the ends say who controls each one.
(function () {
  const NAVY = '#051C2C', SLATE = '#3E4A52', PALE = '#F4F2ED', BL = '#47657A', OX = '#A61C28', E = window.ENT = { a: null };
  const COL = { ca: '#1F3442', al: '#5F7D90', us: '#857F71', of: '#4F483D' }, WHERE = { ca: 'Canada', al: 'Ally or middle power', us: 'United States', of: 'Other foreign' };
  const T = (x, y, t, o = {}) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${o.a || 'start'}" font-size="${o.s || 13}" font-weight="${o.w || 500}" fill="${o.c || NAVY}"${o.h ? ' stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"' : ''}>${esc(t)}</text>`;
  const clean = s => String(s).replace(/ \([^)]*\)/g, ''), cut = (s, n) => s.length > n ? CUT(s, n) : s, money = v => 'C$' + (v >= 1000 ? (v / 1000).toFixed(1) + 'B' : (v < 10 ? v.toFixed(1) : Math.round(v)) + 'M'), cad = v => v >= 1e6 ? money(v / 1e6) : 'C$' + Math.round(v / 1e3).toLocaleString('en-CA') + 'K', sum = L => L.reduce((a, r) => a + r.annual, 0), pl = (n, s) => n.toLocaleString('en-CA') + ' ' + s + (n === 1 ? '' : 's');
  const VERB = { could_supply: 'could supply', supplies: 'supplies', part_of: 'is part of', child_of: 'is part of', feeds: 'feeds', funds: 'funds', gates: 'holds back', owns: 'owns', staffs: 'staffs', located_at: 'is located at' };
  const PERSON = /^(person|role|occupation\/crew)$/, ORG = o => o.t === 'company' || o.t === 'government body';
  // left: the four risks. Right: what to do about them. [key, name, icon, side, the question it answers]
  const ASP = [['foci', 'Foreign control (FOCI)', 'eye', 0, 'Who can switch it off?'], ['value', 'Value at risk', 'money', 0, 'How much waits on a decision?'], ['supply', 'Supply chain at risk', 'part', 0, 'Is there another source we can trust?'], ['timing', 'Timing at risk', 'clock', 0, 'Will it arrive in time?'], ['aim', 'Endeavours it holds up', 'flag', 1, 'What stops if this stops?'], ['who', 'Who decides', 'person', 1, 'Whose call is it?'], ['alt', 'Other sources', 'swap', 1, 'Who else could do it?'], ['with', 'Connected to', 'web', 1, 'Who and what is it tied to?']], WK = { control: 'foci', risk: 'supply', money: 'with', evidence: 'with', people: 'who' };
  // which aspect a link belongs to, from the kind of link and the record at the other end
  function aspect(l, z) {
    const p = String(l[4] || '').toLowerCase(), k = l[2], t = z.t;
    if (k === 'owns' || t === 'jurisdiction' || /\b(owns|owned|parent|shareholder|controls|subsidiary|is held by|is a division)\b/.test(p)) return 'foci';
    if (k === 'gates' || /^(bottleneck|risk card|indicator|event|assumption)$/.test(t)) return 'supply';
    if (PERSON.test(t) || /^(question|decision)$/.test(t)) return 'who';
    if (k === 'funds' || t === 'project' || /\b(fund\w*|award\w*|contract\w*|invest\w*|purchase\w*|bought|buys?|lease|pays?)\b/.test(p)) return 'with';
    if (/^(programme|policy|agreement|mission|mission area|milestone|workflow)$/.test(t)) return 'aim';
    if (t === 'data source') return null;
    if (/^(could_supply|supplies|part_of|child_of|feeds)$/.test(k) || /^(part|material\/input|system|segment|chain role|service)$/.test(t) || /\bis made by\b/.test(p)) return 'with';
    return 'with';
  }
  const AIM = ['aim', 'Crews it could train', 'person', 1, 'What could it teach that the launch needs?'];
  function read(i) {
    const o = REG.o[i], out = {}, add = (k, x) => (out[k] = out[k] || []).push(x), org = ORG(o), D = RISK.of(i), L = D.run, open = SGN.rank(D.L), PS = PUBSRC.list(o), src = PS.u.concat(PS.t), once = (A, f) => { const h = {}; A.forEach(r => { if (!h[r.l.n]) { h[r.l.n] = 1; f(r); } }); };
    const at = r => `data-case="${esc(r.l.id)}"`;
    if (window.WEEK) WEEK.L.forEach(x => { if (!x.i.includes(i) || x.not === o.id) return; add(WK[x.a] || x.a, { n: x.h, s: x.w + ', ' + x.p.split(',')[0], at: `data-wk="${x.id}"`, wk: 1 }); });
    const CR = window.CREWS ? CREWS(o) : []; CR.forEach(c => add('aim', { n: c.n, s: c.s, at: `data-obj="${c.id}"`, c: SGN[c.none ? 'stop' : 'wait'][0] }));
    if (o.id === 'bn:skilled-workforce' && window.CREWN) add('alt', { n: 'Schools that could train them', s: 'read from the kind of school', at: 'data-lnd="org|Schools"', k: 'ca' });
    ENDV.list.forEach(e => { const n = open.filter(e.on); if (n.length) add('aim', { n: e.n, s: money(sum(n)) + ' a year waits', at: `data-endv="${e.id}"`, c: SGN[SGN.group(n)][0] }); });
    once(open, r => add('value', { n: clean(r.l.n), s: money(r.annual) + ' a year', at: at(r), c: SGN[RISK.one(r).value[0]][0] }));
    once(open.slice().sort((a, b) => SGN.RK[RISK.one(a).supply[0]] - SGN.RK[RISK.one(b).supply[0]] || b.annual - a.annual), r => { const z = RISK.one(r).supply; if (z[0] !== 'go') add('supply', { n: clean(r.l.n), s: z[1].toLowerCase(), at: at(r), c: SGN[z[0]][0] }); });
    once(open.filter(r => LEAD.by[r.l.id] && LEAD.by[r.l.id].order_by != null).sort((a, b) => LEAD.by[a.l.id].order_by - LEAD.by[b.l.id].order_by), r => { const z = RISK.one(r).timing; add('timing', { n: clean(r.l.n), s: (RISK.late(r) ? 'was due ' : 'order by ') + LEAD.fmtT(LEAD.by[r.l.id].order_by), at: at(r), c: SGN[z[0]][0] }); });
    const st = {}; open.forEach(r => (st[r.seat] = st[r.seat] || []).push(r)); Object.keys(st).sort((a, b) => SGN.RK[SGN.group(st[a])] - SGN.RK[SGN.group(st[b])] || sum(st[b]) - sum(st[a])).forEach(k => add('who', { n: k, s: `${pl(st[k].length, 'decision')}, ${money(sum(st[k]))} a year`, at: `data-iss-seat="${esc(k)}"`, c: SGN[SGN.group(st[k])][0] }));
    const me = ORGX.key(o.n), alt = {}; open.forEach(r => RISK.src(r).forEach(c => { const k = ORGX.key(c[0]); if (k === me || me.startsWith(k + ' ') || k.startsWith(me + ' ')) return; const z = alt[k] = alt[k] || { n: clean(c[0]), k: c[1], c: 0, key: k }; z.c++; })); const ALT = Object.values(alt).sort((a, b) => 'ca al us of'.indexOf(a.k) - 'ca al us of'.indexOf(b.k) || b.c - a.c); ALT.forEach(a => { const z = find(a.key); add('alt', { n: a.n, s: 'could supply ' + pl(a.c, 'part'), at: z ? `data-obj="${esc(z)}"` : '', k: a.k, link: 1 }); });
    const rank = l => l[2] === 'owns' ? 0 : l[4] ? 1 : l[2] === 'could_supply' ? 3 : 2, twice = {};
    REG.l.filter(l => (l[0] === i) !== (l[1] === i) && !l[5]).sort((a, b) => rank(a) - rank(b)).forEach(l => { const from = l[0] === i, z = REG.o[from ? l[1] : l[0]], k = aspect(l, z), v = l[4] || VERB[l[2]] || l[2].replace(/_/g, ' '); if (!k || twice[k + z.id]) return; twice[k + z.id] = 1; add(k, { n: clean(z.n), s: from ? 'it ' + v : v + ' it', at: `data-obj="${esc(z.id)}"`, k: z.k, link: 1 }); });
    // one of each kind of link first, so the three that show are not three of the same
    Object.keys(out).forEach(k => { const h = {}, a = [], b = []; out[k].forEach(x => { (x.link && k !== 'alt' && h[x.s] ? b : a).push(x); h[x.s] = 1; }); out[k] = a.concat(b); });
    const good = ALT.filter(a => a.k === 'ca' || a.k === 'al').length, n = k => (out[k] || []).length, V = {}, Sg = {}, set = (k, t, s) => { V[k] = t; Sg[k] = s; };
    if (!PERSON.test(o.t) && !/^(question|workflow|decision|event|assumption|mission area|jurisdiction|indicator|milestone)$/.test(o.t)) set('foci', D.foci[2] ? D.foci[1] + ', ' + D.foci[2].replace(/^organizations it depends on$/, 'around it') : D.foci[1], D.foci[0]);
    if (L.length) { set('value', D.value[1], D.value[0]); set('supply', D.supply[2] ? D.supply[1] + ', ' + D.supply[2] : D.supply[1], D.supply[0]); set('timing', D.timing[1], D.timing[0]); }
    else if (n('supply')) set('supply', 'Tied to a bottleneck', 'wait');
    if (n('aim')) set('aim', open.length ? pl(ENDV.list.filter(e => open.some(e.on)).length, 'endeavour') + ' waiting' : pl(n('aim'), 'link'), open.length ? SGN.group(open) : 'link');
    if (n('who')) set('who', open.length ? pl(open.length, 'decision') + ' waiting' : pl(n('who'), 'person').replace('persons', 'people'), open.length ? SGN.group(open) : 'link');
    if (open.length) set('alt', good ? good + ' Canadian or allied' : ALT.length ? 'Foreign only' : 'None named', good ? 'go' : ALT.length ? 'wait' : 'stop');
    if (CR.length) set('aim', CR.length + ' crews, inferred', 'wait'); if (o.id === 'bn:skilled-workforce' && window.CREWN) set('alt', CREWN() + ' schools, inferred', 'wait');
    if (n('with')) set('with', pl(n('with'), 'link'), 'link');
    return { o, out, V, S: Sg, D, L, open, src, A: ASP.filter(a => V[a[0]]).map(a => a[0] === 'aim' && o.sch ? AIM : a) };
  }
  let KEYS; const find = k => { if (!KEYS) { KEYS = {}; REG.o.forEach(z => { if (z.t === 'company' || z.t === 'government body') { const q = ORGX.key(z.n); KEYS[q] = KEYS[q] || z.id; } }); } return KEYS[k]; };
  let HOLD = [null, null]; const get = E.get = i => HOLD[0] === i + '|' + CASEKEY() ? HOLD[1] : (HOLD = [i + '|' + CASEKEY(), read(i)])[1];
  function CASEKEY() { return ENG.cases.length + ':' + ENG.runs.filter(r => r.cleared).length; }

  const LINK = { link: ['#47657A', '#F4F2ED', '#3E4A52'] };
  const wrap2 = t => { const L = ['']; String(t).replace(', ', ',\n').split(/ /).join(' ').split('\n').forEach((part, q) => { if (q) L.push(''); part.split(' ').forEach(w => { const k = L.length - 1; if (L[k] && (L[k] + ' ' + w).length > 21 && L.length < 3) L.push(w); else L[k] = (L[k] + ' ' + w).trim(); }); }); return L; };
  function drawing(i, W, H0) {
    const H = Math.min(H0, 700), D = get(i), o = D.o, cx = W / 2, cy = H / 2, R = Math.min(222, (H - 170) / 2), rad = d => d * Math.PI / 180; let bg = '', lk = '', fg = '';
    [0, 1].forEach(side => {
      const S = D.A.filter(a => a[3] === side), s = side ? 1 : -1, ang = S.length === 4 ? [-59, -20, 20, 59] : S.length === 3 ? [-48, 0, 48] : S.length === 2 ? [-30, 30] : [0];
      // twelve places a side, shared out so that every aspect with links shows at least one
      const want = S.map(a => (D.out[a[0]] || []).length), got = S.map(() => 0); let left = 11, any = 1; while (left > 0 && any) { any = 0; for (let k = 0; k < S.length && left > 0; k++) if (got[k] < Math.min(3, want[k])) { got[k]++; left--; any = 1; } }
      const hs = got.map(x => x || 1.1), st = Math.min(48, (H - 28) / (hs.reduce((a, b) => a + b, 0) + .25 * (S.length - 1))), gp = .25 * st;
      // each group of links sits level with its own aspect, and moves only as far as its neighbours push it
      const Y0 = S.map((a, k) => cy + R * Math.sin(rad(ang[k])) - hs[k] * st / 2 + (got[k] ? 0 : 22)); for (let k = 0; k < S.length; k++) Y0[k] = Math.max(Y0[k], k ? Y0[k - 1] + hs[k - 1] * st + gp : 14); for (let k = S.length - 1; k >= 0; k--) Y0[k] = Math.min(Y0[k], k < S.length - 1 ? Y0[k + 1] - hs[k] * st - gp : H - 14 - hs[k] * st);
      S.forEach((a, k) => {
        const th = rad(ang[k]), ax = cx + s * R * Math.cos(th), ay = cy + R * Math.sin(th), V = D.V[a[0]], on = E.a === a[0], sg = D.S[a[0]], K = LINK[sg] || SGN[sg], c0 = 34, X = q => cx + s * q * Math.cos(th), Y = q => cy + q * Math.sin(th);
        bg += `<line x1="${X(c0)}" y1="${Y(c0)}" x2="${X(R - 20)}" y2="${Y(R - 20)}" stroke="${K[0]}" stroke-width="${sg === 'none' || sg === 'link' ? 2 : on ? 7 : 5}"${sg === 'none' ? ' stroke-dasharray="5 5"' : ''}${E.a && !on ? ' opacity=".45"' : ''}/>`;
        const list = D.out[a[0]] || [];
        const lxAt = j => { const v = (Y0[k] + (j + .5) * st - cy) / (H * .62); return cx + s * (150 + 160 * Math.sqrt(Math.max(0, 1 - v * v))); }, bus = ax + s * (Math.min(...Array.from({ length: Math.max(1, got[k]) }, (_, j) => Math.abs(lxAt(j) - ax))) - 24); // one shared corner for the group, just short of its dots
        list.slice(0, got[k]).forEach((x, j) => {
          const y = Y0[k] + (j + .5) * st, yy = (y - cy) / (H * .62), lx = cx + s * (150 + 160 * Math.sqrt(Math.max(0, 1 - yy * yy))), q = `M${(ax + s * 21).toFixed(1)} ${ay.toFixed(1)}H${bus.toFixed(1)}V${y.toFixed(1)}H${(lx - s * 9).toFixed(1)}`, w = Math.floor((side ? W - lx : lx) - 24), cc = Math.max(10, Math.floor(w / 6.9)), dim = E.a && !on, cn = /[a-z]/.test(x.n) ? cc : Math.floor(cc * .78);
          lk += `<path d="${q}" fill="none" stroke="${on ? NAVY : '#BDB8AB'}" stroke-width="${on ? 2 : 1.4}"${dim ? ' opacity=".4"' : ''}/>`;
          const body = `<title>${esc(x.link ? (x.s.endsWith(' it') && !x.s.startsWith('it ') ? x.n + ' ' + x.s.slice(0, -2) + clean(o.n) : clean(o.n) + ' ' + x.s.replace(/^it /, '') + ' ' + x.n) : x.n + ', ' + x.s)}</title><rect x="${side ? lx - 10 : lx - w - 12}" y="${y - st / 2 + 2}" width="${w + 22}" height="${st - 4}" fill="#fff" fill-opacity=".01"/><circle cx="${lx}" cy="${y}" r="7.5" fill="${x.c || COL[x.k] || '#fff'}" stroke="${x.c === OX ? OX : '#8A8A8A'}"${x.link && !COL[x.k] ? ' stroke-dasharray="2.5 2"' : ''}/>${T(lx + s * 15, y - 1, cut(x.n, cn), { s: 12.5, w: 600, a: side ? 'start' : 'end', h: 1 })}${T(lx + s * 15, y + 13, cut(x.s, Math.floor(cc * (/[a-z]{4}/.test(x.s) ? .98 : .78))), { s: 11.5, c: SLATE, a: side ? 'start' : 'end', h: 1 })}`;
          fg += x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer"${dim ? ' opacity=".45"' : ''}>${body}</a>` : `<g ${x.at ? x.at + ' role="button" tabindex="0" style="cursor:pointer"' : ''}${dim ? ' opacity=".45"' : ''}>${body}</g>`;
        });
        const more = list.length - got[k], VL = wrap2(V), up = ang[k] < 0 || (S.length === 1 && got[k]), ly = up ? ay - 28 - 15 * VL.length - (more > 0 ? 14 : 0) : ay + 36, sd = Math.abs(ang[k]) === 20, lxx = sd ? ax + s * 26 : ax, an = !sd ? 'middle' : side ? 'end' : 'start'; // the top labels sit above their disc, clear of the beam
        fg += `<g data-asp="${a[0]}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${esc(a[1] + ': ' + V + (sg === 'link' ? '' : '. ' + SGN[sg][3]))}" style="cursor:pointer"><title>${esc(a[4])}</title><circle cx="${ax}" cy="${ay}" r="20" fill="${K[1]}" stroke="${K[0]}" stroke-width="${on ? 4 : 2.5}"${sg === 'none' ? ' stroke-dasharray="3 3"' : ''}/><g transform="translate(${ax - 9} ${ay - 9})">${ico(a[2], NAVY, 18)}</g>${T(lxx, ly, a[1], { s: 13.5, w: 600, a: an, h: 1 })}${VL.map((t, q) => T(lxx, ly + 15 * (q + 1), t, { s: 12.5, c: K[2], w: 600, a: an, h: 1 })).join('')}${more > 0 ? T(lxx, ly + 14 + 15 * VL.length, more.toLocaleString('en-CA') + ' more', { s: 11.5, c: SLATE, a: an, h: 1 }) : ''}</g>`;
      });
    });
    const core = `${N(cx, cy, { c: COL[o.k] ? o.k : 'un', i: OBJX.icon[o.t] || 'company', s: 64 })}`;
    return `<svg data-entity-map width="${W}" height="${H0}" style="display:block" role="group" aria-label="${esc(clean(o.n))}: its aspects and its links">${bg}${lk}${core}${fg}</svg>`;
  }
  const KEY = `<div data-entkey style="display:flex;align-items:center;gap:14px;height:32px;padding:0 18px;border-top:1px solid #ECE9E1;font-size:12.5px;color:${SLATE};white-space:nowrap"><b style="font-weight:600;color:${NAVY}">Lines</b>${[['stop', 'Stop'], ['wait', 'Pay attention'], ['ring', 'Signed'], ['go', 'Go'], ['none', 'Not known']].map(k => `<span style="display:flex;align-items:center;gap:6px"><svg width="24" height="8"><line x1="0" x2="24" y1="4" y2="4" stroke="${SGN[k[0]][0]}" stroke-width="${k[0] === 'none' ? 2 : 5}"${k[0] === 'none' ? ' stroke-dasharray="5 4"' : ''}/></svg>${k[1]}</span>`).join('')}<span style="flex:1"></span><b style="font-weight:600;color:${NAVY}">Dots: who controls it</b>${[['ca', 'Canada'], ['al', 'Ally'], ['us', 'United States'], ['of', 'Other foreign']].map(k => `<span style="display:flex;align-items:center;gap:6px"><i style="width:10px;height:10px;border-radius:5px;background:${COL[k[0]]}"></i>${k[1]}</span>`).join('')}<span style="display:flex;align-items:center;gap:6px"><i style="width:9px;height:9px;border-radius:5px;border:1px dashed #8A8A8A"></i>Not assessed</span></div>`;
  E.pane = (i, head) => { const H = (parseFloat(scr.style.height) || 900) - 136 - 64 - 33; const S = SGN[RISK.of(i).all]; return `${head}${drawing(i, 1040, H)}${KEY}`; };
  // one aspect in full: every link behind it, in the right-hand pane
  E.side = i => {
    const D = get(i), a = ASP.find(x => x[0] === E.a), L = D.out[E.a] || [], V = D.V[E.a]; if (!a || !V) { E.a = null; return null; }
    const row = x => { const b = `<i style="flex:none;width:11px;height:11px;margin-top:4px;border-radius:6px;box-sizing:border-box;background:${x.c || COL[x.k] || '#fff'};border:1px ${x.link && !COL[x.k] ? 'dashed' : 'solid'} ${x.c === OX ? OX : '#8A8A8A'}"></i><span style="min-width:0"><b style="font-weight:600;font-size:14px;overflow-wrap:anywhere">${esc(x.n)}</b><span style="display:block;font-size:13px;color:${SLATE}">${esc(x.s)}</span></span>`, st = `display:flex;gap:11px;padding:9px 0;border-top:1px solid #ECE9E1;line-height:1.35;color:${NAVY};text-decoration:none`; return x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer" style="${st}">${b}</a>` : `<div ${x.at ? x.at + ' role="button" tabindex="0"' : ''} style="${st}${x.at ? ';cursor:pointer' : ''}">${b}</div>`; };
    return `<div data-keep data-asp-full style="padding:18px 22px;color:${NAVY}"><span data-asp="" role="button" tabindex="0" style="cursor:pointer;font-size:13.5px;text-decoration:underline;text-underline-offset:3px">‹ The whole entity</span><div style="font-size:13.5px;color:${SLATE};margin-top:14px">${esc(a[1])}</div><div class="h" style="font-size:21px;font-weight:700;line-height:1.25">${esc(a[4])}</div><div style="font-size:15px;margin:6px 0 14px">${esc(V)}.${E.a === 'foci' && D.o.cb ? ' ' + esc(cut(D.o.cb.replace(/_/g, ' '), 160)) : ''}</div>${L.slice(0, 80).map(row).join('') || `<div style="font-size:14px;color:${SLATE}">Nothing to act on here.</div>`}${L.length > 80 ? `<div style="font-size:13px;color:${SLATE};padding:9px 0">and ${(L.length - 80).toLocaleString('en-CA')} more</div>` : ''}</div>`;
  };
  // organizations open on it; the dashboard and the other readings stay one click away
  MTS.view = 'entity'; const pane0 = MATTER.pane, P1 = on => `<span class="pill" data-mt-view="entity" role="button" tabindex="0" style="cursor:pointer;flex:none;${on ? 'background:#E2DED3;' : ''}color:${NAVY};font-weight:600">Entity</span>`;
  MATTER.pane = i => { if (MTS.view !== 'entity') return pane0(i).replace(/<span class="pill" data-mt-view="dash"/, P1(0) + '$&'); MTS.view = 'dash'; const h = pane0(i); MTS.view = 'entity'; return E.pane(i, h.match(/^<div class="ph" style="height:64px[\s\S]*?<\/div>(?=<div data-org-dash)/)[0].replace(/<span class="pill" data-mt-view="dash"[^>]*>/, m => P1(1) + m.replace('background:#E2DED3;', ''))); };
  E.on = i => MTS.view === 'entity' || !ORG(REG.o[i]);
  SEEN.ENT = ['a'];
  HOOKS.unshift((ev, q) => { let n;
    if ((n = q('[data-asp]'))) { E.a = E.a === n.dataset.asp ? null : n.dataset.asp || null; render(); return true; }
    if ((n = q('[data-endv]')) && cur()[0] === 'object') { ENDV.at = n.dataset.endv; PRD.mode = 'all'; PRD.peek = null; go('products'); return true; }
    if (q('[data-obj],[data-o],[data-go],[data-mt-view],[data-org-hop]')) E.a = null;
    return false; });
})();
