/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Who controls an organization follows where its controllers live. An address or a registration is not control.
// An organization reads "controlled in Canada" only where a public body controls it, or a record names controllers who are in Canada. The same test runs for every country.
// Otherwise the country reads not known, and a separate line gives what is on file. That line is never control. A state controls its own bodies and the companies it owns; those keep their country.
(function () {
  const PUB = new Set(('e:0013 e:0752 e:0742 e:0821 e:0822 e:0823 e:0902 co:opg co:mpa co:bc-hydro co:nwmo co:tmc co:vfpa co:hq co:nlh co:alto rt:alberta-indigenous-opportunities rt:trans-mountain-system rt:saskpower rt:nb-power rt:first-and-last-mile-fund rt:critical-minerals-sovereign-fund rt:laurentis-energy-partners rt:ieso rt:province-british-columbia rt:natural-resources-first-and-last-mile-fund rt:cannor rt:northern-reache rt:city-iqaluit rt:qulliq-energy rt:northwest-territories-power rt:yukon-energy rt:yukon-development rt:smart-renewables-and-electrification-pathways-pr rt:bc-hydro-saskpower-manitoba-hydro-aeso-nb-power rt:churchill-falls-generating-station rt:gull-island-generating-station rt:port-sept-iles rt:arctic-infrastructure-fund rt:national-trade-corridors-fund rt:investing-in-infrastructure-program rt:communities-along-corridor rt:alto rt:cdpq-infra rt:via-rail rt:prairies-economic-development rt:corridor-municipalities org:vgh org:mcgill-sim').split(' '));
  // state bodies and state-owned companies outside Canada, by name
  const STATE = new Set('QatarEnergy|PJSC Gazprom|PETRONAS|PetroChina|CNPC|China gas market (PetroChina)|KOGAS|Korea gas market (KOGAS)|GIC (Singapore)|Temasek (Singapore)|NPO Energomash|State Space Corporation Roscosmos|NASA Wallops Flight Facility|Space Florida|Alaska Aerospace Corporation|THE UNIVERSITY OF SOUTHERN MISSISSIPPI|THE UNIVERSITY OF MISSISSIPPI|PURDUE UNIVERSITY|SNCF Voyageurs|DP World Canada'.split('|').map(x => x.toLowerCase()));
  const STATEID = new Set('e:0078 e:0086 e:0101 e:0220 e:0243 e:0247 e:0253 e:0254 e:0257 e:0269 e:0275 e:0276 e:0277 e:0313 e:0568 e:0633 org:exim'.split(' ')), STATEN = /^(China Aerospace Science|China Rare Earth Group|Virginia Commercial Space Flight A|New Mexico Spaceport Authority|US Space Force|NASA |Texas A&M|TEXAS A&M|GEORGIA TECH RESEARCH|DLR Institute|SSC Space AB|Kongsberg |RADEF|Southwest Aluminium|CAS Space|Malaysia\/Asia portfolio|SEFE|Export-Import Bank|Arabelle Solutions)/;
  const IND = new Set(['co:wkrc', 'co:agg']); // the record names Inuit or First Nations owners, who are in Canada
  // held by a fund whose manager is run from Canada. Two of the three rest on one source and say so
  const FUND = { 'e:0835': 'The fund manager’s country, one source. Birch Hill, run from Canada, holds 91.9% of the votes (15 June 2026)', 'e:0715': 'Thrust Capital, a fund manager run from Canada, bought it in 2023. One source, to check', 'e:0722': 'Novacap, a fund manager run from Canada, holds the majority (4 May 2026)' };
  const MEM = new Set('e:0726 e:0730 reg:sh-14 fac:diana-cove fac:diana-communitech fac:diana-areaxo e:0745 e:0753 e:0825 e:0793 e:0804 e:0824 e:0826 e:0827 e:0093 e:0903 e:0009 e:0033 e:0796'.split(' ')); // run by members: nobody owns it
  const WIDE = { 'e:0002': 'MDA Space', 'reg:sig-cls': 'MDA Space' }; // parent on record is widely held
  const SWISS = new Set(['e:0012', 'e:0041']);
  const LANDS = { CA: 'Canada', US: 'the United States', GB: 'the United Kingdom', FR: 'France', DE: 'Germany', JP: 'Japan', CH: 'Switzerland', NL: 'the Netherlands', SE: 'Sweden', NO: 'Norway', KR: 'South Korea', IT: 'Italy', ES: 'Spain', BE: 'Belgium', IE: 'Ireland', DK: 'Denmark', FI: 'Finland', LU: 'Luxembourg', AU: 'Australia', NZ: 'New Zealand', SG: 'Singapore', IN: 'India', UA: 'Ukraine', PL: 'Poland', CN: 'China', RU: 'Russia', HK: 'Hong Kong', TW: 'Taiwan', KZ: 'Kazakhstan', IL: 'Israel', ZA: 'South Africa', QA: 'Qatar', MY: 'Malaysia', AE: 'the United Arab Emirates' };
  const LOG = window.HOMELOG = [], N = {}, key = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  const LINE = 'The controllers’ home is not on record. Our sources place the organization in Canada, which is an address and not control';
  REG.o.forEach(o => { if (o.t !== 'company' || !/^(ca|al|us|of)$/.test(o.k)) return; let to = 'un', why = 'home'; const was = o.k;
    if (was !== 'ca') { if (STATE.has(o.n.toLowerCase()) || STATEN.test(o.n)) { LOG.push([o.id, o.n, was, 'state', was, o.c]); return; } o.kh = was; if (/^MDA Space about 70%/.test(o.cb || '') || /^Owned by MDA Space/.test(o.cb || '')) { why = 'wide'; o.wh = true; o.cb = 'Its parent, MDA Space, is widely held. No owner controls it, so it takes no country'; } else { const L = LANDS[o.c] || o.c, g = /^Part of the (.*) group, controlled from/.exec(o.cb || ''), sg = /^Registered in Singapore/.test(o.cb || ''); o.cb = 'The controllers’ home is not on record'; o.ph = sg ? 'registered in Singapore. Registration is not control' : g ? 'part of the ' + g[1] + ' group, ' + L + ', by our sources. This is not control' : L + ', by our sources. This is an address, not control'; why = sg ? 'sgreg' : g ? 'group' : 'home'; } o.k = 'un'; LOG.push([o.id, o.n, 'un', why, was, o.c]); return; }
    if (/^Public school in Canada/.test(o.cb || '') || PUB.has(o.id)) { if (/^(Located in Canada|Receives Canadian federal)/.test(o.cb || '')) o.cb = o.id === 'e:0902' ? 'A federal Crown corporation' : 'Part of a public university in Canada'; LOG.push([o.id, o.n, 'ca', 'public', 'ca', o.c]); return; }
    if (IND.has(o.id)) { LOG.push([o.id, o.n, 'ca', 'indigenous', 'ca', o.c]); return; }
    if (FUND[o.id]) { o.cb = FUND[o.id]; if (/one source/i.test(o.cb)) o.one = true; if (o.id === 'e:0835') o.ka = '2026-06-15'; LOG.push([o.id, o.n, 'ca', 'fund', 'ca', o.c]); return; }
    o.kh = o.k; if (SWISS.has(o.id)) { to = 'al'; why = 'swiss'; o.c = 'CH'; o.cb = (o.id === 'e:0041' ? 'A division of Magellan Aerospace. Its' : 'Its') + ' controlling shareholder lives in Switzerland, by the company’s filings. The company is registered in Canada'; }
    else if (WIDE[o.id]) { why = 'wide'; o.wh = true; o.cb = 'Its parent, ' + WIDE[o.id] + ', is widely held. No owner controls it, so it takes no country'; }
    else if (MEM.has(o.id)) { why = 'member'; o.mb = true; o.cb = 'Run by its members. Nobody owns it, so it takes no country'; }
    else { o.cb = LINE; o.ph = 'Canada, by our sources. This is an address, not control'; }
    o.k = to; LOG.push([o.id, o.n, to, why, 'ca', o.c]); });
  // controllers' home read at source. C-COM: its chief executive holds about 38.5% and lives in Ontario, by the 2026 circular
  const NRC = ['ca', 'CA', 'A federal public body, set up by the National Research Council Act'];
  const HOME = { 'e:1524': NRC, 'e:1525': NRC, 'e:0767': ['ca', 'CA', 'Its chief executive holds about 38.5% and lives in Canada, by the company’s 2026 circular']};
  const read = o => { const h = HOME[o.id]; if (!h || o.cb === h[2]) return; LOG.push([o.id, o.n, h[0], 'read', o.k, h[1]]); o.k = h[0]; o.c = h[1]; o.cb = h[2]; delete o.ph; };
  REG.o.forEach(read);
  // a description may not say who controls an organization when the record reads not known. State bodies keep theirs
  REG.o.forEach(o => { if (o.t !== 'company' || o.k !== 'un' || !o.d) return; o.d = o.d.replace(/^(Reported as c|C)ontrolled in (an allied country|Canada)\.\s*/, '').replace(/^Allied-controlled \((\w+)\); /, 'Based in $1; ').replace(/^Allied-controlled[:;] /, '').replace(/^Canadian-controlled single/, 'Single').replace(/US-controlled, so not a Canadian source/, 'Based in the United States, so not a Canadian source'); });
  // below one-third of the votes, with nothing on record showing the holder runs it, is not control (1 January 2027): no controller, no country, large holders listed
  // f: 'wh' widely held, 'nc' no controller found, '' controller's home not known. Read 1 January 2027
  const READ = {
    'e:0001': ['wh', 'Widely held. No owner controls it, so it takes no country. The largest holder has 9.5%, by December 2026 reports'],
    'e:0004': ['nc', 'No controller found, so it takes no country. A New York fund manager holds 35.4%, and its votes are capped at one-third. A Canadian federal pension manager is the other large holder'],
    'e:0025': ['nc', 'No controller found, so it takes no country. No holder reaches one-third, by one data site. To check against its circular'],
    'e:0003': ['', 'A federal facility, run by MDA Space under licence since June 2025. Who owns it next is not settled, by the Canadian Space Agency’s notice of 27 June 2025'],
    'e:0504': ['', 'Its parent is registered in Germany. Where the people who control it live is not on record', 'Germany, by our sources. This is an address, not control'],
    'e:0511': ['', 'Its parent is registered in the United States. Who controls it is not on record', 'the United States, by our sources. This is an address, not control'], };
  REG.o.forEach(o => { const r = READ[o.id]; if (!r) return; o.k = 'un'; o.cb = r[1]; if (r[0]) { o[r[0]] = true; delete o.ph; } if (r[2]) o.ph = r[2]; LOG.push([o.id, o.n, 'un', r[0] || 'home', 'un', o.c]); });
  // the records that are not organizations. A bottleneck has no controller, a bill line follows its own reading above (set below), and a site's country is where it stands
  REG.o.forEach(o => { if (o.t === 'bottleneck' && o.k) { o.k = 'un'; o.cb = 'A bottleneck has no owner. Its colour is the decision behind it'; }
    if (o.t === 'facility' && /^(Country of the site|NordSpace says it owns)/.test(o.cb || '') || o.t === 'facility' && MEM.has(o.id) || o.id === 'fac:diana-testnet') { if (/^(ca|al|us|of)$/.test(o.k)) { o.site = o.k; o.k = 'un'; o.cb = 'The country is where the site stands, which is not control'; } } });
  // the reach mark: states that could compel the organization, from what is on file. At least these; it is a floor, not a full list, and never control
  const MORE = { 'e:0012': ['CA', 'CH'], 'e:0041': ['CA', 'CH'], 'e:0212': ['US', 'CA'], 'reg:sig-cls': ['FR', 'CA'], 'e:0504': ['DE', 'US'] };
  window.REACH = o => o.t !== 'company' ? [] : (MORE[o.id] || (/^[A-Z]{2}$/.test(o.c || '') ? [o.c] : [])).map(c => LANDS[c] || c);
  // the part lines carry their own copy of each supplier's reading. They follow the record. loc keeps where a source is, which still drives what to build, partner on or buy, and lead times
  const A = REG.o.filter(o => o.t === 'company').map(o => [key(o.n), o]), EXACT = {}; A.forEach(a => EXACT[a[0]] = EXACT[a[0]] || a[1]);
  const at = n => { const k = key(n); return EXACT[k] || (A.find(a => a[0].startsWith(k)) || [])[1]; };
  N.miss = {}; window.HOMEN = N;
  ENG.lines.forEach(l => { l.loc = l.k; const F = (l.cd || []).filter(c => c[2] === 'company'); F.forEach(c => { const o = at(c[0]); c.loc = c[1]; if (o && HOME[o.id]) { c.loc = c[1] = o.k; return; } if (!/^(ca|al|us|of)$/.test(c[1])) return; if (!o) N.miss[c[0]] = c[1]; c[1] = o ? o.k : 'un'; });
    if (/^(ca|al|us|of)$/.test(l.k) && F.length && !F.some(c => c[1] === l.k)) { const K = new Set(F.map(c => c[1])); l.k = K.size === 1 && F.every(c => c.loc === l.loc) ? F[0][1] : 'un'; } });
  REG.o.forEach(o => { const l = /^line:/.test(o.id) && ENG.byId[o.id.slice(5)]; if (l) o.k = l.k; });
})();
