---
name: verify
description: Build, launch, and drive this repo's apps to verify changes end-to-end in a browser.
---

# Verifying changes in this repo

## Build & launch

- **backend** (port 4000): `cd backend && npm run dev` (tsx watch). Check first —
  it's often already running: `curl -s http://localhost:4000/menu-items`.
  Reseed: delete `backend/data.sqlite`, `npm run seed`.
- **restaurant-site**: static files, no build. Serve with
  `cd restaurant-site && python3 -m http.server 8080`. Pages: `index.html`
  (public homepage, live menu via `menu.js`), `admin.html` (embedded SDK widget).
- **menu-admin**: `cd menu-admin && npm run dev` (Vite, port 5173). Opens on a
  token sign-in screen — use a demo token below.
- **sdk/core** and **sdk/react**: `npm run build` in each. `sdk/react` bundles
  core, so a core change means rebuilding both. After a core rebuild, re-vendor:
  `cp sdk/core/dist/menu-sdk-core.js restaurant-site/vendor/menu-sdk-core.js` —
  `admin.html` loads the vendored copy, not `sdk/core/dist`.

## Demo tokens (backend/src/auth.ts)

- `ember-and-oak-demo-token` → `default-restaurant` (the Ember & Oak data)
- `second-restaurant-demo-token` → `second-restaurant` (isolation fixtures)

Writes need `Authorization: Bearer <token>`; unauthenticated reads default to
`default-restaurant`.

## Driving it

- The SDK widget renders inside a shadow root:
  `document.querySelector("#menu-widget").shadowRoot` on `admin.html`.
- To simulate "user switches back to this tab" (visibility-based refetch), the
  active tab is already `visibilityState === "visible"`, so just
  `document.dispatchEvent(new Event("visibilitychange"))`.
- Mutate data behind a page's back with `fetch`/`curl` PUTs to
  `http://localhost:4000/menu-items/:id` using a demo token — revert your test
  edits afterward (item 1 is Smoked Brisket Plate, $25).

## Gotchas

- `/favicon.ico` 404 on restaurant-site is pre-existing noise, not a failure.
- `menu.js` deliberately leaves current markup in place on fetch failure — a
  dead backend looks like a stale menu, not an error.
