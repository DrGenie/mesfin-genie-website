# Maintenance

## Before anyone real uses this

1. Re-verify every entry in `docs/SERVICE_SOURCES.md`.
2. Update `VERIFIED_ON` in `js/data.services.js`. It is shown to users.
3. Update `updated` in `js/data.model.js`.
4. Run `node tests/test.js`. It must pass.
5. Open `index.html?selftest=1` and confirm PASS.
6. Replace the simulated coefficients before presenting any figure as a finding.

## Adding a service

Add an object to `TAYAServices.routes`. Required fields are checked by the tests:
`id, name, kind, speed, ages, cost, plain, goodFor, honest, unknown, url, actionLabel, features`.

- `speed` is `today`, `week` or `varies`. It drives the colour stripe, so it must be honest.
- `features` needs every attribute key. Use `null` for anything genuinely unknown.
  `null` is handled properly: it is excluded from the score and shown to the person
  as something to ask about. **Do not guess a value to make a card look complete.**
- `plain` is read by a 12 to 15 year old. The tests check reading grade.
- `honest` must say what the service is not. Every card has one.
- `agesChip` is the short label. Keep it under 32 characters.

## Replacing the simulated coefficients with real estimates

Replace `TAYAModel.coefficients.youth` and `.parent`. Keep the shape: an intercept plus
one table per attribute keyed by the exact level string.

Then:
- update the notice strings so nothing still claims the figures are simulated
- keep youth and parent as separate objects. Do not add a combined table
- re-run the tests, which check that every level has a coefficient for both

## Changing an attribute level

Level strings are the join key between the model and the service directory. If you
change one, the tests will fail until every service that referenced it is updated.
That is the intended behaviour, not an obstacle.

## Things that will break if you are careless

- Adding a `tel:` link that does not match its displayed number. Tested.
- Adding an external link without `rel="noopener"`. Tested.
- Reintroducing an averaging rule for youth and parent figures. Tested.
- Raising the reading level of the youth questions above grade 9. Tested.
- Using an em dash. Tested.
- Adding an inline SVG without `aria-hidden`. Tested.


## Known external link issue

`brave4you.psy.uq.edu.au` returns 403 to automated retrieval, including the link checker and
some crawlers. It appears to reject non-browser user agents rather than being down.

**Before each release, open it manually** in Chrome and Safari, on desktop and on a phone,
and if at all possible from a school network, since the tool explicitly anticipates
institutional filtering. A 403 from `tools/check-links.js` for this host alone is expected
and is not by itself a reason to hold a release. A 403 from any other host is.
