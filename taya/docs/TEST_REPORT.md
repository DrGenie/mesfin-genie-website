# Test report

Generated 25 August 2026. Re-run before any deployment.

```
node tests/test.js        85 checks, no dependencies      PASS
index.html?selftest=1      7 checks, in the browser       PASS
node tests/dom-test.js    30 checks, needs jsdom          PASS
Playwright cross-browser  30 checks                       PASS
```

## What is covered

**1. Safety critical contact details (6 checks)**
The four always-open contacts are exact. Every `tel:` link matches its displayed number
digit for digit. Every state and territory has a line, and all eight match the verified
values. Crisis numbers appear in the page markup, not only inside a script, so they
survive a JavaScript failure. At least three help triggers exist.

**2. Links (4 checks)**
Every URL is https. Every host is a government site or a recognised national provider.
Every external anchor carries `rel="noopener"`, in both the markup and the generated HTML.

**3. Model and service vocabulary (6 checks)**
Every service feature value is a real level in the model, so a typo cannot silently
create an unmatchable service. Every service documents every attribute. Every level has
coefficients for youth and parent, plain-language youth wording, and resource minutes.

**4. The no-averaging invariant (4 checks)**
The model declares it. The planner offers no average rule. No source file contains an
averaging expression. Ranking with both sides present provably uses the lower score and
provably does not equal the mean.

**5. Matching behaviour (11 checks)**
Unknown scores null, never zero. No wait satisfies any waiting-support preference.
Cheaper satisfies a higher acceptable cost. Faster satisfies a slower preference.
Answered questions outweigh untouched defaults. A young person who asks to type gets a
text-capable service first; one who asks for in person gets an in-person service first.
Every route scores within range without throwing.

**6. Postcode routing (5 checks)**
Capital cities, the ACT and NSW boundaries in both directions, regional postcodes,
and malformed input returning empty rather than a wrong state.

**7. Live Lookup (6 checks)**
Every lookup builds a valid https URL with an instruction. Search terms are encoded.
Only the one verified query parameter is used. Answers change the terms. The copyable
text includes every lookup and the staleness caveat. A missing postcode degrades to an
instruction, not a broken link.

**8. Writing quality (6 checks)**
Flesch-Kincaid grade of the youth questions must be at most 9. It currently reads at
**6.3**. Route descriptions capped at grade 11. No jargon from the previous build
survives in youth-facing text. No em dashes. Australian spelling. Every route explains
what it is not.

**9. Scope safety (6 checks)**
No symptom or severity scoring anywhere, except inside a sentence that explicitly rules
it out. The medical-advice and clinical-recommendation disclaimers are present. The
privacy question states the safety exception. No privacy option promises secrecy from
adults. Every plan starts by encouraging the young person to tell a trusted adult.

**10. Accessibility (13 checks)**
`lang="en-AU"`. A skip link targeting the main landmark. One `h1` per view. Every input
and select has a label. No button lacks accessible text. Decorative SVG is `aria-hidden`
and not focusable. The modal is a labelled dialog. Live regions on everything that
updates. Scoped table headers. Reduced motion respected. Focus always visible. Tap
targets at least 48px, option cards 54px.

**11. Colour contrast (10 checks)**
Ratios are computed from the CSS tokens rather than assumed.

| Pair | Ratio | AA needs |
|---|---|---|
| Body text on white | 14.56:1 | 4.5:1 |
| Secondary text on white | 6.84:1 | 4.5:1 |
| White on action blue | 7.86:1 | 4.5:1 |
| White on crisis red | 7.58:1 | 4.5:1 |

Also checked: secondary text on the tinted panel, white on the masthead navy, crisis red
on white, and the success and warning colours on their own tints. A separate check
confirms the speed stripe always has a text equivalent, so colour is never the only signal.

**12. Deployment (8 checks)**
Every referenced file exists. No build step and no external script or stylesheet.
`.nojekyll` present. The verification date appears in the data and on the page. Every
route has the fields the interface needs and a valid speed value. Route ids are unique.
Every icon referenced actually exists. Age chip labels stay short enough for the layout.

## Runtime checks

Rendering counts for questions, options, routes, planner controls, evidence and
references. Tapping an option sets `aria-pressed` and updates the live preview.
A postcode resolves to the right state and surfaces the right line. The options list
becomes personalised. A chat-capable service ranks first for someone who asked to type.
The plan builds with its script, its questions and its crisis fallback. The help dialog
opens with 000, Kids Helpline and the state line.

## Cross-viewport, keyboard, print and offline

No horizontal scrolling on any view at 320, 390, 768 and 1280 pixels. Keyboard reaches
interactive elements, focus moves into the help dialog, Escape closes it, and focus
returns to the trigger. The plan stays visible under print media. Going offline is
announced, and the phone numbers still work.

## Bugs this suite caught during the build

1. **A phone-only weekday service outranked chat services** for a young person who had
   explicitly asked to type. Cross-modality credit was cut from 0.5 to 0.25 and the
   phone-to-chat pairing removed. Regression test added.
2. **`history.replaceState` threw when the page was opened straight from a file**, which
   broke all navigation. That is a normal way to use this on a school computer, so the
   call is now non-fatal.
3. **The options panel was empty until step 3 was visited**, which broke printing from
   other steps. It now populates at start-up.
4. **Match percentages were shown before any question was answered.** With no answers
   there is no basis for a ranking, so the tool now orders by how quickly a person can be
   reached and says so, showing no score at all.
5. **A broken sentence** in the explanation builder, caused by cutting up wording written
   for a button. Every level now carries a purpose-written reason clause.
