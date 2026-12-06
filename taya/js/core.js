/* TAYA V16 core: shared helpers, application state, view routing,
   the modal, toasts, and the "Get help now" panel that must always work. */

window.TAYA = (function () {
  'use strict';

  const S = window.TAYAServices;
  const M = window.TAYAModel;
  const I = window.TAYAIcons;

  /* ---------- tiny helpers ---------- */
  const $  = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const clone = x => JSON.parse(JSON.stringify(x));
  const esc = v => String(v === null || v === undefined ? '' : v)
    .replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = (x, d) => (Number(x) * 100).toFixed(d === undefined ? 0 : d) + '%';
  const num = (x, d) => new Intl.NumberFormat('en-AU', { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }).format(Number(x) || 0);
  const money = x => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }).format(Number(x) || 0);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------- state ---------- */
  const state = {
    view: 'home',
    postcode: '',
    stateCode: '',
    youth: {
      answers: clone(M.defaultYouth),
      answered: {},          // which questions the young person has actually touched
      step: 1,
      chosenRouteId: null,
      shareWithParent: false // the young person controls this, off by default
    },
    parent: {
      answers: clone(M.defaultParent),
      answered: {},
      step: 1,
      chosenRouteId: null
    },
    commitment: null,
    planner: {
      config: clone(M.defaultYouth),
      last: null,
      saved: []
    }
  };

  /* ---------- freshness ----------
     A fixed date on the page tells a reader nothing about whether it is still
     current. These helpers express it relative to today, and escalate the
     wording once the review interval has passed. */
  function daysSinceVerified() {
    const d = new Date(S.VERIFIED_ON + ' UTC');
    if (isNaN(d.getTime())) return null;
    return Math.max(0, Math.floor((Date.now() - d.getTime()) / 86400000));
  }

  function freshness() {
    const days = daysSinceVerified();
    if (days === null) return { level: 'aging', label: 'Check the date', days: null, phrase: 'checked at build time' };
    const phrase = days === 0 ? 'checked today'
      : days === 1 ? 'checked yesterday'
      : days < 31 ? 'checked ' + days + ' days ago'
      : days < 365 ? 'checked about ' + Math.round(days / 30) + ' months ago'
      : 'checked over a year ago';
    const level = days <= 90 ? 'fresh' : days <= 180 ? 'aging' : 'stale';
    return { level: level, days: days, phrase: phrase, date: S.VERIFIED_ON,
             nextDue: nextReviewDate(),
             warn: level === 'stale'
               ? 'These details are overdue for review. Always confirm with the service itself.'
               : level === 'aging'
                 ? 'Some details may have changed since. Confirm anything that matters.'
                 : null };
  }

  function nextReviewDate() {
    const d = new Date(S.VERIFIED_ON + ' UTC');
    if (isNaN(d.getTime())) return null;
    d.setMonth(d.getMonth() + 6);
    return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function today(fmt) {
    return new Date().toLocaleDateString('en-AU',
      fmt || { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function renderFreshness() {
    const f = freshness();
    $$('[data-freshness]').forEach(el => {
      // Two dates, both stated. Today moves. The verification date does not,
      // because it records when a person actually checked, and shifting it
      // would claim verification that never happened.
      el.className = 'freshness ' + f.level;
      el.innerHTML = I.svg(f.level === 'fresh' ? 'tick' : 'info') +
        '<span>Today ' + esc(today({ day: 'numeric', month: 'short', year: 'numeric' })) +
        ' &middot; service details last checked ' + esc(f.date) + '</span>';
      el.title = f.phrase.charAt(0).toUpperCase() + f.phrase.slice(1) +
        '. Next review due ' + esc(f.nextDue || 'unknown') + '.';
    });
    $$('[data-freshness-warn]').forEach(el => {
      el.hidden = !f.warn;
      if (f.warn) el.textContent = f.warn;
    });
  }

  /* ---------- tracking shim ----------
     The journey files call this freely. It dispatches an event and nothing
     more. If study mode is not running, nobody is listening and nothing
     happens, so instrumentation cannot leak into the public tool. */
  function track(event, detail) {
    document.dispatchEvent(new CustomEvent('taya:event', {
      detail: { event: event, detail: detail === undefined ? null : detail }
    }));
  }

  /* ---------- toasts ---------- */
  function toast(message, kind) {
    const region = $('#toasts');
    if (!region) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = message;
    region.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 200);
    }, 3400);
  }

  /* ---------- modal with focus trap ---------- */
  let lastFocus = null;
  let onDismiss = null;

  function openModal(title, html, actions, opts) {
    lastFocus = document.activeElement;
    // Called if the dialog is closed by the X, the backdrop or Escape rather
    // than by one of its own actions. Consent uses this so that dismissing
    // the dialog counts as declining.
    onDismiss = (opts && opts.onDismiss) || null;
    const back = $('#modalBackdrop');
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = html;
    $('#modal').className = 'modal' + (opts && opts.urgent ? ' urgent-modal' : '');

    const foot = $('#modalFoot');
    foot.innerHTML = '';
    (actions || [{ label: 'Close' }]).forEach(a => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn' + (a.secondary ? ' secondary' : '');
      b.textContent = a.label;
      b.addEventListener('click', () => {
        // Close first, then act. If the handler opens another dialog, closing
        // afterwards would immediately dismiss it. Answering an action is not
        // a dismissal, so the dismiss handler is cleared first.
        onDismiss = null;
        if (a.close !== false) closeModal();
        if (a.onClick) a.onClick();
      });
      foot.appendChild(b);
    });

    back.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#modalClose').focus();
  }

  function closeModal() {
    $('#modalBackdrop').hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    const fn = onDismiss;
    onDismiss = null;
    if (fn) fn();
  }

  function trapFocus(e) {
    const back = $('#modalBackdrop');
    if (back.hidden || e.key !== 'Tab') return;
    const items = $$('button, [href], input, select, textarea', back)
      .filter(el => !el.disabled && el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- the help panel. This must never depend on anything else. ---------- */
  function urgentCardHtml(x) {
    const chat = x.chatUrl
      ? '<p style="margin:8px 0 0"><a href="' + esc(x.chatUrl) + '" target="_blank" rel="noopener">Start a web chat instead</a>' +
        (x.chatNote ? '<br><span class="small muted">' + esc(x.chatNote) + '</span>' : '') + '</p>'
      : '';
    const text = x.textNumber
      ? '<p class="small muted" style="margin:6px 0 0">You can also text ' + esc(x.textNumber) + '</p>'
      : '';
    return '<div class="urgent-card">' +
      '<h4>' + I.svg(x.icon || 'phone') + esc(x.name) + '</h4>' +
      '<p class="when">' + esc(x.when) + '</p>' +
      '<a class="phone-link" href="tel:' + esc(x.tel) + '">' + I.svg('phone') + esc(x.phone) + '</a>' +
      text + chat +
      '<p class="hours" style="margin:10px 0 0">' + esc(x.hours) + (x.ages ? ' &middot; ' + esc(x.ages) : '') + '</p>' +
      '</div>';
  }

  function openHelp() {
    let html =
      '<p><strong>If you are not safe right now, or you are thinking about hurting yourself, please contact one of these.</strong> ' +
      'You do not have to explain yourself first. You do not have to be sure it is serious enough. It is.</p>' +
      S.urgent.map(urgentCardHtml).join('');

    const line = state.stateCode ? S.stateLines[state.stateCode] : null;
    if (line) {
      html += '<h3 style="margin-top:24px">In ' + esc(S.stateNames[state.stateCode]) + '</h3>' +
        '<div class="urgent-card"><h4>' + I.svg('pin') + esc(line.name) + '</h4>' +
        '<a class="phone-link" href="tel:' + esc(line.tel) + '">' + I.svg('phone') + esc(line.phone) + '</a>' +
        '<p class="when" style="margin-top:8px">' + esc(line.note) + '</p></div>';
    }

    html += '<h3 style="margin-top:24px">For something specific</h3>' +
      S.specific.map(x =>
        '<div class="urgent-card"><h4>' + esc(x.name) + '</h4>' +
        '<p class="when">' + esc(x.when) + '</p>' +
        '<a class="phone-link" href="tel:' + esc(x.tel) + '">' + I.svg('phone') + esc(x.phone) + '</a>' +
        '<p class="hours" style="margin-top:8px">' + esc(x.hours) + '</p></div>'
      ).join('');

    html += '<p class="small muted" style="margin-top:20px">Phone numbers checked ' + esc(S.VERIFIED_ON) +
      '. Opening hours can change, so the sites above are the source of truth.</p>';

    openModal('Get help now', html, [{ label: 'Close' }], { urgent: true });
  }

  /* Used by every step and tab change. Respects a reduced motion preference,
     because a long smooth scroll is unpleasant for some people. */
  function scrollToTop() {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }

  /* Views that are expensive to build wait until somebody opens them. The
     callback runs once, before the view is shown, so nothing ever appears
     half-built. */
  const deferred = {};
  function defer(view, fn) { deferred[view] = fn; }
  function buildIfNeeded(view) {
    const fn = deferred[view];
    if (!fn) return;
    delete deferred[view];
    try { fn(); }
    catch (e) {
      // A failure here must not strand somebody on a blank screen.
      console.error('Could not build the ' + view + ' view', e);
    }
  }

  /* ---------- view routing ---------- */
  function go(view, opts) {
    const target = document.getElementById('view-' + view);
    if (!target) return;
    buildIfNeeded(view);
    $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    state.view = view;
    // Some browsers refuse history updates when the page is opened straight
    // from a file, which is a normal way to use this on a school computer.
    // Losing the address bar hash is not worth losing the whole navigation.
    try { if (history.replaceState) history.replaceState(null, '', '#' + view); }
    catch (e) { /* navigation still works without it */ }
    if (!opts || opts.scroll !== false) scrollToTop();
    const h = $('h1, h2', target);
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    if (view === 'planner' && window.TAYAPlanner) window.TAYAPlanner.refresh();
    if (view === 'waiting' && window.TAYAWaiting) window.TAYAWaiting.render();
    if (view === 'handover' && window.TAYAWaiting) window.TAYAWaiting.renderHandover();
    if (view === 'handover' && window.TAYASnapshot) window.TAYASnapshot.render();

    // The sticky next action belongs to a journey, so arriving at a view has to
    // set it. Previously it was only built inside a step change, which meant
    // navigating straight to a journey left the bar empty.
    setViewAction(view);
  }

  function setViewAction(view) {
    const J = window.TAYAJourney;
    if (!J) return;
    if (view === 'youth' && window.TAYAYouth) { window.TAYAYouth.setNextAction(); return; }
    if (view === 'parent' && window.TAYAParent && window.TAYAParent.setNextAction) { window.TAYAParent.setNextAction(); return; }
    if (view === 'planner' && window.TAYAPlanner && window.TAYAPlanner.setNextAction) { window.TAYAPlanner.setNextAction(); return; }
    if (view === 'waiting' && window.TAYAWaiting && window.TAYAWaiting.setNextAction) { window.TAYAWaiting.setNextAction(); return; }
    if (view === 'handover') {
      J.setAction({
        hint: 'Show it, or send it to someone',
        label: 'Share my snapshot',
        onClick: () => window.TAYASnapshot.openShare(),
        secondary: [{ label: 'Show a QR code', onClick: () => window.TAYASnapshot.openQr() }]
      });
      return;
    }
    if (view === 'friend' && window.TAYAFriend && window.TAYAFriend.setNextAction) { window.TAYAFriend.setNextAction(); return; }
    J.clearAction();
  }

  /* ---------- postcode to state, works with no internet ---------- */
  function stateFromPostcode(pc) {
    const n = parseInt(String(pc).trim(), 10);
    if (!Number.isFinite(n) || String(pc).trim().length !== 4) return '';
    const hit = S.postcodeRanges.find(r => n >= r.from && n <= r.to);
    return hit ? hit.state : '';
  }

  function setPostcode(pc) {
    state.postcode = String(pc || '').replace(/\D/g, '').slice(0, 4);
    state.stateCode = stateFromPostcode(state.postcode);
    document.dispatchEvent(new CustomEvent('taya:location'));
    return state.stateCode;
  }

  /* ---------- clipboard, print, download ---------- */
  async function copy(text, okMessage) {
    try {
      await navigator.clipboard.writeText(text);
      toast(okMessage || 'Copied.', 'good');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast(okMessage || 'Copied.', 'good'); }
      catch (e2) { toast('Could not copy. Select the text and copy it yourself.', 'warn'); }
      ta.remove();
    }
  }

  function download(name, text, type) {
    const blob = new Blob([text], { type: type || 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  /* Collapsed disclosure sections are not printed, which silently drops the
     written plan from a printout. Open everything before printing and put it
     back afterwards. */
  let reopened = [];
  function expandForPrint() {
    reopened = $$('details:not([open])');
    reopened.forEach(d => d.open = true);
  }
  function collapseAfterPrint() {
    reopened.forEach(d => { d.open = false; });
    reopened = [];
  }

  /* ---------- online indicator ---------- */
  function refreshNetStatus() {
    const on = navigator.onLine !== false;
    $$('.net-status').forEach(el => {
      el.className = 'net-status ' + (on ? 'on' : 'off');
      el.innerHTML = '<span class="dot"></span>' +
        (on ? 'Online, official searches will open' : 'No internet, the phone numbers still work');
    });
  }

  /* ---------- init ---------- */
  function init() {
    $('#modalClose').addEventListener('click', closeModal);
    $('#modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeModal(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !$('#modalBackdrop').hidden) closeModal();
      trapFocus(e);
    });

    // Anything the crisis binder already claimed is left alone. Two listeners
    // on one button opens the dialog twice and breaks focus return.
    $$('[data-help]').forEach(b => {
      if (b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', openHelp);
    });
    $$('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));

    window.addEventListener('beforeprint', expandForPrint);
    window.addEventListener('afterprint', collapseAfterPrint);
    window.addEventListener('online', refreshNetStatus);
    window.addEventListener('offline', refreshNetStatus);
    refreshNetStatus();

    $('#buildStamp').textContent = 'Version ' + M.version + '. Today is ' + today() +
      '. Service details were last checked on ' + S.VERIFIED_ON + ', which was ' + freshness().phrase +
      '. Next review due ' + (nextReviewDate() || 'unknown') + '. The checked date changes only when somebody verifies the details again.';
    renderFreshness();

    const hash = location.hash.replace('#', '');
    if (hash && document.getElementById('view-' + hash)) go(hash, { scroll: false });
  }

  return {
    S: S, M: M, I: I, state: state,
    $: $, $$: $$, clone: clone, esc: esc, pct: pct, num: num, money: money, clamp: clamp,
    track: track, scrollToTop: scrollToTop, expandForPrint: expandForPrint, freshness: freshness, today: today, daysSinceVerified: daysSinceVerified,
    renderFreshness: renderFreshness,
    toast: toast, openModal: openModal, closeModal: closeModal, openHelp: openHelp,
    go: go, defer: defer, buildIfNeeded: buildIfNeeded, setViewAction: setViewAction, stateFromPostcode: stateFromPostcode, setPostcode: setPostcode,
    copy: copy, download: download, init: init
  };
})();
