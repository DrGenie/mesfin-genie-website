# Changelog

## V28, code health

An audit of the code rather than the interface. Three real findings.

### A module failure could stop the crisis panel working

The worst one. Every module started in a single unguarded sequence, so one
throwing an exception silently killed everything after it. I proved it by making
`reach.js` throw: **the page still looked fine, and Get help now stopped opening.**
That is the one control that has to work when nothing else does.

Now: crisis contacts are bound first and separately, before anything that could
fail. Every other module starts inside a wrapper, so a failure is contained and
logged. There is a plain-markup crisis card that needs no JavaScript at all, used
if even the dialog machinery is gone. And a start-up failure tells the person
calmly that part of the page did not load and the crisis numbers still work.

Verified: with a module deliberately broken, the crisis panel opens, the journey
works, and the person is told.

### A double binding broke focus return

Binding the crisis buttons early meant `[data-help]` had two listeners, so the
dialog opened twice and Escape returned focus to the wrong element. Caught by the
existing keyboard test. One handler per control now, with the early binder
claiming the button so the later one skips it.

### CSS had grown by appending

`body.has-action-bar` was defined eight times, `.helpbar` seven, `.nudge` six.
Most of those were legitimate breakpoint overrides, which is worth saying rather
than overclaiming: **nine selectors were genuine top-level duplicates** and are
now written once.

Four were left exactly as they were, because a media query sits between the
copies and merging them would change which rule wins. Every consolidation was
verified by capturing computed styles for twenty selectors at three viewports
before and after: **zero differences**.

### Dead code

Five functions in `dynamic.js` were superseded by the summary strip and the card
disclosure and could never run. Verified unreachable, then removed: 7.5KB, about
a fifth of the file. A test now fails if a module exports a function that does not
exist.

### New tests

Six for robustness and code health: crisis contacts bound before anything that
can fail, every module start isolated, a scriptless crisis card present, failures
reported to the person, a ceiling on duplicate selectors, and no module exporting
a function that no longer exists.

307 static checks in total, plus the runtime suites. Zero JS errors.


## V27, what was missing

### Two inaccuracies on the Evidence page

The methods section said **"answered questions count double"**. The matcher weights them
**three times**. Anybody checking the published method against the source would have found
that, and it undermines everything else on the page. Corrected, and a test now reads the
weight out of `match.js` and fails if the page states a different number.

The same section described the old rule-based matcher and barely mentioned the national
study. The personalisation chain, which is the thing that makes the discrete choice
experiment necessary rather than decorative, now has its own section: the national estimates,
the person's answers, and the combined profile, including the actual 0.85 weight and a plain
statement that this is a shrinkage weight and not a posterior.

### What a young person is allowed to do

The tool asked repeatedly how much somebody wanted their family involved, and never once told
them what they are entitled to. For a 12 to 15 year old, "can I do this without my parents"
is often the question that decides whether anything happens at all.

Six answers now: seeing a doctor alone, what the doctor can and cannot tell your parents
including the safety exception that never goes away, not having your own Medicare card, what
does and does not appear on a parent's Medicare statement, which options need nobody's
permission, and what it costs.

Sourced from Better Health Channel, Youth Law Australia, the Royal Children's Hospital,
Raising Children Network and WA Health. **Consent rules are not uniform across Australia and
there is no single national age**, so every answer states the variation and points to Youth
Law Australia, which publishes state by state. Flagged in the source for clinical and health
law review before participant testing. Parents get the same information from their side.

### My TAYA

Somebody who came back got the questionnaire again, with everything they had told the tool
still sitting on the device. There is now a returning-user panel: your next step, where you
are up to, your priorities, and the two things people actually come back for.

**"This did not work" never means starting over.** It goes straight to reporting what
happened, because the priorities are already known. Entry points (`?from=gp`, `school`,
`parent`, `friend`, `mmh`, `poster`) change the opening line only, never the options.

### The next step, where the work finishes

The sticky bar is always there, but it is chrome, and on a tall page some people never look
at it. The same action now also appears **in the flow, immediately after the thing it follows
from**: after the postcode, after the questions, after the options, after each planner and
parent section.

Defined once, rendered twice, so they cannot drift apart. A step you cannot take yet looks
different from one you can, and the planner says **"you have unapplied changes"** when a
setting has been changed but not applied.

### Optimisation

**3,217 of 3,476 DOM nodes belonged to views nobody had opened.** Parent, planner, waiting,
handover, friend and poster now build the first time somebody opens them. Start-up nodes down
37 per cent to about 2,190, DOMContentLoaded from 249 to 214ms. A failure while building a
view is caught, so nobody lands on a blank screen.

### Testing

