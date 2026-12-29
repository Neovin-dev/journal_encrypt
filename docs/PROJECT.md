# Moments: Scope and Setup

## 1. What we're building

**Moments** is a **mobile journal app with zero-knowledge, end-to-end encryption**, built **local-first**.
Entries live on the phone and work offline. They are encrypted on the device before they
are synced, so the server only stores encrypted blobs. Even someone with full database
access (a leak, a curious admin) can't read them.

### Why it's a good portfolio project

It shows three skill areas at once, each with real depth:

- **Backend / systems:** API design, SQL, auth, a sync protocol, tests.
- **Frontend / UX:** a polished React Native app that works offline.
- **Security / privacy:** end-to-end encryption, key management, a written threat model.

### Who it's for

One person writing private entries on one or more phones.

### Non-goals (for now)

- A web or desktop version (mobile only)
- Sharing entries with other people
- Server-side AI or analytics on entry content (these would break the zero-knowledge promise)

### Working style

Work happens in bursts, so every phase is small and ends in a working, committed state.
Picking up after a break means reading `STATUS.md`, not remembering where things were.

## 2. Goals

| # | Goal | What "done" looks like |
|---|------|------------------------|
| 1 | **Offline journaling** | Write, edit and delete entries on the phone with no internet. |
| 2 | **Zero-knowledge encryption** | A vault password, separate from the account password, unlocks the encryption key on the device; the server never sees either the vault password, the key or plaintext. A threat model is written up. |
| 3 | **Encrypted sync** | Entries sync between devices as encrypted blobs. Conflicting edits keep both versions. |
| 4 | **Solid backend** | Typed REST API, validation, consistent errors, auth with tokens, rate limiting. |
| 5 | **Quality** | Unit tests for crypto and sync logic, API integration tests against a real Postgres, CI on every push. |
| 6 | **Shipped** | API deployed over HTTPS with backups; an installable Android build; a README with a demo. |
| 7 | **Richer content (later)** | Moods and tags, a proper text editor, encrypted photos and videos. |

## 3. Phases

Work through these in order. Each one should work end to end before the next one starts.
The current phase and progress live in `STATUS.md`; each phase's detailed plan lives in
`phases/`.

1. **Foundation:** monorepo, Postgres in Docker, API skeleton with a health check, Expo app running on a phone and calling the API, a shared types package.
2. **Local journaling:** app navigation and on-device SQLite storage; create, list, edit and delete plain-text entries, fully offline. No server involved yet.
3. **Encryption:** entries encrypted on the device with a random data key, a vault password and a
   recovery key that each lock that data key, biometric unlock.
4. **Accounts:** sign up and log in with an account password (separate from the vault password), tokens
   stored in the phone's secure storage, registered devices.
5. **Sync:** push and pull encrypted changes, change tracking, deletions synced as tombstones, conflicts kept as two versions.
6. **Tests, CI and threat model:** fill test gaps, GitHub Actions for lint, typecheck and tests, write the threat model. (Tests are written in every phase; this phase makes them complete.)
7. **Ship:** deploy the API with HTTPS and backups, build an Android release with EAS, README with screenshots or a demo video.
8. **Richer content:** moods and tags, a rich text editor, encrypted photos, videos and voice
   recordings (object storage, uploads, thumbnails), scanning text from a photo while keeping
   the photo (read on the phone, never on a server), revisit cards, upload from a PC (O-20).
9. **Stretch:** optional encrypted backup to the user's Google Drive (D-030), on-device
   search, streaks and mood charts, export, reminders.

## 4. Tech stack

| Layer | Choice | Why |
|-------|--------|-----|
| Mobile app | **React Native + Expo** (TypeScript), Expo Router for navigation | One codebase for Android and iOS; Expo's cloud builds work from Windows; widely used in industry |
| On-device storage | **SQLite** (`expo-sqlite`) | A real local database, so the app works fully offline |
| Secrets on device | **Expo SecureStore** + biometric unlock | Keys and tokens go in the OS keychain/keystore, never in plain storage |
| Crypto | An audited library such as **libsodium**; exact choice open (O-4) | Never invent your own crypto; React Native has no full WebCrypto |
| Backend | **Node.js + Express 5 + TypeScript** | Same language as the app, so types are shared; small and explicit |
| Database | **PostgreSQL 17** with the raw `pg` driver (no ORM) | Learn SQL, indexes and transactions directly |
| Migrations | **dbmate** | Plain `.sql` files with up and down sections |
| Shared code | A `packages/shared` workspace | API request and response types used by both app and backend |
| Local infra | **Docker Compose** | One command to run the database |

