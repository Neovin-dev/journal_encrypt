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

### D-011: One master password, password-manager style (2026-11-29), answers old O-3. **Replaced by D-040.**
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
`apps/mobile`, `apps/server` and `packages/shared` in one repository (backend folder
named `server`, decided 2026-11-29).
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

### D-017: npm workspaces for the monorepo (2026-11-29), answers O-7. **Replaced by D-018.**

### D-018: pnpm workspaces for the monorepo (2026-11-29), replaces D-017
**Why:** the developer's choice. pnpm is faster, saves disk space, and is stricter: a
package can only import dependencies it declares, which catches mistakes early. It's
also widely used in monorepos.
**Rejected:** npm workspaces (simpler with Expo, but looser), Yarn.
**Consequences:**
- Workspaces are listed in `pnpm-workspace.yaml`, not in `package.json`.
- One `pnpm-lock.yaml` at the repository root; always install from the root.
- Pin the pnpm version with the `packageManager` field in the root `package.json`
  (Corepack, which comes with Node, can then provide that exact version).
- Expo SDK 54 and later support pnpm's default isolated (symlinked) installs, and SDK 52
  and later configure Metro for monorepos automatically. Use the default; switch to
  `nodeLinker: hoisted` in `pnpm-workspace.yaml` only if a library breaks.
  (Source: Expo monorepo guide, checked 2026-11-29.)
- Only one version of React and React Native may exist in the repository; duplicates
  cause runtime errors. Check with `pnpm why`.

### D-019: New GitHub repository `journal_encrypt` (2026-11-29), answers O-6
The fresh history goes to a new repository; the old `journal_app` repository on GitHub is
left untouched.
**Why:** no force-push, and the old history isn't destroyed.

### D-020: The backend is an ES module package (2026-11-29)
The server's `package.json` has `"type": "module"`, its tsconfig uses `NodeNext`, and
`verbatimModuleSyntax` stays on in the shared base config.
**Why:** ES modules are the modern Node standard and match how the mobile app and shared
package are written; `verbatimModuleSyntax` keeps type-only imports explicit.
**Rejected:** CommonJS.
**Consequences:**
- Relative imports in server code need the `.js` extension, even in `.ts` files
  (`./db.js`), because that's the file Node will load after compiling.
- `__dirname` and `require` don't exist; use `import.meta.dirname` / `import.meta.url`.
- Type-only imports must use `import type`.

### D-021: Claude gives full guidance for setup and config (2026-11-30), refines D-001
For tooling setup (package.json, tsconfig, Docker, CI, linters, scaffolding) Claude gives
complete snippets and exact commands; the developer creates the files. Application code
stays developer-written. **Why:** setup is grunt work and not what the project is meant
to teach.

### D-022: Claude guides architecture and structure like a senior developer (2026-12-01)
Claude proposes repository and file layout, module responsibilities, function and type
names, and design patterns, and explains the tradeoffs. It writes no code inside the
files. **Why:** structure and design judgement are what a senior developer would pass
on; writing the implementation is the learning.

### D-023: One-time exception: Claude wrote the server plumbing (2026-12-06)
At the developer's request, Claude wrote the server wiring so only real backend work is
left: `config/env.ts`, `db/pool.ts`, `createApp({ pool })` with an `/api` router,
startup database check and graceful shutdown in `index.ts`, plus dbmate install and
scripts and `.env.example`. **Why:** the developer wants to get to the actual Express
and SQL work. The mentor-only rule (D-001) still applies from here on: the first
migration, the database health check (task 7) and all feature code are the developer's.

### D-024: Server layers: routes, controllers, repositories (2026-12-07)
Each feature is split across:
- `routes/<feature>.ts`: paths only (which method and URL calls which controller function);
- `controller/<feature>.ts`: the handlers (read and validate the request, call
  repositories, send the response);
- `repositories/<table>.ts`: the SQL, one file per table.

Migrations hold only the table shape (`CREATE`/`ALTER`/`DROP`), never queries.
**Why:** the developer's choice. Each file has one job, and the route files read like a
table of contents for the API.
**Rejected:** handlers inside the route files (fewer files, but paths and logic mixed).

### D-025: `packages/shared` holds API types only, used as source (2026-12-20)
One file per feature, re-exported from `src/index.ts`. Only request and response types go
there; database row types stay in the server and component props in the app. There is no
build step: `exports` points at the `.ts` file.
**Why:** type imports disappear before the code runs, so nothing needs compiling.
**Rejected:** a compiled package (extra build step for no gain yet). Revisit if `shared`
ever exports code that runs, such as validation schemas.