301 static checks and 27 new runtime checks for the inline next step, alongside the existing
suites. Zero JS errors.


## V26, the assistant works, and the national study is finally visible

### The assistant is no longer a promise

It answers immediately, with no setup, from the scenario on screen. Those answers are
computed rather than generated, so they are always correct and work offline: a plain language
summary for a board paper, which setting gives the most acceptance per minute of practitioner
time, the caveats to state, why youth and parent figures stay separate, cost, and uncertainty.

Adding a Cloudflare Worker upgrades it to a real conversation. `worker/` contains deployable
code, `wrangler.toml`, and a README with the five commands. **`js/config.js` is the only file
you edit**, and it takes the Worker URL, never the key.

If the Worker fails, it falls back to the built-in explainer and says so.

### The national study, shown where it matters

The link was abstract because it lived on a later screen. It now sits **under each question**.

Before answering: *34% of young Australians picked "I want to pick at the time" in the
national study. There is no right answer, and yours is what counts here.*

After answering, it responds. Agreeing says so and notes that plenty of services are set up
for it. Differing says *you differ from most people, which is fine*, names what most picked,
and adds the practical consequence: it may take one extra call. A test fails the build if
that wording ever nudges somebody towards the majority answer.

### The journey has an end

Step four trailed off into panels. It now finishes with **You are done here** and three named
choices: contact them, show someone, keep it for later. Plus the line that matters most:
*if you are not ready, that is a fine answer.*

### The step three button was an instruction

"Choose an option below" told somebody what to do without doing anything. It is now **Take me
to the options**, which scrolls to the list and marks the first card.

### White space

A pixel scan found blank bands on every page, up to 18 per cent of the handover screen.
Mobile spacing tightened throughout: blank space down to 2 to 8 per cent and pages about 8
per cent shorter, with all 125 controls still verified reachable.

### Testing

286 static checks plus the runtime suites. Zero JS errors.


## V25, the faults you found on a phone

Every reported issue reproduced before being fixed.

### One root cause behind three reports

The search icons, the parent question marker and several others were "too big" for the same
reason: **`.icon` carried no default size**, so anywhere without a specific rule the SVG
expanded to fill its container. One of them measured **274 by 274 pixels**. A single base
size fixes all of them, and every existing rule still overrides it.

### Pressing Next left you where you were

Steps scrolled the view container, which left the masthead and the heading above the fold,
so somebody who pressed Next at the bottom of a long page still had to scroll up to find out
what had happened. Every step and tab change now goes to the top of the page, honouring a
reduced motion preference.

### Two controls were dead

**The "+1" priorities chip** looked tappable and was a plain span. It is now a button that
expands the list and collapses it again.

**Plot the frontier and the capacity frontier** did nothing because an earlier edit left a
hidden duplicate of that markup in the page. `getElementById` returned the hidden copy, so
the handlers bound to something invisible. The duplicate is gone and a test now fails the
build on any duplicate id.

### Fixed bars could cover a control

Anything in the last stretch of a page could sit under the two fixed bottom bars, because
once a page is scrolled to the end the browser cannot move it further. One of the controls
this could hide was **Call 000** on the friend page. Fixed with scroll margins and more
reserved space. **125 controls across every view at three screen sizes are now verified
reachable.**

### The waiting figure

"The average wait was 99.6 days" came from one study, one year, one set of services, and
waits vary by state and by month. It is gone from what a young person reads, replaced by an
explanation that waits vary and nobody can quote a number in advance. The figure stays on
the evidence page, cited and qualified, and a test keeps it out of the interface.

### The end of the journey had no end

The snapshot was a card and three buttons with no onward step. It now closes with a **What
to do next** panel that changes with where somebody is up to: pick an option, contact them,
or open the waiting plan.

### The planner

**Plain language inputs.** "Loaded hourly staff cost" now says what it is, where to find it,
and what happens if it is wrong: not the salary alone, include superannuation and overheads,
divide by hours actually worked, and using the bare salary rate makes costs come out 25 to
40 per cent too low. Every input has an explanation.

**An Apply button in context**, with a cue when a setting has been changed but not applied.

**Results open with an answer**, one sentence and three figures, then five collapsible
groups instead of one long column.

**Benefit, honestly.** Cost per additional young person who would find the pathway
acceptable, against a baseline, with a chart of cost against reach. It says explicitly that
this is not a cost per quality adjusted life year and that TAYA has no clinical outcomes to
build one from.

**The confusing tabs, renamed as questions:** which pathways are worth considering at all,
what can I actually staff, what can I afford as well, and a Decide tab that says what it is
for.

### The report assistant

