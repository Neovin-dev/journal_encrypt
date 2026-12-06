# Phase 1: Foundation

**Status:** In progress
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
- [ ] 6. **Migrations:** dbmate set up (done, D-023), with one small first migration to
      prove up and down both work (yours). The real tables are designed in Phase 3.
- [ ] 7. **Health check:** `GET /api/health` returns OK only if a test query to the
      database succeeds.
- [ ] 8. **Shared package:** `packages/shared` exporting the health response type, imported
      by the API.
- [ ] 9. **Mobile skeleton:** an Expo TypeScript app (with Expo Router) in `apps/mobile`
      that calls `/api/health` and shows the result, using the shared type.
- [ ] 10. **README:** how to start everything from a fresh clone.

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
