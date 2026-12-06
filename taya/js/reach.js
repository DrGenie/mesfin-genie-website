/* TAYA V19 - context, remoteness and culturally specific pathways.

   Keeps the preference ranking clean. Nothing in this file touches the match
   engine, the attribute set or the ordering of the main list. It adds a
   separate, clearly labelled block, so the discrete choice experiment can be
   estimated from step 2 alone. */

window.TAYAReach = (function () {
  'use strict';

  const T = window.TAYA;
  const C = window.TAYAContext;
  const I = window.TAYAIcons;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  const st = {
    contexts: [],
    remoteness: null,
    cultural: []
  };

  /* ---------------- context question ---------------- */
  function renderContextQuestion() {
    const box = $('#contextQuestion');
    if (!box) return;

    box.innerHTML =
      '<section class="question">' +
      '<div class="question-head"><h3>' + I.svg('info') + '<span>' + esc(C.question) + '</span></h3>' +
      '<p>' + esc(C.why) + '</p></div>' +
      '<div class="question-body">' +
      '<p class="small muted" style="margin-top:0">' + esc(C.optional) + '</p>' +
      '<div class="options cols" role="group" aria-label="' + esc(C.question) + '">' +
      C.contexts.map(c =>
        '<button type="button" class="opt" aria-pressed="' + (st.contexts.indexOf(c.id) !== -1) + '" ' +
        'data-context="' + esc(c.id) + '">' +
        '<span class="tick">' + I.svg('tick') + '</span>' +
        I.svg(c.icon) +
        '<span class="opt-text">' + esc(c.label) +
        (c.hint ? '<span class="opt-hint">' + esc(c.hint) + '</span>' : '') +
        '</span></button>').join('') +
      '</div></div></section>';

    $$('[data-context]', box).forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.context;
      const i = st.contexts.indexOf(id);
      if (i === -1) st.contexts.push(id); else st.contexts.splice(i, 1);
      b.setAttribute('aria-pressed', st.contexts.indexOf(id) !== -1);
      T.track('context_set', { contexts: st.contexts.slice() });
      renderExtras();
    }));
  }

  /* ---------------- the extras block ---------------- */
  function itemHtml(x) {
    return '<div class="extra-item">' +
      '<h4>' + esc(x.name) + '</h4>' +
      '<p>' + esc(x.body) + '</p>' +
      (x.phone ? '<a class="phone-link" href="tel:' + esc(x.tel) + '">' + I.svg('phone') + esc(x.phone) + '</a><br>' : '') +
      '<div class="btn-row" style="margin-top:8px">' +
      (x.url ? '<a class="btn secondary small" href="' + esc(x.url) + '" target="_blank" rel="noopener">' +
        esc(x.action || 'Open') + '</a>' : '') +
      (x.secondaryUrl ? '<a class="btn secondary small" href="' + esc(x.secondaryUrl) + '" target="_blank" rel="noopener">' +
        esc(x.secondaryAction) + '</a>' : '') +
      '</div></div>';
  }

  function renderExtras() {
    const box = $('#contextExtras');
    if (!box) return;

    const blocks = [];

    st.contexts.forEach(id => {
      const label = (C.contexts.find(c => c.id === id) || {}).label || id;
      const items = C.extras[id] || [];
      if (!items.length) return;
      blocks.push('<div class="extra-block">' +
        '<p class="eyebrow">Because you said it is about ' + esc(label.toLowerCase()) + '</p>' +
        items.map(itemHtml).join('') + '</div>');
    });

    const rem = st.remoteness && C.remoteness.notes[st.remoteness];
    if (rem) {
      blocks.push('<div class="extra-block">' +
        '<p class="eyebrow">Because of where you live</p>' +
        '<div class="extra-item"><h4>' + esc(rem.title) + '</h4><p>' + esc(rem.body) + '</p></div>' +
        (rem.extra ? itemHtml(rem.extra) : '') + '</div>');
    }

    st.cultural.forEach(id => {
      const group = id === 'first-nations' ? C.cultural.firstNations : C.cultural.multicultural;
      blocks.push('<div class="extra-block">' +
        '<p class="eyebrow">' + esc(group.title) + '</p>' +
        '<p>' + esc(group.intro) + '</p>' +
        group.items.map(itemHtml).join('') +
        (group.note ? '<p class="small muted">' + esc(group.note) + '</p>' : '') +
        '</div>');
    });

    if (!blocks.length) { box.innerHTML = ''; return; }

    box.innerHTML = '<div class="extras-wrap">' +
      '<h3>Extra things worth knowing</h3>' +
      '<p class="small muted">These are here because of what you told us above. ' +
      'They do not change your options or your match scores, they are just useful for this particular thing.</p>' +
      blocks.join('') + '</div>';
  }

  /* ---------------- remoteness ---------------- */
  function renderRemoteness() {
    const box = $('#remotenessQuestion');
    if (!box) return;
    const R = C.remoteness;

    box.innerHTML =
      '<div class="field"><label>' + esc(R.question) + '</label>' +
      '<span class="field-hint">' + esc(R.why) + '</span>' +
      '<div class="options cols" role="group" aria-label="' + esc(R.question) + '">' +
      R.options.map(o =>
        '<button type="button" class="opt" aria-pressed="' + (st.remoteness === o.id) + '" ' +
        'data-remote="' + esc(o.id) + '">' +
        '<span class="tick">' + I.svg('tick') + '</span>' +
        '<span class="opt-text">' + esc(o.label) + '</span></button>').join('') +
      '</div></div>';

    $$('[data-remote]', box).forEach(b => b.addEventListener('click', () => {
      st.remoteness = b.dataset.remote === 'skip' ? null : b.dataset.remote;
      $$('[data-remote]', box).forEach(o => o.setAttribute('aria-pressed', o === b));
      T.track('remoteness_set', { remoteness: st.remoteness || 'skipped' });
      renderExtras();
    }));
  }

  /* ---------------- cultural pathways ----------------
     Offered, never assumed, and never inferred from a postcode. */
  function renderCultural() {
    const box = $('#culturalOptions');
    if (!box) return;

    box.innerHTML =
      '<p>' + esc(C.cultural.prompt) + '</p>' +
      '<div class="options cols" role="group" aria-label="Culturally specific support">' +
      [C.cultural.firstNations, C.cultural.multicultural].map(g =>
        '<button type="button" class="opt" aria-pressed="' + (st.cultural.indexOf(g.id) !== -1) + '" ' +
        'data-cultural="' + esc(g.id) + '">' +
        '<span class="tick">' + I.svg('tick') + '</span>' +
        '<span class="opt-text">' + esc(g.label) + '</span></button>').join('') +
      '</div>';

    $$('[data-cultural]', box).forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.cultural;
      const i = st.cultural.indexOf(id);
      if (i === -1) st.cultural.push(id); else st.cultural.splice(i, 1);
      b.setAttribute('aria-pressed', st.cultural.indexOf(id) !== -1);
      // Deliberately not logged. Identity is not study data here.
      renderExtras();
    }));
  }

  /* ---------------- plain text for the plan ---------------- */
  function extrasText() {
    const L = [];
    st.contexts.forEach(id => {
      const items = C.extras[id] || [];
      const label = (C.contexts.find(c => c.id === id) || {}).label || id;
      if (!items.length) return;
      L.push('Extra things for ' + label.toLowerCase() + ':');
      items.forEach(x => {
        L.push('  ' + x.name);
        if (x.phone) L.push('    Phone: ' + x.phone);
        if (x.url) L.push('    ' + x.url);
      });
      L.push('');
    });
    st.cultural.forEach(id => {
      const g = id === 'first-nations' ? C.cultural.firstNations : C.cultural.multicultural;
      L.push(g.title + ':');
      g.items.forEach(x => {
        L.push('  ' + x.name);
        if (x.phone) L.push('    Phone: ' + x.phone);
        if (x.url) L.push('    ' + x.url);
      });
      L.push('');
    });
    return L.join('\n');
  }

  function init() {
    renderContextQuestion();
    renderRemoteness();
    renderCultural();
    renderExtras();
  }

  return { init: init, state: st, extrasText: extrasText, renderExtras: renderExtras };
})();
