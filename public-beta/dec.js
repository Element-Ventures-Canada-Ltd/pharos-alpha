/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// The decisions behind the cases. Every case sits under one main decision, picked by the first rule that fired in this order, so the counts add to the total.
window.DECS = (function () {
  const D = [
    ['fin', 'Place the money', 'Capital and commercial', 'Rests on capital or insurance nobody has placed yet'],
    ['infra', 'Secure engine test capacity', 'Science and engineering', 'Needs a shared test stand or facility'],
    ['hum', 'Train the crews', 'Human capital and IP', 'Mostly labour, so it needs trained people'],
    ['tech', 'Settle who controls the software and electronics', 'Legal and regulatory', 'Controlled outside Canada and its allies'],
    ['permit', 'Clear the US permit, or design it out', 'Operations and supply chain', 'A US-origin item that needs an export permit'],
    ['foreign', 'Move the source to Canada or an ally', 'Operations and supply chain', 'The source is controlled outside Canada and its allies'],
    ['nosrc', 'Name a first source', 'Operations and supply chain', 'No supplier is on record'],
    ['one', 'Add a second source', 'Operations and supply chain', 'Only one supplier is named'],
    ['qual', 'Qualify the printed engine parts', 'Science and engineering', 'Testing is over a fifth of the cost']
  ].map(d => ({ id: d[0], t: d[1], seat: d[2], why: d[3], C: [] })), rest = { id: 'other', t: 'Decide the rest', seat: 'Governance and project management', why: 'No single rule leads', C: [] };
  ENG.cases.forEach(c => (D.find(d => c.rs.some(r => r.id === d.id)) || rest).C.push(c));
  const L = D.concat(rest).filter(d => d.C.length); L.forEach(d => { d.C.sort((a, b) => b.annual - a.annual); d.v = d.C.reduce((a, c) => a + c.annual, 0); });
  return { L, by: id => L.find(d => d.id === id), of: c => L.find(d => d.C.includes(c)) };
})();
