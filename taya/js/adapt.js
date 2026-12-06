/* TAYA V21 - the adaptive layer.

   Three things live here, and they share one mechanism.

   1. READINESS. Where somebody is in the journey, which is navigation state
      and not symptom severity. Somebody who only wants to understand their
      options should not be pushed towards making a call.

   2. BARRIERS. "Something is making this hard" is available on every screen.
      Australian research on youth help seeking keeps finding the same
      practical and interpersonal obstacles: cost, stigma, uncertainty about
      what to say, transport, language, and having already been turned away.
      Naming them and then changing the recommendations is more use than an
      information page about them.

   3. OUTCOMES. What actually happened when they tried. The single biggest gap
      in the old version was that a failed attempt was a dead end.

   All three work the same way: they add a CONSTRAINT, which filters or
   reweights the options without touching the person's stated preferences.
   That separation matters. A young person who wanted face to face and cannot
   travel has not stopped wanting face to face, and TAYA should say so rather
   than quietly rewriting their profile. */

window.TAYAAdapt = (function () {
  'use strict';

  const M = window.TAYAModel;
  const S = window.TAYAServices;

  /* ---------------- readiness ---------------- */
  const READINESS = [
    { id: 'exploring', icon: 'search', label: 'I just want to understand my options',
      tone: 'No pressure. Nothing here contacts anyone for you.',
      hidePlanPush: true },
    { id: 'thinking', icon: 'info', label: 'I am thinking about getting support',
      tone: 'Good place to start. You can look without committing to anything.' },
    { id: 'telling', icon: 'people', label: 'I want to talk to someone about it first',
      tone: 'Sensible. We will help you work out what to say and who to say it to.',
      emphasise: 'trusted-adult' },
    { id: 'ready', icon: 'phone', label: 'I am ready to contact a service',
      tone: 'Then let us get you to the right one and tell you what to expect.',
      emphasise: 'contact' },
    { id: 'waiting', icon: 'hourglass', label: 'I am already waiting for support',
      tone: 'Waiting is the hardest part and there is a lot you can do during it.',
      emphasise: 'waiting' },
    { id: 'failed', icon: 'route', label: 'I tried somewhere and it did not work out',
      tone: 'That happens constantly and it is not you failing. Let us find the next one.',
      emphasise: 'fallback' }
  ];

  /* ---------------- barriers ---------------- */
  const BARRIERS = [
    { id: 'no-phone', icon: 'phone', label: 'I do not want to call anyone',
      response: 'Fair enough. Plenty of people find the call the hardest part, and you can do all of this by typing.',
      constraint: { requireMode: ['Chat or messaging', 'Video call', 'Face to face'], preferMode: 'Chat or messaging' } },
    { id: 'cost', icon: 'cost', label: 'I cannot afford this',
      response: 'Then we only show you things that are free. There is more free support in Australia than most people realise.',
      constraint: { maxCost: 'Free' } },
    { id: 'type', icon: 'chat', label: 'I would rather type than talk',
      response: 'That is a real preference, not a weakness. Typing gives you time to think about what to say.',
      constraint: { preferMode: 'Chat or messaging' } },
    { id: 'tell-parent', icon: 'people', label: 'I do not know how to tell my parent',
      response: 'This is the most common sticking point of the lot. There are ways in that do not need your family to arrange them, and there is a script for the conversation when you are ready.',
      constraint: { preferAutonomous: true }, opens: 'tell-parent-script' },
    { id: 'hours', icon: 'clock', label: 'I need something outside school hours',
      response: 'Then the always open options matter most. These are staffed at night and on weekends.',
      constraint: { requireSpeed: ['today'] } },
    { id: 'language', icon: 'globe', label: 'English is not the easiest language for me',
      response: 'Every service here can get you a free interpreter. You do not have to bring a family member to translate.',
      constraint: {}, opens: 'interpreter' },
    { id: 'travel', icon: 'pin', label: 'I cannot travel there',
      response: 'Then in person options are off the table for now, and the phone and online ones are not a second best.',
      constraint: { excludeMode: ['Face to face'] } },
    { id: 'wait', icon: 'hourglass', label: 'The wait is too long',
      response: 'Two different things help here: something you can reach today, and something to use while the longer thing catches up.',
      constraint: { requireSpeed: ['today'] }, opens: 'waiting' },
    { id: 'what-to-say', icon: 'info', label: 'I do not know what to say',
      response: 'Nobody does the first time. You never have to explain it well, and they ask the questions.',
      constraint: {}, opens: 'what-happens' },
    { id: 'turned-away', icon: 'alert', label: 'A service already turned me away',
      response: 'That is common and it is not a verdict on you. We will keep what mattered most to you and show you the next closest thing.',
      constraint: { preferOpen: true } }
  ];

  /* ---------------- outcomes, after they tried ---------------- */
  const OUTCOMES = [
    { id: 'contacted', icon: 'tick', label: 'I contacted them', positive: true,
      response: 'That is the hard part done. Whatever happens next, you have already done the bit most people stall on.',
      opens: 'waiting', constraint: {} },
    { id: 'no-answer', icon: 'phone', label: 'I could not get through',
      response: 'Lines get busy, especially in the evening. That is about their staffing, not about you.',
      constraint: { preferMode: 'Chat or messaging' } },
    { id: 'closed', icon: 'alert', label: 'They are not taking new people',
      response: 'Useful to know, and you do not have to start again. Your next closest option keeps what you cared about most.',
      constraint: { exclude: true, preferOpen: true } },
    { id: 'too-long', icon: 'hourglass', label: 'The wait is too long',
      response: 'Then we do two things at once: something you can reach today, and something to use while you wait.',
      constraint: { exclude: true, requireSpeed: ['today'] }, opens: 'waiting' },
    { id: 'too-dear', icon: 'cost', label: 'It costs too much',
      response: 'We will drop to free options only. You should not have to pay to get started.',
      constraint: { exclude: true, maxCost: 'Free' } },
    { id: 'referral', icon: 'form', label: 'I need a referral first',
      response: 'A referral is a normal step, not a rejection. If that is too much for now, some options need nothing at all.',
      constraint: { exclude: true, preferNoReferral: true } },
    { id: 'no-phone-2', icon: 'chat', label: 'I do not want to phone them',
      response: 'Then we will show you the ones you can start by typing.',
      constraint: { requireMode: ['Chat or messaging', 'Video call', 'Face to face'] } },
    { id: 'parent-no', icon: 'people', label: 'My parent does not agree',
      response: 'That is hard, and it does not have to stop you. Some of these you can use without anyone arranging it for you.',
      constraint: { preferAutonomous: true } },
    { id: 'not-ready', icon: 'clock', label: 'I am not ready yet',
      response: 'That is a legitimate answer. Nothing here expires, and the low commitment options are a reasonable place to sit for a while.',
      constraint: { preferLowCommitment: true } },
    { id: 'other', icon: 'route', label: 'I just want a different option',
      response: 'No reason needed. Here is the next closest match.',
      constraint: { exclude: true } }
  ];

  /* ---------------- state ---------------- */
  const state = {
    readiness: null,
    barriers: [],
    outcomes: [],
    excluded: []
  };

  function activeConstraints() {
    const c = { requireMode: null, excludeMode: [], preferMode: null, maxCost: null,
                requireSpeed: null, preferOpen: false, preferNoReferral: false,
                preferAutonomous: false, preferLowCommitment: false };
    const apply = src => {
      if (!src) return;
      if (src.requireMode) c.requireMode = (c.requireMode || []).filter
        ? intersect(c.requireMode, src.requireMode) : src.requireMode;
      if (src.excludeMode) c.excludeMode = c.excludeMode.concat(src.excludeMode);
      if (src.preferMode) c.preferMode = src.preferMode;
      if (src.maxCost) c.maxCost = src.maxCost;
      if (src.requireSpeed) c.requireSpeed = src.requireSpeed;
      ['preferOpen', 'preferNoReferral', 'preferAutonomous', 'preferLowCommitment'].forEach(k => {
        if (src[k]) c[k] = true;
      });
    };
    state.barriers.forEach(id => apply((BARRIERS.find(b => b.id === id) || {}).constraint));
    state.outcomes.forEach(id => apply((OUTCOMES.find(o => o.id === id) || {}).constraint));
    return c;
  }

  function intersect(a, b) {
    if (!a) return b;
    const out = a.filter(x => b.indexOf(x) !== -1);
    return out.length ? out : b;   // never filter down to nothing
  }

  /* Applies constraints to an already ranked list. Preferences are untouched;
     this only filters and reweights, and it always reports what it did. */
  function apply(rows) {
    const c = activeConstraints();
    const notes = [];
    let out = rows.slice();

    if (state.excluded.length) {
      const before = out.length;
      out = out.filter(r => state.excluded.indexOf(r.route.id) === -1);
      if (out.length < before) notes.push('Options you have already tried are set aside.');
    }

    if (c.maxCost === 'Free') {
      const kept = out.filter(r => (r.route.features.cost || []).indexOf('Free') !== -1);
      if (kept.length) { out = kept; notes.push('Showing free options only.'); }
    }

    if (c.requireSpeed) {
      const kept = out.filter(r => c.requireSpeed.indexOf(r.route.speed) !== -1);
      if (kept.length) { out = kept; notes.push('Showing options you can reach today.'); }
    }

    if (c.excludeMode.length) {
      const kept = out.filter(r => {
        const modes = r.route.features.mode || [];
        return modes.some(m => c.excludeMode.indexOf(m) === -1);
      });
      if (kept.length) { out = kept; notes.push('Options that need you to travel are set aside.'); }
    }

    if (c.requireMode) {
      const kept = out.filter(r => (r.route.features.mode || []).some(m => c.requireMode.indexOf(m) !== -1));
      if (kept.length) { out = kept; notes.push('Showing options you can start without phoning.'); }
    }

    // Reweighting. Deliberately a small nudge, so the person's own answers
    // still drive the order and a barrier does not overwrite their profile.
    out = out.map(r => {
      let bonus = 0;
      const f = r.route.features;
      if (c.preferMode && (f.mode || []).indexOf(c.preferMode) !== -1) bonus += 0.06;
      if (c.preferOpen && r.route.access && r.route.access.newPeople === 'always') bonus += 0.08;
      if (c.preferNoReferral && r.route.access && r.route.access.referral === 'none') bonus += 0.08;
      if (c.preferAutonomous && (f.parent === null || (f.parent || []).indexOf('I decide what is shared') !== -1)
          && r.route.access && r.route.access.referral === 'none') bonus += 0.06;
      if (c.preferLowCommitment && (f.steps || []).indexOf('No form, just contact them') !== -1) bonus += 0.06;
      return Object.assign({}, r, { adjusted: Math.min(1, r.rankScore + bonus), bonus: bonus });
    });

    out.sort((a, b) => b.adjusted - a.adjusted);
    return { rows: out, notes: notes, constraints: c };
  }

  /* What the person kept, described honestly, including the trade off. */
  function tradeOff(previousRoute, nextRoute, answers, answered) {
    if (!previousRoute || !nextRoute) return null;
    const kept = [], lost = [];
    M.attributes.forEach(a => {
      if (!answered || !answered[a.key]) return;
      const want = answers[a.key];
      const before = previousRoute.features[a.key];
      const after = nextRoute.features[a.key];
      const has = v => v !== null && (Array.isArray(v) ? v : [v]).indexOf(want) !== -1;
      if (has(after)) kept.push(window.TAYAProfile.shortLabel(a.key).toLowerCase());
      else if (has(before) && !has(after)) lost.push(window.TAYAProfile.shortLabel(a.key).toLowerCase());
      else if (after === null) lost.push(window.TAYAProfile.shortLabel(a.key).toLowerCase() + ', which is unknown here');
    });
    return { kept: kept.slice(0, 3), lost: lost.slice(0, 2) };
  }

  function setReadiness(id) { state.readiness = id; }
  function readiness() { return READINESS.find(r => r.id === state.readiness) || null; }
  function toggleBarrier(id) {
    const i = state.barriers.indexOf(id);
    if (i === -1) state.barriers.push(id); else state.barriers.splice(i, 1);
    return state.barriers.indexOf(id) !== -1;
  }
  function addOutcome(id, routeId) {
    if (state.outcomes.indexOf(id) === -1) state.outcomes.push(id);
    const o = OUTCOMES.find(x => x.id === id);
    if (o && o.constraint.exclude && routeId && state.excluded.indexOf(routeId) === -1) {
      state.excluded.push(routeId);
    }
    return o;
  }
  function reset() {
    state.readiness = null; state.barriers = []; state.outcomes = []; state.excluded = [];
  }

  return {
    READINESS: READINESS, BARRIERS: BARRIERS, OUTCOMES: OUTCOMES,
    state: state, apply: apply, activeConstraints: activeConstraints,
    tradeOff: tradeOff, setReadiness: setReadiness, readiness: readiness,
    toggleBarrier: toggleBarrier, addOutcome: addOutcome, reset: reset
  };
})();
