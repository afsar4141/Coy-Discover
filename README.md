# Coy · Discover tab

A swipe-based discovery feature built as a standalone app: React (Vite) client +
Node/Express API. Mutual-like matching is the core promise: **you never learn who
liked you unless they also liked you**.

## Run

```bash
# terminal 1: API on :4000 (needs Node >= 18)
cd server && npm install && npm start

# terminal 2: client on :5173
cd client && npm install && npm run dev
```

Open http://localhost:5173 (best in a phone-sized viewport). Swipe by dragging,
the ✕ / ♥ buttons, or ← / → keys. `cd server && npm run seed` resets the data.
`cd server && npm test` runs the backend tests (no extra dependencies).

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/feed?limit=` | Profiles not yet swiped on |
| POST | `/swipe` | Body `{ profileId, action: "like" \| "pass" }` → `{ match, profile? }` |
| GET | `/matches` | Mutual matches, newest first |

Auth (JSON; send `Authorization: Bearer <token>` where marked):

| Method | Path | Description |
| --- | --- | --- |
| POST | `/auth/signup` | `{ name, email, password, photo? }` → `201 { token, user }`. `photo` is an optional base64 image data URL; without it the UI shows a default avatar |
| POST | `/auth/login` | `{ email, password }` → `{ token, user }` |
| POST | `/auth/logout` 🔒 | Invalidates the token → `204` |
| GET | `/auth/me` 🔒 | Current user |

All routes are also available under `/api/*`. Errors: `{ "error": "message" }` with 400/404.

## Structure

```
server/src
  config/        env + constants
  data/seed.js   30 profiles; ~10 have already liked the user (server-only)
  store/         JsonFileStore (atomic writes) · MemoryStore (tests)
  services/      discoveryService: ALL business rules, no Express/fs imports
  routes/        thin HTTP layer
  middleware/    error handling
server/test      node:test unit tests for the matching rules
client/src
  api/           fetch wrapper
  features/discover/  useDiscover hook + presentational components
  components/    TabBar
```

## Design decisions

- **Privacy by construction.** "Who liked me" lives in a server-only list and is
  never serialised. Responses go through a `toPublic` whitelist, and a profile
  is returned from `/swipe` only when the like is mutual. A test asserts that
  payloads contain no like-status fields.
- **Match rule:** a match is created only when the user *likes* a profile that
  has already liked them. Passing never matches.
- **Idempotent swipes:** re-swiping returns the original outcome, with no duplicates.
- **Never reappears:** the feed is derived from the swipe log, so it holds after reloads.
- **Persistence behind an interface:** the service depends only on
  `{ state, save() }`, so moving to SQLite/Postgres replaces one file.
- **Optimistic UI with rollback:** the card leaves instantly; if the API call
  fails, it returns to the deck and an error is shown.

## Authentication

- Passwords are hashed with scrypt (Node's built-in `crypto`, per-user salt); login uses a
  constant-time compare and returns one generic error for unknown email / wrong password.
- Sessions are random 256-bit tokens; only their SHA-256 is stored, expiring after 7 days.
- Signup photos are center-cropped and shrunk in the browser, then validated server-side
  (type + size). No photo → the Home tab shows a default avatar with the user's initial.
- Discover's behaviour is unchanged: swipes are still stored for a single user and the
  `/feed`, `/swipe`, `/matches` routes are not auth-protected, as the assignment specifies.

## Possible next steps
Per-user swipes (scope swipes/matches by `req.user.id` and add `requireAuth` to the Discover router), DB (SQLite/Postgres), undo last swipe, pagination
cursor, API integration tests.
