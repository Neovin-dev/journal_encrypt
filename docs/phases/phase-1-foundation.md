# Phase 1: Foundation

**Status:** Built (2026-12-29); the last phone check is not confirmed
**Goal:** The monorepo is set up; the database, the API and the Expo app all run locally,
and the app on your phone can reach the API, which can reach the database. No features yet.

## Before starting

- Install Expo Go on your Android phone (D-016). The phone and PC must be on the same
  Wi-Fi network.
- Coming from Vue: before task 9, skim https://react.dev/learn, focusing on "Adding
  Interactivity" (state as a snapshot, updating objects and arrays without mutating)
  and "Escape Hatches" (effects, and when you don't need one). Skip what you already know
  from Vue and TypeScript.

## Tasks

- [x] 1. **Repository:** `git init` (fresh start, D-007), `.gitignore`, remote set (D-019).
- [x] 2. **Workspace root:** pnpm workspaces (D-018): a root `package.json` that pins the
      pnpm version, a `pnpm-workspace.yaml` listing `apps/*` and `packages/*`, and shared
      TypeScript settings. Keep pnpm's default isolated installs (supported from Expo
      SDK 54); fall back to `nodeLinker: hoisted` only if a library breaks.
- [x] 3. **Database:** Postgres 17 via Docker Compose, with a named volume for its data.
      Credentials come from `.env`, not from the compose file.
- [x] 4. **API skeleton:** `apps/server` (ES module package, D-020) with TypeScript, Express and a watch-mode dev script.
- [x] 5. **Database connection:** one shared `pg` connection pool, configured from
      `DATABASE_URL` (written by Claude as a one-time exception, D-023).
- [x] 6. **Migrations:** dbmate set up (done, D-023), with one small first migration to
      prove up and down both work (yours). The real tables are designed in Phase 3.
- [x] 7. **Health check:** `GET /api/health` returns OK only if a test query to the
      database succeeds.
- [x] 8. **Shared package:** `packages/shared` exporting the health response type, imported
      by the API.
- [x] 9. **Mobile skeleton:** an Expo TypeScript app (with Expo Router) in `apps/mobile`
      that calls `/api/health` and shows the result, using the shared type.
- [x] 10. **README:** how to start everything from a fresh clone.

## Done when

- A fresh clone can be started with the README's steps alone.
- The app, running in Expo Go on your Android phone, shows that the API is up and the database is connected.
- Rolling back the migration and running it again both work.
- No secrets are committed.

## Concepts to learn in this phase

- Monorepos and workspaces: how one package imports another (`workspace:*` dependencies)
- How pnpm lays out `node_modules` (a shared store plus symlinks), versus a hoisted layout
- Why a React Native app breaks with two copies of React in the repository
- Environment variables and keeping secrets out of git
- Connection pooling: why one shared pool instead of a connection per request
- Migrations: up and down, and why you never edit a migration that has already run
- How a phone reaches your dev server: why `localhost` on the phone isn't your PC
- Expo Go versus development builds, and when you'll need the latter
- React for a Vue developer: JSX instead of templates, `useState` instead of `ref`, and
  `useEffect` instead of `onMounted`/`watch` (fetching the health check is the first real
  use). The big shift: the whole component function re-runs on every state change.
- React Native layout: `View` and `Text` instead of HTML, and flexbox styling where the
  default direction is a column

## Notes

### Review, 2026-11-29: `tsconfig.base.json` draft

The strictness and safety options are right. Changes needed:
1. **Move `target`, `lib`, `module` and `moduleResolution` to `apps/server/tsconfig.json`.**
   The base is applied after Expo's, so `NodeNext` would override Expo's bundler
   resolution and break the mobile app.
2. **Remove `declaration`, `declarationMap` and `sourceMap`** from the base. `sourceMap`
   belongs to the server's build; the declaration options depend on how `shared` is
   consumed (decided in task 8).
3. Small: add `noImplicitReturns`; `esModuleInterop` is implied by `NodeNext`.

`verbatimModuleSyntax` stays (the server is an ES module package, D-020).

### Task 2 result (checked 2026-11-29)

Done: TypeScript installed at the root, Node and emit options moved out of the base.
Optional: add `noImplicitReturns`.

**Watch item:** the root has TypeScript 7 (the new native compiler). When the Expo app is
created in task 9, its template will ask for its own TypeScript version; check that the
two work together, and that any tool using the TypeScript API (e.g. a linter) supports 7.

**Task 3 heads-up:** another project's Postgres container (`skribblpro-db`) is already
using port 5432 on this PC, so this project's database needs a different host port (or
that container stopped while working here).

Later (before CI and deploy in Phases 6–7): move from Node 25 to an LTS release.

