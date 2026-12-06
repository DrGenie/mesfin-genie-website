# IPDAS mapping

TAYA against the International Patient Decision Aid Standards. Criteria are grouped as
qualifying, certifying and quality, following the IPDAS instrument.

Honest summary: TAYA is a **navigation aid**, not a treatment decision aid. Several IPDAS
criteria assume the user is choosing between treatments with known outcome probabilities.
TAYA helps someone choose **how to get in the door**. Where a criterion does not apply,
this document says so and explains why, rather than claiming compliance.

Status key: **Met** / **Partly** / **Not met, deliberate** / **Outstanding**

---

## Qualifying criteria

| # | Criterion | Status | Where |
|---|---|---|---|
| 1 | Describes the health condition | **Partly** | Anxiety is described in context, but there is no dedicated condition section. See gap 1 |
| 2 | Describes the decision | **Met** | Home page and step 3: which service to approach first |
| 3 | Lists the options | **Met** | Eight routes, each with what it is, cost, ages, mode |
| 4 | Describes positive features of each option | **Met** | `plain` and `goodFor` on every route |
| 5 | Describes negative features of each option | **Met** | `honest` on every route, and unknowns are listed rather than hidden |

## Certifying criteria

| # | Criterion | Status | Where |
|---|---|---|---|
| 6 | Probabilities of outcomes | **Not met, deliberate** | See gap 2 |
| 7 | Event rates in a defined group | **Not met, deliberate** | Same |
| 8 | Time period for probabilities | **Not applicable** | No probabilities presented |
| 9 | Allows comparison across options | **Met** | Route cards use identical fields; the planner compares scenarios |
| 10 | Balanced presentation | **Met** | Ranking is by fit to stated preference, not by any judgement of quality, and the tool says so |
| 11 | Funding source disclosed | **Outstanding** | Placeholder on the development page. **Must be completed** |
| 12 | Conflict of interest disclosed | **Outstanding** | Placeholder. **Must be completed** |
| 13 | Values clarification | **Met** | Step 2 elicits preferences, step 3 reflects them back under "What matters most to you" before any option is shown |

## Quality criteria

| # | Criterion | Status | Where |
|---|---|---|---|
| 14 | Development process described | **Partly** | Development page. Named group and consumer involvement **outstanding** |
| 15 | Evidence sources cited | **Met** | 20 references, `docs/SERVICE_SOURCES.md` |
| 16 | Evidence currency stated | **Met** | Verification date displayed on every page |
| 17 | Update policy stated | **Met** | Six month review, `docs/MAINTENANCE.md` |
| 18 | Readability reported | **Met** | Grade 6.3 for the questions, 4.3 for guidance, enforced by the test suite |
| 19 | Field tested with users | **Outstanding** | The point of the feasibility study |
| 20 | Field tested with clinicians | **Outstanding** | Not yet done |
| 21 | Evaluated for decision quality | **Planned** | SURE, DCS low literacy, PrepDM. See `docs/EVALUATION.md` |
| 22 | Guidance in deliberation | **Met** | Step 4 plan, questions to ask, what happens if you ring, commitment step |
| 23 | Discussion with others | **Met** | Trusted adult as step 1 of every plan; parent path; opt-in compare |

---

## Gaps, and what to do about them

### Gap 1: no dedicated description of anxiety

TAYA never explains what anxiety is, how common it is, or what treatment involves. This
was deliberate, to avoid the tool reading as a diagnostic instrument, but IPDAS qualifying
criterion 1 expects a condition description and a young person may genuinely not know what
CBT is or what happens in a psychology session.

**Recommendation:** add a short, plainly written "what this is and what help looks like"
section. Keep it descriptive, never personalised, and keep it out of the decision flow.

### Gap 2: no outcome probabilities

IPDAS criteria 6 and 7 expect the chance of outcomes for each option. TAYA does not present
any, because it is a navigation aid. It has no evidence base for telling a young person
their chance of recovery via headspace versus a GP, and inventing one would be actively
harmful.

**This is a documented departure, not an oversight,** and it is stated in the tool itself
on the development page. Any publication describing TAYA as a decision aid should say so
explicitly, and should probably describe it as a decision **support and navigation** tool
to avoid implying an IPDAS category it does not sit in.

### Gap 3: disclosures not completed

Funding, conflicts of interest, the named development group, clinical sign off, consumer and
young person involvement, and the ethics approval number are placeholders. **Criteria 11 and
12 are qualifying level for certification.** No participant should see the tool until these
are filled in.

### Gap 4: no field testing yet

Criteria 19 and 20 require testing with users and clinicians who were not involved in
development. That is what the feasibility study is for. Criterion 20, clinician testing,
is not currently in the plan and should be.

---

## Suggested framing for publication

> TAYA is a preference-based navigation and decision support tool. It was developed against
> IPDAS. It meets the qualifying criteria for describing the decision and the options, and
> the certifying criterion for values clarification. It deliberately does not present
> outcome probabilities, because it supports choice of access pathway rather than choice of
> treatment, and no probability estimates exist for the comparison it supports.
