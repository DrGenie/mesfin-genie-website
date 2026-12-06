# Preference-Informed Decision Tool (PIDT)

**Connected Futures Choices** — a proposed MRFF Million Minds Mental Health Research Mission project (GO8415, Stream 2).

A transparent, auditable, entirely client-side decision tool that helps schools and youth services select among clinically suitable youth mental health supports — RAP, YAM and BRAVE delivery packages — using national preference evidence, hard feasibility constraints, local preference pulses, audited costs and bounded equity weights.

> ⚠️ **Demonstration version.** All coefficients in `data/config.json` are illustrative placeholder values, clearly labelled as such in the interface. They are **not** estimates from the national discrete choice experiment and must be replaced by registered model outputs before any real site decision.

## What the tool implements (Section B6 of the application)

| Layer | Function | Where in the code |
|---|---|---|
| 1 | Feasibility screen — removes options failing clinical-purpose, safeguarding, timetable, workforce, training, digital-access, parent-capacity, equity-cap and referral constraints; reports every exclusion with its reason | `screenFeasibility()` in `assets/js/model.js` |
| 2 | National preference prediction — logit choice probabilities per stakeholder group with propagated 95% ranges | `packageUtility()` |
| 3 | Local pulse — hierarchical shrinkage `w = n / (n + k)` blending local shares with national estimates | `applyLocalPulse()` |
| 4 | Cost + bounded equity weighting → ranked, explained shortlist of three; downloadable JSON audit report and printable decision report | `rankPackages()`, `buildReport()` |

Design follows Australian Government Design System (GOLD) conventions: system font stack, 16 px base type, 1.5 line height, action colour `#00698f`, purple `#9263DE` focus rings, skip link, page alerts and callouts, WCAG 2.1 AA targets.

## Repository structure

```
.
├── index.html              Landing page — what the tool is and is not
├── tool.html               Four-step wizard (site profile → pulse → weights → results)
├── methods.html            Methods, configuration guide, privacy, accessibility statement
├── assets/
│   ├── css/gov.css         GOLD-aligned stylesheet (all design tokens at the top)
│   └── js/
│       ├── model.js        Calculation engine (pure functions; also loadable in Node for tests)
│       └── app.js          Wizard UI logic
├── data/
│   └── config.json         ALL model inputs: packages, requirements, coefficients,
│                           shrinkage constants, equity bound, commencement calibration
├── .nojekyll               Tells GitHub Pages to serve files as-is
├── LICENSE                 MIT
└── README.md               This file
```

No build step, no dependencies, no server, no data collection. Everything runs in the visitor's browser.

## Deploy to GitHub Pages (step by step)

### Option A — via the GitHub website (no command line)

1. Sign in at <https://github.com> and click **New repository**.
2. Name it (e.g. `connected-futures-pidt`), keep it **Public**, do **not** add a README (this repo already has one), click **Create repository**.
3. On the empty-repository page click **uploading an existing file**, drag **all files and folders** from this package in (keep the folder structure: `assets/`, `data/` etc.), and click **Commit changes**.
4. Go to **Settings → Pages** (left sidebar).
5. Under **Build and deployment**, set **Source** to *Deploy from a branch*, **Branch** to `main` and folder `/ (root)`, then **Save**.
6. Wait 1–2 minutes. Your tool is live at:
   `https://<your-username>.github.io/connected-futures-pidt/`

### Option B — via the command line

```bash
cd path/to/this/folder
git init
git add .
git commit -m "Initial release: PIDT demonstration v0.1.0"
git branch -M main
git remote add origin https://github.com/<your-username>/connected-futures-pidt.git
git push -u origin main
```

Then enable Pages exactly as in steps 4–6 above (Settings → Pages → Deploy from branch → `main` / root).

### Updating the live site

Any commit pushed to `main` redeploys automatically within a minute or two. The Git history doubles as the version-control audit trail required by the protocol.

## Running locally

`tool.html` loads `data/config.json` with `fetch`, which browsers block on `file://` URLs. Run a tiny local server instead:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Replacing the demonstration coefficients with real estimates

Everything the engine uses lives in `data/config.json`:

1. **Coefficients** — export part-worths and standard errors from the registered national mixed logit models into the `coefficients` block, keeping the attribute/level names (or extend them together with `model.js`).
2. **Calibration** — replace `commencement_map` with the registered calibration locked before Wave 1.
3. **Costs** — replace `default_cost_per_100` with audited micro-costing values (C25/C50/C75 → AUD).
4. **Versioning** — bump `meta.version`, update `meta.coefficient_status`, commit. The warning banners in the interface read their text from the status you set.

Adding or editing a **delivery package** is also config-only: add an object to `packages` with its `requirements` (feasibility screen) and `attributes` (preference model); the wizard's pulse and cost tables build themselves from the config.

## Quick smoke test

With Node.js installed:

```bash
node -e "
const PIDT = require('./assets/js/model.js');
const config = require('./data/config.json');
const site = {universalCohortSuitable:true, anxietyCohortSuitable:false,
  safeguardingApproved:true, trainedFacilitatorAvailable:true,
  reliableDigitalAccess:false, parentProgramCapacity:false,
  capParentInvolvement:true, timetableWeeks:11, staffHoursPerWeek:6,
  referralFirstContactDays:10, costs:{}};
const s = PIDT.screenFeasibility(site, config.packages);
const r = PIDT.rankPackages(s.feasible, site,
  {adolescent:null,parent:null,implementer:null},
  {costWeight:0.15, equityWeight:0.15}, config);
console.log('feasible:', s.feasible.map(p=>p.id));
console.log('excluded:', s.excluded.map(e=>e.pkg.id));
console.log('top:', r[0] && r[0].pkg.id, r[0] && r[0].score);
"
```

## Important boundaries (mirrored in the interface)

- The tool never issues an unexplained recommendation and never replaces professional, youth or family judgement — the top three packages go to an authorised local decision group; overrides require a written rationale.
- It does not compare clinical efficacy and does not treat RAP, YAM and BRAVE as substitutes; ranking occurs only among feasible packages serving the same clinical purpose.
- Same-day response to imminent risk, mandatory reporting and minimum fidelity are hard constraints, never preference levels. BRAVE is not crisis care.
- This is a research demonstration, not an Australian Government website and not a clinical service.

## Licence

MIT — see `LICENSE`.
