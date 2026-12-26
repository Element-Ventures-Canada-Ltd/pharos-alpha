/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Who owns Maritime Launch Services. Public sources only.
// What a source says and what we work out from it are kept apart on every row. A holder with no name on record stays on the chart, dashed.
(function () {
  const INK = '#051C2C', SLATE = '#3E4A52', GO = '#1F7A5C', DASH = '#7A7A7A', PALE = '#F4F2ED', ID = 'e:0025', S = window.OWN = { s: null };
  const SRC = {
    sws: ['Simply Wall St', 'https://simplywall.st/stocks/ca/capital-goods/neoe-maxq/maritime-launch-services-shares/ownership', '24 December 2026'],
    cboe: ['Notice to the market', 'https://www.cboe.com/markets/ca/equities/securities/MAXQ/news/4672047111224390/', '16 April 2026'],
    bw: ['Maritime Launch notice', 'https://www.businesswire.com/news/home/20241219209889/en', 'December 2024'],
    fs: ['Audited statements for 2025', 'https://newsfile.moomoo.com/public/NN-PersistNoticeAttachment/7781/20260331/SEDAR_PLUS/CSA_SEDAR_PLUS_NOTICE_RECORD_ID_2365160.pdf', '27 March 2026'],
    mda: ['Maritime Launch', 'https://maritimelaunch.com/news/mda-space-makes-10-million-investment-maritime-launch-becoming-equity-owner-and-strategic', '3 November 2025'],
    q2: ['SpaceQ', 'https://spaceq.ca/maritime-launch-services-q2-2026-results-spaceport-turns-a-profit/', '17 August 2026'],
    rdx: ['SpaceQ', 'https://spaceq.ca/rdx-takes-a-stake-in-maritime-launch-services-and-will-launch-from-spaceport-nova-scotia/', '12 August 2025'],
    sec: ['US securities filing', 'https://www.sec.gov/Archives/edgar/data/2015955/000106299324013064/formsc13g.htm', '26 June 2024'],
    six: ['6ix', 'https://6ix.com/stock/tsx-maxq/maritime-launch-services-inc', '24 December 2026'],
    jcm: ['SpaceQ', 'https://spaceq.ca/sasha-jacob-on-investing-chairing-maritime-launch-services/', '19 November 2021'],
    rto: ['Maritime Launch notice', 'https://newswire.ca/news-releases/rto-results-in-ownership-in-maritime-launch-services-inc--843669286.html', '4 April 2022'],
    isar: ['Maritime Launch', 'https://www.maritimelaunch.com/news/sovereign-space-access-germany-and-canada-isar-aerospace-and-maritime-launch-services-sign', '7 July 2026'],
    edc: ['Maritime Launch', 'https://www.maritimelaunch.com/news/export-development-canada-commits-10-million-maritime-launch-advance-spaceport-nova-scotia', '24 October 2025'],
    mdna: ['First-quarter report', 'https://financialreports.eu/filings/maritime-launch-services-inc/management-reports/2026/47795468/', '15 May 2026'],
    dnd: ['Maritime Launch', 'https://www.maritimelaunch.com/news/government-canada-selects-spaceport-nova-scotia-dedicated-sovereign-launch-site-national', '16 March 2026'],
    ns: ['Maritime Launch', 'https://www.businesswire.com/news/home/20230908517581/en', '8 September 2023'],
    sif: ['Maritime Launch', 'https://www.businesswire.com/news/home/20240513106252/en', '13 May 2024'] };
  // id, name, what it is, share of the company, how the share reads, control on record (ca or null), on record, inferred, what would settle it, registry id
  const H = [
    ['jacob', 'Jacob Capital Management', 'Merchant bank of its chief executive, Sasha Jacob', 14.9, '14.9%', null,
      [['Holds 114.1 million shares, with Sasha Jacob, after selling 3 million at C$0.60 and taking up 2.25 million options in April 2026.', 'cboe'], ['Held 28.7% in April 2022.', 'rto'], ['Runs a merchant bank for renewable power and infrastructure, which invests its own money.', 'jcm']],
      ['It is still the largest holder. Its share halved mostly because the company issued new shares to others, not because it sold.'], 'Ask where Jacob Capital Management is registered, and who owns it.', 'own:jcm'],
    ['mm', 'MM Asset Management', 'Fund manager in Toronto', 13.2, '13.2%', null,
      [['Holds 101.7 million shares.', 'sws'], ['An Ontario company at 161 Bay Street, Toronto. It files jointly with MMCAP International, a Cayman Islands fund.', 'sec']],
      ['It probably got most of these shares by lending first. In November 2025 every debenture holder swapped debt for shares, 208.8 million in all. No other share issue that year was big enough for a holding this size. No source we could read names it as a lender.', 'The money behind the shares probably sits in the Cayman Islands fund. The manager is an Ontario company.'], 'Ask Maritime Launch who held its debentures on 12 November 2025.', 'own:mm'],
    ['matier', 'President and chief executive, Stephen Matier', 'In part through Silverwing Enterprises LLC', 10.6, '10.6%', null,
      [['Holds 81.4 million shares, after selling 878,900 in June 2026.', 'sws'], ['Held his shares through Silverwing Enterprises LLC in December 2024.', 'bw']],
      ['LLC is mostly a United States form of company, so Silverwing may be registered there. We found no registration.'], 'Ask where Silverwing Enterprises LLC is registered.', 'own:silver'],
    ['mda', 'MDA Space', 'Canadian space company', 5.8, '5.8%', 'ca',
      [['Paid C$10M on 3 November 2025, at C$0.223 a share.', 'mda'], ['May name one director, and may join later share sales to keep its share.', 'mda'], ['Its vice-president of corporate development, Ian McLeod, took the board seat.', 'q2'], ['Received 44.8 million shares.', 'fs']],
      ['The 5.8% is our sum: 44.8 million shares out of about 768 million. No source states it.', 'Its influence is larger than 5.8% suggests. It has a director, a right to join later share sales, and says it expects to help run the site.'], 'Ask MDA Space whether it plans to buy more in the next share sale.', 'e:0001'],
    ['rdx', 'Reaction Dynamics', 'Canadian rocket maker, Quebec', .9, 'under 1%', 'ca',
      [['Agreed in August 2025 to pay C$1.03M for shares, in 12 instalments of C$85,496.', 'rdx'], ['Received 3.2 million shares for C$256,488 by the end of 2025.', 'fs']],
      ['Three instalments were paid by the end of 2025: C$256,488 is exactly three times C$85,496. The company’s name is not on that line of the statements.', 'If all 12 are paid at 2026 share prices, it ends with under 1%.'], 'Ask Reaction Dynamics how many instalments it has paid.', 'e:0024'],
    ['rest', 'Not named in anything we could read', 'Smaller holders, funds and the public', 54.6, 'about 55%', null,
      [['More than half of the shares have no name on record in the sources we read. Canada requires a public notice from anyone who reaches 10%.', 'sws']],
      ['No single holder in this group should be above 10%, or it would have had to say so.', 'Some are former lenders who swapped debt for shares in November 2025. Their names are not in the pages we could open.'], 'Ask Maritime Launch for the country of each holder above 1%.', null]];
  const PAY = [['Isar Aerospace, Germany', 'Rents a launch complex for 10 years, US$3.75M a quarter', 'isar'], ['National Defence', 'Rents one pad, C$200M over 10 years', 'dnd'], ['Export Development Canada', 'Lent up to C$10M in 2025. Repaid April 2026, still open', 'mdna'], ['Government of Nova Scotia', 'Gives a tax credit on what is built', 'ns'], ['Federal innovation fund', 'Offered C$12.9M in 2024, to be paid back. Not final when announced', 'sif']];
  const by = {}; H.forEach(h => by[h[0]] = h); S.H = H;
  const cite = k => `<a href="${SRC[k][1]}" target="_blank" rel="noopener noreferrer" style="color:${INK};font-weight:600;text-underline-offset:3px">${SRC[k][0]} ›</a>, ${SRC[k][2]}`;
  const row = h => { const on = S.s === h[0], known = h[5] === 'ca', inf = /^(mda|rdx)$/.test(h[0]); return `<div class="own-r" data-own="${h[0]}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${esc(h[1])}, ${h[4]}" style="cursor:pointer;display:grid;grid-template-columns:330px minmax(0,1fr);gap:18px;align-items:center;min-height:58px;padding:6px 10px;box-sizing:border-box;border-top:1px solid #ECE9E1;${on ? 'background:#ECE9E1' : ''}"><span style="min-width:0;line-height:1.3"><b style="display:block;font-size:15px;font-weight:600;color:${INK}">${esc(h[1])}</b><span style="font-size:13px;color:${SLATE}">${esc(h[2])}</span></span><span style="display:flex;align-items:center;gap:10px;min-width:0"><i style="flex:none;display:block;height:24px;box-sizing:border-box;width:${(h[3] / 55 * 66).toFixed(2)}%;min-width:5px;${known ? `background:${GO}` : `background:#fff;border:1.5px dashed ${DASH}`}"></i><b style="flex:none;font-size:16px;font-weight:700;color:${INK};white-space:nowrap">${h[4]}</b>${inf ? `<span style="font-size:13px;color:${SLATE};white-space:nowrap">worked out by us</span>` : ''}</span></div>`; };
  const sub = t => `<div style="font-size:15px;font-weight:700;color:${INK};margin:18px 0 6px">${t}</div>`, it = (t, c) => `<div style="padding:9px 0;border-top:1px solid #ECE9E1;font-size:14px;line-height:1.5;color:${INK}">${t}${c ? `<div style="font-size:13px;color:${SLATE};margin-top:3px">${c}</div>` : ''}</div>`;
  const body = () => `<div class="h" style="font-size:21px;font-weight:700;color:${INK};line-height:1.25">Five holders own about 45% of Maritime Launch. The other 55% has no name on record</div><div style="font-size:14px;line-height:1.5;color:${SLATE};margin:4px 0 12px">Share of about 768 million shares, December 2026. Pick a holder to see the source.</div>${H.map(row).join('')}<div style="display:flex;flex-wrap:wrap;gap:6px 20px;font-size:13px;color:${SLATE};padding:10px;border-top:1px solid #ECE9E1"><span style="display:inline-flex;align-items:center;gap:7px"><i style="width:18px;height:12px;background:${GO}"></i>Controlled in Canada</span><span style="display:inline-flex;align-items:center;gap:7px"><i style="width:18px;height:12px;box-sizing:border-box;border:1.5px dashed ${DASH}"></i>No country of control on record</span></div>
    <div style="font-size:15px;font-weight:700;color:${INK};margin:16px 10px 6px">They pay or lend. We found no shares</div><div class="own-p" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:26px;padding:0 10px">${PAY.map(p => `<div style="padding:8px 0;border-top:1px solid #ECE9E1;font-size:14px;line-height:1.4;color:${INK}"><b style="font-weight:600">${p[0]}</b><div>${p[1]}</div><div style="font-size:13px;color:${SLATE}">${cite(p[2])}</div></div>`).join('')}</div>`;
  function side() {
    const { mon, btn } = window.FNC, h = by[S.s];
    if (h) return `<div style="font-size:14px;margin-bottom:12px"><span data-own="" role="button" tabindex="0" style="cursor:pointer;color:${INK};text-decoration:underline;text-underline-offset:3px">‹ All holders</span></div>` + mon(h[8], 'One answer settles what we could only work out.', h[9] ? btn(`data-obj="${h[9]}"`, 'Open in Entity 360', 1) : '') + `<div class="h" style="font-size:19px;font-weight:700;color:${INK};line-height:1.25">${esc(h[1])}</div>` + sub('On record') + h[6].map(([t, k]) => it(t, cite(k))).join('') + sub('What we infer') + h[7].map(t => it(t)).join('');
    return mon('Ask Maritime Launch who holds the other 55%', 'National Defence is renting a pad there for ten years. Ask for the country of each holder above 1%.', btn(`data-obj="${ID}"`, 'Open Maritime Launch', 1))
      + sub('What we infer') + it('No single company controls it. The largest holder has 14.9%.') + it('The three largest hold 38.7% together. If they voted as one, they could block a sale, which needs two thirds of the votes.') + it('Two space companies hold shares: MDA Space and Reaction Dynamics. Both are Canadian, and both have a part in what happens at the site.') + it('Our foreign-control score says Canada controls it. That rests on the names we have. More than half of the shares have none.')
      + `<div data-keep style="font-size:13px;line-height:1.5;color:${SLATE};margin-top:18px;border-top:1px solid #ECE9E1;padding-top:12px">Read on 25 December 2026. The 2026 shareholder circular and one large-holder report would not open, so check both before you rely on this. It is not a finding about any holder, and a holder can ask for a correction. Share count: ${cite('six')}.</div>`;
  }
  function view() {
    window.LIVE = 1; const o = `${topbar('Who owns Maritime Launch')}
    <div class="pane" id="own-b" data-keep style="left:0;top:52px;width:1010px;bottom:26px;overflow:auto"><div style="padding:18px 20px">${body()}</div></div>
    <div class="pane vr" data-keep style="left:1010px;top:52px;width:430px;bottom:26px;overflow:auto"><div style="padding:16px 20px">${side()}</div></div>
    ${foot(0, 'Who owns Maritime Launch', 'RFI 2.2(b) multi-tier mapping')}`; window.LIVE = 0; return o;
  }
  ROUTES.push(['own', 'Who owns Maritime Launch', view]); SEEN.OWN = ['s']; DO.own = 'Pick a holder, then ask the question beside it';
  const css = document.createElement('style'); css.textContent = '@media (max-width:760px){.own-r{grid-template-columns:minmax(0,1fr)!important;gap:6px!important;padding:10px 8px!important}.own-p{grid-template-columns:minmax(0,1fr)!important}}'; document.head.appendChild(css);
  HOOKS.unshift((ev, q) => { const n = q('[data-own]'); if (!n) return false; const k = n.dataset.own; if (cur()[0] !== 'own') { S.s = null; go('own'); return true; } S.s = k && S.s !== k ? k : null; render(); return true; });
})();
