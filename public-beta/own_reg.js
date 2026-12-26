/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// The holders of Maritime Launch Services join the registry, so Entity 360 shows them around the company. Sources and reasoning are in own.js. 'I' is worked out by us, 'R' is reported.
(function () {
  const at = id => REG.o.findIndex(o => o.id === id), me = at('e:0025'); if (me < 0) return;
  const add = (id, n, k, d, u, a) => { if (at(id) < 0) REG.o.push({ id, t: 'company', n, k, d, g: 'R', cb: 'No country of control on record', a, s: [u], ns: 1 }); };
  add('own:jcm', 'Jacob Capital Management Inc.', undefined, 'Merchant bank of its chief executive, Sasha Jacob. Largest holder of Maritime Launch Services on record.', 'https://www.cboe.com/markets/ca/equities/securities/MAXQ/news/4672047111224390/', '2026-04-16');
  add('own:mm', 'MM Asset Management Inc.', undefined, 'Fund manager in Toronto. Second-largest holder of Maritime Launch Services on record.', 'https://www.sec.gov/Archives/edgar/data/2015955/000106299324013064/formsc13g.htm', '2026-12-24');
  add('own:silver', 'Silverwing Enterprises LLC', undefined, 'Company through which the chief executive of Maritime Launch Services held shares in December 2024.', 'https://www.businesswire.com/news/home/20241219209889/en', '2024-12-19');
  [['e:0024', 'I', 'owns under 1% of'], ['e:0001', 'I', 'owns about 5.8% of, and has a board seat at,'], ['own:silver', 'R', 'held the chief executive’s shares in'], ['own:mm', 'R', 'owns 13.2% of'], ['own:jcm', 'R', 'owns 14.9% of']].forEach(([id, g, t]) => { const a = at(id); if (a < 0) return; const l = [a, me, 'related', g, t]; RELN.add(l); REG.l.pop(); REG.l.unshift(l); });
  const e = REG.o[at('reg:sh-66')], w = e && RELN.get('reg:sh-66', 'e:0025'); if (w) w[4] = 'lent up to C$10M, repaid in April 2026, to';
})();
