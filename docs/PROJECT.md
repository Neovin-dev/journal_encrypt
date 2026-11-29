# Journal App: Scope and Setup

## 1. What we're building

A **zero-knowledge, end-to-end encrypted journal**. Entries are encrypted in the browser
before they are sent anywhere. The server and database only ever see ciphertext, so
even someone with full database access (a leak, a curious admin) can't read them.

That's what makes this more than a CRUD app: it forces real decisions about
cryptography, authentication, key management and how to build features like search
when the server can't read the data.

### Who it's for

One person writing private daily entries, on one or more devices.

### Non-goals (for now)

- Sharing entries with other people
- Native mobile apps
- Server-side AI or analytics on entry content (these would break the zero-knowledge promise)

## 2. Goals

| # | Goal | What "done" looks like |
|---|------|------------------------|
| 1 | **Zero-knowledge encryption** | Entries are encrypted in the browser with AES-GCM; keys come from the user's passphrase and never reach the server. A threat model is written up. |
| 2 | **Solid auth** | Sign up, log in and log out with secure sessions (httpOnly cookies), login rate limiting and CSRF protection. |
| 3 | **Core journaling** | Create, read, edit and delete entries; a list view, newest first. |
| 4 | **Quality** | Input validation, consistent error handling, integration tests against a real Postgres, CI on every push. |
| 5 | **Shipped** | Deployed over HTTPS with a strict Content Security Policy and database backups. |
| 6 | **Stretch** | Search over encrypted entries, offline-first sync, tags, a streak calendar, export. |

## 3. Phases

Work through these in order. Each one should work end to end before the next one starts.
The current phase and progress live in `STATUS.md`; each phase's detailed plan lives in
`phases/`.

1. **Foundation:** repo, frontend and backend skeletons, Postgres in Docker, first migration, health-check endpoint.
2. **Frontend routing:** a hand-written client-side router (History API, link interception, params, 404 page, route guards).
3. **Auth:** users table with password hashes (Argon2id or bcrypt), sessions, protected API routes, login and signup pages.
4. **Entries (plaintext first):** CRUD API and UI, so the data flow is clear before encryption is added.
5. **Encryption:** derive a key from the passphrase, envelope encryption (a data key wrapped by the passphrase key), encrypt and decrypt entries in the browser, a recovery key.
6. **Tests and CI:** repository and API integration tests, plus a GitHub Actions workflow.
7. **Deploy:** hosting, environment variables, HTTPS, CSP, backups.
8. **Stretch:** search, offline mode, tags, export.

## 4. Tech stack

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | Vite + **vanilla TypeScript** (no framework) | Learn how the DOM, routing and rendering work underneath frameworks |
| Crypto | **WebCrypto API** (AES-GCM, PBKDF2) or Argon2id via WASM | Built into browsers and audited; never invent your own crypto |
| Backend | Node.js + **Express 5** + TypeScript (run with `tsx`) | Small and explicit, so nothing is hidden |
| Database | **PostgreSQL 17** with the raw `pg` driver (no ORM) | Learn SQL, indexes and transactions directly |
| Migrations | **dbmate** | Plain `.sql` files with up and down sections |
| Local infra | **Docker Compose** | One command to run the database |

## 5. Project structure (target)

```
journal_app/
├── CLAUDE.md               # Rules for Claude (mentor only, no code)
├── docs/                   # Project docs, kept up to date by Claude
│   ├── PROJECT.md          # Scope, goals, phases, stack, setup (this file)
│   ├── STATUS.md           # Current phase, progress, next step
│   ├── DECISIONS.md        # Decisions made and open questions
│   └── phases/             # One detailed plan per phase
├── docker-compose.yml      # Postgres for local development
├── index.html              # Vite entry
├── package.json            # Frontend
├── src/                    # Frontend source
│   ├── main.ts
│   ├── router/             # Client-side router
│   ├── pages/              # One module per page
│   ├── crypto/             # Encryption and key handling
│   └── api/                # fetch wrappers for the backend
└── backend/
    ├── package.json
    ├── db/migrations/      # dbmate SQL migrations
    └── src/
        ├── index.ts        # Express app entry
        ├── config/         # Env and database connection
        ├── repositories/   # SQL queries, one file per table
        ├── routes/         # HTTP handlers
        └── middleware/     # Auth, validation, errors
```

## 6. Setup

You'll do these steps yourself; ask Claude about any step you're unsure of.

### Prerequisites

- Node.js 22 LTS or newer
- Docker Desktop
- Git

### Step 1: Repository

Either restore the earlier history from GitHub (the four commits up to "migrations run"):

```bash
git clone https://github.com/Neovin-dev/journal_app.git .
```

or start fresh with `git init` and point it at the same remote later. Either way, keep
this `CLAUDE.md` and `docs/` folder.

### Step 2: Database

1. Write `docker-compose.yml` with a `postgres:17-alpine` service, a named volume for
   its data, and port 5432 exposed.
2. Keep credentials in a `.env` file and add `.env` to `.gitignore`.
3. Start it with `docker compose up -d` and check it with `docker compose ps`.

### Step 3: Backend

1. In `backend/`, run `npm init`, then install `express`, `pg` and `dotenv`, plus dev
   dependencies `typescript`, `tsx`, `dbmate` and the `@types/*` packages.
2. Add scripts for `dev` (watch mode), `build`, `start` and `db:migrate`.
3. Set `DATABASE_URL` in `.env`; dbmate reads it too.
4. Write the first migration: `users` and `journal_entries` (with `encrypted_content BYTEA`
   and an index on `(user_id, created_at DESC)`).
5. Add a `GET /health` route that also runs a test query against the database.

### Step 4: Frontend

1. Create a Vite vanilla-TypeScript project in the repo root.
2. Turn on strict TypeScript options.
3. Set up a Vite dev-server proxy so `/api` requests go to the backend (this avoids CORS
   in development).

### Step 5: Check it works

- `docker compose up -d`, then the backend dev script, then `npm run dev` for the frontend.
- The frontend loads, and `GET /api/health` returns OK with the database connected.

## 7. How we work

- **You write all the code.** Claude plans, asks questions, reviews your changes, explains
  concepts and keeps these docs current (see `CLAUDE.md`).
- Before starting a phase, ask Claude for its plan (it goes in `phases/`). When you're done, ask for a review.
- Commit small and often, with messages that say what changed and why.

## 8. Decisions

Decisions made so far and open questions are tracked in `DECISIONS.md`.
