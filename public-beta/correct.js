/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Request a correction, on every entity page. Nothing leaves the browser unless the person copies the text or opens the public form.
(function () {
  const REPO = 'https://github.com/Element-Ventures-Canada-Ltd/pharos-alpha/issues/new', KINDS = ['Who controls it', 'Its name or description', 'A link to another entity', 'A figure or a date', 'The source', 'Something else'];
  const C = window.COR = { L: [] }, find = id => REG.o.find(o => o.id === id); let box = null, back = null;
  const shut = () => { if (!box) return; box.remove(); box = null; const b = document.querySelector('[data-cor-open]'); if (b) b.focus(); };
  const pub = o => { try { const s = PUBSRC.list(o); return s.u.length > 0 ; } catch (e) { return false; } };
  const fld = 'width:100%;box-sizing:border-box;border:1px solid #DAD5C8;border-radius:8px;padding:9px 11px;font:400 14.5px \'Schibsted Grotesk\',sans-serif;color:#051C2C;background:#fff;margin:4px 0 12px';
  const btn = (a, t, g) => `<button type="button" ${a} style="cursor:pointer;border-radius:8px;padding:10px 16px;font:600 14px 'Schibsted Grotesk',sans-serif;border:1px solid ${g ? '#DAD5C8' : '#2251FF'};background:${g ? '#fff' : '#2251FF'};color:${g ? '#051C2C' : '#fff'}">${t}</button>`;
  const text = r => `Record: ${r.n} (${r.id})\nWhat is wrong: ${r.k}\nWhat it should say: ${r.t}\nPublic source: ${r.u || 'none given'}\nRegistry date: ${REG.as_of}`;
  function open(o) {
    shut(); box = document.createElement('div'); box.id = 'cor'; back = o;
    box.style.cssText = "position:fixed;inset:0;z-index:70;background:rgba(5,28,44,.22);display:flex;align-items:center;justify-content:center;font:400 14.5px/1.45 'Schibsted Grotesk',sans-serif;color:#051C2C";
    box.innerHTML = `<form role="dialog" aria-modal="true" aria-labelledby="cor-t" novalidate style="width:520px;max-width:92vw;max-height:88vh;overflow:auto;box-sizing:border-box;background:#fff;border-radius:12px;padding:24px 26px;box-shadow:0 20px 60px rgba(5,28,44,.3)"><h2 id="cor-t" class="h" style="font-size:21px;margin:0 0 4px">Request a correction</h2><div style="color:#3E4A52;margin-bottom:14px">${esc(o.n)}</div>
      <label>What is wrong?<select name="k" style="${fld}">${KINDS.map(k => `<option>${k}</option>`).join('')}</select></label>
      <label>What should it say?<textarea name="t" rows="3" maxlength="600" style="${fld};resize:vertical"></textarea></label>
      <label>A public web page that shows it<input name="u" maxlength="300" placeholder="https://" inputmode="url" style="${fld}"></label>
      <div data-cor-msg role="status" style="min-height:20px;font-weight:600;margin-bottom:8px"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="submit" style="cursor:pointer;border-radius:8px;padding:10px 16px;font:600 14px 'Schibsted Grotesk',sans-serif;border:1px solid #2251FF;background:#2251FF;color:#fff">Prepare the request</button>${btn('data-cor-x', 'Close', 1)}</div></form>`;
    document.body.appendChild(box); const F = box.querySelector('form'), msg = t => { box.querySelector('[data-cor-msg]').textContent = t; }; F.elements.t.focus();
    F.addEventListener('submit', e => { e.preventDefault(); const t = F.elements.t.value.trim(), u = F.elements.u.value.trim(); if (!t) { msg('Say what it should say.'); return F.elements.t.focus(); }
      if (u) { let ok = false; try { ok = new URL(u).protocol === 'https:'; } catch (_) { } if (!ok) { msg('Use a full address that starts with https://'); return F.elements.u.focus(); } }
      const r = { id: o.id, n: o.n, k: F.elements.k.value, t, u }; C.L.push(r); ready(r); render(); });
    box.addEventListener('click', e => { e.stopPropagation(); if (e.target === box || e.target.closest('[data-cor-x]')) shut(); });
    box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') shut(); if (e.key === 'Tab') { const L = [...box.querySelectorAll('button,select,textarea,input,a')], i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? -1 : 1) + L.length) % L.length].focus(); } });
  }
  function ready(r) {
    const F = box.querySelector('form'), p = pub(back), url = REPO + '?title=' + encodeURIComponent('Correction: ' + r.n.slice(0, 80)) + '&body=' + encodeURIComponent(text(r));
    F.innerHTML = `<h2 id="cor-t" class="h" style="font-size:21px;margin:0 0 4px">Your request is ready to send</h2><div style="color:#3E4A52;margin-bottom:12px">It has not been sent yet.${p ? ' The form opens on GitHub and is public, so leave out anything private.' : ' Copy it and send it to Element Ventures (Canada) Ltd.'}</div><pre data-cor-text style="white-space:pre-wrap;overflow-wrap:anywhere;background:#F8F7F3;border-radius:8px;padding:12px 14px;margin:0 0 14px;font:400 13.5px/1.5 'Schibsted Grotesk',sans-serif">${esc(text(r))}</pre><div data-cor-msg role="status" style="min-height:20px;font-weight:600;margin-bottom:8px"></div><div style="display:flex;gap:8px;flex-wrap:wrap">${p ? `<a data-cor-pub href="${esc(url)}" target="_blank" rel="noopener" style="border-radius:8px;padding:10px 16px;font-weight:600;font-size:14px;background:#2251FF;color:#fff;text-decoration:none">Open the public form</a>` : ''}${btn('data-cor-copy', 'Copy the text', p)}${btn('data-cor-x', 'Close', 1)}</div>`;
    F.querySelector('[data-cor-copy]').addEventListener('click', () => { const m = t => { const x = box && box.querySelector('[data-cor-msg]'); if (x) x.textContent = t; }, no = () => { const s = getSelection(), g = document.createRange(); g.selectNodeContents(F.querySelector('[data-cor-text]')); s.removeAllRanges(); s.addRange(g); m('The text is selected. Press Ctrl C to copy it.'); }; try { navigator.clipboard.writeText(text(r)).then(() => m('Copied.'), no); } catch (_) { no(); } });
    F.querySelector('a,button').focus();
  }
  const R = ROUTES.find(r => r[0] === 'object'), old = R[2];
  R[2] = () => { const h = old(), o = OBJ.id && find(OBJ.id); if (!o) return h; const n = C.L.filter(r => r.id === o.id).length; return h + `<div data-cor-bar style="position:absolute;right:20px;top:52px;height:47px;display:flex;align-items:center;gap:10px;padding-left:12px;background:#fff;z-index:4">${n ? `<span style="font-size:12.5px;color:#3E4A52">${n} prepared</span>` : ''}<span class="btn gh" data-cor-open role="button" tabindex="0" style="padding:6px 13px;font-size:13px">Request a correction</span></div>`; };
  HOOKS.unshift((ev, q) => { if (!q('[data-cor-open]')) return false; const o = find(OBJ.id); if (o) open(o); return true; });
})();
