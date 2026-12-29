/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// One economic taxonomy under every seat and view: what a piece of work is, in economic terms. A seat is shown the kinds its role deals with; anyone can ask for all.
window.TAX = (function () {
  const OP = 'Operations and supply chain', LG = 'Legal and regulatory', SC = 'Science and engineering', HC = 'Humans and Productivity', CA = 'Capital and commercial', TR8 = 'Trade and cooperation', GV = 'Governance and project management';
  const KIND = { goods: 'Goods and services', people: 'People and skills', research: 'Research and testing', software: 'Software and data', finance: 'Investment', trade: 'Trade', rules: 'Law and ownership', state: 'Public decisions' };
  const SEAT = { [OP]: ['goods', 'rules'], [LG]: ['rules', 'software'], [SC]: ['research', 'software', 'people'], [HC]: ['people', 'research'], [CA]: ['finance', 'state'], [TR8]: ['trade', 'goods'], [GV]: ['state', 'finance', 'rules'] };
  const FLOW = { training: 'people', ops: 'goods', late: 'goods', trade: 'trade', legal: 'rules', atlas: 'rules', science: 'research', cyber: 'software', cfo: 'finance', capital: 'finance', stake: 'state', forecast: 'state', issues: 'state' };
  const FAM = { 'Financial': 'finance', 'Infrastructure': 'research', 'Human capital': 'people', 'Technology and cyber': 'software', 'Foreign ownership, control and influence': 'trade', 'Manufacturing and supply': 'goods', 'Quality': 'research', 'Economic': 'finance', 'Compliance': 'rules' };
  const DATA = { reg: 'rules', trade: 'trade', cap: 'finance', fcd: 'state' };
  // any product, check, data set or open case has exactly one kind
  const of = p => p.tax ? p.tax : p.l && p.rs ? FAM[p.rs[0].fam] || (ENG.rules.find(r => r.id === p.rs[0].id) || {}).fam && FAM[ENG.rules.find(r => r.id === p.rs[0].id).fam] || 'goods' : /^sb:/.test(p.id) ? FLOW[p.id.slice(3)] || FLOW[p.go] || 'goods' : /^rp:/.test(p.id) ? FAM[p.id.slice(3)] || 'goods' : /^dp:/.test(p.id) ? DATA[p.id.slice(3)] || 'goods' : 'goods';
  const sees = (seat, p) => !SEAT[seat] || p.id === 'dp:reg' || SEAT[seat].includes(of(p));
  return { KIND, SEAT, of, sees, list: s => (SEAT[s] || Object.keys(KIND)).map(k => KIND[k]) };
})();
