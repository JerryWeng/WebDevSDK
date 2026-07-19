# Menu SDK Take-Home — Project Context

This file is persistent context for a multi-session build. Read it at the start of
every session before doing anything else. Keep the "Architectural Decisions" section
appended to (never rewritten) as choices get made — it's the running decision log for
NOTES.md to eventually draw from.

## The Assignment

Build a system with three pieces, then package one of them as an embeddable SDK.

### 1. `backend/`
A REST API for managing restaurant menu items (fields: `id`, `name`, `price`,
`description`). Backed by SQLite (file-based, persists to disk). Full CRUD:

- `GET /menu-items`
- `GET /menu-items/:id`
- `POST /menu-items`
- `PUT /menu-items/:id`
- `DELETE /menu-items/:id`

Keep this minimal — it's not the focus of the exercise.

### 2. `menu-admin/`
A React + TypeScript app for managing the menu, reading/writing through the backend
API (no in-memory/mock state). Own styling. Handles loading and error states. Not the
focus, but should be a clean, real CRUD UI.

### 3. `restaurant-site/`
A separate, unrelated fictional restaurant website, with its own distinct styling and
codebase. No menu management built in. Exists purely as a "host" site to embed the SDK
into.

### Step 2 — the actual focus of the exercise

Repackage `menu-admin`'s functionality as an embeddable SDK, then integrate it into
`restaurant-site` so the restaurant can manage its menu from inside its own page.

Requirements for the SDK:

- Clean public integration surface (e.g. a `mount()` function taking a container
  element and config: `restaurantId`, `apiUrl`, credentials/token, theme) — host
  doesn't reach into internals.
- Sensible identity/credential handling — no hardcoded secrets in the SDK; host passes
  in a scoped token or similar.
- Graceful handling of loading states, slow networks, and failed saves.
- Two-way style isolation: SDK styles don't leak into host, host styles don't break
  SDK (likely via Shadow DOM or scoped CSS — decide and document).
- Framework-agnostic core (plain TS, no React) with a thin React-specific binding on
  top, so the core isn't welded to one framework.
- Must not break or pollute the host page (no global leaks, clean mount/unmount).
- `NOTES.md` documenting decisions, what was deliberately left out, and where AI
  helped vs. where it was overridden.
- Developer-facing docs for integrating the SDK.

## Working Agreement

- This is being built incrementally across sessions. Don't jump ahead to pieces that
  haven't been asked for yet (e.g. don't scaffold `menu-admin/` or `restaurant-site/`
  until explicitly asked).
- `backend/` and `menu-admin/` are deliberately minimal/not the focus — don't gold-plate
  them. The SDK packaging (core + React binding + isolation + docs) is where effort
  should concentrate.
- Every architectural choice of consequence should be appended to the log below, with
  a short rationale, at the time it's made.

## Repo Layout (target)

```
/
├── CLAUDE.md
├── backend/            # Express + TS + SQLite (better-sqlite3) REST API
├── menu-admin/          # React + TS CRUD UI (Vite, standalone, talks to backend/)
├── sdk/                 # embeddable SDK: framework-agnostic core + React binding
│   ├── core/
│   └── react/
├── restaurant-site/      # unrelated fictional host site (static HTML/CSS/JS, no build tool), embeds sdk/
└── NOTES.md              # decisions, deliberate omissions, AI-assist notes
```
(Exact package names/locations may evolve — update this diagram if they do.)

## Architectural Decisions

Append new entries below with a date. Don't edit past entries except to correct
factual errors — if a decision changes, add a new entry noting the change and why.

- **2026-07-16** — `backend/` scaffolded as Node + Express + TypeScript, using
  `better-sqlite3` for a file-based SQLite DB. Chosen for synchronous, simple
  query API (no async/await ceremony for a CRUD layer this small) and zero native
  daemon to run. CORS enabled globally since `menu-admin/` and `restaurant-site/`
  are separate origins from the API.
