# Decisions

Settled decisions are not reopened unless something new comes up; if one changes, add a
new entry that replaces it rather than editing history. Open questions move to
**Decided** once answered.

## Decided

### D-001: Claude is mentor only (2026-11-29)
The developer writes all code. Claude plans, asks questions, reviews, teaches and keeps
the docs. **Why:** this is a learning project. Rules are in `CLAUDE.md`.

### D-002: Zero-knowledge, end-to-end encryption is the core feature (2026-11-29)
Entries are encrypted in the browser; the server stores only ciphertext.
**Why:** it's what makes the project stand out from a basic CRUD journal.
**Rejected:** server-side encryption at rest (the server could still read entries).

### D-003: Vanilla TypeScript frontend, no framework (2026-11-29)
**Why:** to learn the DOM, routing and rendering directly.
**Rejected:** React and other frameworks.

### D-004: Raw `pg` driver and dbmate migrations, no ORM (2026-11-29)
**Why:** to learn SQL, indexes and transactions directly; migrations are plain SQL files.
**Rejected:** Prisma, TypeORM and other ORMs.

### D-005: Postgres 17 in Docker for local development (2026-11-29)
**Why:** one command to start, same database version everywhere.

### D-006: Build entries in plaintext first, then add encryption (2026-11-29)
**Why:** get the data flow working and understood before adding crypto on top.
Phase 4 is plaintext CRUD; Phase 5 adds encryption.

### D-007: Start the repository fresh (2026-11-29), answers O-1
Run `git init` in the current folder; the old GitHub history is not restored.
**Why:** a clean start where the developer writes every file.
**Rejected:** cloning the old commits from GitHub.
**Note:** the existing GitHub remote still holds the old commits. Before the first push,
choose between a new GitHub repository and force-pushing over the old one (which
discards the old history).

## Open

| # | Question | Needed by |
|---|----------|-----------|
| O-6 | First push: new GitHub repository, or force-push over the old one? | First push |
| O-2 | Password hashing: Argon2id or bcrypt? | Phase 3 |
| O-3 | Login password and encryption passphrase: one secret or two? | Phase 3 |
| O-4 | Key derivation: PBKDF2 (built into WebCrypto) or Argon2id (via WASM)? | Phase 5 |
| O-5 | Hosting: Fly.io, Railway or a VPS? | Phase 7 |
