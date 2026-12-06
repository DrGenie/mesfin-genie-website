/* TAYA V16 - the service planner, for people who design or fund services.

   This is the descendant of TAYA-STEPS. It answers: if we ran the access
   pathway this way, roughly how many young people would take it up, how much
   staff time would that need, and what would it cost.

   Enforced invariant: youth acceptance and parent endorsement are reported as
   two separate numbers, always. The V15 "average the two" option has been
   removed from this build, because averaging a 70 percent youth figure with a
   30 percent parent figure produces a 50 percent that describes nobody. The
   two supported rules are:
     lower  the more cautious planning figure, and the default
     joint  youth acceptance multiplied by parent endorsement

   Everything here is a simulated planning quantity, not observed commencement and
   not a cost effectiveness result. */

window.TAYAPlanner = (function () {
  'use strict';

  const T = window.TAYA;
  const M = window.TAYAModel;
  const I = window.TAYAIcons;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  const st = T.state.planner;
  const logistic = x => 1 / (1 + Math.exp(-x));

  /* ---------- the model ---------- */
  function utility(config, coef) {
    let u = Number(coef.intercept || 0);
    M.attributes.forEach(a => {
      const v = coef[a.key] && coef[a.key][config[a.key]];
      u += Number(v || 0);
    });
    return u;
  }

  function predict(config) {
    return {
      youth: logistic(utility(config, M.coefficients.youth)),
      parent: logistic(utility(config, M.coefficients.parent))
    };
  }

  /* No averaging rule exists here. See the header note. */
  function starterRate(pred, rule) {
    if (rule === 'joint') return pred.youth * pred.parent;
    return Math.min(pred.youth, pred.parent);
  }

  function ruleLabel(rule) {
    return rule === 'joint'
      ? 'Youth acceptance multiplied by parent endorsement'
      : 'The lower of youth acceptance and parent endorsement';
  }

  function resources(config, population, rate, hourly, docPct) {
    const R = M.resourceDefaults;
    const perStarter =
      (R.providerMinutes[config.provider] || 0) +
      (R.handoverMinutes[config.handover] || 0) +
      (R.waitingMinutes[config.waitingSupport] || 0) +
      (R.informationMinutes[config.information] || 0) +
      (R.stepsMinutes[config.steps] || 0);
    const starters = population * rate;
    const directHours = starters * perStarter / 60;
    const loadedHours = directHours * (1 + docPct / 100);
    const cost = loadedHours * hourly;
    return {
      perStarter: perStarter,
      starters: starters,
      directHours: directHours,
      loadedHours: loadedHours,
      cost: cost,
      fte: loadedHours / (R.hoursPerWeek * R.weeksPerYear),
      costPerStarter: starters ? cost / starters : 0
    };
  }


  /* ================================================================
     Planning inputs, in plain language.

     "Loaded hourly staff cost" is a phrase that means something to a finance
     officer and nothing to a service manager, and the previous version offered
     no explanation at all. Every input now says what it is, where to find it,
     and what happens if it is wrong.
     ================================================================ */
  const INPUTS = [
    {
      id: 'plPopulation', label: 'How many young people could use this in a year?',
      value: 1000, min: 1, step: 50,
      hint: 'Everyone aged 12 to 15 in your catchment who might look for anxiety support in a year.',
      help: 'A rough figure is fine. It scales the totals up and down but does not change which pathway comes out best, so an estimate will not mislead you. If you have no idea, ABS population data for your area is a reasonable starting point.'
    },
    {
      id: 'plHourly', label: 'What does an hour of practitioner time cost you?',
      value: 95, min: 1, step: 5, prefix: '$',
      hint: 'Salary plus on costs, divided by working hours. Often called a loaded hourly rate.',
      help: 'Not the salary alone. Include superannuation, leave loading, insurance and overheads, then divide by the hours actually worked in a year. Your finance team will have this figure. If you use the bare salary rate the costs here come out roughly 25 to 40 per cent too low.'
    },
    {
      id: 'plDoc', label: 'How much time goes on notes and admin?',
      value: 20, min: 0, max: 100, step: 5, suffix: '%',
      hint: 'Added on top of time spent with the young person.',
      help: 'For every hour with a young person, how much extra goes on case notes, referral letters, phone calls and handover. Twenty per cent is a common assumption. If your clinicians say it is closer to half, put fifty.'
    },
    {
      id: 'plRule', label: 'When young people and parents disagree, which figure should planning use?',
      type: 'select',
      options: [
        ['lower', 'The lower of the two, which is the cautious choice'],
        ['joint', 'Both have to be on board, which is stricter again']
      ],
      hint: 'These two are reported separately and never averaged.',
      help: 'The lower of the two assumes the pathway only works if the less enthusiastic party accepts it. Multiplying them assumes both have to agree independently, which gives a smaller figure again. There is deliberately no option to average them, because an average of 70 and 30 describes nobody.'
    }
  ];

  function renderInputs() {
    const box = $('#plannerInputs');
    if (!box) return;
    box.innerHTML = INPUTS.map(inp => {
      const control = inp.type === 'select'
        ? '<select id="' + inp.id + '">' + inp.options.map(o =>
            '<option value="' + o[0] + '">' + esc(o[1]) + '</option>').join('') + '</select>'
        : '<div class="input-wrap">' + (inp.prefix ? '<span class="in-fix">' + inp.prefix + '</span>' : '') +
          '<input type="number" id="' + inp.id + '" value="' + inp.value + '" min="' + inp.min + '"' +
          (inp.max !== undefined ? ' max="' + inp.max + '"' : '') + ' step="' + inp.step + '">' +
          (inp.suffix ? '<span class="in-fix">' + inp.suffix + '</span>' : '') + '</div>';

      return '<div class="field plan-input">' +
        '<label for="' + inp.id + '">' + esc(inp.label) + '</label>' +
        '<span class="field-hint">' + esc(inp.hint) + '</span>' +
        control +
        '<details class="input-help"><summary>What should I put here?</summary>' +
        '<p>' + esc(inp.help) + '</p></details>' +
        '</div>';
    }).join('');
  }

  let stale = false;

  /* A changed setting that has not been applied is the commonest way to look at
     a number that no longer matches the form above it. */
  function markStale() {
    stale = true;
    setNextAction();
    const apply = $('#plApply');
    if (apply) {
      apply.textContent = 'Apply changes and see results';
      apply.classList.add('needs-attention');
      setTimeout(() => apply.classList.remove('needs-attention'), 1600);
    }
  }

  /* ---------- controls ---------- */
  function renderControls() {
    $('#plannerConfig').innerHTML = M.attributes.map(a =>
      '<div class="field">' +
      '<label for="cfg-' + esc(a.key) + '">' + esc(a.plannerLabel) + '</label>' +
      '<span class="field-hint">' + esc(a.why) + '</span>' +
      '<select id="cfg-' + esc(a.key) + '" data-cfg="' + esc(a.key) + '">' +
      a.levels.map(l => '<option value="' + esc(l.value) + '"' +
        (st.config[a.key] === l.value ? ' selected' : '') + '>' + esc(l.value) + '</option>').join('') +
      '</select></div>'
    ).join('');

    $$('#plannerConfig [data-cfg]').forEach(sel =>
      sel.addEventListener('change', () => { st.config[sel.dataset.cfg] = sel.value; compute(); markStale(); }));
  }

  function readInputs() {
    return {
      population: Math.max(1, Number($('#plPopulation').value) || 1000),
      hourly: Math.max(1, Number($('#plHourly').value) || 95),
      docPct: T.clamp(Number($('#plDoc').value) || 0, 0, 100),
      rule: $('#plRule').value
    };
  }

  function compute() {
    if (!$('#cfg-wait')) return null;
    const inp = readInputs();
    const pred = predict(st.config);
    const rate = starterRate(pred, inp.rule);
    const res = resources(st.config, inp.population, rate, inp.hourly, inp.docPct);
    st.last = { config: T.clone(st.config), pred: pred, rate: rate, res: res, inp: inp };
    renderResults();
    return st.last;
  }

  function renderResults() {
    const r = st.last;
    if (!r) return;
    renderHeadline();
    renderValue();
    renderCompareLive();
    renderDrivers();

    $('#plannerStats').innerHTML =
      stat('youth', 'Young people, preference-based acceptance', T.pct(r.pred.youth, 1), 'Simulated, reported on its own') +
      stat('parent', 'Parents and carers, preference-based endorsement', T.pct(r.pred.parent, 1), 'Simulated, reported on its own') +
      stat('', 'Planning rate used', T.pct(r.rate, 1), ruleLabel(r.inp.rule)) +
      stat('', 'Expected number choosing this pathway', T.num(r.res.starters), 'From a population of ' + T.num(r.inp.population)) +
      stat('', 'Loaded staff hours', T.num(r.res.loadedHours, 1) + ' h', r.inp.docPct + '% admin loading applied') +
      stat('', 'Indicative annual FTE', T.num(r.res.fte, 2), M.resourceDefaults.hoursPerWeek + ' h per week over ' + M.resourceDefaults.weeksPerYear + ' weeks') +
      stat('', 'Direct staffing cost', T.money(r.res.cost), T.money(r.inp.hourly) + ' per loaded hour') +
      stat('', 'Cost per expected chooser', T.money(r.res.costPerStarter), 'Navigation resources only');

    $('#plannerSeparate').innerHTML =
      '<div class="callout"><p style="margin:0"><strong>Why there is no single family number.</strong> ' +
      'Young people and parents want different things from the same pathway, and the gap between them is a ' +
      'design finding rather than noise. This build reports the two figures separately and uses ' +
      esc(ruleLabel(r.inp.rule).toLowerCase()) + ' for planning. It never averages them.</p></div>';

    const contribs = M.attributes.map(a => {
      const y = Math.abs(Number((M.coefficients.youth[a.key] || {})[r.config[a.key]] || 0));
      const p = Math.abs(Number((M.coefficients.parent[a.key] || {})[r.config[a.key]] || 0));
      return { label: a.plannerLabel, youth: y, parent: p };
    });
    const max = Math.max.apply(null, contribs.map(c => Math.max(c.youth, c.parent)).concat([0.01]));

    $('#plannerBars').innerHTML = contribs.map(c =>
      '<div class="bar-row">' +
      '<div class="bar-head"><span>' + esc(c.label) + '</span><span>youth ' + c.youth.toFixed(2) + ' &middot; parent ' + c.parent.toFixed(2) + '</span></div>' +
      '<div class="bar-track"><i style="width:' + Math.round(c.youth / max * 100) + '%"></i></div>' +
      '<div class="bar-track" style="margin-top:3px"><i style="width:' + Math.round(c.parent / max * 100) + '%;background:var(--ink-soft)"></i></div>' +
      '</div>').join('');

    const R = M.resourceDefaults;
    $('#plannerWorking').innerHTML =
      '<h4>How that was worked out</h4>' +
      '<ol>' +
      '<li>Staff minutes per starter: provider ' + (R.providerMinutes[r.config.provider] || 0) +
        ' plus handover ' + (R.handoverMinutes[r.config.handover] || 0) +
        ' plus waiting support ' + (R.waitingMinutes[r.config.waitingSupport] || 0) +
        ' plus information ' + (R.informationMinutes[r.config.information] || 0) +
        ' plus intake ' + (R.stepsMinutes[r.config.steps] || 0) +
        ' equals <strong>' + r.res.perStarter + ' minutes</strong>.</li>' +
      '<li>' + T.num(r.res.starters, 1) + ' starters times ' + r.res.perStarter + ' minutes divided by 60, ' +
        'times 1 plus ' + r.inp.docPct + '% loading, equals <strong>' + T.num(r.res.loadedHours, 1) + ' hours</strong>.</li>' +
      '<li>' + T.num(r.res.loadedHours, 1) + ' hours times ' + T.money(r.inp.hourly) + ' equals <strong>' + T.money(r.res.cost) + '</strong>.</li>' +
      '</ol>' +
      '<p class="small muted">Not included: treatment costs after the first contact, clinical outcomes, ' +
      'quality adjusted life years, or any cost effectiveness conclusion.</p>';

    $('#plannerReport').textContent = reportText();
  }

  function stat(cls, label, value, note) {
    return '<div class="stat ' + cls + '"><span class="label">' + esc(label) + '</span>' +
      '<span class="value">' + esc(value) + '</span>' +
      '<span class="note">' + esc(note) + '</span></div>';
  }


  /* ================================================================
     Headline, and value for money.

     The results tab used to open with eight equally weighted statistics,
     which is a dashboard rather than an answer. It now opens with one
     sentence and three numbers, and the detail is a tap away.

     BENEFIT SIDE, AND WHAT IT IS NOT
     --------------------------------
     Cost alone cannot tell a commissioner whether something is worth doing.
     But TAYA has no clinical outcomes, so it cannot produce a cost per
     quality adjusted life year and must not pretend to. What it can express
     is cost per additional young person who finds the pathway acceptable,
     relative to a baseline, which is a real and decision-useful quantity as
     long as it is named honestly. That is what these are.
     ================================================================ */
  function benefits(current, base, inp) {
    if (!current) return null;
    const ref = base || null;
    const extra = ref ? (current.res.starters - ref.res.starters) : null;
    const extraCost = ref ? (current.res.cost - ref.res.cost) : null;

    return {
      starters: current.res.starters,
      costPer: current.res.costPerStarter,
      hoursPer: current.res.starters ? current.res.loadedHours / current.res.starters : 0,
      // Reach: the share of the eligible population the pathway would engage.
      reach: current.res.starters / inp.population,
      extra: extra,
      extraCost: extraCost,
      // The incremental figure, only meaningful against a baseline.
      incremental: (extra && extra > 0.5 && extraCost !== null) ? extraCost / extra : null,
      dominant: (extra !== null && extra > 0 && extraCost !== null && extraCost <= 0)
    };
  }

  function renderHeadline() {
    const box = $('#plannerHeadline');
    if (!box || !st.last) return;
    const r = st.last;
    const ben = benefits(r, baseline, r.inp);

    box.innerHTML = '<div class="headline-card">' +
      '<p class="eyebrow">If you ran the pathway this way</p>' +
      '<p class="headline-line">About <strong>' + T.num(r.res.starters) + ' of ' + T.num(r.inp.population) +
      '</strong> young people would find it acceptable, which is <strong>' + T.pct(ben.reach, 0) +
      '</strong> of the group you are planning for.</p>' +
      '<div class="headline-figs">' +
      '<div><span>Young people</span><strong>' + T.pct(r.pred.youth, 0) + '</strong><em>find it acceptable</em></div>' +
      '<div><span>Parents and carers</span><strong>' + T.pct(r.pred.parent, 0) + '</strong><em>would endorse it</em></div>' +
      '<div><span>Cost each</span><strong>' + T.money(ben.costPer) + '</strong><em>navigation only</em></div>' +
      '</div>' +
      '<p class="small muted" style="margin:14px 0 0">These are model estimates of what people say they would accept, ' +
      'not a forecast of how many will walk through the door. Only Study 3 can connect the two.</p>' +
      '</div>';
  }

  function renderValue() {
    const box = $('#plannerValue');
    if (!box || !st.last) return;
    const r = st.last;
    const ben = benefits(r, baseline, r.inp);

    if (!baseline) {
      box.innerHTML = '<div class="callout"><p style="margin:0 0 12px">Value for money is always a comparison. ' +
        'Set the pathway you run today as the baseline, then everything you try is costed against it.</p>' +
        '<button type="button" class="btn" id="plSetBase2">Save the current pathway as my baseline</button></div>';
      const b = $('#plSetBase2');
      if (b) b.addEventListener('click', setBaseline);
      return;
    }

    const rows = [
      ['Young people finding it acceptable', T.num(baseline.res.starters), T.num(r.res.starters),
       (ben.extra >= 0 ? '+' : '') + T.num(ben.extra), ben.extra >= 0],
      ['Annual staffing cost', T.money(baseline.res.cost), T.money(r.res.cost),
       (ben.extraCost >= 0 ? '+' : '') + T.money(ben.extraCost), ben.extraCost <= 0],
      ['Cost each', T.money(baseline.res.costPerStarter), T.money(r.res.costPerStarter),
       (r.res.costPerStarter - baseline.res.costPerStarter >= 0 ? '+' : '') +
       T.money(r.res.costPerStarter - baseline.res.costPerStarter),
       r.res.costPerStarter <= baseline.res.costPerStarter]
    ];

    box.innerHTML =
      '<div class="table-wrap"><table><caption class="visually-hidden">Proposed pathway against the baseline</caption>' +
      '<thead><tr><th scope="col">What</th><th scope="col" class="num">Baseline</th>' +
      '<th scope="col" class="num">Proposed</th><th scope="col" class="num">Change</th></tr></thead><tbody>' +
      rows.map(row => '<tr><th scope="row">' + esc(row[0]) + '</th>' +
        '<td class="num">' + row[1] + '</td><td class="num">' + row[2] + '</td>' +
        '<td class="num ' + (row[4] ? 'delta-up' : 'delta-down') + '">' + row[3] + '</td></tr>').join('') +
      '</tbody></table></div>' +

      (ben.dominant
        ? '<div class="callout good" style="margin-top:16px"><h4 style="margin-bottom:6px">This is better and cheaper</h4>' +
          '<p style="margin:0">More young people would find it acceptable, and it costs no more. There is no trade off ' +
          'to argue about here.</p></div>'
        : ben.incremental !== null
          ? '<div class="callout" style="margin-top:16px"><h4 style="margin-bottom:6px">What the extra buys</h4>' +
            '<p style="margin:0 0 8px"><strong>' + T.money(ben.incremental) + '</strong> for each additional young ' +
            'person who would find the pathway acceptable, compared with your baseline.</p>' +
            '<p class="small muted" style="margin:0">This is a cost per additional acceptance, not a cost per ' +
            'recovery and not a cost per quality adjusted life year. TAYA has no clinical outcomes and cannot produce ' +
            'those. It answers "what does it cost to make this pathway acceptable to one more young person", which is ' +
            'a fair question on its own.</p></div>'
          : ben.extra !== null && ben.extra <= 0
            ? '<div class="callout warn" style="margin-top:16px"><p style="margin:0">This pathway reaches no more ' +
              'young people than your baseline, so there is no benefit to weigh the cost against.</p></div>'
            : '') +

      valueChart(ben);
  }

  /* A small chart, drawn as SVG so it prints and works offline. */
  function valueChart(ben) {
    if (!baseline || !st.last) return '';
    const pts = [
      { label: 'Baseline', cost: baseline.res.cost, n: baseline.res.starters, cls: 'base' },
      { label: 'Proposed', cost: st.last.res.cost, n: st.last.res.starters, cls: 'prop' }
    ];
    const maxCost = Math.max.apply(null, pts.map(p => p.cost)) * 1.2 || 1;
    const maxN = Math.max.apply(null, pts.map(p => p.n)) * 1.2 || 1;
    const W = 620, H = 260, PAD = 56;

    const xy = p => ({
      x: PAD + (p.cost / maxCost) * (W - PAD - 24),
      y: H - PAD - (p.n / maxN) * (H - PAD - 24)
    });
    const a = xy(pts[0]), c = xy(pts[1]);

    return '<h4 style="margin-top:20px">Cost against reach</h4>' +
      '<svg class="value-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      'Baseline reaches ' + T.num(pts[0].n) + ' young people at ' + T.money(pts[0].cost) +
      '. Proposed reaches ' + T.num(pts[1].n) + ' at ' + T.money(pts[1].cost) + '.">' +
      '<line x1="' + PAD + '" y1="' + (H - PAD) + '" x2="' + (W - 12) + '" y2="' + (H - PAD) + '" stroke="var(--line)" stroke-width="1.5"/>' +
      '<line x1="' + PAD + '" y1="12" x2="' + PAD + '" y2="' + (H - PAD) + '" stroke="var(--line)" stroke-width="1.5"/>' +
      '<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + c.x.toFixed(1) + '" y2="' + c.y.toFixed(1) +
      '" stroke="var(--action)" stroke-width="2.5" stroke-dasharray="5 4"/>' +
      '<circle cx="' + a.x.toFixed(1) + '" cy="' + a.y.toFixed(1) + '" r="8" fill="var(--muted)"/>' +
      '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="9" fill="var(--gum)"/>' +
      '<text x="' + (a.x + 14).toFixed(1) + '" y="' + (a.y + 4).toFixed(1) + '" font-size="12" fill="var(--muted)">Baseline</text>' +
      '<text x="' + (c.x + 15).toFixed(1) + '" y="' + (c.y + 4).toFixed(1) + '" font-size="12" font-weight="700" fill="var(--gum)">Proposed</text>' +
      '<text x="' + (W / 2) + '" y="' + (H - 12) + '" font-size="12" text-anchor="middle" fill="var(--muted)">Annual staffing cost</text>' +
      '<text x="16" y="' + (H / 2) + '" font-size="12" text-anchor="middle" fill="var(--muted)" transform="rotate(-90 16 ' + (H / 2) + ')">Young people reached</text>' +
      '</svg>' +
      '<p class="small muted">Up and to the left is better: more young people reached, for less. ' +
      'Up and to the right means the extra reach costs money, and the figure above says how much.</p>';
  }

  /* ---------- saved scenarios ---------- */
  function save() {
    const r = compute();
    if (!r) return;
    if (st.saved.length >= 4) { T.toast('Four scenarios is the limit. Remove one first.', 'warn'); return; }
    st.saved.push(Object.assign({ id: Date.now() }, T.clone(r)));
    renderCompare();
    T.toast('Scenario ' + st.saved.length + ' saved.', 'good');
  }

  function renderCompare() {
    const box = $('#plannerCompare');
    if (!st.saved.length) {
      box.innerHTML = '<div class="callout"><p style="margin:0">No scenarios saved yet. Set up a pathway, then choose <strong>Save this scenario</strong>.</p></div>';
      return;
    }
    box.innerHTML = '<div class="table-wrap"><table>' +
      '<caption class="visually-hidden">Saved scenarios compared</caption><thead><tr>' +
      '<th scope="col">#</th><th scope="col">Key settings</th>' +
      '<th scope="col" class="num">Youth</th><th scope="col" class="num">Parent</th>' +
      '<th scope="col" class="num">Planning rate</th><th scope="col" class="num">Starters</th>' +
      '<th scope="col" class="num">Hours</th><th scope="col" class="num">Cost</th><th scope="col"></th>' +
      '</tr></thead><tbody>' +
      st.saved.map((s, i) =>
        '<tr><th scope="row">' + (i + 1) + '</th>' +
        '<td>' + esc(s.config.wait) + '<br>' + esc(s.config.handover) + '<br>' + esc(s.config.waitingSupport) + '</td>' +
        '<td class="num">' + T.pct(s.pred.youth, 1) + '</td>' +
        '<td class="num">' + T.pct(s.pred.parent, 1) + '</td>' +
        '<td class="num">' + T.pct(s.rate, 1) + '</td>' +
        '<td class="num">' + T.num(s.res.starters) + '</td>' +
        '<td class="num">' + T.num(s.res.loadedHours, 1) + '</td>' +
        '<td class="num">' + T.money(s.res.cost) + '</td>' +
        '<td><button type="button" class="btn ghost small" data-drop="' + s.id + '">Remove</button></td></tr>').join('') +
      '</tbody></table></div>';

    $$('#plannerCompare [data-drop]').forEach(b => b.addEventListener('click', () => {
      st.saved = st.saved.filter(x => String(x.id) !== String(b.dataset.drop));
      renderCompare();
      T.toast('Scenario removed.', 'good');
    }));
  }

  /* ---------- optimiser ---------- */
  function optimise() {
    const maxHours = Math.max(1, Number($('#plMaxHours').value) || 500);
    const maxBudget = Math.max(1, Number($('#plMaxBudget').value) || 50000);
    const inp = readInputs();

    $('#plannerOptimiser').innerHTML = '<div class="callout"><p style="margin:0">Checking every combination of settings against both ceilings.</p></div>';

    setTimeout(() => {
      const attrs = M.attributes;
      const cfg = {};
      let best = null;

      (function walk(i) {
        if (i === attrs.length) {
          const pred = predict(cfg);
          const rate = starterRate(pred, inp.rule);
          const res = resources(cfg, inp.population, rate, inp.hourly, inp.docPct);
          if (res.loadedHours <= maxHours && res.cost <= maxBudget && (!best || rate > best.rate)) {
            best = { config: T.clone(cfg), pred: pred, rate: rate, res: res };
          }
          return;
        }
        attrs[i].levels.forEach(l => { cfg[attrs[i].key] = l.value; walk(i + 1); });
      })(0);

      if (!best) {
        $('#plannerOptimiser').innerHTML = '<div class="callout warn"><h3>Nothing fits inside both ceilings</h3>' +
          '<p style="margin:0">No combination of settings stays under ' + T.num(maxHours) + ' hours and ' +
          T.money(maxBudget) + ' at this population. Raise a ceiling, or lower the planning population.</p></div>';
        return;
      }

      $('#plannerOptimiser').innerHTML = '<div class="card">' +
        '<p class="eyebrow">Highest planning rate that stays inside both ceilings</p>' +
        '<p style="font-family:var(--mono);font-size:2rem;font-weight:700;margin:0 0 4px">' + T.pct(best.rate, 1) + '</p>' +
        '<p class="small muted">Young people ' + T.pct(best.pred.youth, 1) + ', parents and carers ' + T.pct(best.pred.parent, 1) +
        ', shown separately as always.</p>' +
        '<div class="table-wrap" style="margin:16px 0"><table><tbody>' +
        M.attributes.map(a => '<tr><th scope="row">' + esc(a.plannerLabel) + '</th><td>' + esc(best.config[a.key]) + '</td></tr>').join('') +
        '</tbody></table></div>' +
        '<p><strong>' + T.num(best.res.loadedHours, 1) + ' loaded hours</strong>, <strong>' + T.money(best.res.cost) + '</strong>, ' +
        '<strong>' + T.num(best.res.starters) + ' expected number choosing this pathway under the preference model</strong>.</p>' +
        '<button type="button" class="btn" id="plLoadBest">Load these settings</button></div>';

      $('#plLoadBest').addEventListener('click', () => {
        st.config = T.clone(best.config);
        renderControls();
        compute();
        showTab('build');
        T.toast('Settings loaded.', 'good');
      });
    }, 20);
  }


  /* ================================================================
     Commissioner panels.

     The question a commissioner actually asks is not "what does this
     pathway cost", it is "what would I get for changing it, and what
     could I afford instead". These five panels answer that.
     ================================================================ */

  let baseline = null;

  function setBaseline() {
    const r = compute();
    if (!r) return;
    baseline = T.clone(r);
    renderCompareLive();
    T.toast('Current pathway saved as the baseline.', 'good');
  }

  /* A. Live baseline against proposal. */
  function renderCompareLive() {
    const box = $('#plannerLive');
    if (!box) return;
    const now = st.last;
    if (!now) return;

    if (!baseline) {
      box.innerHTML = '<div class="callout"><p style="margin:0">Set up the pathway you run today, then choose ' +
        '<strong>Save as baseline</strong>. Every change after that is shown against it.</p>' +
        '<button type="button" class="btn" id="plSetBase" style="margin-top:12px">Save as baseline</button></div>';
      $('#plSetBase').addEventListener('click', setBaseline);
      return;
    }

    const rowsDef = [
      ['Youth preference-based acceptance', b => b.pred.youth, 'pct'],
      ['Parent preference-based endorsement', b => b.pred.parent, 'pct'],
      ['Youth and parent gap', b => Math.abs(b.pred.youth - b.pred.parent), 'pctGapLowerBetter'],
      ['Planning rate used', b => b.rate, 'pct'],
      ['Expected number choosing this pathway', b => b.res.starters, 'num'],
      ['Loaded practitioner hours', b => b.res.loadedHours, 'num1'],
      ['Annual staffing cost', b => b.res.cost, 'money'],
      ['Cost per expected chooser', b => b.res.costPerStarter, 'moneyLowerBetter']
    ];

    box.innerHTML = '<div class="table-wrap"><table>' +
      '<caption class="visually-hidden">Baseline pathway compared with the proposed pathway</caption>' +
      '<thead><tr><th scope="col">Outcome</th><th scope="col" class="num">Baseline</th>' +
      '<th scope="col" class="num">Proposed</th><th scope="col" class="num">Change</th></tr></thead><tbody>' +
      rowsDef.map(([label, get, fmt]) => {
        const a = get(baseline), c = get(now);
        const d = c - a;
        const lowerBetter = fmt.indexOf('LowerBetter') !== -1;
        const cls = Math.abs(d) < 1e-9 ? '' : ((d > 0) === !lowerBetter ? 'delta-up' : 'delta-down');
        const f = v => fmt.indexOf('pct') === 0 ? T.pct(v, 1)
          : fmt === 'num' ? T.num(v)
          : fmt === 'num1' ? T.num(v, 1)
          : T.money(v);
        const fd = fmt.indexOf('pct') === 0 ? (d >= 0 ? '+' : '') + (d * 100).toFixed(1) + ' pts'
          : fmt.indexOf('money') === 0 ? (d >= 0 ? '+' : '') + T.money(d)
          : (d >= 0 ? '+' : '') + T.num(d, fmt === 'num1' ? 1 : 0);
        return '<tr><th scope="row">' + esc(label) + '</th>' +
          '<td class="num">' + f(a) + '</td><td class="num">' + f(c) + '</td>' +
          '<td class="num ' + cls + '">' + (Math.abs(d) < 1e-9 ? 'no change' : fd) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="btn-row" style="margin-top:12px">' +
      '<button type="button" class="btn secondary" id="plSetBase">Make this the new baseline</button>' +
      '<button type="button" class="btn ghost" id="plClearBase">Clear baseline</button></div>';

    $('#plSetBase').addEventListener('click', setBaseline);
    $('#plClearBase').addEventListener('click', () => { baseline = null; renderCompareLive(); });
  }

  /* B. What changed the result. One-at-a-time sensitivity against the baseline. */
  function renderDrivers() {
    const box = $('#plannerDrivers');
    if (!box) return;
    if (!baseline || !st.last) {
      box.innerHTML = '<p class="small muted">Save a baseline to see which change did the work.</p>';
      return;
    }

    const inp = st.last.inp;
    const changed = M.attributes.filter(a => baseline.config[a.key] !== st.config[a.key]);
    if (!changed.length) {
      box.innerHTML = '<p class="small muted">The proposed pathway is identical to the baseline. Change a setting to see its effect.</p>';
      return;
    }

    // Move one attribute at a time from baseline to proposal, so the effects
    // are attributable rather than confounded.
    const effects = changed.map(a => {
      const cfg = T.clone(baseline.config);
      cfg[a.key] = st.config[a.key];
      const pred = predict(cfg);
      const rate = starterRate(pred, inp.rule);
      const res = resources(cfg, inp.population, rate, inp.hourly, inp.docPct);
      return {
        label: a.plannerLabel,
        from: baseline.config[a.key],
        to: st.config[a.key],
        dRate: rate - baseline.rate,
        dYouth: pred.youth - baseline.pred.youth,
        dParent: pred.parent - baseline.pred.parent,
        dHours: res.loadedHours - baseline.res.loadedHours,
        dCost: res.cost - baseline.res.cost
      };
    }).sort((x, y) => Math.abs(y.dRate) - Math.abs(x.dRate));

    const max = Math.max.apply(null, effects.map(e => Math.abs(e.dRate)).concat([0.001]));

    box.innerHTML = '<p class="small muted">Each change applied on its own, against the baseline, so the effects are ' +
      'attributable rather than tangled together.</p>' +
      effects.map(e =>
        '<div class="driver">' +
        '<div class="driver-head"><strong>' + esc(e.label) + '</strong>' +
        '<span>' + (e.dRate >= 0 ? '+' : '') + (e.dRate * 100).toFixed(1) + ' pts</span></div>' +
        '<p class="small muted" style="margin:2px 0 6px">' + esc(e.from) + ' &rarr; ' + esc(e.to) + '</p>' +
        '<div class="bar-track"><i style="width:' + Math.round(Math.abs(e.dRate) / max * 100) + '%;background:' +
        (e.dRate >= 0 ? 'var(--gum)' : 'var(--amber)') + '"></i></div>' +
        '<p class="small muted" style="margin:6px 0 0">Youth ' + (e.dYouth >= 0 ? '+' : '') + (e.dYouth * 100).toFixed(1) +
        ' pts, parents ' + (e.dParent >= 0 ? '+' : '') + (e.dParent * 100).toFixed(1) + ' pts, ' +
        (e.dHours >= 0 ? '+' : '') + T.num(e.dHours, 1) + ' hours, ' + (e.dCost >= 0 ? '+' : '') + T.money(e.dCost) + '</p>' +
        '</div>').join('') +
      '<div class="callout" style="margin-top:14px"><p style="margin:0"><strong>Reading this.</strong> ' +
      'The largest movement is ' + esc(effects[0].label.toLowerCase()) + '. Anything with a big preference gain and a small ' +
      'hours cost is where the value is. Anything with a large hours cost and a small gain is where a pathway quietly ' +
      'becomes unaffordable without buying much acceptance.</p></div>';
  }

  /* C and D. Efficiency and capacity frontiers over the full design space. */
  function enumerate(inp, cap) {
    const attrs = M.attributes;
    const cfg = {};
    const out = [];
    (function walk(i) {
      if (out.length > 60000) return;
      if (i === attrs.length) {
        const pred = predict(cfg);
        const rate = starterRate(pred, inp.rule);
        const res = resources(cfg, inp.population, rate, inp.hourly, inp.docPct);
        if (!cap || res.loadedHours <= cap) {
          out.push({ config: T.clone(cfg), pred: pred, rate: rate, cost: res.cost,
                     hours: res.loadedHours, starters: res.starters });
        }
        return;
      }
      attrs[i].levels.forEach(l => { cfg[attrs[i].key] = l.value; walk(i + 1); });
    })(0);
    return out;
  }

  function frontier(points) {
    // Keep only configurations that no other configuration beats on both
    // cost and acceptance. Everything else is dominated.
    const sorted = points.slice().sort((a, b) => a.cost - b.cost);
    const keep = [];
    let best = -Infinity;
    sorted.forEach(p => {
      if (p.rate > best + 1e-9) { keep.push(p); best = p.rate; }
    });
    return keep;
  }

  function renderFrontier() {
    const box = $('#plannerFrontier');
    if (!box) return;
    box.innerHTML = '<p class="small muted">Working through every combination of settings.</p>';

    setTimeout(() => {
      const inp = readInputs();
      const all = enumerate(inp, null);
      const front = frontier(all);
      const dominated = all.length - front.length;

      const maxCost = Math.max.apply(null, front.map(p => p.cost));
      const maxRate = Math.max.apply(null, front.map(p => p.rate));
      const W = 640, H = 260, PAD = 44;

      const pts = front.map(p => ({
        x: PAD + (p.cost / (maxCost || 1)) * (W - PAD - 16),
        y: H - PAD - (p.rate / (maxRate || 1)) * (H - PAD - 16),
        p: p
      }));

      const current = st.last;
      const cx = current ? PAD + (current.res.cost / (maxCost || 1)) * (W - PAD - 16) : null;
      const cy = current ? H - PAD - (current.rate / (maxRate || 1)) * (H - PAD - 16) : null;

      box.innerHTML =
        '<p class="small muted">' + T.num(all.length) + ' possible pathways. <strong>' + T.num(front.length) +
        '</strong> sit on the efficiency frontier. The other ' + T.num(dominated) +
        ' are dominated, meaning another configuration achieves at least as much acceptance for less money, ' +
        'so there is no reason to choose one.</p>' +
        '<svg class="frontier" viewBox="0 0 ' + W + ' ' + H + '" role="img" ' +
        'aria-label="Efficiency frontier: preference-based acceptance against annual cost. ' +
        T.num(front.length) + ' non-dominated pathways.">' +
        '<line x1="' + PAD + '" y1="' + (H - PAD) + '" x2="' + (W - 8) + '" y2="' + (H - PAD) + '" stroke="var(--line)" stroke-width="1.5"/>' +
        '<line x1="' + PAD + '" y1="8" x2="' + PAD + '" y2="' + (H - PAD) + '" stroke="var(--line)" stroke-width="1.5"/>' +
        '<polyline points="' + pts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ') +
        '" fill="none" stroke="var(--action)" stroke-width="2"/>' +
        pts.map(p => '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3" fill="var(--action)"/>').join('') +
        (current ? '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="6" fill="none" stroke="var(--urgent)" stroke-width="2.5"/>' +
          '<text x="' + (cx + 10).toFixed(1) + '" y="' + (cy - 8).toFixed(1) + '" font-size="11" fill="var(--urgent)">your pathway</text>' : '') +
        '<text x="' + (W / 2) + '" y="' + (H - 10) + '" font-size="11" text-anchor="middle" fill="var(--muted)">Annual staffing cost</text>' +
        '<text x="12" y="' + (H / 2) + '" font-size="11" text-anchor="middle" fill="var(--muted)" transform="rotate(-90 12 ' + (H / 2) + ')">Preference-based acceptance</text>' +
        '<text x="' + PAD + '" y="' + (H - PAD + 16) + '" font-size="10" fill="var(--muted)">$0</text>' +
        '<text x="' + (W - 40) + '" y="' + (H - PAD + 16) + '" font-size="10" fill="var(--muted)">' + T.money(maxCost) + '</text>' +
        '</svg>' +
        '<div class="callout warn" style="margin-top:12px"><p style="margin:0">These are simulated planning quantities from ' +
        'illustrative coefficients, not observed commencement and not a cost effectiveness result. The frontier shows the shape of ' +
        'the trade off, not a recommended spend.</p></div>';
    }, 20);
  }

  function renderCapacity() {
    const box = $('#plannerCapacity');
    if (!box) return;
    const cap = Math.max(1, Number($('#plCapHours').value) || 1500);
    box.innerHTML = '<p class="small muted">Searching.</p>';

    setTimeout(() => {
      const inp = readInputs();
      const feasible = enumerate(inp, cap).sort((a, b) => b.rate - a.rate).slice(0, 3);

      if (!feasible.length) {
        box.innerHTML = '<div class="callout warn"><p style="margin:0">No configuration fits inside ' +
          T.num(cap) + ' loaded hours at a population of ' + T.num(inp.population) +
          '. Either the hours or the population has to change.</p></div>';
        return;
      }

      box.innerHTML = '<p>With <strong>' + T.num(cap) + ' loaded practitioner hours</strong> available, these are the ' +
        'three highest acceptance pathways that fit.</p>' +
        feasible.map((f, i) => '<div class="cap-card">' +
          '<p class="both-tag">Option ' + (i + 1) + ' &middot; ' + T.pct(f.rate, 1) + ' planning rate</p>' +
          '<p class="small">Youth ' + T.pct(f.pred.youth, 1) + ', parents ' + T.pct(f.pred.parent, 1) +
          ', reported separately as always. ' + T.num(f.starters) + ' expected number choosing this pathway under the preference model, ' +
          T.num(f.hours, 1) + ' hours, ' + T.money(f.cost) + '.</p>' +
          '<div class="table-wrap"><table><tbody>' +
          M.attributes.map(a => '<tr><th scope="row">' + esc(a.plannerLabel) + '</th><td>' + esc(f.config[a.key]) + '</td></tr>').join('') +
          '</tbody></table></div>' +
          '<button type="button" class="btn secondary small" data-load-cap="' + i + '">Load these settings</button>' +
          '</div>').join('');

      $$('[data-load-cap]', box).forEach(b => b.addEventListener('click', () => {
        st.config = T.clone(feasible[Number(b.dataset.loadCap)].config);
        renderControls(); compute(); showTab('build');
        T.toast('Settings loaded.', 'good');
      }));
    }, 20);
  }

  /* E. Equity. Deliberately locked until there are estimates to justify it. */
  function renderEquity() {
    const box = $('#plannerEquityMain');
    if (!box) return;
    box.innerHTML =
      '<div class="callout warn"><h3>Locked until Study 2 reports</h3>' +
      '<p>Subgroup comparison is the panel most likely to be misused, so it is disabled rather than populated ' +
      'with simulated numbers. Splitting illustrative coefficients by subgroup would produce differences that look ' +
      'like findings and are entirely an artefact of the placeholder values.</p>' +
      '<p style="margin-bottom:0">It unlocks when three conditions are met: subgroups were prespecified in the analysis ' +
      'plan, the latent class or interaction model actually supports the split, and the scale parameter has been ' +
      'accounted for before any comparison across groups.</p></div>' +
      '<h4 style="margin-top:20px">Prespecified subgroups</h4>' +
      '<ul>' +
      '<li>Metropolitan, regional and remote, by Modified Monash category</li>' +
      '<li>Socioeconomic position, by area level index</li>' +
      '<li>Young people and parents, always reported separately</li>' +
      '<li>Preference classes from the latent class model, if classes are identified</li>' +
      '</ul>' +
      '<p class="small muted">Comparing utilities across groups without accounting for differences in scale is the ' +
      'classic error in this literature. See the Swait and Louviere reference in Evidence and methods.</p>';
  }


  /* ================================================================
     Uncertainty.

     A point estimate presented alone reads as a fact. These are model
     outputs from estimated parameters, and standard modelling guidance is
     that parameter uncertainty should be carried through to whatever the
     decision maker actually looks at.

     Monte Carlo over the coefficients: draw a coefficient vector, recompute
     the whole chain, repeat, and report the interval. Until Study 2 reports
     there is no estimated covariance, so an illustrative standard error is
     used and the interface says so in those words.

     Separately, and importantly: a stated preference choice probability is
     not observed commencement. A 2024 systematic review found reasonable but
     variable predictive accuracy across contexts, so these are labelled as
     preference-based acceptance throughout, never as predicted demand.
     ================================================================ */
  const SIM = { draws: 400, illustrativeSE: 0.06 };

  function normalDraw() {
    // Box-Muller, so the draws are actually normal rather than roughly so.
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function perturbed(who) {
    const base = M.coefficients[who];
    const out = { intercept: base.intercept + normalDraw() * SIM.illustrativeSE };
    M.attributes.forEach(a => {
      out[a.key] = {};
      a.levels.forEach(l => {
        out[a.key][l.value] = Number(base[a.key][l.value] || 0) + normalDraw() * SIM.illustrativeSE;
      });
    });
    return out;
  }

  function simulate(config, inp) {
    const youth = [], parent = [], rate = [], cost = [], hours = [];
    for (let i = 0; i < SIM.draws; i++) {
      const py = logistic(utility(config, perturbed('youth')));
      const pp = logistic(utility(config, perturbed('parent')));
      const r = starterRate({ youth: py, parent: pp }, inp.rule);
      const res = resources(config, inp.population, r, inp.hourly, inp.docPct);
      youth.push(py); parent.push(pp); rate.push(r);
      cost.push(res.cost); hours.push(res.loadedHours);
    }
    return { youth: interval(youth), parent: interval(parent), rate: interval(rate),
             cost: interval(cost), hours: interval(hours) };
  }

  function interval(values) {
    const v = values.slice().sort((a, b) => a - b);
    const at = q => v[Math.min(v.length - 1, Math.max(0, Math.floor(q * v.length)))];
    return { mean: v.reduce((a, b) => a + b, 0) / v.length, lo: at(0.025), hi: at(0.975) };
  }

  function renderUncertainty() {
    const box = $('#plannerUncertainty');
    if (!box) return;
    if (!st.last) { box.innerHTML = ''; return; }
    box.innerHTML = '<p class="small muted">Running ' + SIM.draws + ' simulations.</p>';

    setTimeout(() => {
      const sim = simulate(st.config, st.last.inp);
      const row = (label, iv, fmt) => {
        const f = fmt === 'pct' ? (v => T.pct(v, 1)) : fmt === 'money' ? (v => T.money(v)) : (v => T.num(v, 1));
        return '<tr><th scope="row">' + esc(label) + '</th>' +
          '<td class="num">' + f(iv.mean) + '</td>' +
          '<td class="num">' + f(iv.lo) + ' to ' + f(iv.hi) + '</td></tr>';
      };

      box.innerHTML = '<div class="table-wrap"><table>' +
        '<caption class="visually-hidden">Results with 95 per cent simulation intervals</caption>' +
        '<thead><tr><th scope="col">Outcome</th><th scope="col" class="num">Central</th>' +
        '<th scope="col" class="num">95% simulation interval</th></tr></thead><tbody>' +
        row('Youth preference-based acceptance', sim.youth, 'pct') +
        row('Parent preference-based endorsement', sim.parent, 'pct') +
        row('Planning rate used', sim.rate, 'pct') +
        row('Loaded practitioner hours', sim.hours, 'num') +
        row('Annual staffing cost', sim.cost, 'money') +
        '</tbody></table></div>' +
        '<div class="callout warn" style="margin-top:14px">' +
        '<h4 style="margin-bottom:6px">Two things this interval does not cover</h4>' +
        '<p style="margin-bottom:6px"><strong>The coefficients are illustrative.</strong> There is no estimated ' +
        'covariance matrix yet, so an illustrative standard error of ' + SIM.illustrativeSE +
        ' is applied to every parameter. The width of these intervals is a demonstration of the method, not a finding.</p>' +
        '<p style="margin-bottom:0"><strong>Stated preference is not observed commencement.</strong> A 2024 systematic review ' +
        'of discrete choice experiments found reasonable but highly variable predictive accuracy across contexts. ' +
        'These figures are preference-based acceptance, meaning how acceptable a configuration is to people, not a ' +
        'forecast of how many will walk through the door. Study 3 is what calibrates one against the other.</p></div>' +
        '<div class="callout" style="margin-top:12px"><p style="margin:0"><strong>Study 2 to Study 3.</strong> ' +
        'Study 2 estimates stated preferences. Study 3 observes who actually commences care. The ratio between them ' +
        'is the calibration factor, and until it exists every figure on this page should be read as relative, ' +
        'useful for comparing configurations rather than for predicting a headcount.</p></div>';
    }, 20);
  }

  /* ---------- exports ---------- */
  function reportText() {
    const r = st.last;
    if (!r) return '';
    const L = [];
    L.push('TAYA service planner, scenario report');
    L.push('Generated in the browser, ' + new Date().toLocaleDateString('en-AU'), '');
    L.push('IMPORTANT');
    L.push(M.prototypeNotice, '');
    L.push('PATHWAY SETTINGS');
    M.attributes.forEach(a => L.push('  ' + a.plannerLabel + ': ' + r.config[a.key]));
    L.push('', 'PLANNING INPUTS');
    L.push('  Eligible population: ' + T.num(r.inp.population));
    L.push('  Loaded hourly staff cost: ' + T.money(r.inp.hourly));
    L.push('  Admin loading: ' + r.inp.docPct + '%');
    L.push('  Planning rule: ' + ruleLabel(r.inp.rule));
    L.push('', 'RESULTS, YOUTH AND PARENT REPORTED SEPARATELY');
    L.push('  Young people, preference-based acceptance: ' + T.pct(r.pred.youth, 1));
    L.push('  Parents and carers, preference-based endorsement: ' + T.pct(r.pred.parent, 1));
    L.push('  Planning rate used: ' + T.pct(r.rate, 1));
    L.push('  Expected number choosing this pathway: ' + T.num(r.res.starters));
    L.push('  Loaded staff hours: ' + T.num(r.res.loadedHours, 1));
    L.push('  Indicative annual FTE: ' + T.num(r.res.fte, 2));
    L.push('  Direct staffing cost: ' + T.money(r.res.cost));
    L.push('  Cost per expected chooser: ' + T.money(r.res.costPerStarter));
    L.push('', 'These are simulated planning figures. They are not observed commencement,');
    L.push('not clinical outcomes and not a cost effectiveness result.');
    return L.join('\n');
  }

  function csv() {
    const r = st.last;
    const rows = [['field', 'value']];
    M.attributes.forEach(a => rows.push([a.plannerLabel, r.config[a.key]]));
    rows.push(['eligible population', r.inp.population]);
    rows.push(['hourly staff cost', r.inp.hourly]);
    rows.push(['admin loading percent', r.inp.docPct]);
    rows.push(['planning rule', ruleLabel(r.inp.rule)]);
    rows.push(['youth preference-based acceptance', r.pred.youth]);
    rows.push(['parent preference-based endorsement', r.pred.parent]);
    rows.push(['planning rate', r.rate]);
    rows.push(['expected number choosing this pathway under the preference model', r.res.starters]);
    rows.push(['loaded staff hours', r.res.loadedHours]);
    rows.push(['annual FTE', r.res.fte]);
    rows.push(['direct staffing cost', r.res.cost]);
    rows.push(['cost per expected chooser', r.res.costPerStarter]);
    rows.push(['notice', M.prototypeNotice]);
    return rows.map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
  }

  /* ---------- tabs and wiring ---------- */
  const TABS = ['build', 'results', 'optimise', 'report'];

  function setStep(n) {
    showTab(TABS[Math.max(0, Math.min(TABS.length - 1, n - 1))]);
  }

  function setNextAction() {
    const J = window.TAYAJourney;
    if (!J) return;
    const active = TABS.find(t => {
      const el = $('#planner-' + t);
      return el && el.classList.contains('active');
    }) || 'build';
    const idx = TABS.indexOf(active);
    if (J.setCurrent) J.setCurrent('planner', idx + 1);

    const saved = st.saved ? st.saved.length : 0;
    const spec = {
      build: {
        eyebrow: stale ? 'You have unapplied changes' : 'Next step',
        ready: true,
        title: stale ? 'Apply your changes' : 'See what this pathway would achieve',
        body: 'Acceptance for young people and parents, practitioner hours, and cost. Nothing is committed, and you can change any setting afterwards.',
        hint: 'Next: see what this pathway would achieve',
        label: stale ? 'Apply changes and see results' : 'See the impact',
        onClick: () => { compute(); stale = false; showTab('results'); }
      },
      results: {
        eyebrow: 'Next step',
        ready: true,
        title: 'Check it fits your workforce and budget',
        body: 'The most acceptable pathway is not much use if you cannot staff it. This finds the best ones that fit inside real limits.',
        hint: 'Next: check it fits your workforce and budget',
        label: 'Test feasibility',
        onClick: () => showTab('optimise')
      },
      optimise: {
        eyebrow: 'Next step',
        ready: true,
        title: 'Compare and write it up',
        body: saved
          ? saved + ' scenario' + (saved > 1 ? 's' : '') + ' saved. Put them side by side and produce a report.'
          : 'Save a scenario first if you want to compare, then produce a report from whichever you pick.',
        hint: 'Next: compare and write it up',
        label: 'Go to decide',
        onClick: () => showTab('report')
      },
      report: {
        eyebrow: saved ? 'That is everything' : 'One thing first',
        ready: saved > 0,
        title: saved ? 'Take the report away' : 'Save a scenario to compare',
        body: saved
          ? 'Download it, or go back and try another configuration to compare against this one.'
          : 'Go back to the results tab and save the current pathway. Then try a different one and both appear here.',
        hint: saved ? 'Save it, or start another scenario' : 'Save a scenario on the results tab first',
        label: saved ? 'Download the report' : 'Back to results to save one',
        onClick: () => {
          if (!saved) { showTab('results'); return; }
          const el = $('#plTxt');
          if (el) el.click();
        }
      }
    }[active];

    const cfg = Object.assign({}, spec, {
      secondary: idx > 0 ? [{ label: 'Back', onClick: () => showTab(TABS[idx - 1]) }] : []
    });
    J.setNext(cfg, 'plannerNext-' + active);
    TABS.forEach(t => {
      if (t !== active) { const el = $('#plannerNext-' + t); if (el) el.innerHTML = ''; }
    });
  }

  function showTab(id) {
    $$('#view-planner .tabs button').forEach(b =>
      b.setAttribute('aria-selected', b.dataset.pltab === id ? 'true' : 'false'));
    $$('#view-planner .subview').forEach(v => v.classList.toggle('active', v.id === 'planner-' + id));
    if (id === 'report') {
      renderCompare(); renderEquity();
      if (window.TAYAAssistant) window.TAYAAssistant.render();
    }
    if (window.TAYAJourney) { window.TAYAJourney.markDone('planner', TABS.indexOf(id) + 1); }
    setNextAction();
    T.scrollToTop();
  }

  function init() {
    renderControls();
    renderInputs();
    ['plPopulation', 'plHourly', 'plDoc', 'plRule'].forEach(id => {
      const el = $('#' + id);
      if (el) el.addEventListener('change', () => { compute(); markStale(); });
    });
    $$('#plannerConfig select').forEach(sel => sel.addEventListener('change', markStale));

    const apply = $('#plApply');
    if (apply) apply.addEventListener('click', () => {
      compute();
      stale = false;
      showTab('results');
      T.toast('Results updated.', 'good');
    });
    $$('#view-planner .tabs button').forEach(b =>
      b.addEventListener('click', () => showTab(b.dataset.pltab)));
    $('#plSave').addEventListener('click', save);
    $('#plClear').addEventListener('click', () => { st.saved = []; renderCompare(); T.toast('Cleared.', 'good'); });
    $('#plRun').addEventListener('click', optimise);
    const fb = $('#plFrontier'); if (fb) fb.addEventListener('click', renderFrontier);
    const ub = $('#plUncertainty'); if (ub) ub.addEventListener('click', renderUncertainty);
    const cb = $('#plCapacity'); if (cb) cb.addEventListener('click', renderCapacity);
    renderEquity();
    $('#plCsv').addEventListener('click', () => T.download('taya-scenario.csv', csv(), 'text/csv'));
    $('#plTxt').addEventListener('click', () => T.download('taya-scenario.txt', reportText()));
    $('#plPrint').addEventListener('click', () => window.print());
    compute();
    renderCompare();
  }

  function lastScenario() { return st.last; }

  return {
    init: init, refresh: compute, setStep: setStep, lastScenario: lastScenario, setNextAction: setNextAction, showTab: showTab, predict: predict, starterRate: starterRate,
    resources: resources, utility: utility, ruleLabel: ruleLabel
  };
})();
