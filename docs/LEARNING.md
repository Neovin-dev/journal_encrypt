# Learning Log

Concepts explained while building this project, so they can be looked up later. One
section per concept: the idea, the key points, and where it shows up in this repo.
Newest topics are added at the end of their group.

## Study notes (longer, one topic each)

- [Connection pools](study/connection-pool.md): why a pool, `Pool` vs `Client`,
  `pool.query` vs `pool.connect`, `$1` parameters, the `error` event (2026-12-06)
- [Migrations with dbmate](study/dbmate.md): up/down files, `schema_migrations`, our
  `db:*` scripts, the golden rules (2026-12-06)
- [How the server starts](study/server-setup.md): a walkthrough of the setup Claude
  wrote under D-023, file by file (2026-12-06)

---

## Monorepo and packages

### Package names and scopes (`@journal_app/...`) (2026-12-01)

**The idea:** the `name` field in `package.json` is a package's identity. The folder name
doesn't matter to Node or pnpm.

**Where the name is used in this repo:**
- **Imports:** `from "@journal_app/shared"` makes Node look for that exact name in `node_modules`.
- **Dependencies:** `"@journal_app/shared": "workspace:*"` in a consumer's `package.json`.
- **Commands:** `pnpm --filter @journal_app/server dev`.
- **Lockfile:** `pnpm-lock.yaml` records what was linked or installed.

pnpm links workspace dependencies with a symlink:
`apps/server/node_modules/@journal_app/shared` → `packages/shared`.

**Collision with public npm:** for a bare name with a normal version range (`"shared":
"^1.0.0"`), pnpm (version 9 and later) may download the public npm package of that name
instead of using the local one. Attackers exploit this on purpose by publishing a public
package with the same name as an internal one, hoping builds install theirs. This is
called a **dependency confusion attack**.

**Three layers of protection:**
1. **`workspace:*`** as the version means "must be in this workspace". If it isn't found
   locally, the install fails loudly instead of falling back to npm. This is the main
   protection.
2. **A scope** (`@journal_app/`) makes clashes unlikely and makes imports read as "ours".
   Unclaimed scopes can be registered by anyone on npm, so a scope alone doesn't close the risk.
3. **`"private": true`** in every workspace's `package.json` stops your own code from
   being published to npm by accident.

**Format detail:** `@journal_app/server` is a scoped name, and the `@` is required.
`journal_app/server` is not a valid package name; as a dependency version it means
"install from this GitHub repository".

### pnpm workspaces (2026-11-29)

- The workspace list lives in `pnpm-workspace.yaml`, not in `package.json`.
- Install from the root only; there is one `pnpm-lock.yaml` for the whole repo.
- Add a dependency to one package: `pnpm add <pkg> --filter <name>`; to the root: `-w`.
- `pnpm -r <script>` runs a script in every workspace that has it.
- pnpm's default layout is **isolated**: a shared store plus symlinks, and a package can
  only import what it declares. npm's hoisting lets packages accidentally use each other's
  dependencies, which works locally and breaks when one package is deployed alone.
- Expo SDK 54+ supports isolated installs; `nodeLinker: hoisted` is the fallback.
- Only one copy of React and React Native may exist in the repo (`pnpm why react-native`).

---

## TypeScript configuration

### Shared base config vs per-package config (2026-11-29)

- `tsconfig.base.json` at the root holds options that are true **everywhere**: strictness
  and safety (`strict`, `noUncheckedIndexedAccess`, `isolatedModules`, ...).
- Each package's `tsconfig.json` uses `extends` and adds options that depend on **where
  the code runs**: `target`, `lib`, `module`, `moduleResolution`, `jsx`, `types`.
- The child's options override the base. `files` and `include` resolve relative to the
  file they're written in, so they stay out of the base.
- `extends` can take an array (TypeScript 5.0+); later entries win. The mobile app will
  extend Expo's base first and ours last, which is why the base must not contain Node
  options like `NodeNext`.
- `noUncheckedIndexedAccess` types `entries[0]` as `Entry | undefined`, which `strict`
  alone doesn't do.
- `isolatedModules` exists because Metro and `tsx` compile one file at a time and don't
  type-check. Type errors are caught by `tsc` via the `typecheck` script.

### How TypeScript actually runs (2026-12-01)

**The idea:** no JavaScript engine runs TypeScript. Types are always **removed** first
("type stripping" or "transpiling"), and only JavaScript runs. Type checking is a
completely separate step.

| Where | Who removes the types | When | Files written? |
|---|---|---|---|
| Server, development | `tsx` (uses esbuild) | On the fly, file by file, as Node imports them | No, in memory only |
| Server, production | `tsc` (or a bundler) | Once, in a build step | Yes, `dist/*.js`, then `node dist/index.js` |
| Mobile app | Metro bundler with Babel | Per file, then bundled into one JS bundle sent to Expo Go | Bundle only |
| Type checking | `tsc --noEmit` (the `typecheck` script) | When you run it (and in CI) | No, only reports errors |

**Key consequences:**
- `tsx` and Metro **don't type-check**. Code with type errors still runs; only `tsc` catches them.
- Types **don't exist at runtime**. A request body typed as `CreateEntryRequest` can contain
  anything; the server needs **runtime validation** of input (Phase 3 onwards).
- Node 23.6+ can also strip types itself (`node src/index.ts`), but only for "erasable"
  syntax (no `enum`, `namespace` or constructor parameter properties).