## 5. Project structure (target)

```
journal_app/
├── CLAUDE.md               # Rules for Claude (mentor; writes only markup and styles)
├── docs/                   # Project docs, kept up to date by Claude
│   ├── PROJECT.md          # Scope, goals, phases, stack, setup (this file)
│   ├── STATUS.md           # Current phase, progress, next step
│   ├── DECISIONS.md        # Decisions made and open questions
│   ├── LEARNING.md         # Concepts learned along the way
│   ├── study/              # Longer study notes, one topic per file
│   └── phases/             # One detailed plan per phase
├── package.json            # Workspace root (pins the pnpm version)
├── pnpm-workspace.yaml     # Lists the workspaces (and pnpm settings, if any)
├── docker-compose.yml      # Postgres for local development
├── apps/
│   ├── mobile/             # Expo app
│   │   └── src/
│   │       ├── app/        # Screens (Expo Router: one file per route)
│   │       ├── components/ # Pieces used by screens (cards, header, bottom bar)
│   │       ├── constants/  # Shared values such as colours (theme.ts)
│   │       ├── types/      # Shapes used across the app (entry.ts)
│   │       ├── utils/      # Small helper functions (date.ts)
│   │       ├── db/         # SQLite schema and queries
│   │       ├── crypto/     # Key derivation and encryption
│   │       ├── sync/       # Push/pull and conflict handling
│   │       ├── config/     # Settings such as the server address (env.ts)
│   │       └── api/        # Calls to the backend
│   └── server/             # Express backend
│       ├── db/migrations/  # dbmate SQL migrations
│       └── src/
│           ├── index.ts
│           ├── app.ts      # createApp({ pool }), mounts /api
│           ├── config/     # Reads and checks .env (env.ts)
│           ├── db/         # The shared connection pool (pool.ts)
│           ├── routes/     # Paths only: URL → controller function (D-024)
│           ├── controller/ # Handlers: validate, call repositories, respond
│           ├── repositories/  # SQL queries, one file per table
│           └── middlewares/   # Auth, validation, errors
└── packages/
    └── shared/             # Types shared by app and API
        └── src/
            ├── index.ts    # The only entry point: re-exports, no definitions
            └── health.ts   # One file per feature, API request/response types only
```

## 6. Setup

You'll do these steps yourself as part of Phase 1; ask Claude about any step you're unsure of.

### Prerequisites

- Node.js, an even-numbered LTS release (24 or 26); odd-numbered releases are short-lived
- pnpm, pinned in the root `package.json` (via Corepack)
- Docker Desktop
- Git
- A phone with the **Expo Go** app, or the Android emulator from Android Studio
- An Expo account (free; needed for cloud builds in Phase 7)

### Outline

1. **Repository:** `git init`, `.gitignore`, first commit of `CLAUDE.md` and `docs/`.
2. **Workspace root:** a root `package.json` and a `pnpm-workspace.yaml` listing `apps/*` and `packages/*`.
3. **Database:** Docker Compose with Postgres 17; credentials in `.env`, which is git-ignored.
4. **API:** Express + TypeScript in `apps/server`, a database connection pool, dbmate, and a `GET /api/health` route.
5. **Mobile:** an Expo TypeScript app in `apps/mobile` that shows the API's health status.
6. **Shared:** `packages/shared` with the health response type, used by both API and app.
7. **Check:** the app on your phone shows "API OK, database connected".

`phases/phase-1-foundation.md` has the detailed checklist.

## 7. How we work

- **You write the code**, except the static markup and styles of the mobile app (D-028) and
  small helper functions (D-031), which Claude writes. Claude also plans, asks questions, reviews your changes, explains concepts
  and keeps these docs current (see `CLAUDE.md`).
- Before starting a phase, ask Claude for its plan (it goes in `phases/`). When you're done, ask for a review.
- Commit small and often, with messages that say what changed and why.

## 8. Decisions

Decisions made so far and open questions are tracked in `DECISIONS.md`.
