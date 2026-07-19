# menu-admin

React + TypeScript CRUD UI for managing restaurant menu items. Talks to `backend/`
over HTTP — no mock or in-memory data.

## Run it

Make sure `backend/` is running first (defaults to `http://localhost:4000`):

```bash
cd ../backend
npm run dev
```

Then, in this directory:

```bash
npm install
npm run dev
```

Opens on `http://localhost:5173` by default.

## Signing in

The app starts at a sign-in screen asking for a restaurant access token. The token
alone determines which restaurant's menu you manage — there is no restaurant picker,
and a token can never see or modify another restaurant's items (enforced by
`backend/`, not by this UI).

Demo tokens seeded by `backend/`:

| Token | Restaurant |
| --- | --- |
| `ember-and-oak-demo-token` | `default-restaurant` (Ember & Oak's BBQ menu) |
| `second-restaurant-demo-token` | `second-restaurant` (generic fixture items) |

The token is held in memory only — refreshing the page signs you out. Typing a token
by hand stands in for a real login flow; see `NOTES.md` at the project root.

## Configuration

The API base URL defaults to `http://localhost:4000`. To point at a different
backend, set `VITE_API_URL` (e.g. in a local `.env` file):

```
VITE_API_URL=http://localhost:4000
```

## What's here

- `src/api/menuItems.ts` — typed `fetch` wrapper for the backend's CRUD endpoints;
  every call takes the signed-in token.
- `src/features/auth/TokenLoginForm.tsx` — the sign-in screen; validates the entered
  token with a real request before proceeding.
- `src/features/menuItems/useMenuItems.ts` — hook holding list state, loading/error
  state, and create/update/delete actions.
- `src/features/menuItems/MenuItemList.tsx`, `MenuItemForm.tsx` — list view and a
  shared create/edit form.
- Plain CSS (`src/index.css`, `src/App.css`) — no UI framework.

Loading, fetch-error (with retry), and save/delete-error states are all handled
explicitly — see `NOTES.md` at the project root for the reasoning.
