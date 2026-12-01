# Status

**Last updated:** 2026-12-01
**Current phase:** 1 (Foundation), in progress

## Where things stand

- Scope and tech stack are defined: a local-first mobile journal (React Native + Expo)
  with end-to-end encrypted sync to a Node + Express + Postgres backend, in a monorepo.
  See `PROJECT.md` and decisions D-008 to D-015.
- Git repository started fresh (D-007), remote set to a new GitHub repo (D-019).
- Tasks 1–2 done: workspace root with pnpm pinned, `pnpm-workspace.yaml`, TypeScript 7 at
  the root, and a shared `tsconfig.base.json` with only environment-independent options.
  Empty `apps/mobile`, `apps/server` and `packages/shared` folders. No app code yet.
- The API is an ES module package (D-020).
- Task 3 done: Postgres 17 in Docker on `127.0.0.1:5433`, credentials from `.env`.
- Task 4 done: Express 5 server in `apps/server` (`app.ts` + `index.ts`), port 3000.

## Next step

Task 4 done (server answers `/health` on localhost and Wi-Fi; review notes in the phase
file). Next: task 5, a shared `pg` connection pool configured from `DATABASE_URL`. A new database password is deferred until before deploy.

## Blockers and known issues

None.

## Phases

| # | Phase | Status | Plan file |
|---|-------|--------|-----------|
| 1 | Foundation | In progress | [phase-1-foundation.md](phases/phase-1-foundation.md) (loaded below) |
| 2 | Local journaling | Not started | Created when the phase starts |
| 3 | Accounts | Not started | Created when the phase starts |
| 4 | Encryption | Not started | Created when the phase starts |
| 5 | Sync | Not started | Created when the phase starts |
| 6 | Tests, CI and threat model | Not started | Created when the phase starts |
| 7 | Ship | Not started | Created when the phase starts |
| 8 | Richer content | Not started | Created when the phase starts |
| 9 | Stretch | Not started | Created when the phase starts |

Only the current phase's file is imported below, so it is read every session. Files for
finished phases stay as plain links and are only opened when they're needed.

## Current phase

@phases/phase-1-foundation.md
