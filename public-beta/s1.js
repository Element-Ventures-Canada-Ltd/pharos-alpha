/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Screens 1 to 4: Cases, Investigation, Case and write-back, Watchtower
const S = [];
function stream(w4) {
  // the screening stream: one drawing in place of counter tiles
  return `<svg width="1440" height="98" style="position:absolute;top:52px;left:0">
  <path d="M20 14H400C440 14 440 24 480 24H800V70H480C440 70 440 82 400 82H20Z" fill="#F4F2ED"/>
  <path d="M480 24H800V70H480Z" fill="#E2DED3"/>
  <path d="M800 24C850 24 850 12 900 12H1090V43H900C850 43 850 55 800 55Z" fill="#8DB8A8"/>
  <path d="M800 55C850 55 850 54 900 54H1090V64H900C850 64 850 65 800 65Z" fill="#B07F2C"/>
  <path d="M800 65C850 65 850 79 900 79H1090V84H900C850 84 850 70 800 70Z" fill="#E2DED3"/>
  <text x="36" y="44" class="m" font-size="19" fill="#051C2C">${w4 ? '18 rules live' : `${PD.counts.links.toLocaleString('en-CA')} links · ${ENG.screened} bill lines`}</text>
  <text x="36" y="63" font-size="12" fill="#3E4A52">${w4 ? 'across 10 of the 13 Annex B risk families, on 11 sources' : `screened against ${ENG.rules.length} rules, across ${PD.counts.objects.toLocaleString('en-CA')} entities`}</text>
  <text x="496" y="46" class="m" font-size="19" fill="#051C2C">${w4 ? '15 agents' : `${ENG.flagged} flagged`}</text>
  <text x="496" y="63" font-size="12" fill="#051C2C">${w4 ? '120 runs today, each logged and graded' : 'each one opens an agent run'}</text>
  <text x="916" y="32" font-size="12" fill="#1F7A5C"><tspan class="m" font-size="14" font-weight="600">${w4 ? 82 : ENG.cleared}</tspan>  cleared by agents, reason on file</text>
  <text x="1100" y="64" font-size="12" fill="#8A6420"><tspan class="m" font-size="14" font-weight="600">${w4 ? 27 : ENG.person}</tspan>  sent to a person</text>
  <text x="1100" y="86" font-size="12" fill="#051C2C"><tspan class="m" font-size="14">${w4 ? 11 : ENG.flagsTotal}</tspan>  ${w4 ? "still running" : "rule hits in all"}</text>
  <line x1="1236" y1="14" x2="1236" y2="84" stroke="#DAD5C8"/>
  <text x="1250" y="28" class="l" font-size="11" fill="#3E4A52">${w4 ? 'Rule hygiene this month' : 'Behind the open cases'}</text>
  <text x="1250" y="50" class="m" font-size="17" fill="#051C2C">${w4 ? '4 rules into 2' : 'C$618M a year'}</text>
  <text x="1250" y="68" font-size="11.5" fill="#3E4A52">${w4 ? '1,952 fewer alerts a month' : 'of launch and satellite work'}</text>
  <text x="1250" y="83" font-size="11.5" fill="#3E4A52">${w4 ? '' : 'on the 2030 objective'}</text></svg>`;
}
function mini(cols, brk) { // mini trace glyph: dots = hops, red = where it breaks
  let g = `<svg width="92" height="16" style="flex:none">`;
  cols.forEach((c, i) => { const x = 8 + i * 19; if (i) g += `<line x1="${x - 13}" y1="8" x2="${x - 6}" y2="8" stroke="${i === brk ? '#051C2C' : '#BDB8AB'}" stroke-width="${i === brk ? 2 : 1.3}"/>`; g += c === 'un' ? `<circle cx="${x}" cy="8" r="4.5" fill="#fff" stroke="#9A9A9A" stroke-dasharray="2 2"/>` : `<circle cx="${x}" cy="8" r="5" fill="${C[c]}"/>`; if (i === brk) g += `<circle cx="${x}" cy="8" r="7.5" fill="none" stroke="#051C2C" stroke-width="1.5"/>`; });
  return g + '</svg>';
}
const RUNS = [
  ['Ownership Investigator 01', 'A candidate changed hands in the last year', 'Turbine blisk (TP-310)', 'MLV · turbopump', ['ca', 'ca', 'us', 'un', 'ca'], 2, 'Tracing who controls each of the five named candidates', '0:04', 'watch'],
  ['Source Investigator 03', 'No Canadian or allied source on record', 'Cryogenic bearings (TP-420)', 'MLV · turbopump', ['of', 'al', 'un', 'ca'], 0, 'Reading the allied makers’ export terms', '0:11', 'run'],
  ['Source Investigator 07', 'One named source only', 'Rocket-grade dynamic seals', 'MLV · turbopump', ['us', 'un', 'ca'], 0, 'Searching the registry for a second maker', '0:19', 'run'],
  ['Materials Investigator 02', 'Named candidates, none Canadian or allied', 'Titanium alloy powder (TP-920)', 'MLV · feedstock', ['us', 'of', 'ca', 'ca'], 0, 'Reading trade flows by country of origin', '0:26', 'run'],
  ['Permit Investigator 01', 'A US-origin part needs an export permit', 'Turbine start system (TP-550)', 'MLV · turbopump', ['us', 'ca', 'ca'], 0, 'Checking flow-down terms against the zero-US objective', '0:41', 'run'],
  ['Capacity Investigator 04', 'Only one test site on record', 'Engine acceptance hot-fire', 'MLV · test service', ['un', 'ca', 'ca'], 0, 'One stand, not operating until 2028. Sent with a co-funding option', '6 m', 'per'],
  ['People Investigator 01', 'Roles with no training pathway', 'Test, build and flight crews', 'MLV and ESCP-P · people', ['ca', 'ca', 'ca'], 0, '380 roles by 2032, no pathway. Sent with a pilot plan', '9 m', 'per'],
  ['Source Investigator 05', 'No Canadian or allied source on record', 'Turbine nozzle ring (TP-320)', 'MLV · turbopump', ['ca', 'ca', 'ca', 'ca'], -1, 'A Canadian-controlled source is on record', '12 m', 'clr'],
  ['Ownership Investigator 02', 'A candidate changed hands in the last year', 'Nickel alloy powder (TP-910)', 'MLV · feedstock', ['ca', 'ca', 'ca'], -1, 'Prime Powders: Canadian control, no change on record', '15 m', 'clr']
];
S.push(() => {
  const st = { watch: `<span class="btn" style="padding:5px 10px;font-size:12px">Watch ${ico('out', '#051C2C', 12)}</span>`, run: `<span class="chip c-run">Running</span>`, per: `<span class="chip c-per">Sent to a person</span>`, clr: `<span class="chip c-clr">${ico('check', '#1F7A5C', 11)} Cleared</span>` };
  const rows = RUNS.map((r, i) => `<div class="row ${i === 0 ? 'on' : ''}" data-case="${r[9] || ''}"><div class="a"><b>${ico('bolt', '#051C2C', 12)} ${r[0]}</b><span>${r[1]}</span></div><div class="o"><b>${r[2]}</b><span>${r[3]}</span></div>${mini(r[4], r[5])}<div class="w">${r[6]}</div><div style="width:118px;flex:none;text-align:right">${st[r[8]]}</div></div>`).join('');
  const cases = ENG.top3.map(c => `<div style="display:flex;gap:12px;padding:8px 14px;border-bottom:1px solid #F4F2ED;align-items:flex-start;height:76px">
    <svg width="34" height="34" style="flex:none">${N(17, 17, { c: c[6], i: 'part', s: 30, red: true })}</svg>
    <div style="flex:1;min-width:0"><b class="h" style="font-size:13.5px">${c[0]}</b><span style="color:#3E4A52;font-size:12.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c[1]}</span><span style="font-size:12.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden"><b style="color:#051C2C">${c[2]}</b> ${c[3]}</span></div>
    <div style="width:186px;flex:none;text-align:right;white-space:nowrap"><span class="chip c-per">${c[5]}</span><div style="font-size:11.5px;color:#3E4A52;margin-top:4px">owner: ${c[4]}</div></div></div>`).join('');
  // rules firing matrix
  const fam = []; ENG.rules.forEach(r => { let f = fam.find(x => x[0] === r.fam); if (!f) fam.push(f = [r.fam, []]); f[1].push(r.name); });
  let y = 18, mx = '', seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const open = {};
  fam.forEach(f => {
    mx += `<text x="14" y="${y}" class="l" font-size="10.5" fill="#051C2C">${f[0]}</text>`; y += 18;
    f[1].forEach(r => {
      mx += `<text x="14" y="${y + 4}" font-size="11.5" fill="#051C2C">${r.length > 40 ? r.slice(0, 39) + '…' : r} <tspan class="m" fill="#7A7A7A" font-size="10.5">${ENG.hits[r].length}</tspan></text><line x1="296" y1="${y}" x2="524" y2="${y}" stroke="#ECE9E1"/>${ENG.hits[r].length > 26 ? `<text x="530" y="${y + 4}" class="m" font-size="10.5" fill="#7A7A7A">+${ENG.hits[r].length - 26}</text>` : ''}${ENG.topc[r] ? `<text x="14" y="${y + 20}" font-size="11" fill="#051C2C">largest open case: ${ENG.topc[r]}</text>` : ''}`;
      const H = ENG.hits[r].slice().sort((a, b) => b - a), n = Math.min(H.length, 26);
      for (let i = 0; i < n; i++) { const x = 300 + i * 8.5, cl = H[i]; mx += `<circle cx="${x.toFixed(0)}" cy="${y}" r="3.2" fill="${cl ? '#fff' : '#BDB8AB'}" stroke="${cl ? '#8A8A8A' : '#BDB8AB'}" stroke-width="1.1"/>`; }
      if (open[r]) { mx += `<circle cx="410" cy="${y}" r="4.5" fill="#A61C28"/>` + L(415, y, 434, open[r][1], { red: true, w: 1.4 }) + `<circle cx="438" cy="${open[r][1]}" r="3" fill="#A61C28"/><text x="446" y="${open[r][1] + 4}" font-size="12" font-weight="600" fill="#051C2C">${open[r][0]}</text>`; }
      y += window.LIVE ? 44 : 22;
    }); y += 6;
  });
  mx += `<text x="14" y="${y + 14}" font-size="11.5" fill="#3E4A52">${ENG.rules.length} rules run, across ${Object.keys(ENG.famHits).length} of the 13 Annex B families.</text><text x="14" y="${y + 30}" font-size="11.5" fill="#3E4A52">Transport, environmental and planning have no rule yet.</text>`;
  // feed bars
  let bars = ''; for (let i = 0; i < 30; i++) { const h = 8 + Math.round(rnd() * 26) + (i === 23 ? 22 : 0); bars += `<rect x="${14 + i * 8.6}" y="${52 - h}" width="5.6" height="${h}" rx="1" fill="${i === 23 ? '#051C2C' : '#E2DED3'}"/>`; }
  const _dnd = REG.o.filter(o => o.m && o.m.dnd_n), _aw = _dnd.reduce((a, o) => a + (o.m.dnd_n || 0), 0), _tl = window.TRADE ? ENG.lines.filter(l => window.tradeLine && tradeLine(l.n)).length : 0, _crc = PD.bills.mlv.lines.length;
  const feeds = [['Federal contracts over C$10,000', 'open.canada.ca', _aw.toLocaleString('en-CA') + ' DND awards joined to ' + _dnd.length + ' firms', 'Pharos public node'], ['Company registers', 'registry of ' + REG.o.length.toLocaleString('en-CA') + ' records', (REG.sg ? REG.sg.toLocaleString('en-CA') + ' Singapore companies added ' + (+SG.as_at.slice(8)) + ' Dec' : 'no new register load'), 'Pharos public node'], ['Canada Rocket Company bill of materials', 'JSON file from the firm', _crc + ' lines on the MLV bill, as of ' + (PD.as_of || REG.as_of), 'CRC node'], ['Research feed, checked signals', 'daily research loop', (window.WEEK ? WEEK.L.length : (window.SIG || []).length) + ' reports, each with a named source, ' + (+SIG_AS_OF.slice(8)) + ' Dec', 'Pharos public node']]
    .map(f => `<div style="display:flex;gap:10px;align-items:center;height:30px;border-bottom:1px solid #F4F2ED;font-size:12.5px">${ico('db', '#051C2C', 13)}<b style="width:250px;color:#051C2C;font-weight:600">${f[0]}</b><span style="width:160px;color:#3E4A52">${f[1]}</span><span title="${f[2]}" style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${f[2]}</span></div>`).join('');
  return `${topbar('Cases')}${stream()}
  <div class="pane" style="left:0;top:150px;width:860px;height:484px"><div class="ph"><span class="h">Agent runs</span><span class="chip c-run">${ENG.flagged} runs</span><span class="sp" style="flex:1"></span><span style="font-size:12px;color:#3E4A52">hop trace: who controls each step, ringed where it breaks</span></div>${rows}</div>
  <div class="pane" style="left:0;top:634px;width:860px;height:${240 + extraH()}px">${window.WEEK && WEEK.pane ? WEEK.pane(feeds, 240 + extraH()) : `<div class="ph"><span class="h">Feed</span><span style="font-size:12px;color:#3E4A52">registry records by date on record, and the latest checked signal</span></div>
    <div style="display:flex;gap:18px;padding:10px 14px 0 0"><svg width="280" height="60">${(window.__regDates || []).map((v, i) => { const h = 4 + Math.round(Math.log10(v + 1) * 13); return `<rect x="${14 + i * 7.6}" y="${56 - h}" width="5" height="${h}" rx="1" fill="${i > __regDates.length - 4 ? '#051C2C' : '#E2DED3'}"/>`; }).join('')}</svg><div style="font-size:12px;color:#3E4A52;padding-top:8px;width:520px">${window.SIG ? '<b style="color:#051C2C">' + esc(SIG[0].n) + ':</b> ' + esc(SIG[0].t) + '. Sent to ' + esc(SIG[0].seat) + '. The feed is a snapshot refreshed by the daily research loop; nothing is pushed between refreshes.' : 'No signal on file.'}</div></div>
    <div style="padding:6px 14px">${feeds}</div>`}</div>
  <div class="pane vr" style="left:860px;top:150px;width:580px;height:262px"><div class="ph"><span class="h">Open cases</span><span class="chip c-per">${ENG.person}</span><span class="sp" style="flex:1"></span><span style="font-size:12px;color:#051C2C;font-weight:600">All cases ${ico('out', '#051C2C', 11)}</span></div>${cases}</div>
  <div class="pane vr" style="left:860px;top:412px;width:580px;height:${462 + extraH()}px"><div class="ph"><span class="h">Rules firing</span><span style="font-size:11.5px;color:#3E4A52"><span style="color:#1F7A5C">●</span> cleared by an agent&nbsp;&nbsp; <span style="color:#B07F2C">●</span> sent to a person&nbsp;&nbsp; <span style="color:#A61C28">●</span> largest open case</span></div><svg width="580" height="${424 + extraH()}">${mx}</svg></div>
  ${foot(5, 'Cases, the operating pane', 'RFI 2.2(a) one interface, 2.2(c) and Annex A Q11 continuous sensing and alerts, Q5 all Annex B risks')}`;
});

