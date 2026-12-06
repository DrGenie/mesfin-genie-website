/* TAYA V21 - rendering for the dynamic layer. */

window.TAYADynamic = (function () {
  'use strict';

  const T = window.TAYA;
  const M = window.TAYAModel;
  const S = window.TAYAServices;
  const I = window.TAYAIcons;
  const P = window.TAYAProfile;
  const A = window.TAYAAdapt;
  const Match = window.TAYAMatch;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  const IMPORTANCE_CLASS = {
    'Very important': 'imp-4', 'Important': 'imp-3',
    'Somewhat important': 'imp-2', 'Not a big deal': 'imp-1'
  };

  /* ================================================================
     1. The live preference profile. This is what makes the middle
        step visible instead of implied.
     ================================================================ */
  function renderProfile(targetId, answers, answered, opts) {
    const box = $('#' + targetId);
    if (!box) return;
    const o = opts || {};
    const p = P.profile(answers, answered);

    if (!p.answeredCount) {
      box.innerHTML = '<div class="profile-panel empty">' +
        '<p class="eyebrow">Your support priorities</p>' +
        '<p class="small" style="margin:0">Nothing yet. Answer a question below and this fills in straight away, ' +
        'so you can see exactly what the options are being matched against.</p></div>';
      return;
    }

    box.innerHTML = '<div class="profile-panel">' +
      '<p class="eyebrow">Your support priorities</p>' +
      '<ul class="profile-list">' +
      p.ranked.map(r =>
        '<li class="' + IMPORTANCE_CLASS[r.importance] + '">' +
        I.svg(r.icon) +
        '<span class="p-label">' + esc(r.shortLabel) +
        '<span class="p-choice">' + esc(r.choice) + '</span></span>' +
        '<span class="p-imp">' + esc(r.importance) + '</span>' +
        '</li>').join('') +
      '</ul>' +
      (p.answeredCount < p.total
        ? '<p class="small muted" style="margin:10px 0 0">' + (p.total - p.answeredCount) +
          ' question' + (p.total - p.answeredCount > 1 ? 's' : '') + ' still to go. Each one sharpens the match.</p>'
        : '<p class="small muted" style="margin:10px 0 0">All answered. This is the full picture the options are matched against.</p>') +
      (o.explain !== false
        ? '<p style="margin:10px 0 0"><button type="button" class="btn ghost small" data-explain-importance>' +
          'How is importance worked out?</button></p>'
        : '') +
      '</div>';

    const b = $('[data-explain-importance]', box);
    if (b) b.addEventListener('click', explainImportance);
  }

  function explainImportance() {
    T.openModal('How importance is worked out',
      '<p>TAYA does not ask you to rate how important each thing is, because answering every question twice is ' +
      'tedious and most people give up. It works it out from the answer you already gave.</p>' +
      '<h4>Two kinds of question</h4>' +
      '<p><strong>Limits</strong>, like cost and waiting time. Picking the tighter option means it matters. ' +
      'If you said a hundred and fifty dollars is fine, cost is not a limit for you, so it is scored low. That is not ' +
      'TAYA ignoring you, it is TAYA reading you correctly.</p>' +
      '<p><strong>Preferences</strong>, like how you make contact or who you see. There is no tighter end here, so two ' +
      'things count: how much you would lose if you were pushed to the option you liked least, and how far your answer sits ' +
      'from what most people pick. Choosing something unusual is a strong view too, and the bigger of the two is used.</p>' +
      '<h4>What this is not</h4>' +
      '<p>It is not a personality test and it is not about you. It describes what you said you want from a service, ' +
      'nothing else. If a line looks wrong, change the answer and it changes.</p>',
      [{ label: 'Close' }]);
  }

  /* ================================================================
     1b. Where this profile came from. This is the answer to "why do you
         need the national study if people just tell you what they want".
     ================================================================ */
  function levelText(key, value) {
    const a = M.attributes.find(x => x.key === key);
    if (!a) return value || '';
    const l = a.levels.find(x => x.value === value);
    return l ? l.youth : (value || '');
  }


  /* ================================================================
     One strip instead of eight panels.

     Step 3 had a priorities panel, a provenance table, a Stage A spec list, a
     movement panel, a values card and two headings before the first option.
     That is a research poster, not a decision screen.

     This is all of it in one strip: what matters to you, where the profile came
     from, and what just changed. The detail is one tap away and unchanged.

     The bar is also the clearest place to answer the reviewer question. It says,
     at a glance, how much of this profile is the national study and how much is
     this person, and it moves every time they answer.
     ================================================================ */
  const strip = { expanded: false };

  function renderSummaryStrip(answers, answered, moves, rows) {
    const box = $('#youthSummary');
    if (!box) return;
    const P = window.TAYAProfile;
    const Prior = window.TAYAPrior;
    const prof = P.profile(answers, answered);
    const conf = Prior.confidence(answered);
    const movedUp = (moves || []).filter(m => m === 'up').length;

    // Anything that looks tappable has to be tappable. The overflow chip used
    // to be a plain span, so tapping it did nothing at all.
    const shown = strip.expanded ? prof.ranked : prof.ranked.slice(0, 4);
    const hidden = prof.ranked.length - shown.length;
    const chips = shown.map(r =>
      '<span class="pri-chip">' + I.svg(r.icon) + esc(r.choice) + '</span>').join('') +
      (hidden > 0
        ? '<button type="button" class="pri-chip more" data-ss-expand>+' + hidden + ' more</button>'
        : (strip.expanded && prof.ranked.length > 4
            ? '<button type="button" class="pri-chip more" data-ss-expand>Show fewer</button>'
            : ''));

    box.innerHTML = '<div class="summary-strip">' +
      '<div class="ss-head"><p class="eyebrow">Your priorities</p>' +
      '<button type="button" class="btn ghost small" data-ss-change>Change</button></div>' +

      (prof.answeredCount
        ? '<div class="pri-chips">' + chips +
          (prof.ranked.length > 4 ? '<span class="pri-chip more">+' + (prof.ranked.length - 4) + '</span>' : '') +
          '</div>'
        : '<p class="small muted" style="margin:0 0 10px">You have not answered anything yet, so this is the ' +
          'national picture. Answer a few questions and it becomes yours.</p>') +

      '<div class="ss-mix">' +
      '<div class="mix-bar" role="img" aria-label="' + conf.answered + ' of ' + conf.total +
      ' from your answers, the rest from the national study">' +
      '<i style="width:' + Math.round(conf.answered / conf.total * 100) + '%"></i></div>' +
      '<p class="small"><strong>' + conf.answered + ' from you</strong>, ' +
      (conf.total - conf.answered) + ' from the national study.' +
      ' <button type="button" class="btn ghost small" data-ss-how>How this works</button></p>' +
      '</div>' +

      (movedUp
        ? '<p class="ss-moved">' + I.svg('compass') + '<strong>' + movedUp + ' option' +
          (movedUp > 1 ? 's' : '') + ' moved up</strong> after your last answer.</p>'
        : '') +
      '</div>';

    const ex = $('[data-ss-expand]', box);
    if (ex) ex.addEventListener('click', () => {
      strip.expanded = !strip.expanded;
      renderSummaryStrip(answers, answered, moves, rows);
      T.track('priorities_expanded', { expanded: strip.expanded });
    });

    const ch = $('[data-ss-change]', box);
    if (ch) ch.addEventListener('click', () => window.TAYAYouth.setStep(2));
    const how = $('[data-ss-how]', box);
    if (how) how.addEventListener('click', () => explainProfile(answers, answered));
  }

  /* The full explanation, on request. This is where the national study, the
     personalisation and the ranking are laid out properly. */
  function explainProfile(answers, answered) {
    const P = window.TAYAProfile;
    const Prior = window.TAYAPrior;
    const rows = Prior.blend(answers, answered, 'youth');
    const conf = Prior.confidence(answered);
    const odd = Prior.distinctive(answers, answered, 'youth');
    const sa = P.stageA(answers, answered);

    T.openModal('How your options were worked out',
      '<div class="how-chain">' +
      '<div class="hc-step"><span class="hc-n">1</span><div><strong>The national study</strong>' +
      '<p>We start with what young Australians told a national preference study: what they wanted from a service, ' +
      'and how strongly.</p></div></div>' +
      '<div class="hc-step"><span class="hc-n">2</span><div><strong>Your answers</strong>' +
      '<p>Every question you answer swaps one of theirs for yours. You have answered ' +
      conf.answered + ' of ' + conf.total + '. The rest still use what most people said, so the tool is ' +
      'never guessing blindly about you.</p></div></div>' +
      '<div class="hc-step"><span class="hc-n">3</span><div><strong>Your profile</strong>' +
      '<p>The two combined. This is what the options are matched against, and it is why the order changes when you ' +
      'change an answer.</p></div></div>' +
      '</div>' +

      (sa.lines.length
        ? '<h4>The kind of support that fits you</h4><ul class="spec-list">' +
          sa.lines.slice(0, 6).map(l => '<li class="' + IMPORTANCE_CLASS[l.importance] + '">' +
            I.svg(l.icon) + '<span>' + esc(l.text) + '</span><em>' + esc(l.importance) + '</em></li>').join('') +
          '</ul>'
        : '') +

      '<h4>Line by line</h4>' +
      '<table class="prov-table"><thead><tr><th scope="col">What</th>' +
      '<th scope="col">Most young people</th><th scope="col">Yours</th></tr></thead><tbody>' +
      rows.map(r => '<tr class="src-' + r.source + '">' +
        '<th scope="row">' + esc(r.shortLabel) + '</th>' +
        '<td>' + esc(levelText(r.key, r.nationalModal)) +
        (r.nationalShare ? '<span class="prov-share">' + Math.round(r.nationalShare * 100) + '%</span>' : '') + '</td>' +
        '<td>' + esc(r.choice) + '<span class="prov-src">' +
        (r.source === 'you' ? 'your answer' : 'from the study') + '</span></td></tr>').join('') +
      '</tbody></table>' +

      (odd.length
        ? '<div class="callout" style="margin-top:12px"><p style="margin:0"><strong>You are unusual on ' +
          esc(odd[0].label.toLowerCase()) + '.</strong> You picked <em>' + esc(odd[0].yours) +
          '</em>, where most young people picked <em>' + esc(levelText(odd[0].key, odd[0].mostPeople)) +
          '</em>. That is completely legitimate. It just means fewer services are built around it, so it may take ' +
          'an extra call.</p></div>'
        : '') +

      '<p class="small muted" style="margin-top:14px">' + esc(Prior.NOTICE) + '</p>',
      [{ label: 'Close' }]);
    T.track('profile_explained');
  }

  /* ================================================================
     2. Stage A. The kind of support that fits, before any service is named.
     ================================================================ */
  function renderStageA(answers, answered) {
    const box = $('#stageA');
    if (!box) return;
    const sa = P.stageA(answers, answered);

    if (!sa.lines.length) {
      box.innerHTML = '<div class="stage stage-a empty"><p class="stage-tag">Stage A</p>' +
        '<h3>What kind of support fits you</h3>' +
        '<p class="small muted" style="margin:0">Answer a few questions in step 2 and this describes the kind of ' +
        'support that fits, before any service is named.</p></div>';
      return;
    }

    box.innerHTML = '<div class="stage stage-a">' +
      '<p class="stage-tag">Stage A</p>' +
      '<h3>What kind of support fits you</h3>' +
      '<p class="small muted">This comes from your answers alone. It describes the <em>shape</em> of support that suits you, ' +
      'not any particular organisation.</p>' +
      '<ul class="spec-list">' +
      sa.lines.map(l => '<li class="' + IMPORTANCE_CLASS[l.importance] + '">' +
        I.svg(l.icon) + '<span>' + esc(l.text) + '</span>' +
        '<em>' + esc(l.importance) + '</em></li>').join('') +
      '</ul></div>';
  }

  /* ================================================================
     3. Movement summary. What the last answer actually did.
     ================================================================ */
  function showWhy(routeId, direction, rows) {
    const row = rows.find(r => r.route.id === routeId);
    if (!row) return;
    const st = T.state.youth;
    const w = P.whyMoved(row, st.answers, st.answered, direction);

    T.openModal(w.route.name,
      '<p><strong>' + esc(w.headline) + '</strong></p>' +
      (w.reasons.length
        ? '<ul class="why-list">' + w.reasons.map(r =>
            '<li><strong>' + esc(r.short) + '</strong><br>' +
            'You said: <em>' + esc(r.youthChoice) + '</em><br>' +
            (r.serviceSays
              ? 'This service says: <em>' + esc(r.serviceSays) + '</em>'
              : '<span class="muted">This service does not publish that, so it was left out of the score.</span>') +
            '</li>').join('') + '</ul>'
        : '<p>Nothing you answered pushed this one specifically. It is here because of the overall balance.</p>') +
      (w.missing.length
        ? '<div class="callout warn" style="margin-top:12px"><p style="margin:0"><strong>Not counted:</strong> ' +
          esc(w.missing.join(' and ')) + '. TAYA will not guess these, so they are left out of the score entirely ' +
          'rather than assumed. Ask them when you make contact.</p></div>'
        : '') +
      '<p class="small muted" style="margin-top:14px">This is preference matching, not a clinical judgement. ' +
      'It says how closely a service matches what you asked for, and nothing about whether it is right for you.</p>',
      [{ label: 'Close' }]);
    T.track('why_moved_opened', { route: routeId, direction: direction });
  }

  /* ================================================================
     4. Readiness. Navigation state, never severity.
     ================================================================ */
  function renderReadiness() {
    const box = $('#readinessQuestion');
    if (!box) return;

    box.innerHTML =
      '<section class="question">' +
      '<div class="question-head"><h3>' + I.svg('route') + '<span>What would be most useful right now?</span></h3>' +
      '<p>This is not about how you are feeling. It is about where you are up to, so the tool stops pushing you ' +
      'towards things you did not ask for.</p></div>' +
      '<div class="question-body"><div class="options" role="group" aria-label="What would be most useful right now">' +
      A.READINESS.map(r =>
        '<button type="button" class="opt" aria-pressed="' + (A.state.readiness === r.id) + '" ' +
        'data-readiness="' + esc(r.id) + '">' +
        '<span class="tick">' + I.svg('tick') + '</span>' + I.svg(r.icon) +
        '<span class="opt-text">' + esc(r.label) + '</span></button>').join('') +
      '</div><div id="readinessEcho" aria-live="polite"></div></div></section>';

    $$('[data-readiness]', box).forEach(b => b.addEventListener('click', () => {
      A.setReadiness(b.dataset.readiness);
      $$('[data-readiness]', box).forEach(o => o.setAttribute('aria-pressed', o === b));
      T.track('readiness_set', { readiness: b.dataset.readiness });
      echoReadiness();
      applyReadiness();
    }));
    echoReadiness();
  }

  function echoReadiness() {
    const el = $('#readinessEcho');
    const r = A.readiness();
    if (!el) return;
    if (!r) { el.innerHTML = ''; return; }
    el.innerHTML = '<div class="callout good" style="margin-top:12px"><p style="margin:0">' + esc(r.tone) + '</p></div>';
  }

  /* The interface adapts rather than just recording the answer. */
  function applyReadiness() {
    const r = A.readiness();
    if (!r) return;
    $$('[data-when-ready]').forEach(el => {
      const wants = el.dataset.whenReady.split(' ');
      el.hidden = wants.indexOf(r.emphasise || r.id) === -1 && wants.indexOf(r.id) === -1;
    });
    if (window.TAYAWaiting) {
      if (r.emphasise === 'waiting') window.TAYAWaiting.highlight();
      else window.TAYAWaiting.unhighlight();
    }
  }

  /* ================================================================
     5. Barriers. Available everywhere, and they change the options.
     ================================================================ */
  function openBarriers() {
    const html =
      '<p>Pick whatever is true. This does not change what you said you wanted, it changes which options get shown, ' +
      'and it tells you what you are trading away.</p>' +
      '<div class="options" role="group" aria-label="What is making this hard">' +
      A.BARRIERS.map(b =>
        '<button type="button" class="opt" aria-pressed="' + (A.state.barriers.indexOf(b.id) !== -1) + '" ' +
        'data-barrier="' + esc(b.id) + '">' +
        '<span class="tick">' + I.svg('tick') + '</span>' + I.svg(b.icon) +
        '<span class="opt-text">' + esc(b.label) + '</span></button>').join('') +
      '</div><div id="barrierEcho" aria-live="polite" style="margin-top:14px"></div>';

    T.openModal('Something is making this hard', html, [
      { label: 'Done, update my options', onClick: () => {
          if (window.TAYAYouth) window.TAYAYouth.renderRoutes();
          T.toast('Options updated.', 'good');
          T.go('youth');
          if (window.TAYAYouth) window.TAYAYouth.setStep(3);
        } }
    ]);

    $$('#modalBody [data-barrier]').forEach(b => b.addEventListener('click', () => {
      const on = A.toggleBarrier(b.dataset.barrier);
      b.setAttribute('aria-pressed', on);
      T.track('barrier_set', { barrier: b.dataset.barrier, on: on });
      echoBarriers();
    }));
    echoBarriers();
  }

  function echoBarriers() {
    const el = $('#barrierEcho');
    if (!el) return;
    if (!A.state.barriers.length) { el.innerHTML = ''; return; }
    el.innerHTML = A.state.barriers.map(id => {
      const b = A.BARRIERS.find(x => x.id === id);
      return '<div class="callout good" style="margin-bottom:8px"><p style="margin:0">' +
        '<strong>' + esc(b.label) + '</strong><br>' + esc(b.response) + '</p></div>';
    }).join('');
  }

  /* ================================================================
     6. Outcomes. What happened when they tried.
     ================================================================ */
  function renderOutcomes() {
    const box = $('#outcomePanel');
    if (!box) return;
    const route = S.routes.find(r => r.id === T.state.youth.chosenRouteId);
    if (!route) { box.innerHTML = ''; return; }

    box.innerHTML = '<div class="outcome-panel">' +
      '<p class="eyebrow">After you try</p>' +
      '<h3>What happened?</h3>' +
      '<p class="small muted">Tap whatever is true and TAYA works out the next step. You do not start again.</p>' +
      '<div class="options cols" role="group" aria-label="What happened">' +
      A.OUTCOMES.map(o =>
        '<button type="button" class="opt' + (o.positive ? ' opt-good' : '') + '" data-outcome="' + esc(o.id) + '">' +
        I.svg(o.icon) + '<span class="opt-text">' + esc(o.label) + '</span></button>').join('') +
      '</div><div id="outcomeEcho" aria-live="polite"></div></div>';

    $$('[data-outcome]', box).forEach(b => b.addEventListener('click', () => {
      handleOutcome(b.dataset.outcome, route);
    }));
  }

  function handleOutcome(id, route) {
    const o = A.addOutcome(id, route.id);
    T.track('outcome_reported', { outcome: id, route: route.id });

    const st = T.state.youth;
    const ranked = Match.rank(st.answers, st.answered);
    const applied = A.apply(ranked);
    const next = applied.rows[0];
    const trade = next ? A.tradeOff(route, next.route, st.answers, st.answered) : null;

    const el = $('#outcomeEcho');
    if (!el) return;

    el.innerHTML = '<div class="callout good" style="margin-top:14px">' +
      '<p><strong>' + esc(o.response) + '</strong></p>' +
      (next && next.route.id !== route.id
        ? '<p><strong>Your next closest match is ' + esc(next.route.name) + '.</strong></p>' +
          (trade && trade.kept.length
            ? '<p style="margin-bottom:6px">It keeps what you cared about most: ' + esc(trade.kept.join(', ')) + '.</p>'
            : '') +
          (trade && trade.lost.length
            ? '<p style="margin-bottom:6px">The trade off is ' + esc(trade.lost.join(', and ')) + '.</p>'
            : '') +
          '<div class="btn-row" style="margin-top:10px">' +
          '<button type="button" class="btn" data-take-next="' + esc(next.route.id) + '">Show me this option</button>' +
          '</div>'
        : '<p>Your list has been updated.</p>') +
      (applied.notes.length ? '<p class="small muted" style="margin-top:8px">' + esc(applied.notes.join(' ')) + '</p>' : '') +
      '</div>' +
      (o.opens === 'waiting'
        ? '<div class="btn-row" style="margin-top:10px"><button type="button" class="btn secondary" data-go-waiting>Open the while you wait pathway</button></div>'
        : '');

    const take = $('[data-take-next]', el);
    if (take) take.addEventListener('click', () => {
      T.state.youth.chosenRouteId = take.dataset.takeNext;
      if (window.TAYAYouth) { window.TAYAYouth.renderRoutes(); window.TAYAYouth.setStep(4); }
      T.toast('Plan updated to your next option.', 'good');
    });

    const wait = $('[data-go-waiting]', el);
    if (wait) wait.addEventListener('click', () => T.go('waiting'));
  }

  /* ================================================================
     7. Access panel for a route: can you actually get it.
     ================================================================ */
  function accessHtml(route) {
    const ctx = { age: T.state.youth.age };
    const checks = P.accessChecks(route, ctx);
    const sum = P.accessSummary(checks);
    const icon = { ok: 'tick', check: 'info', no: 'alert' };

    return '<div class="access-block access-' + sum.level + '">' +
      '<p class="access-head">' + I.svg(icon[sum.level]) + '<strong>Can you actually get it?</strong> ' +
      '<span>' + esc(sum.text) + '</span></p>' +
      '<ul class="access-list">' +
      checks.map(c => '<li class="a-' + c.status + '">' + I.svg(icon[c.status]) + esc(c.text) + '</li>').join('') +
      '</ul>' +
      (route.access && route.access.note ? '<p class="small">' + esc(route.access.note) + '</p>' : '') +
      '</div>';
  }

  /* ================================================================
     Fit, shown as a countable checklist first and a number second.
     ================================================================ */
  /* ================================================================
     Implausible combinations, named before somebody rings four services.
     ================================================================ */
  function renderTensions(answers, answered) {
    const box = $('#tensionPanel');
    if (!box) return;
    const list = window.TAYAFit.tensions(answers, answered);
    if (!list.length) { box.innerHTML = ''; return; }

    box.innerHTML = list.map(t =>
      '<div class="tension">' +
      '<p class="eyebrow">' + I.svg('info') + ' Worth knowing before you start ringing</p>' +
      '<h4>' + esc(t.title) + '</h4>' +
      '<p>' + esc(t.body) + '</p>' +
      '<p><strong>' + esc(t.usually) + '</strong></p>' +
      '<button type="button" class="btn secondary small" data-relax="' + esc(t.id) + '">' +
      'Show me what that would look like</button>' +
      '</div>').join('');

    $$('[data-relax]', box).forEach(b => b.addEventListener('click', () => {
      const t = window.TAYAFit.TENSIONS.find(x => x.id === b.dataset.relax);
      if (!t) return;
      T.track('tension_relaxed', { tension: t.id });
      Object.keys(t.relax).forEach(k => {
        T.state.youth.answers[k] = t.relax[k];
        T.state.youth.answered[k] = true;
      });
      if (window.TAYAYouth) { window.TAYAYouth.rerender(); window.TAYAYouth.setStep(3); }
      T.toast('Adjusted. You can change it back any time.', 'good');
    }));
  }


  /* ================================================================
     Card actions. Structured output, not conversational prose.
     ================================================================ */
  /* "Not for me" reranks immediately and says what it changed. This is where
     the person can literally watch the engine work. */
  const REJECT = [
    { id: 'cost',    icon: 'coin',   label: 'Costs too much',        barrier: 'cost' },
    { id: 'phone',   icon: 'phone',  label: 'I do not want to call', barrier: 'no-phone' },
    { id: 'wait',    icon: 'hourglass', label: 'I do not want to wait', barrier: 'wait' },
    { id: 'travel',  icon: 'pin',    label: 'Too hard to get there', barrier: 'travel' },
    { id: 'family',  icon: 'people', label: 'Does not fit my family', barrier: 'tell-parent' },
    { id: 'person',  icon: 'newface', label: 'I want someone different', barrier: null },
    { id: 'other',   icon: 'info',   label: 'Something else',        barrier: null }
  ];

  function showNotForMe(route) {
    T.openModal('What does not work about ' + route.name + '?',
      '<p>Tap whatever is true. TAYA will move this one down and reorder the rest, keeping what matters most to you.</p>' +
      '<div class="options cols" role="group" aria-label="What does not work">' +
      REJECT.map(r => '<button type="button" class="opt" data-reject="' + esc(r.id) + '">' +
        I.svg(r.icon) + '<span class="opt-text">' + esc(r.label) + '</span></button>').join('') +
      '</div><div id="rejectEcho" aria-live="polite"></div>',
      [{ label: 'Close' }]);

    $$('#modalBody [data-reject]').forEach(b => b.addEventListener('click', () => {
      applyReject(route, b.dataset.reject);
    }));
  }

  function applyReject(route, reasonId) {
    const reason = REJECT.find(r => r.id === reasonId);
    const st = T.state.youth;
    const before = Match.rank(st.answers, st.answered);
    const beforeTop = A.apply(before).rows.slice(0, 3).map(r => r.route.id);

    A.addOutcome('other', route.id);                       // set this one aside
    if (reason && reason.barrier) A.toggleBarrier(reason.barrier);
    T.track('not_for_me', { route: route.id, reason: reasonId });

    const after = A.apply(Match.rank(st.answers, st.answered));
    const afterTop = after.rows.slice(0, 3);
    const movedUp = afterTop.filter(r => beforeTop.indexOf(r.route.id) === -1);

    const el = $('#rejectEcho');
    if (el) {
      el.innerHTML = '<div class="callout good" style="margin-top:14px">' +
        '<p class="eyebrow">We changed your matches</p>' +
        (reason && reason.barrier
          ? '<p>' + esc((A.BARRIERS.find(x => x.id === reason.barrier) || {}).response || '') + '</p>'
          : '<p>' + esc(route.name) + ' has been set aside.</p>') +
        (movedUp.length
          ? '<p><strong>' + movedUp.length + ' option' + (movedUp.length > 1 ? 's' : '') + ' moved up.</strong></p>' +
            '<ul class="why-list">' + movedUp.map(r => '<li>' + esc(r.route.name) + '</li>').join('') + '</ul>'
          : '<p>Your order stayed the same, which means the rest already fit what you asked for.</p>') +
        '<button type="button" class="btn action-primary wide" data-see-updated>See my updated matches</button>' +
        '</div>';
      const b = $('[data-see-updated]', el);
      if (b) b.addEventListener('click', () => {
        T.closeModal();
        if (window.TAYAYouth) { window.TAYAYouth.renderRoutes(); window.TAYAYouth.setStep(3); }
        if (window.TAYAJourney) window.TAYAJourney.nudge('Matches updated', 'compass');
      });
    }
  }

  function init() {
    renderReadiness();
    $$('[data-barriers]').forEach(b => b.addEventListener('click', openBarriers));
  }

  return {
    init: init,
    renderProfile: renderProfile,
    renderStageA: renderStageA,
    renderReadiness: renderReadiness,
    renderOutcomes: renderOutcomes,
    openBarriers: openBarriers,
    accessHtml: accessHtml,
    showNotForMe: showNotForMe,
    REJECT: REJECT,
    renderSummaryStrip: renderSummaryStrip,
    explainProfile: explainProfile,
    renderTensions: renderTensions,
    applyReadiness: applyReadiness,
    IMPORTANCE_CLASS: IMPORTANCE_CLASS
  };
})();
