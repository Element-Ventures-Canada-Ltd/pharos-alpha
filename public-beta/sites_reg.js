/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// NordSpace has its own launch site (TLS, 25 Dec 2026: "update the nodes with this info"). Public sources only. The registry had the site and the company, but no link between them.
(function () {
  const at = id => REG.o.findIndex(o => o.id === id), site = at('site:005'), co = at('e:0098'), dnd = at('reg:sh-1'); if (site < 0 || co < 0) return;
  const S = REG.o[site], EIN = 'https://www.einpresswire.com/article/949655715/nordspace-enters-phase-2-construction-at-the-atlantic-spaceport-complex-for-medium-lift-canada-s-largest-spaceport', CP = 'https://www.cp24.com/news/canada/2026/10/22/nordspace-signs-20-million-deal-with-national-defence-for-rocket-launch-pad-in-nl/';
  Object.assign(S, { d: 'NordSpace’s own launch site at St. Lawrence, Newfoundland. One small pad is built. The road to two orbital pads is under construction, due by spring 2027. Part of the land came as Crown land grants. No launch from here yet.', cb: 'NordSpace says it owns and operates the site, 15 October 2026', a: '2026-10-22' });
  S.s = [...new Set((S.s || []).concat(EIN, CP))]; S.ns = S.s.length;
  RELN.add([co, site, 'owns', 'R', 'owns and operates']);
  if (dnd >= 0) RELN.add([dnd, site, 'related', 'R', 'has priority access for 10 years, for C$20M, to a pad at']);
})();
