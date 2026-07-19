# @menu-sdk/core

Framework-agnostic core of the embeddable menu-management SDK. Plain TypeScript, no
React — this is the engine that `sdk/react` (and any other framework binding) wraps.

## Public API

```ts
import { mount } from "@menu-sdk/core";

const instance = mount(document.getElementById("menu-widget")!, {
  apiUrl: "https://api.example.com",
  token: "<scoped token supplied by the host, never hardcoded — alone identifies the restaurant>",
  theme: "light", // or "dark"
});

// later, to fully remove the widget and its listeners:
instance.unmount();
```

`mount(container, config)` attaches a Shadow DOM subtree to `container`, renders the
menu CRUD UI inside it, and starts loading data. Nothing is written to the host
document outside of `container` — no global styles, no global variables. The one
exception is a single `visibilitychange` listener on `document` (used to refetch the
list when the tab regains visibility), which `unmount()` removes.

## How isolation works

- `container.attachShadow({ mode: "open" })` creates an isolated DOM+CSS subtree. Style
  *rules* can't cross that boundary in either direction.
- Inherited CSS properties (`color`, `font-family`, etc.) still cascade through the
  shadow boundary by default, so `:host { all: initial }` (see `src/styles.ts`) resets
  them — the widget looks the same regardless of the host page's own styles.
- All of the widget's CSS lives in `src/styles.ts` as a plain string, injected into a
  `<style>` element inside the shadow root — it never touches the host's `<head>`.

## Architecture

- `src/api.ts` — fetch wrapper; attaches `Authorization: Bearer <token>` to every
  request. The token alone identifies the restaurant — there is no separate
  `restaurantId` sent by the SDK.
- `src/store.ts` — plain state container (items/loading/error/view/saving) with
  `subscribe`; no framework dependency.
- `src/render.ts` + `src/views/*` — vanilla DOM rendering. Every state change triggers
  a full re-render of the current view (list or form) from scratch — no diffing layer,
  deliberately, since the widget only ever renders a handful of rows.
- `src/index.ts` — `mount()`/`unmount()`, the only public entry point.

## Development

```bash
npm install
npm run dev      # opens dev/playground.html
```

The playground mounts the widget against a real running `backend/` (start it and run
`npm run seed` there first) inside a host page with deliberately hostile CSS — it's a
live check that the isolation described above actually holds, not just a claim.

```bash
npm run build     # type-check + Vite library build -> dist/menu-sdk-core.js (ESM)
```

## What's deliberately not here

- No auth/session management beyond forwarding the token the host provides — the SDK
  doesn't know or care how the host obtained it.
- No optimistic UI / offline support — every action waits for a real server response.
- No virtual DOM or diffing — see `src/render.ts` above.
