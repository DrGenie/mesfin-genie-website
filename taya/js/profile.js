/* TAYA V21 - the preference engine, made visible.

   THE PROBLEM THIS FIXES
   ----------------------
   Step 2 asked what matters and step 3 produced a ranked list, with nothing in
   between. The computation was invisible, so the tool felt like a directory
   that had guessed. This file makes the middle step explicit:

     1. Importance      how much each answer actually mattered to this person
     2. Stage A         the kind of support that fits, independent of any service
     3. Stage B         which real services come closest to that
     4. Movement        what changed after the last answer, and why

   WHY IMPORTANCE IS DERIVED RATHER THAN ASKED
   -------------------------------------------
   Asking "and how important was that?" after every question doubles the
   burden, and 12 to 15 year olds abandon long forms. Instead importance is
   inferred from where the chosen level sits in the estimated utility range,
   which is a property the choice model already gives us.

   Two kinds of attribute have to be read differently, and conflating them
   produces nonsense:

     constraint   Cost, wait, intake steps. Choosing the tighter option means
                  it matters. Someone who says a hundred and fifty dollars is
                  fine is telling you cost is NOT a constraint for them.

     preference   Way of contact, who you see, family involvement. There is no
                  tighter end. Choosing anything far from the middle in either
                  direction signals a strong view.

   Reading cost as a preference would report "cost is very important" for a
   family who said money is not a problem, which is backwards. */

