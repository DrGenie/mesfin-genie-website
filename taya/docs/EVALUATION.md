# Evaluation: study mode, measures and data

Everything needed to run TAYA in a feasibility study, and everything a HREC or a
data manager will ask for.

---

## 1. The architecture, and why it is built this way

The public tool collects **nothing**. Not "a little", not "anonymously by default".
Nothing. That promise is on the front page and it is load bearing, because it is one of
the reasons a 14 year old will answer a question about family involvement honestly.

So measurement is a separate mode:

- reached only through a study specific link
- announced by a purple banner that cannot be missed
- gated behind explicit agreement on the day
- declinable, with the full tool still working
- withdrawable at any point, which deletes the session

Outside study mode, `js/study.js` returns on its first line and attaches no listeners.
The journey files call `TAYA.track()`, which dispatches a DOM event. With no study
running, nobody is listening and nothing happens. Instrumentation therefore cannot leak
into the public tool by accident, and there is a test that fails the build if `core.js`
ever gains a `fetch`, `XMLHttpRequest` or `sendBeacon` call.

## 2. Study links

```
https://your-site/TAYA/?study=SITE01
https://your-site/TAYA/?study=SITE01&arm=A
```

`study` is the site or cohort code, capped at 24 characters. `arm` is optional and capped
at 12. Both appear in the export. Neither is validated against a list, so use codes that
mean something to your data manager and nothing to anyone else.

## 3. What is and is not recorded

**Recorded:** step reached and time on each step, which attribute levels were tapped,
which route was chosen, which panels were opened (help, what happens if you ring,
something for right now, live lookup), plan printed, copied or saved, commitment set,
instrument responses and scores.

**Never recorded:** free text of any kind, the postcode, names, anything typed.

Two safeguards. `sanitise()` truncates every string to 80 characters and every object to
20 keys before it reaches the log, so a future change cannot accidentally start logging a
paragraph. And the location event carries `{state: "NSW"}`, never the four digits. There
is a test asserting exactly that.

**One event deserves a HREC conversation:** `help_opened` records that a young person
opened the crisis panel. That is a genuine feasibility outcome, since how often the safety
layer is used is worth knowing, but it is more sensitive than the rest. It is named
explicitly in the consent text. If your HREC prefers it removed, delete the `track` call
and nothing else changes.

## 4. Event dictionary

| Event | Detail | Use |
|---|---|---|
| `consent_given` | protocol version | Denominator |
| `step_enter` | `{step, from}` | Progression and back-tracking |
| `answer` | `{attribute, level}` | Which attributes people engage with |
| `location_set` | `{state}` | Jurisdiction, never postcode |
| `route_chosen` | `{route}` | Primary process outcome |
| `plan_printed` / `plan_copied` / `plan_saved` | none | Did they take it away |
| `commitment_set` | `{field}` | Implementation intention |
| `stage_opened` / `stage_completed` / `stage_skipped` | `{stage}` | Instrument completion |
| `instrument_completed` | `{instrument, answered, of}` | Item level missingness |
| `safety_item_flagged` | `{item}` | **Monitor daily** |
| `data_exported` | `{format}` | Chain of custody |
| `session_end` | none | Duration |

Drop-off is derived from the last `step_enter` before `session_end`.

## 5. Getting the data out

**Static deployment, no backend.** `TAYAStudy.exportJson()` and `exportCsv()` produce a
file named with the first eight characters of the session id. A research assistant saves
it at the end of the session. This is the default and it needs no infrastructure.

**With a collector.** Set `TAYAStudy.config.endpoint` in `js/study.js` to your HTTPS URL.
Events are POSTed in batches of 25 and on page unload, using `sendBeacon` where available.

The contract:

```json
POST <endpoint>
Content-Type: application/json
{
  "protocol": "TAYA-FEAS-1",
  "session": "<uuid generated in the browser>",
  "site": "SITE01",
  "arm": "A",
  "events": [ { "t": 12345, "event": "answer", "detail": {"attribute":"mode","level":"Chat or messaging"} } ]
}
```

Your endpoint **must not** log IP addresses or user agents. The session id is generated
client side, is not derived from anything about the person, and is the only linkage key.
Keep the code that maps session id to participant id offline and separate, as the ethics
application will require.

**REDCap.** Export JSON per session and import, or have the endpoint write to the REDCap
API. Do not put the REDCap token in `study.js`; it is served to the browser.

## 6. The measures

`js/measures.js` holds the response scales, the administration order, the scoring, and
the citations. Scoring is fully implemented and unit tested against hand worked examples.

**Item wording for the copyrighted instruments is deliberately blank.**

The Ottawa instruments may be used at no cost and without requesting permission, provided
the reference is cited, but they remain under copyright. Rather than reproduce or, worse,
paraphrase them, each ships as empty slots with the citation and the source URL. Paste the
official wording in before use.

This also protects against a subtle failure: a paraphrased item quietly stops being the
validated instrument while still being reported as one.

`readyToUse()` returns false while items are blank, and instruments that are not ready are
never administered. So the tool runs today with only the TAYA authored items, and picks up
the rest the moment you fill them in.

| Instrument | Items | Scale | Score | Status |
|---|---|---|---|---|
| SURE test | 4 | Yes/No | Total 0 to 4, below 4 screens positive | Slots |
| DCS, low literacy | 10 | Yes / Unsure / No | 0 to 100, above 37.5 is high conflict | Slots |
| Preparation for Decision Making | 10 | 5 point | 0 to 100, higher is better prepared | Slots |
| AIM, IAM, FIM | 4 each | 5 point agreement | Mean, threshold 4 | Slots |
| System Usability Scale | 10 | 5 point agreement | 0 to 100, average 68 | Slots |
| TAYA starting point | 2 | 3 point | Descriptive | **Supplied** |
| TAYA prior help seeking | 2 | Yes/No | Descriptive | **Supplied** |
| TAYA what happened next | 2 | 3 point | Descriptive | **Supplied** |
| TAYA safety items | 3 | Yes/No | Descriptive | **Supplied** |

Citations are in `js/measures.js` and must appear in any publication.

**A note on SUS.** Ten items at the end of a session is a lot for a 12 to 15 year old who
has just done a four step journey. Consider whether a shorter usability measure fits the
design better, and whether administering the full DCS only when SURE screens positive
reduces burden without losing the outcome.

## 7. Safety monitoring

`taya-safety` asks directly whether anything in the tool upset the young person or made
them feel worse. If they answer yes, the tool immediately shows a panel acknowledging it,
offers Kids Helpline, and asks them to tell the person who gave them the link. The event
`safety_item_flagged` is logged.

**These should be reviewed daily during data collection, not at analysis.** An adverse
effect sitting unnoticed in a dataset for six weeks is the thing that ends a study.

## 8. Before the first participant

- [ ] Paste licensed item wording into `js/measures.js`, then re-run `node tests/test.js`
- [ ] Decide the position on `help_opened` with the HREC
- [ ] Complete the funding, conflict of interest, development group, clinician sign off and
      ethics number placeholders on the **How this was made and tested** page
- [ ] Confirm every service detail and update `VERIFIED_ON`
- [ ] Set `config.endpoint`, or confirm the manual export procedure with site staff
- [ ] Decide who reviews `safety_item_flagged`, and how often
- [ ] Pilot the whole flow with 3 to 5 young people before the real sample
