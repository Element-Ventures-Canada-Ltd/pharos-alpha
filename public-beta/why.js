/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Why a record matters to the person in the seat
// "Why it matters to you": one line for any record, worded for the seat in use, built only from what is on file. No link, no reason: it says so.
(function () {
  const m = v => 'C$' + (v >= 10 ? Math.round(v) + 'M' : v >= 1 ? v.toFixed(1) + 'M' : Math.max(1, Math.round(v * 1000)) + 'K'), nm = s => s.replace(/ \(.*/, ''), pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  let nb = null, un = null;
  const ix = () => { if (nb && nb.length === REG.o.length) return; nb = REG.o.map(() => []); REG.l.forEach(l => { nb[l[0]].push(l[1]); nb[l[1]].push(l[0]); }); un = REG.o.map((o, i) => o.t === 'company' && nb[i].every(j => REG.o[j].t === 'jurisdiction')); };
  window.unlinked = i => { ix(); return un[i]; };
  const SAY = {
    'Operations and supply chain': (L, C) => `You buy ${L.length === 1 ? 'that part' : 'those parts'}. ${C.length ? pl(C.length, 'order') + ' still ' + (C.length === 1 ? 'needs' : 'need') + ' your call.' : 'None of them needs your call.'}`,
    'Capital and commercial': (L, C, v) => C.length ? `${m(C.reduce((a, r) => a + r.annual, 0))} a year of that spending waits on a decision, so your money is exposed to it.` : 'None of that spending waits on a decision.',
    'Legal and regulatory': (L, C, v, o) => `${o.k === 'ca' ? 'Control is Canadian' : o.k === 'un' || !o.k ? 'Who controls it is not settled' : 'Control sits outside Canada'}, ${o.k === 'ca' ? 'which counts toward the 70% target; check permits on any foreign input' : 'so check permits and ownership before you rely on it'}.`,
    'Trade and cooperation': (L, C, v, o) => o.k === 'ca' ? 'This spending already stays in Canada.' : o.k === 'al' ? 'It is an allied source you could team with.' : 'This spending leaves Canada and its allies.',
    'Human capital and IP': L => `The people who make ${L.length === 1 ? 'that part' : 'those parts'} are the people you need to train.`,
    'Science and engineering': (L, C) => C.length ? `${pl(C.length, 'part')} it is named on ${C.length === 1 ? 'has' : 'have'} an open question you can help settle.` : 'No open question sits on its parts.',
    'Governance and project management': (L, C) => C.length ? `${pl(C.length, 'decision')} on its parts can hold up the launch date.` : 'Nothing on its parts holds up the launch date.' };
  window.whyLine = function (i) {
    ix(); const o = REG.o[i], seat = SAY[window.SEAT] ? window.SEAT : '', on = window.depPlace && (o.t === 'company' || o.t === 'government body') ? depPlace(i).L : [];
    if (on.length) { const v = on.reduce((a, r) => a + r.annual, 0), C = on.filter(r => !r.cleared), top = on.slice().sort((a, b) => b.annual - a.annual)[0], body = o.t === 'government body', how = body ? 'Organizations it backs are named on' : depPlace(i).how === 'named on' ? 'It is on record as a possible source for' : 'What it makes could go into';
      return { ok: 1, t: `${how} ${pl(on.length, 'part')} of the launch, ${m(v)} a year. The largest is ${nm(top.l.n)}. ${seat ? SAY[seat](on, C, v, o) : 'Pick a seat to see what that means for your job.'}`, id: top.l.id, act: 'Open its largest part' }; }
    if (un[i]) { const j = nb[i].map(x => REG.o[x].n)[0]; return { ok: 0, t: `${j ? 'On record in ' + j : 'On record'}, no link to this launch yet. Nothing on file says it matters to you today.`, go: 'issues', act: 'See the gaps it could be checked against' }; }
    const ks = nb[i].map(x => REG.o[x]), org = ks.filter(x => x.t === 'company').length, big = ks.filter(x => !/^(jurisdiction|person)$/.test(x.t)).sort((a, b) => nb[REG.o.indexOf(b)].length - nb[REG.o.indexOf(a)].length)[0];
    if (o.t === 'company' || o.t === 'government body') return { ok: 0, t: `Linked to ${big ? nm(big.n) : 'other records'}, but not to a costed part of this launch yet.`, go: 'issues', act: 'See the gaps it could be checked against' };
    return { ok: ks.length ? 1 : 0, t: ks.length ? `${org ? pl(org, 'organization') + ' on record ' + (org === 1 ? 'is' : 'are') + ' tied to it' : 'It ties to ' + (big ? nm(big.n) : pl(ks.length, 'record'))}${org && big && big.t !== 'company' ? ', and it feeds into ' + nm(big.n) : ''}.` : 'On record, no link to this launch yet.', go: 'issues', act: 'See the gaps by seat' };
  };
  window.whyBox = function (i) { const w = whyLine(i); return `<div data-why="${w.ok}" data-keep style="border-left:3px solid ${w.ok ? '#051C2C' : '#B3B3B3'};padding:2px 0 2px 11px;margin:8px 0 12px"><b style="font-size:13px;color:${w.ok ? '#051C2C' : '#4D4D4D'}">Why it matters to you</b><div style="font-size:13px;line-height:1.45;color:#051C2C;margin-top:2px">${esc(w.t)}</div><span ${w.id ? `data-case="${esc(w.id)}"` : `data-go="${w.go}"`} style="cursor:pointer;color:#051C2C;font-weight:600;font-size:12.5px">${w.act} ›</span></div>`; };
})();
