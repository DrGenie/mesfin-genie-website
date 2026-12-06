/* TAYA V22 - reading a match honestly.

   THE PROBLEM WITH A PERCENTAGE
   -----------------------------
   A 13 year old who sees 87% reads it as a measurement. It is not. It is a
   weighted sum over a handful of documented service characteristics, computed
   from illustrative coefficients, and it can move several points because one
   service happens to publish something another does not.

   So the headline becomes countable and checkable:

     Strong preference fit
     4 of 5 things that matter to you are matched
       Same person each time      matched
       Low or no cost             matched
       Getting started quickly    matched
       How I first make contact   matched
       Support while waiting      not published, ask them

   The number survives underneath, labelled as a research model detail, because
   the health economic modelling needs it and commissioners read it. What
   changes is which one a young person sees first.

   THREE SEPARATE THINGS
   ---------------------
   Preference fit, whether you can actually get it, and how much is known about
   it. A service with three documented attributes can score higher than one with
   ten simply by having less to fail on, so completeness is shown rather than
   buried. */

window.TAYAFit = (function () {
  'use strict';

  const M = window.TAYAModel;
  const S = window.TAYAServices;

  const BANDS = [
    { min: 0.85, label: 'Very strong preference fit', tone: 'strong' },
    { min: 0.70, label: 'Strong preference fit', tone: 'strong' },
    { min: 0.55, label: 'Reasonable preference fit', tone: 'moderate' },
    { min: 0.35, label: 'Partial preference fit', tone: 'moderate' },
    { min: -1,   label: 'Weak preference fit', tone: 'weak' }
  ];

  function band(score) { return BANDS.find(b => score >= b.min); }

  /* Feature by feature, for the things this person said matter.
     status: matched, close, missed, unknown */
  function features(route, answers, answered, who) {
    const P = window.TAYAProfile;
    const Match = window.TAYAMatch;
    const attrs = M.attributes.filter(a => answered && answered[a.key]);

    return attrs.map(a => {
      const want = answers[a.key];
      const offered = route.features[a.key];
      const c = Match.compat(a.key, want, offered, route);
      const lvl = a.levels.find(l => l.value === want);
      const imp = P.band(P.importanceScore(a, want, who || 'youth'));

      let status;
      if (c === null) status = 'unknown';
      else if (c >= 0.85) status = 'matched';
      else if (c >= 0.4) status = 'close';
      else status = 'missed';

      return {
        key: a.key,
        label: P.shortLabel(a.key),
        wanted: lvl ? lvl.youth : want,
        offered: offered === null ? null : (Array.isArray(offered) ? offered.join(', ') : offered),
        status: status,
        importance: imp.label,
        rank: imp.rank,
        counts: imp.rank >= 3     // only things that matter go in the headline count
      };
    }).sort((x, y) => y.rank - x.rank);
  }

  /* The countable headline. Deliberately over the things that matter to this
     person, not over everything, because "9 of 10 matched" is meaningless when
     six of them were things they said they did not care about. */
  function headline(route, answers, answered, score, who) {
    const f = features(route, answers, answered, who);
    const important = f.filter(x => x.counts);
    const pool = important.length ? important : f;
    const matched = pool.filter(x => x.status === 'matched').length;
    const unknown = pool.filter(x => x.status === 'unknown').length;
    const b = band(score);

    return {
      band: b.label,
      tone: b.tone,
      matched: matched,
      of: pool.length,
      unknown: unknown,
      features: f,
      important: important,
      countText: pool.length
        ? matched + ' of ' + pool.length + ' thing' + (pool.length > 1 ? 's' : '') +
          ' that matter to you ' + (matched === 1 ? 'is' : 'are') + ' matched'
        : 'Answer a few questions and this becomes a checklist',
      unknownText: unknown
        ? unknown + ' not published, so ask them'
        : null
    };
  }

  /* How much this service actually tells us. A service that documents little
     is not worse, but a score built on three facts deserves less weight than
     one built on ten, and the person should be able to see that. */
  function completeness(route) {
    const total = M.attributes.length;
    const known = M.attributes.filter(a => {
      const v = route.features[a.key];
      return v !== null && v !== undefined && (!Array.isArray(v) || v.length);
    }).length;
    const pct = known / total;
    return {
      known: known,
      total: total,
      pct: pct,
      label: pct >= 0.8 ? 'Well documented' : pct >= 0.55 ? 'Partly documented' : 'Little published',
      tone: pct >= 0.8 ? 'ok' : pct >= 0.55 ? 'check' : 'low',
      note: pct >= 0.8
        ? 'This service publishes most of what you would want to know.'
        : 'Some things are not published, so the match is based on less information. Ask about the gaps.'
    };
  }

  /* ================================================================
     Implausible combinations.

     Somebody can ask for a free psychologist, in person, within three days,
     with the same practitioner every time. Each part is reasonable. Together
     they describe something that does not exist in Australia, and a tool that
     silently returns a ranked list anyway is setting them up to be
     disappointed by four services in a row.

     So the tension is named, before they start ringing, with what usually
     gives first. That is what a good navigator would say out loud.
     ================================================================ */
  const TENSIONS = [
    {
      id: 'free-fast-clinician',
      test: a => a.cost === 'Free' && a.wait === 'Within 3 days' &&
                 a.provider === 'A psychologist or mental health clinician',
      title: 'Free, in the next few days, and a psychologist',
      body: 'Each of those is reasonable on its own. Together they are very hard to find in Australia, because free psychology usually runs through a service with a waiting list.',
      usually: 'What usually gives first is the timing. A free counsellor or youth worker today, with a psychologist organised behind it, gets you talking to someone now and still gets you there.',
      relax: { wait: 'Within 4 weeks' }
    },
    {
      id: 'self-help-continuity',
      test: a => a.provider === 'Something I do myself online' &&
                 a.continuity === 'The same person each time',
      title: 'Doing it yourself, but with the same person each time',
      body: 'A self-directed program has no practitioner, so there is nobody to be the same person.',
      usually: 'If having one person who knows you matters, that points away from a program and towards a counsellor or a centre. You can still use a program alongside it.',
      relax: { continuity: 'Whoever is available' }
    },
    {
      id: 'private-but-parent-led',
      test: a => a.parent === 'I decide what is shared' &&
                 a.handover === 'The service contacts me' &&
                 a.steps === 'A referral, then the service signs you up',
      title: 'Keeping it private, but wanting a referral organised for you',
      body: 'A referral normally goes through a GP, and for someone under 18 a family member is often involved in getting there.',
      usually: 'The ways in that need nobody else are the ones you can contact directly. Those keep the most control with you.',
      relax: { steps: 'No form, just contact them' }
    },
    {
      id: 'inperson-fast-noform',
      test: a => a.mode === 'Face to face' && a.wait === 'Within 3 days' &&
                 a.steps === 'No form, just contact them',
      title: 'Seen in person within days, with no sign up',
      body: 'Anywhere you can walk into with no intake is usually a phone or chat service. In person almost always involves booking.',
      usually: 'What usually gives is the format for the first contact. People often start on the phone or chat within days, then get an in person appointment a bit later.',
      relax: { mode: 'I want to choose' }
    },
    {
      id: 'free-and-choose-everything',
      test: a => a.cost === 'Free' && a.information === 'A full comparison and what to do next' &&
                 a.waitingSupport === 'Someone checks in on me while I wait' &&
                 a.handover === 'The service contacts me',
      title: 'Free, plus a lot of hand holding',
      body: 'Checking in during a wait, ringing you, and laying out every option all take staff time, which is exactly what free services have least of.',
      usually: 'Free services that do check in tend to be the phone and online ones. A centre may do more of this but usually costs something or has a wait.',
      relax: { waitingSupport: 'Updates plus things I can use' }
    }
  ];

  function tensions(answers, answered) {
    // Only flag when the person actually chose the parts involved. Flagging a
    // combination they never picked would be telling them off for a default.
    return TENSIONS.filter(t => {
      if (!t.test(answers)) return false;
      const keys = Object.keys(t.relax).concat(Object.keys(t).indexOf('relax') !== -1 ? [] : []);
      return Object.keys(answers).some(() => true) &&
             relevantKeys(t).every(k => answered && answered[k]);
    });
  }

  function relevantKeys(t) {
    // Derived from the test source so the two can never drift apart.
    const src = t.test.toString();
    return M.attributes.map(a => a.key).filter(k => src.indexOf('a.' + k) !== -1);
  }

  function relaxedAnswers(answers, tension) {
    return Object.assign({}, answers, tension.relax);
  }

  return {
    band: band,
    features: features,
    headline: headline,
    completeness: completeness,
    TENSIONS: TENSIONS,
    tensions: tensions,
    relevantKeys: relevantKeys,
    relaxedAnswers: relaxedAnswers
  };
})();
