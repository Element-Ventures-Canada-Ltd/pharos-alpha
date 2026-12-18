// Handling: Unclassified — public
// SPDX-License-Identifier: Apache-2.0
// PHAROS Open: the Canada Space Supply Chain Control Tower workspace.
// Plain JavaScript, no dependencies and no network calls. Every value from the data is written with textContent or as
// an escaped attribute; links are kept only when they are https; CSV export is guarded against formula injection.
(() => {
  'use strict';
  const D = window.PHAROS_DATA;
  const R = D.registry;
  const OBJ = R.objects;
  const BY = Object.create(null);
  OBJ.forEach(o => { BY[o.id] = o; });
  const ADJ = Object.create(null);
  R.links.forEach(l => {
    (ADJ[l.from] = ADJ[l.from] || []).push({ id: l.to, kind: l.kind, dir: 'out' });
    (ADJ[l.to] = ADJ[l.to] || []).push({ id: l.from, kind: l.kind, dir: 'in' });
  });
  const MIDDLE = new Set(['United Kingdom', 'Germany', 'France', 'Japan', 'Korea', 'South Korea', 'Australia', 'Norway', 'Sweden',
    'Switzerland', 'Italy', 'Singapore', 'Netherlands', 'Belgium', 'Finland', 'Denmark', 'Spain', 'New Zealand', 'Ukraine',
    'Poland', 'India', 'Brazil', 'Mexico', 'NATO', 'Multilateral']);
  const ISO3 = { USA: 'United States', CHN: 'China', DEU: 'Germany', GBR: 'United Kingdom', ITA: 'Italy', FRA: 'France', JPN: 'Japan',
    KOR: 'Korea', CAN: 'Canada', AUS: 'Australia', NOR: 'Norway', SWE: 'Sweden', CHE: 'Switzerland', NLD: 'Netherlands', BEL: 'Belgium',
    FIN: 'Finland', DNK: 'Denmark', ESP: 'Spain', SGP: 'Singapore', IND: 'India', RUS: 'Russia', MEX: 'Mexico', TWN: 'Taiwan',
    AUT: 'Austria', CZE: 'Czechia', POL: 'Poland', IRL: 'Ireland', ISR: 'Israel', HKG: 'Hong Kong', MYS: 'Malaysia', QAT: 'Qatar',
    THA: 'Thailand', VNM: 'Viet Nam', BRA: 'Brazil', ZAF: 'South Africa', TUR: 'Türkiye', HUN: 'Hungary', SVK: 'Slovakia', ARE: 'UAE', SAU: 'Saudi Arabia' };
  const CONCERN = new Set(['China', 'Russia']);

  // ---------- small safe helpers ----------
  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'style') e.style.cssText = v;   // CSSOM, allowed by the page's style-src 'self' policy
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : String(v));
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return e;
  }
  const NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, ...kids) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null) continue;
      // Presentation attributes instead of a style attribute, which the content security policy blocks.
      if (k === 'style') String(v).split(';').forEach(d => { const [a, b] = d.split(':'); if (a && b) e.setAttribute(a.trim(), b.trim()); });
      else e.setAttribute(k, String(v));
    }
    for (const c of kids.flat()) if (c != null) e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return e;
  }
  const safeUrl = u => (typeof u === 'string' && /^https:\/\/[^\s<>"]+$/.test(u)) ? u : null;
  const link = (u, text) => { const s = safeUrl(u); return s ? el('a', { href: s, target: '_blank', rel: 'noopener noreferrer', text: text || s }) : el('span', { text: text || '' }); };
  const fmt = n => (n == null || n === '' || isNaN(n)) ? '–' : Number(n).toLocaleString('en-CA', { maximumFractionDigits: 1 });
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('pharos.open.' + k)); return v == null ? d : v; } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem('pharos.open.' + k, JSON.stringify(v)); } catch (_) { /* private mode */ } },
  };
  const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  function parseDate(s) {
    if (!s) return null;
    let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = /^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})/.exec(s);
    if (m && MON[m[2].toLowerCase()] != null) return new Date(+m[3], MON[m[2].toLowerCase()], +m[1]);
    m = /^(\d{4})$/.exec(String(s));
    return m ? new Date(+m[1], 11, 31) : null;
  }
  const yearFrac = d => d.getFullYear() + d.getMonth() / 12 + (d.getDate() - 1) / 365;
  function bloc(j) {
    if (!j) return 'unknown';
    if (j === 'Canada') return 'canada';
    if (j === 'United States') return 'us';
    if (CONCERN.has(j)) return 'concern';
    if (MIDDLE.has(j)) return 'middle';
    return 'other';
  }
  const BLOC_COLOUR = { canada: '#051C2C', middle: '#00A9F4', us: '#7B2232', concern: '#B4541A', other: '#8FB0FF', unknown: '#B3B3B3' };
  const BLOC_NAME = { canada: 'Canada', middle: 'Middle powers', us: 'United States', concern: 'Countries of concern', other: 'Other', unknown: 'Not determined' };
  const TYPE_COLOUR = { organisation: '#2251FF', company: '#051C2C', government: '#7B2232', multilateral: '#7B2232', official: '#A8823C',
    input: '#00A9F4', subsystem: '#1F8A5B', milestone: '#7A62C4', funding: '#A8823C', fund: '#A8823C', role: '#8FB0FF', search_frame: '#B3B3B3',
    middle_power: '#00A9F4', agreement: '#00A9F4', objective: '#7B2232', programme: '#7B2232', policy: '#7B2232', indicator: '#5E676D',
    bottleneck: '#B4541A', intervention: '#1F8A5B', jurisdiction: '#3E4A52', product_family: '#3E4A52', data_source: '#5E676D', card: '#B3B3B3', risk_card: '#7B2232' };

  // ---------- state ----------
  const BUILTIN = D.playbooks;
  const state = {
    view: 'brief', playbook: store.get('playbook', 'government-buyer'), qi: null, filter: null, groupBy: null,
    search: '', layers: new Set(['public-record', 'ev-analysis', 'modelled']), sel: null,
    work: store.get('work', []), jur: null,
  };
  const allPlaybooks = () => BUILTIN.concat(store.get('custom', []));
  const currentPlaybook = () => allPlaybooks().find(p => p.id === state.playbook) || BUILTIN[0];

  function matches(o, f) {
    if (!state.layers.has(o.layer)) return false;
    if (f) {
      if (f.types && !f.types.includes(o.type)) return false;
      if (f.tags && !(o.tags || []).some(t => f.tags.includes(t))) return false;
      if (f.clusters && !(o.clusters || []).some(c => f.clusters.includes(c))) return false;
      if (f.has_jurisdiction && !o.jurisdiction) return false;
      if (f.jurisdiction && bloc(o.jurisdiction) !== f.jurisdiction && o.jurisdiction !== f.jurisdiction) return false;
      if (f.ids && !f.ids.includes(o.id)) return false;
    }
    if (state.search) {
      const q = state.search.toLowerCase();
      const hay = (o.name + ' ' + (o.description || '') + ' ' + (o.jurisdiction || '') + ' ' + (o.tags || []).join(' ') + ' ' + (o.role_title || '')).toLowerCase();
      if (!q.split(/\s+/).every(w => hay.includes(w))) return false;
    }
    return true;
  }
  const filtered = () => OBJ.filter(o => matches(o, state.filter));

  // ---------- routing ----------
  function go(view, opts = {}) {
    state.view = view;
    if ('filter' in opts) state.filter = opts.filter;
    if ('groupBy' in opts) state.groupBy = opts.groupBy;
    if ('qi' in opts) state.qi = opts.qi;
    if (opts.sel !== undefined) state.sel = opts.sel;
    const h = '#' + view + (state.sel ? '/' + encodeURIComponent(state.sel) : '');
    if (location.hash !== h) history.replaceState(null, '', h);
    render();
  }
  function select(id) {
    state.sel = id;
    const h = '#' + state.view + '/' + encodeURIComponent(id);
    history.replaceState(null, '', h);
    renderOutput();
    if (state.view === 'graph' && GRAPH) GRAPH.draw();
    document.querySelectorAll('.row').forEach(r => r.classList.toggle('sel', r.dataset.id === id));
  }

  // ---------- chrome ----------
  const ICONS = {
    brief: 'M4 5h16M4 10h16M4 15h10M4 20h7',
    graph: 'M6 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M18 7m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M8 7l8 0M7 8l4 8M17 9l-4 7',
    registry: 'M4 5h16v4H4zM4 11h16v4H4zM4 17h16v3H4z',
    gantt: 'M3 5h8M6 10h10M10 15h9M3 20h18M3 3v18',
    control: 'M4 4h9v9H4zM15 4h5v5h-5zM15 11h5v9h-5zM4 15h9v5H4z',
    chain: 'M4 12h4M10 12h4M16 12h4M8 12a2 2 0 1 0 0.01 0M14 12a2 2 0 1 0 0.01 0',
    trade: 'M3 17l5-6 4 3 7-9M15 5h4v4',
    workforce: 'M8 8m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 20c0-3 2.5-5 5-5s5 2 5 5M16 9m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M14 20c0-2 1.5-4 4-4s3 1.5 3 4',
    stress: 'M12 3l9 16H3zM12 9v5M12 17v.5',
    alpha: 'M4 19l5-7 4 3 7-10M4 4v15h16',
    playbooks: 'M5 4h11l3 3v13H5zM8 10h8M8 14h8M8 18h5',
    deps: 'M12 3v5M12 8l-6 5M12 8l6 5M6 13v4M18 13v4M4 21h4M16 21h4M10 21h4M12 13v8',
    method: 'M12 3a9 9 0 1 0 0.01 0M12 8v.5M11 11h1v6h1',
  };
  const VIEWS = [['brief', 'Brief'], ['graph', 'Galaxy'], ['registry', 'Registry'], ['gantt', 'Gantt'], ['control', 'Control'],
    ['chain', 'Chain'], ['deps', 'Ratchet'], ['trade', 'Trade'], ['workforce', 'Workforce'], ['stress', 'Stress test'], ['alpha', 'Alpha'],
    ['playbooks', 'Playbooks'], ['method', 'Method']];
  function renderRail() {
    const rail = document.getElementById('rail');
    rail.replaceChildren(...VIEWS.map(([k, label]) => {
      const b = el('button', { type: 'button', 'data-view': k, title: label, 'aria-current': state.view === k ? 'page' : null,
        onclick: () => go(k, { filter: k === 'registry' || k === 'graph' ? state.filter : null, qi: null }) });
      b.append(sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, sv('path', { d: ICONS[k] })), el('span', { text: label }));
      return b;
    }));
  }
  function renderPlaybookPicker() {
    const s = document.getElementById('playbook');
    s.replaceChildren(...allPlaybooks().map(p => el('option', { value: p.id, selected: p.id === state.playbook, text: p.title })));
  }
  function renderQuestions() {
    const pb = currentPlaybook();
    const nav = document.getElementById('questions');
    const kids = [el('span', { class: 'lead', text: pb.questions.length ? pb.title + ':' : 'Blank canvas: pick any view, or write your own questions' })];
    pb.questions.forEach((q, i) => kids.push(el('button', { type: 'button', class: 'q' + (state.qi === i ? ' on' : ''),
      onclick: () => go(q.view, { filter: q.filter || null, groupBy: q.group_by || null, qi: i, sel: null }) }, el('b', { text: String(i + 1) }), q.q)));
    kids.push(el('button', { type: 'button', class: 'q edit', onclick: () => editPlaybook(pb) }, pb.builtin === false ? 'Edit questions' : 'Copy and edit'));
    nav.replaceChildren(...kids);
  }
  function render() {
    renderRail();
    renderQuestions();
    const c = document.getElementById('canvas');
    if (GRAPH && state.view !== 'graph') { GRAPH.stop(); GRAPH = null; }
    c.replaceChildren();
    (RENDER[state.view] || RENDER.brief)(c);
    renderOutput();
  }

  // ---------- output rail ----------
  function chips(o) {
    return [el('span', { class: 'chip ' + o.layer, text: o.layer.replace('-', ' ') }), el('span', { class: 'chip', text: 'evidence: ' + (o.evidence || 'unrated') }),
      el('span', { class: 'chip', text: (o.type || '').replace('_', ' ') }), ...(o.tags || []).map(t => el('span', { class: 'chip tag', text: t }))];
  }
  function renderOutput() {
    const out = document.getElementById('output');
    const kids = [];
    const o = state.sel && BY[state.sel];
    if (o) {
      kids.push(el('h1', { text: o.name }), el('div', {}, chips(o)));
      if (o.description) kids.push(el('p', { text: o.description }));
      const kv = el('dl', { class: 'kv' });
      const add = (k, v) => { if (v != null && v !== '' && !(Array.isArray(v) && !v.length)) kv.append(el('dt', { text: k }), el('dd', { text: Array.isArray(v) ? v.join(', ') : String(v) })); };
      add('Ownership and control', o.jurisdiction || 'Not determined');
      add('Control note', o.control);
      add('Ultimate parent', o.ultimate_parent);
      add('Office', o.role_title && (o.role_title + (o.organisation ? ', ' + o.organisation : '')));
      add('Reading', o.reading);
      add('Capex', o.capex);
      add('Value', o.value_note);
      if (o.r2r50) add('Rocks to Rockets 50', o.r2r50.position_label + ' · ' + o.r2r50.groups.join(', '));
      if (o.r2r50 && o.r2r50.modelled_engineer_gap_2030) add('Modelled 2030 gap', 'p50 ' + fmt(o.r2r50.modelled_engineer_gap_2030.p50) + ', p90 ' + fmt(o.r2r50.modelled_engineer_gap_2030.p90) + ' (tier S)');
      if (o.stakeholder) add('Stakeholder', [o.stakeholder.role, 'influence ' + o.stakeholder.influence, 'interest ' + o.stakeholder.interest].filter(Boolean).join(' · '));
      add('Due', o.due);
      add('As of', o.as_of);
      add('Clusters', o.clusters);
      kids.push(kv);
      kids.push(el('h3', { text: 'Show your work: sources' }));
      const src = el('ul', { class: 'src' });
      (o.sources || []).forEach(s => src.append(el('li', {}, link(s.url, s.title && s.title !== s.url ? s.title : null))));
      if (o.source_note) src.append(el('li', { text: o.source_note }));
      if (!src.children.length) src.append(el('li', { text: 'No source on record yet. Treat as To verify.' }));
      kids.push(src);
      const nb = (ADJ[o.id] || []).filter(n => BY[n.id] && state.layers.has(BY[n.id].layer));
      if (nb.length) {
        kids.push(el('h3', { text: 'Connected (' + nb.length + ')' }));
        const ul = el('ul', { class: 'src' });
        nb.slice(0, 60).forEach(n => ul.append(el('li', {}, el('a', { href: '#', onclick: e => { e.preventDefault(); select(n.id); } }, BY[n.id].name), ' · ' + n.kind.replace(/_/g, ' '))));
        kids.push(ul);
      }
      const pinned = state.work.includes(o.id);
      kids.push(el('div', { class: 'toolbar' },
        el('button', { type: 'button', class: 'btn', onclick: () => { state.work = pinned ? state.work.filter(x => x !== o.id) : state.work.concat(o.id); store.set('work', state.work); renderOutput(); } }, pinned ? 'Remove from work set' : 'Add to work set'),
        el('button', { type: 'button', class: 'btn', onclick: () => go('graph', { filter: { ids: [o.id, ...(ADJ[o.id] || []).map(n => n.id)] }, qi: null, sel: o.id }) }, 'Show neighbourhood')));
      kids.push(el('h3', { text: 'Your notes (kept in this browser)' }));
      const ta = el('textarea', { class: 'notes', 'aria-label': 'Notes on ' + o.name });
      ta.value = store.get('note.' + o.id, '');
      ta.addEventListener('input', () => store.set('note.' + o.id, ta.value));
      kids.push(ta);
      kids.push(el('p', { class: 'meta', text: 'Right of correction: if this record is about you or your organisation and is wrong, open an issue in the repository and it will be corrected.' }));
    } else {
      kids.push(el('h1', { text: 'Output' }), el('p', { class: 'meta', text: 'Select any record, node, bar or step to see its evidence, connections and your notes here.' }));
    }
    kids.push(el('h3', { text: 'Work set (' + state.work.length + ')' }));
    if (state.work.length) {
      const ul = el('ul', { class: 'src' });
      state.work.filter(id => BY[id]).forEach(id => ul.append(el('li', {}, el('a', { href: '#', onclick: e => { e.preventDefault(); select(id); } }, BY[id].name))));
      kids.push(ul, el('div', { class: 'toolbar' },
        el('button', { type: 'button', class: 'btn small', onclick: () => go('graph', { filter: { ids: state.work.slice() }, qi: null }) }, 'Open as galaxy'),
        el('button', { type: 'button', class: 'btn small', onclick: () => exportCsv(state.work.map(id => BY[id]).filter(Boolean), 'pharos-work-set.csv') }, 'Export CSV'),
        el('button', { type: 'button', class: 'btn small', onclick: () => { state.work = []; store.set('work', []); renderOutput(); } }, 'Clear')));
    } else kids.push(el('p', { class: 'meta', text: 'Empty. Add records to build your own set across views.' }));
    out.replaceChildren(...kids);
  }

  // ---------- CSV export with formula-injection guard ----------
  function csvCell(v) {
    let s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function exportCsv(rows, name) {
    const head = ['id', 'name', 'type', 'layer', 'evidence', 'jurisdiction', 'tags', 'as_of', 'sources', 'description'];
    const lines = [head.map(csvCell).join(',')].concat(rows.map(o => [o.id, o.name, o.type, o.layer, o.evidence, o.jurisdiction || '',
      (o.tags || []).join(' '), o.as_of, (o.sources || []).map(s => s.url).join(' '), o.description || ''].map(csvCell).join(',')));
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
  }
  function download(text, name, type) {
    const a = el('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
    document.body.append(a); a.click(); a.remove();
  }

  // ---------- views ----------
  const RENDER = {};
  const head = (c, title, gov) => { c.append(el('h1', { text: title })); if (gov) c.append(el('p', { class: 'gov', text: gov })); };
  const filterNote = c => {
    if (!state.filter && !state.search) return;
    const parts = [];
    if (state.filter) for (const [k, v] of Object.entries(state.filter)) if (k !== 'ids') parts.push(k.replace('_', ' ') + ': ' + (Array.isArray(v) ? v.join(', ') : v));
    if (state.filter && state.filter.ids) parts.push(state.filter.ids.length + ' chosen records');
    if (state.search) parts.push('search: ' + state.search);
    c.append(el('div', { class: 'toolbar' }, el('span', { class: 'meta', text: 'Filtered by ' + parts.join(' · ') }),
      el('button', { type: 'button', class: 'btn small', onclick: () => { state.search = ''; document.getElementById('search').value = ''; go(state.view, { filter: null, qi: null }); } }, 'Clear filter')));
  };

  RENDER.brief = c => {
    const pb = currentPlaybook();
    head(c, 'Four chokepoints decide whether a Canadian rocket carries ESCP-P to orbit by 2030: turbopumps, avionics, test capacity and engineers.',
      'EV analysis, as at ' + R.as_of + ', not a determination. This control tower holds every record behind that judgment, public record and EV analysis alike, so anyone can test it, change it and decide.');
    c.append(refBox());
    const count = f => OBJ.filter(o => state.layers.has(o.layer) && f(o)).length;
    c.append(el('div', { class: 'kpis' },
      kpi(fmt(count(() => true)), 'records in the registry'),
      kpi(fmt(count(o => (o.tags || []).includes('R2R50'))), 'Rocks to Rockets 50 organisations'),
      kpi(fmt(count(o => (o.tags || []).includes('GoC'))), 'Government of Canada stakeholders'),
      kpi(fmt(count(o => (o.tags || []).includes('MiddlePower') || (o.tags || []).includes('SWF'))), 'middle-power partners, agreements and funds'),
      kpi(fmt(count(o => o.type === 'intervention')), 'EV interventions')));
    c.append(el('h2', { text: 'Three missions, one objective chain' }));
    c.append(objectiveFlow());
    c.append(el('h2', { text: pb.title }), el('p', { class: 'meta', text: pb.summary || '' }));
    const g = el('div', { class: 'grid' });
    (pb.questions.length ? pb.questions : [{ q: 'Search the registry or open any view on the left. Copy a playbook to write your own questions.', view: 'registry' }])
      .forEach((q, i) => g.append(el('div', { class: 'card', role: 'button', tabindex: '0', onclick: () => go(q.view, { filter: q.filter || null, groupBy: q.group_by || null, qi: pb.questions.length ? i : null }),
        onkeydown: e => { if (e.key === 'Enter') e.currentTarget.click(); } }, el('h4', { text: (pb.questions.length ? (i + 1) + '. ' : '') + q.q }), el('span', { class: 'meta', text: 'Opens ' + (VIEWS.find(v => v[0] === q.view) || ['', q.view])[1] }))));
    c.append(g);
    c.append(el('h2', { text: 'Modules on the lattice' }), el('p', { class: 'meta', text: 'Each mission is a module that plugs into the one registry. Add a module; the core does not change.' }));
    const mg = el('div', { class: 'grid' });
    (D.modules || []).forEach(m => mg.append(el('div', { class: 'card' }, el('h4', { text: m.name }), el('div', { class: 'meta', text: m.status }), el('p', { class: 'meta', text: m.adds }),
      el('div', {}, ...m.views.filter(v => VIEW_KEYS.has(v)).map(v => el('button', { type: 'button', class: 'btn small', onclick: () => go(v, { filter: null, qi: null }) }, (VIEWS.find(x => x[0] === v) || [v, v])[1]))))));
    c.append(mg);
    c.append(el('h2', { text: 'EV interventions (EV analysis, tier S)' }));
    const iv = el('div', { class: 'grid' });
    OBJ.filter(o => o.type === 'intervention').forEach(o => iv.append(el('div', { class: 'card', role: 'button', tabindex: '0', onclick: () => select(o.id),
      onkeydown: e => { if (e.key === 'Enter') select(o.id); } }, el('h4', { text: o.name }), el('div', { class: 'meta', text: o.description }))));
    c.append(iv);
  };
  function kpi(v, l) { return el('div', { class: 'kpi' }, el('div', { class: 'v', text: v }), el('div', { class: 'l', text: l })); }
  function objectiveFlow() {
    const nodes = [
      ['prog-launch-the-north', 'Launch the North', 'Rocket turbopump and launch companies', 20],
      ['prog-escp-p', 'ESCP-P', '3 CSD flagship: polar SATCOM payload', 20],
      ['bn-skilled-workforce', 'Workforce', 'Training, simulation and employment', 20],
      ['obj-mlv-2030', '2030 MLV to orbit', '75% Canadian content, zero US', 330],
      ['obj-forward-launch', 'Forward launch capacity', '20 to 30 year commitment finances it', 330],
      ['obj-export-2035', '2035 export goals', 'Defence Industrial Strategy, backwards', 640],
    ];
    const W = 900, H = 250, pos = {};
    const svg = sv('svg', { class: 'svgchart', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Three missions feed the 2030 medium-lift objective, financed by forward launch capacity, stepping to 2035 export goals' });
    const ys = { 20: [20, 95, 170], 330: [55, 140], 640: [95] };
    const used = { 20: 0, 330: 0, 640: 0 };
    nodes.forEach(([id, t, s, x]) => { pos[id] = [x, ys[x][used[x]++]]; });
    const edges = [['prog-launch-the-north', 'obj-mlv-2030'], ['prog-escp-p', 'obj-mlv-2030'], ['bn-skilled-workforce', 'obj-mlv-2030'], ['obj-forward-launch', 'obj-mlv-2030'], ['obj-mlv-2030', 'obj-export-2035'], ['obj-forward-launch', 'obj-export-2035']];
    edges.forEach(([a, b]) => { const [x1, y1] = pos[a], [x2, y2] = pos[b]; svg.append(sv('path', { d: `M${x1 + 240} ${y1 + 28} C${x1 + 270} ${y1 + 28} ${x2 - 30} ${y2 + 28} ${x2} ${y2 + 28}`, fill: 'none', stroke: '#8FB0FF', 'stroke-width': 2 })); });
    nodes.forEach(([id, t, s]) => {
      const [x, y] = pos[id];
      const g = sv('g', { tabindex: 0, role: 'button', style: 'cursor:pointer' });
      g.addEventListener('click', () => BY[id] && select(id));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' && BY[id]) select(id); });
      g.append(sv('rect', { x, y, width: 250, height: 56, rx: 8, fill: id.startsWith('obj') ? '#051C2C' : '#F4F2ED', stroke: '#E2DED3' }),
        sv('text', { x: x + 12, y: y + 23, style: `font-weight:700;font-size:13px;fill:${id.startsWith('obj') ? '#fff' : '#051C2C'}` }, t),
        sv('text', { x: x + 12, y: y + 42, style: `fill:${id.startsWith('obj') ? '#8FB0FF' : '#5E676D'}` }, s));
      svg.append(g);
    });
    return svg;
  }

  RENDER.registry = c => {
    head(c, 'Registry', 'Every record, with its layer, evidence grade, date and sources. Filter with a playbook question, the search box or the layer switches.');
    filterNote(c);
    const rows = filtered();
    const groupSel = el('select', { 'aria-label': 'Group by', onchange: e => go('registry', { groupBy: e.target.value || null }) },
      ...[['', 'No grouping'], ['type', 'Type'], ['jurisdiction', 'Jurisdiction of ownership and control'], ['layer', 'Layer'], ['evidence', 'Evidence grade']]
        .map(([v, t]) => el('option', { value: v, selected: (state.groupBy || '') === v, text: t })));
    c.append(el('div', { class: 'toolbar' }, el('strong', { text: fmt(rows.length) + ' records' }), groupSel,
      el('button', { type: 'button', class: 'btn', onclick: () => exportCsv(rows, 'pharos-registry.csv') }, 'Export CSV'),
      el('button', { type: 'button', class: 'btn', onclick: () => go('graph', {}) }, 'Show as galaxy')));
    const list = el('div', { class: 'list', role: 'list' });
    const LIMIT = 400;
    const groups = new Map();
    rows.forEach(o => { const k = state.groupBy ? String((state.groupBy === 'jurisdiction' ? o.jurisdiction || 'Not determined' : o[state.groupBy]) || '–') : ''; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o); });
    let shown = 0;
    [...groups.entries()].sort((a, b) => b[1].length - a[1].length).forEach(([k, items]) => {
      if (state.groupBy) list.append(el('div', { class: 'grouphead', text: k + ' · ' + items.length }));
      items.slice(0, Math.max(0, LIMIT - shown)).forEach(o => {
        shown++;
        list.append(el('div', { class: 'row' + (state.sel === o.id ? ' sel' : ''), role: 'listitem', tabindex: '0', 'data-id': o.id, onclick: () => select(o.id), onkeydown: e => { if (e.key === 'Enter') select(o.id); } },
          el('div', {}, el('div', { class: 'n', text: o.name }), el('div', { class: 'd', text: o.description || '' })),
          el('div', { class: 'hide-m' }, el('span', { class: 'chip ' + o.layer, text: o.layer.replace('-', ' ') })),
          el('div', { class: 'hide-m meta', text: o.jurisdiction || 'Not determined' }),
          el('div', { class: 'meta', text: (o.type || '').replace('_', ' ') })));
      });
    });
    if (rows.length > LIMIT) list.append(el('p', { class: 'meta', text: `Showing the first ${LIMIT}. Narrow with search or export all ${rows.length} as CSV.` }));
    if (!rows.length) list.append(el('p', { class: 'empty', text: 'No records match. Clear the filter or switch a layer back on.' }));
    c.append(list);
  };

  // ---------- galaxy (force graph on canvas) ----------
  let GRAPH = null;
  RENDER.graph = c => {
    head(c, 'Galaxy', 'Who supplies what, who controls whom, and where the chokepoints sit. Drag to pan, scroll to zoom, click a node for its evidence.');
    filterNote(c);
    const core = !state.filter && !state.search && !store.get('graph.all', false);
    let rows = core ? filtered().filter(o => !['input', 'role', 'official', 'product_family', 'indicator'].includes(o.type)) : filtered();
    const CAP = 450;
    let capped = false;
    if (rows.length > CAP) {
      const deg = o => (ADJ[o.id] || []).length;
      rows = rows.slice().sort((a, b) => deg(b) - deg(a)).slice(0, CAP);
      capped = true;
    }
    c.append(el('div', { class: 'toolbar' }, el('strong', { text: fmt(rows.length) + ' nodes' }),
      capped ? el('span', { class: 'meta', text: `The ${CAP} most connected of ${filtered().length}; filter or search to see the rest.` }) : null,
      el('button', { type: 'button', class: 'btn small', onclick: () => GRAPH && GRAPH.reset() }, 'Re-centre'),
      !state.filter && !state.search ? el('label', { class: 'meta' }, (() => { const cb = el('input', { type: 'checkbox', checked: !core }); cb.addEventListener('change', () => { store.set('graph.all', cb.checked); render(); }); return cb; })(), ' Include trade inputs, job roles and officials') : null));
    const wrap = el('div', { class: 'graphwrap' });
    const cv = el('canvas', { 'aria-label': 'Network of ' + rows.length + ' records; use the Registry view for a list', role: 'img' });
    const legend = el('div', { class: 'legend' }, 'Colour: ',
      ...['company', 'organisation', 'government', 'input', 'subsystem', 'milestone', 'intervention'].map(t => [el('i', {}), t]).flat());
    legend.querySelectorAll('i').forEach((i, k) => { i.style.background = TYPE_COLOUR[['company', 'organisation', 'government', 'input', 'subsystem', 'milestone', 'intervention'][k]]; });
    wrap.append(cv, legend);
    c.append(wrap);
    if (!rows.length) { c.append(el('p', { class: 'empty', text: 'No records match.' })); return; }
    GRAPH = makeGraph(cv, rows);
  };
  function makeGraph(cv, rows) {
    const idx = new Map(rows.map((o, i) => [o.id, i]));
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const N = rows.map(o => ({ o, x: (rnd() - .5) * 600, y: (rnd() - .5) * 600, vx: 0, vy: 0, d: (ADJ[o.id] || []).length }));
    const E = [];
    R.links.forEach(l => { const a = idx.get(l.from), b = idx.get(l.to); if (a != null && b != null) E.push([a, b]); });
    let cam = { x: 0, y: 0, z: 1 }, raf = 0, iter = 0, hover = -1, alive = true;
    const ctx = cv.getContext('2d');
    function size() { const r = cv.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size();
    const onResize = () => { if (!alive) return; size(); draw(); };
    addEventListener('resize', onResize);
    function step() {
      const k = 30, n = N.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = N[i], b = N[j]; let dx = a.x - b.x, dy = a.y - b.y; let d2 = dx * dx + dy * dy + .01;
        if (d2 > 90000) continue;
        const f = k * k / d2; a.vx += dx * f * .05; a.vy += dy * f * .05; b.vx -= dx * f * .05; b.vy -= dy * f * .05;
      }
      E.forEach(([i, j]) => { const a = N[i], b = N[j]; const dx = b.x - a.x, dy = b.y - a.y; const d = Math.sqrt(dx * dx + dy * dy) + .01; const f = (d - 40) * .02; a.vx += dx / d * f; a.vy += dy / d * f; b.vx -= dx / d * f; b.vy -= dy / d * f; });
      N.forEach(p => { p.vx -= p.x * .002; p.vy -= p.y * .002; p.x += p.vx = Math.max(-20, Math.min(20, p.vx * .6)); p.y += p.vy = Math.max(-20, Math.min(20, p.vy * .6)); });
    }
    const W = () => cv.clientWidth, H = () => cv.clientHeight;
    const toScreen = p => [(p.x - cam.x) * cam.z + W() / 2, (p.y - cam.y) * cam.z + H() / 2];
    const radius = p => 3 + Math.min(9, Math.sqrt(p.d));
    function draw() {
      ctx.clearRect(0, 0, W(), H());
      const sel = state.sel != null ? idx.get(state.sel) : null;
      const near = new Set();
      if (sel != null) E.forEach(([a, b]) => { if (a === sel) near.add(b); if (b === sel) near.add(a); });
      ctx.lineWidth = 1;
      E.forEach(([a, b]) => {
        const hi = sel != null && (a === sel || b === sel);
        ctx.strokeStyle = hi ? 'rgba(34,81,255,.8)' : 'rgba(62,74,82,.13)';
        const [x1, y1] = toScreen(N[a]), [x2, y2] = toScreen(N[b]);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      });
      N.forEach((p, i) => {
        const [x, y] = toScreen(p); const r = radius(p) * Math.max(.6, Math.min(2, cam.z));
        const dim = sel != null && i !== sel && !near.has(i);
        ctx.globalAlpha = dim ? .25 : 1;
        ctx.fillStyle = TYPE_COLOUR[p.o.type] || '#5E676D';
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
        if (p.o.layer !== 'public-record') { ctx.strokeStyle = p.o.layer === 'ev-analysis' ? '#2251FF' : '#7A62C4'; ctx.setLineDash([2, 2]); ctx.stroke(); ctx.setLineDash([]); }
        if (i === sel || i === hover || (cam.z > 1.6 && !dim) || p.d > 25) {
          ctx.fillStyle = '#1A1C1B'; ctx.font = (i === sel ? '600 ' : '') + '11px Segoe UI, Arial, sans-serif';
          ctx.fillText(p.o.name.length > 42 ? p.o.name.slice(0, 40) + '…' : p.o.name, x + r + 3, y + 4);
        }
        ctx.globalAlpha = 1;
      });
    }
    function loop() { if (!alive) return; if (iter < 220) { step(); iter++; draw(); raf = requestAnimationFrame(loop); } else draw(); }
    loop();
    function pick(ev) {
      const r = cv.getBoundingClientRect(); const mx = ev.clientX - r.left, my = ev.clientY - r.top; let best = -1, bd = 1e9;
      N.forEach((p, i) => { const [x, y] = toScreen(p); const d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd) { bd = d; best = i; } });
      return bd < 200 ? best : -1;
    }
    let drag = null;
    cv.addEventListener('mousedown', e => { drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false }; });
    addEventListener('mouseup', function up(e) {
      if (!alive) { removeEventListener('mouseup', up); return; }
      if (drag && !drag.moved && e.target === cv) { const i = pick(e); if (i >= 0) select(N[i].o.id); }
      drag = null;
    });
    cv.addEventListener('mousemove', e => {
      if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z; draw(); return; }
      const h = pick(e); if (h !== hover) { hover = h; cv.title = h >= 0 ? N[h].o.name : ''; draw(); }
    });
    cv.addEventListener('wheel', e => { e.preventDefault(); cam.z = Math.max(.2, Math.min(6, cam.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); draw(); }, { passive: false });
    cv.addEventListener('touchstart', e => { const t = e.touches[0]; drag = { x: t.clientX, y: t.clientY, cx: cam.x, cy: cam.y, moved: false }; }, { passive: true });
    cv.addEventListener('touchmove', e => { const t = e.touches[0]; if (drag) { cam.x = drag.cx - (t.clientX - drag.x) / cam.z; cam.y = drag.cy - (t.clientY - drag.y) / cam.z; drag.moved = true; draw(); } }, { passive: true });
    cv.addEventListener('touchend', e => { if (drag && !drag.moved) { const t = e.changedTouches[0]; const i = pick(t); if (i >= 0) select(N[i].o.id); } drag = null; });
    return { draw, reset() { cam = { x: 0, y: 0, z: 1 }; draw(); }, stop() { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', onResize); } };
  }

  // ---------- Gantt ----------
  RENDER.gantt = c => {
    head(c, 'Work backwards from 2035: the gates to a 2030 orbital MLV and their capital.',
      'Milestones from public sources (each with its as-at date), modelled capital windows (tier S) and the objectives. Click a bar for its evidence; change the window with the buttons.');
    filterNote(c);
    const win = store.get('gantt.win', [2026, 2036]);
    const tb = el('div', { class: 'toolbar' }, el('span', { class: 'meta', text: 'Window:' }),
      ...[['2026 to 2030', [2026, 2031]], ['to 2035', [2026, 2036]], ['to 2040', [2026, 2041]]].map(([t, w]) =>
        el('button', { type: 'button', class: 'btn small' + (win[1] === w[1] ? ' primary' : ''), onclick: () => { store.set('gantt.win', w); render(); } }, t)));
    c.append(tb);
    const f = state.filter && state.filter.types ? state.filter : { types: ['milestone', 'funding', 'objective'] };
    const items = OBJ.filter(o => matches(o, f) && (o.due || o.start)).map(o => {
      const s = parseDate(o.start) || parseDate(o.due), e = parseDate(o.due) || s;
      return s ? { o, s: yearFrac(s), e: yearFrac(e) } : null;
    }).filter(Boolean).sort((a, b) => a.s - b.s);
    const fin = (R.financing && R.financing.needs) || [];
    const W = 940, rowH = 26, top = 30, left = 330, H = top + (items.length + fin.length + 2) * rowH + 20;
    const x = y => left + (y - win[0]) / (win[1] - win[0]) * (W - left - 20);
    const svg = sv('svg', { class: 'svgchart', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Timeline of ' + items.length + ' milestones' });
    for (let y = win[0]; y <= win[1]; y++) {
      svg.append(sv('line', { x1: x(y), x2: x(y), y1: top - 8, y2: H - 10, stroke: y === 2030 ? '#7B2232' : '#E2DED3', 'stroke-width': y === 2030 ? 2 : 1 }));
      if (y < win[1]) svg.append(sv('text', { x: x(y) + 3, y: top - 12 }, String(y)));
    }
    svg.append(sv('text', { x: x(2030) + 4, y: H - 14, style: 'fill:#7B2232;font-weight:700' }, '2030 objective'));
    items.forEach((it, i) => {
      const y = top + i * rowH;
      const s = Math.max(it.s, win[0]), e = Math.min(Math.max(it.e, it.s + .08), win[1]);
      const label = it.o.name.length > 52 ? it.o.name.slice(0, 50) + '…' : it.o.name;
      const g = sv('g', { tabindex: 0, role: 'button', 'aria-label': it.o.name, style: 'cursor:pointer' });
      g.addEventListener('click', () => select(it.o.id));
      g.addEventListener('keydown', ev => { if (ev.key === 'Enter') select(it.o.id); });
      g.append(sv('text', { x: 4, y: y + 16 }, label));
      if (it.e >= win[0] && it.s <= win[1]) g.append(sv('rect', { x: x(s), y: y + 5, width: Math.max(6, x(e) - x(s)), height: 15, rx: 3,
        fill: it.o.type === 'objective' ? '#7B2232' : it.o.layer === 'public-record' ? '#051C2C' : it.o.layer === 'modelled' ? '#7A62C4' : '#2251FF', opacity: state.sel === it.o.id ? 1 : .85 }));
      else g.append(sv('text', { x: W - 120, y: y + 16, style: 'fill:#5E676D' }, 'outside window'));
      svg.append(g);
    });
    let y0 = top + items.length * rowH + 10;
    svg.append(sv('text', { x: 4, y: y0 + 14, style: 'font-weight:700' }, 'Financing needs (EV estimate, tier S, not a forecast)'));
    fin.forEach((n, i) => {
      const y = y0 + (i + 1) * rowH;
      svg.append(sv('text', { x: 4, y: y + 16 }, n.label + ': C$' + fmt(n.low_m) + 'M to C$' + fmt(n.high_m) + 'M'));
    });
    c.append(svg);
    c.append(el('p', { class: 'meta', text: 'Navy: public record. Blue: EV analysis. Violet: modelled. Oxblood: objective. A marker with no dated source is not drawn.' }));
  };

  // ---------- Control (jurisdiction of ownership and control) ----------
  RENDER.control = c => {
    head(c, 'Jurisdiction of ownership and control, not residency.', 'Each tile is a jurisdiction; its size is the number of organisations it controls in the current filter. Click a tile to list them.');
    const rows = OBJ.filter(o => matches(o, state.filter) && ['organisation', 'company', 'government', 'multilateral', 'fund'].includes(o.type));
    const by = new Map();
    rows.forEach(o => { const j = o.jurisdiction || 'Not determined'; by.set(j, (by.get(j) || 0) + 1); });
    const tiles = [...by.entries()].sort((a, b) => b[1] - a[1]);
    const total = rows.length || 1;
    const sums = {};
    tiles.forEach(([j, n]) => { const b = j === 'Not determined' ? 'unknown' : bloc(j); sums[b] = (sums[b] || 0) + n; });
    c.append(el('div', { class: 'kpis' }, ...Object.entries(sums).map(([b, n]) => { const k = kpi(Math.round(n / total * 100) + '%', BLOC_NAME[b] + ' (' + n + ')'); k.style.borderTop = '4px solid ' + BLOC_COLOUR[b]; return k; })));
    const g = el('div', { class: 'grid' });
    tiles.forEach(([j, n]) => {
      const b = j === 'Not determined' ? 'unknown' : bloc(j);
      const t = el('div', { class: 'card', role: 'button', tabindex: '0', onclick: () => go('registry', { filter: Object.assign({}, state.filter || {}, { jurisdiction: j === 'Not determined' ? 'unknown' : j }), groupBy: 'type', qi: null }),
        onkeydown: e => { if (e.key === 'Enter') e.currentTarget.click(); } }, el('h4', { text: j }), el('div', { class: 'meta', text: n + ' organisations · ' + BLOC_NAME[b] }));
      t.style.borderLeft = '6px solid ' + BLOC_COLOUR[b];
      t.style.minHeight = (60 + Math.min(120, n)) + 'px';
      g.append(t);
    });
    c.append(g);
    c.append(el('p', { class: 'limit', text: '"Not determined" is a work queue, not a low risk. Ownership and control are read from the public registry tier, GLEIF and filings; where a parent is named, the parent decides.' }));
  };

  // ---------- Chain ----------
  RENDER.chain = c => {
    head(c, 'Two segments are critical today: turbopumps and launch services.', 'Value-chain segments with their chokepoint, dependency and the posture EV reads for each (EV analysis). Click a segment to find its records.');
    const order = { critical: 0, high: 1, medium: 2, unmapped: 3 };
    const g = el('div', { class: 'grid' });
    (R.value_chain || []).slice().sort((a, b) => (order[a.severity] ?? 9) - (order[b.severity] ?? 9)).forEach(v => {
      g.append(el('div', { class: 'card sev-' + v.severity },
        el('h4', { text: v.name }), el('span', { class: 'chip', text: v.severity }), ...(v.posture || []).map(p => el('span', { class: 'chip ev-analysis', text: p })),
        el('p', { class: 'meta' }, el('strong', { text: 'Chokepoint: ' }), v.chokepoint || ''),
        el('p', { class: 'meta' }, el('strong', { text: 'Dependency: ' }), v.dependency || ''),
        el('p', { class: 'meta' }, el('strong', { text: 'Present in Canada: ' }), v.presence || ''),
        v.export ? el('p', { class: 'meta' }, el('strong', { text: 'Export control: ' }), v.export) : null,
        el('button', { type: 'button', class: 'btn small', onclick: () => { state.search = v.name.split(/[ ,]/)[0]; document.getElementById('search').value = state.search; go('registry', { filter: null, qi: null }); } }, 'Find records')));
    });
    c.append(g);
  };

  // ---------- Ratchet: proactive dependency scan, tiers 1 to 4 ----------
  const UP_KINDS = new Set(['supplies', 'input_to', 'funds']);
  function upstream(id) {
    const out = [];
    (ADJ[id] || []).forEach(n => { if (n.dir === 'in' && UP_KINDS.has(n.kind)) out.push(n.id); if (n.dir === 'out' && n.kind === 'owns' && BY[n.id] && BY[n.id].type === 'subsystem') out.push(n.id); });
    return [...new Set(out)].filter(x => BY[x] && state.layers.has(BY[x].layer));
  }
  RENDER.deps = c => {
    const targets = OBJ.filter(o => ['company', 'subsystem', 'organisation', 'objective'].includes(o.type) && upstream(o.id).length).sort((a, b) => a.name.localeCompare(b.name));
    let tid = store.get('deps.target', 'crc'); if (!BY[tid] || !upstream(tid).length) tid = targets[0] && targets[0].id;
    head(c, 'Ratchet: find the dependencies before they find you.', 'Walks the supply lattice upstream from any target, tier 1 to tier 4, and flags single sources, control outside Canada and its middle-power partners, undetermined control and thin evidence. Each flag is dated today so the Ratchet can score it against what happens next.');
    const pick = el('select', { 'aria-label': 'Target', onchange: e => { store.set('deps.target', e.target.value); render(); } }, ...targets.map(o => el('option', { value: o.id, selected: o.id === tid, text: o.name + ' (' + o.type + ')' })));
    c.append(el('div', { class: 'toolbar' }, el('span', { class: 'meta', text: 'Target:' }), pick));
    if (!tid) { c.append(el('p', { class: 'empty', text: 'No target with upstream links in the current layers.' })); return; }
    const today = new Date().toISOString().slice(0, 10);
    const seen = new Map([[tid, 0]]); let frontier = [tid]; const tiers = [[], [], [], [], []];
    for (let t = 1; t <= 4; t++) {
      const next = [];
      frontier.forEach(f => upstream(f).forEach(u => { if (!seen.has(u)) { seen.set(u, t); tiers[t].push({ id: u, via: f }); next.push(u); } }));
      frontier = next;
    }
    const flags = [];
    for (let t = 1; t <= 4; t++) tiers[t].forEach(({ id, via }) => {
      const o = BY[id]; const b = bloc(o.jurisdiction); const f = [];
      if (['organisation', 'company'].includes(o.type)) {
        if (b === 'us') f.push('US ownership and control');
        if (b === 'concern') f.push('Country of concern');
        if (b === 'unknown') f.push('Control not determined');
        if (upstream(via).filter(x => ['organisation', 'company'].includes(BY[x].type)).length === 1) f.push('Single source for ' + BY[via].name);
      }
      if (o.type === 'search_frame') f.push('Supplier not identified');
      if (['speculative', 'unrated'].includes(o.evidence)) f.push('Thin evidence (' + o.evidence + ')');
      if (f.length) flags.push({ tier: t, id, name: o.name, via: BY[via].name, flags: f, jurisdiction: o.jurisdiction || 'Not determined', flag_date: today });
    });
    c.append(el('div', { class: 'kpis' }, ...[1, 2, 3, 4].map(t => kpi(fmt(tiers[t].length), 'tier ' + t + ' · ' + flags.filter(x => x.tier === t).length + ' flagged')),
      kpi(fmt(flags.filter(x => x.flags.some(y => y.startsWith('Single'))).length), 'single sources')));
    const cols = el('div', { class: 'grid' });
    for (let t = 1; t <= 4; t++) {
      const col = el('div', { class: 'card' }, el('h4', { text: 'Tier ' + t }));
      if (!tiers[t].length) col.append(el('p', { class: 'meta', text: 'Nothing on record at this tier: a gap to fill, not an absence of risk.' }));
      tiers[t].slice(0, 80).forEach(({ id }) => {
        const o = BY[id]; const fl = flags.find(x => x.id === id);
        const b = el('button', { type: 'button', class: 'btn small', title: fl ? fl.flags.join('; ') : 'No flag', onclick: () => select(id) }, (fl ? '⚑ ' : '') + o.name);
        b.style.borderLeft = '4px solid ' + BLOC_COLOUR[bloc(o.jurisdiction)]; b.style.margin = '0 4px 4px 0';
        col.append(b);
      });
      if (tiers[t].length > 80) col.append(el('p', { class: 'meta', text: '+' + (tiers[t].length - 80) + ' more; export to see all.' }));
      cols.append(col);
    }
    c.append(cols);
    c.append(el('h2', { text: 'Flags (' + flags.length + ')' }));
    const list = el('div', { class: 'list' });
    flags.slice(0, 200).forEach(x => list.append(el('div', { class: 'row', tabindex: '0', 'data-id': x.id, onclick: () => select(x.id), onkeydown: e => { if (e.key === 'Enter') select(x.id); } },
      el('div', {}, el('div', { class: 'n', text: x.name }), el('div', { class: 'd', text: x.flags.join(' · ') })), el('div', { class: 'hide-m meta', text: 'tier ' + x.tier + ' via ' + x.via }),
      el('div', { class: 'hide-m meta', text: x.jurisdiction }), el('div', { class: 'meta', text: 'flagged ' + x.flag_date }))));
    c.append(list, el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'btn', onclick: () => download(JSON.stringify({ target: BY[tid].name, flag_date: today, flags }, null, 1), 'pharos-ratchet-flags.json', 'application/json') }, 'Export dated flags')));
    c.append(el('p', { class: 'limit', text: 'How the Ratchet learns: a flag counts only with its date. When an event happens (a change of control, a lost supplier, a late delivery), the flag is scored on whether it came first and how early. Flags are signals, not determinations.' }));
  };

  // ---------- Trade ----------
  RENDER.trade = c => {
    head(c, 'For each imported input, who can Canada buy it from without the United States?', 'Top exporters per product class, 2024, from the Atlas of Economic Complexity (CC0). Colour shows the exporter: middle power, United States, country of concern or other.');
    const t = D.trade.inputs_hs4;
    c.append(el('div', { class: 'toolbar' }, el('span', { class: 'meta' }, 'Source: ', link('https://atlas.hks.harvard.edu/', 'Growth Lab at Harvard University, Atlas of Economic Complexity'), ' (CC0). Bilateral flows: ',
      link('https://www.cepii.fr/DATA_DOWNLOAD/baci/doc/baci_webpage.html', 'CEPII BACI'), ' (Etalab 2.0). OEC figures are not reproduced under its terms; see ', link('https://oec.world/', 'oec.world'), '.')));
    const g = el('div', { class: 'grid' });
    Object.entries(t.products).forEach(([code, p]) => {
      const W = 260, bh = 16, svg = sv('svg', { class: 'svgchart', viewBox: `0 0 ${W} ${p.top.length * (bh + 4) + 4}`, role: 'img', 'aria-label': 'Top exporters of ' + p.name });
      const max = Math.max(...p.top.map(x => x.share));
      p.top.forEach((x, i) => {
        const name = ISO3[x.iso3] || x.iso3; const b = bloc(name);
        svg.append(sv('text', { x: 0, y: i * (bh + 4) + 13 }, name), sv('rect', { x: 92, y: i * (bh + 4) + 2, width: Math.max(2, (W - 140) * x.share / max), height: bh, rx: 2, fill: BLOC_COLOUR[b] }),
          sv('text', { x: 96 + (W - 140) * x.share / max, y: i * (bh + 4) + 13 }, (x.share * 100).toFixed(1) + '%'));
      });
      const hasCan = p.top.some(x => x.iso3 === 'CAN');
      g.append(el('div', { class: 'card' }, el('h4', { text: 'HS ' + code + ' · ' + p.name }),
        el('div', { class: 'meta', text: 'Product complexity ' + fmt(p.pci) + ' · world exports US$' + fmt(p.world_exports_usd / 1e9) + 'B' + (hasCan ? '' : ' · Canada not in the top exporters') }), svg));
    });
    c.append(g);
    c.append(el('div', { class: 'legend', style: 'position:static;display:inline-block;margin-top:8px' }, ...Object.entries(BLOC_NAME).filter(([k]) => k !== 'unknown').map(([k, n]) => { const i = el('i'); i.style.background = BLOC_COLOUR[k]; return [i, n]; }).flat()));
    c.append(el('p', { class: 'limit', text: 'Complexity is a screening layer, not a capability assessment. Never mix Atlas and OEC figures in one chart.' }));
  };

  // ---------- Workforce ----------
  RENDER.workforce = c => {
    const w = R.workforce;
    const cases = w.cases; let ck = store.get('wf.case', 'acc'); if (!cases[ck]) ck = 'acc';
    const cs = cases[ck];
    head(c, 'Engineers decide 2030: the modelled shortfall peaks at 752 in the accelerated case.', w.plain);
    c.append(el('div', { class: 'toolbar' }, ...Object.entries(cases).map(([k, v]) => el('button', { type: 'button', class: 'btn small' + (k === ck ? ' primary' : ''), onclick: () => { store.set('wf.case', k); render(); } }, v.label || v.name))));
    const yrs = w.years, W = 900, H = 300, L = 60, B = 30, T = 14;
    const maxv = Math.max(...cs.demand, ...cs.supply);
    const minv = Math.min(...cs.demand, ...cs.supply) * .9;
    const X = i => L + i * (W - L - 20) / (yrs.length - 1), Y = v => T + (H - T - B) * (1 - (v - minv) / (maxv - minv));
    const svg = sv('svg', { class: 'svgchart', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Demand and supply of launch-relevant people, ' + cs.label });
    yrs.forEach((y, i) => svg.append(sv('text', { x: X(i) - 12, y: H - 8 }, String(y))));
    [minv, (minv + maxv) / 2, maxv].forEach(v => svg.append(sv('text', { x: 4, y: Y(v) + 4 }, fmt(Math.round(v)))));
    const path = arr => arr.map((v, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(v)).join(' ');
    svg.append(sv('path', { d: path(cs.demand), fill: 'none', stroke: '#7B2232', 'stroke-width': 2.5 }), sv('path', { d: path(cs.supply), fill: 'none', stroke: '#2251FF', 'stroke-width': 2.5 }));
    svg.append(sv('text', { x: X(yrs.length - 1) - 80, y: Y(cs.demand[yrs.length - 1]) - 8, style: 'fill:#7B2232;font-weight:700' }, 'Demand'), sv('text', { x: X(yrs.length - 1) - 80, y: Y(cs.supply[yrs.length - 1]) + 16, style: 'fill:#2251FF;font-weight:700' }, 'Supply'));
    c.append(svg);
    // gap with p10-p90 whiskers
    const gp = cs.gap; const gmax = Math.max(...gp[2], 1);
    const G = sv('svg', { class: 'svgchart', viewBox: `0 0 ${W} 200`, role: 'img', 'aria-label': 'Modelled shortfall by year, median with 10th to 90th percentile' });
    const GY = v => 170 - v / gmax * 150;
    yrs.forEach((y, i) => {
      G.append(sv('line', { x1: X(i), x2: X(i), y1: GY(gp[0][i]), y2: GY(gp[2][i]), stroke: '#8FB0FF', 'stroke-width': 3 }),
        sv('circle', { cx: X(i), cy: GY(gp[1][i]), r: 5, fill: y === 2030 ? '#7B2232' : '#051C2C' }),
        sv('text', { x: X(i) - 12, y: 195 }, String(y)), sv('text', { x: X(i) + 8, y: GY(gp[1][i]) + 4 }, fmt(gp[1][i])));
    });
    c.append(el('h2', { text: 'Shortfall: median, with 10th to 90th percentile' }), G);
    c.append(el('h2', { text: 'Findings' }), el('ul', {}, ...w.findings.map(f => el('li', { text: f }))));
    c.append(el('h2', { text: 'Levers' }), el('ul', {}, ...w.levers.map(f => el('li', { text: f }))));
    const tbl = el('table', { class: 'alpha' }, el('tr', {}, el('th', { text: 'Lever' }), el('th', { text: 'Setting' }), el('th', { text: '2030 shortfall p10 / p50 / p90, accelerated' }), el('th', { text: 'Default case' })));
    w.sensitivity.forEach(s => tbl.append(el('tr', {}, el('td', { text: s.lever }), el('td', { text: s.setting }), el('td', { text: s.acc.slice(0, 3).map(fmt).join(' / ') }), el('td', { text: s.dft.slice(0, 3).map(fmt).join(' / ') }))));
    c.append(el('h2', { text: 'Sensitivity' }), tbl);
    c.append(el('h2', { text: 'Rocks to Rockets 50 by chain position' }));
    const pos = new Map();
    OBJ.filter(o => o.r2r50).forEach(o => { const k = o.r2r50.position + ' · ' + o.r2r50.position_label; if (!pos.has(k)) pos.set(k, []); pos.get(k).push(o); });
    const g = el('div', { class: 'grid' });
    [...pos.entries()].sort().forEach(([k, os]) => g.append(el('div', { class: 'card' }, el('h4', { text: k }),
      el('div', {}, ...os.map(o => el('button', { type: 'button', class: 'btn small', style: null, onclick: () => select(o.id) }, o.name))))));
    c.append(g);
    c.append(el('p', { class: 'limit', text: w.synthetic_note }));
  };

  // Fixed in-repo reference pages (relative, constant paths; never built from data).
  const REF_PAGES = { viewer: '../reference/tp-mlv-ref/tp-mlv-ref-viewer.html', drawing: '../reference/tp-mlv-ref/tp-mlv-ref-drawing-set.html' };
  const refLink = (k, text) => el('a', { href: REF_PAGES[k], target: '_blank', rel: 'noopener', text });
  function refBox() {
    return el('div', { class: 'toolbar' }, el('span', { class: 'meta' }, 'Reference turbopump (TP-MLV-REF, Merlin 1D class, public draft, company-neutral): ',
      refLink('viewer', 'animated 3D exploded view'), ' · ', refLink('drawing', 'schematic and isometric drawing set'), '. Mapping only: no dimensions, performance or test data.'));
  }
  // ---------- Stress test ----------
  RENDER.stress = c => {
    const S = D.stress;
    const saved = store.get('stress', {});
    const steps = S.steps.map(s => Object.assign({}, s, saved[s.id] || {}));
    head(c, 'Stress test: a Canadian MLV to orbit by ' + S.target.year + ', ' + S.target.canadian_content_pct + '% Canadian content, ESCP-P class payload, zero US.',
      'Choose where each step comes from. The test scores Canadian content, timing and US involvement as you change it. Every default is EV analysis you can overwrite.');
    c.append(refBox());
    const res = el('div', { class: 'kpis' });
    c.append(res);
    const list = el('div', { class: 'list' });
    list.append(el('div', { class: 'step meta' }, el('strong', { text: 'Step' }), el('strong', { text: 'Share %' }), el('strong', { text: 'Canada ready' }), el('strong', { text: 'Source chosen' }), el('strong', { text: 'Status' })));
    const statusCells = {};
    function save(id, patch) { saved[id] = Object.assign(saved[id] || {}, patch); store.set('stress', saved); score(); }
    steps.forEach(s => {
      const sel = el('select', { 'aria-label': 'Source for ' + s.name, onchange: e => { s.default = e.target.value; save(s.id, { default: s.default }); } },
        ...[['canada', 'Canada'], ['middle_power', 'Middle power: ' + (s.middle_power_option && s.middle_power_option !== 'none' ? s.middle_power_option : 'none on record')], ['us', 'United States'], ['gap', 'Gap: no source']]
          .map(([v, t]) => el('option', { value: v, selected: s.default === v, text: t })));
      const share = el('input', { type: 'number', min: 0, max: 100, step: 1, value: s.value_share_pct, 'aria-label': 'Value share of ' + s.name, style: null, oninput: e => { s.value_share_pct = +e.target.value || 0; save(s.id, { value_share_pct: s.value_share_pct }); } });
      const ready = el('input', { type: 'number', min: 2026, max: 2045, step: 1, value: s.canada_ready, 'aria-label': 'Year Canada is ready for ' + s.name, oninput: e => { s.canada_ready = +e.target.value || 2045; save(s.id, { canada_ready: s.canada_ready }); } });
      share.style.width = '64px'; ready.style.width = '70px';
      const st = el('span', { class: 'meta' }); statusCells[s.id] = st;
      const name = el('div', {}, el('a', { href: '#', onclick: e => { e.preventDefault(); const r = (s.refs || []).find(x => BY[x]); if (r) select(r); } }, s.name),
        el('div', { class: 'meta', text: s.canada_basis }), s.us_exposure && s.us_exposure !== 'None recorded' ? el('div', { class: 'meta', text: 'US exposure to remove: ' + s.us_exposure }) : null);
      list.append(el('div', { class: 'step' }, name, share, ready, sel, st));
    });
    c.append(list);
    c.append(el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'btn', onclick: () => { store.set('stress', {}); render(); } }, 'Reset to EV defaults'),
      el('button', { type: 'button', class: 'btn', onclick: () => download(JSON.stringify({ target: S.target, steps }, null, 1), 'pharos-stress-test.json', 'application/json') }, 'Export scenario'),
      el('button', { type: 'button', class: 'btn', onclick: () => go('gantt', { filter: { types: ['milestone', 'funding', 'objective'] }, qi: null }) }, 'Financing gap per objective')));
    c.append(el('p', { class: 'limit', text: S.limit }));
    function score() {
      const tot = steps.reduce((a, s) => a + (+s.value_share_pct || 0), 0) || 1;
      const can = steps.filter(s => s.default === 'canada').reduce((a, s) => a + (+s.value_share_pct || 0), 0) / tot * 100;
      const late = steps.filter(s => s.default === 'canada' && s.canada_ready > S.target.year);
      const us = steps.filter(s => s.default === 'us');
      const gaps = steps.filter(s => s.default === 'gap' || (s.default === 'middle_power' && (!s.middle_power_option || s.middle_power_option === 'none')));
      const verdict = (ok, v, l) => { const k = kpi(v, l); k.querySelector('.v').className = 'v ' + (ok ? 'pass' : 'fail'); return k; };
      res.replaceChildren(
        verdict(can >= S.target.canadian_content_pct, can.toFixed(0) + '%', 'Canadian content (target ' + S.target.canadian_content_pct + '%)'),
        verdict(!late.length, late.length ? late.length + ' late' : 'On time', 'Canadian steps ready by ' + S.target.year),
        verdict(!us.length, us.length ? us.length + ' US' : 'Zero US', 'United States involvement'),
        verdict(!gaps.length, gaps.length ? gaps.length + ' gaps' : 'No gaps', 'Steps with no source'),
        kpi(Math.abs(tot - 100) < .5 ? '100%' : tot + '%', 'value shares add up to'));
      steps.forEach(s => {
        const st = statusCells[s.id];
        const bad = s.default === 'us' ? 'US' : s.default === 'gap' ? 'Gap' : (s.default === 'canada' && s.canada_ready > S.target.year) ? 'Late' : (s.default === 'middle_power' && (!s.middle_power_option || s.middle_power_option === 'none')) ? 'No partner' : '';
        st.textContent = bad || 'Pass'; st.className = bad ? 'fail' : 'pass';
      });
    }
    score();
  };

  // ---------- Alpha engine ----------
  RENDER.alpha = c => {
    const pb = currentPlaybook();
    const key = 'alpha.' + pb.id;
    const a = store.get(key, {});
    head(c, 'Alpha: what better judgment is worth to this customer, in their own terms.',
      'Four measures, each as a range you set, with its basis. The fee under outcome-based pricing is a share of the alpha measured, never a figure invented here. Persona: ' + pb.persona + '.');
    const measures = [['cost', 'Cost avoided', 'for example a supplier lost to a change of control found before contract award'],
      ['time', 'Time saved', 'for example months taken off a qualification or a procurement'],
      ['risk', 'Risk reduced, including credit risk', 'for example a lower probability of a failed delivery, priced as expected loss'],
      ['revenue', 'Revenue and opportunity opened', 'for example a Canadian supplier qualified for a programme it could not reach']];
    const tbl = el('table', { class: 'alpha' }, el('tr', {}, el('th', { text: 'Measure' }), el('th', { text: 'Low, C$M' }), el('th', { text: 'High, C$M' }), el('th', { text: 'Basis (show your work)' })));
    const total = el('div', { class: 'kpis' });
    const inp = (k, ph) => { const i = el('input', { type: 'number', step: 'any', min: 0, placeholder: ph || '', 'aria-label': k }); i.value = a[k] ?? ''; i.addEventListener('input', () => { a[k] = i.value === '' ? null : +i.value; store.set(key, a); calc(); }); return i; };
    measures.forEach(([k, t, hint]) => {
      const basis = el('input', { type: 'text', placeholder: hint, 'aria-label': 'Basis for ' + t }); basis.style.width = '100%'; basis.value = a[k + '_basis'] || '';
      basis.addEventListener('input', () => { a[k + '_basis'] = basis.value; store.set(key, a); });
      tbl.append(el('tr', {}, el('td', { text: t }), el('td', {}, inp(k + '_low')), el('td', {}, inp(k + '_high')), el('td', {}, basis)));
    });
    c.append(tbl, el('h2', { text: 'Outcome-based fee' }), el('div', { class: 'toolbar' }, el('label', {}, 'Share of measured alpha, % ', inp('fee_pct'))), total);
    c.append(el('h2', { text: 'Forward launch capacity: what a 20 to 30 year commitment finances' }));
    const fl = el('div', { class: 'toolbar alpha' }, el('label', {}, 'Launches a year ', inp('fl_rate')), el('label', {}, 'Years ', inp('fl_years')), el('label', {}, 'Price a launch, C$M ', inp('fl_price')));
    const flOut = el('div', { class: 'kpis' });
    c.append(fl, flOut);
    const needs = (R.financing.needs || []).map(n => n.label + ': C$' + fmt(n.low_m) + 'M to C$' + fmt(n.high_m) + 'M (' + (n.evidence || 'S') + ')');
    const cap = BY['bn-capital-to-first-launch'];
    c.append(el('h3', { text: 'Financing gap per objective (EV estimates, tier S)' }), el('ul', {}, ...needs.map(t => el('li', { text: t })), cap ? el('li', { text: 'Capital to first launch: ' + cap.capex }) : null));
    c.append(el('p', { class: 'limit', text: 'Signals of value at risk; analyst-judgment ranges; as at ' + R.as_of + '; not a determination. Inputs stay in this browser.' }));
    function calc() {
      let lo = 0, hi = 0, n = 0;
      measures.forEach(([k]) => { if (a[k + '_low'] != null) { lo += a[k + '_low']; n++; } if (a[k + '_high'] != null) hi += a[k + '_high']; });
      const f = a.fee_pct;
      total.replaceChildren(kpi(n ? 'C$' + fmt(lo) + 'M to C$' + fmt(hi) + 'M' : 'Not yet sized', 'customer alpha, sum of measures set'),
        kpi(n && f != null ? 'C$' + fmt(lo * f / 100) + 'M to C$' + fmt(hi * f / 100) + 'M' : 'Set a share', 'outcome-based fee'));
      const commit = (a.fl_rate || 0) * (a.fl_years || 0) * (a.fl_price || 0);
      flOut.replaceChildren(kpi(commit ? 'C$' + fmt(commit) + 'M' : 'Set the three inputs', 'forward commitment, total'),
        kpi(commit && a.fl_years ? 'C$' + fmt(commit / a.fl_years) + 'M' : '–', 'a year, the anchor for plant and vehicle finance'));
    }
    calc();
  };

  // ---------- Playbooks ----------
  RENDER.playbooks = c => {
    head(c, 'Playbooks are use cases, not lock-in.', 'Copy any playbook, change its questions, or start blank. Your playbooks are saved in this browser and can be exported and shared as a file.');
    const file = el('input', { type: 'file', accept: 'application/json,.json', class: 'sr', 'aria-label': 'Import playbook file' });
    file.addEventListener('change', async () => {
      const f = file.files[0]; if (!f || f.size > 200000) return;
      try {
        const p = JSON.parse(await f.text());
        const clean = sanitisePlaybook(p);
        if (!clean) throw new Error('bad');
        const custom = store.get('custom', []); custom.push(clean); store.set('custom', custom); state.playbook = clean.id; store.set('playbook', clean.id); render();
      } catch (_) { alert('That file is not a PHAROS playbook.'); }
    });
    c.append(el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'btn primary', onclick: () => editPlaybook({ title: 'My playbook', persona: '', summary: '', questions: [] }) }, 'New playbook'),
      el('button', { type: 'button', class: 'btn', onclick: () => file.click() }, 'Import from file'), file));
    const g = el('div', { class: 'grid' });
    allPlaybooks().forEach(p => {
      const custom = p.builtin === false;
      g.append(el('div', { class: 'card' }, el('h4', { text: p.title }), el('div', { class: 'meta', text: (p.persona ? p.persona + ' · ' : '') + p.questions.length + ' questions' }),
        el('p', { class: 'meta', text: p.summary || '' }),
        el('div', { class: 'toolbar' },
          el('button', { type: 'button', class: 'btn small primary', onclick: () => { state.playbook = p.id; store.set('playbook', p.id); go('brief', { filter: null, qi: null }); renderPlaybookPicker(); } }, 'Use'),
          el('button', { type: 'button', class: 'btn small', onclick: () => editPlaybook(p) }, custom ? 'Edit' : 'Copy and edit'),
          el('button', { type: 'button', class: 'btn small', onclick: () => download(JSON.stringify(p, null, 1), 'playbook-' + p.id + '.json', 'application/json') }, 'Export'),
          custom ? el('button', { type: 'button', class: 'btn small', onclick: () => { store.set('custom', store.get('custom', []).filter(x => x.id !== p.id)); if (state.playbook === p.id) state.playbook = 'blank'; renderPlaybookPicker(); render(); } }, 'Delete') : null)));
    });
    c.append(g);
  };
  const VIEW_KEYS = new Set(VIEWS.map(v => v[0]));
  function sanitisePlaybook(p) {
    if (!p || typeof p !== 'object' || !Array.isArray(p.questions)) return null;
    const s = v => String(v == null ? '' : v).slice(0, 400);
    return { id: 'custom-' + Date.now().toString(36), builtin: false, title: s(p.title) || 'Imported playbook', persona: s(p.persona), summary: s(p.summary),
      questions: p.questions.slice(0, 20).map(q => ({ q: s(q.q), view: VIEW_KEYS.has(q.view) ? q.view : 'registry', filter: q.filter && typeof q.filter === 'object' ? JSON.parse(JSON.stringify(q.filter)) : null, group_by: q.group_by ? s(q.group_by) : null })) };
  }
  function editPlaybook(p) {
    const custom = p.builtin === false;
    const dlg = el('div', { class: 'dlg', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Edit playbook' });
    const title = el('input', { type: 'text', 'aria-label': 'Title' }); title.value = custom ? p.title : p.title + ' (my copy)';
    const persona = el('input', { type: 'text', 'aria-label': 'Who it is for' }); persona.value = p.persona || '';
    const qs = el('textarea', { rows: 8, 'aria-label': 'Questions' });
    qs.value = p.questions.map(q => q.view + ' | ' + q.q).join('\n');
    const close = () => dlg.remove();
    dlg.append(el('div', {}, el('h2', { text: custom ? 'Edit playbook' : 'Copy and edit playbook' }),
      el('label', {}, 'Title', title), el('label', {}, 'Who it is for', persona),
      el('label', {}, 'Questions, one a line, as "view | question". Views: ' + VIEWS.map(v => v[0]).join(', '), qs),
      el('div', { class: 'toolbar' },
        el('button', { type: 'button', class: 'btn primary', onclick: () => {
          const questions = qs.value.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
            const m = /^([a-z]+)\s*\|\s*(.+)$/.exec(l); const old = p.questions.find(q => q.q === (m ? m[2] : l));
            return { q: m ? m[2] : l, view: m && VIEW_KEYS.has(m[1]) ? m[1] : 'registry', filter: old ? old.filter || null : null, group_by: old ? old.group_by || null : null };
          });
          const next = sanitisePlaybook({ title: title.value, persona: persona.value, summary: p.summary, questions });
          const list = store.get('custom', []).filter(x => x.id !== p.id);
          if (custom) next.id = p.id;
          list.push(next); store.set('custom', list); state.playbook = next.id; store.set('playbook', next.id); close(); renderPlaybookPicker(); go('brief', { filter: null, qi: null });
        } }, 'Save'),
        el('button', { type: 'button', class: 'btn', onclick: close }, 'Cancel'))));
    dlg.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.body.append(dlg); title.focus();
  }

  // ---------- Method ----------
  RENDER.method = c => {
    head(c, 'Legible evidence: every record shows its source, its grade and the moment it holds true, so it can be measured, evaluated and learned from.', R.ruling);
    const kv = el('dl', { class: 'kv' });
    Object.entries(R.layers).forEach(([k, v]) => kv.append(el('dt', {}, el('span', { class: 'chip ' + k, text: k.replace('-', ' ') })), el('dd', { text: v })));
    c.append(el('h2', { text: 'Layers' }), kv);
    c.append(el('h2', { text: 'Evidence grades' }), el('ul', {}, ...[['confirmed', 'a primary source supports it'], ['reported', 'a secondary source reports it'], ['inferred', 'Element Ventures infers it from other evidence'], ['speculative', 'a search lead or scenario, low likelihood'], ['unrated', 'no grade yet: treat as To verify']].map(([g, t]) => el('li', {}, el('strong', { text: g }), ': ' + t))));
    c.append(el('h2', { text: 'Not in this release, and why' }), el('ul', {},
      el('li', { text: 'Propulsion technical data (design, materials, process, test or performance): export-controlled. This project maps who supplies what, not how things are made.' }),
      el('li', { text: 'Pre-filing patent material and co-owned venture files: publishing would destroy novelty or breach co-owners\' rights.' }),
      el('li', { text: 'Privileged legal drafts, credentials and personal contact details.' }),
      el('li', { text: 'OEC figures: its terms do not allow redistribution. PHAROS links to OEC pages instead.' })));
    c.append(el('h2', { text: 'Language' }), el('p', { text: 'Jurisdiction of ownership and control, never residency. Status words Built, In build, Planned, dated. Ranges, grades and probabilities, never certainty. Every figure carries its tier and date; "To verify" marks a gap.' }));
    c.append(el('h2', { text: 'Licence and correction' }), el('p', {}, 'Code under Apache-2.0. Each record keeps the licence of its source. To correct a record, open an issue in ', link('https://github.com/Element-Ventures-Canada-Ltd/pharos-alpha/issues', 'the repository'), '.'));
  };

  // ---------- boot ----------
  document.getElementById('stamp').textContent = 'PHAROS Open 1.0 · registry ' + R.contract + ' · ' + OBJ.length + ' records · data as of ' + R.as_of;
  document.getElementById('playbook').addEventListener('change', e => { state.playbook = e.target.value; store.set('playbook', state.playbook); go('brief', { filter: null, qi: null }); });
  let tmr = 0;
  document.getElementById('search').addEventListener('input', e => { clearTimeout(tmr); tmr = setTimeout(() => { state.search = e.target.value.trim(); if (!['registry', 'graph', 'gantt', 'control', 'deps'].includes(state.view)) state.view = 'registry'; render(); }, 180); });
  document.querySelectorAll('[data-layer]').forEach(cb => cb.addEventListener('change', () => { cb.checked ? state.layers.add(cb.dataset.layer) : state.layers.delete(cb.dataset.layer); render(); }));
  const h = decodeURIComponent(location.hash.slice(1)).split('/');
  if (VIEW_KEYS.has(h[0])) state.view = h[0];
  if (h[1] && BY[h[1]]) state.sel = h[1];
  renderPlaybookPicker();
  render();
})();