window.TAYAProfile = (function () {
  'use strict';

  const M = window.TAYAModel;
  const S = window.TAYAServices;

  const BANDS = [
    { min: 0.75, label: 'Very important', rank: 4 },
    { min: 0.45, label: 'Important', rank: 3 },
    { min: 0.15, label: 'Somewhat important', rank: 2 },
    { min: -1,   label: 'Not a big deal', rank: 1 }
  ];

  function coefs(attr, who) {
    const table = M.coefficients[who || 'youth'][attr.key] || {};
    return attr.levels.map(l => Number(table[l.value] || 0));
  }

  /* Returns 0 to 1. See the header for why the two types differ. */
  function importanceScore(attr, chosen, who) {
    const vals = coefs(attr, who);
    const table = M.coefficients[who || 'youth'][attr.key] || {};
    const v = Number(table[chosen] || 0);
    const lo = Math.min.apply(null, vals);
    const hi = Math.max.apply(null, vals);
    const range = hi - lo;
    if (range <= 0.0001) return 0;

    // Stake: how much this person would lose if pushed to the least preferred
    // level. This is the right reading for a constraint on its own.
    const stake = (v - lo) / range;
    if (attr.importanceType === 'constraint') return stake;

    // For a preference there is no "tighter" end, so stake alone under-reads
    // somebody who picked the option the population likes least, which is
    // itself a strong and idiosyncratic view. Distance from the middle catches
    // that case, and the larger of the two is used.
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const distinctive = Math.min(1, Math.abs(v - mean) / (range / 2));
    return Math.min(1, Math.max(stake, distinctive));
  }

  function band(score) {
    return BANDS.find(b => score >= b.min);
  }

  /* The visible profile: one row per question the person actually answered. */
  function profile(answers, answered, who) {
    const rows = M.attributes.map(a => {
      const chosen = answers[a.key];
      const lvl = a.levels.find(l => l.value === chosen);
      const score = importanceScore(a, chosen, who);
      const b = band(score);
      return {
        key: a.key,
        icon: a.icon,
        label: a.plannerLabel,
        shortLabel: shortLabel(a.key),
        question: a.youthQuestion,
        choice: lvl ? lvl.youth : chosen,
        value: chosen,
        answered: !!(answered && answered[a.key]),
        score: score,
        importance: b.label,
        rank: b.rank
      };
    });

    const touched = rows.filter(r => r.answered);
    touched.sort((a, b) => b.score - a.score);
    return { rows: rows, ranked: touched, answeredCount: touched.length, total: M.attributes.length };
  }

  function shortLabel(key) {
    return {
      wait: 'Getting started quickly',
      mode: 'How I first make contact',
      provider: 'Who I talk to',
      parent: 'How much my family knows',
      continuity: 'Same person each time',
      handover: 'Help getting connected',
      waitingSupport: 'Support while waiting',
      steps: 'How much sign up',
      information: 'Knowing things up front',
      cost: 'Low or no cost'
    }[key] || key;
  }

  /* ================================================================
     Stage A. The kind of support that fits, described without naming
     any service. This is the part TAYA can legitimately claim to know,
     because it follows from the answers alone.
     ================================================================ */
  function stageA(answers, answered) {
    const p = profile(answers, answered);
    const lines = [];

    p.ranked.forEach(r => {
      const text = {
        cost: { 'Free': 'Free to use', 'Around $25': 'Low cost, up to about $25', 'Around $75': 'Up to about $75 a session', 'Around $150': 'Cost is not the main limit' },
        wait: { 'Within 3 days': 'First contact within a few days', 'Within 1 week': 'First contact within a week', 'Within 2 weeks': 'First contact within a fortnight', 'Within 4 weeks': 'A wait of up to a month is workable' },
        mode: { 'Phone': 'Contact by phone', 'Chat or messaging': 'Contact by typing, chat or messaging', 'Video call': 'Contact by video', 'Face to face': 'Contact in person', 'I want to choose': 'More than one way to make contact, chosen at the time' },
        provider: { 'Something I do myself online': 'Something to work through alone at first', 'A trained youth worker': 'A youth worker as the first contact', 'A counsellor': 'A counsellor as the first contact', 'A psychologist or mental health clinician': 'A psychologist or mental health clinician' },
        continuity: { 'The same person each time': 'The same person at every contact', 'The same small team': 'A small team who know the story', 'Whoever is available': 'Continuity is not a requirement' },
        parent: { 'I decide what is shared': 'The young person controls what is shared, with the usual safety exception', 'Separate, plus a shared summary': 'Separate information for each, plus an agreed shared summary', 'Involved at the start': 'Family present at the first contact', 'Involved throughout': 'Family involved throughout' },
        handover: { 'I will contact services myself': 'Self directed contact', 'Give me a shortlist': 'A shortlist to choose from', 'Someone helps me choose and sends the referral': 'Assisted referral', 'The service contacts me': 'The service makes the first call' },
        waitingSupport: { 'Nothing until the appointment': 'No contact needed before the appointment', 'Updates about where I am in the queue': 'Queue updates while waiting', 'Updates plus things I can use': 'Something usable during the wait', 'Someone checks in on me while I wait': 'Active check ins during the wait' },
        steps: { 'No form, just contact them': 'No intake form', 'A short sign up': 'A short sign up only', 'A referral, then the service signs you up': 'Referral based intake is acceptable', 'A separate sign up for every service': 'Repeated sign up is acceptable' },
        information: { 'Just the name and phone number': 'Minimal information needed up front', 'Who you will talk to and who they are for': 'Knowing who you will see, up front', 'Cost, wait, how you talk, and family involvement': 'Cost, wait and privacy clear before committing', 'A full comparison and what to do next': 'Full comparison before committing' }
      }[r.key];
      const line = text && text[r.value];
      if (line) lines.push({ text: line, importance: r.importance, rank: r.rank, key: r.key, icon: r.icon });
    });

    return { lines: lines, profile: p };
  }

  /* ================================================================
     Stage B support. Availability and eligibility are NOT preference fit.
     A service can match everything a person wants and still be closed,
     out of area, or need a referral. Mixing the two into one score hides
     exactly the thing that stops people.
     ================================================================ */
  function accessChecks(route, ctx) {
    const a = route.access || {};
    const out = [];

    const age = ctx && ctx.age;
    if (age && (a.ageMin !== undefined)) {
      const fits = age >= a.ageMin && age <= a.ageMax;
      out.push({
        key: 'age',
        status: fits ? 'ok' : 'no',
        text: fits ? 'You are inside the age range (' + a.ageMin + ' to ' + a.ageMax + ')'
                   : 'This one is for ages ' + a.ageMin + ' to ' + a.ageMax
      });
    }

    if (a.openTo) {
      const local = a.openTo.indexOf('centre') !== -1 || a.openTo.indexOf('school') !== -1;
      out.push({
        key: 'where',
        status: local ? 'check' : 'ok',
        text: local ? 'Only where there is one, so check your area' : 'Open ' + a.openTo
      });
    }

    if (a.referral) {
      out.push({
        key: 'referral',
        status: a.referral === 'none' ? 'ok' : 'check',
        text: a.referral === 'none' ? 'No referral needed'
             : a.referral === 'sometimes' ? 'May need a referral, ask them'
             : 'Referral needed first'
      });
    }

    if (a.newPeople) {
      out.push({
        key: 'newPeople',
        status: a.newPeople === 'always' ? 'ok' : 'check',
        text: a.newPeople === 'always' ? 'Always open to new people'
                                       : 'Whether they are taking new people changes, ask'
      });
    }

    if (a.costCertainty) {
      out.push({
        key: 'cost',
        status: a.costCertainty === 'certain' ? 'ok' : 'check',
        text: a.costCertainty === 'certain' ? 'Cost is known: ' + route.cost
                                            : 'Cost varies, ask when you contact them'
      });
    }

    return out;
  }

  function accessSummary(checks) {
    const blocked = checks.filter(c => c.status === 'no');
    const unknown = checks.filter(c => c.status === 'check');
    if (blocked.length) return { level: 'no', text: 'Not available to you' };
    if (unknown.length >= 3) return { level: 'check', text: unknown.length + ' things to confirm' };
    if (unknown.length) return { level: 'check', text: unknown.length + ' thing' + (unknown.length > 1 ? 's' : '') + ' to confirm' };
    return { level: 'ok', text: 'Nothing to confirm, you can just contact them' };
  }

  /* ================================================================
     Movement. Showing that an answer changed the order is the whole
     point of making this dynamic, so the previous order is kept and
     diffed rather than silently overwritten.
     ================================================================ */
  let previous = null;

  function diff(currentIds) {
    if (!previous) { previous = currentIds.slice(); return currentIds.map(() => 'new'); }
    const moves = currentIds.map(id => {
      const was = previous.indexOf(id);
      const now = currentIds.indexOf(id);
      if (was === -1) return 'new';
      if (now < was) return 'up';
      if (now > was) return 'down';
      return 'same';
    });
    previous = currentIds.slice();
    return moves;
  }

  function resetMovement() { previous = null; }

  /* Why did this move. Names the answer responsible, in the person's words. */
  function whyMoved(row, answers, answered, direction) {
    const r = row.route;
    const strong = (row.youth.strong || []).slice();
    const attrs = {};
    M.attributes.forEach(a => { attrs[a.key] = a; });

    const reasons = strong
      .filter(k => answered && answered[k])
      .map(k => {
        const a = attrs[k];
        const lvl = a.levels.find(l => l.value === answers[k]);
        return {
          key: k,
          youthChoice: lvl ? lvl.youth : answers[k],
          short: shortLabel(k),
          serviceSays: describeFeature(r, k)
        };
      })
      .slice(0, 3);

    const missing = (row.youth.unknown || [])
      .filter(k => answered && answered[k])
      .map(k => shortLabel(k).toLowerCase())
      .slice(0, 2);

    let headline;
    if (direction === 'up') headline = 'This moved up the list.';
    else if (direction === 'down') headline = 'This moved down the list.';
    else headline = 'Why this one is here.';

    return { headline: headline, reasons: reasons, missing: missing, route: r };
  }

  function describeFeature(route, key) {
    const v = route.features[key];
    if (v === null || v === undefined) return null;
    const list = Array.isArray(v) ? v : [v];
    return list.join(', ').toLowerCase();
  }

  return {
    importanceScore: importanceScore,
    band: band,
    profile: profile,
    shortLabel: shortLabel,
    stageA: stageA,
    accessChecks: accessChecks,
    accessSummary: accessSummary,
    diff: diff,
    resetMovement: resetMovement,
    whyMoved: whyMoved,
    BANDS: BANDS
  };
})();
