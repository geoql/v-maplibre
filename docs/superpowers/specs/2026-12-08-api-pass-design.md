# API pass: only our own pages can call the mapcn-vue API

Date: 2026-12-08. Status: approved by the owner in conversation (approach A, both layers).

## Intent

The API routes of `mapcn-vue.geoql.in` exist for the example pages. Today any
client can call them, so a script can spend our upstream quotas (Google Flood
API key, Valhalla, the demo-assets key, D1 reads). The owner's words: "secure
all public routes. should be accessible only via our geoql demos, ensure
spoofing origin in cURLs is banned as well".

## Goals

- Every route under `/api/**` and `/demo-assets/**` answers only a browser that
  earned a pass on one of our pages.
- A request with forged `Origin`, `Referer` or `Sec-Fetch-Site` headers and no
  pass gets no data.
- All 116 example pages work as before for a person in a browser.
- The agent surfaces stay open and the site keeps Level 5 on isitagentready.com.

## Non-goals

- A lock on `/mcp`, `/a2a`, `/r/*`, `/.well-known/*`, `llms.txt`, `sitemap.xml`,
  `robots.txt`, OG images, Markdown negotiation, `/api/_nuxt_icon/**` (the icon
  route of `@nuxt/icon`, which every page visitor and crawler needs).
- Daily demo-wide counters in D1 (here a per-IP limit and the edge rules bound
  the cost). Add them when a quota shows the need.
- A lock on the docs site (`v-maplibre.geoql.in`): it has no API routes.

## Anti-goals

- A header check sold as security. `Origin`, `Referer` and `Sec-Fetch-Site`
  come from the client. They stay as a cheap first bar only.
- A secret or a key in the browser bundle.
- A change in what a visitor sees when everything works.

## Constraints

- The house reference is the demo pass of another project of the owner: a
  Turnstile check, a signed pass bound to the visitor, a guard before the
  routes. This design ports it; it does not invent a second pattern.
- Cloudflare Free plan on the `geoql.in` zone: 5 WAF custom rules, 1 rate
  limiting rule (by IP, 10 s window), Turnstile free with pre-clearance.
- Strict nonce CSP with no `'unsafe-eval'` on every route.
- Pages render on the Worker. A page that calls an API route while it renders
  does so in the same process, and prerender does the same at build time. No
  page does this today (the two `useFetch('/api/...')` lines in the app are
  code samples), but the guard must not break it.
- `.vue` files: 100 lines at most, no inline types, no `reactive()`.

## Approaches

|     | Approach                                                                                                             | Trade-off                                                                  |
| --- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| A   | Turnstile check, then a signed pass cookie, checked in the Worker. A WAF rule with Turnstile pre-clearance in front. | Chosen. In the repo, tested, two layers. Needs one widget and two secrets. |
| B   | WAF rule only                                                                                                        | Lives in the dashboard, hard to test, no per-route rules.                  |
| C   | Header checks and a rate limit                                                                                       | A script sends any header. Does not meet the goal.                         |

The owner chose A with both layers.

## How it works

1. **The pass.** A page runs an invisible Turnstile check (action `api-pass`)
   and posts the token to `POST /api/session`. The Worker verifies the token
   with Siteverify (success, expected hostname, expected action) and answers
   with an `HttpOnly`, `Secure`, `SameSite=Lax` cookie `__Host-api_pass`:
   `<expiry ms>.<HMAC-SHA256>` over `api-pass:<expiry>:<address>:<agent hash>`.
   It lasts 30 minutes and is valid only for the address and user agent it was
   issued to. An IPv6 address counts as its /64. A readable marker cookie
   `api_ready=1` tells the page it has one.
2. **The guard.** A server middleware runs before every route. For a guarded
   path it requires, in this order: `Sec-Fetch-Site: same-origin` (403
   `origin`), a valid pass (401 `challenge`), and the per-address limit (429
   `resting`). Refusals are never cached. Under `/api` a refusal is a
   `createError` answer with `data: { pass: <reason> }`; under `/demo-assets`
   it is a bare status, as that proxy answers today. The path the guard reads
   is `event.path`, which h3 has decoded: the same string the router reads.