Optional, on the Decide tab only, **off by default and shipping with no key**. A key in
client code is readable by anyone who opens the browser tools and scraped off a public site
within days, so the browser talks to a proxy you control. A Cloudflare Worker and a
pre-launch checklist are in `docs/ASSISTANT.md`.

It is deliberately **not** available anywhere a young person or parent can reach. A chat box
in a youth mental health tool invites disclosures the tool cannot safely receive and turns a
navigation aid into something resembling counselling.

### Testing

277 static checks, including thirteen new ones for these faults, plus 19 planner, 38 journey
and the rest of the runtime suites. Zero JS errors.


## V24, subtraction

Measured before changing anything. Step three was **21.5 screens tall, 2,443 words,
33 panels**, and a single service card ran to two full screens, so eight of them
were sixteen screens of scrolling. That is not a list anybody reads.

| | Before | After |
|---|---|---|
| Step 1 | 3.1 screens | 2.3 |
| Step 2 | 7.1 screens | 6.0 |
| **Step 3** | **21.5 screens, 2,443 words** | **4.8 screens, 392 words** |
| Step 4 | 9.8 screens | 3.1 |
| One card | 1,701px, 233 words | 358px, 33 words |
| Eight cards | 16.1 screens | 3.4 screens |

**Nothing was deleted.** Everything moved behind one tap, and a test asserts that
each thing the long card used to show is still reachable.

### The card became a decision

The face now carries what is needed to choose: what it is, one line saying how well
it fits and how many of your priorities are matched, cost and access badges, and one
dominant button. The checklist, the access conditions, the completeness note, the
honest limitation, the research model score and the contact links all sit behind
**More about this**, which also names anything that needs confirming.

### Eight panels became one strip

Step three opened with a priorities panel, a provenance table, a Stage A list, a
movement panel, a values card and two headings. It now opens with a single strip:
your priorities as chips, one bar showing the split between you and the study, and
what moved after your last answer.

### The study link, made visible in one line

The question was how the national study connects to the personalisation. The answer
is now a bar and a sentence on the main screen, moving every time somebody answers:

> **3 from you**, 7 from the national study.

Behind **How this works**, the chain is set out in three numbered steps: the national
study, your answers, your profile, with the line that does the work, *every question
you answer swaps one of theirs for yours*. Then the kind of support that fits, the
full line by line table, and where this person is unusual.

That is the same content as before, but it now reads as an explanation instead of a
research poster, and it is off the main screen until asked for.

### Also

Optional questions, context, remoteness, cultural pathways, the directory search,
saving and parent sharing all became native disclosures, which also means they work
with no JavaScript.

### Two regressions the tests caught

Rewriting the card lost the **information completeness** indicator and the **research
model percentage**. Both restored inside the disclosure.

Slicing out the old card also removed `renderPlan`, `questionsToAsk` and `scriptFor`,
which broke step four. Recovered from the previous package.

### Restraint tests

Five new checks exist because the tool grew panel by panel with nothing to stop it:
the card face may emit at most six blocks, step three may have at most two headings
before the first option, optional material must be behind disclosures, nothing may be
deleted rather than moved, and the panels the strip replaced must not also render.

### Testing

263 static checks, plus 38, 25, 29, 25, 15, 32, 20, 15 and 30 across the runtime
suites. Zero JS errors.


## V23, from components to a guided journey

The previous version had good parts that never became a journey. Every screen
answered "what did I just tell TAYA" and almost none answered "what did TAYA do
with it" or "what should I do next". This release is mostly about that.

### The spine

`js/journey.js` owns three things every screen now uses: **progress** (Step 3 of 4,
My matches), **one visually dominant next action** in a sticky bar in the same
place, naming what happens when you press it, and a quiet **completion state**.

Secondary actions stay secondary and are capped at two. A screen with four equal
buttons is a screen that has not answered "what now", and there is a test for it.

### The missing middle

Between answering and seeing results there is now a transition: **Got it. This is
what matters most to you**, the priority list, and one button, **Find my best
matches**. Each tap also produces a small confirmation near the control: *now your
top priority*, *moved into your top three*.

### Cards became actionable

**Choose this option** dominant, with **Why this fits me**, **Can I use it?** and
**Not for me**. Rejecting reranks immediately and reports what moved, so the person
can watch the engine work rather than read a paragraph claiming it did.

### Step four is an action tool

Plan ready state, then only the contact routes that exist for that service, then
the follow-through loop: **Found, Contacted, Waiting, Appointment booked**. Saying
you contacted them opens what happened. TAYA no longer ends at a recommendation.

### The Support Snapshot

The written handover became a card: priority bars, tags, what was tried, what got
in the way, questions to ask, and the clinical disclaimer. **Clinician view**
enlarges the text and hides navigation so the phone can simply be handed over.

