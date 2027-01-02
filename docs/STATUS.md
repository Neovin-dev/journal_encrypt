# Status

**Last updated:** 2027-01-02
**Current phase:** 3 (Encryption), stage 2

## Where things stand

- Scope and tech stack are defined: a local-first mobile journal (React Native + Expo)
  with end-to-end encrypted sync to a Node + Express + Postgres backend, in a monorepo.
  See `PROJECT.md` and decisions D-008 to D-015.
- Git repository started fresh (D-007), remote set to a new GitHub repo (D-019).
- Tasks 1–2 done: workspace root with pnpm pinned, `pnpm-workspace.yaml`, TypeScript 7 at
  the root, and a shared `tsconfig.base.json` with only environment-independent options.
  `apps/mobile` holds the Expo app, named Moments (D-027), with a home
  screen that shows moments saved in SQLite on the phone, and an editor to write one.
- The API is an ES module package (D-020).
- Task 3 done: Postgres 17 in Docker on `127.0.0.1:5433`, credentials from `.env`.
- Task 4 done: Express 5 server in `apps/server` (`app.ts` + `index.ts`), port 3000.
- Task 5 done (written by Claude, D-023): typed config, shared pool, startup DB check,
  `createApp({ pool })`, routes under `/api`, graceful shutdown. Checked live.
- Task 6 setup done (D-023): dbmate installed, `db:new` / `db:up` / `db:down` /
  `db:status` scripts, migrations in `apps/server/db/migrations`.
- Task 6 done: first migration works up, down and up again.
- Task 7 done: `GET /api/health` asks the database; 200 or 503, tested live.
- Task 8 done: `packages/shared` exports `HealthResponse`, used by the health controller.
- Tasks 9 and 10 done (written by Claude, D-039): the Profile screen shows the server check,
  and the README works from a fresh copy. Not confirmed on the phone yet.

## Next step

1. Encryption stage 1 is done: entries are encrypted in SQLite and it works on the phone.
2. On the phone, confirm once that Profile shows "API OK, database connected".
3. Stage 2, step 1b: first development build, on Android Studio's virtual phone. Then connect the
   real phone over USB and install it there too.

Phase 2 still needs reading, editing and deleting, and an editor for longer entries; this comes
after encryption stage 1. Before Phase 4, remove the practice tables `client` and
`client_details`. A new database password is deferred until before deploy.

## Blockers and known issues

**The first Android build fails on Windows' 260-character path limit** (2027-01-02).

- Done: the project now lives in `C:\dev\journal_app` with `nodeLinker: hoisted`. This fixed
  `react-native-worklets` and `react-native-screens`.
- Still failing: the app's own C++ part (`:app:buildCMakeDebug`). Its longest path is 337
  characters, and 48 of 328 paths are 260 or more. Even `C:\j` would leave 15, so shortening
  the folder further isn't enough.
- Next (not tried yet): turn on Windows long paths, and replace the SDK's Ninja 1.10.2
  (`Sdk\cmake\3.22.1\bin\ninja.exe`) with 1.12 or newer, which supports them. Both are needed.
  Reinstalling the SDK's CMake brings the old Ninja back.

Keep the folder name `journal_app`: Docker Compose uses it to find the database volume.

## Phases

| # | Phase | Status | Plan file |
|---|-------|--------|-----------|
| 1 | Foundation | Built; phone check not confirmed | [phase-1-foundation.md](phases/phase-1-foundation.md) |
| 2 | Local journaling | Partly done: saving and listing moments | Notes are in the Phase 1 file |
| 3 | Encryption | In progress | [phase-3-encryption.md](phases/phase-3-encryption.md) (loaded below) |
| 4 | Accounts | Not started | Created when the phase starts |
| 5 | Sync | Not started | Created when the phase starts |
| 6 | Tests, CI and threat model | Not started | Created when the phase starts |
| 7 | Ship | Not started | Created when the phase starts |
| 8 | Richer content | Not started | Created when the phase starts |
| 9 | Stretch | Not started | Created when the phase starts |

Only the current phase's file is imported below, so it is read every session. Files for
finished phases stay as plain links and are only opened when they're needed.

## Current phase

@phases/phase-3-encryption.md
