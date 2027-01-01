/* PHAROS Beta 0.5.13 · redesign behaviour v3 (19 Dec 2026). Pairs with redesign.css.
   Adds accordions and the order-of-operations structure on top of the app's own markup.
   It never moves or wraps the app's nodes: it only sets classes and attributes, and adds
   one "Sources and method" button per view. The app redraws often, so apply() is idempotent
   and runs again after every redraw. */
(function () {
  'use strict';

  // What the user opened or closed by hand, kept for the session.
  var st = { rail: {}, ds: {}, sec: {}, foot: {}, pal: false };

  // Record sections that answer "what is it, what holds it up, what do I do": open by default.
  var OPEN_DS = /^(objective|waiting on you|what to do|what it is|where it narrows|who controls it|held up by|holds up|build split|starting points)/;
  // View sections that are reference, not the next thing to do: folded by default.
  var FOLD_SEC = /^(versions of this build|lessons bank|named connections|people in the bill)/;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  // The heading's own words, without child buttons, counts or reference tags.
  function label(el) {
    var t = '';
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) t += n.nodeValue;
    t = t.replace(/\s+/g, ' ').trim();
    return (t || (el.textContent || '').replace(/\s+/g, ' ').trim()).toLowerCase();
  }
  function view() { return (location.hash || '#home').slice(1); }

  function toggleAttrs(el, open) {
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-expanded', open ? 'true' : 'false');
    el.classList.add('rd-t');
  }

  /* ---------- what each page is for, in plain words (English only) ---------- */
  var DESC = {
    home: 'Start here: the goal and what blocks it',
    ready: 'Which stages are ready, and when',
    rfi: 'How this answers each RFI point',
    sense: 'New signals waiting for review',
    data: 'Add or link a data source',
    check: 'Every programme against the rules',
    library: 'Saved use cases to reopen',
    seats: 'Compare 5, 6 or 7 seat set-ups',
    dash: 'The portfolio in charts',
    trade: 'Trade flows and product complexity',
    map: 'The chain by stage and who controls it',
    necks: 'Where the chain relies on too few',
    owners: 'Who owns and controls suppliers',
    issue: 'Open problems, ranked',
    buy: 'What to buy, from whom, by when',
    decide: 'Decisions taken and waiting',
    people: 'Workforce gaps across the portfolio',
    ledger: 'The record of every action',
    learn: 'Replay decisions and correct records'
  };
  var seen = {}, lastRail = '', railAt = null, railView = null;

  /* ---------- step names: what each step is, in plain formal words (English only) ---------- */
  var NAMES = {
    'work backwards': 'Objectives and readiness',
    'sense': 'Monitoring and intake',
    'make sense': 'Risk analysis',
    'decide': 'Decisions and procurement',
    'act': 'Action and records',
    'learn': 'Review and correction'
  };
  function firstText(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return n;
    return null;
  }
  function rename(el) {
    var n = firstText(el); if (!n) return;
    var was = n.nodeValue.trim(), now = NAMES[was.toLowerCase()];
    if (now) n.nodeValue = n.nodeValue.replace(was, now);
  }
  try { seen = JSON.parse(sessionStorage.getItem('rd-seen') || '{}') || {}; } catch (e) {}
  function attr(el, k, v) { if (el.getAttribute(k) !== v) el.setAttribute(k, v); }

  /* ---------- left rail: the loop as one numbered path, all of it in view ---------- */
  function rail() {
    var side = $('#side'); if (!side) return;
    side.classList.add('rd-acc');
    var groups = $$('.rg', side);

    // The step in view: named first in the breadcrumb, else the group holding the current link.
    var crumb = $('#canvas .crumb');
    // Plain, formal step names, in the rail and in the page's breadcrumb alike.
    groups.forEach(function (g) {
      var h = $('h3', g); if (!h) return;
      rename(h);
      // The RFI reference moves from the header to the line under it, so the name has room.
      var em = $('em', h), d = $('p', g);
      if (em && d) attr(d, 'data-rd-ref', em.textContent.trim());
    });
    if (crumb) rename(crumb);
    var ct = crumb && firstText(crumb);
    var stage = ct ? ct.nodeValue.trim().toLowerCase() : '';
    var cur = -1;
    groups.forEach(function (g, i) { var h = $('h3', g); if (h && stage && label(h) === stage) cur = i; });
    if (cur < 0) groups.forEach(function (g, i) { if ($('a.on', g)) cur = i; });

    // One path, one step open at a time: opening a step closes the others.
    // A new page opens its own step again.
    if (railView !== view()) { railView = view(); st.railOpen = undefined; }
    var links = [], on = -1;
    groups.forEach(function (g, i) {
      var h3 = $('h3', g), key = h3 ? label(h3) : '';
      var open = st.railOpen !== undefined ? key === st.railOpen : i === cur;
      g.classList.toggle('rd-open', open);
      if (h3) {
        toggleAttrs(h3, open);
        // A folded step still shows its count (for example the inbox).
        var n = $('a .n', g), bn = $('.rd-n', h3);
        if (!open && n) {
          if (!bn) { bn = document.createElement('span'); bn.className = 'rd-n'; h3.insertBefore(bn, $('em', h3)); }
          if (bn.textContent !== n.textContent) bn.textContent = n.textContent;
        } else if (bn) drop(bn);
      }
      g.classList.toggle('rd-cur', i === cur);
      g.classList.toggle('rd-done', cur >= 0 && i < cur);
      $$('a', g).forEach(function (a, j) {
        var h = a.getAttribute('href') || '';
        if (a.classList.contains('on')) { on = links.length; seen[h] = 1; lastRail = h; }
        links.push(a);
        attr(a, 'data-rd-i', (i + 1) + '.' + (j + 1));
        if (DESC[h.slice(1)]) attr(a, 'data-rd-d', DESC[h.slice(1)]);
      });
    });
    links.forEach(function (a) { a.classList.toggle('rd-seen', !!seen[a.getAttribute('href')] && !a.classList.contains('on')); });
    try { sessionStorage.setItem('rd-seen', JSON.stringify(seen)); } catch (e) {}
    // Keep the current page in sight when the view changes.
    if (on >= 0 && railAt !== view()) {
      railAt = view();
      var sr = side.getBoundingClientRect(), ar = links[on].getBoundingClientRect();
      if (ar.top < sr.top + 40 || ar.bottom > sr.bottom - 90) side.scrollTop += ar.top - sr.top - sr.height / 3;
    }

    // Where the path goes next, fixed at the foot of the rail.
    var nx = $('.rd-railnext', side), to, small;
    if (on >= 0 && on < links.length - 1) { to = links[on + 1]; small = 'Page ' + (on + 1) + ' of ' + links.length + ' · Next'; }
    else if (on >= 0) { to = links[0]; small = 'Last page · Back to the start'; }
    else { to = links.filter(function (a) { return a.getAttribute('href') === lastRail; })[0] || links[0]; small = 'Off the path · Back to'; }
    if (to) {
      var sig = small + '|' + to.getAttribute('href');
      if (!nx) { nx = document.createElement('a'); nx.className = 'rd-railnext'; side.appendChild(nx); }
      if (nx.dataset.sig !== sig) {
        nx.dataset.sig = sig; nx.setAttribute('href', to.getAttribute('href')); nx.textContent = '';
        var s = document.createElement('small'); s.textContent = small;
        var b = document.createElement('b'); b.textContent = to.getAttribute('data-rd-i') + ' ' + own(to);
        nx.appendChild(s); nx.appendChild(b);
      }
    }

    // The step shown in the page header.
    if (crumb && cur >= 0) {
      var chip = $('.rd-step', crumb), want = 'Step ' + (cur + 1) + ' of ' + groups.length;
      if (!chip) { chip = document.createElement('span'); chip.className = 'rd-step'; crumb.insertBefore(chip, crumb.firstChild); }
      if (chip.textContent !== want) chip.textContent = want;
    }

    // The object finder folds away: search does the same job.
    var h2 = $('h2', side);
    if (h2) { side.classList.toggle('rd-pal-open', st.pal); toggleAttrs(h2, st.pal); }
  }

  /* ---------- right rail: record sections fold ---------- */
  function drawer() {
    $$('#drawer .ds').forEach(function (d) {
      var h = d.firstElementChild; if (!h || h.tagName !== 'H4') return;
      var k = label(h);
      var open = st.ds[k] !== undefined ? st.ds[k] : OPEN_DS.test(k);
      d.classList.add('rd-acc');
      d.classList.toggle('rd-open', open);
      toggleAttrs(h, open);
    });
  }

  /* ---------- the view: numbered sections that fold, sources last ---------- */
  function isHead(el) { return el.tagName === 'DIV' && el.classList.contains('lab'); }
  function isEnd(el) { return isHead(el) || el.classList.contains('foot') || el.classList.contains('rd-foot-t') || el.classList.contains('rd-pager'); }
  function sections() {
    var v = view();
    $$('#canvas .cbody>div.lab, #canvas .split>div>div.lab').forEach(function (h) {
      var k = label(h), id = v + '|' + k;
      // Graph first: every list and card section starts closed, one open at a time.
      var open = st.sec[id] !== undefined ? st.sec[id] : false;
      h.classList.add('rd-sec');
      h.dataset.rdSec = id;
      toggleAttrs(h, open);
      for (var el = h.nextElementSibling; el && !isEnd(el); el = el.nextElementSibling) el.classList.toggle('rd-hide', !open);
    });
    $$('#canvas .foot').forEach(function (f) {
      var b = f.previousElementSibling;
      if (!b || !b.classList.contains('rd-foot-t')) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'rd-foot-t rd-t';
        b.textContent = 'Sources and method';
        f.parentNode.insertBefore(b, f);
      }
      var open = !!st.foot[v];
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      f.classList.toggle('rd-hide', !open);
    });
  }

  /* ---------- long lists fold: Buy list groups, Workforce rows. Closed by default; nothing is cut ---------- */
  var grp = {}, grpAll = {};
  function isOpen(id, v) { return grp[id] !== undefined ? grp[id] : !!grpAll[v]; }
  function allButton(list, v, noun) {
    var b = list.previousElementSibling;
    if (!b || !b.classList.contains('rd-all')) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'rd-all';
      b.addEventListener('click', function () {
        var vv = view(); grpAll[vv] = !grpAll[vv];
        Object.keys(grp).forEach(function (k) { if (k.indexOf(vv + '|') === 0) grp[k] = undefined; });
        apply();
      });
      list.parentNode.insertBefore(b, list);
    }
    var want = (grpAll[v] ? 'Close all ' : 'Open all ') + noun;
    if (b.textContent !== want) b.textContent = want;
  }
  function groups() {
    var v = view();
    $$('#canvas .blist').forEach(function (list) { allButton(list, v, 'groups'); });
    $$('#canvas .blg').forEach(function (g) {
      var h = $('.blgh', g); if (!h) return;
      var id = v + '|' + (h.firstElementChild || h).textContent.trim(), open = isOpen(id, v);
      h.classList.add('rd-grp'); h.dataset.rdGrp = id;
      toggleAttrs(h, open);
      var late = $$('.blr.late', g).length;
      attr(h.firstElementChild || h, 'data-rd-late', late ? late + ' late' : '');
      $$('.blr', g).forEach(function (r) { r.classList.toggle('rd-hide', !open); });
    });
    // Seats: each seat is its name; purpose, rail and reason open on "Details".
    $$('#canvas .scols').forEach(function (list) { allButton(list, v, 'seats'); });
    $$('#canvas ol.slist>li').forEach(function (li, i) {
      var name = li.firstElementChild; if (!name) return;
      var col = $$('#canvas .scol').indexOf(li.closest('.scol'));
      var id = v + '|seat|' + col + '|' + name.textContent.trim(), open = isOpen(id, v);
      var b = $(':scope>.rd-grp', li);
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'rd-grp rd-t rd-row-t';
        b.textContent = 'Details'; li.insertBefore(b, name.nextSibling);
      }
      b.dataset.rdGrp = id;
      attr(b, 'aria-expanded', open ? 'true' : 'false');
      $$(':scope>span', li).forEach(function (c) { c.classList.toggle('rd-hide', !open); });
    });
    // Dashboards: the chart leads; the written answer opens under it.
    [['.dashhost>.pd-ans', 'The recommendation'], ['.dashhost>.pd-three', 'The answer in three parts']].forEach(function (x) {
      var el = $('#canvas ' + x[0]); if (!el) return;
      var b = el.previousElementSibling;
      if (!b || !b.classList.contains('rd-blk')) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'rd-blk rd-grp rd-t';
        b.textContent = x[1]; el.parentNode.insertBefore(b, el);
      }
      var id = v + '|blk|' + x[1], open = isOpen(id, v);
      b.dataset.rdGrp = id;
      attr(b, 'aria-expanded', open ? 'true' : 'false');
      el.classList.toggle('rd-hide', !open);
    });
    $$('#canvas .plist').forEach(function (list) { allButton(list, v, 'roles'); });
    $$('#canvas .plist .pl').forEach(function (r) {
      var n = $('.pln', r); if (!n) return;
      var id = v + '|' + n.textContent.trim().slice(0, 80), open = isOpen(id, v);
      var b = $('.rd-grp', n);
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'rd-grp rd-t rd-row-t';
        b.textContent = 'Details'; n.appendChild(b);
      }
      b.dataset.rdGrp = id;
      attr(b, 'aria-expanded', open ? 'true' : 'false');
      $$('.plr,.plp,.plc', r).forEach(function (c) { c.classList.toggle('rd-hide', !open); });
    });
  }

  /* ---------- graph first: the drawing fits the screen; text and lists open on request ---------- */
  var dekOpen = {}, full = {};
  function openSec(id, on) { // one section open at a time on a page
    var pre = view() + '|';
    if (on) Object.keys(st.sec).forEach(function (k) { if (k.indexOf(pre) === 0) st.sec[k] = false; });
    st.sec[id] = on;
  }
  function headButton(cls, after) {
    var b = document.createElement('button'); b.type = 'button'; b.className = cls + ' rd-t';
    after.parentNode.insertBefore(b, after.nextSibling);
    return b;
  }
  function dek() { // the page summary shows two lines; "Read more" shows the rest
    var d = $('#canvas .chead .dek'); if (!d) return;
    var v = view(), b = $('#canvas .chead .rd-dek-t');
    d.classList.toggle('rd-clamp', !dekOpen[v]);
    var cut = dekOpen[v] || d.scrollHeight > d.clientHeight + 2;
    if (!cut) { drop(b); return; }
    if (!b) b = headButton('rd-dek-t', d);
    var want = dekOpen[v] ? 'Show less' : 'Read more';
    if (b.textContent !== want) b.textContent = want;
    attr(b, 'aria-expanded', dekOpen[v] ? 'true' : 'false');
  }
  function fit() { // scale a tall drawing down so it shows whole, without scrolling
    var c = $('#canvas'), head = $('#canvas .chead'); if (!c || !head) return;
    var v = view(), b = $('.rd-fit-t', head), shrunk = false;
    var wide = window.innerWidth >= 821;
    $$('#canvas .cbody svg[viewBox]').forEach(function (s) {
      var nat = +s.getAttribute('height');
      if (!(nat > 300) || s.closest('.rd-map') || !s.getBoundingClientRect().height) return;
      s.style.maxHeight = '';
      s.classList.toggle('rd-fit', false);
      if (!wide) return;
      var top = s.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop;
      var room = c.clientHeight - top - 12;
      if (room < 320) room = c.clientHeight - 24; // starts low on the page: fit one screen once scrolled to
      if (nat <= room) return;
      shrunk = true;
      if (full[v]) return;
      s.classList.add('rd-fit');
      s.style.maxHeight = Math.round(room) + 'px';
    });
    if (!shrunk) { drop(b); return; }
    if (!b) b = headButton('rd-fit-t', head.lastElementChild);
    var want = full[v] ? 'Drawing: fit to screen' : 'Drawing: full size';
    if (b.textContent !== want) b.textContent = want;
    attr(b, 'aria-pressed', full[v] ? 'true' : 'false');
  }
  window.addEventListener('resize', function () { fit(); });

  /* ---------- Back: return to the page you were on before this one ---------- */
  var trail = [], trailSkip = false, titles = {};
  function backBtn() {
    var v = view(), head = $('#canvas .chead');
    if (!head) return;
    var h1 = $('h1', head);
    if (h1) titles[v] = h1.textContent.replace(/\s+/g, ' ').trim();
    var b = $('.rd-back', head), prev = trail[trail.length - 1];
    if (!prev) { drop(b); return; }
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'rd-back';
      b.addEventListener('click', function () {
        var p = trail.pop(); if (!p) return;
        trailSkip = true; location.hash = p;
      });
      head.insertBefore(b, head.firstChild);
    }
    var link = $('#side a[href="#' + prev + '"]');
    var name = titles[prev] || (link && own(link)) || 'the last page';
    if (name.length > 46) name = name.slice(0, 45) + '…';
    var want = 'Back to ' + name;
    if (b.textContent !== want) b.textContent = want;
  }

  // The trail follows the address itself, so it holds however fast pages change.
  window.addEventListener('hashchange', function (e) {
    var was = (String(e.oldURL || '').split('#')[1] || 'home'), now = view();
    if (was !== now && !trailSkip) { trail.push(was); if (trail.length > 40) trail.shift(); }
    trailSkip = false;
  });

  /* ---------- zoom for large drawings: buttons, pinch, Ctrl or ⌘ + scroll; drag to move when zoomed ---------- */
  var zs = {}, ZMAX = 8;
  function bigSvgs() {
    return $$('#canvas .cbody svg[viewBox]').filter(function (s) { return +s.getAttribute('height') > 300 && !s.closest('.rd-map'); });
  }
  function vb0(s) {
    var a = s.getAttribute('data-rd-vb');
    if (!a) { a = s.getAttribute('viewBox'); s.setAttribute('data-rd-vb', a); }
    return a.trim().split(/[\s,]+/).map(Number);
  }
  function zkey(s) { return view() + '|' + bigSvgs().indexOf(s); }
  function zstate(s) { var k = zkey(s); return zs[k] || (zs[k] = { z: 1, x: 0.5, y: 0.5 }); }
  function clampZ(st) {
    st.z = Math.min(ZMAX, Math.max(1, st.z));
    var half = 0.5 / st.z;
    st.x = Math.min(1 - half, Math.max(half, st.x));
    st.y = Math.min(1 - half, Math.max(half, st.y));
  }
  function setVB(s) {
    var o = vb0(s), st = zstate(s);
    clampZ(st);
    var w = o[2] / st.z, h = o[3] / st.z;
    var vb = st.z <= 1.001 ? o : [o[0] + st.x * o[2] - w / 2, o[1] + st.y * o[3] - h / 2, w, h];
    s.setAttribute('viewBox', vb.map(function (n) { return Math.round(n * 100) / 100; }).join(' '));
    s.classList.toggle('rd-zoomed', st.z > 1.001);
    var t = s.previousElementSibling;
    if (t && t.classList.contains('rd-zoom')) {
      var pct = Math.round(st.z * 100) + '%', lab = $('span', t);
      if (lab.textContent !== pct) lab.textContent = pct;
      $('[data-z="out"]', t).disabled = $('[data-z="reset"]', t).disabled = st.z <= 1.001;
      $('[data-z="in"]', t).disabled = st.z >= ZMAX - 0.001;
    }
  }
  function unzoom() { // measuring passes read the drawing at its own scale
    $$('#canvas .cbody svg[data-rd-vb]').forEach(function (s) { s.setAttribute('viewBox', s.getAttribute('data-rd-vb')); });
  }
  function zoomBy(s, factor, fx, fy) { // keeps the point under the pointer where it is
    var st = zstate(s), z0 = st.z, z1 = Math.min(ZMAX, Math.max(1, z0 * factor));
    var px = st.x + (fx - 0.5) / z0, py = st.y + (fy - 0.5) / z0;
    st.z = z1; st.x = px - (fx - 0.5) / z1; st.y = py - (fy - 0.5) / z1;
    setVB(s);
  }
  function zoomUI() {
    bigSvgs().forEach(function (s) {
      var t = s.previousElementSibling;
      if (!t || !t.classList.contains('rd-zoom')) {
        t = document.createElement('div'); t.className = 'rd-zoom';
        t.setAttribute('role', 'group'); t.setAttribute('aria-label', 'Zoom the drawing');
        t.title = 'Pinch, or hold Ctrl or ⌘ and scroll, to zoom. Drag to move.';
        [['out', '−', 'Zoom out'], ['pct', '', ''], ['in', '+', 'Zoom in'], ['reset', 'Reset', 'Show the whole drawing']].forEach(function (x) {
          var el = document.createElement(x[0] === 'pct' ? 'span' : 'button');
          if (x[0] !== 'pct') { el.type = 'button'; el.setAttribute('data-z', x[0]); el.setAttribute('aria-label', x[2]); el.textContent = x[1]; }
          t.appendChild(el);
        });
        s.parentNode.insertBefore(t, s);
      }
      s.parentNode.classList.add('rd-zhost');
      setVB(s);
    });
  }
  function svgAt(e) {
    var s = e.target.closest && e.target.closest('#canvas .cbody svg[data-rd-vb]');
    return s && !s.closest('.rd-map') ? s : null;
  }
  function frac(s, e) {
    var r = s.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.rd-zoom button'); if (!b) return;
    var s = b.parentNode.nextElementSibling, k = b.getAttribute('data-z');
    if (!s) return;
    if (k === 'reset') { var st = zstate(s); st.z = 1; st.x = st.y = 0.5; setVB(s); }
    else zoomBy(s, k === 'in' ? 1.5 : 1 / 1.5, 0.5, 0.5);
  });
  document.addEventListener('wheel', function (e) {
    var s = svgAt(e); if (!s) return;
    var st = zstate(s), f = frac(s, e);
    if (e.ctrlKey || e.metaKey) { // trackpad pinch arrives as Ctrl + wheel
      e.preventDefault();
      zoomBy(s, Math.exp(-e.deltaY * 0.01), f[0], f[1]);
    } else if (st.z > 1.001) { // zoomed in: the wheel moves the drawing, not the page
      e.preventDefault();
      var r = s.getBoundingClientRect();
      st.x += e.deltaX / (r.width * st.z); st.y += e.deltaY / (r.height * st.z);
      setVB(s);
    }
  }, { passive: false });
  // Safari reports a pinch as gesture events.
  var gScale = 1;
  document.addEventListener('gesturestart', function (e) { if (svgAt(e)) { e.preventDefault(); gScale = 1; } });
  document.addEventListener('gesturechange', function (e) {
    var s = svgAt(e); if (!s) return;
    e.preventDefault();
    var f = frac(s, e);
    zoomBy(s, e.scale / gScale, f[0], f[1]); gScale = e.scale;
  });
  // Drag moves a zoomed drawing; a drag never counts as a click on a node.
  var pan = null, panned = false;
  document.addEventListener('pointerdown', function (e) {
    var s = svgAt(e); if (!s || e.button !== 0 || zstate(s).z <= 1.001) return;
    pan = { s: s, x: e.clientX, y: e.clientY, moved: false }; panned = false;
  });
  document.addEventListener('pointermove', function (e) {
    if (!pan) return;
    var dx = e.clientX - pan.x, dy = e.clientY - pan.y;
    if (!pan.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
    pan.moved = true; pan.s.classList.add('rd-panning');
    var st = zstate(pan.s), r = pan.s.getBoundingClientRect();
    st.x -= dx / (r.width * st.z); st.y -= dy / (r.height * st.z);
    pan.x = e.clientX; pan.y = e.clientY;
    setVB(pan.s);
  });
  document.addEventListener('pointerup', function () {
    if (!pan) return;
    panned = pan.moved; pan.s.classList.toggle('rd-panning', false); pan = null;
    setTimeout(function () { panned = false; }, 60); // only the click that ends this drag is swallowed
  });
  document.addEventListener('click', function (e) {
    if (panned && svgAt(e)) { e.stopPropagation(); e.preventDefault(); }
    panned = false;
  }, true);

  /* ---------- page map: a page that opens on lists gets a graph of them. Click a point to open it ---------- */
  function itemName(el) {
    var t;
    if (el.matches('.blg')) t = $$(':scope>.blgh>*', el).map(function (x) { return x.textContent.trim(); }).join(' · ');
    else {
      var a = $('.bv', el) || el.firstElementChild || el;
      t = a.textContent.replace(/\s+/g, ' ').trim();
      if (t.length > 70 || !t) t = el.textContent.replace(/\s+/g, ' ').trim();
    }
    return t;
  }
  function openTo(sec, item) {
    openSec(sec.dataset.rdSec, true);
    var gh = item && item.matches('.blg') && $('.blgh', item);
    if (gh && gh.dataset.rdGrp) grp[gh.dataset.rdGrp] = true;
    apply();
    var to = item || sec;
    to.scrollIntoView({ block: item ? 'center' : 'start', behavior: calm() ? 'auto' : 'smooth' });
    flash(to, 'rd-in', 320);
  }
  function pageMap() {
    var cb = $('#canvas .cbody'), c = $('#canvas'); if (!cb || !c) return;
    var host = $(':scope>.rd-map', cb), heads = $$(':scope>div.lab', cb);
    var first = cb.firstElementChild;
    if (first && first === host) first = first.nextElementSibling;
    if (!window.d3 || !heads.length || first !== heads[0] || window.innerWidth < 821) { drop(host); return; }
    var title = $('#canvas .chead h1');
    var root = { name: title ? own(title) || title.textContent.trim() : 'This page', kids: [] };
    heads.forEach(function (h) {
      var sec = { name: h.textContent.replace(/\s+/g, ' ').trim(), sec: h, kids: [] };
      for (var el = h.nextElementSibling; el && !isEnd(el); el = el.nextElementSibling) {
        var items = el.matches('ol') ? $$(':scope>li', el) : el.matches('.blist') ? $$(':scope>.blg', el) : [];
        items.forEach(function (it) {
          sec.kids.push({ name: itemName(it), sec: h, item: it, alert: it.matches('.late') || !!$('.red,.late,.crit', it) });
        });
      }
      root.kids.push(sec);
    });
    var W = cb.clientWidth, leaves = 0;
    root.kids.forEach(function (s) { leaves += Math.max(1, s.kids.length); });
    var sig = view() + '|' + W + '|' + root.kids.map(function (s) { return s.name + ':' + s.kids.map(function (k) { return k.name + (k.alert ? '!' : ''); }).join(','); }).join('|');
    if (host && host.dataset.sig === sig) return;
    drop(host);
    host = document.createElement('figure'); host.className = 'rd-map'; host.dataset.sig = sig;
    var cap = document.createElement('figcaption'); cap.textContent = 'Map of this page · click a point to open it';
    host.appendChild(cap);
    cb.insertBefore(host, cb.firstChild);
    var room = c.clientHeight - (cb.offsetTop + host.offsetTop) - heads.length * 46 - 110;
    var H = Math.max(220, Math.min(Math.max(room, leaves * 17), leaves * 26)) , labW = Math.min(430, W * 0.52);
    var tree = d3.tree().size([H - 24, W - labW - 150]);
    var data = tree(d3.hierarchy(root, function (d) { return d.kids; }));
    var svg = d3.select(host).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('width', W).attr('height', H)
      .attr('role', 'group').attr('aria-label', 'Map of this page');
    var g = svg.append('g').attr('transform', 'translate(12,12)');
    g.selectAll('path').data(data.links()).enter().append('path').attr('class', 'rd-map-l')
      .attr('d', d3.linkHorizontal().x(function (d) { return d.y; }).y(function (d) { return d.x; }));
    var cut = function (s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; };
    var nd = g.selectAll('g').data(data.descendants()).enter().append('g')
      .attr('class', function (d) { return 'rd-map-n d' + d.depth + (d.data.alert ? ' al' : ''); })
      .attr('transform', function (d) { return 'translate(' + d.y + ',' + d.x + ')'; });
    nd.filter(function (d) { return d.depth > 0; })
      .attr('role', 'button').attr('tabindex', 0)
      .on('click', function (e, d) { openTo(d.data.sec, d.data.item); })
      .on('keydown', function (e, d) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTo(d.data.sec, d.data.item); } });
    nd.append('circle').attr('r', function (d) { return d.depth === 2 ? 5 : 7; });
    nd.append('title').text(function (d) { return d.data.name; });
    nd.append('text')
      .attr('x', function (d) { return d.depth === 0 || d.children ? 0 : 12; })
      .attr('y', function (d) { return d.depth === 0 || d.children ? -13 : 4; })
      .attr('text-anchor', function (d) { return d.depth === 0 ? 'start' : d.children ? 'middle' : 'start'; })
      .text(function (d) { return cut(d.data.name, d.depth === 0 ? 30 : d.children ? 26 : Math.floor(labW / 6.9)); });
  }

  /* ---------- navigation aids (ui-ux-pro-max: skip-links, back-behavior, state-preservation,
     focus-on-route-change, persistent-nav) ---------- */
  function own(el) { // visible words of a link or heading, without counts
    var t = '';
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) t += n.nodeValue;
    return t.replace(/\s+/g, ' ').trim();
  }
  function calm() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function drop(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }

  // Skip link: the first stop for a keyboard user.
  function skip() {
    if ($('.rd-skip')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'rd-skip'; b.textContent = 'Skip to the view';
    b.addEventListener('click', function () { var m = $('#canvas'); if (m) m.focus(); });
    document.body.insertBefore(b, document.body.firstChild);
  }

  // Previous and next, in the order of operations (the order of the rail).
  function pager() {
    var body = $('#canvas .cbody'); if (!body) return;
    var links = $$('#side .rg a'), v = '#' + view(), i = -1;
    links.forEach(function (a, k) { if (a.getAttribute('href') === v) i = k; });
    var old = $('.rd-pager', body);
    if (i < 0) { drop(old); return; }
    if (old && old.dataset.at === v && old === body.lastElementChild) return;
    drop(old);
    var groups = $$('#side .rg');
    var nav = document.createElement('nav');
    nav.className = 'rd-pager'; nav.dataset.at = v;
    nav.setAttribute('aria-label', 'Previous and next view');
    [[links[i - 1], 'prev', 'Previous'], [links[i + 1], 'next', 'Next']].forEach(function (x) {
      var a = x[0], el;
      if (!a) { el = document.createElement('span'); nav.appendChild(el); return; }
      var g = a.closest('.rg');
      el = document.createElement('a');
      el.className = 'rd-pg rd-pg-' + x[1];
      el.setAttribute('href', a.getAttribute('href'));
      var s = document.createElement('small');
      s.textContent = x[2] + ' · Step ' + (groups.indexOf(g) + 1) + ' ' + own($('h3', g));
      var t = document.createElement('b');
      t.textContent = own(a);
      el.appendChild(s); el.appendChild(t); nav.appendChild(el);
    });
    body.appendChild(nav);
  }

  // "On this page": jump to a numbered section.
  function toc() {
    var head = $('#canvas .chead'); if (!head) return;
    var secs = $$('#canvas .cbody>div.lab'), old = $('.rd-toc', head);
    var sig = view() + '|' + secs.map(own).join('|');
    if (secs.length < 2) { drop(old); return; }
    if (old && old.dataset.sig === sig) return;
    drop(old);
    var nav = document.createElement('nav');
    nav.className = 'rd-toc'; nav.dataset.sig = sig;
    nav.setAttribute('aria-label', 'On this page');
    var lab = document.createElement('span'); lab.textContent = 'On this page'; nav.appendChild(lab);
    secs.forEach(function (h, n) {
      var b = document.createElement('button');
      b.type = 'button'; b.dataset.n = n;
      var num = document.createElement('i'); num.textContent = n + 1;
      b.appendChild(num);
      b.appendChild(document.createTextNode(own(h).replace(/\s*[·:].*$/, '')));
      nav.appendChild(b);
    });
    head.appendChild(nav);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.rd-toc button'); if (!b) return;
    var h = $$('#canvas .cbody>div.lab')[+b.dataset.n]; if (!h) return;
    if (h.getAttribute('aria-expanded') === 'false') { openSec(h.dataset.rdSec, true); apply(); }
    h.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
    h.focus({ preventScroll: true });
  });

  // Back restores where you were; a new view starts at the top with focus on it.
  var scrolls = {}, popped = false, lastView = view();
  window.addEventListener('popstate', function () { popped = true; });
  document.addEventListener('scroll', function (e) {
    if (e.target && e.target.id === 'canvas') scrolls[view()] = e.target.scrollTop;
  }, true);
  window.addEventListener('hashchange', function () {
    var back = popped, v = view(); popped = false;
    if (v === lastView) return; lastView = v;
    // Read the saved position now: the redraw that follows resets it.
    var to = back ? (scrolls[v] || 0) : 0;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      var m = $('#canvas'); if (!m) return;
      m.scrollTop = to;
      var a = document.activeElement;
      if (!a || !/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) m.focus({ preventScroll: true });
    }); });
  });

  /* ---------- drawings: words must not sit on other words or on tiles ---------- */
  // p > 0 asks for clear space around the word; p < 0 lets edges touch.
  function hit(a, b, p) { return a.left < b.right + p && a.right > b.left - p && a.top < b.bottom + p && a.bottom > b.top - p; }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function labels() {
    $$('#canvas svg').forEach(function (svg) {
      if (!$('.nd', svg)) return;
      // Put back anything an earlier pass shortened, then measure.
      $$('text[data-rd-full]:not([data-rd-full=""])', svg).forEach(function (t) { t.textContent = t.getAttribute('data-rd-full'); t.setAttribute('data-rd-full', ''); });
      var all = $$('.nd rect, text', svg).map(function (el) {
        return { el: el, nd: el.closest('.nd'), b: el.getBoundingClientRect() };
      }).filter(function (o) { return o.b.width > 0; });
      // Does this word, at box b, touch something that is not part of its own node?
      var touches = function (t, nd, b, p) {
        return all.some(function (o) { return o.el !== t && !(nd && o.nd === nd) && hit(b, o.b, p); });
      };
      var remeasure = function (t) {
        var b = t.getBoundingClientRect();
        all.forEach(function (o) { if (o.el === t) o.b = b; });
        return b;
      };

      // 1. A caption under a node that runs into its neighbour: break it in two lines
      //    at the dot; if there is no room for that, cut it short. The full text stays
      //    in the node's tooltip and in the record panel.
      $$('.nd text.fg', svg).forEach(function (t) {
        var nd = t.closest('.nd'), full = t.textContent;
        if (!touches(t, nd, t.getBoundingClientRect(), 3)) return;
        t.setAttribute('data-rd-full', full);
        var at = full.indexOf(' · '), x = t.getAttribute('x');
        if (at > 0 && x !== null) {
          t.textContent = '';
          [full.slice(0, at), full.slice(at + 3)].forEach(function (part, i) {
            var s = document.createElementNS(SVGNS, 'tspan');
            s.setAttribute('x', x); if (i) s.setAttribute('dy', '1em');
            s.textContent = part; t.appendChild(s);
          });
          // The second line must also stay off its own node's parts (a bar under it, say).
          var b2 = remeasure(t);
          if (!touches(t, nd, b2, -2) && !touches(t, null, b2, -2)) return;
        }
        var s = full;
        do { s = s.slice(0, -2); t.textContent = s.replace(/[\s·]+$/, '') + '…'; }
        while (s.length > 8 && touches(t, nd, remeasure(t), 2));
      });

      // 2. A label on a line: step it away from what it touches, nearest clear spot first.
      $$('text.wl', svg).forEach(function (t) {
        t.style.transform = '';
        var b = t.getBoundingClientRect(); if (!b.width) return;
        var clear = function (dx, dy) {
          return !touches(t, null, { left: b.left + dx, right: b.right + dx, top: b.top + dy, bottom: b.bottom + dy }, 3);
        };
        if (clear(0, 0)) return;
        for (var k = 1; k <= 10; k++) {
          var d = k * 6, c = [[0, -d], [0, d], [d, 0], [-d, 0]];
          for (var i = 0; i < 4; i++) if (clear(c[i][0], c[i][1])) {
            t.style.transform = 'translate(' + c[i][0] + 'px,' + c[i][1] + 'px)'; return;
          }
        }
      });
    });
  }

  /* ---------- run after every redraw ---------- */
  var mo, queued = false;
  function apply() {
    queued = false;
    if (mo) mo.disconnect();
    try { unzoom(); searchPill(); watchQuick(); workspace(); skip(); rail(); drawer(); sections(); groups(); pageMap(); dek(); toc(); fit(); pager(); labels(); zoomUI(); backBtn(); } catch (e) { if (window.console) console.warn('redesign layer', e); }
    enter();
    watch();
  }
  /* ---------- motion: a new page and a new record ease in ---------- */
  // Put a class on an element for a moment; the stylesheet does the moving.
  function flash(el, cls, ms) {
    if (!el || calm()) return;
    el.classList.add(cls);
    clearTimeout(el['t' + cls]);
    el['t' + cls] = setTimeout(function () { el.classList.toggle(cls, false); }, ms);
  }
  var enterView = null, enterRec = null;
  function enter() {
    var v = view(), d = $('#drawer');
    if (v !== enterView) { enterView = v; flash($('#canvas'), 'rd-enter', 460); }
    var rec = d ? d.textContent.slice(0, 160) : '';
    if (rec !== enterRec) { enterRec = rec; flash(d, 'rd-enter', 340); }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(apply); } }
  function watch() {
    if (!mo) mo = new MutationObserver(queue);
    ['#side', '#canvas', '#drawer'].forEach(function (s) { var el = $(s); if (el) mo.observe(el, { childList: true, subtree: true }); });
  }

  /* ---------- clicks and keys ---------- */
  function onToggle(t) {
    var g;
    if (t.matches('#side .rg h3')) { g = t.parentNode; st.railOpen = g.classList.contains('rd-open') ? '' : label(t); }
    else if (t.matches('#side h2')) { st.pal = !st.pal; }
    else if (t.matches('#drawer .ds>h4')) { st.ds[label(t)] = !t.parentNode.classList.contains('rd-open'); }
    else if (t.matches('.rd-sec')) { openSec(t.dataset.rdSec, t.getAttribute('aria-expanded') !== 'true'); }
    else if (t.matches('.rd-dek-t')) { dekOpen[view()] = !dekOpen[view()]; }
    else if (t.matches('.rd-fit-t')) { full[view()] = !full[view()]; }
    else if (t.matches('.rd-foot-t')) { st.foot[view()] = !st.foot[view()]; }
    else if (t.matches('.rd-grp')) { grp[t.dataset.rdGrp] = t.getAttribute('aria-expanded') !== 'true'; }
    else return false;
    // Animate only a fold the person asked for, never a redraw by the app.
    var box = t.matches('#side .rg h3') ? $('#side') : t.matches('#drawer .ds>h4') ? t.parentNode : null;
    if (box && !calm()) {
      box.classList.add('rd-anim');
      clearTimeout(box.rdAnim);
      box.rdAnim = setTimeout(function () { box.classList.toggle('rd-anim', false); }, 320);
    }
    apply();
    // A section just opened in the page: ease its rows in.
    if (t.matches('.rd-sec') && t.getAttribute('aria-expanded') === 'true') {
      for (var el = t.nextElementSibling; el && !isEnd(el); el = el.nextElementSibling) flash(el, 'rd-in', 320);
    } else if (t.matches('.rd-foot-t') && t.nextElementSibling) flash(t.nextElementSibling, 'rd-in', 320);
    return true;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.rd-t');
    if (!t) return;
    // A link or button inside a heading keeps its own job.
    var inner = e.target.closest('a,button,select,input');
    if (inner && inner !== t && t.contains(inner)) return;
    onToggle(t);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target;
    if (!t.classList || !t.classList.contains('rd-t') || t.tagName === 'BUTTON') return;
    if (onToggle(t)) e.preventDefault();
  });
  window.addEventListener('hashchange', queue);

  /* ---------- quick actions: the search dialog opens on what people do most ---------- */
  var MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
  function searchPill() {
    var k = $('#openSearch kbd'), want = MAC ? '⌘K' : 'Ctrl K';
    if (k && k.textContent !== want) k.textContent = want;
  }
  function closeQ() { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }
  function press(sel) { return function () { var e = typeof sel === 'string' ? $(sel) : sel; if (e) e.click(); }; }
  function qaBtn(text, kind, run) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'rd-qa-b'; b.setAttribute('data-k', kind); b.textContent = text;
    // Close the dialog first, then do the thing, so focus lands in the right place.
    b.addEventListener('click', function () { closeQ(); setTimeout(run, 60); });
    return b;
  }
  function qaGroup(qa, title, btns) {
    if (!btns.length) return;
    var h = document.createElement('h5'); h.textContent = title; qa.appendChild(h);
    var row = document.createElement('div'); row.className = 'rd-qa-row';
    btns.forEach(function (b) { row.appendChild(b); }); qa.appendChild(row);
  }
  function quick() {
    var box = $('#qk .qbox'), inp = $('#qIn'); if (!box || !inp) return;
    var qa = $('.rd-qa', box);
    if (!qa) { qa = document.createElement('div'); qa.className = 'rd-qa'; inp.insertAdjacentElement('afterend', qa); }
    attr(inp, 'placeholder', 'Pick a quick action, or type to search every record and page');
    // Typing means search: the actions step aside.
    qa.classList.toggle('rd-hide', !!inp.value.trim());
    var other = $('.lang button:not(.on)'), tabs = $$('#tabs button[data-go]');
    var sig = (other ? other.textContent : '') + '|' + tabs.map(function (t) { return t.textContent; }).join('|');
    if (qa.dataset.sig === sig) return;
    qa.dataset.sig = sig; qa.textContent = '';
    var acts = [qaBtn('Route to a seat', 'form', press('#btnRoute')), qaBtn('Export', 'act', press('#btnExport'))];
    if (other) acts.push(qaBtn(/fr/i.test(other.textContent) ? 'Switch to French' : 'Switch to English', 'act', press(other)));
    qaGroup(qa, 'Quick actions', acts);
    qaGroup(qa, 'Shortcuts for this seat', tabs.map(function (t) { return qaBtn(own(t), 'page', press(t)); }));
    var h = document.createElement('h5'); h.textContent = 'Go to a page'; qa.appendChild(h);
  }
  // The app rebuilds the dialog each time it opens, so watch it and put the actions back.
  function watchQuick() {
    var qk = $('#qk');
    if (!qk || qk.rdObs) return;
    qk.rdObs = new MutationObserver(quick);
    qk.rdObs.observe(qk, { childList: true, subtree: true });
  }
  // The dialog is made on first use: catch it when it joins the page, and after each way of opening it.
  function wakeQuick() { watchQuick(); quick(); }
  new MutationObserver(wakeQuick).observe(document.body || document.documentElement, { childList: true });
  document.addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) setTimeout(wakeQuick, 50); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#openSearch')) setTimeout(wakeQuick, 50); });
  document.addEventListener('focusin', function (e) { if (e.target && e.target.id === 'qIn') quick(); });
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'qIn') quick(); });

  /* ---------- workspace switch: Standard pages, or the Supply Chain Galaxy map ---------- */
  var GX_SRC = 'galaxy/index.html', gx = null;
  function wsMode() { try { return sessionStorage.getItem('rd-ws') === 'galaxy' ? 'galaxy' : 'standard'; } catch (e) { return 'standard'; } }
  function placeGalaxy() { // the map covers the middle column only; rail and right panel stay
    var c = $('#canvas'); if (!gx || !c) return;
    var r = c.getBoundingClientRect();
    gx.style.left = r.left + 'px'; gx.style.top = r.top + 'px';
    // The map has its own detail panel, so it takes the middle column and the right panel's space.
    gx.style.width = (window.innerWidth - r.left) + 'px'; gx.style.height = r.height + 'px';
  }
  function setWs(mode) {
    try { sessionStorage.setItem('rd-ws', mode); } catch (e) {}
    workspace();
  }
  function workspace() {
    var tabs = $('#tabs'); if (!tabs) return;
    var box = $('.rd-ws', tabs);
    if (!box) {
      box = document.createElement('div'); box.className = 'rd-ws';
      box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Workspace');
      box.appendChild(document.createTextNode('Workspace'));
      var seg = document.createElement('span'); seg.className = 'rd-ws-seg';
      [['standard', 'Standard'], ['galaxy', 'Galaxy']].forEach(function (m) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = m[1];
        b.setAttribute('data-rd-ws', m[0]);
        b.addEventListener('click', function () { setWs(m[0]); });
        seg.appendChild(b);
      });
      box.appendChild(seg); tabs.appendChild(box);
    }
    var mode = wsMode();
    $$('button', box).forEach(function (b) { attr(b, 'aria-pressed', String(b.getAttribute('data-rd-ws') === mode)); });
    if (mode === 'galaxy' && !gx) { // made on first use, then kept so the map keeps its state
      gx = document.createElement('section'); gx.className = 'rd-gx'; gx.setAttribute('aria-label', 'Galaxy workspace');
      var h = document.createElement('div'); h.className = 'rd-gx-h';
      var t = document.createElement('b'); t.textContent = 'Galaxy workspace';
      var n = document.createElement('span'); n.textContent = 'Supply Chain Galaxy map';
      var a = document.createElement('a'); a.href = GX_SRC; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open in a new tab';
      h.appendChild(t); h.appendChild(n); h.appendChild(a);
      var f = document.createElement('iframe'); f.src = GX_SRC; f.title = 'Supply Chain Galaxy map';
      gx.appendChild(h); gx.appendChild(f); document.body.appendChild(gx);
    }
    if (gx) { gx.classList.toggle('rd-on', mode === 'galaxy'); placeGalaxy(); }
  }
  window.addEventListener('resize', placeGalaxy);
  // Choosing a page in the left menu returns to the standard pages.
  window.addEventListener('hashchange', function () { if (wsMode() === 'galaxy') setWs('standard'); });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