- `packages/shared` is consumed as `.ts` source in development (tsx and Metro handle it),
  but a production `node dist/...` build must compile or bundle it too (task 8 decision).

### ES modules in Node (`"type": "module"`, `NodeNext`) (2026-11-29)

- With `NodeNext`, the nearest `package.json`'s `"type"` decides whether a file is an ES
  module or CommonJS.
- Relative imports need the **`.js` extension even in `.ts` files** (`./app.js`), because
  Node loads the compiled file and TypeScript doesn't rewrite import paths.
- `__dirname` and `require` don't exist; use `import.meta.dirname` / `import.meta.url`.
- `verbatimModuleSyntax` requires `import type` for type-only imports.

---

## Docker and networking

### Port mapping `HOST:CONTAINER` (2026-11-29)

- A container has its own network and ports. Postgres listens on **5432 inside** the
  container, no matter what the host side is.
- `ports: "5433:5432"` means "PC port 5433 → container port 5432". Left side: your PC,
  change it freely to avoid clashes. Right side: whatever the program inside listens on.
- `5433:5433` forwarded to a port where nothing listens. Symptoms look like auth or
  network errors ("connection refused", "closed unexpectedly").
- The healthcheck passed anyway because `pg_isready` runs **inside** the container over a
  Unix socket and never goes through the port mapping. "Healthy" means Postgres runs, not
  that the PC can reach it.
- To make `5433:5433` work, Postgres itself must listen on 5433 (`PGPORT=5433`, which the
  server and `pg_isready` both read). Simpler to keep `5433:5432`.
- Container to container on the same Compose network uses the service name and the
  **container** port (`db:5432`); the host port doesn't matter there.

### `0.0.0.0` vs `127.0.0.1` (2026-11-29)

- `0.0.0.0` means listen on **every** network interface: loopback, Wi-Fi (`192.168.1.8`),
  and virtual adapters. `ports: "5433:5432"` is shorthand for `0.0.0.0:5433:5432`.
- On this PC, Docker Desktop has a Windows Firewall allow rule even on the Public network
  profile, so a published port is reachable from the whole Wi-Fi network.
- Bind databases to `127.0.0.1` so only this machine can connect.
- The **server** is the opposite: it must listen on `0.0.0.0` so the phone can reach it.

### Environment variables and `.env` files (2026-12-01)

**The idea:** a `.env` file is just a text file. Nothing reads it unless a tool is told
to. Programs only see **environment variables**, which belong to a process and are
inherited from whatever started it.

- **Docker Compose** reads `.env` next to the compose file automatically, but only to fill
  `${VAR}` placeholders in the compose file. The values reach Postgres because the
  `environment:` section passes them into the container's environment. Postgres never
  reads the file.
- **Node** reads no file by default. `process.env` only has what the shell or parent
  process gave it. You load a file explicitly: `node --env-file=...` (built in since
  Node 20.6, and `tsx` passes it through), or the `dotenv` package.
- **Format:** `KEY=value` is the standard. Node's loader does no variable expansion, so
  `DATABASE_URL` must be written out in full.
- **Production:** no `.env` file at all; the hosting platform sets real environment
  variables. Code reads `process.env` the same way in both cases.
- **Good practices:** read `process.env` in one config module, validate required values
  at startup (fail fast), commit a `.env.example` with keys but no secrets.
- `tsx watch` restarts on code changes, not on `.env` changes; restart it manually.

### Postgres container credentials (2026-11-30)

- `POSTGRES_USER` / `POSTGRES_PASSWORD` are only applied when the data volume is first
  created. Changing them later does nothing until the volume is recreated
  (`docker compose down -v`) or the password is changed with SQL.
- Compose substitutes `${VAR}` from a `.env` file next to the compose file. Inside a
  `CMD-SHELL` healthcheck, `$$VAR` lets the container's shell expand its own variable.

---

## React for a Vue developer

### Concept map (2026-11-29)

| Vue | React |
|---|---|
| `<template>`, `v-if`, `v-for` | JSX, `&&` / ternary, `.map()` with `key` |
| `ref()` / `reactive()` | `useState`; never mutate, call the setter with a new value |
| `computed` | compute during render; `useMemo` only if expensive |
| `watch` / `watchEffect` | `useEffect` with an explicit dependency array |
| `onMounted` / `onUnmounted` | `useEffect(..., [])` and its cleanup function |
| props + `emit` | props + callback props (`onSave`) |
| `v-model` | controlled input: `value` + `onChangeText` |
| `provide` / `inject` | Context |
| composables | custom hooks (only called at the top level) |
| slots | `children` / component props |

**The big shift:** Vue's `setup()` runs once and reactivity updates only what changed.
A React component function **re-runs on every state change**. That's why state is a
snapshot per render, mutation isn't detected, closures can go stale, and dependency
arrays matter.

**React Native vs web React:** `View` / `Text` / `Pressable` instead of HTML, `StyleSheet`
with flexbox only (column by default), all text inside `<Text>`, device APIs instead of
browser APIs.

---

## Working with Claude across sessions

### What Claude reads automatically (2026-11-29)

- Loaded every session: `CLAUDE.md`, files it imports with an `@path` line (which can
  import further files), the memory index, and a git status snapshot.
- Everything else (source files, unlinked docs) is read only on demand. A normal
  Markdown link is not loaded automatically; an `@` import is.
- Continuity between sessions comes only from what's written down: `CLAUDE.md`, `docs/`
  (STATUS, DECISIONS, the current phase file), memory and git history.
