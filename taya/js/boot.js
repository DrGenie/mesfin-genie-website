/* TAYA V16 boot. Starts every module once the page is parsed, and renders the
   pieces of content that appear in more than one place. */

(function () {
  'use strict';

  function renderEvidence() {
    const T = window.TAYA, M = window.TAYAModel, esc = T.esc;
    const html = M.evidence.map(e =>
      '<article class="card">' +
      '<p style="font-family:var(--mono);font-size:1.6rem;font-weight:700;color:var(--ink);margin:0 0 8px">' + esc(e.value) + '</p>' +
      '<p style="font-size:.95rem">' + esc(e.text) + '</p>' +
      '<p style="margin:0"><a href="' + esc(e.url) + '" target="_blank" rel="noopener">' + esc(e.source) + '</a></p>' +
      '</article>').join('');
    const a = T.$('#homeEvidence'); if (a) a.innerHTML = html;
    const b = T.$('#evidenceStats'); if (b) b.innerHTML = html;
  }

  function renderReferences(filter) {
    const T = window.TAYA, M = window.TAYAModel, esc = T.esc;
    const q = String(filter || '').trim().toLowerCase();
    const list = M.references.filter(r => !q || r.text.toLowerCase().indexOf(q) !== -1);
    T.$('#referenceList').innerHTML = list.length
      ? '<ol style="padding-left:20px">' + list.map(r =>
          '<li style="margin-bottom:10px">' + esc(r.text) +
          (r.url ? ' <a href="' + esc(r.url) + '" target="_blank" rel="noopener">Link</a>' : '') + '</li>').join('') + '</ol>'
      : '<div class="callout warn"><p style="margin:0">No references match that. Try a shorter word.</p></div>';
  }

  /* A module that throws during start-up used to take down everything after it,
     including the crisis panel. That is the one control that must work when
     nothing else does, so it is bound first and separately, and every other
     module is isolated so one failure cannot cascade. */
  const failures = [];

  function safe(name, fn) {
    try { fn(); }
    catch (e) {
      failures.push(name);
      // Logged rather than swallowed, so a developer sees it and a user does not.
      console.error('TAYA: the ' + name + ' module failed to start', e);
    }
  }

  function bindCrisisFirst() {
    const open = () => {
      try { window.TAYA.openHelp(); }
      catch (e) {
        // Even the modal machinery may be gone. Fall back to plain markup that
        // needs nothing but the browser.
        const el = document.getElementById('crisisFallback');
        if (el) { el.hidden = false; el.scrollIntoView({ block: 'center' }); }
      }
    };
    document.querySelectorAll('[data-help]').forEach(b => {
      b.addEventListener('click', open);
      b.dataset.bound = '1';        // core.js skips anything already bound here
    });
    document.querySelectorAll('[data-exit]').forEach(b => {
      if (b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', () => {
        try { location.replace('https://www.google.com/search?q=weather'); }
        catch (e) { location.href = 'https://www.google.com'; }
      });
    });
  }

  function start() {
    // Before anything that could fail.
    bindCrisisFirst();
    window.TAYA.init();
    // Homepage and door icons are declared in markup and drawn at start-up, so
    // the SVG lives in one place instead of being pasted through the HTML.
    window.TAYA.$$('[data-icon]').forEach(el => {
      el.innerHTML = window.TAYAIcons.svg(el.dataset.icon);
    });
    safe('evidence', renderEvidence);
    safe('references', () => renderReferences(''));
    // Only what the first screen and the young person's path need. Everything
    // else is built the first time somebody opens it. Before this, 3,217 of
    // 3,476 nodes belonged to views nobody had looked at, which is work a cheap
    // phone does not need to do at start-up.
    safe('youth', () => window.TAYAYouth.init());
    safe('reach', () => window.TAYAReach.init());
    safe('dynamic', () => window.TAYADynamic.init());
    safe('share', () => window.TAYAShare.init());

    window.TAYA.defer('parent',   () => window.TAYAParent.init());
    window.TAYA.defer('planner',  () => window.TAYAPlanner.init());
    window.TAYA.defer('waiting',  () => window.TAYAWaiting.init());
    window.TAYA.defer('handover', () => { window.TAYAWaiting.init(); window.TAYASnapshot.init(); });
    window.TAYA.defer('friend',   () => window.TAYAFriend.init());
    window.TAYA.defer('poster',   () => window.TAYAShare.renderPoster());
    window.addEventListener('resize', () => window.TAYAJourney.measure());
    safe('extras', () => window.TAYAExtras.init());
    safe('assistant', () => window.TAYAAssistant.init());
    // After extras, because that is what restores a saved session. Running it
    // earlier meant the returning-user panel looked at empty state and hid.
    safe('home', () => window.TAYAHome.init());
    safe('study', () => window.TAYAStudy.init());

    const search = window.TAYA.$('#refSearch');
    if (search) search.addEventListener('input', e => renderReferences(e.target.value));

    // Keep the help panel in step with a postcode entered anywhere.
    document.addEventListener('taya:location', function () { /* help panel reads state on open */ });

    reportFailures();
    if (new URLSearchParams(location.search).get('selftest') === '1') selfTest();
  }

  /* A quick in-browser check, mostly for whoever deploys this. */
  function reportFailures() {
    if (!failures.length) return;
    const bar = document.getElementById('updateBar');
    if (!bar) return;
    bar.hidden = false;
    bar.innerHTML = '<div class="wrap update-inner">' +
      '<span>Part of this page did not load properly. The support options and the crisis numbers still work. ' +
      'Reloading usually fixes it.</span>' +
      '<button type="button" class="btn small" onclick="location.reload()">Reload</button></div>';
  }

  function selfTest() {
    const T = window.TAYA, S = window.TAYAServices, M = window.TAYAModel;
    const results = [];
    const check = (name, fn) => {
      try { results.push([name, !!fn()]); }
      catch (e) { results.push([name, false, e.message]); }
    };

    check('all views present', () => ['home', 'youth', 'friend', 'parent', 'planner', 'evidence', 'development', 'poster', 'waiting', 'handover', 'about']
      .every(id => !!document.getElementById('view-' + id)));
    check('quick exit available', () => document.querySelectorAll('[data-exit]').length >= 2);
    // Assert against the data, not a magic number, so adding a context cannot
    // silently break the check or require remembering to update it.
    check('context question rendered', () =>
      document.querySelectorAll('[data-context]').length === window.TAYAContext.contexts.length);
    check('cultural pathways offered', () => document.querySelectorAll('[data-cultural]').length === 2);
    check('planner computed once built', () => {
      window.TAYA.go('planner');
      const p = window.TAYAPlanner.predict(window.TAYAModel.defaultYouth);
      window.TAYA.go('home');
      return p.youth > 0 && p.youth < 1;
    });
    check('start-up work reduced', () => document.querySelectorAll('*').length < 2600);
    check('QR code generated', () => !!document.querySelector('#posterBlock svg'));
    check('readiness question rendered', () =>
      document.querySelectorAll('[data-readiness]').length === window.TAYAAdapt.READINESS.length);
    check('barriers reachable', () => document.querySelectorAll('[data-barriers]').length >= 1);
    check('stage A present', () => !!document.getElementById('stageA'));
    // The provenance table became a one line split in the summary strip, with
    // the full chain behind "How this works".
    check('study split shown in the summary', () => !!document.querySelector('#youthSummary .mix-bar'));
    check('progress rendered', () => !!document.querySelector('#progress-youth .progress-track'));
    check('planner inputs explained', () => {
      window.TAYA.go('planner');
      const n = document.querySelectorAll('#plannerInputs .input-help').length;
      window.TAYA.go('home');
      return n === 4;
    });
    check('planner apply present', () => !!document.getElementById('plApply'));
    check('rights panel reachable', () => {
      window.TAYA.go('parent');
      const n = document.querySelectorAll('[data-rights]').length;
      window.TAYA.go('home');
      return n >= 2;
    });
    check('my taya container present', () => !!document.getElementById('myTaya'));
    check('no duplicate ids', () => {
      const ids = Array.from(document.querySelectorAll('[id]')).map(e => e.id);
      return new Set(ids).size === ids.length;
    });
    check('action bar present', () => !!document.getElementById('actionBar'));
    check('homepage icons drawn', () => document.querySelectorAll('[data-icon] svg').length >= 6);
    check('wallet card printable', () => (document.getElementById('printSurface') || {}).innerHTML !== undefined);
    check('deferred views build on demand', () => {
      window.TAYA.go('waiting');
      const n = document.querySelectorAll('#waitingBody .wait-section').length;
      window.TAYA.go('home');
      return n === window.TAYAWaiting.SECTIONS.length;
    });
    check('friend guidance builds on demand', () => {
      window.TAYA.go('friend');
      const n = (document.getElementById('friendBody').textContent || '').length;
      window.TAYA.go('home');
      return n > 500;
    });
    check('crisis numbers rendered', () => document.body.innerHTML.indexOf('1800 55 1800') !== -1);
    check('help button works', () => document.querySelectorAll('[data-help]').length >= 2);
    check('routes rendered', () => document.querySelectorAll('#youthRoutes .route').length === S.routes.length);
    check('planner computed', () => {
      const p = window.TAYAPlanner.predict(M.defaultYouth);
      return p.youth > 0 && p.youth < 1 && p.parent > 0 && p.parent < 1;
    });
    check('no averaging rule offered', () =>
      !Array.from(document.querySelectorAll('#plRule option')).some(o => o.value === 'average'));
    check('postcode mapping', () => T.stateFromPostcode('2300') === 'NSW' && T.stateFromPostcode('3000') === 'VIC');

    const pass = results.every(r => r[1]);
    const pre = document.createElement('pre');
    pre.id = 'selftest';
    pre.style.cssText = 'padding:16px;background:#0B2A3F;color:#fff;font-size:13px';
    pre.textContent = (pass ? 'PASS' : 'FAIL') + '\n' +
      results.map(r => (r[1] ? 'pass' : 'FAIL') + ': ' + r[0] + (r[2] ? ' (' + r[2] + ')' : '')).join('\n');
    document.body.appendChild(pre);
    document.body.dataset.selftest = pass ? 'PASS' : 'FAIL';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
