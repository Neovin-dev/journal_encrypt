# Study notes: database connection pools

*Written 2026-12-06. In this repo: [`apps/server/src/db/pool.ts`](../../apps/server/src/db/pool.ts).*

## 1. The problem a pool solves

Talking to Postgres needs a **connection**: an open line between your server and the
database. Opening one is slow and costly:

- a network handshake,
- logging in (checking the user and password),
- Postgres starting a **new process** just for that connection, using several MB of memory.

That can take 20–50 ms, often longer than the query itself.

Now imagine a new connection for every HTTP request:

- **Slow:** each request pays the setup cost again.
- **Dangerous:** Postgres allows only about **100 connections** by default
  (`max_connections`). With 200 requests at once, half of them fail with
  "too many clients".

## 2. What a pool is

A pool is a **small group of connections that stay open and get reused**.

Think of a library with 10 copies of one book:
- You **borrow** a copy, read it, and **give it back**.
- If all 10 are borrowed, you **wait in line** until one comes back.
- The library never prints a new book for each reader.

```
request A ──┐
request B ──┤      ┌─────────── pool (max 10) ───────────┐
request C ──┼────► │ conn1  conn2  conn3  ...  conn10    │ ────► Postgres
   ...      │      └─────────────────────────────────────┘
request Z ──┘   (extra requests wait for a free connection)
```

Benefits:
- Requests skip the setup cost, because the connection is already open.
- The number of connections has a **hard limit**, so Postgres is never flooded.

### The life of one connection (it is not a thread)

A pooled connection is an open network line to Postgres, not a thread. Node runs your
JavaScript on **one** thread; on the Postgres side, each connection has its own process.

1. The pool starts empty. Connections are opened when first needed, up to `max`.
2. `pool.query()` borrows a free connection, or opens one, or waits in line if all are busy.
3. The SQL is sent. While Postgres works, Node is free to handle other requests.
4. The result arrives and the connection goes **back to the pool, still open**.
5. The next query reuses it. It is closed only after sitting unused for 10 seconds
   (`idleTimeoutMillis`), or when `pool.end()` runs.

A connection is borrowed **per query**, not per HTTP request: a request that runs three
`pool.query()` calls may use three different connections. That is why transactions need
`pool.connect()`.

## 3. `Client` vs `Pool` in the `pg` library

| | `Client` | `Pool` |
|---|---|---|
| What it is | **One** connection | A **group** of connections |
| Good for | Scripts, one-off tasks | Servers handling many requests |
| You manage | Opening and closing it yourself | Almost nothing; it hands out and takes back connections |

A server uses a `Pool`. Create it **once** when the server starts and share it everywhere.

## 4. Settings that matter

| Option | Default | Meaning |
|---|---|---|
| `max` | 10 | The most connections open at once |
| `idleTimeoutMillis` | 10 000 | Close a connection that's been unused this long (0 means never) |
| `connectionTimeoutMillis` | 0 | How long to wait for a free connection before giving up (0 means **forever**) |

How to pick `max`: it's a **per server process** number. Two copies of the server with
`max: 10` means up to 20 connections. Keep the total well below Postgres's limit.

## 5. Two ways to run a query

### A. `pool.query(...)`: for one single query (the usual way)

The pool borrows a connection, runs the query and gives the connection back
automatically.

```ts
const result = await pool.query("SELECT now()");
```

### B. `pool.connect()`: when several queries must use the SAME connection

You need this for **transactions** (`BEGIN` ... `COMMIT`), because all the steps of a
transaction must run on one connection. You borrow the connection by hand, so **you must
give it back**:

```ts
const client = await pool.connect();
try {
  await client.query("BEGIN");
  // ... several queries ...
  await client.query("COMMIT");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release(); // ALWAYS give it back, even when there was an error
}
```

**Classic bug:** forgetting `release()`. Each forgotten connection is lost for good.
After 10 of them, the pool is empty, and every request waits forever, because
`connectionTimeoutMillis` is 0 by default. The server looks frozen but shows no error.

## 6. Parameters: never glue user input into SQL

Always pass values separately with `$1, $2, ...`:

```ts
// ❌ SQL injection: a user can type  ' OR 1=1 --
pool.query(`SELECT * FROM users WHERE email = '${email}'`);

// ✅ Postgres receives the SQL and the value separately
pool.query("SELECT * FROM users WHERE email = $1", [email]);
```

With `$1`, Postgres treats the value as **data, never as SQL code**, whatever it contains.

## 7. The `error` event

A connection can break while it's **sitting idle** in the pool, for example when the
database restarts. No query is running, so there's no `await` to catch the error. `pg`
reports it as an `error` event on the pool.

If nothing listens for that event, **Node crashes the whole process**. That's why
`pool.ts` adds `pool.on("error", ...)`: it logs the error, and the pool replaces the
broken connection with a new one.

## 8. Closing the pool

`pool.end()` waits for borrowed connections to come back, then closes everything.
Call it when the server shuts down. That's what `index.ts` does on Ctrl+C.

## 9. How this repo uses it

| Where | What happens |
|---|---|
| `db/pool.ts` → `createPool()` | Creates the pool with `max: 10` and adds the `error` listener |
| `db/pool.ts` → `checkConnection()` | Runs `SELECT 1` once at startup |
| `index.ts` | Creates **one** pool, checks it, passes it to `createApp({ pool })`, and calls `pool.end()` on shutdown |
| Routes | Get the pool from `deps.pool`; they never create their own |

**Why pass the pool in instead of importing it?** This is called **dependency
injection**. A test can create the app with a pool pointing at a test database. If every
file imported one global pool, swapping it would be hard.

## 10. Test yourself

1. Why is opening a new connection per request slow? Give two reasons.
2. With `max: 10`, what happens to the 11th request that arrives at the same moment?
3. When must you use `pool.connect()` instead of `pool.query()`?
4. What happens if you forget `client.release()` 10 times?
5. Why does a pool need an `error` listener when every query is already wrapped in `try/catch`?
6. Why is `$1` safe and `${email}` dangerous?

## Further reading

- node-postgres pooling: https://node-postgres.com/features/pooling
- node-postgres queries and parameters: https://node-postgres.com/features/queries
- Postgres connection limit: https://www.postgresql.org/docs/17/runtime-config-connection.html
