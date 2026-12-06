# Deployment, offline and distribution

## Serving it

Static files. No build step. Copy the folder to GitHub Pages, Cloudflare Pages or any web
server. `.nojekyll` is included.

**Serve over HTTPS.** The service worker, and therefore offline support and installing to a
home screen, only work over `https://` (or `http://localhost`). The tool still works
perfectly from `file://` or plain HTTP, it just has no offline cache, and registration is
skipped quietly rather than throwing.

## Offline support, and the staleness problem

Caching a tool full of phone numbers is not like caching a blog. A stale cache sends a
distressed young person to a dead line and looks confident doing it. The service worker is
built around that risk:

- The cache name carries the build version (`taya-v20` in `sw.js`)
- Every older cache is deleted on activation
- **Navigations are network first**, so a corrected number reaches people immediately and
  the cache is only used when the network genuinely fails
- Static assets are cache first, because they only change when the version changes
- The page checks for an update on every load and shows a green banner offering a reload,
  worded so the user knows why it matters

**When you deploy a change, bump `VERSION` in `sw.js`.** A test asserts the cache name is
versioned and that old caches are deleted, but nothing can detect that you forgot to
increment it. Put it in the release checklist.

The service worker never intercepts requests to external service websites. There is a test
for that, because caching or interfering with headspace or Kids Helpline would be both
wrong and a support burden that lands on them.

## Poster and QR code

`Poster and QR code` in the footer produces an A4 poster with the crisis numbers and a QR
code pointing at wherever the tool is deployed. The QR is generated from `location.href`
on the page, so it is always correct for that deployment and needs no network at print time.

The QR encoder is hand written (`js/qr.js`): byte mode, error correction level M, versions
1 to 10, covering URLs up to 213 characters. Level M tolerates roughly 15 per cent damage,
which matters for something photocopied and pinned to a corridor wall.

**Every code it produces is verified by decoding it with an independent decoder.** The
build was checked across all ten versions and at every capacity boundary, plus the actual
rendered SVG screenshotted and scanned. An unverifiable QR generator would be worse than no
QR, because a broken code fails silently and nobody reports it.

If you change the deployment URL, nothing needs updating. If you move to a URL longer than
213 characters, the poster says so rather than printing a broken code.

## Wallet card

Printed from the plan step. Roughly bank card sized, carrying 000, Kids Helpline, Lifeline,
the state line if a postcode was given, and the young person's chosen option and time. It
works with no phone and no signal, which is the point.

## Calendar reminders

The commitment step produces a real `.ics` file with a 30 minute alarm. CRLF line endings,
proper escaping of commas, semicolons and newlines, and 75 octet line folding, so it opens
in Apple Calendar, Google Calendar and Outlook rather than erroring.

The description includes what to say and the crisis numbers, so the reminder is useful on
its own if the person has lost the plan. Reminders are never scheduled in the past.

## Link monitoring

```bash
node tools/check-links.js              # fails with exit 1 if any link is dead
node tools/check-links.js --quiet      # only print failures, for CI logs
```

No dependencies. Scans every `https://` URL in the data files and the page, follows
redirects, retries with GET where a host refuses HEAD, and times out rather than hanging CI.

**Run this on a schedule, not on a calendar reminder.** Links rot silently and a young
person hitting a dead link at the moment they finally decided to ask for help will not
report it. A weekly scheduled job is the minimum.

Example GitHub Actions workflow:

```yaml
name: Link check
on:
  schedule: [{ cron: '0 20 * * 0' }]
  workflow_dispatch:
jobs:
  links:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: node tests/test.js
      - run: node tools/check-links.js
```

## Release checklist

- [ ] `node tests/test.js` passes
- [ ] `node tools/check-links.js` passes
- [ ] Open `index.html?selftest=1` and confirm PASS
- [ ] **Bump `VERSION` in `sw.js`**
- [ ] Update `VERIFIED_ON` in `js/data.services.js` if any service detail changed
- [ ] Update `updated` in `js/data.model.js`
- [ ] Print the poster once and scan the QR with an actual phone
- [ ] Load the deployed site, go offline, reload, confirm it still works

## Browser support

Modern Chrome, Safari, Firefox and Edge. Everything degrades rather than breaking:

| Feature | If unsupported |
|---|---|
| Service worker | No offline cache, tool works normally |
| localStorage | Saving is disabled with an explanation shown |
| Clipboard API | Falls back to a hidden textarea and `execCommand` |
| `crypto.randomUUID` | Falls back to `getRandomValues`, then to a timestamp |
| Download attribute | The plan can still be printed and copied |

**Not yet tested on older Android WebView**, which matters for this demographic because
cheaper and older handsets are common. That belongs in the pre-launch checklist.
