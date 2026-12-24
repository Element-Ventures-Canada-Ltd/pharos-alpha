/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// The path from Home to a live rule (QuickNode 1:19:11-1:22:18): gap, investigate, decide, automate, review.
// A trail floats over each step: where you are, what is at stake there, and the next click. Clicking the first step settles back on Home. Public Beta 1.0
(function () {
  const STEPS = [['path', 'Gap'], ['run', 'Investigate'], ['case', 'Decide and write back'], ['rules', 'Automate with a rule'], ['rule', 'Review the rule']];
  const m = v => v >= 1 ? 'C$' + (Math.round(v * 10) / 10) + 'M' : 'C$' + Math.round(v * 1000) + 'K';
  const gaps = () => issuesAll().slice().sort((a, b) => (b.annual || 0) - (a.annual || 0));
  function ctx() {
    const g = gaps().find(x => x.id === HOME.sel) || gaps()[0];
    const r = ENG.cases.find(x => x.l.id === CASE.id) || g.cases.slice().sort((a, b) => b.annual - a.annual)[0] || ENG.cases[0];
    return { g, r };
  }
  function line(id, c) {
    const { g, r } = c, n = r.l.n.replace(/ \(.*\)/, '');
    return {
      home: `${g.title}: ${m(g.annual || 0)} a year at risk. Pick a supply line to investigate.`,
      run: `${n}: ${m(r.annual)} a year. The agent leans ${r.call[0]}. Next, make the call.`,
      case: `Make the ${r.call[0]} call on ${n}. A second seat approves it and it is written back.`,
      rules: `Turn this call into a rule, so agents settle the next line like it on their own.`,
      rule: `Check the rule against history before it goes live. Then you are back at the gap.`
    }[id];
  }
  function bar() {
    const id = cur()[0], k = STEPS.findIndex(s => s[0] === id);
    if (id !== 'path' || !HOME.sel) return ''; // a case is worked on one screen, so no bar walks the person off it
    const c = ctx(), nx = STEPS[k + 1];
    return `<div id="flowbar" style="position:absolute;left:316px;bottom:34px;z-index:6;display:flex;flex-wrap:wrap;align-items:center;gap:6px;background:#F4F2ED;border:1px solid #E2DED3;color:#051C2C;border-radius:10px;padding:7px 8px 7px 12px;font:500 12px 'Schibsted Grotesk',sans-serif;box-shadow:0 8px 24px rgba(5,28,44,.25);max-width:716px">
      ${STEPS.map((s, i) => `<span data-flow="${s[0]}" style="cursor:pointer;white-space:nowrap;padding:3px 8px;border-radius:6px;${i === k ? 'background:#E2DED3;font-weight:700' : i < k ? 'color:#051C2C' : 'color:#3E4A52'}">${i + 1} ${s[1]}</span>${i < STEPS.length - 1 ? '<span style="color:#4D6478">›</span>' : ''}`).join('')}
      
      ${nx ? `<span data-flow="${nx[0]}" style="cursor:pointer;background:#fff;color:#051C2C;font-weight:700;border-radius:6px;padding:4px 10px;white-space:nowrap">Next ›</span>` : `<span data-flow="path" style="cursor:pointer;background:#fff;color:#051C2C;font-weight:700;border-radius:6px;padding:4px 10px;white-space:nowrap">Back to the gap</span>`}<div style="flex-basis:100%;padding:4px 4px 1px;color:#E2DED3;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(line(id, c))}</div></div>`;
  }
  // the bar that walked a person from screen to screen is gone: a case is worked on one screen
  HOOKS.unshift((ev, q) => {
    const n = q('[data-flow]'); if (!n) return false;
    const to = n.dataset.flow, c = ctx();
    if (!HOME.sel) HOME.sel = c.g.id;
    if (to !== 'path') CASE.id = c.r.l.id;
    if (to === 'rule' && window.RR && c.r.rs && c.r.rs[0]) RR.id = c.r.rs[0].id;
    go(to); return true;
  });
})();