// ---------- 2 Investigation
S.push(() => {
  const g = `<svg width="740" height="700">
  <text x="70" y="26" class="l" font-size="10.5" fill="#3E4A52" text-anchor="middle">Feedstock</text><text x="250" y="26" class="l" font-size="10.5" fill="#3E4A52" text-anchor="middle">Named candidates</text><text x="440" y="26" class="l" font-size="10.5" fill="#3E4A52" text-anchor="middle">Bill line</text><text x="590" y="26" class="l" font-size="10.5" fill="#3E4A52" text-anchor="middle">What it goes into</text>
  ${L(87, 110, 233, 110)}${L(87, 430, 233, 400, { col: '#051C2C' })}
  ${L(267, 110, 416, 296, { dash: 1 })}${L(267, 240, 416, 304, { dash: 1 })}${L(267, 400, 416, 318, { red: 1 })}${L(267, 560, 416, 326, { dash: 1 })}
  ${L(464, 310, 528, 310, { red: 1 })}${L(562, 310, 613, 310, { red: 1 })}${L(630, 293, 630, 187, { v: 1, red: 1 })}${L(630, 327, 630, 453, { v: 1, red: 1 })}
  ${N(70, 110, { c: 'ca', i: 'material', t: ['Nickel alloy powder'], sub: 'Prime Powders, Canada' })}
  ${N(70, 430, { c: 'us', i: 'test', t: ['Hot isostatic pressing'], sub: 'same US owner', subc: '#051C2C' })}
  ${N(250, 110, { c: 'ca', i: 'company', t: ['NordSpace Ventures'], sub: 'prints its own engines' })}
  ${N(250, 240, { c: 'ca', i: 'company', t: ['Canada Rocket Company'], sub: 'control review open' })}
  ${N(250, 400, { c: 'us', i: 'company', red: 1, t: ['Burloak Technologies'], sub: 'sold 12 May 2026', subc: '#051C2C' })}
  ${N(250, 560, { c: 'un', i: 'company', t: ['Fraunhofer ILT'], sub: 'no controller on record' })}
  ${N(440, 310, { c: 'un', i: 'part', s: 44, halo: 1, t: ['Turbine blisk (TP-310)'], sub: 'C$0.58M a flight · no source today' })}
  ${N(545, 310, { col: '#051C2C', i: 'part', t: ['Turbopump'] })}
  ${N(630, 310, { col: '#051C2C', i: 'system', t: [] })}<text x="654" y="308" font-size="12" font-weight="600" fill="#051C2C">MLV</text><text x="654" y="323" font-size="11" fill="#3E4A52">C$127.9M</text>
  ${N(630, 170, { col: '#051C2C', i: 'mission', side: 't', t: ['ESCP-P launches'] })}
  ${N(630, 470, { col: '#051C2C', i: 'mission', t: ['Orbit from Canada by 2030'], sub: '75% Canadian content' })}
  <g transform="translate(150,456)"><rect width="286" height="24" rx="4" fill="#F4F2ED"/><text x="10" y="16" font-size="11.5" fill="#051C2C" font-weight="600">Ownership rule · changed hands inside 12 months</text></g>
  <g transform="translate(318,222)"><rect width="280" height="24" rx="4" fill="#F4F2ED"/><text x="10" y="16" font-size="11.5" fill="#051C2C" font-weight="600">Source rule · none qualified in Canada or allies</text></g>
  <text x="330" y="180" font-size="10.5" fill="#3E4A52">dashed: could supply, not yet stated</text><g transform="translate(486,44)"><rect width="234" height="26" rx="13" fill="#fff" stroke="#DAD5C8"/><text x="14" y="17" font-size="11.5" fill="#051C2C"><tspan font-weight="600">Trace</tspan> · hop 4 of 5 · grows as the agent reads</text></g>
  <g transform="translate(20,630)"><text y="0" class="l" font-size="10.5" fill="#3E4A52">Who controls it</text>
  ${[['ca', 'Canada', 0], ['al', 'Ally or middle power', 84], ['us', 'United States', 232], ['of', 'Other foreign', 340], ['un', 'Not on record', 446]].map(k => `<g transform="translate(${k[2]},14)">${k[0] === 'un' ? '<rect width="12" height="12" rx="3" fill="#fff" stroke="#9A9A9A" stroke-dasharray="2 2"/>' : `<rect width="12" height="12" rx="3" fill="${C[k[0]]}"/>`}<text x="18" y="10.5" font-size="11.5" fill="#3E4A52">${k[1]}</text></g>`).join('')}
  <line x1="0" y1="48" x2="30" y2="48" stroke="#051C2C" stroke-width="2.2"/><text x="38" y="52" font-size="11.5" fill="#3E4A52">the path the finding travels: one line can hold a C$127.9M vehicle</text></g></svg>`;
  const audit = [['part', 'Bill line', 'Turbine blisk (TP-310), MLV'], ['company', 'Candidates', '5 named, 1 with a control change'], ['agency', 'Ownership record', 'Samuel, Son &amp; Co. to i3D Manufacturing, 12 May 2026'], ['rule', 'Control class', 'Burloak: Canada to United States'], ['test', 'Qualification', 'none on record for 4 of 5'], ['mission', 'Reach', 'MLV, ESCP-P launches, 2030 objective'], ['db', 'Sources read', '6, the newest dated 19 Dec 2026']]
    .map(a => `<div class="kv"><span class="k">${ico(a[0], '#051C2C', 14)}</span><div><b>${a[1]}</b><br><span>${a[2]}</span></div></div>`).join('');
  const steps = [['Registry', 'Read the bill line and every named candidate', 'match (l:BillLine {id:"mlv-1.1.1.1.8"})\n  -[:COULD_SUPPLY]-(c:Company) return c', '5 candidates. None has a stated supply; all are capability candidates.'],
  ['Ownership', 'Checked each candidate’s controller and its date', 'match (c)-[o:OWNED_BY]->(p)\n  where o.since > date("2025-12-20")', 'Burloak Technologies: sold 12 May 2026. New controller is in the United States.'],
  ['Bills of materials', 'Followed the line up to the system and the mission', 'match path = (l)-[:PART_OF*]->(s:System)\n  -[:SERVES]->(m:Mission)', 'Blisk, turbopump, engine, MLV. One of 10 gates on C$618M a year.'],
  ['Rules', 'Tested the two rules that flagged it', '', '<span class="chip c-vio">Violated</span> A candidate changed hands in the last year<br><span class="chip c-vio" style="margin-top:4px">Violated</span> No Canadian or allied source on record'],
  ['Courses', 'Costed Build, Partner and Buy against the 2029 ready date', '', 'Partner is cheapest that stays Canadian: C$0.2M to C$0.9M to qualify, ready 2029.']]
    .map(s => `<div class="step"><span class="lab">${s[0]}</span><div style="font-weight:600;color:#051C2C;margin-top:2px">${s[1]}</div>${s[2] ? `<div class="q">${s[2]}</div>` : ''}<div class="r">${s[3]}</div></div>`).join('');
  return `${topbar('Cases')}<div class="modalshade"></div>
  <div class="modal" style="left:24px;top:66px;width:1392px;height:800px;overflow:hidden">
   <div style="height:44px;display:flex;align-items:center;gap:10px;padding:0 16px;border-bottom:1px solid #DAD5C8">${ico('bolt', '#051C2C', 15)}<b class="h" style="font-size:14.5px">Ownership Investigator 01</b><span style="color:#3E4A52">Turbine blisk (TP-310) · run 4 of 5 steps · started 08:14</span><span class="sp" style="flex:1"></span>${fedchip('Pharos public node')}<span style="color:#3E4A52;font-size:16px">✕</span></div>
   <div style="position:absolute;left:0;top:44px;bottom:0;width:296px;border-right:1px solid #DAD5C8">
     <div style="padding:12px 14px 4px" class="lab">What the agent read</div>${audit}
     <div style="padding:14px 14px 6px" class="lab">Rules flagged</div>
     <div style="padding:0 14px;font-size:12.5px"><div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #F4F2ED"><span>A candidate changed hands in the last year</span><span class="chip c-vio">Violated</span></div><div style="display:flex;justify-content:space-between;padding:5px 0"><span>No Canadian or allied source on record</span><span class="chip c-vio">Violated</span></div></div>
     <div style="position:absolute;left:0;right:0;bottom:0;padding:14px;border-top:1px solid #DAD5C8;background:#F8F7F3"><span class="lab" style="color:#051C2C">The call</span>
       <div style="font-size:15px;line-height:1.3;color:#051C2C;margin:4px 0 4px"><b>Partner.</b> Qualify the blisk at NordSpace’s print cell on Prime Powders nickel powder.</div>
       <div style="font-size:12px;color:#3E4A52;margin-bottom:10px">Ready 2029. Burloak stays as an outside second source. Basis and costs open on click.</div>
       <span class="btn" style="width:100%;justify-content:center">Escalate to Operations and supply chain</span></div></div>
   <div style="position:absolute;left:296px;top:44px;width:740px;bottom:0">${g}</div>
   <div style="position:absolute;right:0;top:44px;width:356px;bottom:0;border-left:1px solid #DAD5C8"><div style="padding:12px 14px 6px;display:flex;justify-content:space-between"><span class="h">Chain of thought</span><span style="font-size:11.5px;color:#3E4A52">every step logged and graded</span></div>${steps}</div>
  </div>${foot(6, 'Investigation, one agent run opened', 'RFI 2.2(b) multi-tier mapping, Annex A Q3 tier depth and confidence, Q4 mapping by item, Q16 trainable AI; Annex B ownership, manufacturing')}`;
});

