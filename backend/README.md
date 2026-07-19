# backend

Minimal REST API for restaurant menu items. Express + TypeScript, backed by a
file-based SQLite database (`better-sqlite3`). Not the focus of this project — kept
deliberately small.

## Run it

```bash
npm install
npm run dev
```

Starts the API on `http://localhost:4000` (override with `PORT=...`). The SQLite file
(`data.sqlite`) is created next to `dist/` on first run and persists between restarts.

Other scripts:

```bash
npm run build   # compile TypeScript to dist/
npm start        # run the compiled build (dist/index.js)
```

## API

Menu item shape:

```ts
{ id: number; name: string; price: number; description: string }
```

| Method | Path              | Body                              | Notes                          |
| ------ | ----------------- | ---------------------------------- | ------------------------------- |
| GET    | `/menu-items`     | —                                   | list all items                  |
| GET    | `/menu-items/:id` | —                                   | 404 if not found                |
| POST   | `/menu-items`     | `{ name, price, description? }`    | 201 + created item              |
| PUT    | `/menu-items/:id` | `{ name, price, description? }`    | 404 if not found                |
| DELETE | `/menu-items/:id` | —                                   | 204, 404 if not found            |

`name` must be a non-empty string, `price` a non-negative number, `description` is
optional and defaults to `""`. Invalid input returns `400` with `{ error: string }`.

CORS is enabled for all origins, since `menu-admin/` and `restaurant-site/` are
served from different origins than this API.
