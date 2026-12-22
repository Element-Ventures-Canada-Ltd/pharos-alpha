/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Products, front page: the jobs the person in this seat has to get done. Pick one: what goes in, what the product does, what they have on Monday, one button.
// The full catalogue (products.js) is one click away. Every job opens a board that runs today.
(function () {
  const P = window.PRD; P.mode = P.mode || 'jobs'; P.job = P.job || null;
  // seat: [job in the person's words, route, what goes in, what the product does, what they have on Monday]
  const J = {
    'Operations and supply chain': [
      ['Find a second source for a part', 'ops', 'The parts on the bill and who can make each one', 'Flags the parts that rest on one source, or on one outside Canada', 'A named organization to ask, and what to ask for'],
      ['Order the late parts first', 'late', 'Lead times and the dates parts are needed', 'Works back from the launch to the last safe order date', 'The parts to order now, soonest first'],
      ['Keep a cyber attack from stopping work', 'cyber', 'The systems the launch and its suppliers rely on', 'Shows what stops, and what brings it back', 'The first system to protect']],
    'Human capital and IP': [
      ['Decide which training seats to fund', 'training', 'The jobs a launch needs and how long each takes to learn', 'Works back from 2030 to the date each crew must start', 'One crew to fund, how many seats, and by when']],
    'Science and engineering': [
      ['Choose the next test to run', 'science', 'Seven technologies and who in Canada works on them', 'Shows the test each one still has to pass', 'One test to plan, and who to call about it'],
      ['See if a printed turbopump makes sense', 'blacksheep', 'The turbopump, part by part', 'Compares a printed plant with today’s way of building', 'A yes or no to take to the finance lead']],
    'Legal and regulatory': [
      ['Check which law could stop a part', 'legal', 'Laws and permits, and the parts they touch', 'Links each law to the open matters it governs', 'The matter to clear first, with its source'],
      ['Find out who really controls a supplier', 'atlas', 'Public contract awards and ownership records', 'Separates where a company sits from who controls it', 'The suppliers to question before signing']],
    'Trade and cooperation': [
      ['Find an allied source for an import', 'trade', 'What Canada imports for a launch, and from where', 'Shows where one country holds most of the supply', 'One import to move, and the allies who make it']],
    'Capital and commercial': [
      ['Decide if the investment clears the hurdle', 'cfo', 'Launch price, flights a year and who pays', 'Works out the return against the 15% hurdle', 'The price or the flights to negotiate'],
      ['Ask a funder for the first stage', 'capital', 'The budget to orbit, stage by stage', 'Shows what each stage pays for and what it needs first', 'The first amount to ask for, and why now']],
    'Governance and project management': [
      ['Find out who can say yes', 'stake', 'Public roles, programs and contract awards', 'Links each decision to the person who makes it', 'One person to brief on one decision'],
      ['See which public money is likely next', 'forecast', 'Past awards and the calls on record', 'Estimates the chance of funding for each technology', 'The call to prepare for first'],
      ['Give every open problem an owner', 'issues', 'The open problems of all seven seats', 'Shows what each one holds up', 'The problem to assign first']]
  };
  const OWN = ['Check my own parts list', 'sources:add', 'Your parts list: Excel, CSV or JSON', 'Runs the same rules on it, in your browser only', 'The parts to act on first, from your own list'];
  const ICON = { ops: 'part', late: 'part', cyber: 'rule', training: 'person', science: 'test', blacksheep: 'part', legal: 'rule', atlas: 'company', trade: 'out', cfo: 'money', capital: 'money', stake: 'person', forecast: 'bolt', issues: 'system', 'sources:add': 'db' };
  const jobs = s => (J[s] ? J[s] : Object.keys(J).map(k => J[k][0])).concat([OWN]);
  const lines = (s, n) => { const o = ['']; s.split(' ').forEach(w => { if ((o[o.length - 1] + ' ' + w).trim().length > n) o.push(w); else o[o.length - 1] = (o[o.length - 1] + ' ' + w).trim(); }); return o; };
  function picture(j) {
    const X = [130, 450, 770], H = ['Goes in', 'What it does', 'On Monday you have'], y = 92;
    let g = `<path d="M178 ${y}H394M498 ${y}H714" stroke="#4D4D4D" stroke-width="1.5" fill="none"/><path d="M394 ${y - 5}l8 5l-8 5zM714 ${y - 5}l8 5l-8 5z" fill="#4D4D4D"/>`;
    X.forEach((x, i) => {
      g += `<circle cx="${x}" cy="${y}" r="${i === 2 ? 46 : 42}" fill="${['#FFFFFF', '#E8F1FD', '#8FB0FF'][i]}" stroke="${i === 2 ? '#051C2C' : '#8FB0FF'}" stroke-width="${i === 2 ? 2 : 1.5}"/>`;
      g += i === 2 ? `<path d="M${x - 15} ${y + 1}l10 11l20 -23" fill="none" stroke="#051C2C" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` : `<g transform="translate(${x - 14} ${y - 14})">${ico(i ? 'rule' : ICON[j[1]] || 'db', '#051C2C', 28)}</g>`;
      g += `<text x="${x}" y="${y + 80}" text-anchor="middle" font-size="13" fill="#4D4D4D">${H[i]}</text>` + lines(j[2 + i], 25).map((l, k) => `<text x="${x}" y="${y + 106 + k * 23}" text-anchor="middle" font-size="17" font-weight="${i === 2 ? 600 : 400}" fill="#051C2C">${esc(l)}</text>`).join('');
    });
    return `<svg data-job-pic width="900" height="300" viewBox="0 0 900 300" style="display:block">${g}</svg>`;
  }
  const cat = window.productsView;
  function view() {
    if (P.mode === 'cat') return cat().replace('Discover and install PHAROS products</b>', 'All products</b> <span data-pmode="jobs" role="button" tabindex="0" style="cursor:pointer;margin-left:12px;font-size:13px;text-decoration:underline;text-underline-offset:3px">Back to jobs</span>');
    const s = J[window.SEAT] ? window.SEAT : null, L = jobs(s), j = L.find(x => x[0] === P.job) || L[0], x = window.FIRST && FIRST.of(s, true);
    window.LIVE = 1;
    const h = `${topbar('Products')}
    <div style="position:absolute;left:0;top:52px;bottom:26px;width:430px;border-right:1px solid #D9D9D9;padding:34px 28px;box-sizing:border-box;overflow:auto">
      <div class="h" style="font-size:24px;line-height:1.2;color:#051C2C;margin-bottom:20px">What do you need to get done?</div>
      ${L.map((k, i) => `<div data-job="${esc(k[0])}" role="button" tabindex="0" aria-pressed="${k === j}" style="cursor:pointer;padding:14px 16px;margin-bottom:8px;border-radius:8px;border:${k === j ? '2px solid #051C2C;background:#E8F1FD' : '1px solid #D9D9D9;background:#fff'};font-size:16px;line-height:1.3;color:#051C2C;font-weight:${k === j ? 600 : 400}">${esc(k[0])}${s && !i ? '<div style="font-size:12.5px;font-weight:400;color:#4D4D4D;margin-top:3px">Start here</div>' : ''}</div>`).join('')}
      <div data-pmode="cat" role="button" tabindex="0" style="cursor:pointer;margin-top:18px;font-size:14px;color:#051C2C;text-decoration:underline;text-underline-offset:3px">See all products</div>
    </div>
    <div style="position:absolute;left:430px;right:0;top:52px;bottom:26px;padding:60px 40px 20px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;overflow:auto">
      <div class="h" style="font-size:32px;line-height:1.2;color:#051C2C;text-align:center;margin-bottom:46px">${esc(j[0])}</div>
      ${picture(j)}
      <div data-jobgo="${j[1]}" role="button" tabindex="0" style="cursor:pointer;margin-top:26px;background:#C9D6FF;border:1px solid #8FB0FF;color:#051C2C;border-radius:8px;padding:14px 30px;font-weight:600;font-size:17px">${j === OWN ? 'Add your list' : 'Open it'}</div>
      ${s && j === L[0] && x ? `<div data-keep data-job-why style="margin-top:30px;font-size:14.5px;line-height:1.5;color:#4D4D4D;text-align:center;max-width:620px">Start here because it leads to this week’s step for your seat: <b style="color:#051C2C;font-weight:600">${esc(x.t)}</b>.</div>` : ''}
    </div>${foot(3, 'Products, by the job to get done', 'Annex A Q9 customisation, Q10 dashboards by role')}`;
    window.LIVE = 0; return h;
  }
  window.productsView = view; window.PJOBS = J;
  HOOKS.unshift((ev, q) => {
    let n;
    if ((n = q('[data-job]'))) { P.job = n.dataset.job; render(); return true; }
    if ((n = q('[data-pmode]'))) { P.mode = n.dataset.pmode; render(); return true; }
    if ((n = q('[data-jobgo]'))) { const [r, sub] = n.dataset.jobgo.split(':'); if (sub) ARC.v = sub; go(r); return true; }
    if (q('[data-prd]') || ((n = q('[data-newgo]')) && n.dataset.newgo === 'products')) P.mode = 'cat';
    return false;
  });
})();
