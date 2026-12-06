/* TAYA V23 - the friend pathway as a triage, not an advice page.

   A 12 to 15 year old arriving here is in one of four very different
   situations, and the advice that helps in one is wrong in another. Telling
   somebody to push their friend towards help is right when the friend has
   asked for it and counterproductive when they have not. So the page asks
   first, then shows one response and one dominant action. */

window.TAYAFriend = (function () {
  'use strict';

  const T = window.TAYA;
  const G = window.TAYAGuides;
  const I = window.TAYAIcons;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  let chosen = null;

  function render() {
    const box = $('#friendTriage');
    if (!box) return;
    const F = G.friend;

    box.innerHTML =
      '<section class="question"><div class="question-head">' +
      '<h3>' + I.svg('info') + '<span>' + esc(F.triageQuestion) + '</span></h3>' +
      '<p>Different situations need different answers, so this one question changes everything below.</p>' +
      '</div><div class="question-body"><div class="options" role="group" aria-label="' + esc(F.triageQuestion) + '">' +
      F.triage.map(t =>
        '<button type="button" class="opt' + (t.urgent ? ' opt-urgent' : '') + '" aria-pressed="' +
        (chosen === t.id) + '" data-triage="' + esc(t.id) + '">' +
        '<span class="tick">' + I.svg('tick') + '</span>' + I.svg(t.icon) +
        '<span class="opt-text">' + esc(t.label) + '</span></button>').join('') +
      '</div><div id="triageEcho" aria-live="polite"></div></div></section>';

    $$('[data-triage]', box).forEach(b => b.addEventListener('click', () => {
      chosen = b.dataset.triage;
      $$('[data-triage]', box).forEach(o => o.setAttribute('aria-pressed', o === b));
      T.track('friend_triage', { situation: chosen });
      echo();
      setNextAction();
    }));
    echo();
  }

  function current() { return G.friend.triage.find(t => t.id === chosen) || null; }

  function echo() {
    const el = $('#triageEcho');
    if (!el) return;
    const t = current();
    if (!t) { el.innerHTML = ''; return; }

    el.innerHTML = '<div class="callout ' + (t.urgent ? 'urgent' : 'good') + '" style="margin-top:14px">' +
      '<p style="margin:0 0 12px">' + esc(t.response) + '</p>' +
      (t.urgent
        ? '<a class="btn urgent wide" href="tel:000">' + I.svg('phone') + ' Call 000 if there is danger right now</a>' +
          '<a class="btn secondary wide" href="tel:1800551800">' + I.svg('phone') + ' Kids Helpline 1800 55 1800</a>'
        : '') +
      '</div>';
  }

  function setNextAction() {
    const J = window.TAYAJourney;
    if (!J) return;
    const t = current();
    if (!t) {
      J.setNext({
        eyebrow: 'Pick one first',
        ready: false,
        title: 'Which of those is closest?',
        body: 'The advice that helps when a friend has asked for help is the wrong advice when they have not, so this one answer changes everything below.',
        hint: 'Pick what is happening first',
        label: 'Take me back to the question',
        onClick: () => { const q = $('#friendTriage'); if (q) q.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      }, 'friendNext');
      return;
    }
    J.setNext({
      eyebrow: 'Based on what you said',
      ready: true,
      title: t.action,
      body: t.urgent
        ? 'If there is danger right now that is 000, not this.'
        : 'This follows from the situation you picked. You can change that answer any time.',
      hint: 'Based on what you said',
      label: t.action,
      onClick: () => {
        if (t.opens === 'help') { T.openHelp(); return; }
        if (t.opens === 'adult') { openAdult(); return; }
        if (t.go) T.go(t.go);
      },
      secondary: [{ label: 'What to say', onClick: () => {
        const el = $('#friendBody');
        if (el) { el.closest('details') && (el.closest('details').open = true);
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      } }]
    }, 'friendNext');
  }

  function openAdult() {
    T.openModal('Telling an adult',
      '<p>You are not dobbing. You are getting somebody who can actually do something.</p>' +
      '<h4>Who counts</h4>' +
      '<ul><li>A school counsellor, year adviser or any teacher you trust</li>' +
      '<li>Your own parent or carer, even if it is not your friend\u2019s family</li>' +
      '<li>A coach, youth worker or family friend</li></ul>' +
      '<h4>What to say</h4>' +
      '<div class="script"><q>I am worried about my friend and I do not know what to do. ' +
      'Can I talk to you about it? I do not want to get them in trouble.</q></div>' +
      '<h4>If they brush you off</h4>' +
      '<p>Tell somebody else. One adult not taking it seriously does not mean you were wrong.</p>' +
      '<div class="callout urgent"><p style="margin:0 0 8px">You can also ring Kids Helpline about a friend. ' +
      'Counsellors help people in exactly your position every day.</p>' +
      '<a class="phone-link" href="tel:1800551800">' + I.svg('phone') + '1800 55 1800</a></div>',
      [{ label: 'Close' }]);
    T.track('friend_adult_opened');
  }

  function init() { render(); }

  return { init: init, render: render, setNextAction: setNextAction, current: current };
})();
