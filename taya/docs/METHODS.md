# The personalisation engine

## The question this has to answer

If the young person simply tells the website what they want, why does the national discrete
choice experiment matter?

A single tap per question is thin evidence. It gives the direction of a preference and
almost nothing else: not how strongly it is held, not how it trades against the others, and
nothing at all about the questions the person skipped. The national study supplies all
three. TAYA now shows that chain on screen rather than implying it.

## The chain

```
National DCE estimates
  -> preference heterogeneity (latent classes or random coefficients)
    -> this person's answers
      -> personalised preference profile
        -> utilities for alternative pathway configurations
          -> preference-fit probabilities
            -> map feasible configurations onto real services
```

The interface renders the middle of that as three steps a 13 year old can read:

**National study -> Your answers -> Your profile**

with a table showing, line by line, what most young people picked, what this person picked,
and which of the two each line came from.

## What is implemented now, and what replaces it

`js/prior.js` holds, for every attribute and separately for youth and parents: the modal
preference, the share choosing it, and a relative weight. These are **illustrative
placeholders** and the interface says so on the same screen.

Combination is a shrinkage weight, deliberately simple and inspectable:

- **Answered attribute:** the person's own reading dominates, at 0.85, with 0.15 retained
  from the population weight so one tap is not treated as a complete measurement.
- **Skipped attribute:** falls back to the national modal preference at 0.6 of the
  population weight, and is labelled **from the study** rather than presented as a choice
  the person made.

This is a stand-in for a posterior, not a posterior. When Study 2 reports, `NATIONAL` is
replaced by estimated class probabilities or individual-level draws from a mixed logit, and
`blend()` becomes a proper posterior update. **The interface does not change**, because it
already reads its structure from the data rather than hard-coding it. That was the point of
building it this way now.

## Why the starting point matters

Before this change, an unanswered attribute used an arbitrary default chosen by the
developer. That was invisible and unjustifiable. It now uses what young Australians told the
study, which is both defensible and the honest answer to "what would you recommend to
someone you know nothing about".

## Confidence

Reported as answered-out-of-total with a plain label, capped at 85 per cent. A handful of
taps is never a complete measurement and the interface should not imply otherwise.

## Distinctiveness

Where somebody's answer differs from the population modal preference on an attribute they
rated highly, the tool says so: *you are unusual on this, which is completely legitimate, it
just means fewer services are built around it, so it may take an extra call.*

That is genuinely useful navigation information and it falls straight out of having a
population prior. Without the DCE there is nothing to be unusual relative to.

---

# Reading a match

## Why the percentage was demoted

A 13 year old who sees 87% reads it as a measurement. It is a weighted sum over documented
service characteristics computed from illustrative coefficients, and it moves several points
because one service publishes something another does not.

The headline is now countable:

```
Very strong preference fit
3 of 3 things that matter to you are matched
  Getting started quickly    matched
  How I first make contact   matched
  Same person each time      matched
```

The count runs over the things **this person rated as important**, not over all ten, because
"9 of 10 matched" is meaningless when six were things they said they did not care about.

The number survives underneath as *research model detail*, because the health economic
modelling needs it and commissioners read it. What changed is which one is seen first.

## Three separate dimensions

| Dimension | Question | Where it comes from |
|---|---|---|
| Preference fit | Does this match what you want? | The choice model |
| Can you actually get it | Age, area, referral, intake, cost certainty | Documented access conditions |
| How much is known | How many characteristics does this service publish? | Completeness of the record |

These are never merged. A service with three documented attributes can outscore one with ten
purely by having less to fail on, so completeness is displayed rather than buried.

## Unknown is not failure

An unpublished characteristic is shown as **not published, ask them** and excluded from the
score. It is never scored as a miss, because that would penalise a service for being
reticent rather than for being unsuitable.

---

# Implausible combinations

Somebody can ask for a free psychologist, in person, within three days, with the same
practitioner every time. Each part is reasonable. Together they describe something that does
not exist in Australia, and returning a ranked list anyway sets a young person up to be
turned down four times.

`js/fit.js` holds a small set of documented tensions. Each names the conflict, explains
**what usually gives first**, and offers a single-attribute relaxation the person can accept
or ignore.

A tension only fires when the person actually chose every part of it. Flagging a combination
built from untouched defaults would be telling somebody off for something the tool decided.

---

# Uncertainty on the commissioner side

Monte Carlo over the coefficients: draw a coefficient vector, recompute the chain, repeat,
report the 2.5th and 97.5th percentiles. 400 draws, Box-Muller normals.

Two disclosures sit under every interval:

1. **The coefficients are illustrative.** There is no estimated covariance matrix, so a
   single illustrative standard error is applied to every parameter. The width demonstrates
   the method; it is not a finding.

2. **Stated preference is not observed uptake.** A 2024 systematic review of DCEs found
   reasonable but highly variable predictive accuracy across contexts. Outputs are labelled
   *preference-based acceptance* throughout, never predicted demand.

**Study 2 to Study 3.** Study 2 estimates stated preferences; Study 3 observes who actually
commences care. The ratio is the calibration factor. Until it exists, every figure should be
read as relative, useful for comparing configurations rather than predicting a headcount.

---

# Youth and parent concordance

Ranking by the minimum of the two scores is a safe planning rule, but it is still a social
choice rule imposed by the tool, and there is no empirical basis for the lower score
defining a family's ranking.

So the interface now:

1. Shows both profiles side by side with importance for each.
2. Names the single biggest disagreement in plain words.
3. Offers three genuinely different options: strongest shared fit, closer to the young
   person, closer to the parent, each with both scores shown separately.
4. States explicitly that TAYA will not choose, because there is no rule about whose
   preference should count for more, and that what it can do is show what each choice costs
   the other person.

The minimum is retained only where a single planning number is unavoidable, on the
commissioner side, and it is labelled as the cautious rule rather than the family's answer.

A third perspective is available: **what do you think matters most to your young person?**
Comparing prediction against reality is usually where the useful conversation starts.
