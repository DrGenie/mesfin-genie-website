# Research notes from building V16

Notes for the research team. These are things the build surfaced that are worth
carrying into attribute development and the national study.

---

## 1. The attribute set has no text-based contact option

**This is the most substantive finding from the rebuild.**

The V15 attribute for how the first contact happens had four levels: telephone,
secure video, face to face, and a choice of video or face to face.

There was no option to type.

That matters because text is how a large share of 12 to 15 year olds start a
difficult conversation, and because the alternative offered to them by default,
a phone call to a stranger, is one of the specific things phone-averse anxious
adolescents avoid. Kids Helpline itself reports web chat demand heavy enough to
produce evening queues of 40 to 50 minutes, which is not the behaviour of a
population indifferent between channels.

An attribute set that omits the modality a segment most prefers cannot detect
that preference. The coefficient on the omitted level is not small, it is absent,
and the resulting design will look better on paper than it performs.

**What V16 did:** added a fifth level, `Chat or messaging`, with simulated
coefficients that are high for young people (0.22) and near zero for parents (0.02).
The direction is a hypothesis, not a finding.

**What Study 1 should do:** carry the five level version into cognitive testing and
test explicitly whether young people distinguish chat from video, and whether parents
value it at all. If the youth and parent coefficients diverge as sharply as the
placeholder assumes, that divergence is itself a result worth reporting, because it
is exactly the kind of thing a service designed by adults would get wrong.

The planner tab makes this visible: with chat selected, the contribution bars show
youth 0.22 against parent 0.02, the widest youth to parent gap of any attribute.

---

## 2. Nine attributes is too many to ask a 13 year old

Asking nine attributes twice, with importance weights, produced 36 controls before
anything happened. The rebuild asks six on the youth path and puts three behind an
optional expander.

The three deferred attributes are steps to get started, information before choosing,
and cost. They were chosen because:

- **cost** is usually a household fact a young person does not know, and asking them
  to guess adds noise and can add shame
- **steps** and **information** are process attributes that young people have little
  prior experience of and tend to answer by proxy

This has a methodological implication. If the DCE asks adolescents to trade off
attributes they cannot meaningfully evaluate, some of the estimated preference
heterogeneity will be measurement error rather than genuine variation. Consider
testing in Study 1 whether adolescents can answer the cost attribute at all, and
whether a "do not know" response reduces noise more than it costs information.

---

## 3. Two scoring rules the matcher needed, which the model did not have

Building a working matcher surfaced two cases the attribute framework does not
currently handle.

**No wait at all.** Support while waiting is undefined for a service you can reach
immediately. Scoring it as zero penalised Kids Helpline for not offering something it
does not need. V16 treats "no wait" as satisfying any waiting support preference, and
documents the rule in `match.js`.

**Asymmetric substitution between modalities.** Being offered a video call when you
wanted to type is a mild disappointment. Being offered a phone number when you wanted
to type is the reason a lot of young people stop. During development, a generous
cross-modality credit of 0.5 let a phone-only weekday service outrank chat services
for a young person who had explicitly asked to type. The credit was cut to 0.25 and
the phone-to-chat pairing removed entirely. There is a regression test for it.

These are prototype heuristics. After Study 2 the scoring should come from the
estimated model rather than from hand-set rules, but the two cases still need an
explicit decision.

---

## 4. Weighting answered questions

The V15 approach applied stated importance weights to every attribute. V16 drops the
separate importance question, which halved the number of controls, and instead weights
an attribute three times higher when the person actually answered it.

This is a deliberate trade. It loses the ability to say "wait time matters more to me
than mode" and gains completion. Revealed attention, in the sense of which questions
someone bothered to answer, is a weaker signal than a stated weight but it is free.

Worth noting for the eye tracking work: which attributes a young person chooses to
answer when all of them are optional is itself an attention measure, and one that could
be compared against fixation data from the ordering effects study.

---

## 5. What the tool deliberately refuses to do

Recorded here because these were judgement calls, not oversights.

- **No screening instrument.** Administering GAD-7 to an unsupervised 12 to 15 year old
  and displaying a severity score is not something a static web page should do. There is
  no clinician to respond to an elevated score and no safety net if a young person reads
  a number as a verdict. The tool asks what you want from a service, never how bad
  things are.
- **No free text on the youth path.** A young person typing distress into a box that
  goes nowhere is worse than not asking. The only text field is an optional postcode.
- **No waiting time claims.** See the README.
- **No secrecy option.** The privacy attribute is about what a service shares. Every
  level states the safety exception in plain words, and a test fails the build if any
  level promises that nobody will find out.
- **Every plan starts by telling a trusted adult.** Not as a disclaimer, as step one,
  with a sentence the young person can use.

---

## 6. Suggested next steps

1. Take the five level modality attribute into Study 1 cognitive testing.
2. Test whether adolescents can answer the cost attribute meaningfully.
3. Decide the two scoring rules in section 3 explicitly rather than by default.
4. Consider whether "which optional questions were answered" is worth logging as an
   attention measure in the feasibility study.
5. Re-verify the service directory before any participant sees it, and set
   `VERIFIED_ON` accordingly. The date is shown to users, so it needs to be true.
