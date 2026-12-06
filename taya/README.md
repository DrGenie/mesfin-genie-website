# TAYA V28

A static web tool that helps Australians aged 12 to 15, and the adults around them,
work out where to go for anxiety support and what to ask when they get there.

It is a research prototype. The match percentages and cost figures are simulated
planning quantities. The services, phone numbers and links are real and were checked
on 25 August 2026.

---

## If something breaks

Crisis contacts are bound before anything that could fail, every module starts inside a
wrapper so one failure cannot cascade, and there is a plain-markup crisis card that works
with no JavaScript at all. A start-up failure tells the person what still works.

## Deploying

Edit **`js/config.js`** and nothing else. To switch the report assistant from its built-in
answers to a full conversation, deploy the Worker in `worker/` and paste its URL there.
Never put an API key in that file: it is downloaded by every visitor. See `docs/ASSISTANT.md`.

## Run it

There is no build step and no dependency. Open `index.html` in a browser.

For the most reliable behaviour, serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Run the checks:

```bash
node tests/test.js         # 307 checks, no dependencies
node tools/check-links.js  # every service link still reachable
```

For a check inside a real browser, open `index.html?selftest=1` and look at the
block appended to the bottom of the page.

## Deploy

Copy the folder to GitHub Pages, Cloudflare Pages or any web server.
`.nojekyll` is included so GitHub Pages serves every file.

---

## What changed from the previous build, and why

The earlier build was a strong research artefact and a poor tool for a 13 year old.
The redesign kept the model and replaced almost everything a young person touches.

| Problem in the old build | What V16 does |
|---|---|
| No crisis pathway anywhere | A **Get help now** button fixed to the screen on every view, plus a red bar on mobile. 000, Kids Helpline, Lifeline and 13YARN, with one-tap `tel:` links |
| Ten research tabs on the front page | Three doors: young person, parent or carer, service planner. The research material moved to its own section |
| Words like concordance, endorsement, utility contribution, FTE | Every youth-facing string rewritten. A test measures the reading grade of the questions and fails above grade 9. It currently sits at grade **6.3** |
| 36 dropdowns before you saw anything | Six tap questions on the youth path, three more optional. Nothing to type |
| Nothing happened until you finished | A sticky results bar re-ranks on every tap and shows the current best fit |
| Four services, no location | Eight real routes, plus postcode to state resolution that surfaces the right state mental health line |
| No way to reach a real service | `tel:` links throughout, deep links into official finders, a printable plan with a script |
| Youth and parent averaged in one option | The averaging rule is removed from the code. A test fails the build if an averaging expression reappears |
| Desktop-shaped | Built mobile first, 48px minimum tap targets, works down to 320px |

---

## Architecture

```
index.html              every view, no framework
css/app.css             one stylesheet, design tokens at the top
js/
  data.services.js      the service directory. Edit this to maintain the tool
  data.model.js         attributes, levels, simulated coefficients, references
  icons.js              inline SVG, so the tool works with no network
  core.js               state, routing, modal, toasts, the help panel
  match.js              scoring and ranking
  lookup.js             builds searches on official finders
  youth.js              the young person's four steps
  parent.js             the parent path and the compare screen
  planner.js            uptake, staff time and cost modelling
  data.guides.js        what happens, friend path, right now, access, parent cases
  extras.js             quick exit, saving, commitment, guidance panels
  data.context.js       contexts, eSafety, First Nations and multicultural routes
  reach.js              context, remoteness and cultural pathway rendering
  config.js             the only file you edit to deploy
  home.js               My TAYA for returning users, and entry points
  assistant.js          planner report assistant, works with or without a Worker
  journey.js            progress, the single next action, transitions
  snapshot.js           support snapshot, native sharing, QR handover
  friend.js             the friend triage
  prior.js              national estimates and the personalised blend
  fit.js                feature-level fit, completeness, implausible combinations
  profile.js            importance, Stage A, movement and explanations
  adapt.js              readiness, barriers, outcomes and fallback pathways
  dynamic.js            rendering for the live profile and adaptive panels
  waiting.js            while-you-wait pathway and clinician handover
  qr.js                 hand written QR encoder, verified by independent decode
  share.js              calendar reminders, wallet card, poster
  measures.js           instruments, response scales and scoring
  study.js              study mode, consent, event logging, export
  boot.js               start-up and the in-browser self test
tests/test.js           307 checks
docs/                   research notes, maintenance, accessibility
```

