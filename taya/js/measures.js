/* TAYA V18 - measurement instruments and scoring.

   WHY SOME ITEM WORDING IS BLANK
   ------------------------------
   The Ottawa Hospital Research Institute instruments (Decisional Conflict
   Scale, its low literacy version, the SURE screening test, and the
   Preparation for Decision Making Scale) may be used at no cost and without
   requesting permission, provided the reference is cited. They remain under
   copyright. The same applies to other published instruments.

   So this file supplies everything that is method rather than protected text:
   the response scales, the scoring algorithms, the administration order, the
   citations, and where to obtain the official wording. The item wording itself
   is left as an empty slot for the research team to paste in from the licensed
   source. That also protects you from a subtle failure mode, which is a
   paraphrased item that quietly stops being the validated instrument while
   still being reported as one.

   Items written for TAYA itself are supplied in full, because they are ours.

   Nothing in this file runs unless the tool is in study mode. */

window.TAYAMeasures = (function () {
  'use strict';

  /* ---------------- response scales ---------------- */
  const SCALES = {
    yesNo: {
      type: 'binary',
      options: [{ label: 'Yes', value: 1 }, { label: 'No', value: 0 }]
    },
    dcsLowLit: {
      type: 'ordinal',
      note: 'Three category low literacy response format.',
      options: [{ label: 'Yes', value: 0 }, { label: 'Unsure', value: 2 }, { label: 'No', value: 4 }]
    },
    agree5: {
      type: 'ordinal',
      options: [
        { label: 'Strongly disagree', value: 1 },
        { label: 'Disagree', value: 2 },
        { label: 'Neither', value: 3 },
        { label: 'Agree', value: 4 },
        { label: 'Strongly agree', value: 5 }
      ]
    },
    helpful5: {
      type: 'ordinal',
      options: [
        { label: 'Not at all', value: 1 },
        { label: 'A little', value: 2 },
        { label: 'Somewhat', value: 3 },
        { label: 'Quite a bit', value: 4 },
        { label: 'A great deal', value: 5 }
      ]
    },
    sure3: {
      type: 'ordinal',
      options: [
        { label: 'Not really', value: 1 },
        { label: 'A bit', value: 2 },
        { label: 'Pretty sure', value: 3 }
      ]
    }
  };

  /* ---------------- scoring ----------------
     Each function takes { itemId: value } and returns a result object.
     Every one returns null when items are missing, rather than scoring a
     partial battery as though it were complete. */

  function complete(values, items) {
    return items.every(it => typeof values[it.id] === 'number');
  }

  const SCORERS = {

    /* SURE: 4 binary items. A total below 4 screens positive for
       clinically significant decisional conflict. */
    sure: function (values, items) {
      if (!complete(values, items)) return null;
      const total = items.reduce((s, it) => s + values[it.id], 0);
      return {
        total: total,
        max: items.length,
        flag: total < items.length,
        flagLabel: total < items.length ? 'Screens positive for decisional conflict' : 'No decisional conflict detected'
      };
    },

    /* Decisional Conflict Scale, including the low literacy version.
       Item scores are placed on 0 to 4, averaged, then multiplied by 25 to
       give 0 to 100. Scores below 25 are associated with implementing a
       decision, above 37.5 with delay or feeling unsure. */
    dcs: function (values, items) {
      if (!complete(values, items)) return null;
      const mean = items.reduce((s, it) => s + values[it.id], 0) / items.length;
      const score = mean * 25;
      return {
        score: Number(score.toFixed(1)),
        range: '0 to 100, lower is less conflict',
        flag: score > 37.5,
        flagLabel: score > 37.5 ? 'High decisional conflict' : (score < 25 ? 'Low decisional conflict' : 'Moderate')
      };
    },

    /* Preparation for Decision Making Scale: 5 point items, rescaled to
       0 to 100. */
    prepdm: function (values, items) {
      if (!complete(values, items)) return null;
      const mean = items.reduce((s, it) => s + values[it.id], 0) / items.length;
      const score = ((mean - 1) / 4) * 100;
      return { score: Number(score.toFixed(1)), range: '0 to 100, higher is better prepared' };
    },

    /* Acceptability, Appropriateness and Feasibility measures: 4 items each,
       5 point agreement, reported as a mean. */
    mean5: function (values, items) {
      if (!complete(values, items)) return null;
      const mean = items.reduce((s, it) => s + values[it.id], 0) / items.length;
      return {
        score: Number(mean.toFixed(2)),
        range: '1 to 5, higher is better',
        flag: mean < 4,
        flagLabel: mean >= 4 ? 'Above the commonly used threshold of 4' : 'Below the commonly used threshold of 4'
      };
    },

    /* System Usability Scale: odd items score value minus 1, even items
       score 5 minus value, summed and multiplied by 2.5. */
    sus: function (values, items) {
      if (!complete(values, items)) return null;
      let sum = 0;
      items.forEach((it, i) => {
        const v = values[it.id];
        sum += ((i % 2 === 0) ? v - 1 : 5 - v);
      });
      const score = sum * 2.5;
      return {
        score: Number(score.toFixed(1)),
        range: '0 to 100, not a percentage',
        flag: score < 68,
        flagLabel: score >= 68 ? 'At or above the usual average of 68' : 'Below the usual average of 68'
      };
    },

    /* Plain descriptive scoring for the items TAYA authored. */
    descriptive: function (values, items) {
      const answered = items.filter(it => values[it.id] !== undefined);
      if (!answered.length) return null;
      return { answered: answered.length, of: items.length };
    }
  };

  function slots(prefix, n, note) {
    const out = [];
    for (let i = 1; i <= n; i++) {
      out.push({ id: prefix + i, text: null, placeholder: note + ' item ' + i });
    }
    return out;
  }

  /* ---------------- the instruments ---------------- */
  const INSTRUMENTS = [

    /* ---- Baseline, before the young person starts ---- */
    {
      id: 'taya-baseline',
      name: 'Starting point',
      stage: 'baseline',
      supplied: true,
      audience: 'youth',
      intro: 'Two quick questions before you start. There are no right answers.',
      scale: 'sure3',
      scorer: 'descriptive',
      citation: 'Written for TAYA. Not a validated instrument.',
      items: [
        { id: 'b1', text: 'Right now, how sure are you about what to do next about feeling anxious?' },
        { id: 'b2', text: 'How sure are you about who you could contact?' }
      ]
    },
    {
      id: 'taya-prior',
      name: 'Prior help seeking',
      stage: 'baseline',
      supplied: true,
      audience: 'youth',
      scale: 'yesNo',
      scorer: 'descriptive',
      citation: 'Written for TAYA. Not a validated instrument.',
      items: [
        { id: 'p1', text: 'Have you tried to get help for this before?' },
        { id: 'p2', text: 'Has an adult already helped you look for something?' }
      ]
    },

    /* ---- Decision quality, after the plan ---- */
    {
      id: 'sure',
      name: 'SURE test',
      stage: 'post',
      supplied: false,
      audience: 'both',
      scale: 'yesNo',
      scorer: 'sure',
      citation: 'L\u00e9gar\u00e9 F, Kearing S, Clay K, et al. Are you SURE? Assessing patient decisional conflict with a 4-item screening test. Can Fam Physician. 2010;56:e308-314.',
      obtainFrom: 'https://decisionaid.ohri.ca/eval_dcs.html',
      licence: 'Free to use without requesting permission. Under copyright. Cite the reference.',
      items: slots('sure', 4, 'SURE')
    },
    {
      id: 'dcs-lowlit',
      name: 'Decisional Conflict Scale, low literacy version',
      stage: 'post',
      supplied: false,
      audience: 'both',
      scale: 'dcsLowLit',
      scorer: 'dcs',
      note: 'Recommended over the standard 16 item version for this age group. Administer only if SURE screens positive, or administer to everyone if the study design calls for a continuous outcome.',
      citation: 'Linder SK, Swank PR, Vernon SW, Mullen PD, Morgan RO, Volk RJ. Validity of a low literacy version of the decisional conflict scale. Patient Educ Couns. 2011;85(3):521-524.',
      obtainFrom: 'https://decisionaid.ohri.ca/eval_dcs.html',
      licence: 'Free to use without requesting permission. Under copyright. Cite the reference.',
      items: slots('dcs', 10, 'Low literacy DCS')
    },
    {
      id: 'prepdm',
      name: 'Preparation for Decision Making Scale',
      stage: 'post',
      supplied: false,
      audience: 'both',
      scale: 'helpful5',
      scorer: 'prepdm',
      citation: 'Graham ID, O\u2019Connor AM. User Manual: Preparation for Decision Making Scale. Ottawa Hospital Research Institute; 1995, updated 2010.',
      obtainFrom: 'https://decisionaid.ohri.ca/eval.html',
      licence: 'Free to use without requesting permission. Under copyright. Cite the reference.',
      items: slots('prep', 10, 'PrepDM')
    },

    /* ---- Implementation outcomes ---- */
    {
      id: 'aim',
      name: 'Acceptability of Intervention Measure',
      stage: 'post',
      supplied: false,
      audience: 'both',
      scale: 'agree5',
      scorer: 'mean5',
      citation: 'Weiner BJ, Lewis CC, Stanick C, et al. Psychometric assessment of three newly developed implementation outcome measures. Implement Sci. 2017;12:108.',
      obtainFrom: 'https://doi.org/10.1186/s13012-017-0635-3',
      licence: 'Published open access. Confirm the licence terms before reproducing the wording.',
      items: slots('aim', 4, 'AIM')
    },
    {
      id: 'iam',
      name: 'Intervention Appropriateness Measure',
      stage: 'post',
      supplied: false,
      audience: 'both',
      scale: 'agree5',
      scorer: 'mean5',
      citation: 'Weiner BJ, Lewis CC, Stanick C, et al. Implement Sci. 2017;12:108.',
      obtainFrom: 'https://doi.org/10.1186/s13012-017-0635-3',
      licence: 'Published open access. Confirm the licence terms before reproducing the wording.',
      items: slots('iam', 4, 'IAM')
    },
    {
      id: 'fim',
      name: 'Feasibility of Intervention Measure',
      stage: 'post',
      supplied: false,
      audience: 'both',
      scale: 'agree5',
      scorer: 'mean5',
      citation: 'Weiner BJ, Lewis CC, Stanick C, et al. Implement Sci. 2017;12:108.',
      obtainFrom: 'https://doi.org/10.1186/s13012-017-0635-3',
      licence: 'Published open access. Confirm the licence terms before reproducing the wording.',
      items: slots('fim', 4, 'FIM')
    },
    {
      id: 'sus',
      name: 'System Usability Scale',
      stage: 'post',
      supplied: false,
      audience: 'both',
      scale: 'agree5',
      scorer: 'sus',
      note: 'Ten items, alternating positive and negative wording. The order matters, because scoring depends on it. Consider whether ten items is too long for a 12 to 15 year old at the end of a session, and whether a shorter usability measure suits the design better.',
      citation: 'Brooke J. SUS: a quick and dirty usability scale. In: Usability Evaluation in Industry. London: Taylor and Francis; 1996:189-194.',
      obtainFrom: 'https://www.usability.gov/how-to-and-tools/methods/system-usability-scale.html',
      licence: 'Free to use with acknowledgement.',
      items: slots('sus', 10, 'SUS')
    },

    /* ---- TAYA authored outcome and safety items ---- */
    {
      id: 'taya-outcome',
      name: 'What happened next',
      stage: 'post',
      supplied: true,
      audience: 'youth',
      intro: 'Last few. These help us work out whether this was any use.',
      scale: 'sure3',
      scorer: 'descriptive',
      citation: 'Written for TAYA. Not a validated instrument.',
      items: [
        { id: 'o1', text: 'Now, how sure are you about what to do next?' },
        { id: 'o2', text: 'How sure are you that you will actually contact the option you picked?' }
      ]
    },
    {
      id: 'taya-safety',
      name: 'Anything that went wrong',
      stage: 'post',
      supplied: true,
      audience: 'both',
      intro: 'We need to know if anything here made things worse. This matters more to us than whether you liked it.',
      scale: 'yesNo',
      scorer: 'descriptive',
      safetyItem: true,
      citation: 'Written for TAYA. Not a validated instrument.',
      items: [
        { id: 'sf1', text: 'Did anything in this tool upset you or make you feel worse?' },
        { id: 'sf2', text: 'Was anything confusing enough that you nearly gave up?' },
        { id: 'sf3', text: 'Would you tell a friend to use this?' }
      ]
    }
  ];

  function byId(id) { return INSTRUMENTS.find(x => x.id === id); }
  function byStage(stage, audience) {
    return INSTRUMENTS.filter(x => x.stage === stage &&
      (x.audience === 'both' || x.audience === audience));
  }
  function readyToUse(inst) {
    return inst.supplied || inst.items.every(i => typeof i.text === 'string' && i.text.length > 0);
  }
  function score(instId, values) {
    const inst = byId(instId);
    if (!inst) return null;
    const fn = SCORERS[inst.scorer];
    return fn ? fn(values, inst.items) : null;
  }

  return {
    SCALES: SCALES,
    INSTRUMENTS: INSTRUMENTS,
    SCORERS: SCORERS,
    byId: byId,
    byStage: byStage,
    readyToUse: readyToUse,
    score: score
  };
})();