Sharing uses the device share sheet, so the person picks Messages, WhatsApp or Mail
themselves and TAYA never asks for anybody's number. **Consent is item by item and
the sensitive items are off**: postcode, the parent comparison and the barriers.
There is a QR handover carrying only what was ticked.

### Other journeys

**Friend** now asks what is happening first, because the advice that helps someone
whose friend asked for help is wrong for someone who was asked to keep a secret.
Four situations, one response, one action.

**Waiting** became a checklist with progress rather than another page to read.

**Parent** is four numbered destinations ending in a shared next step, with an
invitation flow that hands the young person the tool and says plainly that they
decide whether anything of theirs is shared.

**Planner** collapsed from seven tabs to four destinations, each handing on.

### Removed

Stage A and Stage B labels from the youth interface. The six research statistics
from the homepage, which now has a hero, three steps, four doors and a privacy
line. Time-based colour coding, replaced by explicit badges, because a colour
cannot mean "today" when the tool does not know waiting times. All "predicted
uptake" and "predicted starters" language. Internal developer notes and file paths
from the public pages, which moved to the evidence page and the source.

### Bugs found

**The homepage rewrite deleted the entire youth view.** The slice ran from home to
the friend view and youth sat between them. Caught by the test asserting every id a
script targets exists. Restored and each edit re-applied with a match-count
assertion.

**An undefined variable in the transition handler** silently blocked the journey at
step 2.

**Collapsed disclosure sections are not printed**, so moving the written plan behind
a summary silently dropped it from printouts. Fixed on beforeprint.

**The transition scrolled a hidden element**, because the active class was added
after the scroll rather than before.

**The help bar sat on top of the primary action** once the action bar grew a row.
The two fixed bars now stack using a measured height.

### Testing

253 static checks, plus 39 journey, 25, 29, 25, 15, 32, 20, 15 and 30 across the
runtime suites. Zero JS errors.


## V22, making the national study indispensable and the match honest

### Two real bugs

**The wallet card printed blank.** It generated correctly but rendered 0x0, because the
print rules hid its ancestor and no `display` value on a descendant can rescue an element
inside `display:none`. It now renders into a body-level print surface, with an on-screen
preview so people can see what they will get. Verified at 325x211 with correct content.

**"I am already waiting" did nothing.** `highlight()` targeted `#waitingCallout`, an element
that never existed, so the readiness answer was recorded and silently ignored. There is now
a real callout that routes to the while-you-wait pathway. Found by a new test that checks
every id a script targets actually exists.

**The calendar button was disabled with only a tooltip**, which is a dead end on a phone. It
is now live and scrolls to the thing you need to do first.

### National estimates to a personalised profile

The reviewer question was: if the young person just tells the website what they want, why
does the DCE matter? The answer is now on screen as **National study -> Your answers -> Your
profile**, with a table showing what most young people picked, what this person picked, and
which of the two each line came from.

Unanswered attributes now fall back to the national modal preference rather than an
arbitrary developer default, and are labelled **from the study**. Confidence is reported and
capped at 85 per cent. Where somebody differs from the population on something they rated
highly, the tool says so and explains that it may take an extra call.

The combination is a simple inspectable shrinkage, not a posterior, and `docs/METHODS.md`
sets out exactly what Study 2 replaces. The interface reads its structure from the data, so
only the numbers change.

### The percentage was demoted

A 13 year old reads 87% as a measurement. The headline is now countable, over the things
that person rated important, with each shown as matched, close, not matched, or not
published. The number survives underneath as research model detail.

**Unknown is never scored as a miss**, because that penalises a service for being reticent
rather than unsuitable. **Information completeness** is now a third dimension alongside
preference fit and access, because a service with three documented attributes can outscore
one with ten purely by having less to fail on.

### Implausible combinations

Free, in person, within three days, with a psychologist and the same practitioner every
time. Each part reasonable, together non-existent in Australia. Five documented tensions now
name the conflict, say what usually gives first, and offer a single-attribute relaxation. A
tension only fires when the person chose every part of it.

### Uncertainty for commissioners

400-draw Monte Carlo over the coefficients with 95 per cent simulation intervals, plus two
disclosures: the coefficients are illustrative with no estimated covariance, and stated
preference is not observed uptake, citing the 2024 systematic review on predictive validity.
The Study 2 to Study 3 calibration path is stated.

### Concordance as a genuine choice

Pareto-style table with an interpretation column, the single biggest disagreement named in
plain words, and an explicit statement that TAYA will not choose because there is no rule
about whose preference should count for more.

### Privacy and dates, corrected

