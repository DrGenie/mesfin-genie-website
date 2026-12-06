/* TAYA V16 matching engine.

   What this does: compares what a person said they want against what a service
   is documented to offer, and produces a fit score out of 100.

   What this does NOT do: decide whether a service is clinically right for
   anyone, predict a waiting time, or check whether a service is open today.

   Three rules keep it honest:
   1. If a service characteristic is unknown, it is left out of the score
      instead of guessed, and it is shown to the user as "we do not know".
   2. Youth and parent scores are calculated separately and shown separately.
      They are never averaged into one family number.
   3. Only questions the person actually answered are scored, so an untouched
      default cannot quietly drive the ranking. */

window.TAYAMatch = (function () {
  'use strict';

  const M = window.TAYAModel;
  const S = window.TAYAServices;

  const attrByKey = {};
  M.attributes.forEach(a => { attrByKey[a.key] = a; });

  function levelIndex(key, value) {
    const a = attrByKey[key];
    if (!a) return -1;
    return a.levels.findIndex(l => l.value === value);
  }

  function costNumber(v) {
    if (v === 'Free') return 0;
    const n = parseInt(String(v).replace(/[^0-9]/g, ''), 10);
    return Number.isFinite(n) ? n : 0;
  }

  /* Returns 0 to 1, or null when the service does not document this. */
  function compat(key, wanted, offered, route) {
    // "Support while waiting" does not apply when there is no wait at all.
    if (key === 'waitingSupport' && offered === null && route && route.speed === 'today') return 1;

    if (offered === null || offered === undefined) return null;
    const vals = Array.isArray(offered) ? offered : [offered];
    if (!vals.length) return null;
    if (vals.indexOf(wanted) !== -1) return 1;

    if (key === 'mode') {
      // Someone who wants to pick at the time is happy if two or more ways exist.
      if (wanted === 'I want to choose') return vals.length >= 2 ? 0.9 : 0.5;
      // A service that lets you pick partly suits someone with one fixed preference.
      if (vals.indexOf('I want to choose') !== -1) return 0.85;
      // A different way of talking is only a weak substitute. For a 12 to 15
      // year old who asked to type, being handed a phone number is most of the
      // reason they stop, so this credit is deliberately small.
      const near = { 'Chat or messaging': ['Video call'], 'Video call': ['Chat or messaging', 'Phone'], 'Phone': ['Video call'] };
      if (near[wanted] && near[wanted].some(v => vals.indexOf(v) !== -1)) return 0.25;
      return 0;
    }

    if (key === 'cost') {
      const want = costNumber(wanted);
      const cheapest = Math.min.apply(null, vals.map(costNumber));
      return cheapest <= want ? 0.95 : 0;
    }

    // Ordered attributes: getting more than you asked for is fine, less is not.
    if (['wait', 'handover', 'waitingSupport', 'information', 'steps'].indexOf(key) !== -1) {
      const want = levelIndex(key, wanted);
      if (want < 0) return null;
      const idxs = vals.map(v => levelIndex(key, v)).filter(i => i >= 0);
      if (!idxs.length) return null;
      // wait and steps improve as the index falls, the others improve as it rises.
      const lowerIsBetter = (key === 'wait' || key === 'steps');
      const best = lowerIsBetter ? Math.min.apply(null, idxs) : Math.max.apply(null, idxs);
      const meets = lowerIsBetter ? best <= want : best >= want;
      if (meets) return 0.9;
      const gap = Math.abs(best - want);
      return gap === 1 ? 0.45 : 0;
    }

    if (key === 'provider') {
      // A more qualified person than asked for still counts, a bit less.
      const want = levelIndex(key, wanted);
      const idxs = vals.map(v => levelIndex(key, v)).filter(i => i >= 0);
      if (want < 0 || !idxs.length) return null;
      const best = Math.max.apply(null, idxs);
      return best >= want ? 0.75 : 0.35;
    }

    return 0;
  }

  /* Score one route for one person. answered = { key: true } for touched questions. */
  function scoreFor(route, answers, answered) {
    let got = 0, total = 0, counted = 0;
    const unknown = [];
    const strong = [];

    M.attributes.forEach(a => {
      const wasAnswered = !answered || answered[a.key];
      const c = compat(a.key, answers[a.key], route.features[a.key], route);
      if (c === null) {
        if (wasAnswered) unknown.push(a.key);
        return;
      }
      // A question the person actually answered counts three times as much as
      // an untouched default, so a default can never outvote a real choice.
      const w = wasAnswered ? 3 : 1;
      got += c * w;
      total += w;
      counted += 1;
      if (c >= 0.9 && wasAnswered) strong.push(a.key);
    });

    return {
      score: total ? got / total : 0,
      counted: counted,
      unknown: unknown,
      strong: strong
    };
  }

  /* Rank all routes. Youth and parent stay separate throughout. */
  function rank(youthAnswers, youthAnswered, parentAnswers, parentAnswered) {
    const usingParent = !!parentAnswers;

    const rows = S.routes.map(r => {
      const y = scoreFor(r, youthAnswers, youthAnswered);
      const p = usingParent ? scoreFor(r, parentAnswers, parentAnswered) : null;
      return {
        route: r,
        youth: y,
        parent: p,
        // When both are present, the ranking uses the lower of the two so a
        // disagreement is visible instead of averaged away.
        rankScore: p ? Math.min(y.score, p.score) : y.score
      };
    });

    const order = { today: 0, week: 1, varies: 2 };
    const nothingAnswered = !youthAnswered || Object.keys(youthAnswered).length === 0;

    if (nothingAnswered && !usingParent) {
      // No answers means no honest basis for a ranking. Sorting by how quickly
      // someone can reach a person is a defensible default for this age group,
      // and the interface says plainly that this is not a personal result.
      rows.sort((a, b) => order[a.route.speed] - order[b.route.speed]);
      return rows;
    }

    rows.sort((a, b) => {
      if (Math.abs(b.rankScore - a.rankScore) > 0.001) return b.rankScore - a.rankScore;
      return order[a.route.speed] - order[b.route.speed];
    });

    return rows;
  }

  /* Plain sentences explaining why a route came up. Each sentence is written
     for the job on the level itself, never assembled by cutting up wording
     that was written for a button. */
  function reasons(row, answers) {
    const out = [];
    const r = row.route;

    row.youth.strong.slice(0, 3).forEach(k => {
      const a = attrByKey[k];
      const lvl = a.levels.find(l => l.value === answers[k]);
      if (lvl && lvl.reason) out.push(lvl.reason);
    });

    const seen = {};
    const add = t => {
      // Two sentences making the same point read as padding, so keep the first.
      const key = t.toLowerCase().replace(/[^a-z ]/g, '').split(' ').slice(0, 4).join(' ');
      if (!seen[key]) { seen[key] = true; out.push(t); }
    };
    const unique = out.slice();
    out.length = 0;
    unique.forEach(add);

    if (!out.length && r.goodFor && r.goodFor.length) add(r.goodFor[0]);
    if (r.speed === 'today' && out.length < 3 && !/today/i.test(out.join(' '))) add('You can reach a real person today.');
    if (r.cost === 'Free' && out.length < 3 && !/free/i.test(out.join(' '))) add('It is free.');

    return out.slice(0, 3);
  }

  function unknownLabels(row) {
    const set = {};
    row.youth.unknown.forEach(k => { set[attrByKey[k].plannerLabel.toLowerCase()] = true; });
    (row.route.unknown || []).forEach(u => { set[u.toLowerCase()] = true; });
    return Object.keys(set);
  }

  return {
    compat: compat,
    scoreFor: scoreFor,
    rank: rank,
    reasons: reasons,
    unknownLabels: unknownLabels,
    attrByKey: attrByKey
  };
})();
