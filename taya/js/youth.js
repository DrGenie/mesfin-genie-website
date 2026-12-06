/* TAYA V16 - the young person's path.

   Design rules for this file, all of them deliberate:

   - Tap, do not type. Nothing on this path requires a young person to write a
     sentence about how they feel. Free text is optional and stays on the device.
   - No score, no screening quiz, no severity rating. TAYA asks what you want
     from a service, never how bad things are. Working out how bad things are is
     a job for a person, not a web page.
   - Nothing is hidden behind finishing. Help is one tap away on every screen,
     and the options list updates the moment you answer, so a young person who
     stops halfway still leaves with something useful.
   - Never suggests keeping things from adults. The privacy question is about
     what a service shares, and the safety exception is stated in plain words. */

window.TAYAYouth = (function () {
  'use strict';

  const T = window.TAYA;
  const M = window.TAYAModel;
  const S = window.TAYAServices;
  const I = window.TAYAIcons;
  const Match = window.TAYAMatch;
  const Lookup = window.TAYALookup;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  const st = T.state.youth;
  const STEPS = [
    { n: 1, label: 'Where you are' },
    { n: 2, label: 'What matters to you' },
    { n: 3, label: 'Your options' },
    { n: 4, label: 'Your plan' }
  ];

  let lastOrder = [];
  let answerVersion = 0;      // bumped on every answer
  let diffedVersion = -1;     // the version the cached movement belongs to
  let cachedMoves = null;

  /* ---------------- step rail ---------------- */
  function renderRail() {
    if (window.TAYAJourney) window.TAYAJourney.render('youth');
  }

  /* Exactly one dominant action per step, always in the same place, always
     naming what happens next. A screen with four equal buttons is a screen
     that has not answered "what should I do now". */
  function setNextAction() {
    const J = window.TAYAJourney;
    if (!J) return;
    const answered = Object.keys(st.answered).length;
    let cfg = null, target = null;

    if (st.step === 1) {
      cfg = {
        eyebrow: 'Next step',
        title: 'Tell us what matters to you',
        body: 'Six quick questions about what you want a service to be like. Not about how you feel.',
        hint: 'Next: tell us what matters to you',
        label: 'Next, what matters to me',
        onClick: () => { J.markDone('youth', 1); setStep(2); },
        secondary: [{ label: 'Skip the postcode', onClick: () => { J.markDone('youth', 1); setStep(2); } }]
      };
      target = 'youthNext1';

    } else if (st.step === 2) {
      const ready = answered > 0;
      cfg = {
        eyebrow: ready ? 'Next step' : 'When you are ready',
        ready: ready,
        title: ready ? 'See what matters most to you' : 'Tap any answer above to start',
        body: ready
          ? answered + ' of 10 answered. You can stop here, or answer more to sharpen the match.'
          : 'There are no wrong answers, and you can skip any question. You can also go straight to the options.',
        hint: ready ? answered + ' answered. Nothing else is required.' : 'Tap any answer to begin',
        label: ready ? 'Show my priorities' : 'Skip to the options',
        onClick: () => { J.markDone('youth', 2); ready ? showTransition() : setStep(3); },
        secondary: [{ label: 'Back', onClick: () => setStep(1) }]
      };
      target = 'youthNext2';

    } else if (st.step === 3) {
      const chosen = !!st.chosenRouteId;
      const route = chosen ? S.routes.find(r => r.id === st.chosenRouteId) : null;
      cfg = {
        eyebrow: chosen ? 'Next step' : 'Pick one first',
        ready: chosen,
        title: chosen ? 'Build my plan around ' + route.name : 'Choose whichever one suits you',
        body: chosen
          ? 'You get what to say, when to do it, and what to do if it does not work out.'
          : 'Tap Choose on any option above. You can change it later, and picking one is not a commitment.',
        hint: chosen ? 'Next: build your plan' : 'Tap Choose on whichever one suits you',
        label: chosen ? 'Build my plan' : 'Take me to the options',
        onClick: () => {
          if (chosen) { J.markDone('youth', 3); setStep(4); return; }
          const list = $('#youthRoutes');
          if (list) list.scrollIntoView({ behavior: 'smooth', block: 'start' });
          const first = $('#youthRoutes .route');
          if (first) {
            first.classList.add('needs-attention');
            setTimeout(() => first.classList.remove('needs-attention'), 2000);
          }
          if (window.TAYAJourney) window.TAYAJourney.nudge('Tap Choose on any option', 'compass');
        },
        secondary: [{ label: 'Change my answers', onClick: () => setStep(2) }]
      };
      target = 'youthNext3';

    } else {
      cfg = {
        hint: 'Your plan is ready',
        label: 'Take my next step',
        onClick: () => {
          const el = $('#contactPanel');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
        secondary: [
          { label: 'Share it', onClick: () => T.go('handover') },
          { label: 'Different option', onClick: () => setStep(3) }
        ]
      };
      // Step four already ends with its own finish card, so no inline copy.
      target = null;
    }

    J.setNext(cfg, target);
    ['youthNext1', 'youthNext2', 'youthNext3'].forEach(id => {
      if (id !== target) { const el = $('#' + id); if (el) el.innerHTML = ''; }
    });
  }

  /* The moment between answering and seeing results. Without it the tool jumps
     from questions to a list and the person never sees what it did. */
  function showTransition() {
    const P = window.TAYAProfile;
    const prof = P.profile(st.answers, st.answered);
    const rows = prof.ranked.slice(0, 5).map(r => ({
      icon: r.icon, label: r.shortLabel, value: r.choice,
      cls: window.TAYADynamic.IMPORTANCE_CLASS[r.importance]
    }));

    // The panel has to be visible before showTransition scrolls to it, or the
    // browser scrolls a display:none element and lands somewhere arbitrary.
    $$('#view-youth .subview').forEach(el => el.classList.remove('active'));
    $('#youthTransition').classList.add('active');
    window.TAYAJourney.showTransition({
      target: 'youthTransition',
      tag: 'Got it',
      title: 'This is what matters most to you',
      rows: rows,
      note: 'TAYA will now use these to sort the support options.',
      button: 'Find my best matches',
      secondaryLabel: 'Change an answer',
      onGo: () => setStep(3),
      onBack: () => setStep(2)
    });
    window.TAYAJourney.clearAction();
    T.track('transition_shown', { answered: prof.answeredCount });
  }

  function setStep(n) {
    const from = st.step;
    st.step = T.clamp(n, 1, 4);
    T.track('step_enter', { step: st.step, from: from });
    if (window.TAYAJourney) window.TAYAJourney.setCurrent('youth', st.step);
    renderRail();
    const trans = $('#youthTransition');
    if (trans) { trans.hidden = true; trans.classList.remove('active'); }
    $$('#view-youth .subview').forEach(el =>
      el.classList.toggle('active', el.id === 'youthStep' + st.step));
    setNextAction();
    if (st.step === 2 && window.TAYADynamic) {
      window.TAYADynamic.renderProfile('youthProfileLive', st.answers, st.answered);
    }
    if (st.step === 3) {
      renderRoutes();
      valuesSummary();
    }
    if (st.step === 4) {
      if (window.TAYADynamic) window.TAYADynamic.renderOutcomes();
      renderPlanReady();
      renderContactPanel();
      renderProgressLoop();
      renderFinish();
      if (window.TAYAJourney) window.TAYAJourney.markDone('youth', 4);
    }
    if (st.step === 4) renderPlan();
    // Take the person to the new content. Scrolling the view container left the
    // masthead and the step heading above the fold, so somebody who pressed Next
    // at the bottom of a long page still had to scroll up to find out what
    // happened. Go to the top of the page, which is always the right answer.
    T.scrollToTop();
    const head = $('#youthStep' + st.step + ' h2') || $('#youthStep' + st.step);
    if (head) { head.setAttribute('tabindex', '-1'); head.focus({ preventScroll: true }); }
  }

  /* ---------------- step 1, where you are ---------------- */
  function renderLocation() {
    const code = T.state.stateCode;
    const box = $('#youthLocationResult');

    if (!T.state.postcode) {
      box.innerHTML = '<p class="muted small">You can skip this. Everything still works, you just will not get your state line.</p>';
      return;
    }
    if (!code) {
      box.innerHTML = '<div class="callout warn"><p>That does not look like an Australian postcode. Check the four digits, or skip this step.</p></div>';
      return;
    }
    const line = S.stateLines[code];
    box.innerHTML = '<div class="callout good">' +
      '<p class="eyebrow">' + esc(S.stateNames[code]) + '</p>' +
      '<p>Your state has its own mental health phone line. It is now saved in your <strong>Get help now</strong> button, and it will show up in your plan.</p>' +
      '<p style="margin-bottom:0"><strong>' + esc(line.name) + '</strong><br>' +
      '<a class="phone-link" href="tel:' + esc(line.tel) + '">' + I.svg('phone') + esc(line.phone) + '</a><br>' +
      '<span class="small muted">' + esc(line.note) + '</span></p></div>';
  }

  /* ---------------- step 2, the questions ---------------- */
  function renderQuestions() {
    const intro = $('#youthNationalIntro');
    if (intro && window.TAYAPrior) {
      intro.innerHTML = '<div class="nat-intro">' + I.svg('people') +
        '<p><strong>You are not starting from nothing.</strong> Under each question you can see what most young ' +
        'Australians picked in a national study. Your answer replaces theirs, and that is what sorts your options.</p>' +
        '</div>';
    }
    const asked = M.attributes.filter(a => a.askYouth);
    const extra = M.attributes.filter(a => !a.askYouth);

    $('#youthQuestions').innerHTML = asked.map(a => questionHtml(a)).join('');
    $('#youthExtraQuestions').innerHTML = extra.map(a => questionHtml(a)).join('');
    bindOptions();
  }

  function questionHtml(a) {
    const cols = a.levels.length > 4 ? '' : ' cols';
    return '<section class="question">' +
      '<div class="question-head">' +
      '<h3>' + I.svg(a.icon) + '<span>' + esc(a.youthQuestion) + '</span></h3>' +
      '<p>' + esc(a.why) + '</p>' +
      '</div>' +
      '<div class="question-body">' +
      '<div class="options' + cols + '" role="group" aria-label="' + esc(a.youthQuestion) + '">' +
      a.levels.map(l => {
        const on = st.answers[a.key] === l.value;
        return '<button type="button" class="opt" aria-pressed="' + (on ? 'true' : 'false') +
          '" data-key="' + esc(a.key) + '" data-value="' + esc(l.value) + '">' +
          '<span class="tick">' + I.svg('tick') + '</span>' +
          (l.icon ? I.svg(l.icon) : '') +
          '<span class="opt-text">' + esc(l.youth) +
          (l.hint ? '<span class="opt-hint">' + esc(l.hint) + '</span>' : '') +
          '</span></button>';
      }).join('') +
      '</div>' +
      (a.safetyNote ? '<p class="safety-note">' + I.svg('shield') + ' ' + esc(a.safetyNote) + '</p>' : '') +
      '<div class="q-national" id="nat-' + esc(a.key) + '">' + nationalNote(a) + '</div>' +
      '</div></section>';
  }

  /* The single clearest place to show what the national study is for: right
     under the question, the moment somebody answers it. Before they answer it
     says what most young Australians picked. After, it says whether they agree.

     This is the link the tool was failing to make. A bar on a later screen is
     abstract. "You and most people picked the same thing" is not. */
  function nationalNote(a) {
    if (!window.TAYAPrior) return '';
    const n = window.TAYAPrior.national(a.key, 'youth');
    if (!n) return '';
    const modalLevel = a.levels.find(l => l.value === n.modal);
    const modalText = modalLevel ? modalLevel.youth : n.modal;
    const share = Math.round(n.share * 100);

    if (!st.answered[a.key]) {
      return '<p class="nat-line">' + I.svg('people') +
        '<span><strong>' + share + '% of young Australians</strong> picked ' +
        '&ldquo;' + esc(modalText) + '&rdquo; in the national study. ' +
        'There is no right answer, and yours is what counts here.</span></p>';
    }

    const agrees = st.answers[a.key] === n.modal;
    return '<p class="nat-line ' + (agrees ? 'agree' : 'differ') + '">' +
      I.svg(agrees ? 'people' : 'star') +
      (agrees
        ? '<span><strong>Same as most people.</strong> ' + share +
          '% of young Australians picked this too, so plenty of services are set up for it.</span>'
        : '<span><strong>You differ from most people, which is fine.</strong> ' + share +
          '% picked &ldquo;' + esc(modalText) + '&rdquo;. Yours is used instead of theirs from here on, ' +
          'and it may take one extra call to find.</span>') +
      '</p>';
  }

  function bindOptions() {
    $$('#view-youth .opt').forEach(b => b.addEventListener('click', () => {
      const key = b.dataset.key, value = b.dataset.value;
      st.answers[key] = value;
      st.answered[key] = true;
      answerVersion++;
      T.track('answer', { attribute: key, level: value });
      const group = b.parentElement;
      $$('.opt', group).forEach(o => o.setAttribute('aria-pressed', o === b ? 'true' : 'false'));
      updateLivePreview();
      const nat = $('#nat-' + key);
      if (nat) {
        nat.innerHTML = nationalNote(M.attributes.find(a => a.key === key));
        nat.classList.add('nat-flash');
        setTimeout(() => nat.classList.remove('nat-flash'), 900);
      }
      renderRoutes();
      if (window.TAYADynamic) {
        window.TAYADynamic.renderProfile('youthProfileLive', st.answers, st.answered);
        window.TAYADynamic.renderStageA(st.answers, st.answered);
      }
      if (window.TAYAExtras) window.TAYAExtras.autoSave();
      flashProfile();
      setNextAction();
      announceAnswer(key, value);
    }));
  }

  /* The list re-ranks the moment you answer, and this bar sticks to the top of
     step 2 so the effect is visible without scrolling back up. */
  function updateLivePreview() {
    const el = $('#youthLivePreview');
    if (!el) return;

    const answeredCount = Object.keys(st.answered).length;
    const total = M.attributes.filter(a => a.askYouth).length;

    if (!answeredCount) {
      el.innerHTML = '<div class="live-inner empty">' +
        '<div class="live-text"><span class="live-count">Nothing chosen yet</span>' +
        '<strong>Tap any answer below</strong>' +
        'Your options update straight away. You do not have to answer all of them.</div>' +
        '</div>';
      return;
    }

    const rows = Match.rank(st.answers, st.answered);
    const top = rows[0];

    el.innerHTML = '<div class="live-inner">' +
      '<div class="live-text">' +
      '<span class="live-count">' + answeredCount + ' of ' + total + ' answered</span>' +
      '<strong>Best fit so far: ' + esc(top.route.name) + '</strong>' +
      Math.round(top.youth.score * 100) + '% match, ' + esc(top.route.kind.toLowerCase()) +
      '</div>' +
      '<button type="button" class="btn small" data-jump-options>See all ' + S.routes.length + ' options</button>' +
      '</div>';

    const jump = $('[data-jump-options]', el);
    if (jump) jump.addEventListener('click', () => setStep(3));
  }

  function announceAnswer(key, value) {
    if (!window.TAYAJourney || !window.TAYAProfile) return;
    const P = window.TAYAProfile;
    const prof = P.profile(st.answers, st.answered);
    const pos = prof.ranked.findIndex(r => r.key === key);
    const label = P.shortLabel(key);
    if (pos === 0) window.TAYAJourney.nudge('Now your top priority', 'star');
    else if (pos > -1 && pos < 3) window.TAYAJourney.nudge('Moved into your top three', 'sliders');
    else window.TAYAJourney.nudge('Saved', 'check');
  }

  /* After an answer, draw attention to the panel that changed. Without this the
     page sits still and the tool feels static even though it just recalculated. */
  let flashTimer = null;
  function flashProfile() {
    const el = $('#youthProfileLive');
    if (!el) return;
    el.classList.remove('just-updated');
    // Reflow, so the animation restarts when answers come in quickly.
    void el.offsetWidth;
    el.classList.add('just-updated');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => el.classList.remove('just-updated'), 1200);
  }

  /* ---------------- values clarification feedback ----------------
     IPDAS asks a decision aid to help people clarify what matters to them and
     to reflect it back, rather than silently converting answers into a score.
     This is that reflection, and it also happens to be the moment a young
     person sees that the tool was listening. */
  function valuesSummary() {
    const keys = Object.keys(st.answered);
    const el = $('#youthValues');
    if (!el) return;

    if (!keys.length) {
      el.innerHTML = '';
      return;
    }

    const lines = keys.map(k => {
      const a = Match.attrByKey[k];
      const lvl = a.levels.find(l => l.value === st.answers[k]);
      return { label: a.youthQuestion.replace(/\?$/, ''), value: lvl ? lvl.youth : st.answers[k], icon: a.icon };
    });

    el.innerHTML = '<div class="values-card">' +
      '<p class="eyebrow">What matters most to you</p>' +
      '<p class="small muted" style="margin-bottom:12px">This is what you told us. If any of it is wrong, ' +
      'go back and change it, because the whole list below is built on this.</p>' +
      '<ul class="values-list">' +
      lines.map(l => '<li>' + I.svg(l.icon) + '<span><strong>' + esc(l.value) + '</strong><br>' +
        '<span class="small muted">' + esc(l.label) + '</span></span></li>').join('') +
      '</ul>' +
      '<button type="button" class="btn secondary small" data-ynext="2">Change any of this</button>' +
      '</div>';

    const b = $('[data-ynext="2"]', el);
    if (b) b.addEventListener('click', () => setStep(2));
  }

  /* ---------------- step 3, the route cards ---------------- */
  function renderRoutes() {
    const ranked = Match.rank(st.answers, st.answered);
    const applied = window.TAYAAdapt ? window.TAYAAdapt.apply(ranked) : { rows: ranked, notes: [] };
    const rows = applied.rows;
    const order = rows.map(r => r.route.id);
    const personalised = Object.keys(st.answered).length > 0;

    // Movement is diffed once per answer and then cached, so it survives the
    // trip from step 2 to step 3. Diffing on every render would consume the
    // change on the render the answer itself triggered, and the person would
    // arrive at the list to find nothing had apparently moved.
    let moves;
    if (window.TAYAProfile && diffedVersion !== answerVersion) {
      moves = window.TAYAProfile.diff(order);
      cachedMoves = moves;
      diffedVersion = answerVersion;
    } else {
      moves = cachedMoves || order.map(() => 'same');
    }

    const notes = $('#adaptNotes');
    if (notes) {
      notes.innerHTML = applied.notes.length
        ? '<div class="callout good"><p style="margin:0"><strong>Filtered for you.</strong> ' +
          esc(applied.notes.join(' ')) + ' <button type="button" class="btn ghost small" data-barriers>Change this</button></p></div>'
        : '';
      $$('[data-barriers]', notes).forEach(b =>
        b.addEventListener('click', () => window.TAYADynamic.openBarriers()));
    }

    if (window.TAYADynamic) {
      window.TAYADynamic.renderSummaryStrip(st.answers, st.answered, moves, rows);
      window.TAYADynamic.renderTensions(st.answers, st.answered);
    }

    $('#youthRoutes').innerHTML = rows.map((row, i) => routeCard(row, i, personalised, moves[i])).join('');
    lastOrder = order;

    $$('#youthRoutes [data-choose]').forEach(b => b.addEventListener('click', () => {
      st.chosenRouteId = b.dataset.choose;
      T.track('route_chosen', { route: b.dataset.choose });
      if (window.TAYAJourney) window.TAYAJourney.markDone('youth', 3);
      renderRoutes();
      setNextAction();
      if (window.TAYAExtras) window.TAYAExtras.autoSave();
      const r = S.routes.find(x => x.id === st.chosenRouteId);
      if (window.TAYAJourney) window.TAYAJourney.nudge('Chosen: ' + (r ? r.name : 'this option'), 'check');
    }));

    $$('#youthRoutes [data-notforme]').forEach(b => b.addEventListener('click', () => {
      const r = S.routes.find(x => x.id === b.dataset.notforme);
      if (r && window.TAYADynamic) window.TAYADynamic.showNotForMe(r);
    }));

    const summary = $('#youthRouteSummary');
    const answeredCount = Object.keys(st.answered).length;
    summary.textContent = answeredCount
      ? 'Sorted by how well each one fits your ' + answeredCount +
        (answeredCount === 1 ? ' answer' : ' answers') + '. Change an answer and this reorders straight away.'
      : 'You have not answered anything yet, so there is no match score to show. These are ordered by how quickly you can reach a real person. Answer a few questions in step 2 and this becomes yours.';
  }

  /* Explicit badges about how you get in, not a colour standing for a waiting
     time TAYA does not know. The old green-means-today stripe read as live
     availability, which contradicted the tool's own position on wait times. */
  function accessBadges(route) {
    const a = route.access || {};
    const out = [];

    if (route.speed === 'today' && (route.features.mode || []).length) {
      out.push('<span class="badge now">' + I.svg('chat') + 'Contact available now</span>');
    }
    if (a.referral === 'required') out.push('<span class="badge ref">' + I.svg('referral') + 'Referral required</span>');
    else if (a.referral === 'sometimes') out.push('<span class="badge ref">' + I.svg('referral') + 'May need a referral</span>');
    if ((route.features.provider || []).indexOf('Something I do myself online') !== -1) {
      out.push('<span class="badge self">' + I.svg('online') + 'Self directed access</span>');
    }
    if (a.newPeople === 'varies' || a.costCertainty === 'ask') {
      out.push('<span class="badge check">' + I.svg('info') + 'Check current availability</span>');
    }
    return out.join('');
  }

  /* A card is a decision, not a dossier.

     The previous version put everything on the face of the card: chips, a fit
     checklist, reasons, mode chips, an access block, an honest note and four
     actions. Eight of those ran to sixteen screens of scrolling, which is not a
     list anybody reads, it is a list people give up on.

     So the face carries only what is needed to choose: what it is, how well it
     fits, and whether there is anything to check. Everything else sits behind
     one disclosure, unchanged and one tap away. */
  function routeCard(row, i, personalised, move) {
    const r = row.route;
    const moved = (move === 'up' || move === 'down') ? ' moved' : '';
    const chosen = st.chosenRouteId === r.id;
    const F = window.TAYAFit;
    const head = personalised ? F.headline(r, st.answers, st.answered, row.youth.score, 'youth') : null;
    const access = window.TAYAProfile.accessSummary(window.TAYAProfile.accessChecks(r, { age: st.age }));

    const icons = { matched: 'check', close: 'info', missed: 'alert', unknown: 'info' };
    const words = { matched: 'matched', close: 'close', missed: 'not matched', unknown: 'not published, ask them' };

    return '<article class="route' + moved + (chosen ? ' is-chosen' : '') + '" data-speed="' + esc(r.speed) + '">' +
      '<div class="route-stripe" aria-hidden="true"></div>' +
      '<div class="route-body">' +

      '<div class="route-top">' +
        '<div class="route-title"><h3>' + esc(r.name) + '</h3>' +
        '<p class="route-kind">' + esc(r.kind) + '</p></div>' +
        (personalised && i === 0 ? '<span class="route-rank">Best fit</span>' : '') +
        (move === 'up' ? '<span class="move-badge up">Moved up</span>'
         : move === 'down' ? '<span class="move-badge down">Moved down</span>' : '') +
      '</div>' +

      // One line that answers "is this for me", and one that answers
      // "can I actually get it". Nothing else on the face.
      (head
        ? '<p class="card-fit fit-' + head.tone + '">' + I.svg('check') +
          '<span><strong>' + esc(head.band.replace(' preference fit', ' fit')) + '</strong> &middot; ' +
          esc(head.countText) + '</span></p>'
        : '<p class="card-fit fit-moderate">' + I.svg('info') +
          '<span>Answer a few questions and this shows how well it fits</span></p>') +

      '<div class="chips">' +
        '<span class="chip ' + (r.cost === 'Free' ? 'free' : '') + '">' + I.svg('coin') + esc(r.cost) + '</span>' +
        accessBadges(r) +
      '</div>' +

      '<div class="route-actions">' +
        '<button type="button" class="btn ' + (chosen ? 'chosen' : 'action-primary') + ' wide" data-choose="' + esc(r.id) + '">' +
          (chosen ? I.svg('check') + ' Chosen' : 'Choose this option') + '</button>' +
      '</div>' +

      '<details class="route-more">' +
      '<summary>' + (access.level === 'ok' ? 'More about this' : 'More, plus ' + esc(access.text.toLowerCase())) + '</summary>' +
      '<div class="route-more-body">' +

        '<p>' + esc(r.plain) + '</p>' +

        (head && head.features.length
          ? '<h4>How it matches you</h4><ul class="fit-list">' +
            head.features.map(f =>
              '<li class="f-' + f.status + '">' + I.svg(icons[f.status]) +
              '<span class="f-label">' + esc(f.label) + '</span>' +
              '<span class="f-status">' + esc(words[f.status]) + '</span></li>').join('') + '</ul>'
          : '') +

        (window.TAYADynamic ? window.TAYADynamic.accessHtml(r) : '') +

        // How much this service actually publishes. A score built on three
        // facts deserves less weight than one built on ten, so it is shown
        // rather than buried.
        (function () {
          const c = F.completeness(r);
          return '<div class="fit-completeness comp-' + c.tone + '">' + I.svg('info') +
            '<span><strong>' + esc(c.label) + '</strong> ' + c.known + ' of ' + c.total +
            ' things published. ' + esc(c.note) + '</span></div>';
        })() +

        '<div class="honest"><strong>Worth knowing</strong>' + esc(r.honest) + '</div>' +

        // The modelling number survives, one level down, labelled for what it is.
        (personalised
          ? '<p class="fit-model">Research model detail: ' + Math.round(row.youth.score * 100) +
            '% illustrative preference fit' +
            (row.parent ? ', parent ' + Math.round(row.parent.score * 100) + '%' : '') + '</p>'
          : '') +

        '<div class="card-mini">' +
          (r.tel ? '<a class="btn ghost small" href="tel:' + esc(r.tel) + '">' + I.svg('phone') + ' ' + esc(r.phone) + '</a>' : '') +
          '<a class="btn ghost small" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.actionLabel) + '</a>' +
          '<button type="button" class="btn ghost small" data-notforme="' + esc(r.id) + '">Not for me</button>' +
        '</div>' +

      '</div></details>' +
      '</div></article>';
  }

  /* ---------------- step 4, the plan ---------------- */
  function questionsToAsk(route) {
    const base = [
      'How long will I be waiting before I actually talk to someone?',
      'Will it cost anything, including if I come back?',
      'What will you tell my parent or carer, and what stays between us?',
      'What happens if this is not the right service for me?'
    ];
    if (route && route.speed === 'varies') base.unshift('Are you taking new people at the moment?');
    if (route && route.id === 'gp') base.unshift('Can I have a longer appointment to talk about how I have been going?');
    return base;
  }

  function scriptFor(route) {
    if (!route) return 'Hi, I am ' + (T.state.postcode ? 'in ' + T.state.postcode : 'a young person') +
      ' and I have been feeling anxious a lot. I do not really know where to start. Can you help me work out what to do next?';
    if (route.id === 'gp') return 'Hi, I would like to book an appointment. I have been feeling really anxious and I want to talk to the doctor about it. Could I have a longer appointment please?';
    if (route.id === 'school') return 'Hi, I would like to talk to the school counsellor. I have been feeling anxious and I want some help with it.';
    if (route.id === 'headspace-centre') return 'Hi, I am ' + '[your age]' + ' and I want to talk to someone about anxiety. Are you taking new people, and what do I need to do to start?';
    return 'Hi, I have been feeling anxious a lot lately and I want to talk to someone about it. I am not sure what I need yet.';
  }

  function renderPlan() {
    const route = S.routes.find(r => r.id === st.chosenRouteId);
    const box = $('#youthPlan');
    const line = T.state.stateCode ? S.stateLines[T.state.stateCode] : null;

    if (!route) {
      box.innerHTML = '<div class="callout warn"><p style="margin:0">You have not picked an option yet. ' +
        'Go back to step 3 and choose one, or just start with Kids Helpline. ' +
        'They will help you work out the rest, and they are open right now.</p></div>' +
        '<div class="btn-row" style="margin-top:16px">' +
        '<button type="button" class="btn" data-back-3>Back to my options</button>' +
        '<a class="btn secondary" href="tel:1800551800">' + I.svg('phone') + ' Call Kids Helpline 1800 55 1800</a>' +
        '</div>';
      const b = $('[data-back-3]', box);
      if (b) b.addEventListener('click', () => setStep(3));
      return;
    }

    const qs = questionsToAsk(route);
    const script = scriptFor(route);

    box.innerHTML =
      '<div class="card">' +
      '<p class="eyebrow">Your plan</p>' +
      '<h3 style="margin-bottom:4px">' + esc(route.name) + '</h3>' +
      '<p class="muted" style="margin-bottom:16px">' + esc(route.kind) + '</p>' +

      '<div class="plan-step"><div class="plan-num">1</div><div>' +
        '<h4>Tell one person</h4>' +
        '<p>Doing this on your own is harder than it needs to be. Pick one adult you trust and tell them you want to sort this out. ' +
        'A parent or carer, an aunty or uncle, a school counsellor, a coach, an older sibling, a family friend. ' +
        'You do not have to explain everything. You can just show them this plan.</p>' +
        '<div class="script"><q>' + esc('I have been feeling anxious a lot and I want to talk to someone about it. Can you help me do this bit?') + '</q></div>' +
      '</div></div>' +

      '<div class="plan-step"><div class="plan-num">2</div><div>' +
        '<h4>Make contact</h4>' +
        '<p>' + esc(route.plain) + '</p>' +
        '<div class="script"><p class="small muted" style="margin-bottom:6px">If you do not know what to say, say this:</p><q>' + esc(script) + '</q></div>' +
        '<div class="btn-row">' +
        (route.tel ? '<a class="btn" href="tel:' + esc(route.tel) + '">' + I.svg('phone') + ' Call ' + esc(route.phone) + '</a>' : '') +
        '<a class="btn' + (route.tel ? ' secondary' : '') + '" href="' + esc(route.url) + '" target="_blank" rel="noopener">' + esc(route.actionLabel) + '</a>' +
        '</div>' +
      '</div></div>' +

      '<div class="plan-step"><div class="plan-num">3</div><div>' +
        '<h4>Ask these questions</h4>' +
        '<p>These are the things TAYA could not tell you, because they change too often to be worth storing. Ask them and you will know where you stand.</p>' +
        '<ul class="checklist">' + qs.map(q =>
          '<li>' + I.svg('info') + '<span>' + esc(q) + '</span></li>').join('') + '</ul>' +
      '</div></div>' +

      '<div class="plan-step"><div class="plan-num">4</div><div>' +
        '<h4>If it does not work out</h4>' +
        '<p>Services get full, or they turn out not to be the right fit. That is not you failing, and it is not the end of the road. ' +
        'Go back to step 3 and pick a different one, or ring Medicare Mental Health on ' +
        '<a href="tel:1800595212">1800 595 212</a> and tell them what happened. Finding the next option is literally their job.</p>' +
        (line ? '<p>In ' + esc(S.stateNames[T.state.stateCode]) + ' you can also call <strong>' + esc(line.name) + '</strong> on ' +
          '<a href="tel:' + esc(line.tel) + '">' + esc(line.phone) + '</a>.</p>' : '') +
      '</div></div>' +

      '<div class="callout urgent" style="margin-top:8px">' +
        '<h3 style="margin-bottom:6px">While you are waiting</h3>' +
        '<p style="margin-bottom:6px">You do not have to wait quietly. Kids Helpline is open every hour of every day, ' +
        'and you can ring them as many times as you want, about anything, including just to say the waiting is hard.</p>' +
        '<a class="phone-link" href="tel:1800551800">' + I.svg('phone') + '1800 55 1800</a>' +
      '</div>' +

      '</div>';

    renderLookup();
    if (window.TAYAExtras) window.TAYAExtras.renderCommitmentBlock();
  }

  /* ---------------- step 4 as an action tool ---------------- */
  function renderPlanReady() {
    const box = $('#planReady');
    if (!box) return;
    const route = S.routes.find(r => r.id === st.chosenRouteId);
    if (!route) {
      box.innerHTML = '<div class="callout warn"><h3>You have not picked an option yet</h3>' +
        '<p style="margin-bottom:12px">Go back and choose one, or start with Kids Helpline. They are open right now ' +
        'and they will help you work out the rest.</p>' +
        '<div class="btn-row"><button type="button" class="btn action-primary" data-back-3>See my options</button>' +
        '<a class="btn secondary" href="tel:1800551800">' + I.svg('phone') + ' Call 1800 55 1800</a></div></div>';
      const b = $('[data-back-3]', box);
      if (b) b.addEventListener('click', () => setStep(3));
      return;
    }

    const why = window.TAYAProfile.profile(st.answers, st.answered).ranked.slice(0, 3);
    box.innerHTML = '<div class="plan-ready">' +
      '<p class="ready-tag">' + I.svg('check') + 'Your plan is ready</p>' +
      '<h2>Your next step</h2>' +
      '<p class="ready-service">Contact <strong>' + esc(route.name) + '</strong></p>' +
      (why.length
        ? '<p class="small muted" style="margin-bottom:6px">You chose this because it matches what matters most to you:</p>' +
          '<ul class="ready-why">' + why.map(w =>
            '<li>' + I.svg('check') + esc(w.shortLabel) + '</li>').join('') + '</ul>'
        : '') +
      '</div>';
  }

  /* Only the contact routes that actually exist for this service. */
  function renderContactPanel() {
    const box = $('#contactPanel');
    if (!box) return;
    const route = S.routes.find(r => r.id === st.chosenRouteId);
    if (!route) { box.innerHTML = ''; return; }

    const ways = [];
    if (route.secondaryUrl && /chat/i.test(route.secondaryLabel || '')) {
      ways.push({ icon: 'chat', label: 'Start a chat', href: route.secondaryUrl, ext: true });
    }
    if (route.tel) ways.push({ icon: 'phone', label: 'Call ' + route.phone, href: 'tel:' + route.tel });
    ways.push({ icon: 'globe', label: route.actionLabel, href: route.url, ext: true });
    if (route.secondaryUrl && !/chat/i.test(route.secondaryLabel || '')) {
      ways.push({ icon: 'pin', label: route.secondaryLabel, href: route.secondaryUrl, ext: true });
    }

    box.innerHTML = '<div class="contact-panel">' +
      '<h3>How to get in touch</h3>' +
      '<div class="contact-ways">' +
      ways.map(w => '<a class="contact-way" href="' + esc(w.href) + '"' +
        (w.ext ? ' target="_blank" rel="noopener"' : '') + '>' +
        I.svg(w.icon) + '<span>' + esc(w.label) + '</span>' + I.svg('next') + '</a>').join('') +
      '</div>' +
      '<div class="not-ready">' +
      '<p><strong>Not ready yet?</strong> Most people stall here because they do not know what happens next.</p>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn secondary" data-what-happens>Show me what to expect</button>' +
      '<button type="button" class="btn secondary" data-right-now>I need something right now</button>' +
      '</div></div></div>';

    $$('[data-what-happens]', box).forEach(b =>
      b.addEventListener('click', () => window.TAYAExtras.openWhatHappens()));
    $$('[data-right-now]', box).forEach(b =>
      b.addEventListener('click', () => window.TAYAExtras.openRightNow()));
  }

  /* The follow-through loop. TAYA no longer ends at a recommendation. */
  const LOOP = [
    { id: 'found',     label: 'Found an option' },
    { id: 'contacted', label: 'Contacted them' },
    { id: 'waiting',   label: 'Waiting to hear back' },
    { id: 'booked',    label: 'Appointment booked' }
  ];

  function renderProgressLoop() {
    const box = $('#progressLoop');
    if (!box) return;
    if (!st.chosenRouteId) { box.innerHTML = ''; return; }
    if (!st.loop) st.loop = { found: true };

    box.innerHTML = '<div class="loop-panel">' +
      '<h3>Where are you up to?</h3>' +
      '<p class="small muted">Tap when something changes. TAYA picks up from there instead of starting again.</p>' +
      '<ol class="loop-list">' +
      LOOP.map(x => '<li><button type="button" class="loop-item' + (st.loop[x.id] ? ' on' : '') + '" ' +
        'data-loop="' + esc(x.id) + '" aria-pressed="' + !!st.loop[x.id] + '">' +
        I.svg(st.loop[x.id] ? 'check' : 'circle') + '<span>' + esc(x.label) + '</span></button></li>').join('') +
      '</ol>' +
      '<div id="loopEcho" aria-live="polite"></div>' +
      '<div class="btn-row" style="margin-top:14px">' +
      '<button type="button" class="btn secondary" data-go="waiting">Open my waiting plan</button>' +
      '<button type="button" class="btn secondary" id="loopFailed">This did not work</button>' +
      '</div></div>';

    $$('[data-loop]', box).forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.loop;
      st.loop[id] = !st.loop[id];
      T.track('loop_updated', { stage: id, on: !!st.loop[id] });
      renderProgressLoop();
      if (id === 'contacted' && st.loop.contacted) askWhatHappened();
      if (id === 'waiting' && st.loop.waiting) {
        const e = $('#loopEcho');
        if (e) e.innerHTML = '<div class="callout good" style="margin-top:12px"><p style="margin:0">' +
          'Waiting is where most people are left alone. There is a checklist for it.</p>' +
          '<button type="button" class="btn small" data-go="waiting" style="margin-top:10px">Open my waiting plan</button></div>';
        $$('[data-go]', $('#loopEcho')).forEach(x => x.addEventListener('click', () => T.go('waiting')));
      }
      if (window.TAYAExtras) window.TAYAExtras.autoSave();
    }));

    $$('[data-go]', box).forEach(b => b.addEventListener('click', () => T.go(b.dataset.go)));
    const f = $('#loopFailed');
    if (f) f.addEventListener('click', () => {
      const panel = $('#outcomePanel');
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function askWhatHappened() {
    const panel = $('#outcomePanel');
    if (panel) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      panel.classList.add('needs-attention');
      setTimeout(() => panel.classList.remove('needs-attention'), 2000);
    }
  }

  /* The journey used to trail off into panels. This is the end of it: three
     things a person might actually want to do next, named. */
  function renderFinish() {
    const box = $('#youthFinish');
    if (!box) return;
    const route = S.routes.find(r => r.id === st.chosenRouteId);
    if (!route) { box.innerHTML = ''; return; }

    box.innerHTML = '<div class="finish-card">' +
      '<p class="finish-tag">' + I.svg('check') + 'That is everything</p>' +
      '<h2>You are done here</h2>' +
      '<p>You know what you want, which option fits, and what to say. The only thing left is the ' +
      'contact itself, and it does not have to be today.</p>' +
      '<div class="finish-grid">' +
      '<button type="button" class="finish-opt" data-fin="contact">' + I.svg('phone') +
      '<strong>Contact ' + esc(route.name) + '</strong><span>The thing you came here to do</span></button>' +
      '<button type="button" class="finish-opt" data-fin="share">' + I.svg('handover') +
      '<strong>Show someone</strong><span>A card for a parent, GP or counsellor</span></button>' +
      '<button type="button" class="finish-opt" data-fin="later">' + I.svg('clock') +
      '<strong>Keep it for later</strong><span>Save or print it and come back</span></button>' +
      '</div>' +
      '<p class="small muted" style="margin:16px 0 0">If you are not ready, that is a fine answer. ' +
      'Kids Helpline is open every hour of every day and you do not need a reason to ring: ' +
      '<a href="tel:1800551800">1800 55 1800</a>.</p>' +
      '</div>';

    $$('[data-fin]', box).forEach(b => b.addEventListener('click', () => {
      const what = b.dataset.fin;
      T.track('finish_choice', { choice: what });
      if (what === 'contact') {
        const el = $('#contactPanel');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (what === 'share') {
        T.go('handover');
      } else {
        const el = $('#shareBlock');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }));
  }

  /* ---------------- Live Lookup block ---------------- */
  function renderLookup() {
    const ctx = { postcode: T.state.postcode, stateCode: T.state.stateCode, answers: st.answers };
    const items = Lookup.build(ctx);

    $('#youthLookup').innerHTML = items.map(it =>
      '<div class="lookup-item">' +
      '<div><h4>' + esc(it.label) + '</h4>' +
      '<span class="lookup-owner">' + esc(it.owner) + '</span>' +
      '<p class="lookup-what">' + esc(it.what) + '</p>' +
      '<p class="small muted" style="margin:6px 0 0">' + I.svg('search') + ' ' + esc(it.instruction) + '</p></div>' +
      '<a class="btn secondary" href="' + esc(it.url) + '" target="_blank" rel="noopener">Open search</a>' +
      '</div>'
    ).join('');

    const copyBtn = $('#youthCopyLookup');
    if (copyBtn && !copyBtn.dataset.bound) {
      copyBtn.dataset.bound = '1';
      copyBtn.addEventListener('click', () => T.copy(
        Lookup.asText({ postcode: T.state.postcode, stateCode: T.state.stateCode, answers: st.answers }),
        'Searches copied. Paste them anywhere.'
      ));
    }
  }

  /* ---------------- plain text plan ---------------- */
  function planText() {
    const route = S.routes.find(r => r.id === st.chosenRouteId);
    const line = T.state.stateCode ? S.stateLines[T.state.stateCode] : null;
    const L = [];
    L.push('MY PLAN', '');
    L.push('If I am not safe: 000');
    L.push('Kids Helpline, any time, any reason: 1800 55 1800');
    L.push('Lifeline: 13 11 14');
    if (line) L.push(line.name + ': ' + line.phone);
    L.push('');
    if (route) {
      L.push('What I am going to try: ' + route.name);
      L.push(route.kind);
      L.push(route.plain, '');
      if (route.phone) L.push('Phone: ' + route.phone);
      L.push('Website: ' + route.url, '');
      L.push('What I can say:');
      L.push('  "' + scriptFor(route) + '"', '');
      L.push('What to ask them:');
      questionsToAsk(route).forEach((q, i) => L.push('  ' + (i + 1) + '. ' + q));
      L.push('');
      L.push('Worth knowing: ' + route.honest, '');
    } else {
      L.push('I have not picked an option yet. Kids Helpline can help me work it out.', '');
    }
    const commit = window.TAYAExtras ? window.TAYAExtras.commitmentText() : '';
    if (commit) L.push(commit, '');
    const vals = Object.keys(st.answered);
    if (vals.length) {
      L.push('What I said matters to me:');
      vals.forEach(k => {
        const a = Match.attrByKey[k];
        const lvl = a.levels.find(l => l.value === st.answers[k]);
        L.push('  ' + a.youthQuestion.replace(/\?$/, '') + ': ' + (lvl ? lvl.youth : st.answers[k]));
      });
      L.push('');
    }
    const reach = window.TAYAReach ? window.TAYAReach.extrasText() : '';
    if (reach) { L.push('---', ''); L.push(reach); }
    L.push('Who I am going to tell: ______________________', '');
    L.push('---');
    L.push('Made with TAYA, a research prototype. Match scores are simulated planning figures,');
    L.push('not medical advice. Always confirm details with the service itself.');
    return L.join('\n');
  }

  /* ---------------- wiring ---------------- */
  function init() {
    // The starting point is what young Australians told the study, not an
    // arbitrary default. Anything the person does not answer stays there, and
    // the interface says where it came from.
    if (window.TAYAPrior) {
      st.answers = Object.assign({}, window.TAYAPrior.startingAnswers('youth'));
    }
    renderRail();
    renderQuestions();
    updateLivePreview();
    renderRoutes();   // populate straight away so the panel is never empty
    valuesSummary();
    if (window.TAYADynamic) {
      window.TAYADynamic.renderProfile('youthProfileLive', st.answers, st.answered);
      window.TAYADynamic.renderStageA(st.answers, st.answered);
    }
    renderLocation();
    renderLookup();

    $('#youthPostcode').addEventListener('input', e => {
      const v = e.target.value.replace(/\D/g, '').slice(0, 4);
      e.target.value = v;
      T.setPostcode(v);
      T.track('location_set', { state: T.state.stateCode || 'unknown' });
      renderLocation();
      renderLookup();
    });

    $$('#view-youth [data-ynext]').forEach(b =>
      b.addEventListener('click', () => setStep(Number(b.dataset.ynext))));

    // The optional questions moved into a native disclosure, so no toggle is
    // needed. Native details also works with no JavaScript at all.

    $('#youthReset').addEventListener('click', () => {
      T.openModal('Start again?', '<p>This clears your answers and your plan from this browser. Nothing was ever sent anywhere, so there is nothing else to delete.</p>',
        [{ label: 'Cancel', secondary: true }, { label: 'Start again', onClick: reset }]);
    });

    $('#youthPrint').addEventListener('click', () => { T.track('plan_printed'); window.print(); });
    $('#youthCopyPlan').addEventListener('click', () => { T.track('plan_copied'); T.copy(planText(), 'Plan copied. Paste it into your notes or send it to someone.'); });
    $('#youthSavePlan').addEventListener('click', () => { T.track('plan_saved'); T.download('my-taya-plan.txt', planText()); });

    $('#youthShare').addEventListener('change', e => {
      st.shareWithParent = e.target.checked;
      T.toast(e.target.checked
        ? 'Your answers will now show in the compare screen on this device.'
        : 'Your answers are hidden again.', 'good');
      if (window.TAYAParent) window.TAYAParent.refreshCompare();
    });
  }

  function reset() {
    st.answers = T.clone(M.defaultYouth);
    st.answered = {};
    st.chosenRouteId = null;
    st.shareWithParent = false;
    T.state.commitment = null;
    answerVersion = 0; diffedVersion = -1; cachedMoves = null;
    if (window.TAYAProfile) window.TAYAProfile.resetMovement();
    if (window.TAYAAdapt) window.TAYAAdapt.reset();
    const share = $('#youthShare');
    if (share) share.checked = false;
    if (window.TAYAExtras) window.TAYAExtras.forget();
    renderQuestions();
    updateLivePreview();
    setStep(1);
    T.toast('Cleared.', 'good');
  }

  function rerender() {
    renderQuestions();
    updateLivePreview();
    renderRoutes();
    valuesSummary();
    renderLocation();
    renderLookup();
    if (st.chosenRouteId) renderPlan();
  }

  return { init: init, setStep: setStep, planText: planText, renderRoutes: renderRoutes,
           rerender: rerender, flashProfile: flashProfile, setNextAction: setNextAction,
           renderProgressLoop: renderProgressLoop };
})();
