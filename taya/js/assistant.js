/* TAYA V25 - the report assistant.

   WHY THERE IS NO API KEY IN THIS FILE
   ------------------------------------
   Anything shipped to a browser is public. A Gemini key pasted into this file
   would be readable by anyone who opens the developer tools, and would be
   scraped off a public site within days. The bill and the abuse would both be
   yours.

   So the browser talks to a small proxy you control, and the proxy holds the
   key. A Cloudflare Worker is about twenty lines and is included in
   docs/ASSISTANT.md. Set `endpoint` below to its URL and the panel switches on.
   Leave it null and the panel explains itself and stays off, which is the
   correct default for a published prototype.

   WHERE THIS IS ALLOWED TO APPEAR
   -------------------------------
   The planner only. It is for commissioners writing up a scenario.

   It is deliberately NOT available anywhere a young person or a parent can
   reach, and that is not a technical limitation to be lifted later. A general
   purpose chat box inside a youth mental health tool invites disclosures the
   tool cannot safely receive, gives answers nobody has reviewed, and turns a
   navigation aid into something that looks like counselling. TAYA's value is
   the preference engine, not a chat interface.

   WHAT IT IS ALLOWED TO TALK ABOUT
   --------------------------------
   The scenario on screen. The system prompt scopes it to interpreting the
   numbers already computed, it is told what the figures are and are not, and
   it is told to refuse anything clinical. */