The postcode statement now distinguishes on-device processing from what leaves when somebody
opens an external service search. "No tracking" became "no analytics or behavioural tracking
and no answers sent to a TAYA server", acknowledging ordinary server access logs.

**The verification date no longer moves.** Today is dynamic; "service details last checked"
changes only when somebody actually checks. Both are shown together.

### Testing

231 static checks, plus 25 for this release and 29, 25, 15, 32, 19 and 30 across the earlier
suites. Two new structural tests: every data hook in the markup must be referenced by a
script, and every id a script targets must exist. The second caught the dead waiting
callout.


## V21, making the personalisation visible and the pathway adaptive

### Three factual corrections, verified first

**Kids Helpline for parents was wrong.** The page told parents and carers to ring 1800 55 1800
about their child. Kids Helpline's own FAQ says its focus is people aged 5 to 25 and that
callers over 25 are directed to adult services. Removed, and replaced with Medicare Mental
Health on 1800 595 212, which anyone in Australia can use.

**Better Access changed on 1 November 2025.** The old wording said a GP writes a plan
"which is what unlocks Medicare support". Medicare now only pays when the plan and referral
come from a GP at the family's MyMedicare registered practice or the young person's usual
medical practitioner, alongside a diagnosed condition and a valid referral. Corrected for
both the parent page and the young person's route card, including the useful nuance that a
headspace GP can count as the usual practitioner.

**"Almost nobody supports them while waiting" overstated the study**, which found 72.8 per
cent felt little or no support from health providers. Now worded that way.

### Personalisation you can watch happen

A live **support priorities** panel builds as you answer, showing each priority and how
important it is. Importance is derived, not asked, because asking twice doubles the burden.

Two kinds of attribute are read differently, and conflating them produces nonsense.
**Constraints** like cost and wait: choosing the tighter option means it matters, so a
family who can pay $150 correctly reads as "cost is not a limit". **Preferences** like
contact method: no tighter end exists, so the larger of two readings is used, how much you
would lose if pushed to your least preferred option, and how far your answer sits from what
most people pick. Insisting on the phone is a strong view even though most young people
prefer to type.

**Movement** now shows what the last answer did, with a **Why did this move?** panel naming
the answer responsible, what the service says in return, and what was excluded because the
service does not publish it. Movement is cached per answer so it survives the trip from
step 2 to step 3, which an earlier version consumed too early.

### Preference fit separated from whether you can actually get it

Step 3 is now explicitly two stages. **Stage A** describes the kind of support that fits,
naming no organisation, which is the part TAYA can legitimately claim to know. **Stage B**
shows real services, each with a preference fit score and, separately, a **Can you actually
get it?** block covering age, area, referral, intake and cost certainty.

These are never merged. A service can match somebody perfectly and still be closed, out of
area or need a referral, and a single blended number hides exactly the thing that stops
people. A test bars `match.js` from referencing any access field.

### When the preferred option fails

**What happened?** on the plan: contacted them, could not get through, not taking new
people, wait too long, costs too much, need a referral, do not want to phone, parent does
not agree, not ready, want another option. Each changes the pathway, excludes the failed
service, and names the trade off: what the next option keeps and what it gives up.

**Something is making this hard** sits in the masthead on every screen, with ten barriers
drawn from Australian help-seeking research. Both filter and reweight the list and always
disclose that they have, and neither ever writes to the person's stated preferences. A test
enforces that separation, and another proves stacking every barrier never empties the list.

### Readiness, not severity

Six navigation states from "I just want to understand my options" to "I tried somewhere and
it did not work out". The interface adapts. A test asserts none of the labels ask about
severity.

### Concordance as a conversation, not a minimum

Side by side priorities with importance for each side, what you agree on, what you see
differently, and then **three genuinely different options**: strongest shared fit, closer to
the young person, closer to the parent, each showing both scores separately.

Plus an optional third perspective: **what do you think matters most to your young person?**
Comparing prediction against reality is usually the most useful part, and it is where the
conversation starters come from.

### While you wait

Five stages: keep it moving, support you can use now, get ready for the appointment,
something has changed, and the wait is not working. Built around the finding that young
Australians waited a mean of 99.6 days with most reporting little or no support during it.
Includes the single most useful practical tip, asking to go on the cancellation list.

### Clinician handover

A structured summary of priorities, what the young person would rather avoid, barriers,
what they already tried, options considered, and what they want help working out. The
clinician section states plainly that TAYA has assessed no symptoms, diagnosis, severity,
risk or clinical suitability, and that the percentages are preference matches.

### Commissioner panels

