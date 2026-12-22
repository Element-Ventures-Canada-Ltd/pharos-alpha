/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Home, top level: a strip above the seats. It is what Pharos does for you, as six instructions from left to right: an icon each, joined by arrows.
// Each step opens the screen that does it. A step not running yet is worded with "will". The agent is the visitor’s own.
(function () {
  const INK = '#051C2C', SLATE = '#4D4D4D', BLUE = '#2251FF';
  // key, icon, title, line under it
  const S = [
    ['source', 'db', 'Connect a source', 'a file or a public record'],
    ['dial', 'lock', 'Set the sharing dial', 'field by field'],
    ['rules', 'rule', 'See what rules flag', 'for regulatory compliance'],
    ['agents', 'bolt', 'Let agents investigate', 'with your own AI'],
    ['decide', 'eye', 'Decide each case', 'Build, Partner or Buy'],
    ['back', 'out', 'Send it back', 'will reach your own system']];
  const arrow = '<svg width="54" height="12" viewBox="0 0 54 12" aria-hidden="true" style="position:absolute;right:-27px;top:13px"><path d="M1 6h51m-6-5l6 5-6 5" fill="none" stroke="#AEB8C4" stroke-width="1.4"/></svg>';
  const cell = (s, i) => `<div data-does="${s[0]}" role="button" tabindex="0" aria-label="Step ${i + 1}: ${s[2]}, ${s[3]}" style="cursor:pointer;position:relative;flex:1 1 0;min-width:0;text-align:center;line-height:1.3;white-space:nowrap"><span style="display:inline-flex;width:38px;height:38px;border-radius:9px;background:#E8F1FD;align-items:center;justify-content:center;vertical-align:top">${ico(s[1], BLUE, 20)}</span>${i < S.length - 1 ? arrow : ''}<b style="display:block;font-weight:600;font-size:13px;color:${INK};margin-top:4px">${s[2]}</b><span style="display:block;font-size:12px;color:${SLATE}">${s[3]}</span></div>`;
  window.doesStrip = () => `<div data-does-strip data-keep style="flex:none;border:1px solid #E3E9F2;border-radius:10px;background:#FBFCFF;padding:9px 6px 8px"><div style="display:flex;align-items:baseline;gap:16px;margin-bottom:7px;padding:0 12px;white-space:nowrap"><span class="lab">What PHAROS does for you</span><b style="font-size:13px;font-weight:600;color:${INK}">Click a step to do it</b></div><div style="display:flex">${S.map(cell).join('')}</div></div>`;
  const TO = { source: ['sources', 'add'], dial: ['sources', 'src'], rules: ['rules'], agents: ['sources', 'one'], decide: ['cases'], back: ['case'], arch: ['sources', 'flow'] };
  HOOKS.unshift((ev, q) => { const n = q('[data-does]'), t = n && TO[n.dataset.does]; if (!t) return false; if (n.dataset.does === 'agents') { agentNow(''); return true; } if (t[1]) ARC.v = t[1]; go(t[0]); return true; });
})();