- **2026-07-16** — `menu-admin/` scaffolded with Vite (`react-ts` template) +
  React + TypeScript. Plain CSS for styling (no UI/component library), native
  `fetch` for API calls (no axios) — kept deliberately minimal per the working
  agreement. API base URL is configurable via `VITE_API_URL`, defaulting to
  `http://localhost:4000`. One small abstraction — a `useMenuItems` hook — holds
  list/loading/error state and the create/update/delete actions, since that state
  would otherwise be duplicated across components.
- **2026-07-16** — `restaurant-site/` scaffolded as a plain static HTML/CSS/vanilla-JS
  site — no build tool, no framework, no TypeScript. Deliberately the most different
  possible stack from `menu-admin/` (React+Vite+TS): it maximizes visual/codebase
  contrast between the two, and it's the strongest, most realistic proof that the
  SDK's framework-agnostic core doesn't require any particular host tooling — a plain
  `<script>`/module embed into a static page is the simplest integration target there
  is. Themed as a fictional wood-fired BBQ restaurant ("Ember & Oak"), intentionally a
  different cuisine/vibe from the Italian-leaning seed data in `backend`/`menu-admin`.
  The Menu section is static marketing copy only — no wiring to `backend/`, per the
  assignment ("no menu management built in").
- **2026-07-17** — `sdk/core` scaffolded as a standalone Vite-built TypeScript library
  (ESM output only, no bundler required on the consuming side — a plain
  `<script type="module">` can import it, which matters since `restaurant-site` has no
  build tool). No framework dependency: state lives in a small store
  (`items`/`loading`/`error`/`view`/`saving`, `subscribe`-based) and views are rendered
  with plain DOM APIs, re-rendering the current view from scratch on every state change
  rather than diffing — simplest approach for a widget that only ever renders a
  handful of rows. Isolation is done via Shadow DOM: `mount()` calls
  `container.attachShadow({ mode: "open" })` and injects the widget's own `<style>`
  inside it; `:host { all: initial }` additionally resets inherited CSS properties
  (color/font/etc.) that would otherwise still cascade through the shadow boundary.
  Styles are authored as a plain CSS string constant (`src/styles.ts`) rather than a
  bundler-specific raw-CSS import, to keep the source portable. The API client sends
  `Authorization: Bearer <token>` and a `restaurantId` query param on every request —
  `backend/` doesn't check either yet (see `NOTES.md`), but the wiring is correct now so
  enforcing it later is a backend-only change. Verified with a `dev/playground.html`
  harness (not shipped in the package) that mounts the widget next to deliberately
  hostile host CSS, as a live proof of isolation rather than just an assertion.
- **2026-07-17** — `sdk/react` scaffolded as a thin binding: one component,
  `<MenuAdminWidget config={...} />`, whose entire implementation is a `useRef`
  container + a `useEffect` that calls `sdk/core`'s `mount()`/`unmount()`. No business
  logic lives here — `config` is `sdk/core`'s own `MenuSdkConfig` type, not redefined.
  The effect depends on `config`'s primitive fields individually
  (`config.apiUrl`/`restaurantId`/`token`/`theme`), not the `config` object reference,
  so an inline object literal passed by the host doesn't cause a remount on every
  parent render. `sdk/core` is linked via `"@menu-sdk/core": "file:../core"` rather than
  introducing workspace tooling at the repo root — the rest of the repo is deliberately
  non-monorepo, and `file:` is the minimal way to make the dependency real without
  changing that. `react`/`react-dom` are peer dependencies, externalized from the Vite
  lib build so the SDK doesn't bundle a second copy of React.

  Verification deliberately used `<React.StrictMode>` in the dev harness
  (`dev/main.tsx`), which double-invokes effects in development specifically to catch
  bad cleanup — and it did: the first version of `mount()` called
  `container.attachShadow(...)` unconditionally, which throws on a container that
  already hosts a shadow tree. `unmount()` only ever cleared the shadow root's
  *content*, not the tree itself (there's no API to detach a shadow root once
  attached), so StrictMode's mount → cleanup → mount cycle on the same DOM node hit
  that throw immediately. Fixed in `sdk/core/src/index.ts` by reusing
  `container.shadowRoot` if one already exists instead of re-attaching — this makes
  `mount()` safe to call more than once on the same container generally, not just a
  StrictMode workaround. Re-verified clean after the fix: single widget render, no
  duplication, correct remount on theme change, clean unmount, full CRUD parity with
  the `sdk/core` playground.
