/* ==========================================================================
 * Connected Futures Choices — Preference-Informed Decision Tool
 * model.js — the calculation engine.
 *
 * The engine is deliberately transparent: every layer returns an object
 * that records what it did and why, so the interface can show exclusion
 * reasons, formulas and uncertainty instead of an unexplained ranking.
 *
 * Layer 1  screenFeasibility(site, packages)   — hard constraints
 * Layer 2  predictChoice(pkg, group, config)   — national logit prediction
 * Layer 3  applyLocalPulse(national, pulse, k) — hierarchical shrinkage
 * Layer 4  rankPackages(...)                   — cost + bounded equity weights
 *
 * All coefficients come from data/config.json and are ILLUSTRATIVE
 * DEMONSTRATION VALUES until replaced by registered national DCE estimates.
 * ========================================================================== */

"use strict";

const PIDT = (() => {

  /* ------------------------------------------------------------------ *
   * Layer 1 — feasibility screen (hard constraints)
   * Returns { feasible: [...], excluded: [{pkg, reasons: [...]}] }
   * ------------------------------------------------------------------ */
  function screenFeasibility(site, packages) {
    const feasible = [];
    const excluded = [];

    packages.forEach((pkg) => {
      const r = pkg.requirements;
      const reasons = [];

      // Clinical purpose gate: BRAVE-type packages are offered only when the
      // site confirms a clinically suitable low-intensity anxiety cohort.
      if (r.clinical_purpose === "anxiety_low_intensity" && !site.anxietyCohortSuitable) {
        reasons.push(
          "Clinical purpose: this package targets clinically suitable low-intensity anxiety support, and the site has not confirmed such a cohort. Self-help is never a substitute for urgent or specialist care."
        );
      }
      if (r.clinical_purpose === "universal" && !site.universalCohortSuitable) {
        reasons.push(
          "Clinical purpose: the site has not confirmed a universal school cohort for this planning run."
        );
      }

      // Safeguarding gate (mandatory condition, not a preference level).
      if (r.needs_safeguarding_pathway && !site.safeguardingApproved) {
        reasons.push(
          "Safeguarding: an approved safeguarding and referral pathway (including same-day escalation) is a mandatory condition for this program and is not in place."
        );
      }

      // Timetable capacity.
      if (r.timetable_weeks > site.timetableWeeks) {
        reasons.push(
          `Timetable: the package needs ${r.timetable_weeks} timetabled weeks; the site can release ${site.timetableWeeks}.`
        );
      }

      // Workforce release.
      if (r.staff_hours_per_week > site.staffHoursPerWeek) {
        reasons.push(
          `Workforce: the package needs about ${r.staff_hours_per_week} protected staff-hours per week; the site can release ${site.staffHoursPerWeek}.`
        );
      }

      // Trained facilitator.
      if (r.needs_trained_facilitator && !site.trainedFacilitatorAvailable) {
        reasons.push(
          "Training: a trained facilitator (or funded training pathway) is required and not available."
        );
      }

      // Digital access. Equity rule: a package that assumes private digital
      // access is excluded when the site reports uncertain access, unless
      // the package itself supplies device/data support.
      if (r.needs_digital_access && !site.reliableDigitalAccess) {
        reasons.push(
          "Digital access: the package assumes private device and data access, which the site cannot assume. An accessible route (device loan or data support) is required."
        );
      }

      // Parent program capacity.
      if (r.needs_parent_program_capacity && !site.parentProgramCapacity) {
        reasons.push(
          "Parent program: the package requires capacity to deliver parent/carer sessions, which the site does not currently have."
        );
      }

      // Equity constraint: cap on required parent involvement. When the site
      // flags that compulsory parent participation would exclude young
      // people, packages whose offer route requires a joint decision are out.
      if (site.capParentInvolvement && pkg.attributes.offer_route === "joint_opt_in") {
        reasons.push(
          "Equity constraint: the site has capped parent-involvement requirements because a compulsory joint parent–student decision would exclude some young people."
        );
      }

      // Referral capacity: package promises a first-contact speed the site
      // referral system cannot meet.
      if (pkg.attributes.referral_speed_days < site.referralFirstContactDays) {
        reasons.push(
          `Referral capacity: the package specifies non-urgent first contact within ${pkg.attributes.referral_speed_days} working days; the site's current capacity is ${site.referralFirstContactDays} working days.`
        );
      }

      if (reasons.length === 0) {
        feasible.push(pkg);
      } else {
        excluded.push({ pkg, reasons });
      }
    });

    return { feasible, excluded };
  }

  /* ------------------------------------------------------------------ *
   * Layer 2 — national preference prediction (logit)
   * Utility of a package for a stakeholder group, and the probability of
   * choosing it against the opt-out (utility 0) in a binary comparison.
   * Returns { utility, se, probability, lower, upper, terms: [...] }
   * ------------------------------------------------------------------ */
  function packageUtility(pkg, group, config) {
    const c = config.coefficients[group];
    const a = pkg.attributes;
    const terms = [];
    let u = 0;
    let varSum = 0; // naive independent-normal variance propagation

    function add(label, value, se) {
      terms.push({ label, value });
      u += value;
      if (se) varSum += se * se;
    }

    add("Alternative-specific constant (any program vs opt-out)",
        c.asc_program.value, c.asc_program.se);

    add(`Session burden (${a.sessions_burden})`,
        c.sessions_burden[a.sessions_burden], c.sessions_burden.se);

    add(`Offer route (${labelise(a.offer_route)})`,
        c.offer_route[a.offer_route], c.offer_route.se);

    add(`Privacy level (${labelise(a.privacy_level)})`,
        c.privacy_level[a.privacy_level], c.privacy_level.se);

    add(`Parent/carer involvement (${labelise(a.parent_involvement)})`,
        c.parent_involvement[a.parent_involvement], c.parent_involvement.se);

    add(`Named support contact (${labelise(a.named_contact)})`,
        c.named_contact[a.named_contact], c.named_contact.se);

    // Referral speed: days saved relative to a 10-working-day baseline.
    const daysSaved = 10 - a.referral_speed_days;
    add(`Referral speed (${daysSaved} working days faster than baseline)`,
        c.referral_speed_per_day_saved.value * daysSaved,
        c.referral_speed_per_day_saved.se * Math.abs(daysSaved));

    // Implementer-only: staff burden enters utility as well as feasibility.
    if (group === "implementer" && c.staff_hours_per_week) {
      const h = pkg.requirements.staff_hours_per_week;
      add(`Protected staff release (${h} h/week)`,
          c.staff_hours_per_week.value * h,
          c.staff_hours_per_week.se * h);
    }

    const se = Math.sqrt(varSum);
    const probability = logistic(u);
    return {
      utility: round(u, 3),
      se: round(se, 3),
      probability: round(probability, 4),
      lower: round(logistic(u - 1.96 * se), 4),
      upper: round(logistic(u + 1.96 * se), 4),
      terms
    };
  }

  /* ------------------------------------------------------------------ *
   * Layer 3 — local pulse with hierarchical shrinkage.
   * blended = w × local + (1 − w) × national,  w = n / (n + k).
   * A small local sample can shift but never replace the national estimate.
   * ------------------------------------------------------------------ */
  function applyLocalPulse(nationalProb, localShare, n, k) {
    if (!n || n <= 0 || localShare === null || isNaN(localShare)) {
      return { blended: nationalProb, weight: 0, used: false };
    }
    const w = n / (n + k);
    const blended = w * localShare + (1 - w) * nationalProb;
    return { blended: round(blended, 4), weight: round(w, 3), used: true };
  }

  /* ------------------------------------------------------------------ *
   * Layer 4 — cost, equity flags and bounded weighting → ranking.
   *
   * Composite score (shown to the user, never hidden):
   *   score = 0.45 × P_adol + 0.25 × P_parent + 0.30 × P_impl
   *           − costWeight × (cost / maxCost)
   *           + equityWeight × equityScore
   * where equityWeight is bounded by config.meta.equity_weight_max and
   * equityScore ∈ [0,1] rewards accessible routes (non-digital option,
   * device/data support, no compulsory parent participation).
   * ------------------------------------------------------------------ */
  function equityScore(pkg, site) {
    let s = 0;
    let n = 0;

    // Accessible when digital access is not assumed, or support is built in.
    n += 1;
    if (!pkg.requirements.needs_digital_access) s += 1;

    // No compulsory parent participation.
    n += 1;
    if (pkg.attributes.offer_route !== "joint_opt_in" &&
        pkg.attributes.parent_involvement !== "parent_sessions") s += 1;

    // Privacy protective for the young person.
    n += 1;
    if (["attendance_only", "completion_only", "youth_chooses"]
        .includes(pkg.attributes.privacy_level)) s += 1;

    return s / n;
  }

  function rankPackages(feasible, site, pulse, weights, config) {
    const k = config.meta.shrinkage_k;
    const groups = ["adolescent", "parent", "implementer"];
    const costs = feasible.map((p) => site.costs[p.id] ?? p.default_cost_per_100);
    const maxCost = Math.max(...costs, 1);

    const rows = feasible.map((pkg) => {
      const preds = {};
      groups.forEach((g) => {
        const national = packageUtility(pkg, g, config);
        const local = pulse[g] && pulse[g].shares
          ? applyLocalPulse(national.probability, pulse[g].shares[pkg.id] ?? null, pulse[g].n, k[g])
          : { blended: national.probability, weight: 0, used: false };
        preds[g] = { national, local };
      });

      const cost = site.costs[pkg.id] ?? pkg.default_cost_per_100;
      const eq = equityScore(pkg, site);

      const prefComponent =
        0.45 * preds.adolescent.local.blended +
        0.25 * preds.parent.local.blended +
        0.30 * preds.implementer.local.blended;

      const costPenalty = weights.costWeight * (cost / maxCost);
      const equityBonus = weights.equityWeight * eq;
      const score = prefComponent - costPenalty + equityBonus;

      // Illustrative commencement mapping (to be replaced by the registered
      // calibration before Wave 1) plus a propagated uncertainty range.
      const m = config.commencement_map;
      const commence = m.intercept + m.slope * preds.adolescent.local.blended;
      const commenceLow = m.intercept + m.slope * preds.adolescent.national.lower;
      const commenceHigh = m.intercept + m.slope * preds.adolescent.national.upper;

      return {
        pkg,
        preds,
        cost,
        equity: round(eq, 2),
        prefComponent: round(prefComponent, 4),
        costPenalty: round(costPenalty, 4),
        equityBonus: round(equityBonus, 4),
        score: round(score, 4),
        commencement: {
          point: round(commence, 1),
          lower: round(Math.max(0, commenceLow), 1),
          upper: round(Math.min(100, commenceHigh), 1)
        },
        equityFlags: buildEquityFlags(pkg, site)
      };
    });

    rows.sort((a, b) => b.score - a.score);
    return rows;
  }

  function buildEquityFlags(pkg, site) {
    const flags = [];
    if (pkg.requirements.needs_digital_access) {
      flags.push("Assumes private device and data access — check digital equity before offering.");
    }
    if (pkg.attributes.parent_involvement === "parent_sessions") {
      flags.push("Parent sessions of 2–3 hours may exclude families who cannot attend — an alternative involvement level must remain available.");
    }
    if (pkg.attributes.privacy_level === "summary_shared") {
      flags.push("Routine sharing of a participation summary may deter some young people — confirm acceptability with the local youth pulse.");
    }
    return flags;
  }

  /* ------------------------------------------------------------------ *
   * Report assembly (audit record for download / print)
   * ------------------------------------------------------------------ */
  function buildReport(site, pulse, weights, screen, ranked, config) {
    return {
      tool: config.meta.tool_name,
      project: config.meta.project,
      engine_version: config.meta.version,
      coefficient_status: config.meta.coefficient_status,
      generated_at: new Date().toISOString(),
      inputs: { site, pulse, weights },
      excluded: screen.excluded.map((e) => ({
        package: e.pkg.label,
        reasons: e.reasons
      })),
      ranking: ranked.map((r, i) => ({
        rank: i + 1,
        package: r.pkg.label,
        program: r.pkg.program,
        score: r.score,
        score_components: {
          preference_component: r.prefComponent,
          cost_penalty: r.costPenalty,
          equity_bonus: r.equityBonus
        },
        predicted_probability: {
          adolescent: r.preds.adolescent.local.blended,
          parent: r.preds.parent.local.blended,
          implementer: r.preds.implementer.local.blended
        },
        local_pulse_weights: {
          adolescent: r.preds.adolescent.local.weight,
          parent: r.preds.parent.local.weight,
          implementer: r.preds.implementer.local.weight
        },
        predicted_commencement_within_8_weeks_pct: r.commencement,
        audited_cost_per_100_aud: r.cost,
        equity_score: r.equity,
        equity_flags: r.equityFlags
      }))
    };
  }

  /* ------------------------------------------------------------------ *
   * Utilities
   * ------------------------------------------------------------------ */
  function logistic(x) { return 1 / (1 + Math.exp(-x)); }
  function round(x, d) { const f = 10 ** d; return Math.round(x * f) / f; }
  function labelise(key) {
    const map = {
      timetabled: "placed in the normal timetable, private decline",
      opt_in_link: "information session then private opt-in link",
      joint_opt_in: "joint student and parent opt-in decision",
      private_self_registration: "private self-registration",
      wellbeing_registration: "registration with wellbeing worker",
      attendance_only: "attendance recorded only",
      completion_only: "registration and completion status only",
      youth_chooses: "young person chooses what is shared",
      summary_shared: "participation summary routinely shared",
      info_sheet: "information sheet only",
      briefing: "optional 60-minute briefing",
      parent_sessions: "RAP-P parent sessions",
      not_offered: "no parent program",
      separate_offer: "separate parent offer if the young person agrees",
      on_request: "named contact on request",
      check_in: "brief private check-ins",
      follow_up: "scheduled follow-up within five school days"
    };
    return map[key] || key;
  }

  return { screenFeasibility, packageUtility, applyLocalPulse, rankPackages, buildReport, labelise };
})();

if (typeof module !== "undefined") module.exports = PIDT; // for tests
