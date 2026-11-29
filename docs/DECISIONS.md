# Decisions

Settled decisions are not reopened unless something new comes up; if one changes, add a
new entry that replaces it rather than editing history. Open questions move to
**Decided** once answered.

## Decided

### D-001: Claude is mentor only (2026-11-29)
The developer writes all code. Claude plans, asks questions, reviews, teaches and keeps
the docs. **Why:** this is a learning project. Rules are in `CLAUDE.md`.

### D-002: Zero-knowledge, end-to-end encryption is the core feature (2026-11-29)
Entries are encrypted on the device; the server stores only ciphertext.
**Why:** it's what makes the project stand out from a basic CRUD journal.
**Rejected:** server-side encryption at rest (the server could still read entries).

### D-003: Vanilla TypeScript web frontend (2026-11-29). **Replaced by D-008.**

### D-004: Raw `pg` driver and dbmate migrations, no ORM (2026-11-29)
**Why:** to learn SQL, indexes and transactions directly; migrations are plain SQL files.
**Rejected:** Prisma, TypeORM and other ORMs.

### D-005: Postgres 17 in Docker for local development (2026-11-29)
**Why:** one command to start, same database version everywhere.

### D-006: Build features unencrypted first, then add encryption (2026-11-29)
**Why:** get the data flow working and understood before adding crypto on top.
Plaintext journaling is Phase 2; encryption is Phase 4.

### D-007: Start the repository fresh (2026-11-29), answers O-1
Run `git init` in the current folder; the old GitHub history is not restored.
**Why:** a clean start where the developer writes every file.
**Rejected:** cloning the old commits from GitHub.

### D-008: Mobile only, with React Native + Expo (2026-11-29), replaces D-003
**Why:** a mobile app is a stronger portfolio piece; Expo gives Android and iOS from one
TypeScript codebase, and its cloud builds work from Windows.
**Rejected:** Flutter (new language, no sharing with the backend), native Kotlin
(Android only from Windows), an installable web app (weaker as "mobile"), also shipping a web version
(too much scope for working in bursts).

### D-009: Local-first with encrypted sync (2026-11-29)
Entries live in SQLite on the phone and work offline; the server stores encrypted blobs
for backup and sync between devices.
**Why:** fits end-to-end encryption naturally and makes the app fast and offline-capable.
**Rejected:** server-first (needs internet, weaker privacy story), local only (no backend
to show).

### D-010: Backend is Node.js + TypeScript + Express (2026-11-29)
**Why:** same language as the app so types are shared; the most widely known Node framework.
**Rejected:** Fastify, NestJS, Go.

### D-011: One master password, password-manager style (2026-11-29), answers old O-3
The master password is stretched on the device into two separate keys: one used to log
in, one used for encryption. The server never receives the encryption key. Biometric
unlock on the phone.
**Why:** one secret for the user, and a strong design to explain in interviews.
**Rejected:** a separate login password and passphrase (worse to use), passkeys only
(multi-device recovery is hard).
**Consequence:** forgetting the master password without the recovery key means the
entries are lost. The app must say so clearly.

### D-012: Sync conflicts keep both versions (2026-11-29)
When the same entry was edited on two devices, the losing edit is saved as a "conflicted
copy" the user can merge.
**Why:** never silently loses writing.
**Rejected:** last write wins (can lose text), CRDTs (too complex for now).

### D-013: Monorepo (2026-11-29)
`apps/mobile`, `apps/api` and `packages/shared` in one repository.
**Why:** shared types, one place to review, one CI pipeline.
**Rejected:** separate repositories (types drift apart).

### D-014: Plain-text entries first, richer content later (2026-11-29)
Version 1 is plain text. Phase 8 adds moods and tags, a rich text editor, and encrypted
photos and videos.
**Why:** keeps the early phases small; attachments are a big jump in work.

### D-015: Portfolio focus and pace (2026-11-29)
The project is for job applications and should show backend, frontend/UX and
security/privacy skills. Work happens in bursts, so phases are small and each one ends
working and committed.

### D-016: Test on a real Android phone (2026-11-29), answers O-8
Day-to-day testing uses the Expo Go app on the developer's Android phone, connected to the
PC over the same Wi-Fi. The release build in Phase 7 targets Android first.
**Why:** a real device shows real performance, keyboard and biometrics; no emulator setup.
**Rejected:** the Android emulator (heavy on Windows), iPhone (none available).
**Consequence:** the phone reaches the API through the PC's local network IP address, not
`localhost`. Features Expo Go doesn't support may later need a development build.

### D-017: npm workspaces for the monorepo (2026-11-29), answers O-7
**Why:** comes with Node, no extra tool to install, and Expo works with it without
special settings. Simplest for a first monorepo.
**Rejected:** pnpm (faster and stricter, but React Native needs extra configuration),
Yarn.
**Consequence:** one `package-lock.json` at the repository root; install from the root only.

## Open

| # | Question | Needed by |
|---|----------|-----------|
| O-6 | First push: new GitHub repository, or force-push over the old one? | First push |
| O-2 | Server-side hashing of the login key: Argon2id or bcrypt? | Phase 3 |
| O-4 | Crypto library for React Native (e.g. libsodium bindings) and key-derivation settings | Phase 3 |
| O-9 | Auth tokens: short-lived access token + refresh token, or long-lived session token? | Phase 3 |
| O-5 | Hosting for the API: Fly.io, Railway or a VPS? | Phase 7 |
| O-10 | Object storage for photos and videos | Phase 8 |
