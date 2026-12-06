/* TAYA V23 - the Support Snapshot and sharing.

   TWO CHANGES OF PRINCIPLE HERE.

   1. THE HANDOVER IS A CARD, NOT A LETTER.
      A block of typed text is something a clinician skims and puts down. A
      structured card with priorities, tags, what was tried and what got in the
      way is something they can read in the fifteen seconds they have before
      the consultation starts. Same information, different object.

   2. SHARING ASKS PERMISSION PER ITEM, AND THE SENSITIVE ITEMS ARE OFF.
      The young person picks what leaves their device. Postcode and the parent
      comparison default to off. This follows the safety-by-design principle
      that services used by children should default to the most restrictive
      setting, and it is the reason a QR handover works: the parent or clinician
      receives what was chosen, not the session.

      Sharing uses the device share sheet, so the young person picks Messages,
      WhatsApp, Mail or AirDrop themselves. TAYA never asks for anybody's phone
      number, and never sees where it went. */

window.TAYASnapshot = (function () {
  'use strict';

  const T = window.TAYA;
  const M = window.TAYAModel;
  const S = window.TAYAServices;
  const I = window.TAYAIcons;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  /* Sensitive items default to off. */
  const SHARE_ITEMS = [
    { id: 'priorities', label: 'My top priorities', on: true, icon: 'sliders' },
    { id: 'service',    label: 'The option I chose', on: true, icon: 'compass' },
    { id: 'next',       label: 'My next step', on: true, icon: 'footprint' },
    { id: 'tried',      label: 'What I have already tried', on: true, icon: 'check' },
    { id: 'barriers',   label: 'What got in the way', on: false, icon: 'alert' },
    { id: 'postcode',   label: 'My postcode', on: false, icon: 'pin' },
    { id: 'parent',     label: 'The parent comparison', on: false, icon: 'people' }
  ];

  const chosen = {};
  SHARE_ITEMS.forEach(i => { chosen[i.id] = i.on; });

  function priorities(limit) {
    const st = T.state.youth;
    const p = window.TAYAProfile.profile(st.answers, st.answered);
    return p.ranked.slice(0, limit || 4);
  }

  function chosenRoute() {
    return S.routes.find(r => r.id === T.state.youth.chosenRouteId) || null;
  }

  /* ---------------- the visual snapshot ---------------- */
  function render() {
    const box = $('#snapshotBody');
    if (!box) return;

    const rows = priorities(4);
    const route = chosenRoute();
    const A = window.TAYAAdapt;
    const st = T.state.youth;
    const P = window.TAYAProfile;

    if (!rows.length) {
      box.innerHTML = '<div class="callout warn"><p style="margin:0">Answer a few questions first, ' +
        'otherwise this card has nothing on it.</p></div>' +
        '<div class="btn-row" style="margin-top:12px">' +
        '<button type="button" class="btn" data-go="youth">Answer the questions</button></div>';
      $$('[data-go]', box).forEach(b => b.addEventListener('click', () => T.go(b.dataset.go)));
      return;
    }

    const tags = rows.map(r => r.choice);
    const barriers = (A ? A.state.barriers : []).map(id =>
      (A.BARRIERS.find(x => x.id === id) || {}));
    const outcomes = (A ? A.state.outcomes : []).map(id =>
      (A.OUTCOMES.find(x => x.id === id) || {}));

    box.innerHTML =
      '<article class="snapshot" id="snapshotCard">' +
      '<header class="snap-head">' +
      '<p class="snap-kicker">' + I.svg('handover') + 'My support snapshot</p>' +
      '<p class="snap-date">' + esc(T.today({ day: 'numeric', month: 'short', year: 'numeric' })) + '</p>' +
      '</header>' +

      '<section class="snap-sec"><h3>What matters most to me</h3>' +
      rows.map(r =>
        '<div class="snap-pri">' + I.svg(r.icon) +
        '<div><strong>' + esc(r.choice) + '</strong>' +
        '<span>' + esc(r.shortLabel) + '</span></div>' +
        '<div class="snap-bar" aria-label="' + esc(r.importance) + '">' +
        '<i style="width:' + Math.round(r.score * 100) + '%"></i>' +
        '<em>' + esc(r.importance) + '</em></div></div>').join('') +
      '</section>' +

      '<section class="snap-sec"><h3>What I am looking for</h3>' +
      '<div class="snap-tags">' + tags.map(t => '<span class="snap-tag">' + esc(t) + '</span>').join('') + '</div>' +
      '</section>' +

      (route || outcomes.length
        ? '<section class="snap-sec"><h3>What I have already tried</h3><ul class="snap-list">' +
          (route ? '<li>' + I.svg('check') + 'Chose ' + esc(route.name) + '</li>' : '') +
          outcomes.map(o => '<li>' + I.svg(o.positive ? 'check' : 'circle') + esc(o.label) + '</li>').join('') +
          '</ul></section>'
        : '') +

      (barriers.length
        ? '<section class="snap-sec"><h3>What got in the way</h3><ul class="snap-list">' +
          barriers.map(b => '<li>' + I.svg(b.icon || 'alert') + esc(b.label) + '</li>').join('') +
          '</ul></section>'
        : '') +

      '<section class="snap-sec snap-ask"><h3>What I would like help with today</h3>' +
      '<p class="snap-quote">Can you help me find an option that keeps the things that matter most to me?</p>' +
      '<h4>Questions I would like answered</h4><ul class="snap-list">' +
      questions(route).map(q => '<li>' + I.svg('circle') + esc(q) + '</li>').join('') +
      '</ul></section>' +

      '<footer class="snap-foot">TAYA has not assessed symptoms, diagnosis, severity or clinical suitability. ' +
      'It records what this young person wants from a service.</footer>' +
      '</article>' +

      '<div class="snap-actions">' +
      '<button type="button" class="btn action-primary wide" id="snapClinician">' +
      I.svg('person') + ' Show this to my clinician</button>' +
      '<div class="btn-row" style="margin-top:10px">' +
      '<button type="button" class="btn secondary" id="snapShare">' + I.svg('share') + ' Share it</button>' +
      '<button type="button" class="btn secondary" id="snapQr">' + I.svg('qr') + ' Show a QR code</button>' +
      '<button type="button" class="btn secondary" id="snapSave">Save a copy</button>' +
      '</div></div>';

    renderNext();
    $('#snapClinician').addEventListener('click', clinicianMode);
    $('#snapShare').addEventListener('click', openShare);
    $('#snapQr').addEventListener('click', openQr);
    $('#snapSave').addEventListener('click', () => {
      T.track('snapshot_saved');
      T.download('taya-support-snapshot.txt', asText());
    });
  }

  /* The snapshot was the end of the road: a card, three buttons, and no idea
     what to do next. Every screen needs an onward step, including the last one. */
  function renderNext() {
    const box = $('#snapshotNext');
    if (!box) return;
    const route = chosenRoute();
    const loop = T.state.youth.loop || {};

    const next = !route
      ? { title: 'Pick an option first', body: 'The snapshot is more useful once it says what you decided to try.',
          label: 'See my options', go: 'youth', step: 3 }
      : !loop.contacted
        ? { title: 'Then contact ' + route.name, body: 'The snapshot is for the appointment. The appointment starts with you making contact.',
            label: 'Take me to my next step', go: 'youth', step: 4 }
        : { title: 'Keep it moving while you wait',
            body: 'You have made contact. The waiting checklist is what stops a referral quietly going stale.',
            label: 'Open my waiting plan', go: 'waiting' };

    box.innerHTML = '<div class="next-card">' +
      '<p class="eyebrow">' + I.svg('footprint') + ' What to do next</p>' +
      '<h3>' + esc(next.title) + '</h3>' +
      '<p>' + esc(next.body) + '</p>' +
      '<button type="button" class="btn action-primary wide" data-snap-next>' + esc(next.label) + '</button>' +
      '</div>';

    const b = $('[data-snap-next]', box);
    if (b) b.addEventListener('click', () => {
      T.go(next.go);
      if (next.step && window.TAYAYouth) window.TAYAYouth.setStep(next.step);
    });
  }

  function questions(route) {
    const q = ['Do I need a referral?', 'What will it cost?', 'Can I see the same person each time?'];
    if (route && route.access && route.access.newPeople === 'varies') q.unshift('Are you taking new people right now?');
    q.push('How long is the wait likely to be?');
    return q.slice(0, 5);
  }

  /* ---------------- clinician mode ----------------
     Bigger text, no navigation, nothing to accidentally tap. The young person
     hands over the phone rather than reading it out. */
  function clinicianMode() {
    T.track('clinician_mode_opened');
    document.body.classList.add('clinician-mode');
    const bar = $('#clinicianBar');
    if (bar) bar.hidden = false;
    const card = $('#snapshotCard');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    T.setAction && T.setAction(null);
    if (window.TAYAJourney) window.TAYAJourney.clearAction();
  }

  function exitClinicianMode() {
    document.body.classList.remove('clinician-mode');
    const bar = $('#clinicianBar');
    if (bar) bar.hidden = true;
  }

  /* ---------------- what to share, chosen item by item ---------------- */
  function openShare() {
    const html =
      '<p>Pick what leaves your phone. The last three are off unless you turn them on.</p>' +
      '<div class="share-items">' +
      SHARE_ITEMS.map(item =>
        '<label class="share-item"><input type="checkbox" data-share="' + esc(item.id) + '"' +
        (chosen[item.id] ? ' checked' : '') + '>' +
        I.svg(item.icon) + '<span>' + esc(item.label) + '</span></label>').join('') +
      '</div>' +
      '<div class="callout" style="margin-top:14px"><p style="margin:0">' +
      'Your phone will ask which app to use. TAYA never sees where it goes and never asks for anyone\u2019s number.' +
      '</p></div>' +
      '<div id="sharePreview" class="share-preview" aria-live="polite"></div>';

    T.openModal('Share my snapshot', html, [
      { label: 'Cancel', secondary: true },
      { label: 'Share', onClick: doShare }
    ]);

    $$('#modalBody [data-share]').forEach(cb => cb.addEventListener('change', () => {
      chosen[cb.dataset.share] = cb.checked;
      previewShare();
    }));
    previewShare();
  }

  function previewShare() {
    const el = $('#sharePreview');
    if (el) el.innerHTML = '<p class="eyebrow">What they will see</p><pre>' + esc(asText()) + '</pre>';
  }

  function asText() {
    const rows = priorities(4);
    const route = chosenRoute();
    const A = window.TAYAAdapt;
    const L = ['MY TAYA SUPPORT SNAPSHOT', T.today(), ''];

    if (chosen.priorities && rows.length) {
      L.push('What matters most to me:');
      rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.choice + '  (' + r.importance.toLowerCase() + ')'));
      L.push('');
    }
    if (chosen.service && route) {
      L.push('The option I chose: ' + route.name);
      if (route.phone) L.push('  Phone: ' + route.phone);
      L.push('  ' + route.url, '');
    }
    if (chosen.next) {
      const c = T.state.commitment;
      L.push('My next step: contact them' + (c && c.day ? ' ' + [c.day, c.time].filter(Boolean).join(', ').toLowerCase() : ''));
      L.push('');
    }
    if (chosen.tried && A && A.state.outcomes.length) {
      L.push('What I have already tried:');
      A.state.outcomes.forEach(id => {
        const o = A.OUTCOMES.find(x => x.id === id);
        if (o) L.push('  - ' + o.label);
      });
      L.push('');
    }
    if (chosen.barriers && A && A.state.barriers.length) {
      L.push('What got in the way:');
      A.state.barriers.forEach(id => {
        const b = A.BARRIERS.find(x => x.id === id);
        if (b) L.push('  - ' + b.label);
      });
      L.push('');
    }
    if (chosen.postcode && T.state.postcode) {
      L.push('Postcode: ' + T.state.postcode, '');
    }
    if (chosen.parent && T.state.youth.shareWithParent) {
      L.push('A parent comparison was completed in TAYA.', '');
    }

    L.push('---');
    L.push('Made with TAYA, a research prototype for finding anxiety support.');
    L.push('TAYA has not assessed symptoms, diagnosis, severity or clinical suitability.');
    L.push('If someone is in danger right now: 000. Kids Helpline, any hour: 1800 55 1800.');
    return L.join('\n');
  }

  /* Native share sheet where supported, copy and download where not. */
  async function doShare() {
    const text = asText();
    T.track('snapshot_shared', { items: Object.keys(chosen).filter(k => chosen[k]) });

    if (navigator.share) {
      try {
        await navigator.share({ title: 'My TAYA support snapshot', text: text });
        T.toast('Shared.', 'good');
        return;
      } catch (e) {
        // A cancelled share is not an error and should say nothing at all.
        if (e && e.name === 'AbortError') return;
      }
    }
    // Older browsers have no share sheet, so fall back rather than fail.
    T.copy(text, 'Copied. Paste it into a message.');
  }

  /* ---------------- QR handover ----------------
     Device to device without either person typing anything, and carrying only
     what was ticked. */
  function openQr() {
    const text = asText();
    let body;
    try {
      // A snapshot is longer than a QR of this size can hold, so the code
      // carries a short handover note and the person hands over the phone or
      // shares the text for the detail.
      const short = shortForQr();
      body = '<div class="qr-wrap">' + window.TAYAQR.svg(short, { scale: 5, quiet: 4, label: 'QR code with a short handover note' }) + '</div>' +
        '<p class="small muted">' + esc(short) + '</p>';
    } catch (e) {
      body = '<div class="callout warn"><p style="margin:0">There is too much selected to fit in a QR code. ' +
        'Untick a few items, or use <strong>Share it</strong> instead.</p></div>';
    }

    T.openModal('Show this QR code', 
      '<p>They scan this with their phone camera. It carries only what you ticked, not your whole session.</p>' +
      body +
      '<div class="callout" style="margin-top:12px"><p style="margin:0">If you would rather send the full snapshot, ' +
      'close this and use <strong>Share it</strong>.</p></div>',
      [{ label: 'Close' }]);
    T.track('snapshot_qr_shown');
  }

  function shortForQr() {
    const rows = priorities(3);
    const route = chosenRoute();
    const parts = ['TAYA snapshot.'];
    if (chosen.priorities && rows.length) parts.push('Matters most: ' + rows.map(r => r.choice).join('; ') + '.');
    if (chosen.service && route) parts.push('Chose: ' + route.name + '.');
    parts.push('Preferences only, no clinical assessment.');
    return parts.join(' ').slice(0, 200);
  }

  function init() {
    const exit = $('#clinicianExit');
    if (exit) exit.addEventListener('click', exitClinicianMode);
    render();
  }

  return {
    init: init, render: render, renderNext: renderNext, asText: asText, openShare: openShare, openQr: openQr,
    doShare: doShare, clinicianMode: clinicianMode, exitClinicianMode: exitClinicianMode,
    SHARE_ITEMS: SHARE_ITEMS, chosen: chosen, shortForQr: shortForQr
  };
})();
