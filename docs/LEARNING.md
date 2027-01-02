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
- [How encryption works](study/encryption.md): every flow from first start to a new phone, what
  is encrypted where, what it does not protect against (2026-12-29)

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

### Types vs runtime validation (2026-12-28)

**The idea:** TypeScript checks our code before it runs, then disappears. It can't check
data that arrives while the app is running. Validate at the **boundary**, where outside data
enters, and trust the types after that.

| Data | Check at runtime? |
|---|---|
| Values typed in our own files (sample entries) | No, TypeScript is enough |
| Our own SQLite rows | Light: convert each row to an `Entry` in one place |
| What a user types in a form | Yes |
| Requests reaching the server | Yes, always: anyone can call it |
| Server responses, decrypted or restored entries | Yes |

- Zod describes a shape once and gives both the runtime check and the TypeScript type.
- **Dates are a gap in the types:** `new Date("abc")` is still a `Date`, but an invalid one.
  Test it with `Number.isNaN(date.getTime())`.
- `new Date(2026, 11, 28)` is 28 December: months start at 0. Too-large days roll over
  silently, so `new Date(2026, 1, 31)` becomes 3 March.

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

## App architecture

### Local-first (2026-12-21)

**The idea:** the phone's own database is the real copy of the data. The app reads and
writes there, so it works the same with or without internet. The server keeps a copy for
backup and for other devices, and syncs in the background.

| | Server-first (most apps) | Local-first (Moments) |
|---|---|---|
| Where the data lives | On the server | On the phone (SQLite) |
| Saving an entry | Send it, wait for the answer | Write it to the phone at once |
| No internet | Error or spinner | Works normally |
| What the server does | Stores and checks everything | Backup and sync |

**Why Moments uses it:** writing feels instant, it works anywhere, and it fits end-to-end
encryption: the phone has the plain text, so only it can encrypt, and the server only ever
gets encrypted copies (D-002, D-009).

**The hard parts:**
- **Sync:** each device must find out what changed since it last asked (Phase 5).
- **Conflicts:** the same entry edited on two offline phones; Moments keeps both (D-012).
- **Deletes:** a deleted entry is kept as a "tombstone" so other devices learn about it.
- **IDs:** made on the phone as UUIDs, because the server isn't there to count.

**Phase order follows from it:** Phase 2 builds the app on the phone alone; the server's
real work starts with accounts (Phase 3) and sync (Phase 5).

**Compared with WhatsApp (2026-12-27):** also stores messages on the phone and encrypts end
to end. Its server mostly passes messages on and deletes them once delivered; the backup is
a separate copy in Google Drive or iCloud. The Moments server keeps the encrypted entries,
because it is also the backup.

### Storage on the phone (2026-12-27)

| Kind | Example | Good for | In Moments |
|---|---|---|---|
| Key-value | AsyncStorage, MMKV | small settings | theme, last filter |
| Secure key-value | Expo SecureStore | small secrets | keys and tokens |
| Database | SQLite (`expo-sqlite`) | many records, searching, sorting | entries |
| Files | `expo-file-system` | big things | photos and videos (Phase 8) |

- SQLite is a library inside the app that reads and writes one file. There is no server, port,
  user or password, unlike Postgres.
- The file sits in the app's private folder. The path differs between phones and between
  Android and iOS, but `expo-sqlite` finds it from a file name; the SQL is the same.
- Other apps can't open the folder. Uninstalling the app or clearing its data deletes it.
- What does vary: the app's version. An old install has old tables, so the app itself must
  run migrations when it opens.
- To check in Phase 4: Android can include app data in the phone's own Google backup, so
  entries should be encrypted in the file, or that backup turned off.

## Backend structure

### Tables vs queries: the server's layers (2026-12-06)

**The idea:** the **shape** of the data and the **use** of the data live in different places.

| Layer | Folder | Job | Knows about |
|---|---|---|---|
| Migrations | `apps/server/db/migrations/` | Shape: `CREATE TABLE`, `ALTER TABLE`, indexes. Runs once per database | SQL only |
| Repositories | `apps/server/src/repositories/` | Use: `SELECT`, `INSERT`, `UPDATE`, `DELETE`. One file per table, one function per query | SQL and the pool, nothing about HTTP |
| Routes | `apps/server/src/routes/` | Paths only: which method and URL calls which controller function | Express `Router`, nothing else |
| Controllers | `apps/server/src/controller/` | HTTP: read the request, validate it, call repositories, send the response | HTTP, never writes SQL |
| Shared types | `packages/shared/` | Request and response shapes used by both the app and the server | Types only |