### Review, 2026-11-29: `docker-compose.yaml` (task 3)

Container runs and is healthy, with a named volume and a `pg_isready` healthcheck.

- [x] Port mapping fixed to `5433:5432`; verified from the host (`accepting connections`).
- [x] Header comments fixed.

- [x] Credentials read from `.env` (git-ignored); verified with `docker compose config`.
- [x] Port bound to `127.0.0.1` (verified with `docker compose config`; not yet tested live,
      Docker Desktop was stopped).

Deferred (developer's call, 2026-11-30):
- New password: the current one is in pushed commit `068a077`; change it before deploying
  (Phase 7). The volume keeps the old password until recreated or changed with SQL.
- Healthcheck hard-codes `journaler`; fine while the name doesn't change.
- `.env` uses `KEY: value`; revisit if dbmate or Node can't read it (tasks 5–6).

`README.Docker.md` and `.dockerignore` are generated by `docker init` for building an
app image; they aren't needed until the server is containerized (Phase 7).

### Review, 2026-12-01: server skeleton (task 4)

Works: `tsx watch` dev script, `typecheck` passes, `GET /health` answers on localhost and on
the Wi-Fi address (checked live). `app.ts` / `index.ts` split is in place.

To address:
1. **Port is hard-coded** (`index.ts:3`). Read it from the environment with a default;
   hosting platforms tell the app which port to use.
2. **Design for task 5:** `app.ts` exports one module-level app. When routes need the
   database pool, a `createApp(deps)` factory that receives the pool is easier to test
   than importing a global pool everywhere.
3. **Route prefix:** the plan uses `/api/health`; decide on an `/api` prefix now, before
   the mobile app starts calling paths.
4. **The PC's Wi-Fi IP changes** (it was `.8`, now `.7`; assigned by the router). The
   mobile app must not hard-code it (task 9).
5. Small: add `"private": true` to the server's `package.json`.

### Server plumbing, 2026-12-06 (written by Claude, D-023)

`src/` layout: `config/env.ts` (reads and checks `.env`), `db/pool.ts` (`createPool`,
`checkConnection`), `app.ts` (`createApp({ pool })`, mounts `/api`), `routes/index.ts`
(collects routers), `routes/health.ts` (static for now), `index.ts` (startup and
shutdown). Health moved from `/health` to `/api/health`. The empty `controller/` and
`middlewares/` folders are the developer's.

- `.env`'s `DATABASE_URL` used `${POSTGRES_USER}` placeholders, which Node doesn't expand;
  rewritten with literal values plus `?sslmode=disable` (dbmate needs it for local Postgres).
- dbmate runs with `--no-dump-schema` because `pg_dump` isn't installed on the host.
- Checked live: server prints "Database connected", `/api/health` answers, `PORT=abc` and
  a missing `DATABASE_URL` stop startup with clear messages, `pnpm db:status` connects.

### Review, 2026-12-20: first migration (task 6)

`20261206171709.sql` creates `client` and `client_details` (one-to-one, `ON DELETE CASCADE`).
- [x] Down section drops the child table first (it was the other way round).
- [x] `db:down` then `db:up` works: the tables were recreated (their internal IDs changed).
- [ ] These are practice tables, not part of the journal design (the server should hold as
      little personal data as possible). Remove them before designing the Phase 3 tables.

### Review, 2026-12-20: health check (task 7)

`controller/health.ts` asks the database and handles failure; the layering (D-024) is right.
Tested against a working database, a dead port and a wrong password. Fixed and
re-tested the same day, including a hanging database (503 after 2 seconds):
- [x] The failure answer sent the raw error to the caller (it revealed the database address
      and user name). Log it on the server and send a fixed message.
- [x] Failure status is 503 (was 404).
- [x] One answer shape: `{ database: "connected" | "disconnected" }`, with the HTTP status
      saying OK or not (task 8 turns it into a type).
- [x] Set `connectionTimeoutMillis` in `db/pool.ts`, so a hanging database fails quickly.

### Plan, 2026-12-20: shared package (task 8)

Accepted and done (D-025): types only, consumed as `.ts` source, no build step. Type-only imports are erased
before running, so production `node dist/...` never needs the package. Revisit if `shared`
ever exports real code (e.g. validation schemas), which would need compiling or bundling.

### Setup facts for task 9 (checked 2026-12-20)

- Expo SDK 58 is the current release, and expo.dev/go lists it as the latest for Expo Go.
  Create the app with `--template default@sdk-58` so the version is fixed.
- Screens live in `src/app/` (not `app/`). The example code was removed on 2026-12-20
  (D-026); the current files are listed under "Static home screen" below.
- It brings TypeScript 6 for `apps/mobile`; the root and server stay on 7. pnpm keeps them
  apart. The app doesn't use our `tsconfig.base.json` yet.
- React 19.3.0 and React Native 0.88.2; only one copy of each may exist.

### Static home screen, 2026-12-21 (written by Claude, D-028)

Built from the developer's design, with fixed placeholder content and no logic:
`src/app/index.tsx` (timeline), `src/components/` (`home-header`, `entry-card`,
`revisit-card`, `bottom-bar`) and `src/constants/theme.ts` (colours). Type check and Android
bundle pass; the look was checked in a browser at phone size, not yet on the phone.

- It uses the phone's own font. The design's font needs extra packages; add later.
- The "encrypted" label is only a placeholder until Phase 4.
- `EntryCard` props done by the developer (reviewed 2026-12-27, type check passes).
- Left for the developer: chip selection, card flip, and what the
  buttons do.

### Plan, 2026-12-27: timeline from data (9.2c)

- [x] `src/types/entry.ts`: the `Entry` type (`id`, `title`, `body`, `createdAt`).
- [x] `src/data/sample-entries.ts`: a few fixed entries; replaced by SQLite in Phase 2.
- [x] `src/utils/date.ts`: `formatDate(date, "time" | "day")`, `isToday`, `isYesterday`,
      `isSameDay` (written by Claude, D-031).
- [x] `src/components/timeline-row.tsx`: `label`, `isToday` and `children` (D-032).
- [x] `src/app/index.tsx`: one `TimelineRow` per entry, `EmptyTimeline` when there are none, the
      revisit card back in its own row, moved styles deleted.

"DAY 42", grouping several entries of one day, and placing the revisit card between entries
come later. The type stays in the app, not in `packages/shared`: the server only ever sees
encrypted entries.

### Editor screen, 2026-12-28 (look written by Claude, D-028)

`src/app/new-moment.tsx`: close button, Save button and a text field. + opens it and X closes
it (checked in a browser; keyboard behaviour not yet checked on the phone). The text isn't
kept in state and Save does nothing: both are the developer's, together with storage.

### Plan, 2026-12-28: on-device database (Phase 2 work, started early)

Table `entries`: `id` (UUID text), `kind` (`moment` or `entry`), `title` (empty for moments),
`body`, `created_at`, `updated_at`, `deleted_at` (empty unless deleted). Times are whole
numbers, milliseconds since 1970. Plain text for now (D-006); Phase 3 moves title and body into
one encrypted column with a migration.

- `src/db/migrations.ts`: creates the table; tracks the version with `PRAGMA user_version`.
- `src/db/entries.ts`: the only file with entry SQL; turns rows into `Entry` objects.
- `src/app/_layout.tsx`: opens the database around the whole app.

Review, 2026-12-28 (type check passes; SQL run in a test database on the PC, not seen on the phone):
- [x] Packages installed, `migrateDatabase` written, `SQLiteProvider` in place.
- [x] Fixed: Time defaults use `unixepoch()`, which gives seconds; the design uses milliseconds.
- [x] Fixed: `CHECK` values are in double quotes; SQL text belongs in single quotes.
- [x] `Entry` type, sample entries and `EntryCard` updated (written by Claude, D-036).
- [x] `listEntries` in `src/db/entries.ts` (written by Claude, D-037).
- [x] Fixed by Claude on request: `createMoment` had 7 placeholders for 6 columns.
- [x] Fixed by Claude on request: `EntryRow` times are numbers, and `toEntry` turns them into dates.
- [ ] Check on the phone. Saving, reading and reopening worked in a test on the PC.

### Plan, 2026-12-28: Save button and real timeline (developer's task)

`createMoment(db, body)` was simplified by Claude on request; it always saves a moment.
- [x] `src/app/new-moment.tsx`: text in `useState`, Save calls `createMoment`, then goes back;
      no empty moments, no double save, a message if saving fails.
- [x] `src/app/index.tsx`: entries in `useState`, loaded with `listEntries` in `useFocusEffect`,
      so the list reloads on return; the sample entries are deleted.

Reviewed 2026-12-29: no problems, type check passes, Android bundle builds. Not confirmed on the
phone yet.

### Server check and README, 2026-12-29 (written by Claude, D-039)

The Profile button opens `src/app/profile.tsx`, which shows the answer of `/api/health`.
- Every state checked in a browser against a fake server: connected, database down, wrong
  answer, and no answer (gives up after 5 seconds). The real server answers on the Wi-Fi address.
- The README's steps worked in a fresh copy with its own database: install, migrate, start.
- [ ] Last check for this phase: the phone shows "API OK, database connected".