window.TAYAAssistant = (function () {
  'use strict';

  const T = window.TAYA;
  const M = window.TAYAModel;
  const I = window.TAYAIcons;
  const $ = T.$, $$ = T.$$, esc = T.esc;

  const CFG = window.TAYA_CONFIG || {};
  const config = {
    endpoint: CFG.assistantEndpoint || '',
    model: CFG.assistantModel || 'gemini-2.0-flash',
    maxTurns: 12
  };

  function live() { return !!config.endpoint; }

  const SYSTEM = [
    'You help an Australian health service commissioner interpret one modelled scenario from a tool called TAYA-STEPS.',
    '',
    'Scope. Only discuss the scenario figures provided. If asked about anything else, say it is outside what you can see and suggest what in the scenario might be relevant instead.',
    '',
    'What the figures are. Preference-based acceptance means the modelled probability that a young person or parent would find this access pathway acceptable, estimated from a discrete choice model. It is NOT observed uptake, not demand, and not a count of people who will attend.',
    '',
    'What the figures are not. There are no clinical outcomes here. There is no cost per quality adjusted life year and you must not construct one. Cost per additional acceptance is a cost per person who would find the pathway acceptable, nothing more.',
    '',
    'Coefficients are illustrative placeholders. The national study has not been conducted. Say so whenever a number is being relied on.',
    '',
    'Never give clinical advice, never comment on an individual young person, and never suggest a treatment. If asked, decline and say TAYA models access preferences only.',
    '',
    'Write plainly for somebody who is not an economist. Short paragraphs. No jargon without a definition. Australian English.'
  ].join('\n');

  const history = [];

  /* The scenario, as text, so the model reasons about what is on screen rather
     than inventing a plausible service. */
  function scenarioContext() {
    const r = window.TAYAPlanner && window.TAYAPlanner.lastScenario
      ? window.TAYAPlanner.lastScenario() : null;
    if (!r) return 'No scenario has been computed yet.';

    const L = ['CURRENT SCENARIO', ''];
    L.push('Pathway settings:');
    M.attributes.forEach(a => L.push('  ' + a.plannerLabel + ': ' + r.config[a.key]));
    L.push('', 'Planning inputs:');
    L.push('  Eligible population: ' + r.inp.population);
    L.push('  Loaded hourly practitioner cost: $' + r.inp.hourly);
    L.push('  Admin loading: ' + r.inp.docPct + '%');
    L.push('  Rule when youth and parent differ: ' + window.TAYAPlanner.ruleLabel(r.inp.rule));
    L.push('', 'Modelled results:');
    L.push('  Youth preference-based acceptance: ' + (r.pred.youth * 100).toFixed(1) + '%');
    L.push('  Parent preference-based endorsement: ' + (r.pred.parent * 100).toFixed(1) + '%');
    L.push('  Planning rate used: ' + (r.rate * 100).toFixed(1) + '%');
    L.push('  Expected number finding it acceptable: ' + Math.round(r.res.starters));
    L.push('  Loaded practitioner hours: ' + r.res.loadedHours.toFixed(1));
    L.push('  Annual staffing cost: $' + Math.round(r.res.cost));
    L.push('  Cost per person finding it acceptable: $' + Math.round(r.res.costPerStarter));
    return L.join('\n');
  }


  /* ================================================================
     The built-in explainer.

     The assistant should never be a dead panel. Without a Worker it
     answers from the scenario itself, deterministically, in the browser.
     These answers are computed from the numbers on screen rather than
     generated, so they are always correct and always available offline.

     Adding a Worker URL upgrades this to a real conversation. It does not
     replace it: if the network fails, this is still here.
     ================================================================ */
  function localAnswer(question) {
    const P = window.TAYAPlanner;
    const r = P && P.lastScenario ? P.lastScenario() : null;
    if (!r) return 'Set up a pathway on the Configure tab and press Apply, then I can talk about it.';

    const q = question.toLowerCase();
    const pct = v => (v * 100).toFixed(1) + '%';
    const money = v => '$' + Math.round(v).toLocaleString('en-AU');

    if (/plain language|board|summar|explain this scenario|write.*paragraph/.test(q)) {
      return 'In this configuration, about ' + pct(r.pred.youth) + ' of young people and ' +
        pct(r.pred.parent) + ' of parents would find the access pathway acceptable. Planning on the more ' +
        'cautious of the two gives ' + pct(r.rate) + ', which across an eligible population of ' +
        r.inp.population.toLocaleString('en-AU') + ' is about ' + Math.round(r.res.starters).toLocaleString('en-AU') +
        ' young people.\n\nDelivering it needs roughly ' + r.res.loadedHours.toFixed(0) +
        ' loaded practitioner hours a year, costing about ' + money(r.res.cost) + ', or ' +
        money(r.res.costPerStarter) + ' per young person reached.\n\nTwo caveats belong in any paper. These are ' +
        'preference-based acceptance figures, meaning how acceptable people say a pathway is, not observed ' +
        'commencement. And the coefficients are illustrative placeholders until the national study reports.';
    }

    if (/most acceptance|least|efficien|best value|biggest|which setting|driver/.test(q)) {
      const M2 = window.TAYAModel;
      const R = M2.resourceDefaults;
      const rows = M2.attributes.map(a => {
        const u = Math.abs(Number((M2.coefficients.youth[a.key] || {})[r.config[a.key]] || 0));
        const mins = (R.providerMinutes[r.config[a.key]] || 0) + (R.handoverMinutes[r.config[a.key]] || 0) +
          (R.waitingMinutes[r.config[a.key]] || 0) + (R.informationMinutes[r.config[a.key]] || 0) +
          (R.stepsMinutes[r.config[a.key]] || 0) + (R.continuityMinutes[r.config[a.key]] || 0);
        return { label: a.plannerLabel, u: u, mins: mins, ratio: mins > 0 ? u / mins : (u > 0 ? 99 : 0) };
      }).sort((x, y) => y.ratio - x.ratio);

      return 'Ranked by acceptance gained per minute of practitioner time, the best value settings in this ' +
        'configuration are:\n\n1. ' + rows[0].label + '\n2. ' + rows[1].label + '\n3. ' + rows[2].label +
        '\n\nThe ones costing the most time for the least gain are ' +
        rows[rows.length - 1].label + ' and ' + rows[rows.length - 2].label +
        '. Those are where a pathway quietly becomes unaffordable without buying much acceptance.\n\n' +
        'Open "What changed the result" on the Results tab to see this against your baseline.';
    }

    if (/caveat|limitation|weak|criticis|challenge|risk/.test(q)) {
      return 'Three I would state up front.\n\n1. These are stated preferences, not behaviour. A discrete ' +
        'choice model estimates what people say they would accept. Predictive accuracy against real uptake is ' +
        'reasonable but varies a lot by context, so treat these as relative comparisons between configurations ' +
        'rather than a forecast of headcount.\n\n2. The coefficients are illustrative. The national study has not ' +
        'been conducted, so the shape of the trade-offs is a demonstration of method, not a finding.\n\n' +
        '3. Costs here are navigation and access only. No treatment cost, no clinical outcome, and therefore no ' +
        'cost per quality adjusted life year. The benefit measure is cost per additional young person who would ' +
        'find the pathway acceptable.';
    }

    if (/separate|youth.*parent|parent.*youth|concordance|average/.test(q)) {
      const gap = Math.abs(r.pred.youth - r.pred.parent);
      return 'Young people and parents are reported separately because Australian data finds only fair agreement ' +
        'between them about whether care is needed. In this configuration the gap is ' + pct(gap) +
        ': ' + pct(r.pred.youth) + ' for young people, ' + pct(r.pred.parent) + ' for parents.\n\n' +
        'Averaging them would produce a single figure describing neither group, and would hide exactly the ' +
        'disagreement a family has to resolve. Planning therefore uses the more cautious of the two, and the ' +
        'family-facing side of the tool presents the difference as a choice rather than resolving it.';
    }

    if (/cost|money|budget|afford|expensive/.test(q)) {
      return 'This configuration costs about ' + money(r.res.cost) + ' a year in practitioner time, which is ' +
        money(r.res.costPerStarter) + ' per young person reached. That is ' + r.res.loadedHours.toFixed(0) +
        ' loaded hours, or about ' + (r.res.loadedHours / (38 * 46)).toFixed(2) + ' full time equivalent.\n\n' +
        'It covers navigation and access only: getting a young person to the point of starting. It does not ' +
        'include the care itself.\n\nThe Optimise tab will find the most acceptable pathway that fits inside a ' +
        'budget and an hours ceiling at the same time.';
    }

    if (/uncertain|confidence|interval|how sure|reliab/.test(q)) {
      return 'Open "How certain is any of this?" on the Results tab and run the simulation. It draws the ' +
        'coefficients repeatedly and recomputes the whole chain, then reports a 95 per cent interval.\n\n' +
        'That interval only covers sampling variation in the parameters. It does not cover the two larger ' +
        'uncertainties: that the coefficients are illustrative rather than estimated, and that stated preference ' +
        'is not observed commencement.';
    }

    return 'I can answer from the scenario on screen. Try one of the suggestions below, or ask about the cost, ' +
      'which setting is giving the most acceptance for the least time, the caveats to state, or why young people ' +
      'and parents are reported separately.\n\nFor a full conversation, add a Worker URL in js/config.js. ' +
      'The setup takes about five minutes and is in docs/ASSISTANT.md.';
  }

  const SUGGESTIONS = [
    'Explain this scenario in plain language for a board paper',
    'Which setting is giving me the most acceptance for the least practitioner time?',
    'What are the three biggest caveats I should state when I present this?',
    'Draft a short paragraph on why youth and parent figures are reported separately'
  ];

  function render() {
    const box = $('#assistantPanel');
    if (!box) return;

    box.innerHTML =
      '<div class="assistant">' +
      '<p class="small muted">' + (live()
        ? 'Connected. It can see the scenario on screen and nothing else. Not clinical, and the coefficients behind these numbers are illustrative.'
        : 'Answering from the scenario on screen. Add a Worker URL in <code>js/config.js</code> and it becomes a full conversation.') +
      '</p>' +
      '<div class="assist-log" id="assistLog" aria-live="polite"></div>' +
      '<div class="assist-suggest">' +
      SUGGESTIONS.map((sg, i) => '<button type="button" class="btn ghost small" data-suggest="' + i + '">' +
        esc(sg) + '</button>').join('') + '</div>' +
      '<div class="assist-input">' +
      '<label for="assistQ" class="visually-hidden">Ask about this scenario</label>' +
      '<textarea id="assistQ" rows="2" placeholder="Ask about this scenario"></textarea>' +
      '<button type="button" class="btn action-primary" id="assistSend">Ask</button>' +
      '</div></div>';

    $$('[data-suggest]', box).forEach(b => b.addEventListener('click', () => {
      $('#assistQ').value = SUGGESTIONS[Number(b.dataset.suggest)];
      send();
    }));
    $('#assistSend').addEventListener('click', send);
    $('#assistQ').addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send();
    });
    paint();
  }

  function paint(pending) {
    const log = $('#assistLog');
    if (!log) return;
    log.innerHTML = history.map(m =>
      '<div class="assist-msg ' + m.role + '">' +
      '<span class="am-who">' + (m.role === 'user' ? 'You' : 'Assistant') + '</span>' +
      '<div class="am-body">' + esc(m.text).replace(/\n/g, '<br>') + '</div></div>').join('') +
      (pending ? '<div class="assist-msg model pending"><span class="am-who">Assistant</span>' +
        '<div class="am-body">Thinking</div></div>' : '');
    log.scrollTop = log.scrollHeight;
  }

  async function send() {
    const input = $('#assistQ');
    const q = (input.value || '').trim();
    if (!q) return;
    input.value = '';
    history.push({ role: 'user', text: q });
    if (history.length > config.maxTurns) history.splice(0, history.length - config.maxTurns);
    paint(true);
    T.track('assistant_asked', { live: live() });

    if (!live()) {
      // No Worker configured. Answer from the scenario, in the browser.
      setTimeout(() => {
        history.push({ role: 'model', text: localAnswer(q) });
        paint();
      }, 260);
      return;
    }

    try {
      const res = await fetch(config.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: config.model,
          system: SYSTEM + '\n\n' + scenarioContext(),
          messages: history.map(m => ({ role: m.role, text: m.text }))
        })
      });
      if (!res.ok) throw new Error('The assistant service returned ' + res.status);
      const data = await res.json();
      const text = (data && (data.text || data.reply)) || '';
      if (!text) throw new Error('The assistant returned nothing.');
      history.push({ role: 'model', text: text });
      paint();
    } catch (e) {
      // A network failure should degrade, not dead end.
      history.push({
        role: 'model',
        text: localAnswer(q) + '\n\n(The live assistant did not respond: ' + e.message +
              '. That answer came from the built-in explainer.)'
      });
      paint();
    }
  }

  function init() { render(); }

  return { init: init, render: render, config: config, scenarioContext: scenarioContext,
           SYSTEM: SYSTEM, localAnswer: localAnswer, live: live };
})();
