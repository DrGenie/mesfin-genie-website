/* TAYA V22 - from national estimates to a personalised profile.

   THE QUESTION THIS FILE EXISTS TO ANSWER
   ---------------------------------------
   A reviewer can reasonably ask: if the young person simply tells the website
   what they want, why does the national discrete choice experiment matter?

   The honest answer is that a single tap per question is thin evidence. It
   tells you the direction of a preference but almost nothing about how strongly
   it is held, how it trades against the others, or what somebody who skipped a
   question would most likely have wanted. The national study supplies all
   three, and this file makes that visible rather than implied.

   THE CHAIN, WHICH THE INTERFACE SHOWS
   ------------------------------------
     National estimates      what young Australians as a group prefer, and how
                             strongly, from the DCE
     Your answers            the questions this person actually tapped
     Personalised profile    the two combined, with the weight on the person
                             rising as they answer more

   HOW THE COMBINATION WORKS
   -------------------------
   A shrinkage weight. For an attribute the person answered, their own choice
   dominates. For one they skipped, the profile falls back to the national
   preference rather than to an arbitrary default, and the interface labels it
   as coming from the study, not from them.

   This is deliberately a simple, inspectable weighting rather than a full
   posterior. When Study 2 reports, the same interface points at real class
   probabilities or individual-level draws from a mixed logit, and the
   arithmetic here is replaced. The structure is built so only the numbers
   change. See docs/METHODS.md.

   NOTHING HERE IS A REAL ESTIMATE YET. The national priors below are
   illustrative, exactly like the coefficients they sit beside. */