### D-026: React tasks get extensive teaching; starter code removed (2026-12-20)
Every `apps/mobile` task starts with the need, the required pieces, the concept and the
syntax, then a step-by-step guide (rules in `CLAUDE.md`). At the developer's request,
Claude also ran Expo's `reset-project` script once, leaving one blank screen and a root
layout. **Why:** React is new to the developer, and an empty app means every line in it is
one they wrote or had explained.

### D-027: The app is called Moments (2026-12-21)
The name shown to users is **Moments** (`name`, `slug` and `scheme` in `app.json`). The
repository folder, the `@journal_app/*` package names and the database keep their names.
**Why:** those are internal, and renaming them changes many files for no benefit.

### D-028: Claude writes static markup and styles (2026-12-21), refines D-001
Claude writes the look of the mobile app; the developer writes all React logic (props,
state, effects, handlers, lists, navigation, data). **Why:** the developer already knows
HTML and CSS and wants to spend the time on React fundamentals.

### D-029: The phone holds the real data, like WhatsApp (2026-12-27), confirms D-009
The app always reads and writes its own SQLite database. Anything outside the phone is only
an encrypted copy. **Consequence:** the code that sends copies must not care where they go,
so a second place (D-030) can be added without touching the rest of the app.

### D-030: Google Drive is an optional encrypted backup (2026-12-27), answers O-11
Users can turn on a backup of their entries to their own Google Drive and restore from it.
Our server stays the way to sync between phones. Built after sync works (listed in Phase 9).
**Why:** users own a copy that outlives our server, for a small amount of work.
**Rejected:** Drive replacing the server (Drive stores files, so sync would be written twice).
**Rules:** encrypt on the phone before uploading; ask Google only for access to the app's own
files, never the whole Drive.

### D-031: Claude writes small helper functions (2026-12-28), refines D-001
Routine functions with no state or I/O (such as `apps/mobile/src/utils/date.ts`) are
Claude's. **Why:** the developer wants to spend the time on React, reactivity and the backend.

### D-032: One-time exception: Claude connected the timeline (2026-12-28)
At the developer's request, Claude finished task 9.2c: the `TimelineRow` props, the empty
state and the wiring in `index.tsx`. **Why:** the developer had already practised props and
`map`, and wanted to move on to the design decisions. New React logic is still the developer's.

### D-033: Text only first, with two kinds: moments and entries (2026-12-28)
The journal holds small **moments** and longer **entries**. The + button opens the editor for
a new moment; saving encrypts it and shows it in the timeline. The developer writes all the
encryption. Revisit cards are postponed (their code is commented out), which answers O-13.
**Why:** a small first version gets to the database design and encryption sooner.

### D-034: Moments have no title, entries do; both in one table (2026-12-28), answers O-18
A moment is text only; an entry has a title and text. One `entries` table on the phone with a
`kind` column and an optional title. **Why:** the timeline shows both together.
**Rejected:** two tables (every timeline query would have to join them).

### D-035: Encryption comes before accounts (2026-12-28), answers O-19
Phase 3 is now Encryption and Phase 4 is Accounts; older notes and decisions use the old
numbers. **Why:** the developer wants encryption early, and the keys are made on the phone, so
no server is needed. Accounts and sync then only ever handle encrypted data.

### D-036: One-time exception: Claude updated the `Entry` type (2026-12-28)
At the developer's request, Claude added `kind`, `updatedAt` and the optional title to the type,
the sample entries and `EntryCard`. **Why:** routine edits. The entry SQL and encryption are
still the developer's.

### D-037: One-time exception: Claude wrote `listEntries` (2026-12-28)
At the developer's request, after the pattern was taught. **Why:** the developer said they
understood it. `createMoment`, the row type and all encryption are still the developer's.

### D-038: One-time exception: full code shown for the Save button (2026-12-29)
At the developer's request, Claude showed the real code for the Save button and the timeline
in chat, explained line by line; the developer puts it in the files. **Why:** it is the first
task with state and effects. Encryption is still the developer's.

### D-039: One-time exception: Claude built the server check and the README (2026-12-29)
At the developer's request, Claude wrote `config/env.ts`, `api/health.ts` and `app/profile.tsx`
in the app, connected the Profile button, and ran `pnpm install` to link `packages/shared`.
In development the app finds the server at the PC it was loaded from; `EXPO_PUBLIC_API_URL`
overrides that. **Why:** the PC's Wi-Fi address changes, so a fixed address keeps breaking.
**Rejected:** always typing the address into `.env.local`.

### D-040: Two passwords: account and vault (2026-12-29), answers O-21, replaces D-011. **Replaced by D-042.**
The account password logs in to the server. The vault password opens the journal and never
leaves the phone. A recovery key, shown once, also opens the vault.
**Why:** the developer asked for two. The vault works without an account, and the account
password can be reset without touching the entries.
**Rejected:** one master password for both (D-011).
**Consequence:** two passwords to remember; losing the vault password and the recovery key
means the entries are lost.

