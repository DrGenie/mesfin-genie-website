# Equity, reach and context

What V19 added, what is deliberately incomplete, and what must be done before a
national deployment.

---

## 1. The design rule that governs all of this

**Context never touches the preference ranking.**

Asking what the anxiety is about could easily contaminate the ranking, which is the part
the discrete choice experiment will estimate. If a bullied young person saw eSafety climb
the ranked list, the list would no longer be a clean function of stated preferences and the
DCE would be estimating something other than what it claims.

So context adds a **visually separate block** below the ranked list, labelled with why it
appeared, with the interface stating plainly that it does not change options or match
scores. Four tests enforce this, including one that ranks the same answers with and
without context and fails on any difference in order or score.

`reach.js` may not reference `TAYAMatch`, `rank(`, `scoreFor`, `rankScore`, `st.answers`
or `coefficients`. That is a test, not a convention.

## 2. The context router

Six optional, multi-select contexts: school, friends, online, family, body, unsure. Each
adds two or three actionable extras.

**The most significant addition is eSafety**, which was entirely missing. For cyberbullying
of an under-18 in Australia, eSafety can legally direct a platform to remove content. The
copy states the two things that determine whether the advice works:

- The content must be **reported to the platform first**. eSafety will not investigate
  otherwise, so advice that omits this sends a young person to a dead end.
- It applies to **under 18s**.

Image-based abuse has its own route because it can be reported immediately without going
to the platform first, and because a 13 or 14 year old being blackmailed over an image
needs to hear that they are not the one in trouble.

## 3. Remoteness: self reported on purpose

Users pick city, regional town, or small town and remote. **This is not inferred from the
postcode**, and `reach.js` is barred by test from reading location data.

A proper Modified Monash Model or ASGS remoteness classification needs the official
postcode dataset. This build does not ship one, because an invented lookup table would be
worse than asking. A wrong MMM classification silently changes what a young person in a
rural town is shown, with nothing on screen to reveal the error.

**To add the real classification:** obtain the MMM by postcode dataset from the Department
of Health's DoctorConnect, or the ASGS Remoteness Area correspondence from the ABS, ship it
as a data file, and use it to pre-select the self report control rather than replace it.
Keep the control, so a person on the edge of a boundary can correct it.

## 4. Culturally specific pathways

**Offered, never assumed, never inferred.** Nothing about identity is derived from a
postcode or a name. A young person chooses to see these, or does not.

**Aboriginal and Torres Strait Islander:** 13YARN, the NACCHO ACCHO finder, WellMob, and
headspace. Verified against healthdirect and health.gov.au.

**Multicultural:** the Translating and Interpreting Service on 131 450, Embrace
Multicultural Mental Health's translated information database, and Health Translations.
The copy says plainly that you do not have to bring a family member to interpret, and that
for this kind of conversation it is often better if you do not.

**Cultural selections are never logged, even in study mode.** Context and remoteness are
logged, because they are needed to interpret drop-off. Identity is not study data here, and
there is a test asserting no `track` call sits in that handler.

### What this is not

This is signposting to culturally safe services. It is **not** a culturally safe tool, and
nobody should describe it as one on the strength of four links.

Before any Aboriginal or Torres Strait Islander young person is recruited:

- [ ] Aboriginal and Torres Strait Islander governance over the content, not review at the end
- [ ] Consultation with an ACCHO and with young people about the language throughout, not
      only in this section
- [ ] A decision about whether an Acknowledgement of Country belongs in the tool, made by
      the people it concerns rather than by the developers
- [ ] Consideration of whether the whole framing, which is individual and choice-based,
      fits a social and emotional wellbeing model that is family and community centred

That last point is a genuine design tension and it should be discussed, not smoothed over.

## 5. Translation: deliberately empty

`TAYAContext.locales` has English populated and nothing else. The structure is complete and
ready for paste-in.

**No machine translation, and no unreviewed translation.** An error in crisis routing sends
a frightened young person to the wrong place. A half-translated crisis card is more
dangerous than an English one, because it looks authoritative.

A test fails the build on any locale missing a string or not marked `complete`.

To add a language: professional translation, community checking with speakers of that
language in Australia, then set `status: 'complete'`.

**Priority languages** should be chosen from ABS census data on languages spoken at home for
the deployment area, not guessed. Around 22 per cent of Australians speak a language other
than English at home, so this is not a minority concern.

## 6. What is still missing

| Gap | Why it matters | Effort |
|---|---|---|
| No Easy Read version | Intellectual disability, very low literacy | Medium |
| No read-aloud | Low literacy, some neurodivergent users, vision | Small, browser speech API |
| No content for young people in out-of-home care | Different consent and different services | Medium |
| No LGBTQIA+ context, only QLife in the crisis list | A significant anxiety context for this age group | Small |
| No deaf-specific pathway beyond the relay service | Auslan interpreting exists and is not mentioned | Small |
| MMM classification not shipped | Rural users get generic advice | Small once the dataset is obtained |

The LGBTQIA+ gap is the one I would close next. QLife is in the specific-support list but
there is no context option, so a young person whose anxiety is about their gender or
sexuality has to already know to look.
