/* Handling: Unclassified — public · Element Ventures (Canada) Ltd.
   PHAROS Beta 0.5 drawing engine: layered left-to-right chains (vertical on a phone), icon tiles filled by who
   controls them, values written on lines, red where the chain narrows. Column caps with "+n more". */
(function () {
  'use strict';
  var P = window.P;
  var EDGE = {
    n: 'stroke="#B8BCC2" stroke-width="1.1"',
    b: 'stroke="#2251FF" stroke-width="1.5"',
    c: 'stroke="#8FB0FF" stroke-width="1.3" stroke-dasharray="2 3"',
    r: 'stroke="#C8102E" stroke-width="2.4"',
    r2: 'stroke="#C8102E" stroke-width="1.2" opacity=".75"',
    rr: 'stroke="#C8102E" stroke-width="1.4" stroke-dasharray="3 3"',
    g: 'stroke="#B3B3B3" stroke-width="1.2" stroke-dasharray="4 3"',
    p: 'stroke="#051C2C" stroke-width="1" stroke-dasharray="1.5 2.5"'
  };
  P.EDGE_KIND = { supplies: 'b', could_supply: 'c', gates: 'r', staffs: 'p', funds: 'g', feeds: 'n', part_of: 'n', owns: 'g', child_of: 'g', related: 'g' };

  function wrap(s, n, lines) {
    var words = String(s).split(/\s+/), out = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if ((cur + ' ' + w).trim().length > n && cur) { out.push(cur); cur = w; if (out.length === lines) break; }
      else cur = (cur + ' ' + w).trim();
    }
    if (out.length < lines && cur) out.push(cur);
    var used = out.join(' ').length;
    if (used < String(s).trim().length - 1 && out.length) {
      var last = out[out.length - 1];
      out[out.length - 1] = (last.length > n - 1 ? last.slice(0, n - 1) : last) + '\u2026';
    }
    return out;
  }

  P.graph = function (host, spec) {
    var cols = spec.cols.filter(function (c) { return c.nodes.length; });
    var Wbox = Math.max(host.clientWidth || 900, 300);
    var narrow = Wbox < 620;
    var T = spec.tile || 34, TB = spec.tileBig || 42;
    var rowH = spec.rowH || (narrow ? 92 : 80);
    var pos = {}, W, H, parts = [], wires = [], tops = [];
    var ncol = cols.length;

    if (!narrow) {
      W = Math.max(Wbox, spec.minW || 0, ncol * 118);
      var mX = 92, mL = spec.leftLabels ? 250 : 92;
      var maxC = Math.max.apply(null, cols.map(function (c) { return c.nodes.length; }));
      var top = 44;
      H = top + maxC * rowH + 18;
      cols.forEach(function (c, i) {
        var x = ncol === 1 ? W / 2 : mL + i * (W - mL - mX) / (ncol - 1);
        var rh = Math.min(rowH * maxC / c.nodes.length, spec.spread || 150), colH = c.nodes.length * rh, y0 = top + (maxC * rowH - colH) / 2 + rh / 2 - 12;
        tops.push('<text x="' + (spec.leftLabels && i === 0 ? x + 20 : x).toFixed(1) + '" y="20" text-anchor="' + (spec.leftLabels && i === 0 ? 'end' : 'middle') + '" class="tier">' + P.esc(c.head || '') + '</text>');
        c.nodes.forEach(function (nd, j) { pos[nd.id + '@' + i] = pos[nd.id] = { x: x, y: y0 + j * rh, s: nd.big ? TB : T, col: i, nd: nd }; });
      });
    } else {
      W = Wbox;
      var per = Math.max(2, Math.floor((W - 16) / 108));
      var y = 8;
      cols.forEach(function (c, i) {
        tops.push('<text x="12" y="' + (y + 14) + '" class="tier">' + P.esc(c.head || '') + '</text>');
        y += 30;
        var rows = Math.ceil(c.nodes.length / per);
        c.nodes.forEach(function (nd, j) {
          var r = Math.floor(j / per), k = j % per, inRow = Math.min(per, c.nodes.length - r * per);
          var x = W / 2 + (k - (inRow - 1) / 2) * ((W - 16) / per);
          pos[nd.id + '@' + i] = pos[nd.id] = { x: x, y: y + r * rowH + 20, s: nd.big ? TB : T, col: i, nd: nd };
        });
        y += rows * rowH + 6;
      });
      H = y + 6;
    }

    /* edges */
    (spec.edges || []).forEach(function (e) {
      var a = pos[e.a], b = pos[e.b];
      if (!a || !b || a === b) return;
      var d, lx, ly;
      if (!narrow) {
        if (a.col === b.col) return;
        var flip = a.x > b.x; if (flip) { var t = a; a = b; b = t; }
        var x1 = a.x + a.s / 2 + 3, y1 = a.y, x2 = b.x - b.s / 2 - 3, y2 = b.y, dx = (x2 - x1) / 2;
        d = 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'C' + (x1 + dx).toFixed(1) + ' ' + y1.toFixed(1) + ' ' + (x2 - dx).toFixed(1) + ' ' + y2.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1);
        lx = (x1 + x2) / 2; ly = (y1 + y2) / 2 - 5;
      } else {
        if (a.y > b.y) { var t2 = a; a = b; b = t2; }
        var X1 = a.x, Y1 = a.y + a.s / 2 + 30, X2 = b.x, Y2 = b.y - b.s / 2 - 3, dy = (Y2 - Y1) / 2;
        if (Y2 <= Y1) return;
        d = 'M' + X1.toFixed(1) + ' ' + Y1.toFixed(1) + 'C' + X1.toFixed(1) + ' ' + (Y1 + dy).toFixed(1) + ' ' + X2.toFixed(1) + ' ' + (Y2 - dy).toFixed(1) + ' ' + X2.toFixed(1) + ' ' + Y2.toFixed(1);
        lx = (X1 + X2) / 2; ly = (Y1 + Y2) / 2;
      }
      var fade = spec.lens && (spec.lens(a.nd) === 'fade' || spec.lens(b.nd) === 'fade');
      wires.push('<path d="' + d + '" fill="none" ' + (EDGE[e.kind] || EDGE.n) + (fade ? ' class="fade"' : '') + '/>');
      if (e.label && (!narrow || e.kind === 'r')) wires.push('<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" class="wl' + (e.kind === 'r' || e.kind === 'rr' ? ' red' : '') + (fade ? ' fade' : '') + '">' + P.esc(e.label) + '</text>');
    });

    /* nodes */
    Object.keys(pos).forEach(function (k) {
      if (k.indexOf('@') < 0) return;
      var p = pos[k], nd = p.nd, s = p.s, h = s / 2, x = p.x, y = p.y;
      var o = [];
      var lensCls = spec.lens ? spec.lens(nd) : '';
      if (nd.more) {
        o.push('<g class="nd more-nd" tabindex="0" role="button" data-more="' + P.esc(nd.more) + '" aria-label="Show ' + nd.n + ' more"><rect class="tile" x="' + (x - h) + '" y="' + (y - h) + '" width="' + s + '" height="' + s + '" rx="' + (s * .25) + '" fill="#fff" stroke="#2251FF" stroke-dasharray="2 2"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" class="more">+' + nd.n + '</text><text x="' + x + '" y="' + (y + h + 14) + '" text-anchor="middle" class="nm halo" style="fill:#2251FF">more</text></g>');
        parts.push(o.join('')); return;
      }
      var c = P.CTL[nd.cls] || P.CTL.unknown;
      o.push('<g class="nd ' + (lensCls || '') + '" tabindex="0" role="button" data-id="' + P.esc(nd.id) + '"' + (nd.go ? ' data-go="' + P.esc(nd.go) + '"' : '') + ' aria-label="' + P.esc(nd.label + (nd.sub ? ', ' + nd.sub : '')) + '">');
      o.push('<title>' + P.esc(nd.label + (c.label ? ' \u00b7 ' + c.label : '') + (nd.sub ? ' \u00b7 ' + nd.sub : '')) + '</title>');
      if (nd.ring === 'red') o.push('<rect x="' + (x - h - 5) + '" y="' + (y - h - 5) + '" width="' + (s + 10) + '" height="' + (s + 10) + '" rx="' + (s * .25 + 4) + '" fill="none" stroke="#C8102E" stroke-width="1.6"/>');
      o.push('<rect class="selring" x="' + (x - h - 6) + '" y="' + (y - h - 6) + '" width="' + (s + 12) + '" height="' + (s + 12) + '" rx="' + (s * .25 + 5) + '" fill="none" stroke="#2251FF" stroke-width="2"/>');
      o.push('<rect class="tile" x="' + (x - h) + '" y="' + (y - h) + '" width="' + s + '" height="' + s + '" rx="' + (s * .25) + '" fill="' + c.fill + '" stroke="' + c.stroke + '" stroke-width="1.5"' + (c.dash ? ' stroke-dasharray="' + c.dash + '"' : '') + '/>');
      if (nd.cls === 'people') o.push('<rect x="' + (x - h + 2) + '" y="' + (y - h + 2) + '" width="' + (s - 4) + '" height="' + (s - 4) + '" rx="' + (s * .2) + '" fill="#fff" opacity=".82"/>');
      var is = s * .56;
      o.push(P.gico(nd.icon || 'part', x - is / 2, y - is / 2, c.icon, is));
      if (nd.badge) o.push('<circle cx="' + (x + h - 1) + '" cy="' + (y - h + 1) + '" r="5.5" fill="#00A9F4" stroke="#fff" stroke-width="1.5"/>');
      if (spec.leftLabels && p.col === 0 && !narrow) {
        var ll = wrap(nd.label, 30, 2), tx = x - h - 10, nl = ll.length + (nd.sub ? 1 : 0), ty0 = y - (nl - 1) * 6.8 + 4;
        ll.forEach(function (l, i) { o.push('<text x="' + tx.toFixed(1) + '" y="' + (ty0 + i * 13.5).toFixed(1) + '" text-anchor="end" class="nm halo">' + P.esc(l) + '</text>'); });
        if (nd.sub) o.push('<text x="' + tx.toFixed(1) + '" y="' + (ty0 + ll.length * 13.5).toFixed(1) + '" text-anchor="end" class="fg halo' + (nd.subRed ? ' red' : '') + '">' + P.esc(nd.sub) + '</text>');
      } else {
      var lines = wrap(nd.label, narrow ? 15 : (spec.wrap || 22), 2);
      var ty = y + h + 14;
      lines.forEach(function (l, i) { o.push('<text x="' + x.toFixed(1) + '" y="' + (ty + i * 13.5).toFixed(1) + '" text-anchor="middle" class="nm halo' + (nd.big ? ' big' : '') + '">' + P.esc(l) + '</text>'); });
      if (nd.sub) o.push('<text x="' + x.toFixed(1) + '" y="' + (ty + lines.length * 13.5 + 1).toFixed(1) + '" text-anchor="middle" class="fg halo' + (nd.subRed ? ' red' : '') + '">' + P.esc(nd.sub) + '</text>');
      }
      o.push('</g>');
      parts.push(o.join(''));
    });

    var svg = '<svg class="graph" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + P.esc(spec.title || 'Chain') + '" style="display:block;max-width:none">' +
      '<defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><line x1="0" y1="0" x2="0" y2="5" stroke="#051C2C" stroke-width="1.6"/></pattern></defs>' +
      '<style>.nd .selring{display:none}.nd.sel .selring{display:inline}</style>' +
      tops.join('') + wires.join('') + parts.join('') + '</svg>';
    host.innerHTML = '<div style="overflow-x:auto">' + svg + '</div>';
    P.$$('.nd', host).forEach(function (g) {
      function act(ev) {
        var more = g.getAttribute('data-more');
        if (more) { if (spec.onMore) spec.onMore(more); return; }
        var id = g.getAttribute('data-id'), go = g.getAttribute('data-go');
        if (go) { P.go(go); return; }
        if (spec.onClick) spec.onClick(id, ev); else if (P.S.sel === id && P.O[id]) P.openObj(id); else P.select(id);
      }
      g.addEventListener('click', act);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(e); } });
    });
    return { W: W, H: H, pos: pos };
  };

  P.per = function (k) { return k === 'escpp' ? ' in ESCP-P' : (k === 'wayfinder' ? ' a satellite' : ' a flight'); };
  /* object -> node */
  P.node = function (o, extra) {
    var nd = { id: o.id, label: o.name, cls: P.clsOf(o), icon: P.iconOf(o) };
    if (o.ratchet && o.ratchet.status && o.ratchet.status.indexOf('new') === 0) nd.badge = true;
    if (o.type === 'bottleneck') { nd.ring = 'red'; nd.cls = o.cls || 'unknown'; }
    if (o.client) nd.sub = 'your data';
    var ms = o.measures || {};
    var dmd = null; if (o.type === 'system') Object.keys(P.D.demand || {}).forEach(function (dk) { if (P.D.demand[dk].via === o.id) dmd = P.D.demand[dk]; });
    if (dmd) nd.sub = P.m(dmd.cad_year) + ' a year';
    else if (ms.line_cad_unit) {
      var k = Object.keys(ms.line_cad_unit)[0];
      nd.sub = P.m(ms.line_cad_unit[k]) + P.per(k);
    } else if (P.LINE[o.id]) nd.sub = P.m(P.LINE[o.id].mid) + P.per(P.BILL_OF[o.id]);
    if (extra) Object.keys(extra).forEach(function (k2) { nd[k2] = extra[k2]; });
    return nd;
  };

  /* lens predicate shared by graph views */
  P.lensFn = function () {
    var L = P.S.lens;
    if (L === 'ctl') return null;
    return function (nd) {
      var o = P.O[nd.id]; if (!o) return '';
      if (L === 'us') return nd.cls === 'us' ? '' : 'fade';
      if (L === 'people') return (nd.cls === 'people' || o.type === 'service' || o.type === 'occupation/crew') ? '' : 'fade';
      if (L === 'annex') { var a = o.annexB || []; return (P.S.annex ? a.indexOf(P.S.annex) >= 0 : a.length) ? '' : 'fade'; }
      if (L === 'blind') return nd.cls === 'unknown' ? '' : 'fade';
      return '';
    };
  };
  P.lensBar = function () {
    var L = [['ctl', 'Who controls it'], ['us', 'Zero US'], ['blind', 'No source on record'], ['annex', 'Annex B risk'], ['people', 'People and services']];
    var codes = P.D.meta.annexB;
    return '<div class="chips" role="group" aria-label="Lens">' + P.ico('lens', '#4D4D4D', 15) + L.map(function (l) {
      return '<button type="button" class="chip' + (P.S.lens === l[0] ? ' on' : '') + '" data-lens="' + l[0] + '" aria-pressed="' + (P.S.lens === l[0]) + '">' + l[1] + '</button>';
    }).join('') + (P.S.lens === 'annex' ? '<select class="chip" id="annexSel" aria-label="Annex B category"><option value="">Any Annex B category</option>' + codes.map(function (c) { return '<option value="' + c.code + '"' + (P.S.annex === c.code ? ' selected' : '') + '>' + P.esc(c.name) + '</option>'; }).join('') + '</select>' : '') + '</div>';
  };
  P.bindLens = function (root) {
    P.$$('[data-lens]', root).forEach(function (b) { b.addEventListener('click', function () { P.S.lens = b.getAttribute('data-lens'); P.save(); P.render(); }); });
    var s = P.$('#annexSel', root); if (s) s.addEventListener('change', function () { P.S.annex = s.value; P.save(); P.render(); });
  };
})();
