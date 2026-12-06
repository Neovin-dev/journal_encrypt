# Study notes: how the server starts (the setup Claude wrote)

*Written 2026-12-06. This setup was written by Claude as a one-time exception (D-023).
Read it with the files open side by side.*

## 1. The big picture

```
.env ──► config/env.ts ──► db/pool.ts ──► index.ts ──► app.ts ──► routes/index.ts ──► routes/health.ts
text     reads + checks    creates the    starts        builds      collects all        one route
         the values        connection     everything    the app     /api routes
                           pool
```

Each file has **one job**. If something breaks, you know which file to look in.

## 2. File by file

### `src/config/env.ts`: read and check settings

- The **only** file that touches `process.env`.
- `readRequired("DATABASE_URL")`: if it's missing or empty, it **throws** with a message
  saying which variable and where to add it.
- `readPort("PORT", 3000)`: missing means use 3000. Present but not a whole number from
  1 to 65535 means throw.
- It exports `config`, a frozen object: `config.port` is a real `number` and
  `config.databaseUrl` is a `string`.

**Why throw at startup?** The check runs as soon as the file is imported, before the
server starts. A typo in `.env` stops everything **immediately** with a clear message,
instead of failing later on some random request. This is called **failing fast**.

**Why convert the port?** Everything in `process.env` is text. Before, the code was
`process.env.PORT ?? 4000`, which had the type `string | number`. Now it's always a
checked number.

### `src/db/pool.ts`: the connection pool

- `createPool(connectionString)` creates **one** `pg.Pool` with `max: 10` and adds an
  `error` listener, so a broken idle connection doesn't crash Node.
- `checkConnection(pool)` runs `SELECT 1`. It throws if the database can't be reached.

More detail: [connection-pool.md](connection-pool.md).

### `src/app.ts`: build the app (but don't start it)

- `createApp({ pool })` creates the Express app, turns on JSON parsing and mounts every
  route under `/api`.
- `AppDeps` is the type of "things the app needs". Today that's only `pool`; later maybe
  a logger or settings.

**Why a function instead of `export default app`?** Two reasons:
1. **Dependency injection:** the app receives the pool instead of importing it. A test
   can pass in a pool pointing at a test database.
2. **Building is separate from starting:** `app.ts` never calls `listen()`. Tests can
   send requests to the app without opening a real port.

### `src/routes/index.ts`: list of all routers

- `createApiRouter(deps)` creates a `Router` and plugs in sub-routers:
  `router.use("/health", createHealthRouter(deps))`.
- When you add a new feature (e.g. `auth`), you create `routes/auth.ts` and add one
  line here.

Coming from Vue: it's like the routes array in Vue Router. One place lists every path.

### `src/routes/health.ts`: the health route

- `GET /api/health` → `{ status: "ok", message: "Server is running" }`.
- It receives `deps` but doesn't use them yet. The `_` in `_deps` means "unused on
  purpose".
- **Task 7 (yours):** use `deps.pool` to ask the database something, and answer
  differently when it fails.

### `src/index.ts`: start and stop everything

In order:
1. **Import `config`.** If `.env` is wrong, the server stops here.
2. **Create the pool**, then **`await checkConnection(pool)`**.
   - If it fails: print "Is Docker running?", close the pool, and `process.exit(1)`.
   - Exit code `1` means "failed". Tools and hosting platforms use it to notice a crash.
3. **`createApp({ pool })`**, then **`app.listen(config.port)`**.
4. **Graceful shutdown** on `SIGINT` (Ctrl+C) and `SIGTERM` (sent by `tsx watch` on
   restart, and by hosting platforms):
   - `server.close()`: stop taking new requests and let running ones finish.
   - Then `pool.end()`: close the database connections.
   - Then `process.exit(0)`, where `0` means "clean exit".
   - A 10-second timer forces an exit if something hangs. `.unref()` means the timer
     itself won't keep Node alive.
   - `shuttingDown` stops a double Ctrl+C from running the shutdown twice.

**Top-level `await`:** `await checkConnection(pool)` sits outside any function. This
works because the server is an ES module (D-020).

## 3. Other changes

| What | Why |
|---|---|
| Health moved from `/health` to `/api/health` | One `/api` prefix for everything the app calls; easy to tell apart from other paths later |
| `DATABASE_URL` in `.env` rewritten | It used `${POSTGRES_USER}`. Docker fills those in, but **Node doesn't**, so it would have connected as a user literally named `${POSTGRES_USER}`. Now it holds the real values |
| `?sslmode=disable` added to `DATABASE_URL` | dbmate needs it for the local database (see [dbmate.md](dbmate.md)) |
| `.env.example` at the root | Shows a fresh clone which keys `.env` needs, with fake values. Safe to commit |
| dbmate installed, with `db:new`, `db:up`, `db:down`, `db:status` scripts | Migrations (task 6) |
| `db/migrations/.gitkeep` | Git doesn't store empty folders; this empty file keeps the folder |

## 4. What was checked

- `pnpm typecheck` passes.
- The server prints "Database connected" and "Server running on http://localhost:3000".
- `GET /api/health` answers.
- `PORT=abc` → `Error: PORT must be a whole number between 1 and 65535, got "abc".`
- No `DATABASE_URL` → `Error: Missing environment variable DATABASE_URL. Add it to .env (see .env.example).`
- `pnpm db:status` connects: Applied 0, Pending 0.

## 5. Try it yourself

1. Stop Docker Desktop and run `pnpm dev`. Which message do you see, and which line of
   `index.ts` printed it?
2. Start the server and press Ctrl+C. Follow the shutdown messages through `index.ts`.
3. In `routes/health.ts`, why is the parameter called `_deps` and not `deps`?
4. To add `GET /api/time`, which two files would you touch?