3. **Calls from inside the Worker.** A Nitro `request` hook runs before any
   middleware and marks each event. It keeps the Cloudflare `Request` objects
   it has seen: the first event with a given `Request` is the request from the
   edge; a later event with the same object is a call that a handler made with
   the context of its request (`event.$fetch`), and only that one is marked
   `inner`. The guard lets a marked call through with no pass and guards every
   other event. A missing mark refuses; it never opens the API. A call made
   inside the Worker with NO context (a global `$fetch('/api/...')`, an image
   renderer that fetches a path it was given) is not marked, so it needs a
   pass. `nuxt dev` and the prerender build are not guarded.
4. **The client.** `apiFetch()` replaces `$fetch()` for our own API: it makes
   sure the visit has a pass, calls, and on a 401 `challenge` renews the pass
   once and calls again. Pages whose libraries fetch by themselves
   (`/demo-assets`) wait for the pass before the map mounts, and get a new
   pass every 25 minutes while they stay open.
5. **Bounds for a pass holder.** A pass is not trust. Each input that reaches
   a database or an upstream service has a hard bound
   (`server/utils/api-inputs.ts`): `/api/groundsource` serves only whole pages
   and keeps them in the edge cache, `/api/valhalla` limits the request size
   and the number of places, `/api/flood-forecasting` forwards only known
   endpoints and their parameters, `/api/geocode` takes plain numbers,
   `/api/trip-planner` has a fixed route. Guarded answers are
   `Cache-Control: private`.
6. **The edge layer (a later change).** After the guard works in production:
   a WAF custom rule (Managed Challenge) for `mapcn-vue.geoql.in` and paths
   under `/api/` or `/demo-assets/`, minus `/api/_nuxt_icon/` and
   `/api/session`. The Turnstile widget issues pre-clearance, so the same
   check gives the browser the `cf_clearance` cookie. The rule challenges
   `fetch` calls too, so it goes on only when pre-clearance is proven in a
   real browser. One rate limiting rule on `/api/`.
7. **The catalog.** `/api/promap` leaves `/.well-known/api-catalog` (owner's
   decision): a locked route is not an API for agents.
8. **OG images.** `ogImage.security.strict`: a runtime image request needs a
   signed URL and carries no inline HTML.

## Honest limits

- An automated real browser can sometimes pass Turnstile. The limits bound it.
- A person can copy the pass out of their own browser. It works from the same
  address and user agent, for 30 minutes at most.
- A visitor whose address changes between requests (iCloud Private Relay, some
  carrier networks) needs a new pass each time. The client gets it, at the
  cost of one Turnstile check; more than 10 in a minute shows the notice.
- A page that fetches `/demo-assets` and sleeps in a background tab for more
  than 30 minutes can lose its tiles until a reload.
- If a page reads the API while it renders, that data is in its public HTML.
  No page does this today.
- Safari older than 16.4 sends no `Sec-Fetch-Site`. It could not load the
  demo assets before; now it cannot call the API either, and the page says so.

## Builder's calls

- Cookie `SameSite=Lax`, path `/` and the `__Host-` prefix: path `/` because
  `/demo-assets` is outside `/api`; the prefix so that another site under
  `geoql.in` cannot plant a pass cookie.
- Limits: 240 API requests a minute for each address (demo assets are not
  counted: that proxy has its own limit on upstream reads); 10 pass purchases
  a minute. Workers rate-limit bindings. A missing binding refuses.
- `nuxt dev` skips the pass on the client and has no guard on the server. A
  production build under `wrangler dev` runs the whole flow with Cloudflare's
  documented Turnstile test keys.
- The site key is public and is a literal in `nuxt.config.ts`, with an
  environment override for local runs.
- A missing secret fails closed: no pass verifies, every guarded route answers 401.
- Validation uses hand-written validators with `readValidatedBody`, as the
  other routes of this app do; the app has no Zod.

## Acceptance

- `curl` with any forged header gets 401 or 403 on each guarded route, in
  production, also when the path is percent-encoded.
- A real browser gets data on every example page that calls the API.
- CI checks after each deploy: guarded routes refuse, and `/mcp`,
  `/.well-known/*`, `/r/*`, `llms.txt` and the icon route answer 200.
- A new isitagentready.com scan shows Level 5.
- securityheaders.com stays at A+.

## Left to the builder

File names, the wording of the notice a visitor sees when the check fails, and
the test layout.
