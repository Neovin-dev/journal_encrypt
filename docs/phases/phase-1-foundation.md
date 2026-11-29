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

- [ ] 1. **Repository:** `git init` in this folder (fresh start, D-007). Add a
      `.gitignore` covering `node_modules`, build output and `.env`. First commit:
      `CLAUDE.md` and `docs/`.
- [ ] 2. **Workspace root:** root `package.json` declaring `apps/*` and `packages/*` as
      npm workspaces (D-017), plus shared TypeScript settings.
- [ ] 3. **Database:** Postgres 17 via Docker Compose, with a named volume for its data.
      Credentials come from `.env`, not from the compose file.
- [ ] 4. **API skeleton:** `apps/api` with TypeScript, Express and a watch-mode dev script.
- [ ] 5. **Database connection:** one shared `pg` connection pool, configured from
      `DATABASE_URL`.
- [ ] 6. **Migrations:** dbmate set up, with one small first migration to prove up and
      down both work. The real tables are designed in Phase 3.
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

- Monorepos and workspaces: how one package imports another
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

_Add notes, problems hit and review findings here as the phase goes on._