Files load as plain scripts, not modules, so the tool also works when opened
straight from a USB stick with no server.

---

## What V17 added, and why

Four things were missing that would have stopped real 12 to 15 year olds using this.
See `docs/CHANGELOG.md` for the full reasoning.

- **Quick exit.** One tap to leave, and the page does not stay in the back button.
- **What actually happens if you ring.** The real barrier was never the phone number.
  It was not knowing whether you have to give your name, what happens if you go blank,
  and whether it gets back to your parents.
- **Worried about a friend.** Often how someone this age arrives here.
- **Something for right now.** For the person who is anxious at 11pm and not in crisis.

Plus: opt-in saving with a shared device warning and one tap delete, a time commitment on
the plan, interpreter and relay options, and parent guidance for the situations parents
actually ring about.

## Running it as a study

The public tool collects nothing. Evaluation runs in a separate mode:

```
https://your-site/TAYA/?study=SITE01&arm=A
```

Banner, explicit consent on the day, declinable without losing any function, withdrawable
with deletion. Silence defaults to no. Works with no backend, exporting JSON or CSV per
session; set `TAYAStudy.config.endpoint` to POST instead.

Measures, the event dictionary, the endpoint contract and the pre-launch checklist are in
`docs/EVALUATION.md`. The IPDAS mapping, including the criteria this tool deliberately does
not meet, is in `docs/IPDAS.md`.

**Before any participant sees this:** paste the licensed instrument wording into
`js/measures.js`, and complete the funding, conflict of interest, development group,
clinical sign off and ethics number placeholders on the development page.

## Context, equity and reach

Optional context (school, friends, online, family, body), self-reported remoteness, and
culturally specific pathways. The governing rule: **context never touches the preference
ranking**, so the discrete choice experiment stays estimable from step 2 alone. Extras
appear in a separate labelled block. See `docs/EQUITY.md`.

## Taking it away, and offline

A calendar reminder with an alarm, a wallet card that works with no signal, and an A4
poster with a QR code for the adults who hand this out. The QR encoder is hand written and
**verified by decoding its own output with an independent decoder**, across all ten
versions. Offline support is versioned and network first, because a stale cached phone
number is worse than no tool. See `docs/DEPLOYMENT.md`.

## What TAYA is, in one paragraph

TAYA does not decide which treatment somebody needs. It works out what kind of early support
a young person is most likely to find acceptable, identifies real services that come closest
to it, shows where compromises are needed, and helps them take the next step. For
commissioners, TAYA-STEPS translates population preferences into feasible pathway
configurations, showing how changes in access characteristics alter preference-based
acceptance, adolescent and parent concordance, workforce requirements and cost.

## Progressive disclosure

The card face carries what is needed to choose. Everything else is one tap away
behind **More about this**. Step three opens with a single summary strip rather than
a stack of panels. Measured: step three went from 21.5 screens to 4.8, and one card
from 1,701px to 358px, with nothing removed.

## One journey, one next action

The next step appears twice: in a sticky bar, and in the flow immediately after the thing it
follows from. Both come from the same object, so they cannot disagree.

## One journey, one next action

Every screen answers three things: what you told TAYA, what it did with that, and
what to do next. Progress at the top, exactly one dominant action in a sticky bar
at the bottom, and secondary actions kept secondary.

The journey runs: where you are, what matters, a transition showing your
priorities, your matches, your plan, how to get in touch, then a follow-through
loop through contacted, waiting and booked. When something fails, TAYA reranks from
what it already knows rather than starting again.

