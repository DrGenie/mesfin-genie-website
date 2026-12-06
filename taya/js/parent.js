/* TAYA V16 - the parent and carer path.

   Two rules that are not negotiable in this file:

   1. Youth and parent answers are never merged into a single family score.
      They sit side by side. Where they differ, the difference is shown, because
      the difference is the useful part. Averaging it away would hide exactly
      the thing a family needs to talk about.

   2. A parent cannot see the young person's answers unless the young person
      turns sharing on themselves, on this device. The toggle lives on the
      young person's screen, not this one. */

window.TAYAParent = (function () {
  'use strict';

  const T = window.TAYA;
  const M = window.TAYAModel;
  const S = window.TAYAServices;
  const I = window.TAYAIcons;
  const Match = window.TAYAMatch;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  const st = T.state.parent;

  /* The prediction set. Asking a parent what they think matters to their child,
     separately from what they want themselves, turns a scoring problem into a
     conversation. Australian data finds only fair adolescent-parent agreement
     on whether care is needed, so the gap is the interesting part. */
  if (!st.predicted) { st.predicted = {}; st.predictedAnswered = {}; }

  function renderQuestions() {
    $('#parentQuestions').innerHTML = M.attributes.map(a => {
      const cols = a.levels.length > 4 ? '' : ' cols';
      return '<section class="question">' +
        '<div class="question-head">' +
        '<h3>' + I.svg(a.icon) + '<span>' + esc(a.parentQuestion) + '</span></h3>' +
        '<p>' + esc(a.why) + '</p></div>' +
        '<div class="question-body">' +
        '<div class="options' + cols + '" role="group" aria-label="' + esc(a.parentQuestion) + '">' +
        a.levels.map(l => {
          const on = st.answers[a.key] === l.value;
          return '<button type="button" class="opt" aria-pressed="' + (on ? 'true' : 'false') +
            '" data-pkey="' + esc(a.key) + '" data-pvalue="' + esc(l.value) + '">' +
            '<span class="tick">' + I.svg('tick') + '</span>' +
            '<span class="opt-text">' + esc(l.youth) + '</span></button>';
        }).join('') +
        '</div>' +
        (a.safetyNote ? '<p class="safety-note">' + I.svg('shield') + ' ' + esc(a.safetyNote) + '</p>' : '') +
        '</div></section>';
    }).join('');

    $$('#parentQuestions .opt').forEach(b => b.addEventListener('click', () => {
      st.answers[b.dataset.pkey] = b.dataset.pvalue;
      st.answered[b.dataset.pkey] = true;
      setNextAction();
      $$('.opt', b.parentElement).forEach(o => o.setAttribute('aria-pressed', o === b ? 'true' : 'false'));
      renderRoutes();
      refreshCompare();
    }));
  }

  function renderRoutes() {
    const rows = Match.rank(st.answers, st.answered);
    $('#parentRoutes').innerHTML = rows.map((row, i) => {
      const r = row.route;
      const unknowns = Match.unknownLabels({ route: r, youth: row.parent || row.youth });
      return '<article class="route" data-speed="' + esc(r.speed) + '">' +
        '<div class="route-stripe" aria-hidden="true"></div><div class="route-body">' +
        '<div class="route-top"><div class="route-title">' +
        '<h3>' + esc(r.name) + '</h3><p class="route-kind">' + esc(r.kind) + '</p></div>' +
        '<span class="route-rank">' + (i === 0 ? 'Best fit' : 'Option ' + (i + 1)) + '</span></div>' +
        '<div class="chips">' +
          '<span class="chip ' + (r.cost === 'Free' ? 'free' : '') + '">' + I.svg('cost') + esc(r.cost) + '</span>' +
          '<span class="chip">' + I.svg('people') + 'Ages ' + esc(r.ages) + '</span></div>' +
        '<p>' + esc(r.plain) + '</p>' +
        '<div class="route-match"><div class="match-row"><span>Fits your answers</span>' +
        '<div class="meter parent"><i style="width:' + Math.round(row.youth.score * 100) + '%"></i></div>' +
        '<strong>' + Math.round(row.youth.score * 100) + '%</strong></div></div>' +
        '<div class="honest"><strong>Worth knowing</strong>' + esc(r.honest) + '</div>' +
        (unknowns.length ? '<p class="small muted">Ask them about: ' + esc(unknowns.join(', ')) + '.</p>' : '') +
        '<div class="route-actions">' +
        (r.tel ? '<a class="btn secondary" href="tel:' + esc(r.tel) + '">' + I.svg('phone') + ' Call ' + esc(r.phone) + '</a>' : '') +
        '<a class="btn secondary" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.actionLabel) + '</a>' +
        '</div></div></article>';
    }).join('');
  }

  /* ---------- compare, only with the young person's permission ----------

     The old version ranked using the lower of the two scores. That is a safe
     planning rule but a poor conversation: it hides which side lost, and it
     gives a family one number that describes neither of them.

     This shows the two profiles side by side, separates agreement from
     difference, and then offers three genuinely different options: the best
     shared fit, one closer to the young person, and one closer to the parent.
     Disagreement becomes a choice with visible trade offs. */

  function importanceOf(key, answers, who) {
    const a = M.attributes.find(x => x.key === key);
    const P = window.TAYAProfile;
    const score = P.importanceScore(a, answers[key], who);
    return P.band(score).label;
  }

  function refreshCompare() {
    const box = $('#parentCompare');
    if (!box || !box.closest) return;
    // The parent view may not have been built yet when the young person turns
    // sharing on, so there is nothing to refresh and nothing to do.
    if (!$('#parentQuestions') || !$('#parentQuestions').innerHTML) return;

    const youth = T.state.youth;
    const youthDone = Object.keys(youth.answered).length > 0;
    const parentDone = Object.keys(st.answered).length > 0;

    if (!youth.shareWithParent) {
      box.innerHTML = '<div class="callout">' +
        '<h3>Nothing to compare yet</h3>' +
        '<p>This screen only fills in when the young person turns sharing on, on their own screen. ' +
        'TAYA does not show you their answers otherwise, even on the same device.</p>' +
        '<p style="margin-bottom:0">That is on purpose. Young people answer these questions more honestly when they know ' +
        'nobody is reading over their shoulder, and honest answers are what make the options useful.</p></div>';
      return;
    }

    if (!youthDone || !parentDone) {
      box.innerHTML = '<div class="callout warn"><p style="margin:0">Sharing is on, but ' +
        (!youthDone ? 'the young person has not answered anything yet' : 'you have not answered anything yet') +
        '. Fill in some answers and this will fill in too.</p></div>';
      return;
    }

    const rows = M.attributes.map(a => {
      const yv = youth.answers[a.key], pv = st.answers[a.key];
      const yl = a.levels.find(l => l.value === yv), pl = a.levels.find(l => l.value === pv);
      const predicted = st.predicted[a.key];
      const prl = predicted ? a.levels.find(l => l.value === predicted) : null;
      return {
        a: a,
        short: window.TAYAProfile.shortLabel(a.key),
        y: yl ? yl.youth : yv, p: pl ? pl.youth : pv,
        pred: prl ? prl.youth : null,
        yImp: importanceOf(a.key, youth.answers, 'youth'),
        pImp: importanceOf(a.key, st.answers, 'parent'),
        agree: yv === pv,
        predictedRight: predicted ? predicted === yv : null,
        yTouched: !!youth.answered[a.key], pTouched: !!st.answered[a.key]
      };
    });

    const same = rows.filter(r => r.agree);
    const diff = rows.filter(r => !r.agree);

    box.innerHTML =
      '<div class="callout good"><p style="margin:0"><strong>You agree on ' + same.length + ' of ' +
      M.attributes.length + ' things.</strong> TAYA does not blend these into one family score. ' +
      'The places you see it differently are the useful part, and they are shown below as a choice rather than a problem.</p></div>' +

      '<h3 style="margin-top:24px">Your support priorities, side by side</h3>' +
      '<div class="table-wrap"><table><caption class="visually-hidden">Young person and parent priorities compared</caption>' +
      '<thead><tr><th scope="col">What</th><th scope="col">Young person</th><th scope="col">Parent or carer</th></tr></thead><tbody>' +
      rows.map(r => '<tr class="' + (r.agree ? 'row-agree' : 'row-differ') + '">' +
        '<th scope="row">' + esc(r.short) + '</th>' +
        '<td>' + esc(r.y) + '<span class="imp-tag">' + esc(r.yImp) + '</span></td>' +
        '<td>' + esc(r.p) + '<span class="imp-tag">' + esc(r.pImp) + '</span></td></tr>').join('') +
      '</tbody></table></div>' +

      (same.length
        ? '<h3 style="margin-top:24px">You agree on</h3><ul class="agree-list">' +
          same.map(r => '<li>' + I.svg('tick') + '<span><strong>' + esc(r.short) + '</strong> ' +
            'You both chose: ' + esc(r.y) + '</span></li>').join('') + '</ul>'
        : '') +

      (diff.length
        ? '<h3 style="margin-top:24px">You see these differently</h3>' +
          diff.map(r => '<div class="differ-block"><h4>' + esc(r.short) + '</h4>' +
            '<p style="margin:0 0 4px"><strong>Young person:</strong> ' + esc(r.y) + ' <span class="muted">(' + esc(r.yImp).toLowerCase() + ')</span></p>' +
            '<p style="margin:0"><strong>Parent or carer:</strong> ' + esc(r.p) + ' <span class="muted">(' + esc(r.pImp).toLowerCase() + ')</span></p></div>').join('') +
          '<div class="callout" style="margin-top:12px"><h4 style="margin-bottom:6px">A way to start that conversation</h4>' +
          '<p style="margin:0">"We picked different things for ' + esc(diff[0].short.toLowerCase()) +
          '. Can you tell me why you picked yours? I want to understand it before we ring anyone."</p></div>'
        : '<p>You picked the same thing on every question. That is unusual, and it is worth checking you each answered on your own.</p>') +

      predictionBlock(rows) +
      optionsBlock();
  }

  /* Three perspectives: what the young person wants, what the parent wants, and
     what the parent thought the young person wanted. The last one is where the
     surprises are. */
  function predictionBlock(rows) {
    const answeredPred = rows.filter(r => r.pred !== null);
    if (!answeredPred.length) {
      return '<div class="callout" style="margin-top:24px">' +
        '<h3>One more thing worth doing</h3>' +
        '<p>On the <strong>Your answers</strong> tab there is an optional second set: ' +
        '<em>what do you think matters most to your young person?</em></p>' +
        '<p style="margin-bottom:0">Answering it compares three things instead of two, and it is usually the part ' +
        'families find most useful, because it shows where you have read each other correctly and where you have not.</p></div>';
    }

    const right = answeredPred.filter(r => r.predictedRight);
    const wrong = answeredPred.filter(r => !r.predictedRight);

    return '<h3 style="margin-top:28px">What you thought they wanted</h3>' +
      '<div class="callout good"><p style="margin:0">You guessed <strong>' + right.length + ' of ' +
      answeredPred.length + '</strong> correctly.</p></div>' +
      (wrong.length
        ? '<div class="table-wrap" style="margin-top:12px"><table>' +
          '<caption class="visually-hidden">Where the prediction differed</caption>' +
          '<thead><tr><th scope="col">What</th><th scope="col">You thought they wanted</th><th scope="col">They actually chose</th></tr></thead><tbody>' +
          wrong.map(r => '<tr><th scope="row">' + esc(r.short) + '</th>' +
            '<td>' + esc(r.pred) + '</td><td><strong>' + esc(r.y) + '</strong></td></tr>').join('') +
          '</tbody></table></div>' +
          '<div class="callout" style="margin-top:12px"><p style="margin:0">' +
          'Nothing here means anybody was wrong. It means there is something worth asking about. ' +
          '"I thought ' + esc(wrong[0].pred.toLowerCase()) + ' mattered most to you, but you picked ' +
          esc(wrong[0].y.toLowerCase()) + '. Tell me about that."</p></div>'
        : '<p style="margin-top:12px">You read them accurately on everything you guessed, which is worth knowing too.</p>');
  }

  /* Options that respect both views, rather than one blended score. */
  function optionsBlock() {
    const youth = T.state.youth;
    const rows = Match.rank(youth.answers, youth.answered, st.answers, st.answered);

    const shared = rows.slice().sort((a, b) =>
      Math.min(b.youth.score, b.parent.score) - Math.min(a.youth.score, a.parent.score))[0];
    const youthLean = rows.slice().sort((a, b) => b.youth.score - a.youth.score)
      .find(r => !shared || r.route.id !== shared.route.id);
    const parentLean = rows.slice().sort((a, b) => b.parent.score - a.parent.score)
      .find(r => (!shared || r.route.id !== shared.route.id) &&
                 (!youthLean || r.route.id !== youthLean.route.id));

    const picks = [
      { row: shared, tag: 'Strongest shared fit', note: 'The option that works reasonably for both of you. Usually the sensible place to start.' },
      { row: youthLean, tag: 'Closer to the young person', note: 'Higher on their list than yours. Worth considering, because they are the one who has to walk in the door.' },
      { row: parentLean, tag: 'Closer to you', note: 'Higher on your list than theirs. Worth discussing rather than deciding.' }
    ].filter(p => p.row);

    function fitWord(v) {
      return v >= 0.8 ? 'Very strong' : v >= 0.65 ? 'Strong' : v >= 0.5 ? 'Moderate' : 'Weak';
    }

    // The main disagreement, named. Ranking by the minimum score is still a
    // social choice rule imposed by the tool, so the family is shown the
    // trade off and left to make it rather than having it made for them.
    const diffs = M.attributes.filter(a => youth.answers[a.key] !== st.answers[a.key] &&
      youth.answered[a.key] && st.answered[a.key]);
    let headline = '';
    if (diffs.length) {
      const P = window.TAYAProfile;
      const ranked = diffs.slice().sort((x, y) =>
        (P.importanceScore(y, youth.answers[y.key], 'youth') + P.importanceScore(y, st.answers[y.key], 'parent')) -
        (P.importanceScore(x, youth.answers[x.key], 'youth') + P.importanceScore(x, st.answers[x.key], 'parent')));
      const d = ranked[0];
      const yl = d.levels.find(l => l.value === youth.answers[d.key]);
      const pl = d.levels.find(l => l.value === st.answers[d.key]);
      headline = '<div class="callout warn"><p style="margin:0">' +
        '<strong>The main thing you see differently is ' + esc(P.shortLabel(d.key).toLowerCase()) + '.</strong> ' +
        'The young person preferred <em>' + esc(yl ? yl.youth : '') + '</em>. You preferred <em>' +
        esc(pl ? pl.youth : '') + '</em>. That single difference explains most of the gap between the columns below.' +
        '</p></div>';
    }

    return '<h3 style="margin-top:28px">Options that respect both views</h3>' +
      headline +
      // Four columns will not fit a phone, and a table that scrolls sideways is
      // a table most people never read the end of. This stacks into labelled
      // rows on narrow screens and stays a table on wide ones.
      '<table class="pareto-table"><caption class="visually-hidden">Options compared on both perspectives</caption>' +
      '<thead><tr><th scope="col">Option</th><th scope="col">Young person</th>' +
      '<th scope="col">Parent or carer</th><th scope="col">What it means</th></tr></thead><tbody>' +
      picks.map(p => '<tr><th scope="row">' + esc(p.row.route.name) + '</th>' +
        // The row label is real markup, not CSS generated content, so it is
        // selectable, findable, and reliably announced by screen readers.
        '<td><span class="cell-label">Young person</span>' +
        '<span class="fit-word f-' + fitWord(p.row.youth.score).toLowerCase().replace(/ /g, '-') + '">' +
        fitWord(p.row.youth.score) + '</span></td>' +
        '<td><span class="cell-label">Parent or carer</span>' +
        '<span class="fit-word f-' + fitWord(p.row.parent.score).toLowerCase().replace(/ /g, '-') + '">' +
        fitWord(p.row.parent.score) + '</span></td>' +
        '<td><span class="cell-label">What it means</span><span>' + esc(p.tag) + '</span></td></tr>').join('') +
      '</tbody></table>' +
      '<div class="callout"><p style="margin:0"><strong>None of these is the right answer.</strong> ' +
      'TAYA will not pick for you, because there is no rule that says whose preference should count for more. ' +
      'What it can do is show you exactly what each choice costs the other person.</p></div>' +
      '<p class="small muted">Each card shows both scores separately, so you can see what each of you would give up.</p>' +
      '<div class="both-grid">' +
      picks.map(p => '<div class="both-card">' +
        '<p class="both-tag">' + esc(p.tag) + '</p>' +
        '<h4>' + esc(p.row.route.name) + '</h4>' +
        '<p class="small muted">' + esc(p.row.route.kind) + '</p>' +
        '<div class="both-scores">' +
        '<div><span>Young person</span><strong>' + fitWord(p.row.youth.score) + '</strong>' +
        '<div class="meter"><i style="width:' + Math.round(p.row.youth.score * 100) + '%"></i></div></div>' +
        '<div><span>Parent or carer</span><strong>' + fitWord(p.row.parent.score) + '</strong>' +
        '<div class="meter parent"><i style="width:' + Math.round(p.row.parent.score * 100) + '%"></i></div></div>' +
        '</div>' +
        '<p class="small">' + esc(p.note) + '</p>' +
        '<div class="btn-row">' +
        (p.row.route.tel ? '<a class="btn secondary small" href="tel:' + esc(p.row.route.tel) + '">' + I.svg('phone') + ' ' + esc(p.row.route.phone) + '</a>' : '') +
        '<a class="btn secondary small" href="' + esc(p.row.route.url) + '" target="_blank" rel="noopener">' + esc(p.row.route.actionLabel) + '</a>' +
        '</div></div>').join('') +
      '</div>' +
      '<p class="small muted" style="margin-top:12px">These are preference matches, not clinical advice. ' +
      'Whether any of them is right for your child is a question for a clinician.</p>';
  }

  /* ---------- the optional prediction questions ---------- */
  function renderPrediction() {
    const box = $('#parentPrediction');
    if (!box) return;

    box.innerHTML =
      '<div class="callout"><h3 style="margin-bottom:6px">Optional: what do you think matters to them?</h3>' +
      '<p style="margin-bottom:0">Different question from the one above. Not what you would prefer, but what you think ' +
      '<em>they</em> would pick. Families usually find this the most useful part, because Australian research finds ' +
      'adolescents and parents agree only weakly about what is needed, and the gaps are the conversations worth having.</p></div>' +
      '<button type="button" class="btn secondary" id="predToggle" aria-expanded="false" aria-controls="predWrap" style="margin-top:12px">Answer these too</button>' +
      '<div id="predWrap" hidden style="margin-top:16px">' +
      M.attributes.filter(a => a.askYouth).map(a =>
        '<section class="question"><div class="question-head">' +
        '<h3>' + I.svg(a.icon) + '<span>What would they pick? ' + esc(a.youthQuestion) + '</span></h3></div>' +
        '<div class="question-body"><div class="options cols" role="group" aria-label="Prediction: ' + esc(a.youthQuestion) + '">' +
        a.levels.map(l =>
          '<button type="button" class="opt" aria-pressed="' + (st.predicted[a.key] === l.value) + '" ' +
          'data-pred-key="' + esc(a.key) + '" data-pred-value="' + esc(l.value) + '">' +
          '<span class="tick">' + I.svg('tick') + '</span>' +
          '<span class="opt-text">' + esc(l.youth) + '</span></button>').join('') +
        '</div></div></section>').join('') +
      '</div>';

    const t = $('#predToggle');
    t.addEventListener('click', () => {
      const wrap = $('#predWrap');
      const open = wrap.hidden;
      wrap.hidden = !open;
      t.setAttribute('aria-expanded', open);
      t.textContent = open ? 'Hide these' : 'Answer these too';
    });

    $$('[data-pred-key]', box).forEach(b => b.addEventListener('click', () => {
      st.predicted[b.dataset.predKey] = b.dataset.predValue;
      st.predictedAnswered[b.dataset.predKey] = true;
      $$('.opt', b.parentElement).forEach(o => o.setAttribute('aria-pressed', o === b));
      T.track('parent_prediction', { attribute: b.dataset.predKey });
      refreshCompare();
    }));
  }

  const PTABS = ['questions', 'options', 'compare', 'help'];

  function setStep(n) { showTab(PTABS[Math.max(0, Math.min(3, n - 1))]); }

  function showTab(id) {
    $$('#view-parent .tabs button').forEach(x => x.setAttribute('aria-selected', x.dataset.ptab === id));
    $$('#view-parent .subview').forEach(v => v.classList.toggle('active', v.id === 'parent-' + id));
    if (id === 'compare') refreshCompare();
    if (window.TAYAJourney) window.TAYAJourney.setCurrent('parent', PTABS.indexOf(id) + 1);
    setNextAction();
    T.scrollToTop();
  }

  function setNextAction() {
    const J = window.TAYAJourney;
    if (!J) return;
    const active = PTABS.find(t => {
      const el = $('#parent-' + t);
      return el && el.classList.contains('active');
    }) || 'questions';
    const idx = PTABS.indexOf(active);
    const answered = Object.keys(st.answered).length;
    const shared = T.state.youth.shareWithParent;

    const spec = {
      questions: {
        eyebrow: answered ? 'Next step' : 'When you are ready',
        ready: answered > 0,
        title: answered ? 'See what would suit your young person' : 'Answer a few above first',
        body: answered
          ? answered + ' of 10 answered. Options are sorted against what you said, and you can change any of it later.'
          : 'Tap answers above. There are no wrong ones, and you can skip any question.',
        hint: answered ? answered + ' answered' : 'Tap answers below, nothing to write',
        label: 'See options from my perspective',
        onClick: () => { J.markDone('parent', 1); showTab('options'); }
      },
      options: {
        eyebrow: 'Next step',
        title: shared ? 'See where you agree, and where you do not' : 'Let your young person do their own version',
        body: shared
          ? 'They have shared their answers on this device, so you can compare the two side by side.'
          : 'Their answers are private unless they choose to share them. This gives them the tool without asking for anything back.',
        hint: shared ? 'Next: see where you agree' : 'Your young person can do their own private version',
        label: shared ? 'Compare our views' : 'Invite my young person',
        onClick: () => {
          J.markDone('parent', 2);
          if (shared) showTab('compare'); else invite();
        }
      },
      compare: {
        eyebrow: 'Next step',
        title: 'Agree what to actually do',
        body: 'The practical things that move this along, including what your young person can arrange on their own.',
        hint: 'Next: agree what to do',
        label: 'Create our shared next step',
        onClick: () => { J.markDone('parent', 3); showTab('help'); }
      },
      help: {
        eyebrow: 'That is everything',
        title: 'You have what you need',
        body: 'Print this page to take to a GP, or go back and change anything. Nothing was sent anywhere.',
        hint: 'Practical things that actually move this along',
        label: 'Print this for the appointment',
        onClick: () => { J.markDone('parent', 4); T.expandForPrint(); window.print(); }
      }
    }[active];

    const cfg = Object.assign({}, spec, {
      secondary: idx > 0 ? [{ label: 'Back', onClick: () => showTab(PTABS[idx - 1]) }] : []
    });
    J.setNext(cfg, 'parentNext-' + active);
    PTABS.forEach(t => {
      if (t !== active) { const el = $('#parentNext-' + t); if (el) el.innerHTML = ''; }
    });
  }

  /* Invitation, not extraction. The young person keeps control of whether
     anything of theirs is shared, and this only hands them the tool. */
  function invite() {
    let qr = '';
    try {
      qr = '<div class="qr-wrap">' + window.TAYAQR.svg(location.href.split('?')[0].split('#')[0],
        { scale: 5, quiet: 4, label: 'QR code linking to TAYA' }) + '</div>';
    } catch (e) { qr = ''; }

    T.openModal('Invite your young person',
      '<p>Show them this, or send them the link. They answer privately on their own device or in their own tab.</p>' +
      qr +
      '<div class="callout"><p style="margin:0"><strong>They decide whether you see any of it.</strong> ' +
      'TAYA will not show you their answers unless they choose to share them. That is deliberate: young people answer ' +
      'these questions more honestly when nobody is reading over their shoulder, and honest answers are what make the ' +
      'options useful to them.</p></div>',
      [{ label: 'Close' }]);
    T.track('parent_invited_youth');
  }

  function init() {
    renderQuestions();
    renderPrediction();
    renderRoutes();
    refreshCompare();

    $$('#view-parent .tabs button').forEach(b =>
      b.addEventListener('click', () => showTab(b.dataset.ptab)));

    $('#parentReset').addEventListener('click', () => {
      st.answers = T.clone(M.defaultParent);
      st.answered = {};
      renderQuestions();
      renderRoutes();
      refreshCompare();
      T.toast('Cleared.', 'good');
    });

    $('#parentPrint').addEventListener('click', () => window.print());
  }

  return { init: init, refreshCompare: refreshCompare, renderPrediction: renderPrediction,
           setStep: setStep, setNextAction: setNextAction, showTab: showTab, invite: invite };
})();
