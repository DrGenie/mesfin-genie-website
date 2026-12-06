/* TAYA V27 - the returning user.

   THE PROBLEM
   -----------
   Somebody who came back got the questionnaire again. Everything they had told
   the tool was still on the device, and the tool opened as though it had never
   met them. A thing you use once is a leaflet. A thing you come back to is a
   utility, and the difference is almost entirely this screen.

   WHAT IT SHOWS
   -------------
   Their next step, where they are up to, their priorities, and the two things
   people actually return for: it did not work, and I am waiting.

   WHEN IT SHOWS
   -------------
   Only when saving was switched on and there is something to show. If nothing
   was saved, the normal home page appears and nothing has changed. This never
   creates a reason to save, and never nags.

   ENTRY POINTS
   ------------
   ?from=gp, ?from=school, ?from=parent, ?from=friend, ?from=mmh set the opening
   line, so a poster in a school and a card from a GP land somewhere that already
   makes sense. They change wording only, never the options. */

window.TAYAHome = (function () {
  'use strict';

  const T = window.TAYA;
  const S = window.TAYAServices;
  const I = window.TAYAIcons;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  /* ---------------- entry points ---------------- */
  const FROM = {
    gp: {
      line: 'Your GP suggested this.',
      body: 'It works out what kind of support would suit you, then finds real services that come closest. Your answers stay on this phone.'
    },
    school: {
      line: 'Somebody at school gave you this.',
      body: 'Nothing you tap here goes to your school. It is yours, it takes about three minutes, and nobody is told you used it.'
    },
    parent: {
      line: 'Your parent or carer shared this with you.',
      body: 'Your answers are private unless you decide to show them. They will not see anything you do not choose to share.'
    },
    friend: {
      line: 'A friend sent you this.',
      body: 'They were worried, and that is usually a good sign someone cares. Have a look, and it is fine if you are not ready.'
    },
    mmh: {
      line: 'You were pointed here by a support line.',
      body: 'This helps you work out which kind of service suits you before you ring the next one.'
    },
    poster: {
      line: 'You scanned the poster.',
      body: 'Six taps, no account, and your answers stay on this phone.'
    }
  };

  function entry() {
    const from = new URLSearchParams(location.search).get('from');
    return (from && FROM[from]) ? Object.assign({ id: from }, FROM[from]) : null;
  }

  function renderEntry() {
    const e = entry();
    const box = $('#entryNote');
    if (!box) return;
    if (!e) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = '<div class="entry-note">' + I.svg('compass') +
      '<p><strong>' + esc(e.line) + '</strong> ' + esc(e.body) + '</p></div>';
    T.track('entry_point', { from: e.id });
  }

  /* ---------------- returning user ---------------- */
  function hasSession() {
    const st = T.state.youth;
    const saved = window.TAYAExtras && window.TAYAExtras.loadSaved
      ? window.TAYAExtras.loadSaved() : null;
    return !!(saved && (st.chosenRouteId || Object.keys(st.answered).length >= 2));
  }

  const STAGES = [
    { id: 'found', label: 'Found an option' },
    { id: 'contacted', label: 'Contacted them' },
    { id: 'waiting', label: 'Waiting to hear back' },
    { id: 'booked', label: 'Appointment booked' }
  ];

  function render() {
    const box = $('#myTaya');
    if (!box) return;

    if (!hasSession()) { box.hidden = true; return; }
    box.hidden = false;

    const st = T.state.youth;
    const route = S.routes.find(r => r.id === st.chosenRouteId);
    const loop = st.loop || {};
    const prof = window.TAYAProfile.profile(st.answers, st.answered);
    const commit = T.state.commitment || {};

    const next = !route
      ? { title: 'Pick an option', body: 'You answered some questions but did not choose anything yet.',
          label: 'See my options', go: () => { T.go('youth'); window.TAYAYouth.setStep(3); } }
      : !loop.contacted
        ? { title: 'Contact ' + route.name,
            body: commit.day ? 'You said you would do this ' + [commit.day, commit.time].filter(Boolean).join(', ').toLowerCase() + '.'
                             : 'This is the thing you decided to try.',
            label: 'Take me there', go: () => { T.go('youth'); window.TAYAYouth.setStep(4); } }
        : loop.booked
          ? { title: 'Get ready for the appointment',
              body: 'You have one booked. A few notes beforehand make the first session far more useful.',
              label: 'Open my waiting plan', go: () => T.go('waiting') }
          : { title: 'Keep it moving',
              body: 'You have made contact. The checklist is what stops a referral quietly going stale.',
              label: 'Open my waiting plan', go: () => T.go('waiting') };

    box.innerHTML = '<div class="mytaya">' +
      '<div class="mt-head"><p class="eyebrow">' + I.svg('compass') + ' My TAYA</p>' +
      '<button type="button" class="btn ghost small" data-mt-fresh>Start again</button></div>' +

      '<div class="mt-next">' +
      '<p class="eyebrow">Your next step</p>' +
      '<h2>' + esc(next.title) + '</h2>' +
      '<p>' + esc(next.body) + '</p>' +
      '<button type="button" class="btn action-primary wide" data-mt-go>' + esc(next.label) + '</button>' +
      '</div>' +

      '<div class="mt-progress"><p class="eyebrow">Where you are up to</p><ol>' +
      STAGES.map(sg => '<li class="' + (loop[sg.id] ? 'on' : '') + '">' +
        I.svg(loop[sg.id] ? 'check' : 'circle') + esc(sg.label) + '</li>').join('') +
      '</ol></div>' +

      (prof.ranked.length
        ? '<div class="mt-pri"><p class="eyebrow">What matters to you</p><div class="pri-chips">' +
          prof.ranked.slice(0, 3).map(r => '<span class="pri-chip">' + I.svg(r.icon) + esc(r.choice) + '</span>').join('') +
          '</div></div>'
        : '') +

      '<div class="mt-actions">' +
      '<button type="button" class="mt-act" data-mt="failed">' + I.svg('route') +
      '<strong>This did not work</strong><span>Find my next best match, keeping what matters</span></button>' +
      '<button type="button" class="mt-act" data-mt="share">' + I.svg('handover') +
      '<strong>Show someone</strong><span>A card for a GP, counsellor or parent</span></button>' +
      '</div></div>';

    $('[data-mt-go]', box).addEventListener('click', next.go);

    $('[data-mt-fresh]', box).addEventListener('click', () => {
      T.openModal('Start again?',
        '<p>This clears what is saved on this device and takes you back to the beginning. ' +
        'Nothing was ever sent anywhere, so there is nothing else to delete.</p>',
        [{ label: 'Keep what I have', secondary: true },
         { label: 'Start again', onClick: () => {
             if (window.TAYAExtras) window.TAYAExtras.forget();
             location.reload();
           } }]);
    });

    $$('[data-mt]', box).forEach(b => b.addEventListener('click', () => {
      T.track('mytaya_action', { action: b.dataset.mt });
      if (b.dataset.mt === 'share') { T.go('handover'); return; }
      // "It did not work" must never mean starting over. The priorities are
      // already known, so this goes straight to reporting what happened.
      T.go('youth');
      window.TAYAYouth.setStep(4);
      setTimeout(() => {
        const panel = $('#outcomePanel');
        if (panel) {
          panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          panel.classList.add('needs-attention');
          setTimeout(() => panel.classList.remove('needs-attention'), 2000);
        }
      }, 500);
    }));
  }

  function init() {
    renderEntry();
    render();
  }

  return { init: init, render: render, renderEntry: renderEntry, entry: entry, hasSession: hasSession, FROM: FROM };
})();