// ---------- 3 Case and write-back
S.push(() => {
  const flow = `<svg width="1080" height="150">
   ${L(77, 60, 213, 60)}${L(247, 60, 383, 60, { red: 1, lab: 'control changed 12 May' })}${L(417, 60, 553, 60, { red: 1 })}${L(587, 60, 723, 60, { red: 1 })}${L(757, 60, 893, 60, { red: 1, lab: 'C$618M a year gated' })}
   ${N(60, 60, { c: 'ca', i: 'material', t: ['Nickel alloy powder'], sub: 'Prime Powders' })}${N(230, 60, { c: 'us', i: 'company', red: 1, t: ['Burloak Technologies'], sub: 'named candidate', subc: '#051C2C' })}${N(400, 60, { c: 'un', i: 'part', halo: 0, t: ['Turbine blisk (TP-310)'], sub: 'no source today' })}${N(570, 60, { col: '#051C2C', i: 'part', t: ['Turbopump'], sub: 'C$8.5M a flight' })}${N(740, 60, { col: '#051C2C', i: 'system', t: ['MLV'], sub: 'C$127.9M a flight' })}${N(910, 60, { col: '#051C2C', i: 'mission', t: ['Orbit from Canada by 2030'], sub: 'and ESCP-P launches' })}</svg>`;
  const steps = [['Escalate to Operations and supply chain', 'done 08:31, written back', 1], ['Ask NordSpace for a blisk print trial on Prime Powders powder', 'owner: Science and engineering', 0], ['Open a qualification line in the 2027 plan, C$0.2M to C$0.9M', 'owner: Capital and commercial', 0], ['Keep Burloak on record as an outside second source', 'owner: Legal and regulatory', 0]]
    .map(s => `<div style="display:flex;gap:10px;align-items:center;height:40px;border-bottom:1px solid #F4F2ED"><span style="width:20px;height:20px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;${s[2] ? 'background:#1F7A5C' : 'border:1.5px solid #BDB8AB'}">${s[2] ? ico('check', '#fff', 12, 2.2) : ''}</span><b style="font-weight:600;color:#051C2C;flex:1">${s[0]}</b><span style="font-size:12px;color:#3E4A52">${s[1]}</span></div>`).join('');
  const bt = `<svg width="600" height="150"><line x1="10" y1="96" x2="490" y2="96" stroke="#DAD5C8"/>
   ${['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'].map((m, i) => `<text x="${10 + i * 82}" y="112" class="m" font-size="10" fill="#7A7A7A">${m} 2026</text>`).join('')}
   <line x1="196" y1="20" x2="196" y2="96" stroke="#051C2C" stroke-dasharray="3 3"/><text x="202" y="28" font-size="11" fill="#051C2C">12 May: sale closes</text>
   <rect x="196" y="58" width="282" height="14" rx="3" fill="#47657A"/><text x="204" y="69" font-size="10.5" fill="#051C2C" font-weight="600">this rule: flags 9 lines the same week</text>
   <rect x="452" y="78" width="26" height="14" rx="3" fill="#BDB8AB"/><text x="446" y="89" font-size="10.5" fill="#3E4A52" text-anchor="end">today’s rules: first flag 5 Dec, by a manual scan</text>
   <text x="10" y="136" font-size="12" fill="#051C2C"><tspan font-weight="600" fill="#051C2C">Seven months earlier</tspan>, on 9 lines worth C$41M a year. 2 false alarms in the year.</text></svg>`;
  return `${topbar('Cases')}
  <div style="position:absolute;left:0;top:52px;right:0;height:112px;padding:14px 24px;border-bottom:1px solid #DAD5C8"><span style="font-size:12px;color:#3E4A52">Cases  ›  Hot-section printing</span>
   <div style="display:flex;align-items:flex-end;gap:30px"><div style="flex:1"><div class="h" style="font-size:22px;margin-top:2px">Turbine blisk (TP-310)</div>
   <div class="ser" style="font-size:19px;color:#051C2C;margin-top:2px">A named print candidate moved to US control in May. Partner with a Canadian-controlled print cell now and the 2029 ready date holds.</div></div>
   <div style="text-align:right"><div class="mono" style="font-size:24px;color:#051C2C">C$618M a year</div><div style="font-size:12px;color:#3E4A52">gated, one of 10 gates on the 2030 objective</div></div></div></div>
  <div style="position:absolute;left:0;top:164px;width:170px;bottom:26px;border-right:1px solid #DAD5C8;padding:14px 0">${[['Overview', '', 1], ['Rules', '2'], ['Annotations', '4'], ['Sources', '6'], ['Ledger', '3']].map(n => `<div style="padding:8px 24px;font-weight:600;color:${n[2] ? '#051C2C' : '#3E4A52'};${n[2] ? 'background:#F4F2ED;border-left:2px solid #051C2C' : ''}">${n[0]} <span class="mono" style="font-size:11px;color:#051C2C">${n[1]}</span></div>`).join('')}</div>
  <div class="pane" style="left:170px;top:164px;width:640px;height:230px;border-top:0"><div class="ph"><span class="h">Next steps</span><span class="chip c-run">1 of 4 done</span></div><div style="padding:2px 14px">${steps}</div></div>
  <div class="pane vr" style="left:810px;top:164px;width:630px;height:230px;border-top:0"><div class="ph"><span class="lab" style="color:#051C2C">Proposed rule, waiting for approval</span></div><div style="padding:8px 14px 0"><b class="h" style="font-size:14px">Flag any line above C$0.1M a year when a named candidate changes hands</b>${bt}</div></div>
  <div class="pane" style="left:170px;top:394px;right:0;height:218px"><div class="ph"><span class="h">Where it sits</span><span style="font-size:12px;color:#3E4A52">from feedstock to the mission; navy is the path this case travels</span></div><div style="padding:20px 60px">${flow}</div></div>
  <div class="pane" style="left:170px;top:612px;right:0;bottom:26px;background:#F8F7F3">
   <div class="ph"><span class="h">Escalated to Operations and supply chain, and written back</span><span class="sp" style="flex:1"></span><span class="btn" style="padding:5px 10px;font-size:12px">${ico('check', '#051C2C', 12, 2.2)} Written back to DND’s risk register</span></div>
   <div style="display:flex;gap:0;padding:12px 60px 6px;align-items:stretch">
    <div style="width:360px;background:#fff;border:1px solid #DAD5C8;border-radius:8px;padding:8px 14px"><div style="display:flex;justify-content:space-between"><b class="h">PHAROS</b>${fedchip('Pharos public node')}</div>
      ${[['Investigation', 'inv-0412-blisk'], ['Finding', 'Control change at a named candidate'], ['Call', 'Partner · NordSpace, Prime Powders'], ['Ledger entry', 'sha 9f2c…e41a']].map(k => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:3px 0;border-top:1px solid #F4F2ED;margin-top:3px"><span style="color:#3E4A52">${k[0]}</span><b style="font-weight:600">${k[1]}</b></div>`).join('')}</div>
    <svg width="304" height="150" style="flex:none"><line x1="14" y1="62" x2="284" y2="62" stroke="#051C2C" stroke-width="2"/><path d="M276 56l9 6-9 6" fill="none" stroke="#051C2C" stroke-width="2"/><text x="152" y="52" text-anchor="middle" font-size="12" fill="#051C2C"><tspan font-weight="600">Write-back:</tspan> risk entry, case and evidence</text>
      <line x1="20" y1="112" x2="290" y2="112" stroke="#47657A" stroke-width="1.6" stroke-dasharray="5 4"/><path d="M28 106l-9 6 9 6" fill="none" stroke="#47657A" stroke-width="1.6"/><text x="152" y="134" text-anchor="middle" font-size="12" fill="#3E4A52">Case number now, the approver’s decision later</text></svg>
    <div style="width:400px;background:#fff;border:1px solid #DAD5C8;border-radius:8px;padding:8px 14px"><div style="display:flex;justify-content:space-between"><b class="h">DND supply risk register</b>${fedchip('DND node')}</div>
      ${[['Case', 'SCR-2026-12-0412 · open'], ['Queue', 'Operations and supply chain'], ['Approver', 'a different seat from the proposer'], ['Fields sent', 'measures only, per DND’s dial']].map(k => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:3px 0;border-top:1px solid #F4F2ED;margin-top:3px"><span style="color:#3E4A52">${k[0]}</span><b style="font-weight:600">${k[1]}</b></div>`).join('')}</div></div>
   <div style="padding:0 60px;font-size:12px;color:#3E4A52">A person decides on the partner and the qualification funds. PHAROS records who, when and on what evidence.</div></div>
  ${foot(7, 'Case, with write-back to the owner’s own system', 'RFI 2.1 Decide and Act, 2.2(e) and Annex A Q13 mitigation and risk register, 2.2(g) and Q20 data into DND systems')}`;
});

// ---------- 4 Watchtower
S.push(() => {
  const act = [['A candidate changed hands in the last year', ['Ownership records', 'Registry'], 4, 1, [['Ownership Investigator 01', 'case confirmed', 'per'], ['Ownership Investigator 02', 'cleared', 'clr'], ['Ownership Investigator 03', 'tracing the new owner', 'run']]],
  ['No Canadian or allied source on record', ['Bills of materials', 'Registry'], 11, 2, [['Source Investigator 03', 'reading export terms', 'run'], ['Source Investigator 05', 'cleared', 'clr']]],
  ['One named source only', ['Bills of materials'], 9, 0, [['Source Investigator 07', 'searching for a second maker', 'run']]],
  ['Only one test site on record', ['Facilities', 'Bills of materials'], 2, 1, []],
  ['A US-origin part needs an export permit', ['Trade flows', 'Bills of materials'], 6, 0, []],
  ['Roles with no training pathway', ['Workforce model', 'Job Bank'], 3, 1, []],
  ['Stated raise covers under half of peak need', ['Capital model'], 2, 1, []]]
    .map((r, i) => `<div class="rule" ${i === 0 ? 'style="background:#F8F7F3"' : ''}><div style="display:flex;justify-content:space-between;gap:8px"><b>${r[0]}</b><span class="mono" style="font-size:11.5px;color:#3E4A52;white-space:nowrap">${ico('bolt', '#051C2C', 11)} ${r[2]}&nbsp; <span style="color:#051C2C">●</span> ${r[3]}</span></div><div class="sub">${r[1].map(s => `<span class="chip c-src">${ico('db', '#3E4A52', 10)} ${s}</span>`).join('')}</div>${r[4].map(a => `<div class="ag">${ico('bolt', '#051C2C', 11)}<b>${a[0]}</b><span class="chip ${a[2] === 'per' ? 'c-per' : a[2] === 'run' ? 'c-run' : 'c-clr'}">${a[1]}</span></div>`).join('')}</div>`).join('');
  const spark = (vals, col) => { const mx = Math.max(...vals); return `<svg width="250" height="30">${vals.map((v, i) => `<rect x="${i * 21}" y="${30 - v / mx * 28}" width="15" height="${v / mx * 28}" rx="1.5" fill="${col}"/>`).join('')}</svg>`; };
  return `${topbar('Watchtower')}${stream(true)}
  <div class="lane" style="left:0;width:410px;border-left:0"><div class="ph">${ico('rule', '#051C2C', 14)}<span class="h">Active rules</span><span class="chip c-run">18</span><span class="sp" style="flex:1"></span><span class="pill" style="padding:3px 8px">Search rules</span></div>${act}</div>
  <div class="lane" style="left:410px;width:400px"><div class="ph">${ico('eye', '#051C2C', 14)}<span class="h">Waiting for approval</span><span class="chip c-per">1</span></div>
    <div style="margin:14px;border:1.5px solid #051C2C;border-radius:8px;padding:14px"><b class="h" style="font-size:14px">Flag any line above C$0.1M a year when a named candidate changes hands</b>
     <div style="display:flex;gap:18px;margin:12px 0 4px"><div><span class="lab">Would have flagged</span><div class="mono" style="font-size:20px;color:#051C2C">9 lines</div><span style="font-size:11.5px;color:#3E4A52">worth C$41M a year, the week of 12 May</span></div><div><span class="lab">Today’s rules</span><div class="mono" style="font-size:20px;color:#3E4A52">1 line</div><span style="font-size:11.5px;color:#3E4A52">first flagged 5 Dec, by a manual scan</span></div></div>
     <svg width="360" height="46"><line x1="0" y1="30" x2="360" y2="30" stroke="#DAD5C8"/><rect x="120" y="10" width="234" height="9" rx="2" fill="#47657A"/><rect x="332" y="22" width="22" height="6" rx="2" fill="#BDB8AB"/><line x1="120" y1="4" x2="120" y2="34" stroke="#051C2C" stroke-dasharray="3 3"/><text x="0" y="44" class="m" font-size="10" fill="#7A7A7A">Jan 2026</text><text x="110" y="44" class="m" font-size="10" fill="#051C2C">12 May sale</text><text x="326" y="44" class="m" font-size="10" fill="#7A7A7A">Dec</text></svg>
     <div style="display:flex;gap:6px;margin:8px 0 12px;align-items:center"><span style="font-size:12px;color:#3E4A52">0.2 alerts a day · evals 9 of 10 ·</span><span class="chip c-src">Ownership records</span><span class="chip c-src">Bills of materials</span></div>
     <span class="btn" style="width:100%;justify-content:center">Review ${ico('out', '#051C2C', 13)}</span></div>
    <div style="padding:0 14px"><span class="lab">Approved this month</span>${[['Only one test site on record', '14 Dec'], ['Named candidates, none Canadian or allied', '9 Dec'], ['Controller not on record', '2 Dec'], ['Roles with no training pathway', '2 Dec'], ['Stated raise covers under half of peak need', '28 Nov']].map(a => `<div style="display:flex;gap:8px;align-items:center;height:30px;border-bottom:1px solid #F4F2ED;font-size:12.5px"><span style="width:16px;height:16px;border-radius:50%;border:1.3px solid #051C2C;display:flex;align-items:center;justify-content:center">${ico('check', '#051C2C', 10, 2.2)}</span><span style="flex:1">${a[0]}</span><span class="mono" style="font-size:11px;color:#7A7A7A">${a[1]}</span></div>`).join('')}
     <div style="margin-top:14px;font-size:12px;color:#3E4A52;line-height:1.45"><b style="color:#051C2C">Each rule belongs to an Annex B risk family</b> and is written back to the owner’s own rules engine once approved, so the system they already run gets better.</div></div></div>
  <div class="lane" style="left:810px;width:310px"><div class="ph"><span class="h">Removed</span><span class="chip c-clr">3</span></div>
    ${[['Any US-origin part on a bill', [9, 14, 22, 26, 31, 28, 30, 33, 29, 31, 34, 30], '1,312 alerts, 0 cases', 'Removed 14 Dec. Too broad: replaced by the export-permit rule.'], ['Supplier outside Canada', [20, 18, 22, 19, 21, 17, 20, 22, 19, 18, 21, 20], '640 alerts, 0 cases', 'Removed 9 Dec. Allied makers are a course of action, not an alert.'], ['Contract value under C$10,000', [4, 3, 5, 2, 4, 3, 2, 4, 3, 3, 2, 3], '88 alerts, 0 cases', 'Removed 27 Nov.']].map(r => `<div class="rule"><b>${r[0]}</b><div style="margin-top:8px">${spark(r[1], '#DAD5C8')}</div><div class="mono" style="font-size:11.5px;color:#3E4A52;margin-top:4px">${r[2]}</div><div style="font-size:12px;color:#3E4A52;margin-top:3px">${r[3]}</div></div>`).join('')}
    <div style="padding:12px 14px;font-size:12.5px"><span class="mono" style="font-size:18px;color:#051C2C">1,952</span> fewer alerts a month</div></div>
  <div class="lane" style="left:1120px;width:320px"><div class="ph"><span class="h">Consolidated</span><span class="chip c-clr">4 into 2</span></div>
    ${[[['No Canadian source on record', 'No allied source on record'], 'No Canadian or allied source on record', 'Merged 12 Dec'], [['Single source on a line', 'Single source in a part family'], 'One named source only', 'Merged 9 Dec']].map(m => `<div class="rule"><svg width="290" height="96">${L(214, 16, 246, 46, { w: 1.3 })}${L(214, 76, 246, 46, { w: 1.3 })}<text x="0" y="20" font-size="12" fill="#7A7A7A" text-decoration="line-through">${m[0][0]}</text><text x="0" y="80" font-size="12" fill="#7A7A7A" text-decoration="line-through">${m[0][1]}</text><circle cx="250" cy="46" r="4" fill="#E2DED3"/><text x="0" y="50" font-size="12.5" font-weight="600" fill="#051C2C" opacity="0"></text></svg><b style="display:block;margin-top:-4px">${ico('out', '#051C2C', 12)} ${m[1]}</b><div class="mono" style="font-size:11px;color:#7A7A7A;margin-top:3px">${m[2]}</div></div>`).join('')}
    <div style="padding:12px 14px;font-size:12px;color:#3E4A52;line-height:1.45">A weekly process reads every live rule for whether it is still valid, useful and distinct, and proposes what to prune or merge. A person approves.</div></div>
  ${foot(8, 'Watchtower, the rules and their upkeep', 'RFI 2.2(d) and Annex A Q12 predictive analytics (backtest), Q9 customisation and DND-defined metrics, Q8 confidence testing, Q16 trainable AI')}`;
});
