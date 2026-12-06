/* TAYA V17 - the additions that make the tool usable in a real life.

   Quick exit, saving to a device, and the guidance panels all live here so the
   core journey files stay readable. */

window.TAYAExtras = (function () {
  'use strict';

  const T = window.TAYA;
  const G = window.TAYAGuides;
  const S = window.TAYAServices;
  const I = window.TAYAIcons;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  /* ================================================================
     1. Quick exit.

     Standard on Australian family violence and youth safety sites, and
     missing from the previous build. A young person reading this on the
     couch needs one tap to be looking at something else, and needs the
     back button not to bring it straight back.
     ================================================================ */
  const EXIT_URL = 'https://www.bom.gov.au/';

  function quickExit() {
    try {
      // Push a neutral page over the current entry so Back does not return here.
      window.location.replace(EXIT_URL);
    } catch (e) {
      window.location.href = EXIT_URL;
    }
  }

  function bindQuickExit() {
    $$('[data-exit]').forEach(b => b.addEventListener('click', quickExit));

    // Pressing Escape three times quickly also leaves, for anyone who has
    // learned that pattern from other support sites. It is deliberately
    // ignored while a dialog is open, because Escape closes dialogs and
    // somebody dismissing a panel should not lose their answers by accident.
    let taps = [];
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      const modal = document.getElementById('modalBackdrop');
      if (modal && !modal.hidden) { taps = []; return; }
      const now = Date.now();
      taps = taps.filter(t => now - t < 1000);
      taps.push(now);
      if (taps.length >= 3) quickExit();
    });
  }

  /* ================================================================
     2. Saving to this device.

     Off by default and it stays off. The previous build treated "we keep
     nothing" as a pure win, but a young person who fills this in at lunch
     on a school computer and wants it after school lost everything. The
     honest answer is a choice, with the shared device risk stated plainly
     and a delete button that is always one tap away.
     ================================================================ */
  const KEY = 'taya.v17.saved';

  function storageAvailable() {
    try {
      const k = '__taya_test__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  }

  function saveNow() {
    if (!storageAvailable()) { T.toast('This browser will not let the page save anything.', 'warn'); return false; }
    try {
      window.localStorage.setItem(KEY, JSON.stringify({
        savedAt: new Date().toISOString(),
        postcode: T.state.postcode,
        youth: { answers: T.state.youth.answers, answered: T.state.youth.answered, chosenRouteId: T.state.youth.chosenRouteId },
        commitment: T.state.commitment || null
      }));
      return true;
    } catch (e) { return false; }
  }

  function loadSaved() {
    if (!storageAvailable()) return null;
    try {
      const raw = window.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function forget() {
    try { window.localStorage.removeItem(KEY); } catch (e) { /* nothing to remove */ }
    const box = $('#youthSave');
    if (box) box.checked = false;
    renderSaveState();
    T.toast('Deleted from this device.', 'good');
  }

  function renderSaveState() {
    const el = $('#youthSaveState');
    if (!el) return;
    const saved = loadSaved();
    if (!saved) { el.innerHTML = ''; return; }
    const when = new Date(saved.savedAt);
    el.innerHTML = '<div class="callout good" style="margin-top:12px">' +
      '<p style="margin:0 0 10px"><strong>Saved on this device</strong> at ' +
      esc(when.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' })) + ' on ' +
      esc(when.toLocaleDateString('en-AU')) + '. It will be here next time you open this page in this browser.</p>' +
      '<button type="button" class="btn small urgent" data-forget>Delete it from this device now</button></div>';
    const b = $('[data-forget]', el);
    if (b) b.addEventListener('click', forget);
  }

  function restoreIfSaved() {
    const saved = loadSaved();
    if (!saved) return false;
    if (saved.postcode) {
      T.setPostcode(saved.postcode);
      const input = $('#youthPostcode');
      if (input) input.value = saved.postcode;
    }
    if (saved.youth) {
      Object.assign(T.state.youth.answers, saved.youth.answers || {});
      Object.assign(T.state.youth.answered, saved.youth.answered || {});
      T.state.youth.chosenRouteId = saved.youth.chosenRouteId || null;
    }
    if (saved.commitment) T.state.commitment = saved.commitment;
    const box = $('#youthSave');
    if (box) box.checked = true;
    return true;
  }

  /* ================================================================
     3. Guidance panels.
     ================================================================ */
  function whatHappensHtml() {
    const W = G.whatHappens;
    return '<p>' + esc(W.intro) + '</p>' +
      W.items.map(x =>
        '<div class="qa"><h4>' + I.svg(x.icon) + esc(x.q) + '</h4><p>' + esc(x.a) + '</p></div>').join('') +
      '<p class="small muted" style="margin-top:16px">' + esc(W.footer) + '</p>' +
      '<div class="callout urgent" style="margin-top:16px">' +
      '<p style="margin:0 0 8px"><strong>Kids Helpline</strong>, free, open right now, ages 5 to 25.</p>' +
      '<a class="phone-link" href="tel:1800551800">' + I.svg('phone') + '1800 55 1800</a>' +
      '<p style="margin:8px 0 0"><a href="https://kidshelpline.com.au/get-help/webchat-counselling/" target="_blank" rel="noopener">Or type instead, on web chat</a></p></div>';
  }

  function openWhatHappens() {
    T.openModal(G.whatHappens.title, whatHappensHtml(), [{ label: 'Close' }]);
  }

  function rightNowHtml() {
    const R = G.rightNow;
    return '<div class="callout warn"><p style="margin:0">' + esc(R.caution) + '</p></div>' +
      R.items.map(x =>
        '<div class="qa"><h4>' + I.svg(x.icon) + esc(x.title) + '</h4><p>' + esc(x.body) + '</p>' +
        (x.tel ? '<a class="phone-link" href="tel:' + esc(x.tel) + '">' + I.svg('phone') + esc(x.telLabel) + '</a>' : '') +
        '</div>').join('') +
      '<p class="small muted" style="margin-top:16px">' + esc(R.followUp) + '</p>';
  }

  function therapyHtml() {
    const Th = G.therapy;
    return '<p>' + esc(Th.intro) + '</p>' +
      Th.items.map(x => '<div class="qa"><h4>' + I.svg(x.icon) + esc(x.q) + '</h4><p>' + esc(x.a) + '</p></div>').join('') +
      '<p class="small muted" style="margin-top:16px">' + esc(Th.footer) + '</p>';
  }

  function openTherapy() {
    T.openModal(G.therapy.title, therapyHtml(), [{ label: 'Close' }]);
  }

  /* The question the tool kept asking about, and never answered. */
  function rightsHtml() {
    const R = G.rights;
    return '<p>' + esc(R.intro) + '</p>' +
      R.items.map(x =>
        '<div class="qa"><h4>' + I.svg(x.icon) + esc(x.q) + '</h4><p>' + esc(x.a) + '</p>' +
        (x.tip ? '<p class="rights-tip">' + I.svg('star') + '<span>' + esc(x.tip) + '</span></p>' : '') +
        (x.url ? '<p style="margin:8px 0 0"><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' +
          esc(x.action) + '</a></p>' : '') +
        '</div>').join('') +
      '<div class="callout warn" style="margin-top:16px"><p style="margin:0 0 8px">' + esc(R.footer) + '</p>' +
      '<a class="btn secondary small" href="' + esc(R.sourceUrl) + '" target="_blank" rel="noopener">' +
      esc(R.sourceLabel) + '</a></div>';
  }

  function openRights() {
    T.openModal(G.rights.title, rightsHtml(), [{ label: 'Close' }]);
    T.track('rights_opened');
  }

  function openRightNow() {
    T.openModal(G.rightNow.title, rightNowHtml(), [{ label: 'Close' }]);
  }

  /* ================================================================
     4. The friend path.
     ================================================================ */
  function renderFriend() {
    const F = G.friend;
    const box = $('#friendBody');
    if (!box) return;

    box.innerHTML =
      '<p class="read" style="font-size:1.08rem">' + esc(F.intro) + '</p>' +

      '<div class="callout urgent"><h3>' + esc(F.urgent.title) + '</h3>' +
      '<p>' + esc(F.urgent.body) + '</p>' +
      '<div class="btn-row">' + F.urgent.actions.map(a =>
        '<a class="btn urgent" href="tel:' + esc(a.tel) + '">' + I.svg('phone') + ' ' + esc(a.label) + '</a>').join('') +
      '</div></div>' +

      '<h2 style="margin-top:32px">What actually helps</h2>' +
      F.steps.map((s, i) =>
        '<div class="plan-step"><div class="plan-num">' + (i + 1) + '</div><div>' +
        '<h4>' + esc(s.title) + '</h4><p>' + esc(s.body) + '</p>' +
        (s.script ? '<div class="script"><p class="small muted" style="margin-bottom:6px">Something you could say:</p><q>' + esc(s.script) + '</q></div>' : '') +
        '</div></div>').join('') +

      '<div class="callout" style="margin-top:8px"><p style="margin:0">' + esc(F.tools) + '</p></div>';
  }

  /* ================================================================
     5. When will you do it. An implementation intention, which is a
        well evidenced way of turning an intention into an action.
     ================================================================ */
  let postStageFired = false;
  function maybeRunPostMeasures() {
    if (postStageFired) return;
    if (!window.TAYAStudy || !window.TAYAStudy.isActive()) return;
    postStageFired = true;
    setTimeout(() => window.TAYAStudy.openStage('post'), 900);
  }

  function renderCommitment() {
    maybeRunPostMeasures();
    if (window.TAYAShare) setTimeout(window.TAYAShare.render, 0);
    const box = $('#youthCommit');
    if (!box) return;
    const c = T.state.commitment || {};
    const days = ['Today', 'Tomorrow', 'This weekend', 'Next week'];
    const times = ['Morning', 'After school', 'Evening'];

    box.innerHTML =
      '<h4>When are you going to do it?</h4>' +
      '<p class="small muted">Picking a time makes people far more likely to actually go through with something. It goes on your plan.</p>' +
      '<div class="options cols" role="group" aria-label="Which day">' +
      days.map(d => '<button type="button" class="opt" aria-pressed="' + (c.day === d ? 'true' : 'false') +
        '" data-commit-day="' + esc(d) + '"><span class="tick">' + I.svg('tick') + '</span>' +
        '<span class="opt-text">' + esc(d) + '</span></button>').join('') + '</div>' +
      '<div class="options cols" role="group" aria-label="What time" style="margin-top:8px">' +
      times.map(t => '<button type="button" class="opt" aria-pressed="' + (c.time === t ? 'true' : 'false') +
        '" data-commit-time="' + esc(t) + '"><span class="tick">' + I.svg('tick') + '</span>' +
        '<span class="opt-text">' + esc(t) + '</span></button>').join('') + '</div>' +
      '<div id="commitEcho" aria-live="polite"></div>';

    $$('[data-commit-day]', box).forEach(b => b.addEventListener('click', () => {
      T.state.commitment = Object.assign({}, T.state.commitment, { day: b.dataset.commitDay });
      T.track('commitment_set', { field: 'day' });
      renderCommitment(); echoCommitment(); autoSave();
      if (window.TAYAShare) window.TAYAShare.render();
    }));
    $$('[data-commit-time]', box).forEach(b => b.addEventListener('click', () => {
      T.state.commitment = Object.assign({}, T.state.commitment, { time: b.dataset.commitTime });
      T.track('commitment_set', { field: 'time' });
      renderCommitment(); echoCommitment(); autoSave();
      if (window.TAYAShare) window.TAYAShare.render();
    }));
    echoCommitment();
  }

  function echoCommitment() {
    const el = $('#commitEcho');
    const c = T.state.commitment || {};
    if (!el) return;
    if (!c.day && !c.time) { el.innerHTML = ''; return; }
    const when = [c.day, c.time].filter(Boolean).join(', ').toLowerCase();
    el.innerHTML = '<div class="callout good" style="margin-top:12px"><p style="margin:0">' +
      '<strong>Your plan says: ' + esc(when) + '.</strong> If it does not happen then, that is not a failure. Pick another time and try again.</p></div>';
  }

  function commitmentText() {
    const c = T.state.commitment || {};
    if (!c.day && !c.time) return '';
    return 'When I am going to do it: ' + [c.day, c.time].filter(Boolean).join(', ');
  }

  function autoSave() {
    const box = $('#youthSave');
    if (box && box.checked) { saveNow(); renderSaveState(); }
  }

  /* ================================================================
     6. Access panel: interpreters, relay, typing instead of talking.
     ================================================================ */
  function renderAccess() {
    const box = $('#accessOptions');
    if (!box) return;
    box.innerHTML = G.access.map(a =>
      '<div class="qa"><h4>' + esc(a.name) + '</h4><p>' + esc(a.body) + '</p>' +
      (a.phone ? '<a class="phone-link" href="tel:' + esc(a.tel) + '">' + I.svg('phone') + esc(a.phone) + '</a><br>' : '') +
      '<a href="' + esc(a.url) + '" target="_blank" rel="noopener">More about this</a></div>').join('');
  }

  /* ================================================================
     7. Parent hard cases.
     ================================================================ */
  function renderParentHard() {
    const box = $('#parentHard');
    if (!box) return;
    box.innerHTML = G.parentHard.map(x =>
      '<details class="callout" style="margin-bottom:10px">' +
      '<summary style="cursor:pointer;font-weight:700">' + esc(x.title) + '</summary>' +
      '<p style="margin:12px 0 0">' + esc(x.body) + '</p></details>').join('');
  }


  /* ================================================================
     8. Offline support, and the staleness problem it creates.

     Rural users on patchy data are exactly the group with the fewest
     local services, so working offline matters. But a cached copy of a
     tool full of phone numbers can go stale, and a confident wrong
     number is worse than no tool. So the page checks for an update on
     every load and offers a reload when one is waiting.
     ================================================================ */
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    // A service worker cannot be registered from a file:// page, which is a
    // supported way to run this tool, so failing here is expected and quiet.
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;

    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.addEventListener('updatefound', () => {
        const incoming = reg.installing;
        if (!incoming) return;
        incoming.addEventListener('statechange', () => {
          if (incoming.state === 'installed' && navigator.serviceWorker.controller) {
            offerUpdate(reg);
          }
        });
      });
      // Check on every load, so a corrected phone number reaches people.
      reg.update().catch(() => {});
    }).catch(() => { /* offline support is a bonus, never a requirement */ });
  }

  function offerUpdate(reg) {
    const bar = $('#updateBar');
    if (!bar) return;
    bar.hidden = false;
    bar.innerHTML = '<div class="wrap update-inner">' +
      '<span>A newer version of this tool is available. Service details may have changed.</span>' +
      '<button type="button" class="btn small" id="updateNow">Reload now</button></div>';
    const btn = $('#updateNow');
    if (btn) btn.addEventListener('click', () => {
      if (reg.waiting) reg.waiting.postMessage('skipWaiting');
      location.reload();
    });
  }

  /* ================================================================
     init
     ================================================================ */
  function init() {
    bindQuickExit();
    registerServiceWorker();
    renderFriend();
    renderAccess();
    renderParentHard();
    renderCommitment();

    $$('[data-what-happens]').forEach(b => b.addEventListener('click', openWhatHappens));
    $$('[data-right-now]').forEach(b => b.addEventListener('click', openRightNow));
    $$('[data-therapy]').forEach(b => b.addEventListener('click', openTherapy));
    $$('[data-rights]').forEach(b => b.addEventListener('click', openRights));

    const box = $('#youthSave');
    if (box) {
      if (!storageAvailable()) {
        box.disabled = true;
        const note = $('#youthSaveUnavailable');
        if (note) note.hidden = false;
      }
      box.addEventListener('change', e => {
        if (e.target.checked) {
          if (saveNow()) T.toast('Saved to this device.', 'good');
          renderSaveState();
        } else {
          forget();
        }
      });
    }

    if (restoreIfSaved()) {
      T.toast('Picked up where you left off on this device.', 'good');
      if (window.TAYAYouth) window.TAYAYouth.rerender();
    }
    renderSaveState();
  }

  return {
    init: init,
    quickExit: quickExit,
    saveNow: saveNow,
    loadSaved: loadSaved,
    forget: forget,
    autoSave: autoSave,
    commitmentText: commitmentText,
    renderCommitmentBlock: renderCommitment,
    openWhatHappens: openWhatHappens,
    openRightNow: openRightNow,
    openTherapy: openTherapy,
    openRights: openRights,
    storageAvailable: storageAvailable,
    registerServiceWorker: registerServiceWorker
  };
})();