Baseline against proposal with per-outcome deltas; **what changed the result**, computed by
moving one setting at a time so effects are attributable rather than confounded; an
efficiency frontier that identifies dominated configurations; a capacity frontier for the
hours actually available; and an **equity panel deliberately locked** until Study 2 reports,
because splitting illustrative coefficients by subgroup produces differences that look like
findings and are entirely artefacts.

### Dates that stop being true

The fixed verification date is now expressed relative to today, escalating from fresh to
aging to overdue, with a warning once past the review interval.

### A new attribute, and why

**Continuity**, whether you see the same person each time. It was missing, it matters to
this group, and the Kids Helpline FAQ confirms you can ask for the same counsellor again,
which makes it a checkable service feature rather than a guess. Study 1 should test it.

### Testing

207 static, 28 dynamic, 25 Tier 3, 15 Tier 2, 32 study mode, 19 feature and 30 cross
viewport checks. A real 320px overflow regression was caught and fixed.


## V20, Tier 3: follow through, distribution and offline

### A QR generator I could actually verify

Posters need a QR that works offline at print time, and no dependencies are allowed, so
`js/qr.js` is a hand written encoder: byte mode, error correction M, versions 1 to 10.

**It was wrong at first, and verification caught it.** The first version produced codes that
looked correct and scanned as nothing. Two bugs: format information placed least significant
bit first when the standard is most significant bit first, and an alignment pattern
exclusion that wrongly dropped patterns sitting on the timing rows from version 7 on.

Both were found by decoding the output with an independent decoder and diffing the matrix
against a reference implementation. The build is now verified across all ten versions and
every capacity boundary, plus the rendered SVG screenshotted and scanned. An unverifiable
QR generator would be worse than none, because a broken code fails silently.

### Calendar reminders

The plan set a time and then nothing carried it. It now produces a real `.ics` file with a
30 minute alarm, correct CRLF endings, escaping and 75 octet folding. The description
carries what to say and the crisis numbers, so the reminder stands alone if the plan is
lost. Reminders are never scheduled in the past.

### Wallet card and poster

A bank card sized print with 000, Kids Helpline, Lifeline, the state line and the chosen
option, which works with no phone and no signal. An A4 poster with the QR code for the
school wellbeing staff and GPs who actually hand this out.

### Offline, without the staleness trap

Caching a tool full of phone numbers is not like caching a blog. The service worker is
versioned, deletes old caches on activation, serves navigations network first so a
correction reaches people immediately, never touches external service sites, and tells the
user when a newer version is waiting.

Verified: loads offline from cache with all routes and crisis numbers intact.

### What therapy actually is

A 13 year old was being asked to choose between a psychologist, a counsellor and a program
with nobody explaining what any of them involve. Eight plain answers covering what anxiety
is, what happens in a session, what CBT is, how long it takes, what a mental health
treatment plan is, and that you can change clinician without explaining why.

This also closes IPDAS qualifying criterion 1, the description of the condition and options,
which `docs/IPDAS.md` had listed as a gap.

### The LGBTQIA+ gap closed

Flagged at the end of Tier 2 as the next thing worth doing. A seventh context routes to
QLife, Minus18 and its youth group directory, asking headspace for a worker who gets it,
and the case where home is not a safe place to be yourself. Worded so a young person who has
not decided on a label can still use it.

### Link monitoring

`tools/check-links.js`, no dependencies, exits non zero on a dead link. Verified against
live and deliberately broken URLs. Meant for a scheduled CI job, because links rot silently
and nobody reports a dead link they hit at their worst moment.

### Testing

171 static checks, 25 Tier 3 runtime, 15 Tier 2, 32 study mode, 19 feature, 30 DOM and
30 cross viewport. Zero JS errors. QR verified 24 of 24 by independent decode.


## V19, Tier 2: context, equity and reach

### The design rule that governs the whole tier

**Context never touches the preference ranking.** Asking what the anxiety is about could
contaminate the ranking, which is the part the discrete choice experiment will estimate.
So context adds a visually separate block below the list, labelled with why it appeared,
with the interface stating that it changes nothing about options or match scores.

Four tests enforce it, including one that ranks the same answers with and without context
and fails on any difference. `reach.js` is barred by test from referencing the match engine
at all. Runtime testing confirms order and match scores are byte-identical before and after.

### eSafety, which was entirely missing

For cyberbullying of an under-18 in Australia, eSafety can legally direct a platform to
remove content. The copy states the two things that decide whether the advice works: the
content must be reported to the platform first, and it applies to under 18s. Advice that
omits the platform-first rule sends a young person to a dead end.

Image-based abuse gets its own route, because it can be reported immediately without going
to the platform first, and because a 13 year old being blackmailed over an image needs to
hear that they are not the one in trouble.

### Context router

