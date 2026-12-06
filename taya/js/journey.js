/* TAYA V23 - the journey spine.

   THE PROBLEM THIS FIXES
   ----------------------
   Every screen could answer "what did I just tell TAYA". Almost none answered
   "what did TAYA do with it" or "what should I do next". The result was a set
   of good components that never became a journey: four equally weighted
   buttons at the bottom of a page, and a user left to guess.

   So this file owns three things, and every screen uses them:

     1. Progress    where you are, what is done, what is left
     2. Next        exactly one visually dominant action, always in the same
                    place, always saying what happens when you press it
     3. Done        a quiet completion state that hands over to the next thing
                    rather than congratulating anybody

   The sticky bar is deliberately the only primary button on screen. Secondary
   actions stay secondary. A screen with four equal buttons is a screen with no
   answer to "what should I do next". */

window.TAYAJourney = (function () {
  'use strict';

  const T = window.TAYA;
  const I = window.TAYAIcons;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  /* ---------------- journeys ---------------- */
  const JOURNEYS = {
    youth: {
      id: 'youth',
      steps: [
        { n: 1, short: 'About me',      long: 'About me' },
        { n: 2, short: 'What matters',  long: 'What matters to me' },
        { n: 3, short: 'My matches',    long: 'My matches' },
        { n: 4, short: 'My plan',       long: 'My plan' }
      ]
    },
    parent: {
      id: 'parent',
      steps: [
        { n: 1, short: 'Your view',   long: 'Your view' },
        { n: 2, short: 'Options',     long: 'Support options' },
        { n: 3, short: 'Compare',     long: 'Compare' },
        { n: 4, short: 'Next step',   long: 'Shared next step' }
      ]
    },
    planner: {
      id: 'planner',
      steps: [
        { n: 1, short: 'Configure', long: 'Configure the pathway' },
        { n: 2, short: 'Results',   long: 'See the impact' },
        { n: 3, short: 'Optimise',  long: 'Test feasibility' },
        { n: 4, short: 'Decide',    long: 'Decide' }
      ]
    }
  };

  const state = {
    youth:   { current: 1, done: {} },
    parent:  { current: 1, done: {} },
    planner: { current: 1, done: {} }
  };

  function markDone(journey, n) {
    state[journey].done[n] = true;
    render(journey);
  }

  function setCurrent(journey, n) {
    state[journey].current = n;
    render(journey);
  }

  function isComplete(journey) {
    const j = JOURNEYS[journey];
    return j.steps.every(s => state[journey].done[s.n]);
  }

  /* ---------------- progress ---------------- */
  function render(journey) {
    const j = JOURNEYS[journey];
    const st = state[journey];
    const el = $('#progress-' + journey);
    if (!el || !j) return;

    if (isComplete(journey)) {
      el.innerHTML = '<div class="progress-done">' + I.svg('check') +
        '<div><strong>You have got a plan</strong>' +
        '<span>Your next step is below.</span></div></div>';
      return;
    }

    const cur = j.steps.find(s => s.n === st.current) || j.steps[0];

    el.innerHTML =
      // Compact on a phone: one line saying exactly where you are.
      '<p class="progress-compact">Step ' + cur.n + ' of ' + j.steps.length +
      ' <span>&middot; ' + esc(cur.long) + '</span></p>' +
      '<ol class="progress-track">' +
      j.steps.map(s => {
        const done = !!st.done[s.n];
        const now = s.n === st.current;
        return '<li class="' + (done ? 'done ' : '') + (now ? 'now' : '') + '">' +
          '<button type="button" data-jump="' + journey + ':' + s.n + '"' +
          (now ? ' aria-current="step"' : '') + '>' +
          '<span class="pt-mark">' + (done ? I.svg('check') : s.n) + '</span>' +
          '<span class="pt-label">' + esc(s.short) + '</span></button></li>';
      }).join('') +
      '</ol>';

    $$('[data-jump]', el).forEach(b => b.addEventListener('click', () => {
      const [jn, n] = b.dataset.jump.split(':');
      jump(jn, Number(n));
    }));
  }

  function jump(journey, n) {
    if (journey === 'youth' && window.TAYAYouth) window.TAYAYouth.setStep(n);
    if (journey === 'parent' && window.TAYAParent) window.TAYAParent.setStep(n);
    if (journey === 'planner' && window.TAYAPlanner) window.TAYAPlanner.setStep(n);
  }

  /* ---------------- the sticky next action ----------------
     One dominant button, always bottom of screen, always saying what it does
     and what comes after. Secondary actions sit beside it, smaller. */
  function setAction(config) {
    const bar = $('#actionBar');
    if (!bar) return;

    if (!config) {
      bar.hidden = true;
      bar.innerHTML = '';
      document.body.classList.remove('has-action-bar');
      measure();
      return;
    }

    bar.hidden = false;
    document.body.classList.add('has-action-bar');

    bar.innerHTML = '<div class="wrap action-inner">' +
      (config.hint ? '<p class="action-hint">' + esc(config.hint) + '</p>' : '') +
      '<div class="action-buttons">' +
      (config.secondary || []).slice(0, 2).map((sAct, i) =>
        '<button type="button" class="btn secondary small" data-action-sec="' + i + '">' +
        esc(sAct.label) + '</button>').join('') +
      '<button type="button" class="btn action-primary" data-action-primary>' +
      esc(config.label) + I.svg('footprint') + '</button>' +
      '</div></div>';

    // Two fixed bars stack at the bottom on a phone. The action bar changes
    // height as its content changes, so the help bar has to be told where the
    // top of it is, or it sits on top of the primary button and swallows taps.
    measure();

    const primary = $('[data-action-primary]', bar);
    if (primary) primary.addEventListener('click', () => {
      if (config.onClick) config.onClick();
    });
    (config.secondary || []).slice(0, 2).forEach((sAct, i) => {
      const b = $('[data-action-sec="' + i + '"]', bar);
      if (b) b.addEventListener('click', sAct.onClick);
    });
  }

  function clearAction() { setAction(null); }

  function measure() {
    const bar = $('#actionBar');
    const h = (bar && !bar.hidden) ? bar.offsetHeight : 0;
    document.documentElement.style.setProperty('--action-h', h + 'px');
  }


  /* ================================================================
     The inline next step.

     The sticky bar is always there, but it is chrome: it sits below the
     content and some people never look at it, especially on a tall page
     where their thumb is halfway up the screen. So the same action also
     appears in the flow, immediately after the thing it follows on from.

     One action, defined once, rendered twice. They cannot drift apart
     because they come from the same object. */
  function renderInlineNext(targetId, config) {
    const box = $('#' + targetId);
    if (!box) return;
    if (!config) { box.innerHTML = ''; return; }

    box.innerHTML = '<div class="inline-next' + (config.ready === false ? ' waiting' : '') + '">' +
      (config.eyebrow ? '<p class="eyebrow">' + I.svg('footprint') + ' ' + esc(config.eyebrow) + '</p>' : '') +
      (config.title ? '<h3>' + esc(config.title) + '</h3>' : '') +
      (config.body ? '<p>' + esc(config.body) + '</p>' : '') +
      '<button type="button" class="btn action-primary wide" data-inline-primary>' +
      esc(config.label) + I.svg('footprint') + '</button>' +
      ((config.secondary || []).length
        ? '<div class="inline-sec">' + config.secondary.slice(0, 2).map((sAct, i) =>
            '<button type="button" class="btn ghost small" data-inline-sec="' + i + '">' +
            esc(sAct.label) + '</button>').join('') + '</div>'
        : '') +
      '</div>';

    const primary = $('[data-inline-primary]', box);
    if (primary && config.onClick) primary.addEventListener('click', config.onClick);
    (config.secondary || []).slice(0, 2).forEach((sAct, i) => {
      const b = $('[data-inline-sec="' + i + '"]', box);
      if (b) b.addEventListener('click', sAct.onClick);
    });
  }

  /* Sets both at once, so a screen can never offer two different next steps. */
  function setNext(config, inlineTarget) {
    setAction(config);
    if (inlineTarget) renderInlineNext(inlineTarget, config);
  }

  /* ---------------- transition screen ----------------
     Between answering and seeing results, so the person sees what TAYA did
     with what they said before the list appears. */
  function showTransition(opts) {
    const box = $('#' + opts.target);
    if (!box) return;
    box.hidden = false;
    box.innerHTML =
      '<div class="transition">' +
      '<p class="trans-tag">' + I.svg('check') + esc(opts.tag || 'Got it') + '</p>' +
      '<h2>' + esc(opts.title) + '</h2>' +
      (opts.rows && opts.rows.length
        ? '<ul class="trans-list">' + opts.rows.map(r =>
            '<li class="' + esc(r.cls || '') + '">' + I.svg(r.icon) +
            '<span class="t-label">' + esc(r.label) + '</span>' +
            '<span class="t-value">' + esc(r.value) + '</span></li>').join('') + '</ul>'
        : '') +
      (opts.note ? '<p class="trans-note">' + esc(opts.note) + '</p>' : '') +
      '<button type="button" class="btn action-primary wide" data-trans-go>' +
      esc(opts.button) + I.svg('footprint') + '</button>' +
      (opts.secondaryLabel
        ? '<button type="button" class="btn ghost wide" data-trans-back>' + esc(opts.secondaryLabel) + '</button>'
        : '') +
      '</div>';

    const go = $('[data-trans-go]', box);
    if (go) go.addEventListener('click', () => { box.hidden = true; if (opts.onGo) opts.onGo(); });
    const back = $('[data-trans-back]', box);
    if (back) back.addEventListener('click', () => { box.hidden = true; if (opts.onBack) opts.onBack(); });

    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------- micro feedback ----------------
     A small, quiet confirmation that a tap did something, shown near the
     control rather than as a banner at the top of a long page. */
  function nudge(message, icon) {
    const el = document.createElement('div');
    el.className = 'nudge';
    el.innerHTML = I.svg(icon || 'check') + '<span>' + esc(message) + '</span>';
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => {
      el.classList.remove('in');
      setTimeout(() => el.remove(), 260);
    }, 2200);
  }

  function reset(journey) {
    state[journey] = { current: 1, done: {} };
    render(journey);
  }

  return {
    JOURNEYS: JOURNEYS,
    state: state,
    render: render,
    markDone: markDone,
    setCurrent: setCurrent,
    isComplete: isComplete,
    setAction: setAction,
    setNext: setNext,
    renderInlineNext: renderInlineNext,
    measure: measure,
    clearAction: clearAction,
    showTransition: showTransition,
    nudge: nudge,
    reset: reset
  };
})();