## Why the national study matters

The interface shows **National study -> Your answers -> Your profile**. Unanswered questions
fall back to what young Australians told the study, labelled as such, rather than to a
developer's default. Where somebody is unusual relative to the population, the tool says so.
See `docs/METHODS.md` for what Study 2 replaces.

## Preference fit is not availability

Step 3 has two stages. **Stage A** describes the kind of support that fits, naming no
organisation. **Stage B** shows real services, each with a preference fit score and,
separately, whether you can actually get it: age, area, referral, intake, cost certainty.

They are never merged, because a service can match somebody perfectly and still be closed.
A test bars the matching engine from referencing any access field.

## The three design decisions that matter

### 1. It never asks how bad things are

There is no screening instrument, no severity score and no symptom question.
TAYA asks what you want a service to be **like**. Deciding how unwell someone is
belongs to a person who can respond, not to a web page that cannot.

A test enforces this: any occurrence of a scoring term outside a sentence that
explicitly rules it out fails the build.

### 2. It never stores anything that goes stale

TAYA holds no waiting times, no opening hours and no "taking new clients" flags.
A wrong waiting time costs a young person an afternoon and some of their willingness
to try again.

Instead, Live Lookup builds the exact search on the official Australian finder from
the postcode and the answers, and hands the person over. Whatever they see is current.
Where a site has a documented query parameter it is used; where it does not, TAYA gives
a plain link plus the words to type, rather than inventing a parameter that would break.
A test asserts that only verified parameters are used.

The things TAYA cannot know are shown on each card as **"things TAYA cannot tell you
about this one"**, and they reappear in the plan as the questions to ask.

### 3. Youth and parent figures are never merged

Australian research finds only fair agreement between adolescents and parents about
whether care is needed. Averaging a 70 percent youth figure with a 30 percent parent
figure produces a 50 percent that describes nobody, and hides the disagreement that the
family most needs to discuss.

So: scores are computed separately, displayed side by side, and where a single planning
number is needed the planner uses the lower of the two or their product. The average
option was removed. Three tests guard this, including a source scan for averaging
expressions.

A parent cannot see the young person's answers unless the young person turns sharing on,
on their own screen. It is off by default.

---

## Maintaining the service directory

`js/data.services.js` is plain readable data. To add or change a service, edit it and
re-run `node tests/test.js`, which checks that:

- every phone number displayed matches its `tel:` link, digit for digit
- the four always-open contacts are exactly correct
- every state and territory has a working line
- every URL is https and belongs to a government or recognised national provider
- every service feature value is a real level in the model, not a typo
- every service documents every attribute, using `null` where it is genuinely unknown
- age chip labels stay short enough not to break the card layout

Set a field to `null` rather than guessing. `null` means "we do not know", and the
interface handles it properly by telling the person to ask.

**Review the directory at least every six months.** Phone numbers and age ranges are
stable; opening hours and service names are not. Update `VERIFIED_ON` when you do,
because that date is displayed to users.

---

## Accessibility

Built to WCAG 2.2 level AA. Tested, not assumed: the suite computes real contrast
ratios from the CSS tokens rather than trusting the palette.

- Body text on white: **14.6:1**
- Secondary text on white: **6.8:1**
- White on the action blue: **7.9:1**
- White on the crisis red: **7.6:1**
- Full keyboard operation, focus trapped in the modal, focus returned on close
- Tap targets at least 48px, option cards 54px
- Colour is never the only signal. The speed stripe always has a text chip beside it
- `prefers-reduced-motion` respected
- Live regions on everything that updates as you answer

---

## What this is not

- Not a diagnosis, screening test or severity score
- Not a clinical recommendation. A high percentage means a service fits stated
  preferences, nothing more
- Not a live availability system
- Not a crisis service, although it puts crisis contacts one tap from every screen

## Privacy

No server, no account, no analytics, no tracking, no cookies. Answers live in the browser
tab and are gone when it closes. The postcode is resolved to a state on the device.