- A request flows like this: route → controller → repository → pool → Postgres (D-024).
- Repositories turn database rows (`snake_case`) into TypeScript objects (`camelCase`).
- Repository functions take the pool (or a transaction client) as a parameter, so
  several of them can run inside one transaction.
- Table habits: plural `snake_case` names, `NOT NULL` unless empty is meaningful,
  `created_at` / `updated_at` as `timestamptz`, a foreign key for every link between
  tables, an index for every column you search by.
- Local-first consequence: entries are created on the phone while offline, so their IDs
  will be **UUIDs** made on the device, not numbers counted by the server.

### Who passes `req` and `res` to a handler (2026-12-20)

- `router.get("/", createGetHealth(deps))` calls the **outer** function once, at startup.
  It returns the **inner** function (the handler), which Express stores.
- On each matching request, **Express** calls the stored handler as `handler(req, res, next)`.
  Same idea as `button.addEventListener("click", fn)`: the browser passes `event` to `fn`.
- The order of the parameters matters, not their names. `_req` means "unused on purpose".
- The inner function still sees `deps` because of a **closure**.

### Health checks in production: liveness vs readiness (2026-12-20)

- **Liveness** ("is the process running?"): returns 200 and checks nothing else. If it
  fails, the platform **restarts** the server.
- **Readiness** ("can it do useful work?"): also checks what every request needs, here
  Postgres with `SELECT 1`. If it fails, the platform **stops sending traffic** (503).
- Never put the database in the liveness check: a database outage would make the platform
  restart healthy servers over and over, which fixes nothing.
- Keep checks cheap, give them a short timeout, and never return error details.
- This repo: one `/api/health` that checks the database (readiness style). Consider
  splitting off a liveness route in Phase 7, depending on the host (O-5).

### Server, database, schema, table (2026-12-13)

- One Postgres **server** (our Docker container) holds several **databases**. Each
  database holds **schemas**, and each schema holds **tables**:
  `server (localhost:5433) → database (journaler) → schema (public) → table (client)`.
- Databases are fully separate: one connection sees only one database, and queries can't
  join across databases. Schemas inside one database *can* be mixed in a query.
- Built-in databases: `postgres` (an empty default to connect to for admin work),
  `template1` (copied each time `CREATE DATABASE` runs), `template0` (an untouched
  backup of the template). `journaler` was created by `POSTGRES_DB` in `.env`.
- Tools must point at the right database: `DATABASE_URL` ends in `/journaler`, and
  DataGrip's "Database" field must say `journaler` too.
- The other project's container on port 5432 is a different **server**, not just another database.

### ORM schema files vs hand-written migrations (2026-12-07)

- **Both approaches end in migration files.** An ORM like Prisma or Drizzle has you edit
  a schema file describing the *final* shape. Its tool compares that with the last
  state and **generates** the SQL migration (`prisma migrate dev`). With dbmate you
  **write** that SQL yourself.