- **2026-07-17** — SDK integrated into `restaurant-site` via `sdk/core` (not
  `sdk/react` — there's no React on this site, so the framework-agnostic core is the
  right fit). Menu management lives on a new, separate `admin.html` page, reachable via
  a "Manage Menu" link added to the existing footer nav, rather than being folded into
  the public `#menu` section — that section stays static marketing copy per the
  original scope decision. `admin.html` has its own minimal header (logo + "back to
  site" link) instead of duplicating `index.html`'s full nav and scroll-spy JS, which
  don't apply to a single-section page. The built SDK file is vendored into
  `restaurant-site/vendor/menu-sdk-core.js` (a copied build artifact, manually
  re-synced — documented in `restaurant-site/README.md`) rather than referenced via a
  relative path into `sdk/core/`, so this site stays a genuinely standalone codebase, as
  a real separately-deployed host site would be; in a real deployment this file would
  come from a CDN URL instead. The widget's interior deliberately keeps `sdk/core`'s own
  default styling rather than being re-themed to match Ember & Oak's rust/charcoal
  palette — left as the clearest demonstration of the isolation story (host page in its
  own branding, SDK content visibly independent inside it). Credentials are a hardcoded
  demo config in `admin.js` (`restaurantId`/`apiUrl` matching the seeded backend data, a
  placeholder `token`), standing in for whatever a real host's authenticated session
  would supply — see `NOTES.md`.
- **2026-07-17** — `backend/src/seed.ts` reseeded with Ember & Oak's actual BBQ menu
  (Smoked Brisket Plate, Pulled Pork Sandwich, Burnt Ends, Smoked Half Chicken, Mac &
  Cheese, Skillet Cornbread, Peach Cobbler, House-Made Lemonade), copied from
  `restaurant-site/index.html`'s static Menu section, replacing the placeholder
  Italian items (Margherita Pizza, Caesar Salad, etc.). This reverses the earlier
  2026-07-16 choice to keep `backend`/`menu-admin`'s seed data deliberately mismatched
  from `restaurant-site`'s cuisine as contrast — once `admin.html` embeds the SDK as
  Ember & Oak's actual menu-management page ("Changes here are saved directly to the
  restaurant's menu database"), showing unrelated Italian dishes there reads as broken
  rather than illustrative. `menu-admin/` now also manages the same BBQ items, since
  both it and `admin.html` read/write the same backend. `data.sqlite` was deleted and
  regenerated via `npm run seed` to pick up the change (the seed script only inserts
  when the table is empty).
- **2026-07-17** — `restaurant-site`'s public `#menu` section is now live-data, not
  static copy: a new `restaurant-site/menu.js` fetches `GET /menu-items` from the
  backend on page load and replaces the static `<ul class="menu-list">` markup with
  the current rows, so edits made through `admin.html`'s embedded SDK (or through
  `menu-admin/`) show up on the homepage. This is a plain `fetch` against the backend,
  not routed through `sdk/core` — the public page only ever reads, never edits, so it
  doesn't need the widget's mount/isolation machinery, just the same data source. This
  revises the earlier 2026-07-16 scope call ("Menu section is static marketing copy
  only — no wiring to `backend/`"); that decision was about not building menu
  *management* into the public site, which still holds — `menu.js` has no edit
  affordances. On fetch failure, the original static markup is left in place
  (`menu.js` only overwrites `.menu-list` on a successful response) rather than
  showing an error on a public marketing page.
- **2026-07-17** — Added `sdk/README.md` as the top-level developer integration guide,
  satisfying the assignment's "developer-facing docs for integrating the SDK"
  requirement. `sdk/core/README.md` and `sdk/react/README.md` already documented their
  own packages' public API and internals in depth, but there was no single starting
  point for someone deciding which package to use or wiring up their first `mount()`
  call — this fills that gap rather than duplicating the package READMEs (it links out
  to them for implementation detail). Covers: core-vs-react decision table, a quickstart
  for each, the `MenuSdkConfig` reference, the loading/error/saving states the widget
  already handles internally (so hosts know they don't need to build their own), the
  vendoring-vs-CDN story already established by `restaurant-site`, and a troubleshooting
  table. Every behavioral claim in it (loading state, inline error + retry, disabled
  buttons during saves/deletes) was checked against `sdk/core/src/render.ts` and
  `views/*.ts` before writing it, not assumed.
- **2026-07-17** — Backend now enforces token auth + restaurant scoping, closing the gap
  from the 2026-07-17 `sdk/core` entry above. New `backend/src/auth.ts`: a flat
  `TOKEN_TO_RESTAURANT` map (2 entries) plus two pure functions matching
  `validation.ts`'s existing discriminated-union idiom — no Express middleware, since
  nothing else in this codebase uses `app.use()`-style middleware beyond `cors()`/
  `express.json()`. All 5 `menu-items` handlers now scope their SQL by `restaurant_id`:
  writes (`POST`/`PUT`/`DELETE`) require a valid `Authorization: Bearer <token>` and
  derive the restaurant from the token (never from the client-supplied `restaurantId`
  query param, which would otherwise let a valid token for one restaurant write into
  another's data by just changing the query string); reads (`GET` list/`:id`) stay
  unauthenticated but scope by an optional `?restaurantId=`, defaulting to
  `"default-restaurant"` so `menu-admin`'s and `restaurant-site/menu.js`'s existing
  unscoped reads keep working unchanged. Cross-tenant `GET :id`/`PUT`/`DELETE` return 404
  rather than 403, so a request never reveals that another tenant's item exists.
  `backend/src/seed.ts` now also seeds a second restaurant (`second-restaurant`, 3
  generic fixture items — not a themed second brand) so isolation is actually provable,
  with the idempotency guard changed to be per-restaurant. `menu-admin/src/api/
  menuItems.ts` was updated to send the same demo token/restaurantId
  `restaurant-site/admin.js` already used (mirroring `sdk/core/src/api.ts`'s client) —
  required, not optional, since `menu-admin` previously sent neither and its writes would
  otherwise start failing 401; a backend bypass for tokenless requests was rejected as a
  backdoor that would undermine the point of the change. Deliberately not a real auth
  system — no accounts, no signed/expiring tokens, no session store.
- **2026-07-18** — Fixed a cross-tenant read hole in the auth scheme above: `GET
  /menu-items` and `GET /menu-items/:id` scoped purely off the client-supplied
  `?restaurantId=` query param with no reference to the `Authorization` header, so a
  valid token for `default-restaurant` could read `second-restaurant`'s full menu just
  by changing the query string — token-based scoping only applied to writes. New
  `resolveReadRestaurantId(header, queryValue)` in `backend/src/auth.ts`: if an
  `Authorization` header is present, it's validated and its token-derived restaurant
  wins outright (query param ignored), exactly mirroring how writes already ignore the
  query param in favor of the token; a missing header still falls back to the
  query-param/`"default-restaurant"` default so `restaurant-site/menu.js`'s
  unauthenticated public homepage read is unaffected. An invalid token on a read now
  returns 401 rather than silently falling back.
- **2026-07-18** — Removed `restaurantId` from `MenuSdkConfig` entirely; the token is
  now the sole thing that identifies which restaurant a `mount()` call manages. Once the
  read fix above made every authenticated request (reads and writes alike) derive its
  restaurant purely from the token, `restaurantId` no longer configured anything — it
  was computed by the host, sent on every request, and unconditionally overridden by the
  backend. Its only remaining effect was letting a mismatched id/token pair (like
  `restaurant-site/admin.js`'s old `restaurantId: "second-restaurant"` paired with the
  `default-restaurant` token — what surfaced this whole thread) silently resolve to the
  token's real restaurant instead of erroring, which was confusing rather than useful.
  Rather than add mismatch-detection error handling to preserve a field that had become
  redundant, the field was removed: `sdk/core/src/types.ts`'s `MenuSdkConfig` and
  `src/api.ts`'s `ApiClientConfig` drop it (no more `restaurantId` query param on any
  request), `sdk/react`'s `MenuAdminWidget` effect no longer depends on it, and
  `menu-admin/src/api/menuItems.ts` / `restaurant-site/admin.js` no longer set it.
  `backend/` needed no changes — `resolveReadRestaurantId`'s no-header fallback (the
  genuinely public, tokenless read path) is untouched. Rebuilt `sdk/core` and
  `sdk/react`, re-vendored the built file into `restaurant-site/vendor/menu-sdk-core.js`
  per its documented re-sync process, and updated `sdk/README.md`, `sdk/core/README.md`,
  `sdk/react/README.md`, and `restaurant-site/README.md` to match. This leaves a
  limitation: a single token can't represent "manage more than one restaurant" — a real
  multi-tenant system would need tokens to resolve to a set of authorized restaurant IDs
  rather than exactly one.
- **2026-07-18** — `menu-admin` now opens on a token sign-in screen instead of
  hardcoding the `ember-and-oak-demo-token` constant in `src/api/menuItems.ts`. This
  resolved a question about menu-admin's reason to exist: hardcoded to one restaurant
  it was effectively a developer scaffold, but listing all restaurants would violate
  tenant isolation — so it's now framed as the *hosted admin portal* (the counterpart
  to the SDK's embedded widget, à la Stripe Dashboard vs. embedded components), where
  the signed-in token determines which restaurant's menu is managed. Implementation
  kept minimal per the working agreement: every function in `api/menuItems.ts` takes
  the token as a parameter, `useMenuItems(token)` threads it through, `App` gates on a
  `token` state (`TokenLoginForm` validates the entered token with a real
  `listMenuItems` probe so a bad token errors on the sign-in form, not the list view),
  and a Sign out button switches tenants. No accounts/sessions/storage — token is
  in-memory only, refresh signs you out. Verified end-to-end in a browser: invalid
  token rejected at the form, both demo tokens show their own restaurant's items, a
  create as `second-restaurant` landed in its data only. Provenance in NOTES.md
  (user-identified problem + suggestion of multi-restaurant access, AI-suggested token
  login, user's final call).
- **2026-07-19** — Cross-surface staleness fixed via refetch-on-tab-visibility: edits
  made in one app (e.g. `menu-admin`) didn't appear on `restaurant-site`'s homepage or
  `admin.html` until a manual reload, because both fetched exactly once at load. Chosen
  over polling (wasteful, covers little extra) and SSE/WebSocket push (real-time but
  touches every codebase plus the backend — noted as a deliberate omission for
  NOTES.md); `BroadcastChannel`/`storage` events were ruled out since the apps are
  different origins. Implementation: `restaurant-site/menu.js` wraps its fetch in
  `loadMenu()` and re-calls it on `visibilitychange`→visible; `sdk/core`'s `mount()`
  adds the same listener (removed in `unmount()`) calling a new
  `store.refreshInBackground()` — a variant of `refresh()` that doesn't flip
  `loading` (which would flash "Loading menu…" over the rendered table on every tab
  switch) and keeps current items silently on failure. Guarded so it only fires from
  the list view with no load/delete in flight — a background refetch must never
  clobber a form mid-edit. This makes `sdk/core/README.md`'s "no listeners on
  `window`/`document`" claim an overstatement; amended there to name the one
  listener and its cleanup. Rebuilt `sdk/core` + `sdk/react` (react bundles core) and
  re-vendored `restaurant-site/vendor/menu-sdk-core.js`. Verified in a live browser:
  API-side edits appeared on both pages after a dispatched `visibilitychange` with no
  reload, an open edit form with typed text survived the event untouched (same DOM
  node), and a rapid double-fire caused no errors. Also added a repo `verify` skill
  (`.claude/skills/verify/SKILL.md`) capturing the build/serve/drive recipe.
