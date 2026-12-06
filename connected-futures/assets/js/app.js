/* ==========================================================================
 * app.js — wizard interface for the Preference-Informed Decision Tool.
 * Reads inputs, runs the PIDT engine (model.js) and renders results with
 * exclusion reasons, uncertainty ranges and a downloadable audit report.
 * ========================================================================== */

"use strict";

(async function () {
  const configUrl = "data/config.json";
  let config;
  try {
    const res = await fetch(configUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    config = await res.json();
  } catch (err) {
    document.getElementById("tool-error").hidden = false;
    document.getElementById("tool-error-detail").textContent =
      `The model configuration (${configUrl}) could not be loaded (${err.message}). ` +
      "If you opened this page directly from your file system, run a local server instead " +
      "(for example: python3 -m http.server) or use the GitHub Pages address.";
    return;
  }

  document.getElementById("engine-version").textContent = config.meta.version;

  /* ---------------- step navigation ---------------- */
  const steps = ["step-site", "step-pulse", "step-weights", "step-results"];
  let current = 0;

  function showStep(i) {
    current = i;
    steps.forEach((id, idx) => {
      document.getElementById(id).hidden = idx !== i;
      const marker = document.getElementById("marker-" + id);
      marker.removeAttribute("aria-current");
      marker.classList.toggle("step-done", idx < i);
      if (idx === i) marker.setAttribute("aria-current", "step");
    });
    document.getElementById(steps[i]).focus();
    window.scrollTo({ top: 0 });
  }

  document.querySelectorAll("[data-next]").forEach((btn) =>
    btn.addEventListener("click", () => showStep(current + 1))
  );
  document.querySelectorAll("[data-back]").forEach((btn) =>
    btn.addEventListener("click", () => showStep(current - 1))
  );

  /* ---------------- build package-specific inputs ---------------- */
  const pulseBody = document.getElementById("pulse-rows");
  const costBody = document.getElementById("cost-rows");
  config.packages.forEach((pkg) => {
    // Local pulse share inputs (adolescent group only, optional)
    const tr = document.createElement("tr");
    tr.innerHTML =
      `<th scope="row">${esc(pkg.label)}</th>` +
      `<td><label class="visually-hidden" for="pulse-${pkg.id}">Local adolescent share choosing ${esc(pkg.label)} (per cent)</label>` +
      `<input type="number" id="pulse-${pkg.id}" min="0" max="100" step="1" inputmode="numeric" placeholder="—"></td>`;
    pulseBody.appendChild(tr);

    // Cost inputs with defaults
    const tc = document.createElement("tr");
    tc.innerHTML =
      `<th scope="row">${esc(pkg.label)}</th>` +
      `<td><label class="visually-hidden" for="cost-${pkg.id}">Audited cost per 100 eligible students for ${esc(pkg.label)} (AUD)</label>` +
      `<input type="number" id="cost-${pkg.id}" min="0" step="100" inputmode="numeric" value="${pkg.default_cost_per_100}"></td>`;
    costBody.appendChild(tc);
  });

  /* ---------------- equity slider label ---------------- */
  const eqSlider = document.getElementById("equity-weight");
  eqSlider.max = config.meta.equity_weight_max;
  const eqOut = document.getElementById("equity-weight-value");
  const costSlider = document.getElementById("cost-weight");
  const costOut = document.getElementById("cost-weight-value");
  function syncSliders() {
    eqOut.textContent = Number(eqSlider.value).toFixed(2);
    costOut.textContent = Number(costSlider.value).toFixed(2);
  }
  eqSlider.addEventListener("input", syncSliders);
  costSlider.addEventListener("input", syncSliders);
  syncSliders();

  /* ---------------- run ---------------- */
  let lastReport = null;

  document.getElementById("run-tool").addEventListener("click", () => {
    const site = readSite();
    const pulse = readPulse();
    const weights = {
      costWeight: Number(costSlider.value),
      equityWeight: Number(eqSlider.value)
    };

    const screen = PIDT.screenFeasibility(site, config.packages);
    const ranked = PIDT.rankPackages(screen.feasible, site, pulse, weights, config);
    lastReport = PIDT.buildReport(site, pulse, weights, screen, ranked, config);

    renderResults(screen, ranked, weights);
    showStep(3);
  });

  document.getElementById("download-json").addEventListener("click", () => {
    if (!lastReport) return;
    const blob = new Blob([JSON.stringify(lastReport, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "pidt-decision-report.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  document.getElementById("print-report").addEventListener("click", () => window.print());

  /* ---------------- input readers ---------------- */
  function readSite() {
    const costs = {};
    config.packages.forEach((p) => {
      const v = Number(document.getElementById("cost-" + p.id).value);
      costs[p.id] = isNaN(v) || v <= 0 ? p.default_cost_per_100 : v;
    });
    return {
      siteName: document.getElementById("site-name").value.trim() || "Unnamed site",
      jurisdiction: document.getElementById("jurisdiction").value,
      universalCohortSuitable: document.getElementById("cohort-universal").checked,
      anxietyCohortSuitable: document.getElementById("cohort-anxiety").checked,
      safeguardingApproved: document.getElementById("safeguarding").checked,
      trainedFacilitatorAvailable: document.getElementById("facilitator").checked,
      reliableDigitalAccess: document.getElementById("digital").checked,
      parentProgramCapacity: document.getElementById("parent-capacity").checked,
      capParentInvolvement: document.getElementById("cap-parent").checked,
      timetableWeeks: num("timetable-weeks", 0),
      staffHoursPerWeek: num("staff-hours", 0),
      referralFirstContactDays: num("referral-days", 10),
      costs
    };
  }

  function readPulse() {
    const n = num("pulse-n", 0);
    const shares = {};
    let any = false;
    config.packages.forEach((p) => {
      const raw = document.getElementById("pulse-" + p.id).value;
      if (raw !== "") {
        shares[p.id] = Number(raw) / 100;
        any = true;
      } else {
        shares[p.id] = null;
      }
    });
    const block = any && n > 0 ? { n, shares } : null;
    // The demonstration collects one youth pulse; parent/implementer pulses
    // reuse the structure and can be added in config-driven versions.
    return { adolescent: block, parent: null, implementer: null };
  }

  function num(id, fallback) {
    const v = Number(document.getElementById(id).value);
    return isNaN(v) ? fallback : v;
  }

  /* ---------------- results rendering ---------------- */
  function renderResults(screen, ranked, weights) {
    const stamp = document.getElementById("report-stamp");
    stamp.textContent =
      `Generated ${new Date().toLocaleString("en-AU")} · engine ${config.meta.version} · ` +
      `cost weight ${weights.costWeight.toFixed(2)} · equity weight ${weights.equityWeight.toFixed(2)}`;

    // Excluded options
    const exWrap = document.getElementById("excluded-list");
    exWrap.innerHTML = "";
    if (screen.excluded.length === 0) {
      exWrap.innerHTML = "<p>No packages were excluded at the feasibility screen.</p>";
    } else {
      screen.excluded.forEach((e) => {
        const div = document.createElement("div");
        div.className = "page-alert page-alert--error";
        div.innerHTML =
          `<h3>${esc(e.pkg.label)} <span class="badge badge--excluded">Excluded</span></h3>` +
          `<ul>${e.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`;
        exWrap.appendChild(div);
      });
    }

    // Ranked feasible options
    const tbody = document.getElementById("ranked-rows");
    tbody.innerHTML = "";
    const summary = document.getElementById("shortlist-summary");

    if (ranked.length === 0) {
      summary.innerHTML =
        "<div class='page-alert page-alert--warning'><p><strong>No feasible package.</strong> " +
        "Selecting no program is a legitimate outcome when minimum conditions are unmet. " +
        "Review the exclusion reasons above to see which conditions would need to change.</p></div>";
      return;
    }

    const top = ranked.slice(0, 3).map((r) => esc(r.pkg.label)).join("; ");
    summary.innerHTML =
      `<div class="page-alert page-alert--success"><p><strong>Shortlist for the local decision group:</strong> ${top}. ` +
      "The three highest-ranked packages are presented to the authorised local group. " +
      "Youth and parent representatives vote; any override of the shortlist requires a written rationale in the decision log.</p></div>";

    ranked.forEach((r, i) => {
      const tr = document.createElement("tr");
      const c = r.commencement;
      tr.innerHTML =
        `<td><span class="badge badge--rank">${i + 1}</span></td>` +
        `<th scope="row">${esc(r.pkg.label)}<div class="result-detail">${esc(r.pkg.program)}</div></th>` +
        `<td>${probCell(r.preds.adolescent)}</td>` +
        `<td>${probCell(r.preds.parent)}</td>` +
        `<td>${probCell(r.preds.implementer)}</td>` +
        `<td>${c.point}% <span class="result-detail">(${c.lower}–${c.upper}%)</span></td>` +
        `<td>$${r.cost.toLocaleString("en-AU")}</td>` +
        `<td>${r.score.toFixed(3)}</td>`;
      tbody.appendChild(tr);

      // Explanation row
      const trx = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 8;
      td.appendChild(buildExplainer(r));
      trx.appendChild(td);
      tbody.appendChild(trx);
    });
  }

  function probCell(pred) {
    const p = pred.local.blended;
    const lo = pred.national.lower;
    const hi = pred.national.upper;
    const pulseNote = pred.local.used
      ? `<div class="result-detail">local pulse weight ${pred.local.weight}</div>`
      : "";
    return (
      `<div class="prob-bar" role="img" aria-label="Predicted probability ${(p * 100).toFixed(0)} per cent, national 95 per cent range ${(lo * 100).toFixed(0)} to ${(hi * 100).toFixed(0)} per cent">` +
      `<span class="prob-bar__range" style="left:${lo * 100}%; width:${(hi - lo) * 100}%"></span>` +
      `<span class="prob-bar__fill" style="width:${p * 100}%"></span></div>` +
      `<span>${(p * 100).toFixed(0)}%</span> <span class="result-detail">(${(lo * 100).toFixed(0)}–${(hi * 100).toFixed(0)}%)</span>` +
      pulseNote
    );
  }

  function buildExplainer(r) {
    const det = document.createElement("details");
    det.className = "explain";
    const flags = r.equityFlags.length
      ? `<p><strong>Equity flags:</strong></p><ul>${r.equityFlags
          .map((f) => `<li><span class="badge badge--flag">Flag</span> ${esc(f)}</li>`)
          .join("")}</ul>`
      : "<p><strong>Equity flags:</strong> none raised for this package.</p>";

    const terms = r.preds.adolescent.national.terms
      .map((t) => `<li>${esc(t.label)}: <strong>${t.value >= 0 ? "+" : ""}${t.value.toFixed(2)}</strong></li>`)
      .join("");

    det.innerHTML =
      `<summary>How this ranking was calculated for ${esc(r.pkg.label)}</summary>` +
      `<p>${esc(r.pkg.description)}</p>` +
      `<p><strong>Score</strong> = 0.45 × P(adolescent) + 0.25 × P(parent) + 0.30 × P(implementer) − cost penalty + equity bonus ` +
      `= ${r.prefComponent.toFixed(3)} − ${r.costPenalty.toFixed(3)} + ${r.equityBonus.toFixed(3)} = <strong>${r.score.toFixed(3)}</strong></p>` +
      `<p><strong>Adolescent utility components (illustrative national model):</strong></p><ul>${terms}</ul>` +
      flags +
      `<p class="result-detail">Predicted commencement uses the illustrative calibration map and will be replaced by the registered calibration before Wave 1. Uncertainty ranges are propagated from the coefficient standard errors in the configuration file.</p>`;
    return det;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (m) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]
    ));
  }

  showStep(0);
})();
