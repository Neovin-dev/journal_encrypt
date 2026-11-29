# Phase 1: Foundation

**Status:** In progress
**Goal:** Frontend, backend and database all run locally, and the backend can reach the
database. No features yet.

## Tasks

- [ ] 1. **Repository:** `git init` in this folder (fresh start, D-007). Add a
      `.gitignore` covering `node_modules`, build output and `.env`. First commit:
      `CLAUDE.md` and `docs/`.
- [ ] 2. **Database:** Postgres 17 via Docker Compose, with a named volume for its data.
      Credentials come from `.env`, not from the compose file.
- [ ] 3. **Backend skeleton:** npm project in `backend/`, TypeScript, Express, a watch-mode
      dev script.
- [ ] 4. **Database connection:** one shared `pg` connection pool, configured from
      `DATABASE_URL`.
- [ ] 5. **Migrations:** dbmate set up; first migration creates `users` and
      `journal_entries` (`encrypted_content BYTEA`, index on `(user_id, created_at DESC)`).
- [ ] 6. **Health check:** `GET /api/health` returns OK only if a test query to the database succeeds.
- [ ] 7. **Frontend skeleton:** Vite vanilla-TypeScript project, strict TypeScript, dev
      proxy sending `/api` to the backend.
- [ ] 8. **README:** how to start everything from a fresh clone.

## Done when

- A fresh clone can be started with the README's steps alone.
- `GET /api/health` through the frontend's dev server reports the database as connected.
- Rolling back the migration and running it again both work.
- No secrets are committed.

## Concepts to learn in this phase

- Environment variables and keeping secrets out of git
- Connection pooling: why one shared pool instead of a connection per request
- Migrations: up and down, and why you never edit a migration that has already run
- Identity columns, foreign keys with `ON DELETE CASCADE`, and indexes that match your queries
- Dev-server proxies and why they avoid CORS during development

## Notes

_Add notes, problems hit and review findings here as the phase goes on._