Six optional, multi-select contexts: school, friends, online, family, body, unsure. School
covers attendance, which is common with anxiety at this age and gets harder the longer it
runs. Family routes to 1800RESPECT without requiring the young person to have decided
anything first.

### Remoteness, self reported on purpose

City, regional, or small town and remote. **Not inferred from the postcode**, and `reach.js`
is barred by test from reading location data.

A real Modified Monash Model classification needs the official DoctorConnect dataset. This
build does not ship one, because an invented lookup table would be worse than asking: a
wrong MMM silently changes what a rural young person sees with nothing on screen to reveal
the error. `docs/EQUITY.md` sets out how to add the real dataset.

### Culturally specific pathways

Offered, never assumed, never inferred from a postcode or a name.

First Nations: 13YARN, the NACCHO ACCHO finder, WellMob, headspace. Multicultural: the
Translating and Interpreting Service, Embrace Multicultural Mental Health, Health
Translations, and the point that you do not have to bring a family member to interpret.

**Cultural selections are never logged, even in study mode.** Context and remoteness are,
because they are needed to interpret drop-off. Identity is not study data here.

This is signposting to culturally safe services. It is **not** a culturally safe tool, and
`docs/EQUITY.md` lists what Aboriginal and Torres Strait Islander governance would require
before recruiting, including a genuine design tension: an individual, choice-based framing
sits awkwardly with a social and emotional wellbeing model that is family and community
centred.

### Translation: deliberately empty

Structure complete, English only. No machine translation and no unreviewed translation,
because a half-translated crisis card is more dangerous than an English one. A test fails
the build on any incomplete locale.

### Testing

149 static checks, 15 Tier 2 runtime checks. New context copy reads at grade 5.6.


## V18, Tier 1: measurement, IPDAS and governance

Built so the tool can be evaluated at scale. Three things, plus a bug fix.

### Bug fixed first

V17 added opt-in saving but left two absolute claims on the page: "It will not keep your
answers" and "Close the tab and they are gone". Both were false once saving was on.
Accuracy is this tool's core credibility claim, so both are corrected and a test now fails
the build if either reappears.

### 1. A measurement layer that does not compromise the privacy promise

The public tool still collects nothing. Measurement is a separate mode reached only by a
study link (`?study=SITE01&arm=A`), announced by an unmissable banner, and gated behind
explicit agreement on the day.

The architecture keeps the two apart by construction. Journey files call `TAYA.track()`,
which dispatches a DOM event and does nothing else. With no study running nobody is
listening. `study.js` returns on its first line without a study parameter and attaches no
listeners. Tests fail the build if `core.js` ever gains a `fetch`, `XMLHttpRequest` or
`sendBeacon` call.

Deliberate choices:

- **Silence defaults to no.** Closing the consent dialog with the X, the backdrop or
  Escape counts as declining, not as agreeing.
- **The banner has three states**, so it never claims a decision before one is made.
- **Declining leaves the banner up**, saying nothing is recorded, so transparency continues.
- **Withdrawing deletes the session** from the browser immediately.
- **Free text can never be logged.** A sanitiser truncates every string to 80 characters
  before it reaches the log, so a future change cannot start capturing a paragraph.
- **The postcode is never logged.** The location event carries `{state: "NSW"}` and there
  is a test asserting the four digits never appear.

Works with no backend at all: sessions export as JSON or CSV. Set `config.endpoint` and the
same events POST in batches. The contract is in `docs/EVALUATION.md`.

### 2. Validated measures, with the copyright handled properly

`js/measures.js` supplies the response scales, administration order, scoring and citations
for SURE, the low literacy Decisional Conflict Scale, Preparation for Decision Making,
AIM, IAM, FIM and SUS.

**The item wording is deliberately blank.** The Ottawa instruments may be used at no cost
without permission provided the reference is cited, but they remain under copyright. Each
ships as empty slots with the citation and the source URL, for the team to paste in. This
also protects against a subtle failure: a paraphrased item quietly stops being the
validated instrument while still being reported as one. `readyToUse()` returns false while
items are blank and unready instruments are never administered, so the tool runs today on
the TAYA authored items and picks up the rest when you fill them in.

Every scoring algorithm is unit tested against hand worked examples: SUS all-threes scores
50, best pattern 100, worst 0; DCS runs 0 to 100 the right way round; PrepDM rescales
correctly; a partly answered battery scores null rather than a misleading number.

TAYA authored items are supplied in full, including **three safety items**. If a young
person says something in the tool made them feel worse, the tool says so back to them
immediately, offers Kids Helpline, and logs the flag for daily review.

### 3. IPDAS, mapped honestly

New **How this was made and tested** page covering development process, funding, conflicts
of interest, evidence currency, reading level, update policy and evaluation plan.