### D-041: Entries are encrypted with `expo-crypto` (2026-12-29), partly answers O-4
AES-256-GCM with one random data key, kept in `expo-secure-store` until the vault password
exists. **Why:** `expo-crypto` is already installed and works in Expo Go.
**Consequence:** version 2 of the phone's table drops the old plain-text test moments.

### D-042: One password makes two keys (2026-12-29), replaces D-040, returns to D-011
The phone turns the password and a saved salt into two separate keys (Argon2id, then HKDF): a
login key for the server and a vault key that locks the data key. A recovery key also opens the vault.
**Why:** two passwords in a row felt wrong to the developer, and resetting an account password
wouldn't bring back readable entries anyway.
**Rejected:** two passwords (D-040), login by email code (needs an email service).
**Consequences:** no reset by email; losing the password and the recovery key means the entries
are lost; whoever learns the password can both log in and read.

### D-043: One-time exception: Claude fixed `data-key.ts` (2026-12-30)
The developer wrote it; after a review, Claude made the fixes at their request (keep and return
the key, not its text). **Why:** the review had already explained them. The rest of the encryption
is still the developer's.

### D-044: One-time exception: Claude wrote `entry-cipher.ts` (2027-01-01)
At the developer's request, explained line by line. The developer then rewrote `encryptEntry` in their own
style; `decryptEntry` is Claude's.
**Why:** the developer asked for it. The rest of the encryption is still the developer's.

### D-045: One-time exception: full code shown for `entries.ts` (2027-01-02)
At the developer's request, Claude showed the real code for locking on save and unlocking on
read in chat, explained step by step; the developer puts it in the file. **Why:** the developer
asked for it. The rest of the encryption is still the developer's.

### D-046: Development builds are made on the PC with Android Studio (2027-01-02)
**Why:** the developer wants to learn a little Android Studio, and nothing has to be uploaded.
**Rejected for now:** Expo's cloud builds (EAS); still the plan for the release build in Phase 7.
**Consequence:** the PC needs JDK 17 and the Android SDK. Testing still uses the real phone (D-016),
now over USB for installing the app.

### D-047: The project lives in `C:\dev\journal_app` with a flat install (2027-01-02), refines D-018
`nodeLinker: hoisted` is on, and the copy in `Documents\journal_app` is no longer used.
**Why:** Windows' 260-character path limit broke the Android build with pnpm's default layout.
**Consequence:** pnpm no longer catches a package importing something it didn't declare.

### D-048: Argon2id and HKDF come from `react-native-quick-crypto` (2027-01-02), answers O-4
AES stays with `expo-crypto` (D-041). **Why:** it has both functions, is active, supports React
Native 0.88, and matches Node's `crypto`, so results can be checked on the PC.
**Rejected:** `react-native-libsodium` (its HKDF is marked unstable).
**Consequence:** the app no longer runs in Expo Go; it needs the development build.

### D-049: One-time exception: full code shown for `vault-key.ts` (2027-01-02)
At the developer's request, Claude showed the real code in chat, explained step by step; the
developer puts it in the file. **Why:** the developer asked for it after the steps were taught. The
rest of the encryption is still the developer's.

## Open

| # | Question | Needed by |
|---|----------|-----------|
| O-20 | "Upload from PC" (later feature) needs something running on the PC, but D-008 says mobile only. A small web page, or sharing files to the phone? | Phase 8 |
| O-14 | Tags and milestones: in version 1, or Phase 8 as D-014 says? The design shows both. Proposed: a milestone yes/no in version 1, tags in Phase 8 | Phase 2 (table design) |
| O-15 | What "DAY 42" counts. Proposed: days since the first entry, counted by calendar day | Phase 2 |
| O-16 | What the bottom bar opens (Journey, Cards, +, Calendar, Profile), and which are in version 1. Proposed: Journey, + and Profile first | Phase 2 |
| O-17 | Deleting an entry: ask first, undo, or a bin? Proposed: ask first; the row is marked deleted, not removed, because sync needs it | Phase 2 |
| O-2 | Server-side hashing of the login key: Argon2id or bcrypt? | Phase 4 |
| O-9 | Auth tokens: short-lived access token + refresh token, or long-lived session token? | Phase 4 |
| O-12 | Runtime validation library (proposed: Zod), and whether schemas live in `packages/shared` (would change D-025) | Phase 4 |
| O-5 | Hosting for the API: Fly.io, Railway or a VPS? | Phase 7 |
| O-10 | Object storage for photos and videos | Phase 8 |
