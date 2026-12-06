# The report assistant

An assistant on the planner's **Decide** tab that helps interpret the scenario on screen.

**It already works.** With no setup it answers from the scenario, in the browser, with no
network. Adding a Cloudflare Worker upgrades it from those answers to a real conversation.

---

## Setup, about ten minutes

```bash
cd worker
npx wrangler login
npx wrangler secret put GEMINI_API_KEY      # paste your key at the prompt
npx wrangler deploy
```

Deploy prints a URL. Put it in **`js/config.js`**:

```js
assistantEndpoint: 'https://taya-assistant.your-name.workers.dev',
```

Commit and push. That is the whole change to the site.

Before deploying, open `worker/index.js` and set your site:

```js
const ALLOWED_ORIGINS = ['https://mesfingenie.com'];
```

Without it, anyone can point their page at your Worker and spend your quota.

## Where each value goes

| Value | Goes in | In git? |
|---|---|---|
| `GEMINI_API_KEY` | `wrangler secret put`, stored encrypted on Cloudflare | **Never** |
| `CLOUDFLARE_API_TOKEN` | Your shell, or GitHub Actions secrets | **Never** |
| Worker URL | `js/config.js` | Yes, it is public anyway |

The Worker URL is not a secret. It is protected by the origin allow list.

**Nothing goes in `js/config.js` except the URL.** That file is downloaded by every visitor.

Full commands, a GitHub Actions workflow and a curl test are in `worker/README.md`.

---

## Where it appears, and where it does not

**The planner only.**

Not the young person's journey, not the parent path, not the friend path, and this is a
design decision rather than a limitation to lift later.

A general purpose chat box inside a youth mental health tool invites disclosures the tool
cannot safely receive, produces answers nobody has reviewed, and turns a navigation aid into
something resembling counselling. TAYA's contribution is the preference engine. If a young
person needs something that answers back, that is Kids Helpline, staffed by people, one tap
from every screen.

## What it is told

The system prompt is in `js/assistant.js`. In summary: discuss only the scenario provided;
preference-based acceptance is not observed commencement; there are no clinical outcomes and
no cost per quality adjusted life year may be constructed; the coefficients are illustrative;
never give clinical advice; plain Australian English.

The scenario is sent as text with every request, so the model reasons about the configuration
actually on screen rather than an invented one.

## The built-in explainer

`localAnswer()` in `js/assistant.js` answers from the computed scenario without a network. It
covers a plain language summary, which setting gives the most acceptance per minute of
practitioner time, the caveats to state, why youth and parent figures are separate, cost, and
uncertainty. These are computed rather than generated, so they are always correct.

If the Worker fails, the assistant falls back to this and says so. Nothing dead ends.

## Before it is public

- [ ] `ALLOWED_ORIGINS` set to your site only
- [ ] Spend cap set in Google AI Studio
- [ ] Rate limiting on the Worker route, around 20 requests per minute per IP
- [ ] Decide whether you log prompts. This Worker logs nothing. Logging would be a data
      collection point and belongs in the ethics application.
- [ ] Read a week of output before trusting it. The system prompt is a request, not a guarantee.
