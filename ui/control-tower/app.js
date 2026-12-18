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
    bottleneck: '#B4541A', intervention: '#1F8A5B', jurisdiction: '#3E4A52', product_family: '#3E4A52', data_source: '#5E676D', card: '#B3B3B3', risk_card: '#7B2232', mission_area: '#051C2C' };

  // ---------- Build/Partner/Buy readings and Annex B tags ----------
  // An analyst reading on the record wins. Otherwise a rule reads it from ownership and control, and says so.
  // Annex B: the 13 risk categories of DND RFI W6381-26-0024 (names shortened). Tags come from stated rules on the
  // registry's own facts; they are a starting point for an analyst, not a finding.
  const BPB_COLOUR = { Build: '#2251FF', Partner: '#00A9F4', Buy: '#A8823C', Gap: '#7B2232', 'Not determined': '#C3C8CC', 'Not applicable': '#E6E3DC' };
  const ANNEX_B = { 1: 'Foreign ownership, control or influence', 2: 'Political and regulatory', 3: 'Manufacturing and supply', 4: 'Technology and cybersecurity',
    5: 'Infrastructure', 6: 'Planning', 7: 'Transportation', 8: 'Human capital', 9: 'Environmental', 10: 'Compliance', 11: 'Economic', 12: 'Financial', 13: 'Quality' };
  const ANNEX_COLOUR = { 1: '#7B2232', 2: '#051C2C', 3: '#B4541A', 8: '#00A9F4', 10: '#A8823C', 12: '#2251FF', none: '#D5D8DB' };
  const ORG_TYPES = new Set(['organisation', 'company']);
  // Exporting economies from the trade layer are stored as organisations (x-ISO3); they are countries, not firms.
  const isEconomy = o => o.id.startsWith('x-') && (o.clusters || []).includes('Global trade');
  const isOrg = o => ORG_TYPES.has(o.type) && !isEconomy(o);
  const suppliersOf = id => (ADJ[id] || []).filter(n => n.dir === 'in' && (n.kind === 'supplies' || n.kind === 'input_to') && BY[n.id] && isOrg(BY[n.id])).map(n => n.id);
  const BPB_MEMO = Object.create(null);
  function bpb(o) {
    if (BPB_MEMO[o.id]) return BPB_MEMO[o.id];
    let r;
    const m = /^(build|partner|buy)/i.exec(o.reading || '');
    if (m) r = { v: m[1][0].toUpperCase() + m[1].slice(1).toLowerCase(), basis: 'EV analyst reading: ' + o.reading };
    else if (isEconomy(o)) r = { v: 'Not applicable', basis: 'An exporting economy in the trade layer, not a firm.' };
    else if (isOrg(o)) {
      const b = bloc(o.jurisdiction);
      r = b === 'canada' ? { v: 'Build', basis: 'Rule: ownership and control in Canada, so the capability can be built at home.' }
        : b === 'middle' ? { v: 'Partner', basis: 'Rule: control in a middle-power partner (' + o.jurisdiction + '), so partner.' }
        : b === 'unknown' ? { v: 'Not determined', basis: 'Rule: ownership and control not yet determined on the record.' }
        : { v: 'Buy', basis: 'Rule: control outside Canada and its middle-power partners (' + o.jurisdiction + '), so buy, with exposure.' };
    } else if (o.type === 'search_frame') r = { v: 'Gap', basis: 'Rule: no supplier identified for this slot.' };
    else if (['input', 'subsystem', 'product_family', 'bottleneck'].includes(o.type)) {
      const vs = suppliersOf(o.id).map(id => bpb(BY[id]).v);
      // Exporting economies count as sources for traded inputs, read by where they sit.
      (ADJ[o.id] || []).forEach(n => { const e0 = BY[n.id]; if (n.dir === 'in' && e0 && isEconomy(e0)) { const b = bloc(e0.name); vs.push(b === 'canada' ? 'Build' : b === 'middle' ? 'Partner' : 'Buy'); } });
      r = !vs.length ? { v: 'Gap', basis: 'Rule: no supplier on record.' }
        : vs.includes('Build') ? { v: 'Build', basis: 'Rule: at least one Canadian source on record (' + vs.length + ' sources).' }
        : vs.includes('Partner') ? { v: 'Partner', basis: 'Rule: the best source on record is a middle-power partner.' }
        : vs.includes('Buy') ? { v: 'Buy', basis: 'Rule: every determined source sits outside Canada and its partners.' }
        : { v: 'Not determined', basis: 'Rule: suppliers on record, control not yet determined.' };
    } else r = { v: 'Not applicable', basis: 'Build/Partner/Buy reads capabilities, not agencies, people or plans.' };
    return (BPB_MEMO[o.id] = r);
  }
  const RISKED = new Set(R.links.filter(l => l.kind === 'risk_for').map(l => l.to));
  const ANNEX_MEMO = Object.create(null);
  function annexB(o) {
    if (ANNEX_MEMO[o.id]) return ANNEX_MEMO[o.id];
    const tags = [];
    const add = (c, why) => { if (!tags.some(x => x.c === c)) tags.push({ c, name: ANNEX_B[c], why }); };
    const b = bloc(o.jurisdiction);
    if (isOrg(o) && ['us', 'concern', 'other', 'middle'].includes(b)) add(1, 'controlled from ' + o.jurisdiction);
    if (isOrg(o) && b === 'us') add(10, 'US export-control flow-down (ITAR, EAR) can reach its output');
    if (RISKED.has(o.id)) { add(10, 'EV risk cards on record'); add(2, 'EV risk cards on record'); }
    if (o.type === 'search_frame') add(3, 'no supplier identified');
    if (['input', 'subsystem', 'bottleneck'].includes(o.type) && suppliersOf(o.id).length <= 1) add(3, suppliersOf(o.id).length ? 'single supplier on record' : 'no supplier on record');
    if (isOrg(o) && (ADJ[o.id] || []).some(n => n.dir === 'out' && n.kind === 'supplies' && suppliersOf(n.id).length === 1)) add(3, 'sole supplier of a record downstream');
    if (['role', 'indicator'].includes(o.type) || (o.clusters || []).some(c => /workforce/i.test(c))) add(8, 'workforce record');
    if (['fund', 'funding'].includes(o.type) || (ADJ[o.id] || []).some(n => n.kind === 'funds')) add(12, 'funding link on record');
    if (['government', 'policy', 'agreement', 'programme', 'multilateral'].includes(o.type)) add(2, 'government, policy or agreement record');
    return (ANNEX_MEMO[o.id] = tags);
  }

  // ---------- state ----------
  const BUILTIN = D.playbooks;
  const state = {
    view: 'graph', playbook: store.get('playbook', 'government-buyer'), qi: null, filter: null, groupBy: null,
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
    mandate: 'M12 2l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L3 9l6-1z',
    graph: 'M6 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M18 7m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M8 7l8 0M7 8l4 8M17 9l-4 7',
    registry: 'M4 5h16v4H4zM4 11h16v4H4zM4 17h16v3H4z',
    gantt: 'M3 5h8M6 10h10M10 15h9M3 20h18M3 3v18',
    plan: 'M3 19h18M5 15l4-6 4 3 6-7M5 15a1.5 1.5 0 1 0 .01 0M9 9a1.5 1.5 0 1 0 .01 0M13 12a1.5 1.5 0 1 0 .01 0M19 5a1.5 1.5 0 1 0 .01 0',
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
  const VIEWS = [['brief', 'Brief'], ['graph', 'Galaxy'], ['mandate', 'Mandate'], ['registry', 'Registry'], ['plan', 'Time graph'], ['gantt', 'Gantt'], ['control', 'Control'],
    ['chain', 'Chain'], ['deps', 'Dependencies'], ['trade', 'Trade'], ['workforce', 'Workforce'], ['stress', 'Stress test'], ['alpha', 'Alpha'],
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
      const rd = bpb(o);
      if (rd.v !== 'Not applicable') add('Build / Partner / Buy', rd.v + '. ' + rd.basis);
      const ab = annexB(o);
      if (ab.length) add('Annex B risk categories (rule tags)', ab.map(x => x.c + ' ' + x.name + ' (' + x.why + ')'));
      add('Capex', o.capex);
      add('Value', o.value_note);
      if (o.r2r50) add('Rocks to Rockets 50', o.r2r50.position_label + ' · ' + o.r2r50.groups.join(', '));
      if (o.r2r50 && o.r2r50.modelled_engineer_gap_2030) add('Modelled 2030 gap', 'p50 ' + fmt(o.r2r50.modelled_engineer_gap_2030.p50) + ', p90 ' + fmt(o.r2r50.modelled_engineer_gap_2030.p90) + ' (tier S)');
      if (o.stakeholder) add('Stakeholder', [o.stakeholder.role, 'influence ' + o.stakeholder.influence, 'interest ' + o.stakeholder.interest].filter(Boolean).join(' · '));
      add('Due', o.due);
      add('As of', o.as_of);
      add('Clusters', o.clusters);
      kids.push(kv);
      kids.push(el('h3', { text: 'Sources' }));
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
  const GROUPS = [
    ['Companies and suppliers', ['organisation', 'company']],
    ['Subsystems and chokepoints', ['subsystem', 'bottleneck', 'intervention', 'milestone', 'risk_card', 'card', 'search_frame']],
    ['Traded inputs', ['input', 'product_family', 'data_source']],
    ['Government and policy', ['government', 'official', 'multilateral', 'programme', 'policy', 'objective', 'mission_area']],
    ['Capital and partners', ['fund', 'funding', 'middle_power', 'agreement']],
    ['Workforce', ['role', 'indicator']],
    ['Exporting economies', ['jurisdiction']],
  ];
  const GROUP_OF = Object.create(null);
  GROUPS.forEach(([, ts], i) => ts.forEach(x => { GROUP_OF[x] = i; }));
  const COLOUR_MODES = {
    bpb: { label: 'Build / Partner / Buy', of: o => { const v = bpb(o).v; return { key: v, colour: BPB_COLOUR[v] }; }, order: ['Build', 'Partner', 'Buy', 'Gap', 'Not determined', 'Not applicable'] },
    control: { label: 'Ownership and control', of: o => { const b = bloc(o.jurisdiction); return { key: BLOC_NAME[b], colour: BLOC_COLOUR[b] }; }, order: Object.values(BLOC_NAME) },
    annex: { label: 'Annex B risk category', of: o => { const a = annexB(o)[0]; return a ? { key: a.c + ' ' + a.name, colour: ANNEX_COLOUR[a.c] || '#5E676D' } : { key: 'No rule tag', colour: ANNEX_COLOUR.none }; }, order: null },
    type: { label: 'Object type', of: o => ({ key: (o.type || '').replace(/_/g, ' '), colour: TYPE_COLOUR[o.type] || '#B3B3B3' }), order: null },
  };
  RENDER.graph = c => {
    const mode = COLOUR_MODES[store.get('graph.colour', 'bpb')] ? store.get('graph.colour', 'bpb') : 'bpb';
    const withPeople = store.get('graph.people', false);
    let rows = filtered();
    if (!withPeople && !state.filter && !state.search) rows = rows.filter(o => o.type !== 'official');
    const ids = new Set(rows.map(o => o.id));
    const orgs = rows.filter(o => isOrg(o));
    const cnt = v => orgs.filter(o => bpb(o).v === v).length;
    const pct = v => orgs.length ? Math.round(100 * cnt(v) / orgs.length) : 0;
    // Headline in the FT manner: the finding first, the chart second.
    const headline = orgs.length
      ? `Of ${fmt(orgs.length)} companies and suppliers mapped, ${pct('Build')}% are under Canadian control and ${pct('Buy')}% sit outside Canada and its partners; ${pct('Not determined')}% are not yet determined.`
      : 'The galaxy of the Canadian space and dual-use industrial base.';
    head(c, headline, 'Every record in the ontology, grouped into continents like an atlas of products. Links are supply, ownership, funding and office. Hover to trace a neighbourhood, click for the evidence, scroll to zoom, drag to pan.');
    filterNote(c);
    const modeSel = el('select', { 'aria-label': 'Colour by', onchange: e => { store.set('graph.colour', e.target.value); render(); } },
      ...Object.entries(COLOUR_MODES).map(([k, m]) => el('option', { value: k, selected: k === mode, text: m.label })));
    const findBox = el('input', { type: 'search', placeholder: 'Find in galaxy', 'aria-label': 'Find a record in the galaxy', class: 'find' });
    c.append(el('div', { class: 'toolbar' }, el('span', { class: 'meta', text: 'Colour by' }), modeSel, findBox,
      el('button', { type: 'button', class: 'btn small', onclick: () => GRAPH && GRAPH.reset() }, 'Fit'),
      !state.filter && !state.search ? el('label', { class: 'meta' }, (() => { const cb = el('input', { type: 'checkbox', checked: withPeople }); cb.addEventListener('change', () => { store.set('graph.people', cb.checked); render(); }); return cb; })(), ' Include people in office') : null,
      el('span', { class: 'meta', text: fmt(rows.length) + ' records' })));
    const wrap = el('div', { class: 'galaxy' });
    const cv = el('canvas', { 'aria-label': 'Galaxy of ' + rows.length + ' records; the Registry view lists them', role: 'img' });
    const tip = el('div', { class: 'tip', hidden: true });
    // Legend with counts; click a category to light it up.
    const M = COLOUR_MODES[mode];
    const counts = new Map(); rows.forEach(o => { const k = M.of(o); const e0 = counts.get(k.key) || { n: 0, colour: k.colour }; e0.n++; counts.set(k.key, e0); });
    const keys = (M.order || [...counts.keys()].sort((a, b) => counts.get(b).n - counts.get(a).n)).filter(k => counts.has(k));
    let lit = null;
    const legend = el('div', { class: 'glegend', role: 'group', 'aria-label': M.label });
    legend.append(el('div', { class: 'gl-title', text: M.label }));
    keys.slice(0, 14).forEach(k => {
      const b = el('button', { type: 'button', class: 'gl-item', 'aria-pressed': 'false' }, el('i', {}), el('span', { text: k }), el('b', { text: fmt(counts.get(k).n) }));
      b.querySelector('i').style.background = counts.get(k).colour;
      b.addEventListener('click', () => {
        const on = b.getAttribute('aria-pressed') !== 'true';
        legend.querySelectorAll('.gl-item').forEach(x => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', String(on));
        lit = on ? new Set(rows.filter(o => M.of(o).key === k).map(o => o.id)) : null;
        GRAPH && GRAPH.draw();
      });
      legend.append(b);
    });
    legend.append(el('div', { class: 'gl-note', text: mode === 'bpb' ? 'Rule readings unless an analyst reading is on the record; see each record.' : mode === 'annex' ? 'Primary rule tag per record, DND RFI W6381-26-0024 Annex B categories.' : '' }));
    wrap.append(cv, legend, tip);
    c.append(wrap);
    c.append(el('p', { class: 'source', text: 'Source: PHAROS Open registry (' + fmt(OBJ.length) + ' records, as at ' + R.as_of + '), public record and EV analysis. Build/Partner/Buy and Annex B tags are readings, not determinations.' }));
    if (!rows.length) { c.append(el('p', { class: 'empty', text: 'No records match.' })); return; }
    const index = Object.create(null); rows.forEach((o, i) => { index[o.id] = i; });
    const deg = o => (ADJ[o.id] || []).filter(n => ids.has(n.id)).length;
    const ranked = rows.slice().sort((a, b) => deg(b) - deg(a));
    const rank = Object.create(null); ranked.forEach((o, i) => { rank[o.id] = i; });
    const nodes = rows.map(o => { const k = M.of(o); return { id: o.id, name: o.name, group: isEconomy(o) ? GROUPS.length - 1 : GROUP_OF[o.type] != null ? GROUP_OF[o.type] : 1, r: Math.min(14, 2.2 + Math.sqrt(deg(o)) * 1.2), colour: k.colour,
      ring: (o.tags || []).includes('R2R50') ? '#051C2C' : null, labelRank: rank[o.id] }; });
    const links = [];
    R.links.forEach(l => { if (index[l.from] != null && index[l.to] != null && l.from !== l.to) links.push({ s: index[l.from], t: index[l.to] }); });
    GRAPH = window.PHAROS_VIZ.galaxy(cv, {
      nodes, links, groups: GROUPS.map(([name]) => ({ name })),
      selected: () => state.sel, highlight: () => lit,
      onSelect: id => select(id),
      onHover: (id, e) => {
        if (!id) { tip.hidden = true; return; }
        const o = BY[id]; const r = wrap.getBoundingClientRect();
        tip.replaceChildren(el('strong', { text: o.name }), el('span', { text: (o.type || '').replace(/_/g, ' ') + ' · ' + bpb(o).v + ' · ' + (o.jurisdiction || 'control not determined') }));
        tip.hidden = false; tip.style.left = Math.min(r.width - 240, e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top + 14) + 'px';
      },
    });
    findBox.addEventListener('input', () => {
      const q = findBox.value.trim().toLowerCase();
      lit = q.length > 1 ? new Set(rows.filter(o => o.name.toLowerCase().includes(q)).map(o => o.id)) : null;
      if (lit && lit.size === 1) GRAPH.focus([...lit][0]);
      GRAPH.draw();
    });
    if (state.sel && index[state.sel] != null) setTimeout(() => GRAPH && GRAPH.focus(state.sel), 1600);
  };
  const UP_KINDS = new Set(['supplies', 'input_to', 'funds']);
  function upstream(id) {
    const out = [];
    (ADJ[id] || []).forEach(n => { if (n.dir === 'in' && UP_KINDS.has(n.kind)) out.push(n.id); if (n.dir === 'out' && n.kind === 'owns' && BY[n.id] && BY[n.id].type === 'subsystem') out.push(n.id); });
    return [...new Set(out)].filter(x => BY[x] && state.layers.has(BY[x].layer));
  }
  RENDER.deps = c => {
    const targets = OBJ.filter(o => ['company', 'subsystem', 'organisation', 'objective'].includes(o.type) && upstream(o.id).length).sort((a, b) => a.name.localeCompare(b.name));
    let tid = store.get('deps.target', 'crc'); if (!BY[tid] || !upstream(tid).length) tid = targets[0] && targets[0].id;
    head(c, 'Dependencies: find them before they find you.', 'Walks the supply lattice upstream from any target, tier 1 to tier 4, and flags single sources, control outside Canada and its middle-power partners, undetermined control and thin evidence. Each flag is dated today so the Ratchet can score it against what happens next.');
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
    const ss = flags.filter(x => x.flags.some(y => y.startsWith('Single'))).length;
    c.append(el('p', { class: 'lede', text: `${BY[tid].name} rests on ${fmt(tiers[1].length + tiers[2].length + tiers[3].length + tiers[4].length)} upstream records across four tiers (${[1, 2, 3, 4].map(t => fmt(tiers[t].length)).join(' / ')}). ${fmt(ss)} are single sources.` }));
    // The knowledge graph: target at the centre, tiers 1 to 4 as rings, each supplier drawn on the branch it feeds.
    const serious = new Set(flags.filter(x => x.flags.some(y => /^(US ownership|Country of concern|Single source|Supplier not identified)/.test(y))).map(x => x.id));
    const items = [];
    for (let t = 1; t <= 4; t++) tiers[t].forEach(({ id, via }) => {
      const o = BY[id]; const b = bloc(o.jurisdiction);
      const colour = isOrg(o) ? BLOC_COLOUR[b] : BPB_COLOUR[bpb(o).v] || '#B3B3B3';
      items.push({ id, via, tier: t, name: o.name, colour, colourKey: isOrg(o) ? b : 'z' + o.type, flagged: serious.has(id) });
    });
    const gw = el('div', { class: 'depgraph' });
    const svg = sv('svg', { role: 'img', 'aria-label': 'Dependency graph for ' + BY[tid].name + ': ' + items.length + ' upstream records over four tiers' });
    const dl = el('div', { class: 'glegend static' }, el('div', { class: 'gl-title', text: 'Suppliers: ownership and control' }),
      ...['canada', 'middle', 'us', 'concern', 'other', 'unknown'].map(b => { const it = el('div', { class: 'gl-item' }, el('i', {}), el('span', { text: BLOC_NAME[b] })); it.querySelector('i').style.background = BLOC_COLOUR[b]; return it; }),
      el('div', { class: 'gl-title', text: 'Parts and inputs: Build / Partner / Buy' }),
      ...['Build', 'Partner', 'Buy', 'Gap'].map(v => { const it = el('div', { class: 'gl-item' }, el('i', {}), el('span', { text: v })); it.querySelector('i').style.background = BPB_COLOUR[v]; return it; }),
      (() => { const it = el('div', { class: 'gl-item' }, el('i', { class: 'ring' }), el('span', { text: 'Flagged: US or concern control, single source, no supplier' })); return it; })(),
      el('div', { class: 'gl-note', text: 'Hover traces a path to the target. Click for evidence; double-click to make it the target.' }));
    gw.append(svg, dl);
    c.append(gw);
    window.PHAROS_VIZ.radial(svg, { root: { id: tid, name: BY[tid].name }, items, onSelect: id => select(id),
      onRecentre: id => { if (upstream(id).length) { store.set('deps.target', id); render(); } else select(id); } });
    c.append(el('p', { class: 'source', text: 'Source: PHAROS Open registry, supply, input and funding links, as at ' + R.as_of + '. Flags are signals, not determinations; each is stamped with the date it was raised.' }));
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
  // ---------- Mandate: 3 CSD mission areas, principles and the people who decide ----------
  RENDER.mandate = c => {
    head(c, 'Sense, decide, act: where Canada can manoeuvre in space on its own, and where it cannot yet.',
      'The 3 Canadian Space Division mission areas with every public programme on record, the principles leaders have stated, and the stakeholders who decide. The principles are stated aims to test against the registry, not conclusions.');
    // Principles as sourced quotations, one line each.
    const pr = ['pr-sovereign-launch', 'pr-sovereign-manoeuvre', 'fact-move-it-left'].map(id => BY[id]).filter(Boolean);
    const qs = el('div', { class: 'quotes' });
    pr.forEach(o => qs.append(el('blockquote', { tabindex: '0', onclick: () => select(o.id), onkeydown: e => { if (e.key === 'Enter') select(o.id); } },
      el('span', { class: 'qk', text: o.name }), el('span', { text: o.description.split(' In plain words')[0] }))));
    c.append(qs);
    // The loop map.
    const areas = OBJ.filter(o => o.type === 'mission_area');
    const W = 980, H = 560, cols = { sense: 330, decide: 590, act: 925 };
    const svg = sv('svg', { class: 'svgchart mandate', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Mission areas by sense, decide and act, with programmes on record' });
    svg.append(sv('defs', {}, sv('marker', { id: 'arr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, sv('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#8FB0FF' }))));
    [['sense', 'SENSE', 'See space and Earth'], ['decide', 'DECIDE', 'Inform commanders, choose'], ['act', 'ACT', 'Protect and move satellites']].forEach(([k, lab, sub]) => {
      svg.append(sv('text', { x: cols[k], y: 26, 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 13, fill: '#051C2C', 'letter-spacing': '0.14em' }, lab),
        sv('text', { x: cols[k], y: 44, 'text-anchor': 'middle', 'font-size': 11, fill: '#5E676D' }, sub));
    });
    svg.append(sv('path', { d: `M${cols.sense + 120},34 L${cols.decide - 120},34`, stroke: '#8FB0FF', 'stroke-width': 1.5, fill: 'none', 'marker-end': 'url(#arr)' }),
      sv('path', { d: `M${cols.decide + 120},34 L${cols.act - 120},34`, stroke: '#8FB0FF', 'stroke-width': 1.5, fill: 'none', 'marker-end': 'url(#arr)' }));
    const byLoop = { sense: [], decide: [], act: [] }; let launch = null;
    areas.forEach(a => { if (a.loop === 'launch') launch = a; else if (byLoop[a.loop]) byLoop[a.loop].push(a); });
    const progsOf = id => (ADJ[id] || []).filter(n => n.dir === 'in' && n.kind === 'serves_mission_area' && BY[n.id]).map(n => BY[n.id]);
    const SHORT = { 'ma-satcom': ['SATCOM', 'and PNT'], 'ma-isr': ['SPACE-BASED', 'ISR'], 'ma-sda': ['SPACE DOMAIN', 'AWARENESS'], 'ma-space-control': ['SPACE', 'CONTROL'] };
    const layer1 = sv('g'), layer2 = sv('g');
    Object.entries(byLoop).forEach(([k, list]) => {
      const x = cols[k]; const slot = (H - 190) / Math.max(1, list.length);
      list.forEach((a, i) => {
        const y = 70 + slot * i + slot / 2;
        const ps = progsOf(a.id); const empty = !ps.length;
        const g = sv('g', { tabindex: 0, role: 'button', 'aria-label': a.name });
        g.addEventListener('click', () => select(a.id));
        const lab = SHORT[a.id] || [a.name, ''];
        g.append(sv('circle', { cx: x, cy: y, r: 42, fill: empty ? '#FFFFFF' : '#051C2C', stroke: empty ? '#7B2232' : '#051C2C', 'stroke-width': 2, 'stroke-dasharray': empty ? '4 4' : null }),
          sv('text', { x, y: y - 2, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, 'letter-spacing': '0.04em', fill: empty ? '#7B2232' : '#FFFFFF' }, lab[0]),
          sv('text', { x, y: y + 12, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, 'letter-spacing': '0.04em', fill: empty ? '#7B2232' : '#FFFFFF' }, lab[1]));
        if (empty) g.append(sv('text', { x, y: y + 60, 'text-anchor': 'middle', 'font-size': 11, fill: '#7B2232' }, 'No public programme on record'));
        layer2.append(g);
        // Programmes in a column beside their area: left for Sense, right otherwise.
        const left = k === 'sense', px = x + (left ? -120 : 120), step = 24;
        ps.forEach((p, j) => {
          const py = y + (j - (ps.length - 1) / 2) * step;
          layer1.append(sv('path', { d: `M${x},${y} C${x + (left ? -70 : 70)},${y} ${px + (left ? 40 : -40)},${py} ${px},${py}`, stroke: '#B9B1A2', 'stroke-width': 1, fill: 'none' }));
          const pg = sv('g', { tabindex: 0, role: 'button', 'aria-label': p.name });
          pg.addEventListener('click', () => select(p.id));
          pg.append(sv('circle', { cx: px, cy: py, r: 6, fill: '#2251FF', stroke: '#FFFFFF', 'stroke-width': 1.5 }),
            sv('text', { x: px + (left ? -10 : 10), y: py + 4, 'text-anchor': left ? 'end' : 'start', 'font-size': 11, fill: '#1A1C1B', stroke: '#FFFFFF', 'stroke-width': 3, 'paint-order': 'stroke' }, p.name.split(' (')[0].slice(0, 30)));
          layer2.append(pg);
        });
      });
    });
    svg.append(layer1, layer2);
    if (launch) {
      const y = H - 46;
      const g = sv('g', { tabindex: 0, role: 'button', 'aria-label': launch.name });
      g.addEventListener('click', () => select(launch.id));
      g.append(sv('rect', { x: 40, y: y - 22, width: W - 80, height: 44, rx: 4, fill: '#F4F2ED', stroke: '#A8823C', 'stroke-width': 1.2 }),
        sv('text', { x: W / 2, y: y - 3, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#051C2C', 'letter-spacing': '0.1em' }, 'GETTING TO ORBIT: EVERY MISSION AREA NEEDS A WAY TO LAUNCH A REPLACEMENT'),
        sv('text', { x: W / 2, y: y + 14, 'text-anchor': 'middle', 'font-size': 11, fill: '#5E676D' }, 'Open the Stress test for the 2030 Canadian launch vehicle, or Dependencies for what it rests on'));
      svg.append(g);
      ['sense', 'decide', 'act'].forEach(k => svg.append(sv('path', { d: `M${cols[k]},${H - 132} L${cols[k]},${H - 70}`, stroke: '#A8823C', 'stroke-width': 1, 'stroke-dasharray': '2 3' })));
    }
    c.append(svg);
    c.append(el('p', { class: 'source', text: 'Source: Royal Canadian Air Force, Space capabilities and 3 Canadian Space Division pages; DND Defence Capabilities Blueprint; DIA and CSA contract releases. Each programme record carries its own link. As at ' + R.as_of + '.' }));

    // Power and interest, drawn as a field rather than a table.
    c.append(el('h2', { text: 'Who decides: influence and interest of ' + OBJ.filter(o => o.stakeholder).length + ' stakeholders' }));
    c.append(el('p', { class: 'gov', text: 'EV reading of each stakeholder\u2019s influence over the outcome and interest in it (low to high). Size shows how connected each one is in the registry. Click one for its role, signal and sources.' }));
    const LV = { L: 1, 'L-M': 2, M: 3, 'M-H': 4, H: 5 };
    const sh = OBJ.filter(o => o.stakeholder && LV[o.stakeholder.influence] && LV[o.stakeholder.interest] && state.layers.has(o.layer));
    const PW = 980, PH = 520, m = { l: 70, r: 20, t: 20, b: 50 };
    const X = v => m.l + (v - 0.5) / 5 * (PW - m.l - m.r), Y = v => PH - m.b - (v - 0.5) / 5 * (PH - m.t - m.b);
    const ps = sv('svg', { class: 'svgchart', viewBox: `0 0 ${PW} ${PH}`, role: 'img', 'aria-label': 'Influence and interest of stakeholders' });
    const mx = X(3), my = Y(3);
    [[mx, m.t, PW - m.r, my, 'Manage closely', '#F3ECDD'], [m.l, m.t, mx, my, 'Keep satisfied', '#F8F7F3'], [mx, my, PW - m.r, PH - m.b, 'Keep informed', '#F8F7F3'], [m.l, my, mx, PH - m.b, 'Monitor', '#FFFFFF']].forEach(([x0, y0, x1, y1, lab, f]) => {
      ps.append(sv('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: f }), sv('text', { x: x0 + 10, y: y0 + 20, 'font-size': 11, 'font-weight': 700, fill: '#5E676D', 'letter-spacing': '0.1em' }, lab.toUpperCase()));
    });
    ps.append(sv('text', { x: (m.l + PW - m.r) / 2, y: PH - 12, 'text-anchor': 'middle', 'font-size': 12, fill: '#3E4A52' }, 'Interest in the outcome \u2192'),
      sv('text', { x: 18, y: (m.t + PH - m.b) / 2, 'text-anchor': 'middle', 'font-size': 12, fill: '#3E4A52', transform: `rotate(-90 18 ${(m.t + PH - m.b) / 2})` }, 'Influence over it \u2192'));
    ['Low', '', 'Medium', '', 'High'].forEach((l, i) => { if (l) ps.append(sv('text', { x: X(i + 1), y: PH - m.b + 16, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#5E676D' }, l), sv('text', { x: m.l - 8, y: Y(i + 1) + 4, 'text-anchor': 'end', 'font-size': 10.5, fill: '#5E676D' }, l)); });
    // Points in the same cell are packed on a small spiral so none hide another.
    const cells = new Map();
    sh.forEach(o => { const k = o.stakeholder.interest + '|' + o.stakeholder.influence; (cells.get(k) || cells.set(k, []).get(k)).push(o); });
    const labelled = [];
    cells.forEach(list => list.sort((a, b) => (ADJ[b.id] || []).length - (ADJ[a.id] || []).length).forEach((o, i) => {
      const a = i * 2.4, rr = 9 * Math.sqrt(i);
      const x = X(LV[o.stakeholder.interest]) + Math.cos(a) * rr, y = Y(LV[o.stakeholder.influence]) + Math.sin(a) * rr;
      const r = 3.5 + Math.min(9, Math.sqrt((ADJ[o.id] || []).length) * 1.4);
      const g = sv('g', { tabindex: 0, role: 'button', 'aria-label': o.name });
      g.addEventListener('click', () => select(o.id));
      const t0 = sv('title'); t0.textContent = o.name + ' \u2014 ' + (o.stakeholder.role || '');
      g.append(sv('circle', { cx: x, cy: y, r, fill: TYPE_COLOUR[o.type] || '#2251FF', 'fill-opacity': 0.85, stroke: '#FFFFFF', 'stroke-width': 1.2 }), t0);
      ps.append(g);
      if (LV[o.stakeholder.influence] >= 4 && i < 3) labelled.push([x + r + 4, y + 4, o.name.split(' (')[0].slice(0, 28)]);
    }));
    labelled.forEach(([x, y, s]) => ps.append(sv('text', { x, y, 'font-size': 10.5, fill: '#1A1C1B', stroke: '#FFFFFF', 'stroke-width': 3, 'paint-order': 'stroke' }, s)));
    c.append(ps);
    const lg = el('div', { class: 'inline-legend' }, ...['government', 'organisation', 'company'].map(ty => { const s = el('span', {}, el('i', {}), ty); s.querySelector('i').style.background = TYPE_COLOUR[ty]; return s; }));
    c.append(lg, el('p', { class: 'source', text: 'Source: EV stakeholder register (influence, interest, role and signal per stakeholder, each with its sources). Readings are EV analysis, not determinations.' }));
  };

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
  // Who is asking changes the question, not the registry. Each preset is a starting point the user can change.
  const ASKERS = [
    { id: 'csd', role: 'Commander, 3 Canadian Space Division', q: 'Can Canada replace a lost polar SATCOM or ISR satellite on its own terms and timeline, and which link breaks first?', year: 2030, content: 75, us: 'none', payload: 'ESCP-P class polar SATCOM', focus: ['s-payload', 's-spaceport', 's-integration'] },
    { id: 'drdc', role: 'Director, DRDC science and technology programme', q: 'Which technical chokepoints must be retired first, and what test capacity and people does that take?', year: 2030, content: 75, us: 'none', payload: 'Canadian ISR payload', focus: ['s-turbopump', 's-engine', 's-workforce'] },
    { id: 'ceo', role: 'CEO of a Canadian launch company', q: 'What must I build, partner or buy to fly by the target year, and how much capital is still to find?', year: 2030, content: 60, us: 'non-critical', payload: 'Commercial smallsat rideshare', focus: ['s-capital', 's-engine', 's-turbopump'] },
    { id: 'mda', role: 'Procurement lead at a satellite prime (ESCP-P)', q: 'When can a Canadian vehicle carry an ESCP-P class spacecraft, and what is the fallback route until then?', year: 2032, content: 50, us: 'non-critical', payload: 'ESCP-P class polar SATCOM', focus: ['s-payload', 's-integration', 's-avionics'] },
    { id: 'custom', role: 'Your own question', q: '', year: 2030, content: 75, us: 'none', payload: '', focus: [] },
  ];
  RENDER.stress = c => {
    const asker = ASKERS.find(a => a.id === store.get('stress.asker', 'csd')) || ASKERS[0];
    const T = Object.assign({ year: asker.year, content: asker.content, us: asker.us, payload: asker.payload, q: asker.q }, store.get('stress.target.' + asker.id, {}));
    const S = Object.assign({}, D.stress, { target: Object.assign({}, D.stress.target, { year: +T.year, canadian_content_pct: +T.content, us_involvement: T.us }) });
    const saved = store.get('stress', {});
    const steps = S.steps.map(s => Object.assign({}, s, saved[s.id] || {}));
    head(c, 'Stress test: ' + (T.q || 'write the question you want the registry to answer.'),
      'Pick who is asking, or write your own question, then set the test. Every default is EV analysis you can overwrite; the registry underneath stays the same.');
    // Composer.
    const setT = patch => { store.set('stress.target.' + asker.id, Object.assign({}, store.get('stress.target.' + asker.id, {}), patch)); render(); };
    const who = el('div', { class: 'seg askers', role: 'group', 'aria-label': 'Who is asking' }, ...ASKERS.map(a => el('button', { type: 'button', 'aria-pressed': String(a.id === asker.id), onclick: () => { store.set('stress.asker', a.id); render(); } }, a.role)));
    const qbox = el('textarea', { class: 'notes qbox', 'aria-label': 'The question', placeholder: 'Write the question in your own words' }); qbox.value = T.q || '';
    qbox.addEventListener('change', () => setT({ q: qbox.value }));
    const num = (lab, v, min, max, key) => el('label', { class: 'meta' }, lab + ' ', (() => { const i = el('input', { type: 'number', min, max, value: v, 'aria-label': lab }); i.addEventListener('change', () => setT({ [key]: +i.value })); return i; })());
    const usSel = el('select', { 'aria-label': 'United States involvement', onchange: e => setT({ us: e.target.value }) }, ...[['none', 'None'], ['non-critical', 'Non-critical steps only'], ['any', 'Any']].map(([v, l]) => el('option', { value: v, selected: T.us === v, text: l })));
    const pay = el('input', { type: 'text', value: T.payload || '', placeholder: 'Payload or mission', 'aria-label': 'Payload or mission' }); pay.addEventListener('change', () => setT({ payload: pay.value }));
    c.append(el('div', { class: 'composer' }, el('div', { class: 'gl-title', text: 'Who is asking' }), who, qbox,
      el('div', { class: 'toolbar' }, num('Target year', T.year, 2026, 2045, 'year'), num('Canadian content %', T.content, 0, 100, 'content'), el('label', { class: 'meta' }, 'US involvement ', usSel), el('label', { class: 'meta' }, 'Payload ', pay),
        el('button', { type: 'button', class: 'btn small', onclick: () => { store.set('stress.target.' + asker.id, {}); render(); } }, 'Reset this asker'))));
    if (asker.focus.length) c.append(el('p', { class: 'meta', text: 'Steps this asker usually looks at first: ' + asker.focus.map(id => (S.steps.find(s => s.id === id) || {}).name).filter(Boolean).join('; ') + '.' }));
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
      const CRITICAL = new Set(['s-turbopump', 's-engine', 's-avionics', 's-integration', 's-payload']);
      const us = steps.filter(s => s.default === 'us' && (S.target.us_involvement === 'none' || (S.target.us_involvement === 'non-critical' && CRITICAL.has(s.id))));
      const gaps = steps.filter(s => s.default === 'gap' || (s.default === 'middle_power' && (!s.middle_power_option || s.middle_power_option === 'none')));
      const verdict = (ok, v, l) => { const k = kpi(v, l); k.querySelector('.v').className = 'v ' + (ok ? 'pass' : 'fail'); return k; };
      res.replaceChildren(
        verdict(can >= S.target.canadian_content_pct, can.toFixed(0) + '%', 'Canadian content (target ' + S.target.canadian_content_pct + '%)'),
        verdict(!late.length, late.length ? late.length + ' late' : 'On time', 'Canadian steps ready by ' + S.target.year),
        verdict(!us.length, us.length ? us.length + ' US' : (S.target.us_involvement === 'none' ? 'Zero US' : 'Within limit'), 'United States involvement (' + (S.target.us_involvement === 'none' ? 'none allowed' : S.target.us_involvement === 'any' ? 'any allowed' : 'non-critical only') + ')'),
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

  // ---------- Time graph: the plan as a knowledge graph over time ----------
  // Nodes are registry objects placed on a time axis; lines are dependencies. Drag a step along time, switch it between
  // Build, Partner and Buy, and the readings update. Choices stay in this browser and are shared with the Stress test.
  const CHOICE = { canada: 'Build', middle_power: 'Partner', us: 'Buy', gap: 'Gap' };
  const CHOICE_COLOUR = { canada: BPB_COLOUR.Build, middle_power: BPB_COLOUR.Partner, us: BPB_COLOUR.Buy, gap: BPB_COLOUR.Gap };
  RENDER.plan = c => {
    const S = D.stress;
    const saved = store.get('stress', {});
    const years = store.get('plan.years', {});
    const steps = S.steps.map(s => Object.assign({}, s, saved[s.id] || {}));
    const yearOf = s => years[s.id] != null ? years[s.id] : s.default === 'canada' ? s.canada_ready : (S.as_of ? +S.as_of.slice(0, 4) + 1 : 2027);
    head(c, 'The plan as a living graph: move a step in time or change how Canada gets it, and see what breaks.',
      'Each node is a record from the registry; each line is a dependency. Drag a value-chain step left or right to change when it is ready. Use the strip below to switch it between Build, Partner and Buy. The target: a Canadian launch vehicle to orbit by ' + S.target.year + ', ' + S.target.canadian_content_pct + '% Canadian content, zero US.');
    const read = el('div', { class: 'readout' });
    c.append(read);
    const W = 1000, H = 560, m = { l: 150, r: 30, t: 34, b: 34 }, Y0 = 2026, Y1 = 2036;
    const X = y => m.l + (y - Y0) / (Y1 - Y0) * (W - m.l - m.r);
    const toYear = x => Math.round(Y0 + (x - m.l) / (W - m.l - m.r) * (Y1 - Y0));
    const lanes = [['Objective', 60], ['Value-chain steps', 210], ['Chokepoints and programmes', 390], ['Capital', 500]];
    const svg = sv('svg', { class: 'svgchart timegraph', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Plan to ' + S.target.year + ' as a graph over time' });
    // Time axis, lanes and the target year.
    for (let y = Y0; y <= Y1; y++) svg.append(sv('line', { x1: X(y), x2: X(y), y1: m.t - 8, y2: H - m.b, stroke: y === S.target.year ? '#7B2232' : '#EFEDE7', 'stroke-width': y === S.target.year ? 1.5 : 1, 'stroke-dasharray': y === S.target.year ? '4 3' : null }),
      sv('text', { x: X(y), y: m.t - 14, 'text-anchor': 'middle', 'font-size': 11, fill: y === S.target.year ? '#7B2232' : '#5E676D', 'font-weight': y === S.target.year ? 700 : 400 }, String(y)));
    lanes.forEach(([n, y]) => svg.append(sv('text', { x: 12, y: y + 4, 'font-size': 10.5, 'font-weight': 700, fill: '#5E676D', 'letter-spacing': '0.08em' }, n.toUpperCase())));
    const gLines = sv('g', { fill: 'none' }), gNodes = sv('g');
    svg.append(gLines, gNodes);
    const objective = BY['obj-mlv-2030'];
    const objPos = { x: X(S.target.year), y: lanes[0][1] };
    // Steps fan out in their lane so their lines stay readable.
    const refs = [];
    steps.forEach((s, i) => (s.refs || []).forEach(r => { if (BY[r] && !refs.some(x => x.id === r)) refs.push({ id: r, step: s.id }); }));
    const fin = (R.financing && R.financing.needs) || [];
    function draw() {
      gLines.replaceChildren(); gNodes.replaceChildren();
      const pos = Object.create(null);
      const perYear = Object.create(null);
      steps.slice().sort((a, b) => (+b.value_share_pct || 0) - (+a.value_share_pct || 0)).forEach(s => {
        const yr = Math.min(Y1, Math.max(Y0, yearOf(s))); const k = perYear[yr] = (perYear[yr] || 0) + 1;
        pos[s.id] = { x: X(yr), y: lanes[1][1] - 66 + (k - 1) * 34 };
      });
      // Chokepoints sit under the step they block, programmes too.
      const perX = Object.create(null);
      refs.forEach(r => { const p = pos[r.step]; const k = perX[p.x] = (perX[p.x] || 0) + 1; pos[r.id] = { x: p.x, y: lanes[2][1] - 40 + (k - 1) * 20 }; });
      const late = s => s.default === 'canada' && yearOf(s) > S.target.year;
      // Lines: step to objective, chokepoint to step, capital to objective.
      steps.forEach(s => {
        const p = pos[s.id], bad = late(s) || s.default === 'us' || s.default === 'gap';
        gLines.append(sv('path', { d: `M${p.x},${p.y} C${p.x},${(p.y + objPos.y) / 2} ${objPos.x},${(p.y + objPos.y) / 2} ${objPos.x},${objPos.y}`, stroke: bad ? '#7B2232' : '#B9B1A2', 'stroke-width': bad ? 1.6 : 1, 'stroke-dasharray': late(s) ? '4 3' : null }));
      });
      refs.forEach(r => { const a = pos[r.id], b = pos[r.step]; gLines.append(sv('path', { d: `M${a.x},${a.y} L${b.x},${b.y}`, stroke: '#D5D1C7', 'stroke-width': 1 })); });
      fin.forEach((f, i) => { const x = X(2027) + i * 130, y = lanes[3][1]; gLines.append(sv('path', { d: `M${x},${y} C${x},${y - 200} ${objPos.x},${objPos.y + 120} ${objPos.x},${objPos.y}`, stroke: '#E2DED3', 'stroke-width': 1 })); });
      // Objective.
      const og = sv('g', { tabindex: 0, role: 'button', 'aria-label': objective ? objective.name : 'Objective' });
      og.addEventListener('click', () => objective && select(objective.id));
      og.append(sv('circle', { cx: objPos.x, cy: objPos.y, r: 16, fill: '#051C2C' }), sv('text', { x: objPos.x + 24, y: objPos.y + 4, 'font-size': 12.5, 'font-weight': 700, fill: '#051C2C' }, 'Canadian launch vehicle to orbit, ' + S.target.year));
      gNodes.append(og);
      // Chokepoints and programmes.
      refs.forEach(r => {
        const o = BY[r.id], p = pos[r.id];
        const g = sv('g', { tabindex: 0, role: 'button', 'aria-label': o.name });
        g.addEventListener('click', () => select(o.id));
        const t0 = sv('title'); t0.textContent = o.name + (o.capex ? ' · capex: ' + o.capex : '') + ' · ' + (o.layer || '');
        g.append(sv('rect', { x: p.x - 5, y: p.y - 5, width: 10, height: 10, transform: `rotate(45 ${p.x} ${p.y})`, fill: o.type === 'bottleneck' ? '#B4541A' : '#7B2232' }), t0,
          sv('text', { x: p.x + 9, y: p.y + 4, 'font-size': 10, fill: '#3E4A52', stroke: '#FFFFFF', 'stroke-width': 3, 'paint-order': 'stroke' }, o.name.split(' (')[0].slice(0, 13)));
        gNodes.append(g);
      });
      // Capital needs on record (EV modelled ranges).
      fin.forEach((f, i) => {
        const x = X(2027) + i * 130, y = lanes[3][1], mid = ((+f.low_m || 0) + (+f.high_m || 0)) / 2;
        const r = 5 + Math.sqrt(mid) / 3;
        const g = sv('g'); const t0 = sv('title'); t0.textContent = f.label + ': C$' + f.low_m + 'M to C$' + f.high_m + 'M (modelled, tier ' + f.evidence + ')';
        g.append(sv('circle', { cx: x, cy: y, r, fill: '#A8823C', 'fill-opacity': 0.25, stroke: '#A8823C' }), t0,
          sv('text', { x, y: y + r + 12, 'text-anchor': 'middle', 'font-size': 10, fill: '#3E4A52' }, f.label.slice(0, 18)),
          sv('text', { x, y: y + r + 24, 'text-anchor': 'middle', 'font-size': 10, fill: '#5E676D' }, 'C$' + f.low_m + '–' + f.high_m + 'M'));
        gNodes.append(g);
      });
      // Steps: draggable along time.
      steps.forEach(s => {
        const p = pos[s.id];
        const r = 6 + Math.sqrt(+s.value_share_pct || 1) * 2.2;
        const g = sv('g', { tabindex: 0, role: 'slider', 'aria-label': s.name + ', ready ' + yearOf(s) + ', ' + CHOICE[s.default], 'aria-valuemin': Y0, 'aria-valuemax': Y1, 'aria-valuenow': yearOf(s) });
        g.append(sv('circle', { cx: p.x, cy: p.y, r, fill: CHOICE_COLOUR[s.default] || '#B3B3B3', stroke: late(s) ? '#7B2232' : '#FFFFFF', 'stroke-width': late(s) ? 2.5 : 1.5 }),
          sv('text', { x: p.x + r + 5, y: p.y + 4, 'font-size': 11, 'font-weight': 600, fill: '#1A1C1B', stroke: '#FFFFFF', 'stroke-width': 3, 'paint-order': 'stroke' }, s.id.replace(/^s-/, '').replace(/^./, ch => ch.toUpperCase()).slice(0, 11)));
        const tt = sv('title'); tt.textContent = s.name + ': ready ' + yearOf(s) + ', ' + CHOICE[s.default] + ', ' + s.value_share_pct + '% of value. Drag to move in time.'; g.append(tt);
        g.style.cursor = 'ew-resize';
        let dragging = false;
        g.addEventListener('pointerdown', e => { dragging = true; g.setPointerCapture(e.pointerId); });
        g.addEventListener('pointermove', e => {
          if (!dragging) return;
          const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
          const loc = pt.matrixTransform(svg.getScreenCTM().inverse());
          const y = Math.min(Y1, Math.max(Y0, toYear(loc.x)));
          if (y !== yearOf(s)) { years[s.id] = y; store.set('plan.years', years); draw(); score(); }
        });
        g.addEventListener('pointerup', () => { if (dragging) { dragging = false; select(BY[(s.refs || [])[0]] ? s.refs[0] : 'obj-mlv-2030'); } });
        g.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { years[s.id] = Math.min(Y1, Math.max(Y0, yearOf(s) + (e.key === 'ArrowRight' ? 1 : -1))); store.set('plan.years', years); draw(); score(); } });
        gNodes.append(g);
      });
    }
    c.append(svg);
    // Decision strip: how Canada gets each step.
    const strip = el('div', { class: 'strip' });
    steps.forEach(s => {
      const row = el('div', { class: 'srow' }, el('span', { class: 'sn', text: s.name }), el('span', { class: 'meta', text: s.value_share_pct + '% of value' }));
      const seg = el('div', { class: 'seg', role: 'group', 'aria-label': 'How Canada gets ' + s.name });
      Object.entries(CHOICE).forEach(([k, lab]) => {
        const b = el('button', { type: 'button', 'aria-pressed': String(s.default === k), title: k === 'middle_power' ? (s.middle_power_option || 'No partner on record') : k === 'canada' ? s.canada_basis : k === 'us' ? s.us_exposure : 'No source' }, lab);
        b.addEventListener('click', () => { s.default = k; saved[s.id] = Object.assign(saved[s.id] || {}, { default: k }); store.set('stress', saved); seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); score(); });
        seg.append(b);
      });
      row.append(seg); strip.append(row);
    });
    c.append(strip, el('div', { class: 'toolbar' },
      el('button', { type: 'button', class: 'btn small', onclick: () => { store.set('plan.years', {}); store.set('stress', {}); render(); } }, 'Reset to EV defaults'),
      el('button', { type: 'button', class: 'btn small', onclick: () => go('stress') }, 'Open the Stress test')));
    c.append(el('p', { class: 'source', text: 'Source: EV stress-test model for a 2030 Canadian launch vehicle (value shares and ready years are analyst judgment, as at ' + S.as_of + '); chokepoints and capital needs from the registry. Partner and Buy are placed at the first year a supplier on record could deliver unless you move them. ' + S.limit }));
    function score() {
      const tot = steps.reduce((a, s) => a + (+s.value_share_pct || 0), 0) || 1;
      const share = f => steps.filter(f).reduce((a, s) => a + (+s.value_share_pct || 0), 0) / tot * 100;
      const can = share(s => s.default === 'canada');
      const lateS = steps.filter(s => s.default === 'canada' && yearOf(s) > S.target.year);
      const atRisk = share(s => (s.default === 'canada' && yearOf(s) > S.target.year) || s.default === 'us' || s.default === 'gap');
      const fl = (+fin.reduce((a, f) => a + (+f.low_m || 0), 0)), fh = (+fin.reduce((a, f) => a + (+f.high_m || 0), 0));
      const item = (ok, v, l) => el('div', { class: 'ro ' + (ok ? 'pass' : 'fail') }, el('b', { text: v }), el('span', { text: l }));
      read.replaceChildren(
        item(can >= S.target.canadian_content_pct, can.toFixed(0) + '%', 'Canadian content, target ' + S.target.canadian_content_pct + '%'),
        item(!lateS.length, lateS.length ? lateS.length + ' late' : 'On time', 'Build steps ready by ' + S.target.year),
        item(!steps.some(s => s.default === 'us'), steps.some(s => s.default === 'us') ? 'US in plan' : 'Zero US', 'United States involvement'),
        item(atRisk < 1, atRisk.toFixed(0) + '%', 'value at risk: late, US or gap (signal)'),
        el('div', { class: 'ro' }, el('b', { text: 'C$' + fmt(fl) + '–' + fmt(fh) + 'M' }), el('span', { text: 'capital needs on record (modelled); opex not yet sized' })));
    }
    draw(); score();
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
    const tbl = el('table', { class: 'alpha' }, el('tr', {}, el('th', { text: 'Measure' }), el('th', { text: 'Low, C$M' }), el('th', { text: 'High, C$M' }), el('th', { text: 'Basis' })));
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