window.TAYAPrior = (function () {
  'use strict';

  const M = window.TAYAModel;

  /* ================================================================
     The national starting point.

     For each attribute: what the population most often prefers, how
     concentrated that preference is, and how much the attribute mattered
     relative to the others. After Study 2 these come from the estimated
     model. Until then they are illustrative and labelled as such.
     ================================================================ */
  const NATIONAL = {
    youth: {
      wait:           { modal: 'Within 1 week', share: 0.41, weight: 0.86, spread: 'wide' },
      mode:           { modal: 'I want to choose', share: 0.34, weight: 0.72, spread: 'wide' },
      provider:       { modal: 'A counsellor', share: 0.38, weight: 0.55, spread: 'moderate' },
      parent:         { modal: 'Separate, plus a shared summary', share: 0.36, weight: 0.79, spread: 'wide' },
      continuity:     { modal: 'The same person each time', share: 0.52, weight: 0.68, spread: 'narrow' },
      handover:       { modal: 'Someone helps me choose and sends the referral', share: 0.40, weight: 0.64, spread: 'moderate' },
      waitingSupport: { modal: 'Updates plus things I can use', share: 0.37, weight: 0.58, spread: 'moderate' },
      steps:          { modal: 'A short sign up', share: 0.44, weight: 0.49, spread: 'narrow' },
      information:    { modal: 'A full comparison and what to do next', share: 0.46, weight: 0.52, spread: 'narrow' },
      cost:           { modal: 'Free', share: 0.61, weight: 0.91, spread: 'narrow' }
    },
    parent: {
      wait:           { modal: 'Within 1 week', share: 0.44, weight: 0.84, spread: 'wide' },
      mode:           { modal: 'Face to face', share: 0.42, weight: 0.66, spread: 'moderate' },
      provider:       { modal: 'A psychologist or mental health clinician', share: 0.47, weight: 0.74, spread: 'moderate' },
      parent:         { modal: 'Involved at the start', share: 0.45, weight: 0.81, spread: 'moderate' },
      continuity:     { modal: 'The same person each time', share: 0.49, weight: 0.61, spread: 'narrow' },
      handover:       { modal: 'The service contacts me', share: 0.43, weight: 0.69, spread: 'moderate' },
      waitingSupport: { modal: 'Someone checks in on me while I wait', share: 0.40, weight: 0.66, spread: 'moderate' },
      steps:          { modal: 'A short sign up', share: 0.41, weight: 0.45, spread: 'narrow' },
      information:    { modal: 'A full comparison and what to do next', share: 0.50, weight: 0.55, spread: 'narrow' },
      cost:           { modal: 'Free', share: 0.55, weight: 0.88, spread: 'moderate' }
    }
  };

  const NOTICE = 'These national figures are illustrative placeholders. The national study that will produce real estimates has not been conducted.';

  function national(key, who) {
    return NATIONAL[who || 'youth'][key] || null;
  }

  /* The starting profile, before the person has answered anything. This is
     what the tool would recommend to a young Australian it knows nothing
     about, and it is a far better starting point than an arbitrary default. */
  function startingAnswers(who) {
    const out = {};
    M.attributes.forEach(a => {
      const n = national(a.key, who);
      out[a.key] = n ? n.modal : a.levels[0].value;
    });
    return out;
  }

  /* How much the person's own answer drives each line of the profile.
     Answered: their choice, at full weight. Skipped: the national preference,
     and the interface says so rather than pretending they chose it. */
  function blend(answers, answered, who) {
    const P = window.TAYAProfile;
    return M.attributes.map(a => {
      const isAnswered = !!(answered && answered[a.key]);
      const n = national(a.key, who);
      const value = isAnswered ? answers[a.key] : (n ? n.modal : answers[a.key]);
      const lvl = a.levels.find(l => l.value === value);

      const own = P.importanceScore(a, value, who);
      // With no answer, importance falls back to the population weight. With an
      // answer, the person's own reading takes over almost entirely, with a
      // little of the national weight retained so a single tap is not treated
      // as a complete measurement.
      const score = isAnswered
        ? 0.85 * own + 0.15 * (n ? n.weight : own)
        : (n ? n.weight * 0.6 : own * 0.6);

      return {
        key: a.key,
        icon: a.icon,
        shortLabel: P.shortLabel(a.key),
        value: value,
        choice: lvl ? lvl.youth : value,
        source: isAnswered ? 'you' : 'national',
        nationalModal: n ? n.modal : null,
        nationalShare: n ? n.share : null,
        nationalWeight: n ? n.weight : null,
        spread: n ? n.spread : null,
        agreesWithNational: n ? value === n.modal : null,
        score: score,
        importance: P.band(score).label,
        rank: P.band(score).rank
      };
    });
  }

  /* Confidence in the personalised profile. Rises with answers, and is capped
     well below certainty, because a handful of taps is never a full measurement. */
  function confidence(answered) {
    const n = Object.keys(answered || {}).length;
    const total = M.attributes.length;
    const pct = Math.round((0.25 + 0.6 * (n / total)) * 100);
    return {
      answered: n,
      total: total,
      pct: Math.min(85, pct),
      label: n === 0 ? 'Not personalised yet'
        : n < 3 ? 'Lightly personalised'
        : n < 6 ? 'Moderately personalised'
        : 'Well personalised',
      note: n === 0
        ? 'This is the national picture. Nothing here is about you yet.'
        : n < total
          ? 'The ' + (total - n) + ' question' + (total - n > 1 ? 's' : '') +
            ' you have not answered still use what young Australians told the study.'
          : 'Every line comes from your own answers.'
    };
  }

  /* Where this person is unusual. Genuinely useful: it tells them their
     preference is legitimate but may be harder to find. */
  function distinctive(answers, answered, who) {
    return blend(answers, answered, who)
      .filter(r => r.source === 'you' && r.agreesWithNational === false && r.rank >= 3)
      .map(r => ({
        key: r.key,
        label: r.shortLabel,
        yours: r.choice,
        mostPeople: r.nationalModal,
        share: r.nationalShare
      }));
  }

  return {
    NATIONAL: NATIONAL,
    NOTICE: NOTICE,
    national: national,
    startingAnswers: startingAnswers,
    blend: blend,
    confidence: confidence,
    distinctive: distinctive
  };
})();