Step 2 is now labelled as a values clarification exercise and step 3 opens with **What
matters most to you**, reflecting the answers back before any option is shown. That was an
unmet IPDAS certifying criterion and it is also the moment a young person sees the tool was
listening.

`docs/IPDAS.md` maps every criterion, including four gaps stated plainly:

1. No description of anxiety itself, which criterion 1 expects.
2. **No outcome probabilities, deliberately.** TAYA is a navigation aid, not a treatment
   decision aid. It has no basis for a recovery probability by service and inventing one
   would be harmful. Documented in the tool, not buried.
3. Funding, conflicts, development group, clinical sign off and ethics number are
   placeholders. Criteria 11 and 12 are certifying level. **No participant should see the
   tool until these are completed.**
4. No field testing with users or clinicians yet.

### A bug this work exposed

The modal framework closed the current dialog *after* running an action handler, so any
dialog opened by a handler was dismissed the instant it appeared. It silently broke the
baseline questionnaire. Fixed by closing first and acting second, with a regression test.

### Testing

130 static, 32 study mode, 19 V17 feature, 30 DOM and 30 cross viewport checks. Zero JS
errors.


## V17, assessment of the deployed build

Assessed against the live deployment at mesfingenie.com/TAYA-STEPS-DEMO4/. The build
was serving correctly and matched the source exactly. What follows are the gaps that
assessment exposed, and what was done about them.

### What was already working

Accurate service data, honest framing, real accessibility, and a matching engine that
does not pretend to know things it cannot. None of that changed.

### The four gaps that would have stopped real 12 to 15 year olds using it

**1. No quick exit.** Every Australian service in this space has one. A young person
reading this in a shared lounge room needs one tap to be looking at something else,
and needs the back button not to bring it straight back.

Added: a **Quick exit** button in the masthead and on the mobile bar. It uses
`location.replace` so the page does not stay in history. Pressing Escape three times
also leaves, and that shortcut is ignored while a dialog is open so nobody discards
their answers by accident.

**2. Nothing explained what happens when you ring.** This was the biggest omission.
The tool assumed the barrier was not knowing the number. For an anxious 13 year old the
barrier is the call itself: do I have to say my name, what if I go blank, will they tell
my parents, will it show up on the bill.

Added: **What actually happens if you ring**, reachable from the home page, step 1 and
step 4. Eight questions with honest answers, sourced from Kids Helpline's own material.
The phone bill answer says what Kids Helpline actually says, which is that in many cases
it will not appear but they cannot promise it. A test fails the build if that answer is
ever softened into a guarantee.

**3. No path for "I am worried about a friend".** For this age group this is often how
they arrive. A 13 year old is more likely to look this up for a mate than for themselves.

Added: a fourth door and a full path. Leads with safety, gives words to use, and is
explicit that a promise to keep a safety secret is one you should not make. Five steps,
three of them with a script.

**4. Nothing to do in the next ten minutes.** Someone anxious at 11pm who is not in
crisis was routed to services that open tomorrow.

Added: **Something for right now**. Slow breathing, grounding, changing rooms, texting
one person, and ringing Kids Helpline. It opens with the caveat that these do not fix
anxiety and are not a replacement for talking to someone, because telling an anxious
young person that breathing fixes it is untrue and sets them up to feel like a failure.
A test blocks pain and shock based techniques such as ice, cold water and rubber bands.

### Further improvements

**Saving, reconsidered.** V16 treated "we keep nothing" as a pure win. It is not. A young
person who fills this in at lunch on a school computer lost everything. Saving is now
offered, off by default, with the shared device risk stated plainly and a one tap delete.
Clearing everything also wipes the device copy. It degrades safely when a browser blocks
storage, which happens in private browsing.

**A time to do it.** The plan said "then do step one" and left it there. It now asks when,
using day and time chips, and puts the answer on the printed plan. Picking a time makes
people substantially more likely to follow through. The wording is forgiving if the time
passes.

**Interpreters, relay and not speaking at all.** Translating and Interpreting Service on
131 450, National Relay Service on 133 677, and web chat for anyone who would rather not
speak. Both numbers are checked by the test suite.

**Parent guidance for the real situations.** Five collapsible panels covering "they will
not talk to me", "they do not want me to know the details", "they refuse to go", "I do not
know how worried to be", and "I am not coping either".

**Front page.** The notice was costing a phone screen, so it is condensed with the full
version one tap away, and the two actions now sit above the fold on a 390 pixel phone.

### Testing

103 static checks, 30 in a simulated DOM, 19 runtime checks of the new features, and 30
cross viewport, keyboard, print and offline checks. New guidance reads at grade 4.3.
