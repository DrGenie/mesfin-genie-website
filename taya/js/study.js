/* TAYA V18 - study mode.

   THE RULE THIS FILE EXISTS TO PROTECT
   ------------------------------------
   The public tool collects nothing. Not "collects a little", not "collects
   anonymously by default". Nothing. That promise is on the front page and it
   is load bearing, because it is one of the reasons a 14 year old will answer
   a question about family involvement honestly.

   So measurement is a separate mode, reached only by a study specific link,
   announced with a banner the participant cannot miss, and gated behind
   explicit assent. Outside study mode every function here returns immediately
   and no listener is attached.

   WHAT IS NEVER LOGGED
   --------------------
   Free text of any kind. Postcode. Anything typed. Names. IP addresses are a
   property of whatever endpoint you configure, not of this file, and the
   endpoint spec in docs/EVALUATION.md says not to store them.

   WHAT IS LOGGED
   --------------
   Which step was reached, which attribute levels were chosen, which route was
   chosen, which panels were opened, timings, and instrument responses. That is
   what a feasibility study needs to report completion and drop off, and it is
   the least that will do the job. */

window.TAYAStudy = (function () {
  'use strict';

  const T = window.TAYA;
  const Meas = window.TAYAMeasures;
  const I = window.TAYAIcons;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  /* ---------------- configuration ----------------
     endpoint stays null for a static deployment. Set it to your own HTTPS
     collector and the same events are POSTed as well as being exportable.
     See docs/EVALUATION.md for the contract. */
  const config = {
    endpoint: null,
    postBatchSize: 25,
    protocolVersion: 'TAYA-FEAS-1'
  };

  const state = {
    active: false,
    consented: false,
    decided: false,
    site: null,
    arm: null,
    sessionId: null,
    startedAt: null,
    events: [],
    responses: {},
    scores: {},
    pending: []
  };

  /* ---------------- identifiers ---------------- */
  function newSessionId() {
    try {
      if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
      const a = new Uint8Array(16);
      window.crypto.getRandomValues(a);
      return Array.from(a).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      return 'fallback-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
    }
  }

  /* ---------------- logging ---------------- */
  function log(event, detail) {
    if (!state.active || !state.consented) return;
    const rec = {
      t: Date.now() - state.startedAt,
      event: String(event),
      detail: sanitise(detail)
    };
    state.events.push(rec);
    state.pending.push(rec);
    if (config.endpoint && state.pending.length >= config.postBatchSize) flush();
    updateBadge();
  }

  /* Defensive: nothing long, nothing free form, ever reaches the log. */
  function sanitise(detail) {
    if (detail === undefined || detail === null) return null;
    if (typeof detail === 'number' || typeof detail === 'boolean') return detail;
    if (typeof detail === 'string') return detail.length > 80 ? detail.slice(0, 80) : detail;
    if (Array.isArray(detail)) return detail.slice(0, 20).map(sanitise);
    if (typeof detail === 'object') {
      const out = {};
      Object.keys(detail).slice(0, 20).forEach(k => { out[k] = sanitise(detail[k]); });
      return out;
    }
    return null;
  }

  function flush() {
    if (!config.endpoint || !state.pending.length) return;
    const batch = state.pending.splice(0, state.pending.length);
    const body = JSON.stringify({
      protocol: config.protocolVersion,
      session: state.sessionId,
      site: state.site,
      arm: state.arm,
      events: batch
    });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(config.endpoint, new Blob([body], { type: 'application/json' }));
      } else {
        fetch(config.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true })
          .catch(() => { state.pending = batch.concat(state.pending); });
      }
    } catch (e) {
      state.pending = batch.concat(state.pending);
    }
  }

  /* ---------------- consent ---------------- */
  function consentHtml() {
    return '' +
      '<p>You have opened a link that is part of a research study run by the University of Newcastle. ' +
      'That means this session can be recorded, so the researchers can see whether this tool actually helps people.</p>' +

      '<h4>What gets recorded</h4>' +
      '<ul>' +
      '<li>Which steps you got to, and how long each one took</li>' +
      '<li>Which answers you tapped, and which option you picked</li>' +
      '<li>Whether you opened things like the help panel</li>' +
      '<li>Your answers to the short questions at the start and the end</li>' +
      '</ul>' +

      '<h4>What never gets recorded</h4>' +
      '<ul>' +
      '<li>Your name, or anything that could identify you</li>' +
      '<li>Your postcode</li>' +
      '<li>Anything you type, anywhere in the tool</li>' +
      '</ul>' +

      '<div class="callout warn"><p style="margin:0">You can say no and still use the whole tool. ' +
      'Nothing is switched off, nothing is worse, and nobody will know. If you say yes now you can still change ' +
      'your mind later using the button in the study banner.</p></div>' +

      '<p class="small muted">The people running this study will have explained it to you and to your parent or carer, ' +
      'and will have written consent on paper. This screen is you agreeing on the day. If nobody has explained ' +
      'any of this to you, choose <strong>No thanks</strong> and tell whoever gave you the link.</p>';
  }

  function decline(reason) {
    state.consented = false;
    state.decided = true;
    state.events = [];
    state.pending = [];
    renderBanner();
    if (reason !== 'silent') T.toast('Nothing will be recorded.', 'good');
  }

  function askConsent() {
    T.openModal('Before you start', consentHtml(), [
      {
        label: 'No thanks, just let me use it',
        secondary: true,
        onClick: function () { decline(); }
      },
      {
        label: 'Yes, record this session',
        onClick: function () {
          state.consented = true;
          state.decided = true;
          state.startedAt = Date.now();
          log('consent_given', { protocol: config.protocolVersion });
          renderBanner();
          T.toast('Recording. You can stop any time from the banner.', 'good');
          // Deferred, because the modal framework closes the current dialog
          // after this handler returns, which would shut the baseline
          // questions the instant they opened.
          setTimeout(function () { openStage('baseline'); }, 350);
        }
      }
    ], {
      // Closing the dialog with the X, the backdrop or Escape is not consent.
      // Silence defaults to no, which is the only defensible default.
      onDismiss: function () { decline(); }
    });
  }

  function withdraw() {
    T.openModal('Stop recording?',
      '<p>This stops the recording and deletes everything collected in this session from this browser. ' +
      'If some of it has already been sent to the researchers, tell the person who gave you the link and they will remove it.</p>' +
      '<p>The tool keeps working exactly the same either way.</p>',
      [
        { label: 'Keep recording', secondary: true },
        {
          label: 'Stop and delete',
          onClick: function () {
            state.events = [];
            state.pending = [];
            state.responses = {};
            state.scores = {};
            state.consented = false;
            state.decided = true;
            renderBanner();
            T.toast('Stopped. Everything from this session is gone.', 'good');
          }
        }
      ]);
  }

  /* ---------------- banner ---------------- */
  function renderBanner() {
    const bar = $('#studyBar');
    if (!bar) return;
    if (!state.active) { bar.hidden = true; return; }
    bar.hidden = false;
    bar.innerHTML = '<div class="wrap study-inner">' +
      '<span class="study-tag">' + I.svg('chart') + 'Research mode</span>' +
      '<span class="study-text">' +
      (state.consented
        ? 'This session is being recorded for the TAYA study. Site ' + esc(state.site) + '.'
        : (state.decided
            ? 'Nothing is being recorded. You said no, and that is fine.'
            : 'You will be asked whether this session can be recorded. Until then, nothing is.')) +
      '</span>' +
      '<span class="study-badge" id="studyBadge"></span>' +
      (state.consented
        ? '<button type="button" class="btn small secondary" data-study-stop>Stop recording</button>'
        : '') +
      '</div>';
    const stop = $('[data-study-stop]', bar);
    if (stop) stop.addEventListener('click', withdraw);
    updateBadge();
  }

  function updateBadge() {
    const b = $('#studyBadge');
    if (b) b.textContent = state.consented ? state.events.length + ' events' : '';
  }

  /* ---------------- instrument rendering ---------------- */
  function stageInstruments(stage) {
    return Meas.byStage(stage, 'youth').filter(Meas.readyToUse);
  }

  function instrumentHtml(inst) {
    const scale = Meas.SCALES[inst.scale];
    return '<section class="question" data-inst="' + esc(inst.id) + '">' +
      '<div class="question-head"><h3>' + esc(inst.name) + '</h3>' +
      (inst.intro ? '<p>' + esc(inst.intro) + '</p>' : '') + '</div>' +
      '<div class="question-body">' +
      inst.items.map(item =>
        '<fieldset style="border:0;padding:0;margin:0 0 20px">' +
        '<legend style="font-weight:700;padding:0;margin-bottom:8px">' + esc(item.text) + '</legend>' +
        '<div class="options cols" role="group">' +
        scale.options.map(o =>
          '<button type="button" class="opt" aria-pressed="false" ' +
          'data-item="' + esc(item.id) + '" data-value="' + o.value + '">' +
          '<span class="tick">' + I.svg('tick') + '</span>' +
          '<span class="opt-text">' + esc(o.label) + '</span></button>').join('') +
        '</div></fieldset>').join('') +
      '</div></section>';
  }

  function openStage(stage) {
    if (!state.active || !state.consented) return;
    const list = stageInstruments(stage);
    if (!list.length) {
      // Nothing is ready to administer, which is the expected state until the
      // team has pasted in the licensed item wording.
      log('stage_skipped_no_instruments', { stage: stage });
      return;
    }

    const html = list.map(instrumentHtml).join('') +
      '<p class="small muted">You can skip any question you do not want to answer.</p>';

    T.openModal(stage === 'baseline' ? 'Before you start' : 'A few questions about how that went', html, [
      { label: 'Skip these', secondary: true, onClick: function () { log('stage_skipped', { stage: stage }); } },
      { label: 'Done', onClick: function () { finishStage(stage); } }
    ]);

    $$('#modalBody .opt').forEach(b => b.addEventListener('click', function () {
      const item = b.dataset.item, value = Number(b.dataset.value);
      state.responses[item] = value;
      $$('.opt', b.parentElement).forEach(o => o.setAttribute('aria-pressed', o === b ? 'true' : 'false'));
    }));

    log('stage_opened', { stage: stage, instruments: list.map(x => x.id) });
  }

  function finishStage(stage) {
    const list = stageInstruments(stage);
    list.forEach(inst => {
      const result = Meas.score(inst.id, state.responses);
      if (result) state.scores[inst.id] = result;
      log('instrument_completed', {
        instrument: inst.id,
        answered: inst.items.filter(i => state.responses[i.id] !== undefined).length,
        of: inst.items.length
      });
    });

    // A safety item answered yes is surfaced to the participant immediately,
    // rather than sitting silently in a dataset until analysis.
    if (state.responses.sf1 === 1) {
      T.openModal('Thanks for telling us',
        '<p>You said something here made you feel worse. We would rather know that than not.</p>' +
        '<p>If you want to talk to someone about it right now, Kids Helpline is free and open, ' +
        'any hour of any day.</p>' +
        '<p><a class="phone-link" href="tel:1800551800">' + I.svg('phone') + '1800 55 1800</a></p>' +
        '<p class="small muted">Please also tell the person who gave you this link.</p>',
        [{ label: 'Close' }], { urgent: true });
      log('safety_item_flagged', { item: 'sf1' });
    }

    log('stage_completed', { stage: stage });
    flush();
  }

  /* ---------------- export ---------------- */
  function dataset() {
    return {
      protocol: config.protocolVersion,
      toolVersion: window.TAYAModel.version,
      session: state.sessionId,
      site: state.site,
      arm: state.arm,
      startedAt: new Date(state.startedAt).toISOString(),
      durationMs: Date.now() - state.startedAt,
      consented: state.consented,
      responses: state.responses,
      scores: state.scores,
      events: state.events
    };
  }

  function exportJson() {
    T.download('taya-session-' + state.sessionId.slice(0, 8) + '.json',
      JSON.stringify(dataset(), null, 2), 'application/json');
    log('data_exported', { format: 'json' });
  }

  function exportCsv() {
    const rows = [['session', 'site', 'arm', 'ms', 'event', 'detail']];
    state.events.forEach(e => rows.push([
      state.sessionId, state.site || '', state.arm || '', e.t, e.event,
      e.detail === null ? '' : JSON.stringify(e.detail)
    ]));
    const csv = rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
    T.download('taya-session-' + state.sessionId.slice(0, 8) + '.csv', csv, 'text/csv');
    log('data_exported', { format: 'csv' });
  }

  /* ---------------- init ---------------- */
  function init() {
    const params = new URLSearchParams(location.search);
    const site = params.get('study');
    if (!site) return;                 // public tool: this module does nothing at all

    state.active = true;
    state.site = site.slice(0, 24);
    state.arm = (params.get('arm') || '').slice(0, 12) || null;
    state.sessionId = newSessionId();
    state.startedAt = Date.now();

    renderBanner();

    // Hook the journey without touching the journey files.
    document.addEventListener('taya:event', e => log(e.detail.event, e.detail.detail));

    window.addEventListener('beforeunload', function () {
      if (state.consented) { log('session_end', null); flush(); }
    });

    setTimeout(askConsent, 400);
  }

  return {
    init: init,
    log: log,
    config: config,
    state: state,
    dataset: dataset,
    exportJson: exportJson,
    exportCsv: exportCsv,
    openStage: openStage,
    isActive: function () { return state.active && state.consented; }
  };
})();
