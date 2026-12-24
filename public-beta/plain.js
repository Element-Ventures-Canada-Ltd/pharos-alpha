/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// One wording pass over everything a person can read or point at: how much is held on something is background, so no screen talks about it, and no screen shows a grade.
// Sources stay cited, and a link worked out from other facts still says "inferred".
(function () {
  const up = (s, m) => /^[A-Z@]/.test(m) ? s[0].toUpperCase() + s.slice(1) : s, W = '(?:record|file)', KEEP = /\b(on|in) (the )?(public )?(record|file|registry)\b|\(modelled\)|\bgraded\b/i;
  const R = [
    [/No results on record yet, so advice comes/g, 'No results yet, so advice comes'], [/Search everything on record/g, 'Search everything'], [/\b(anything|everything) on record\b/gi, '$1'],
    [new RegExp(`\\bno (?:Canadian )?(source|supplier)(?: is| named)? on ${W}(?: yet)?`, 'gi'), (m, a) => up(`no ${a} named yet`, m)], [/\bis reached only through\b/g, 'is reached only through'],
    [new RegExp(`\\bwho controls (it|its source) is not on ${W}`, 'gi'), 'who controls $1 is not known yet'], [new RegExp(`\\bnot on ${W}(?: yet| here)?`, 'gi'), m => up('not known yet', m)], [new RegExp(`\\bNobody (in Canada )?(?:is )?on ${W}\\b`, 'g'), (m, a) => `Nobody ${a || ''}named`],
    [new RegExp(`\\bNothing (dated )?(?:is )?on ${W}(?: yet)?`, 'g'), (m, a) => a ? 'Nothing dated yet' : 'Nothing found'], [new RegExp(`\\b(no [^.:;,|·]{1,60}?) (?:is |are )?on ${W}(?: yet)?\\b`, 'gi'), (m, a) => /(decision|owner|result|test|date|clause|check|deal|value|review)$/i.test(a) ? a + ' yet' : a + ' found'], [/\bnone is on file\b/g, 'none has been done'],
    [/\bis the country on record (for|fo…|f…|…)/gi, (m, a) => up('is the home country of', m)], [/\bis the country on recor…/g, 'is the home country…'], [/\bCapability on record: /g, 'What it does: '], [/\b(In force)\|On file /g, '$1|Read '], [/\bOn record in the registry\b/g, 'In the registry'], [/\bEvidence on file supports level/g, 'Public sources put it at level'], [/, reason on file\b/g, ''], [/ in the registry(?=[.\s]|$)/g, ''],
    [/\b(is|are|was) on (?:record|file) as\b/g, '$1 known as'], [new RegExp(`,? (?:and |already )?(?:held )?on ${W}(?: today| yet)?\\b`, 'g'), ''], [new RegExp(`^(@?)On ${W}\\b`), '$1Known'], [/ ?\(modelled\)/g, ''], [/, ?(?:each )?(?:logged and )?graded\b/g, ''], [/\bgraded each quarter\b/g, 'checked each quarter']];
  const fix = window.plainText = s => { if (!KEEP.test(s)) return s; R.forEach(([a, b]) => { s = s.replace(a, b); }); return s; };
  const AT = ['title', 'aria-label', 'data-tip', 'data-more', 'data-less', 'placeholder'];
  function pass(n) {
    if (n.nodeType === 3) { const v = fix(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; return; } if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName)) return;
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const v = fix(t.nodeValue); if (v !== t.nodeValue) t.nodeValue = v; }
    [n, ...n.querySelectorAll('[title],[aria-label],[data-tip],[data-more],[placeholder]')].forEach(e => AT.forEach(a => { const x = e.getAttribute && e.getAttribute(a); if (x) { const v = fix(x); if (v !== x) e.setAttribute(a, v); } }));
  }
  pass(document.body); new MutationObserver(M => M.forEach(m => m.addedNodes.forEach(pass))).observe(document.body, { childList: true, subtree: true });
})();
