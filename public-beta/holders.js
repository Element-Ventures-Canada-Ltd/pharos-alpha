/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// The share register: who holds the shares of the organizations named on an open decision. Public sources only, read 26 December 2026.
// An organization is here only when a public source names a holder. Every row carries its source. What we work out is kept apart, under "What we infer".
// A holder's row: name, what it is, share (null when the source gives none), how it reads, country of control on record (ca, al, us or null), source.
(function () {
  if (!window.OWN) return;
  const INK = '#051C2C', SLATE = '#3E4A52', DASH = '#7A7A7A', COL = { ca: '#1F7A5C', al: '#1F7A5C', us: '#B07F2C' };
  const SRC = {
    mdaS: ['Simply Wall St', 'https://simplywall.st/stocks/ca/capital-goods/tsx-mda/mda-space-shares/ownership', '24 December 2026'],
    csg: ['BNN Bloomberg', 'https://www.bnnbloomberg.ca/business/company-news/2026/12/23/mda-space-adopts-poison-pill-after-czech-defence-group-becomes-top-shareholder/', '23 December 2026'],
    csgB: ['BNN Bloomberg', 'https://www.bnnbloomberg.ca/business/company-news/2026/10/13/czech-defence-company-csg-buys-95-per-cent-stake-in-mda-space/', '13 October 2026'],
    swap: ['Kalkine', 'https://kalkine.com/news/announcements/csg-space-holds-95-stake-in-mda-space-swap-hits-1737572-shares', '24 November 2026'],
    mag: ['Shareholder circular', 'https://magellan.aero/wp-content/uploads/Magellan%20Information%20Circular-1.pdf', '17 March 2026'],
    cal: ['Shareholder circular', 'https://sites.calian.com/app/uploads/sites/2/2026/01/Calian_CIR_2025-WEB.pdf', '15 December 2025'],
    ccom: ['Shareholder circular', 'https://financialfilings.com/filings/c-com-satellite-systems-inc/proxy-solicitation-information-statement/2026/33609262/', '26 March 2026'],
    tel: ['Filing summary', 'https://stocktitan.net/sec-filings/TSAT/', '9 July 2026'],
    telC: ['Shareholder circular', 'https://www.sec.gov/Archives/edgar/data/1845840/000121390026048530/ea028776201ex99-4.htm', '15 April 2026'],
    tech: ['The Tech Capital', 'https://thetechcapital.com/telesats-trading-debut-sets-new-age-for-satellite-operators/', '23 November 2021'],
    spx: ['US share-sale filing', 'https://sec.gov/Archives/edgar/data/1181412/000162828026040364/spaceexplorationtechnologib.htm', '3 June 2026'],
    spxF: ['Motley Fool', 'https://www.fool.com/investing/2026/07/06/heres-who-owns-the-most-spacex-stock/', '6 July 2026'],
    rkl: ['US large-holder filing', 'https://investors.rocketlabcorp.com/static-files/c0ea7e75-23b9-4716-b87f-4d48b1cfd7d2', '30 March 2026'],
    her: ['Company notice', 'https://www.newswire.ca/news-releases/heroux-devtek-announces-completion-of-acquisition-by-platinum-equity-835742421.html', '11 February 2025'],
    hon: ['Honeywell', 'https://honeywell.com/us/en/news/press-releases/2026/06/honeywell-aerospace-completes-spin-off-from-honeywell-technologies-and-begins-trading-on-nasdaq', 'June 2026'],
    bur: ['Samuel, Son & Co.', 'https://www.samuel.com/en/news/2026/samuel-announces-sale-burloak-technologies-i3d-manufacturing', '12 May 2026'],
    btx: ['L Squared Capital Partners', 'https://www.lsquaredcap.com/l-squared-capital-partners-completes-continuation-fund-to-support-next-phase-of-btx-precisions-growth/', '1 April 2026'],
    rdx: ['SpaceQ', 'https://spaceq.ca/rdx-closes-14-million-series-a-round/', '23 June 2025'],
    crc: ['BetaKit', 'https://betakit.com/canada-rocket-company-wants-canada-to-stop-hitching-rides-to-space/', '16 January 2026'],
    kep: ['Data Center Dynamics', 'https://datacenterdynamics.com/en/news/kepler-secures-additional-430m-for-expansion-of-its-space-to-space-internet-network', '2 December 2026'],
    nor: ['New Space Economy', 'https://newspaceeconomy.ca/2026/04/23/nordspace-company-profile/', '23 April 2026'] };
  const rest = (v, t) => ['Everyone else', t || 'Smaller holders, funds and the public', v, v.toFixed(v % 1 ? 1 : 0) + '%', null, null];
  const L = {
    'e:0001': { title: 'A Czech defence group is now the largest holder of MDA Space, with 9.5%', of: 'Share of about 162 million shares, December 2026.',
      rows: [['Czechoslovak Group (CSG)', 'Czech defence group. Bought in October 2026', 9.5, '9.5%', 'al', 'csg'], ['Morgan Stanley', 'US bank and fund manager', 9, '9.0%', 'us', 'mdaS'], ['PPF Capital Management', 'Czech investment group', 6.7, '6.7%', 'al', 'mdaS'], ['Senvest Management', 'Fund manager', 4, '4.0%', null, 'mdaS'], ['Connor, Clark & Lunn', 'Canadian fund manager', 3.8, '3.8%', 'ca', 'mdaS'], ['Capital Research and Management', 'US fund manager', 3.7, '3.7%', 'us', 'mdaS'], ['Vanguard', 'US fund manager', 3.5, '3.5%', 'us', 'mdaS'], rest(59.8)],
      side: [['On 22 December 2026 MDA Space adopted a plan that makes it costly for anyone to pass 20% without meeting its conditions. Shareholders vote on it in 2027.', 'csg'], ['CSG says it wants to work with MDA Space, and may invest with it in factories in Europe.', 'csgB'], ['CSG also holds a cash contract that follows another 1.1% of the shares. It carries no votes.', 'swap']],
      inf: ['Two Czech groups hold 16.2% between them. No source says they act together.', 'Nobody controls MDA Space today. The country of control could change if one holder keeps buying, so check it again before each contract.', 'MDA Space owns about 5.8% of Maritime Launch, so a change here reaches the launch site too.'],
      ask: ['Ask MDA Space what CSG gets if they work together', 'A contract signed now should say what happens if control changes.'] },
    'e:0012': { title: 'One person holds 75.4% of Magellan Aerospace', of: 'Share of 57.1 million shares, March 2026.',
      rows: [['Director, N. Murray Edwards', 'Held directly and indirectly', 75.4, '75.4%', null, 'mag'], rest(24.6)],
      inf: ['One person decides who owns Magellan. If that stake is sold, control changes in a single step.'], ask: ['Ask Magellan for notice before any sale of the 75.4%', 'One sale would change who controls it.'] },
    'e:0005': { title: 'Two Canadian fund managers hold about 27% of Calian', of: 'Share of 11.4 million shares, December 2025. Holders above 10%.',
      rows: [['Mawer Investment Management', 'Canadian fund manager', 14, 'about 14%', 'ca', 'cal'], ['QV Investors', 'Canadian fund manager', 13, 'about 13%', 'ca', 'cal'], rest(73)],
      inf: ['Nobody controls Calian. It named only these two above 10%.'], ask: ['Ask Calian for its holders above 5%', 'That shows whether any foreign holder is building a stake.'] },
    'e:0767': { title: 'The founder’s company holds most of a 38.5% stake in C-COM', of: 'Share of 42.3 million shares, March 2026.',
      rows: [['Dr. Leslie Klein', 'Nearly all of it through Triton Inc.', 38.5, '38.5%', null, 'ccom'], rest(61.5)],
      side: [['Directors and officers hold 44.4% together.', 'ccom']], inf: ['At 38.5%, one holder can block a sale, which needs two thirds of the votes.'], ask: ['Ask C-COM where Triton Inc. is registered', 'It settles who controls C-COM.'] },
    'e:0004': { title: 'A New York fund holds 35.4% of Telesat', of: 'Share of 51 million voting shares and units, July 2026.',
      rows: [['MHR Fund Management', 'New York fund', 35.4, '35.4%', 'us', 'tel'], ['PSP Investments', 'Canadian federal pension manager', null, 'not stated', 'ca', 'telC'], ['Everyone else, with PSP', 'Smaller holders, funds and the public', 64.6, '64.6%', null, null]],
      side: [['MHR may name three directors.', 'telC'], ['PSP Investments may also name directors. That right shrinks if it holds less than 25%.', 'telC'], ['In November 2021 PSP Investments held about 37%. We have not found a newer figure.', 'tech']], inf: ['No single holder has a majority. MHR alone can block a step that needs two thirds of the votes.'], ask: ['Ask Telesat who can stop a sale', 'Two holders have a say in who runs it.'] },
    'e:0063': { title: 'One person holds 82.4% of the votes in SpaceX', of: 'Share of the votes after its 2026 share sale. The same person’s share of the company itself is smaller.',
      rows: [['Chief executive, Elon Musk', 'Votes, not shares', 82.4, '82.4%', 'us', 'spx'], rest(17.6)],
      side: [['Alphabet owns close to 7% of the shares.', 'spxF']], inf: ['No group of other holders can outvote him. Every SpaceX launch depends on one person’s decision and on US law.'], ask: ['Name a second launcher before you book', 'One person controls this one.'] },
    'e:0016': { title: 'Rocket Lab owns Sinclair, and its founder holds 7.5% of Rocket Lab', of: 'Holders of the parent, Rocket Lab, March 2026.',
      rows: [['Chief executive, Peter Beck', 'Includes shares that can be converted', 7.5, '7.5%', null, 'rkl'], rest(92.5)], inf: ['Sinclair works in Toronto, but its parent is a US company, so US law reaches it.'], ask: ['Ask Rocket Lab which parts need a US permit', 'Its parent is American.'] },
    'e:0725': { title: 'Platinum Equity of the United States has owned Héroux-Devtek since February 2025', of: 'Owners since February 2025.',
      rows: [['Platinum Equity', 'US private equity investor', null, 'owner', 'us', 'her'], ['Executive chairman, Gilles Labbé, and chief executive, Martin Brassard', 'Swapped part of their shares for shares in the parent', null, 'not stated', null, 'her']],
      inf: ['Private equity owners usually sell within several years, so expect another change of owner.'], ask: ['Ask Héroux-Devtek for notice before the next sale', 'Its owner is an investor that buys and sells companies.'] },
    'e:0010': { title: 'Honeywell Aerospace, a new US company, owns the former COM DEV', of: 'Owner since 29 June 2026.',
      rows: [['Honeywell Aerospace Inc.', 'US listed company, split from Honeywell', null, 'owner', 'us', 'hon']], inf: ['The parent changed in June 2026. Older contracts and permits may still name the old one.'], ask: ['Check which parent your contract names', 'It changed in June 2026.'] },
    'e:0017': { title: 'A California investor stands behind the new owner of Burloak', of: 'Owners since May 2026.',
      rows: [['BTX Precision', 'US parts maker, through its i3D Manufacturing division', null, 'owner', 'us', 'bur'], ['L Squared Capital Partners', 'Investor in California that formed BTX Precision', null, 'investor', 'us', 'btx'], ['HarbourVest Partners', 'Led the fund that invested in BTX in April 2026', null, 'investor', 'us', 'btx']],
      inf: ['Control moved from a Canadian company to US investors in one sale.'], ask: ['Ask Burloak what now needs a US permit', 'Its owner is American.'] },
    'e:0024': { title: 'Reaction Dynamics raised over C$14M from named investors in June 2025', of: 'Named investors, June 2025. The article gives no shares for each one.',
      rows: [['Draper Associates', 'US investor. A million dollars, and the article does not say in which round', null, 'invested', 'us', 'rdx'], ['Blakes Ventures', 'Named in the June 2025 round', null, 'invested', null, 'rdx'], ['The Provost, Holte and Kohn families', 'Named in the June 2025 round', null, 'invested', null, 'rdx']],
      inf: ['The company also owns under 1% of Maritime Launch, the site it plans to fly from.'], ask: ['Ask Reaction Dynamics for its largest holder', 'The names are public. The shares are not.'] },
    'e:0023': { title: 'BDC and Garage Capital led the first C$6.2M into Canada Rocket Company', of: 'Named investors, January 2026. The article gives no shares for each one.',
      rows: [['Business Development Bank of Canada', 'Federal bank. Led the round with Garage Capital', null, 'led', 'ca', 'crc'], ['Garage Capital', 'Canadian investor. Led the round with BDC', null, 'led', 'ca', 'crc'], ['Ripple, Panache, Northside and Cold Capital', 'Four Canadian investors', null, 'invested', 'ca', 'crc']],
      side: [['BetaKit reports that all of the investors are Canadian.', 'crc']], inf: ['C$6.2M is a first step. A rocket costs far more, so the next round decides who controls the company.'], ask: ['Ask who may invest in the next round', 'It will be much larger than the first.'] },
    'e:0006': { title: 'Kepler raised $430M in December 2026, led by Georgian of Toronto', of: 'Named investors, December 2026. The article does not say which dollar, or what each one holds.',
      rows: [['Georgian', 'Canadian investor. Led the round', null, 'led', 'ca', 'kep'], ['Canada Infrastructure Bank', 'Federal bank', null, 'took part', 'ca', 'kep'], ['Export Development Canada and BDC', 'Federal lenders and investors', null, 'took part', 'ca', 'kep'], ['Maverix, Vestcor and the CAAT pension plan', 'Canadian investors', null, 'took part', 'ca', 'kep'], ['IA Ventures, Costanoa and RRE Ventures', 'US investors', null, 'took part', 'us', 'kep']],
      inf: ['Canadian public money is in this round. That gives Ottawa a reason to watch any sale.'], ask: ['Ask Kepler who can approve a sale', 'The mix of holders changed in December 2026.'] },
    'e:0098': { title: 'The founder has put in more than 90% of NordSpace’s money', of: 'Share of the money put in, April 2026. It is not a share count.',
      rows: [['Founder, Rahul Goel', 'The founder’s own money', null, 'over 90%', null, 'nor']], inf: ['The founder probably controls NordSpace. That makes decisions quick, and it leaves the company relying on one person’s money.'], ask: ['Ask NordSpace who will pay for the next stage', 'One person has paid for nearly all of it so far.'] } };
  const cite = k => k ? `<a href="${SRC[k][1]}" target="_blank" rel="noopener noreferrer" style="color:${INK};font-weight:600;text-underline-offset:3px">${esc(SRC[k][0])} ›</a>, ${SRC[k][2]}` : '';
  const block = (c, w) => `<i style="box-sizing:border-box;width:${w};${c ? `background:${COL[c]}` : `background:#fff;border:1.5px dashed ${DASH}`}"></i>`;
  const row = h => `<div class="dbr" data-hrow style="cursor:default"><span><b>${esc(h[0])}</b><small>${esc(h[1])}${h[5] ? (/\.$/.test(h[1]) ? ' ' : '. ') + cite(h[5]) : ''}</small></span><span>${block(h[4], h[2] == null ? '16px' : Math.max(2, h[2]).toFixed(1) + '%')}</span><em>${esc(h[3])}</em></div>`;
  const body = x => () => { const K = [...new Set(x.rows.map(h => h[4] === 'al' ? 'ca' : h[4]))], key = (c, t) => `<span style="display:inline-flex;align-items:center;gap:7px"><i style="width:18px;height:12px;box-sizing:border-box;${c ? `background:${COL[c]}` : `border:1.5px dashed ${DASH}`}"></i>${t}</span>`, bars = x.rows.some(h => h[2] != null);
    return `<div data-holders><div data-keep style="margin:22px 0 8px;color:${INK}"><b style="font-size:15px;font-weight:700">${esc(x.title)}</b><div style="font-size:13px;color:${SLATE};margin-top:1px">${bars ? 'Who holds the shares' : 'Who owns it, or has put money in'}. ${esc(x.of)}</div></div>${x.rows.map(row).join('')}<div style="display:flex;flex-wrap:wrap;gap:6px 20px;font-size:13px;color:${SLATE};padding:10px 0;border-top:1px solid #ECE9E1">${K.includes('ca') ? key('ca', 'Canada or an ally') : ''}${K.includes('us') ? key('us', 'United States') : ''}${K.includes(null) ? key(null, 'Country not known, or many holders') : ''}</div></div>`; };
  const it = (t, c) => `<div style="padding:9px 0;border-top:1px solid #ECE9E1;font-size:14px;line-height:1.5;color:${INK}">${t}${c ? `<div style="font-size:13px;color:${SLATE};margin-top:3px">${c}</div>` : ''}</div>`, sub = t => `<div style="font-size:15px;font-weight:700;color:${INK};margin:18px 0 6px">${t}</div>`;
  const side = x => () => (x.side ? sub('On record') + x.side.map(s => it(esc(s[0]), cite(s[1]))).join('') : '') + sub('What we infer') + x.inf.map(t => it(esc(t))).join('') + sub('What to ask') + it(`<b>${esc(x.ask[0])}</b><br>${esc(x.ask[1])}`);
  const was = OWN.of, R = {}; Object.keys(L).forEach(k => { const x = L[k]; R[k] = { title: x.title, ask: x.ask, body: body(x), side: side(x), sel: () => '' }; });
  OWN.of = id => was(id) || R[id] || null; OWN.L = L; OWN.SRC = SRC;
})();
