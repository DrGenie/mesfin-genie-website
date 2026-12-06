/* TAYA V21 - the gap between deciding and starting.

   Australian adolescents who had recently waited for anxiety or depression
   treatment reported a mean wait of 99.6 days. 85.2 per cent said the wait was
   too long, 73.1 per cent said support while waiting was very or extremely
   important, and 72.8 per cent felt not at all or only slightly supported by
   health providers during it.

   So the most common state a young person is actually in is not "choosing" and
   not "in treatment". It is waiting, with nothing. That is what this file is
   for, plus the handover that turns everything they did here into something a
   clinician can use in the first five minutes of an appointment. */

window.TAYAWaiting = (function () {
  'use strict';

  const T = window.TAYA;
  const S = window.TAYAServices;
  const M = window.TAYAModel;
  const I = window.TAYAIcons;
  const P = window.TAYAProfile;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  const SECTIONS = [
    {
      id: 'keep-moving',
      icon: 'route',
      title: 'Keep it moving',
      body: 'Waiting lists lose people. Not because anyone is careless, but because nobody chases and the referral quietly ages.',
      items: [
        'Ring about a week after the referral and ask them to confirm they have it. Referrals do go missing.',
        'Ask two questions and write the answers down: roughly how long, and will you ring me or should I ring you.',
        'Ask to go on the cancellation list. People drop out constantly and the spot goes to whoever answers.',
        'If your phone number or address changes, tell them. This is the most common reason people fall off a list.',
        'Ring again if you have heard nothing for a month. That is not being a nuisance, it is normal.'
      ],
      script: 'Hi, I was referred a few weeks ago and I am just checking you have it and roughly how long the wait is. Could you also put me on the cancellation list?'
    },
    {
      id: 'use-now',
      icon: 'chat',
      title: 'Support you can use right now',
      body: 'None of this replaces the appointment. It is what fills the gap, and starting it early means you are not beginning from scratch on the day.',
      items: [],
      routes: ['brave', 'kids-helpline-route', 'eheadspace', 'reachout']
    },
    {
      id: 'get-ready',
      icon: 'form',
      title: 'Get ready for the appointment',
      body: 'The first session is mostly them building a picture. Turning up with a few notes means you spend that time on the useful part instead of trying to remember.',
      items: [
        'Note when it tends to be worst. Mornings, before school, at night, in groups.',
        'Note what you have already tried, including what did not work.',
        'Note what you actually want to be different in three months. That is the question people find hardest on the spot.',
        'Take your Medicare card if you have one, and the referral if you were given a copy.',
        'Decide beforehand what you want your family to be in the room for, and say so at the start.'
      ],
      script: 'Before we start, I would rather talk to you on my own for the first bit.'
    },
    {
      id: 'changed',
      icon: 'alert',
      title: 'Something has changed',
      body: 'Waiting is not a commitment to keep waiting. If things get worse, the wait is not the plan any more.',
      urgent: true,
      items: [
        'If you are not safe right now, that is 000, not the waiting list.',
        'Kids Helpline is open every hour of every day and you can ring while you wait, as often as you want.',
        'Ring the service you are waiting for and tell them things have got worse. Waiting lists can be re-prioritised, and they cannot do that if nobody tells them.'
      ]
    },
    {
      id: 'not-working',
      icon: 'hourglass',
      title: 'The wait is not working for me',
      body: 'A wait you cannot manage is a reason to look at something else, not a reason to give up on all of it.',
      items: [
        'You can be on a waiting list and use something else at the same time. That is normal and nobody will mind.',
        'Ring Medicare Mental Health on 1800 595 212 and tell them how long you have been waiting. Finding an alternative is what the line is for.',
        'Go back to your options in this tool and tell it the wait is too long. It will show you what you can reach today.'
      ]
    }
  ];

  function routeCardMini(route) {
    return '<div class="mini-route">' +
      '<h4>' + esc(route.name) + '</h4>' +
      '<p class="small">' + esc(route.plain) + '</p>' +
      '<div class="btn-row">' +
      (route.tel ? '<a class="btn secondary small" href="tel:' + esc(route.tel) + '">' + I.svg('phone') + ' ' + esc(route.phone) + '</a>' : '') +
      '<a class="btn secondary small" href="' + esc(route.url) + '" target="_blank" rel="noopener">' + esc(route.actionLabel) + '</a>' +
      '</div></div>';
  }

  /* Ticks are the point. An information page about waiting is another thing to
     read. A checklist is something a person can actually be part way through. */
  const ticks = {};

  function progressLine() {
    const total = SECTIONS.reduce((n, s) => n + s.items.length, 0);
    const done = Object.keys(ticks).filter(k => ticks[k]).length;
    return { done: done, total: total, pct: total ? Math.round(done / total * 100) : 0 };
  }

  function render() {
    const box = $('#waitingBody');
    if (!box) return;
    const chosen = S.routes.find(r => r.id === T.state.youth.chosenRouteId);
    const prog = progressLine();

    box.innerHTML =
      (chosen
        ? '<div class="callout"><p style="margin:0">You picked <strong>' + esc(chosen.name) + '</strong>. ' +
          'Everything below is about the gap between now and actually starting.</p></div>'
        : '<div class="callout"><p style="margin:0">You have not picked an option yet, but this works either way. ' +
          'It is about the gap between being referred and actually starting.</p></div>') +

      '<div class="wait-progress"><div class="bar-track"><i style="width:' + prog.pct + '%"></i></div>' +
      '<p class="small"><strong>' + prog.done + ' of ' + prog.total + ' done.</strong> ' +
      (prog.done === 0 ? 'Tick things off as you do them. Nothing here has to happen today.'
        : prog.done < prog.total ? 'Keep going when you can.' : 'That is the lot. Well done.') + '</p></div>' +

      '<div class="callout warn" style="margin-top:16px"><p style="margin:0">' +
      '<strong>Waits are common, and they vary a lot.</strong> How long you wait depends on where you live, which ' +
      'service it is and how busy they are that month, so nobody can tell you a number in advance. What Australian ' +
      'research does find consistently is that young people who wait often get little contact from anyone while they ' +
      'do. If waiting feels bad, that is the system, not you.</p></div>' +

      SECTIONS.map((sec, si) =>
        '<section class="wait-section' + (sec.urgent ? ' urgent' : '') + '" id="wait-' + esc(sec.id) + '">' +
        '<h3><span class="wait-n">' + (si + 1) + '</span>' + I.svg(sec.icon) + esc(sec.title) + '</h3>' +
        '<p>' + esc(sec.body) + '</p>' +
        (sec.items.length
          ? '<ul class="wait-check">' + sec.items.map((x, xi) => {
              const key = sec.id + ':' + xi;
              const on = !!ticks[key];
              return '<li><button type="button" class="wait-tick' + (on ? ' on' : '') + '" ' +
                'data-tick="' + esc(key) + '" aria-pressed="' + on + '">' +
                I.svg(on ? 'check' : 'circle') + '<span>' + esc(x) + '</span></button></li>';
            }).join('') + '</ul>'
          : '') +
        (sec.script ? '<div class="script"><p class="small muted" style="margin-bottom:6px">Something you could say:</p><q>' + esc(sec.script) + '</q></div>' : '') +
        (sec.routes
          ? '<div class="mini-routes">' + sec.routes.map(id => {
              const r = S.routes.find(x => x.id === id);
              return r ? routeCardMini(r) : '';
            }).join('') + '</div>'
          : '') +
        (sec.id === 'changed'
          ? '<div class="btn-row"><a class="btn urgent" href="tel:1800551800">' + I.svg('phone') +
            ' Kids Helpline 1800 55 1800</a><button type="button" class="btn secondary" data-help>See all help now options</button></div>'
          : '') +
        (sec.id === 'not-working'
          ? '<div class="btn-row"><a class="btn secondary" href="tel:1800595212">' + I.svg('phone') +
            ' Medicare Mental Health 1800 595 212</a>' +
            '<button type="button" class="btn secondary" data-barriers>Tell TAYA the wait is too long</button></div>'
          : '') +
        '</section>').join('');

    $$('[data-tick]', box).forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.tick;
      ticks[k] = !ticks[k];
      T.track('waiting_tick', { item: k, on: !!ticks[k] });
      render();
      setNextAction();
      if (window.TAYAJourney && ticks[k]) window.TAYAJourney.nudge('Ticked off', 'check');
    }));

    $$('[data-help]', box).forEach(b => b.addEventListener('click', T.openHelp));
    $$('[data-barriers]', box).forEach(b => b.addEventListener('click', () => window.TAYADynamic.openBarriers()));
  }

  /* Shown when somebody says they are already waiting, so the readiness answer
     actually changes what they see rather than just being recorded. */
  function highlight() {
    const el = $('#waitingCallout');
    if (!el) return;
    el.hidden = false;
    $$('[data-go]', el).forEach(b => {
      if (b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', () => T.go(b.dataset.go));
    });
    $$('[data-barriers]', el).forEach(b => {
      if (b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', () => window.TAYADynamic.openBarriers());
    });
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function unhighlight() {
    const el = $('#waitingCallout');
    if (el) el.hidden = true;
  }

  /* ================================================================
     Clinician handover.

     A GP has about fifteen minutes. A young person who has already worked
     out what they want from a service, and can hand that over on paper,
     spends those minutes on the clinical question instead of on logistics.

     The disclaimer is not decoration. It is what stops a clinician reading
     a preference profile as an assessment.
     ================================================================ */
  function handoverText() {
    const st = T.state.youth;
    const p = P.profile(st.answers, st.answered);
    const chosen = S.routes.find(r => r.id === st.chosenRouteId);
    const A = window.TAYAAdapt;
    const today = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });

    const L = [];
    L.push('TAYA SUPPORT SUMMARY');
    L.push('Prepared by the young person, ' + today);
    L.push('='.repeat(58), '');

    L.push('WHAT MATTERS MOST TO ME');
    if (p.ranked.length) {
      p.ranked.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.shortLabel + ': ' + r.choice + '  (' + r.importance + ')'));
    } else {
      L.push('  Not completed.');
    }
    L.push('');

    const avoid = p.ranked.filter(r => r.rank >= 3).map(r => avoidLine(r)).filter(Boolean);
    if (avoid.length) {
      L.push('THINGS I WOULD RATHER AVOID');
      avoid.forEach(a => L.push('  - ' + a));
      L.push('');
    }

    if (A && A.state.barriers.length) {
      L.push('WHAT IS GETTING IN THE WAY');
      A.state.barriers.forEach(id => {
        const b = A.BARRIERS.find(x => x.id === id);
        if (b) L.push('  - ' + b.label);
      });
      L.push('');
    }

    if (A && A.state.outcomes.length) {
      L.push('WHAT I HAVE ALREADY TRIED');
      A.state.outcomes.forEach(id => {
        const o = A.OUTCOMES.find(x => x.id === id);
        if (o) L.push('  - ' + o.label);
      });
      L.push('');
    }

    L.push('OPTIONS I LOOKED AT');
    const rows = window.TAYAMatch.rank(st.answers, st.answered).slice(0, 4);
    rows.forEach(r => {
      L.push('  - ' + r.route.name + '  (preference fit ' + Math.round(r.youth.score * 100) + '%)' +
        (chosen && chosen.id === r.route.id ? '  <-- the one I chose' : ''));
    });
    L.push('');

    L.push('WHAT I WOULD LIKE HELP WORKING OUT');
    L.push('  - Is this actually the right kind of support for me?');
    L.push('  - Do I need a referral, and can you do it?');
    L.push('  - Are there other options that have the things above?');
    L.push('  - What happens if the wait is long?');
    L.push('');

    L.push('FOR THE CLINICIAN');
    L.push('-'.repeat(58));
    L.push('TAYA elicits stated preferences about how a young person would like to');
    L.push('ACCESS support. It is a navigation aid.');
    L.push('');
    L.push('It has NOT assessed symptoms, diagnosis, severity, risk or clinical');
    L.push('suitability, and the percentages above are preference-match scores, not');
    L.push('clinical indicators. They come from illustrative coefficients: the national');
    L.push('study that will produce real estimates has not been conducted.');
    L.push('');
    L.push('Treat this as the young person telling you what they want, in a structured');
    L.push('form, so you do not have to spend the consultation extracting it.');
    L.push('');
    L.push('Service details in TAYA were checked ' + S.VERIFIED_ON + '.');
    return L.join('\n');
  }

  function avoidLine(r) {
    const map = {
      mode: { 'Chat or messaging': 'Being made to phone as the first contact',
              'Face to face': 'Phone or video only, with no option to be seen in person',
              'Phone': 'Being pushed into video or in person before I am ready' },
      continuity: { 'The same person each time': 'Changing practitioner repeatedly' },
      cost: { 'Free': 'Anything with an out of pocket cost' },
      parent: { 'I decide what is shared': 'My family being told things I have not agreed to share' },
      steps: { 'No form, just contact them': 'Long intake forms before anything happens' },
      wait: { 'Within 3 days': 'A long wait with no contact' }
    };
    return (map[r.key] || {})[r.value] || null;
  }

  function renderHandover() {
    const box = $('#handoverBody');
    if (!box) return;
    const st = T.state.youth;
    const answered = Object.keys(st.answered).length;

    box.innerHTML =
      (!answered
        ? '<div class="callout warn"><p style="margin:0">Answer some questions in step 2 first, otherwise this ' +
          'summary has nothing in it.</p></div>'
        : '') +
      '<div class="callout"><p style="margin:0"><strong>What this is for.</strong> A GP appointment is about fifteen ' +
      'minutes. If you walk in already knowing what you want from a service, and it is written down, those minutes go on ' +
      'the actual question instead of on you trying to explain it under pressure.</p></div>' +
      '<pre class="handover-pre">' + esc(handoverText()) + '</pre>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn" id="handoverPrint">Print it</button>' +
      '<button type="button" class="btn secondary" id="handoverCopy">Copy as text</button>' +
      '<button type="button" class="btn secondary" id="handoverSave">Save as a file</button>' +
      '</div>';

    const pr = $('#handoverPrint');
    if (pr) pr.addEventListener('click', () => { T.track('handover_printed'); window.print(); });
    const cp = $('#handoverCopy');
    if (cp) cp.addEventListener('click', () => { T.track('handover_copied'); T.copy(handoverText(), 'Summary copied.'); });
    const sv = $('#handoverSave');
    if (sv) sv.addEventListener('click', () => { T.track('handover_saved'); T.download('taya-support-summary.txt', handoverText()); });
  }

  function setNextAction() {
    const J = window.TAYAJourney;
    if (!J) return;
    const prog = progressLine();
    const done = prog.done >= prog.total && prog.total > 0;

    J.setNext({
      eyebrow: done ? 'That is the lot' : 'Next step',
      ready: true,
      title: done ? 'You have worked through all of it'
                  : prog.done ? 'Keep going when you can'
                              : 'Start with keeping the referral moving',
      body: done
        ? 'If the wait stops working for you, that is a reason to look at something else, not to give up.'
        : prog.done + ' of ' + prog.total + ' ticked off. None of it has to happen today.',
      hint: done ? 'All done' : 'Work through the checklist below',
      label: done ? 'Find another option as well' : 'Go to my checklist',
      onClick: () => {
        if (done) { T.go('youth'); if (window.TAYAYouth) window.TAYAYouth.setStep(3); return; }
        const el = $('#wait-keep-moving');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
      secondary: [
        { label: 'Show someone this', onClick: () => T.go('handover') },
        { label: 'Back to my plan', onClick: () => { T.go('youth'); if (window.TAYAYouth) window.TAYAYouth.setStep(4); } }
      ]
    }, 'waitingNext');
  }

  function init() { render(); renderHandover(); }

  return { init: init, render: render, renderHandover: renderHandover, unhighlight: unhighlight, setNextAction: setNextAction, ticks: ticks, progressLine: progressLine,
           handoverText: handoverText, highlight: highlight, SECTIONS: SECTIONS };
})();