- **Declarative** (ORM: "this is how it should look") vs **imperative** (dbmate: "these
  are the steps to get there").
- **Hand-written costs:** more typing; the current shape is spread over many files (look
  in the database with `\d table`, or at the latest migrations); TypeScript row types
  are written by hand in the repositories, while an ORM generates them.
- **Hand-written gains:** you learn the SQL; full control (renames, data moves,
  constraints and indexes the ORM can't express); no surprises like a generated "drop
  column and add a new one" for a rename, which loses data. Even ORM users must read
  and sometimes edit the generated SQL, so this skill carries over.
- Changing a table later = a **new** migration with `ALTER TABLE`; never edit the old one.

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

### Components, JSX and styles (2026-12-20)

**The idea:** a component is a function that returns what to show. There is no separate
template; the markup (JSX) is written inside the function.

- The name starts with a capital letter; lowercase tags are treated as built-in elements.
- `{ }` in JSX holds any JavaScript expression. It replaces both `{{ }}` and `:prop`.
- A component returns one outer element; `<>...</>` groups several without adding one.
- Styles are objects from `StyleSheet.create`, passed with `style={styles.name}`. There
  are no CSS classes, and styles don't pass from a `View` down to the `Text` inside it.
- In Expo Router each file in `src/app/` is a screen, and its default export is what is
  shown. `_layout.tsx` wraps the screens, like a Nuxt layout.

**In this repo:** `apps/mobile/src/app/index.tsx` and `_layout.tsx`.

### How the mobile app starts (2026-12-21)

1. `package.json` has `"main": "expo-router/entry"`: Expo Router starts the app, so there
   is no `main.ts` / `createApp().mount()` of our own.
2. Expo Router reads the file names in `src/app/` and makes one route per file.
3. It shows `_layout.tsx` first. This is the frame around the screens, not a screen itself.
4. The layout returns `<Stack />`, which shows the current screen. Screens pile up like
   cards: opening one puts it on top, going back removes it. Vue's nearest match is
   `<router-view />`, but the screens underneath stay alive.
5. The first screen is `index.tsx` (the path `/`).

The layout is the place for things every screen shares: headers, theme, later the login check.

**Different layouts for different screens:** a `_layout.tsx` covers its own folder and the
folders inside it. Give a group of screens its own folder and layout to change their frame;
the root layout still wraps it. A folder name in brackets, like `(auth)`, groups screens
without adding to the path. To change only one screen's title or hide its top bar, use that
screen's `options` in the layout instead of a new layout.

### Development builds (2027-01-02)

- **Two halves:** the **native part** (Kotlin/Java/C++, compiled into the installed APK) and the
  **JavaScript part** (our `src/`, sent by Metro while developing).
- **Expo Go** is a ready-made native part with a fixed set of libraries. JavaScript can't add
  native code to it, so a library like `react-native-quick-crypto` needs our own native part.
- **Development build:** our own app with the libraries we chose, plus developer tools
  (`expo-dev-client`). It still loads JavaScript from Metro, so edits still appear at once.
- **Preview / production build:** the JavaScript is packed inside, so no PC is needed.
- **Rebuild only when the native part changes:** a new native library, native settings in
  `app.json` (name, icon, plugins), or an Expo SDK upgrade.
- **A separate app:** a different package name means its own SQLite and SecureStore, so nothing
  moves over from Expo Go.

### Tags used on the home screen (2026-12-21)

| Tag | From | Web match |
|---|---|---|
| `View` | react-native | `<div>`, always a flex column |
| `Text` | react-native | `<p>` / `<span>`; all text must be in one |
| `Pressable` | react-native | `<button>` without any default look |
| `ScrollView` | react-native | a `<div>` with `overflow: auto`; a `View` never scrolls |
| `SafeAreaView` | react-native-safe-area-context | a `<div>` padded away from the camera and system bars |
| `SymbolView` | expo-symbols | an icon |
| `StatusBar` | expo-status-bar | none; sets the colour of the phone's clock and battery icons |
| `Stack` | expo-router | `<router-view />` |
| `<>...</>` | React | Vue's multiple root elements; groups without adding a box |

- `style={[a, b]}` combines styles; the later one wins, like two CSS classes.
- A `ScrollView` has two styles: `style` for the window, `contentContainerStyle` for the
  content that moves inside it.
- `@/` in an import means `apps/mobile/src/`.
- Screens go in `src/app/`; pieces of screens go in `src/components/`, because every file in
  `src/app/` becomes a route.

### Props (2026-12-27)

**The idea:** a component is a function, and props are its one argument: an object holding
everything the parent wrote as attributes. Vue's match is `defineProps`.

- `<Greeting name="Sam" age={20} />` calls `Greeting({ name: "Sam", age: 20 })`.
- Text can use quotes; every other value (number, boolean, object, variable) needs `{ }`.
- `function Greeting({ name }: GreetingProps)` takes `name` out of the object. The type
  describes the whole object, so it goes after the closing brace.
- `name?: string` makes a prop optional; a default is written `{ name = "Guest" }`.
- Props go one way, parent to child, and are read-only. To change one, the parent changes
  its own value and passes the new one.
- Unlike Vue, taking props out of the object is safe: the function runs again with new
  values on every render, so there is no reactivity to lose.

### Lists, children and conditional rendering (2026-12-27)

- **Lists:** `{items.map((item) => <Row key={item.id} />)}` replaces `v-for`. JSX can hold an
  array of elements, so plain JavaScript `map` is enough.
- **`key`** goes on the outermost element inside `map`. Use the item's id, not the index:
  with an index, deleting the first item makes React match the wrong rows.
- **`children`** is the prop holding whatever is written between a component's tags, like
  Vue's default `<slot />`. Its type is `ReactNode`.
- **Conditions:** `cond ? <A /> : <B />` replaces `v-if` / `v-else`; `cond && <A />` replaces a
  lone `v-if`. With `&&`, use a real boolean: `items.length && ...` gives `0` when empty,
  and React Native crashes on a bare number outside `<Text>`.

### Data flow (2026-12-28)

**The idea:** data goes down through props, and requests to change it go up through function
calls. Each piece of data has one owner: the component that holds its state. The screen is
the result of the current data (UI = f(state)).

- **Child to parent:** there is no `emit`. The parent passes a function (`onSave`), and the
  child calls it. By convention the prop is `onX` and the parent's function is `handleX`.
- **Siblings:** move the state up to their closest shared parent ("lifting state up").
- **Two-way input:** there is no `v-model`; pass `value` down and `onChangeText` for changes.
- **Far-apart components:** Context, like `provide` / `inject`. Use it for things many screens
  need (theme, logged-in user), not to skip one or two levels of props.
- **Between screens:** pass a small value such as an id in the route, then load the data.
- **Derived values:** calculate them during render instead of storing them in state.

### Styling in React Native vs CSS (2026-12-27)

- **No selectors, nesting or cascade.** Every element gets its own `style`; a parent can't
  style its children. Order in the `style={[a, b]}` array replaces specificity.
- **No inheritance from `View` to `Text`.** Only a `Text` inside a `Text` inherits.
- **Avoiding repetition:** shared values in `theme.ts`, and small reusable components (for
  example one text component with a few variants) instead of shared classes.
- **Different defaults:** every `View` is a flex column, `flexShrink` is 0, sizes include
  padding and border.
- **Different values:** numbers without `px`; `lineHeight` is a size, not a multiplier;
  `paddingHorizontal` / `paddingVertical` instead of `padding: 10px 20px`.
- **Missing:** `:hover`, `::before`, media queries. Use `Pressable`'s pressed state, an extra
  `View`, and `useWindowDimensions`.

---

## Encryption

Longer notes: [How encryption works](study/encryption.md).

### The kinds of cryptography (2026-12-29)

- **Encoding** (base64) changes the format and protects nothing. **Hashing** is one-way.
  **Encryption** can be undone, but only with the key.
- **Symmetric** (AES, ChaCha20): one key locks and unlocks; fast. Used for entries.
- **Asymmetric** (RSA, X25519): a public key locks, a private key unlocks. For sharing with other
  people and for HTTPS, so Moments doesn't need its own.
- **Modes:** ECB shows patterns, CBC hides text but doesn't notice changes, GCM does both.
- **Fast hash** (SHA-256) for data; **slow hash** (Argon2id) for passwords; **HKDF** splits one
  strong key into several.
- **Envelope encryption:** one key encrypts the data, another encrypts that key.
- **Where it happens:** in transit (HTTPS), at rest (disk; the server can still read it), end to
  end (only the user's devices can read it).

### From password to key (2027-01-02)

- **Argon2id settings:** memory (in KiB), passes (rounds) and parallelism (lanes). They change the
  result, so they are saved with the salt. Each guess costs an attacker the same time and memory.
- **Same inputs, same key.** That is why nothing secret has to be saved: the key is made again each time.
- **HKDF's label** (`info`) gives independent keys from one root. HKDF is fast, so it must never be
  used on a password directly.
- **Unicode:** "é" can be stored in two ways that look the same. `normalize("NFKC")` makes them equal.
- **Known answer test:** fixed input, answer worked out by another program (Node), compared on the phone.
- **Callback to promise:** older APIs hand the result to a function; `new Promise` lets you `await` it.

### Keys, nonces, tags and bytes (2026-12-29)

- **Bytes, not text:** ciphers work on bytes. `TextEncoder` turns text into bytes and
  `TextDecoder` turns them back. In `expo-crypto`, a string is read as base64, so plain text
  must be turned into bytes first.
- **Key:** 32 random bytes. The same key locks and unlocks. It must come from a secure random
  source, never from `Math.random`.
- **Nonce:** a random number used once. It makes the same text look different every time. It is
  not secret and is stored with the result. Reusing one with the same key breaks AES-GCM.
- **Tag:** a 16-byte seal. If the bytes, the key or the extra data don't match, decrypting fails
  instead of giving wrong text.
- **Additional data:** not hidden, only checked. Using the entry id ties the text to its row.
- **SecureStore:** small strings protected by Android's Keystore. Lost when the app is uninstalled.

---

## Working with Claude across sessions

### What Claude reads automatically (2026-11-29)

- Loaded every session: `CLAUDE.md`, files it imports with an `@path` line (which can
  import further files), the memory index, and a git status snapshot.
- Everything else (source files, unlinked docs) is read only on demand. A normal
  Markdown link is not loaded automatically; an `@` import is.
- Continuity between sessions comes only from what's written down: `CLAUDE.md`, `docs/`
  (STATUS, DECISIONS, the current phase file), memory and git history.
