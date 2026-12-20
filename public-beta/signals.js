/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Dated signals from the research loop, checked against a named source before they enter the build.
// Only claims graded Checked or Partly are listed. Each: d key date (ISO), w when label, n subject, t what changed, k control colour, o registry object id, seat, g grade, u source.
window.SIG = [
  { d: '2027-01-01', w: '1 Jan', n: 'United States tariff threat', t: '50% on Canadian cars, parts and steel named for 1 Jan 2027; no update found', k: 'us', seat: 'Trade and cooperation', g: 'Partly', u: 'https://foxbusiness.com/politics/trump-says-50-tariffs-canadian-vehicle-steel-imports-hit-jan-1' },
  { d: '2026-12-31', w: '31 Dec', n: 'Maritime Launch Services', t: 'DND pad due at initial capability by 31 Dec; no acceptance notice found', k: 'ca', o: 'e:0025', seat: 'Science and engineering', g: 'Checked', u: 'https://www.canada.ca/en/department-national-defence/news/2026/03/minister-mcguinty-announces-strategic-investments-in-sovereign-space-launch.html' },
  { d: '2026-12-15', w: '15 Dec', n: 'MDA Space', t: 'closed its purchase of CLS: about 70%, CNES of France keeps about 30%', k: 'ca', o: 'reg:sig-cls', seat: 'Legal and regulatory', g: 'Checked', u: 'https://finviz.com/news/433777/mda-space-completes-acquisition-of-collecte-localisation-satellites-cls' },
  { d: '2027-01-18', w: '18 Jan', n: 'Telesat', t: 'lenders hold off enforcing GEO debt until 18 Jan 2027; Telesat is the ESCP-P prime', k: 'ca', o: 'e:0004', seat: 'Capital and commercial', g: 'Checked', u: 'https://finviz.com/news/423686/telesat-enters-into-standstill-arrangement-with-geo-lenders-allowing-telesat-additional-time-to-address-upcoming-maturities' },
  { d: '2026-12-04', w: '4 Dec', n: 'Power cables from China', t: 'CBSA opened an anti-dumping case on low-voltage power cables', k: 'of', seat: 'Trade and cooperation', g: 'Partly', u: 'https://www.cbsa-asfc.gc.ca/sima-lmsi/i-e/lvpc2026/lvpc2026-ni-eng.html' },
  { d: '2026-11-26', w: '26 Nov', n: 'Bill C-28, Space Launch Act', t: 'in House committee after second reading', k: 'ca', o: 'reg:reg-c28', seat: 'Legal and regulatory', g: 'Checked', u: 'https://www.parl.ca/legisinfo/en/bill/45-1/c-28' },
  { d: '2028-03-31', w: 'Q1 2028', n: 'Telesat Lightspeed', t: 'Arctic military service holds at end Q1 2028; the rest slips to end Q2', k: 'ca', o: 'e:0004', seat: 'Operations and supply chain', g: 'Checked', u: 'https://satellitetoday.com/finance/2026/10/29/telesat-delays-lightspeed-service-entry-to-mid-2028-goldberg-addresses-launch-crunch-and-sovereign-demand' },
  { d: '2026-12-04', w: '4 Dec', n: 'MDA CHORUS', t: 'two radar satellites in orbit and commissioning; service expected 2027', k: 'ca', o: 'e:0001', seat: 'Operations and supply chain', g: 'Checked', u: 'https://newspaceeconomy.ca/2026/12/05/mda-chorus-radar-satellites-launch-commissioning-december-2026/' }
];
window.SIG_AS_OF = '2026-12-20';
// One new firm from the same check joins the registry: CLS, now controlled by MDA Space.
(function () {
  if (!window.REG || REG.o.find(o => o.id === 'reg:sig-cls')) return;
  const ix = id => REG.o.findIndex(o => o.id === id), at = REG.o.length;
  REG.o.push({ id: 'reg:sig-cls', t: 'company', n: 'Collecte Localisation Satellites (CLS)', k: 'ca', c: 'CA', d: 'Earth observation services and satellite IoT. MDA Space holds about 70% since 15 Dec 2026; CNES of France holds about 30%.', g: 'R', cb: 'MDA Space majority holding, company release of 15 Dec 2026', a: '2026-12-20', s: ['https://finviz.com/news/433777/mda-space-completes-acquisition-of-collecte-localisation-satellites-cls'], ns: 1, cc: '2026-12-15' });
  const mda = ix('e:0001'), cnes = ix('e:0089');
  if (mda >= 0) REG.l.push([mda, at, 'owns', 'R']);
  if (cnes >= 0) REG.l.push([cnes, at, 'owns', 'R']);
})();
