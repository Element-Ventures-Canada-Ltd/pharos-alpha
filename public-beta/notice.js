/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Legal notice: one place that says what the figures are and are not, opened from the foot of every screen, so labels and bubbles need not repeat it.
(function () {
  const REPO = 'https://github.com/Element-Ventures-Canada-Ltd/pharos-alpha';
  const a = (u, t) => `<a href="${REPO}${u}" target="_blank" rel="noopener" style="color:#051C2C">${t}</a>`;
  const P = [
    ['Estimates', 'Unless a source is named, values, dates, odds, scores and shares are Element Ventures (Canada) Ltd.’s own modelled estimates and judgment, from data on file at 19 Dec 2026. Actual results may differ.'],
    ['Not a determination', 'Nothing here is a finding about any organization’s ownership, conduct, security or compliance, and naming an organization does not mean it takes part or agrees. The score against the National Defence request is our own reading, not theirs. The launch in the endeavour is a worked example: National Defence has not chosen a launcher.'],
    ['Reported items', 'Entries in the signals feed are reported as stated by the linked source on the date shown. They are not a determination of fact, ownership or control. Lines under “What it may mean” are Element Ventures (Canada) Ltd.’s own inference; the organizations named have not said so.'],
    ['Not advice', 'This is not legal, investment, procurement or engineering advice. Check the source and ask a qualified adviser before you act.'],
    ['Right of correction', `If a record about you or your organization is wrong, ${a('/issues', 'open an issue')} with a source and we will review it.`],
    ['Your data', 'What you add is kept in this browser. If you run an AI agent, the facts you choose to send go to that AI service under its own terms.'],
    ['Copyright', `© 2026 Element Ventures (Canada) Ltd. Code, documents and data are licensed as set out in ${a('/blob/main/LICENSING.md', 'the licence terms')}.`]];
  let box = null, from = null; const shut = () => { if (box) { box.remove(); box = null; const f = from && document.querySelector('[data-legal]'); if (f) f.focus(); } };
  window.legalNotice = () => {
    shut(); from = 1; box = document.createElement('div'); box.id = 'legal'; box.style.cssText = "position:fixed;inset:0;z-index:70;background:rgba(5,28,44,.22);display:flex;align-items:center;justify-content:center;font:400 14.5px/1.5 'Schibsted Grotesk',sans-serif;color:#051C2C";
    box.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="legal-t" style="width:620px;max-width:92vw;max-height:88vh;overflow:auto;box-sizing:border-box;background:#fff;border-radius:12px;padding:26px 30px;box-shadow:0 20px 60px rgba(5,28,44,.3)"><div style="display:flex;justify-content:space-between;align-items:center"><h2 id="legal-t" class="h" style="font-size:22px;margin:0">Legal notice</h2><button data-legal-x style="cursor:pointer;border:1px solid #47657A;background:#fff;border-radius:6px;padding:6px 14px;font:600 14px 'Schibsted Grotesk',sans-serif;color:#051C2C">Close</button></div>${P.map(p => `<p style="margin:14px 0 0"><b style="font-weight:600">${p[0]}.</b> ${p[1]}</p>`).join('')}</div>`;
    document.body.appendChild(box); box.querySelector('[data-legal-x]').focus();
    box.addEventListener('click', e => { e.stopPropagation(); if (e.target === box || e.target.closest('[data-legal-x]')) shut(); });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); if (e.key === 'Tab') { const L = [...box.querySelectorAll('a,button')], i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? -1 : 1) + L.length) % L.length].focus(); } });
  };
  HOOKS.unshift((ev, q) => { if (!q('[data-legal]')) return false; legalNotice(); return true; });
})();
