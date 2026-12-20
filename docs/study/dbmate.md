# Study notes: migrations with dbmate

*Written 2026-12-06. In this repo: `apps/server/db/migrations/` and the `db:*` scripts in
[`apps/server/package.json`](../../apps/server/package.json).*

## 1. The problem migrations solve

Your database has a **shape**: tables, columns, indexes. That shape changes as the app
grows ("add a `devices` table", "add a `deleted_at` column").

Without migrations:
- You type `CREATE TABLE ...` by hand in your local database.
- Your production database, a teammate's database and the CI database don't get it.
- Nobody knows which database has which changes.

With migrations:
- Every change to the shape is a **file** in git, like code.
- A tool runs the files **in order** on any database and **remembers which ones have run**.
- Any database can be brought to the latest shape with one command.

**One-line definition:** a migration is a numbered SQL file that moves the database
from one version to the next.

## 2. What dbmate is

A small command-line tool that runs migration files. It's written in Go, but we install
it from npm. It's **plain SQL only**: no JavaScript, no ORM. That fits this project
(D-004).

## 3. A migration file

`pnpm db:new create_notes` creates a file such as:

```
db/migrations/20261206153000_create_notes.sql
```

- The **number at the start is a timestamp** (year, month, day, hour, minute, second).
  It decides the order files run in.
- The rest is a name for humans.

Inside are two sections:

```sql
-- migrate:up
CREATE TABLE notes (
  id   serial PRIMARY KEY,
  body text NOT NULL
);

-- migrate:down
DROP TABLE notes;
```

- **up:** the change itself (move forward).
- **down:** exactly how to **undo** it (move back).

The `-- migrate:up` and `-- migrate:down` lines are required. They look like SQL
comments, but dbmate uses them to split the file.

## 4. How dbmate remembers what has run

The first time it runs, dbmate creates a table in your database:

```
schema_migrations
┌────────────────┐
│ version        │
├────────────────┤
│ 20261206153000 │  ← this file has been applied
└────────────────┘
```

- **`up`:** for each file whose number is **not** in this table, run its up section,
  then add the number.
- **`rollback`:** take the **newest** number in the table, run that file's down section,
  then remove the number.

Each migration runs inside a **transaction**: if any statement fails, the whole file is
undone and its number isn't recorded. You never end up with half a migration.

## 5. Our commands

Run these inside `apps/server`:

| Command | What it does |
|---|---|
| `pnpm db:new <name>` | Creates a new empty migration file |
| `pnpm db:up` | Runs all migrations that haven't run yet (and creates the database if it doesn't exist) |
| `pnpm db:down` | Undoes the **newest** migration only (dbmate calls this `rollback`) |
| `pnpm db:status` | Lists which migrations are applied and which are pending |

Each script is the same dbmate command plus some options:

| Option | Why |
|---|---|
| `--env-file ../../.env` | `.env` is at the repo root, two folders up, not next to `package.json` |
| `--migrations-dir db/migrations` | Where the `.sql` files live (also dbmate's default) |
| `--no-dump-schema` | Normally dbmate writes a `schema.sql` snapshot using `pg_dump`. `pg_dump` isn't installed on this PC (Postgres runs in Docker), so we turn it off |

dbmate reads the database address from **`DATABASE_URL`**, the same variable the server
uses. That's why the variable has that name.

### What happens when you run `pnpm db:status` from the root

1. The root `package.json` script `db:status` runs `pnpm --filter @journal_app/server db:status`.
2. That runs the server's `db:status` script inside `apps/server`:
   `dbmate --env-file ../../.env ... status`.
3. dbmate reads `DATABASE_URL` from `.env` and connects to Postgres.
4. It makes **two lists** and compares them:
   - the **files** in `db/migrations/` (each file name starts with a version number);
   - the **rows** in the `schema_migrations` table (versions that already ran).
5. It prints:
   - **Applied** = files whose version **is** in the table (already ran);
   - **Pending** = files whose version **is not** in the table yet (`db:up` would run them).

`status` only reads; it changes nothing. If the `schema_migrations` table doesn't exist
yet (nothing has ever run), every file counts as pending.

## 6. Why `?sslmode=disable` is in `DATABASE_URL`

dbmate tries an encrypted (SSL) connection by default. The local Docker Postgres has no
SSL set up, so the connection would fail. `?sslmode=disable` says "local database, no SSL
needed". **In production, use SSL** (`sslmode=require`).

## 7. The golden rules

1. **Never edit a migration that has already run** on any database you don't control
   (a teammate's, CI, production). That database has its number in `schema_migrations`
   and won't run the file again, so your edit never reaches it. To change something,
   **write a new migration**.
   - On your own local database only: roll back, edit, run up again. That's fine
     before the file is shared.
2. **Always write the down section**, and test it: `up`, `down`, `up` again should all work.
3. **One change per migration.** It's easier to read, review and roll back.
4. **Down must truly undo up.** If up creates a table, down drops it. If up adds a
   column, down removes it.
5. **Be careful with data:** `DROP COLUMN` in a down section deletes that column's data
   for good. Rolling back in production is a big decision.

## 8. Typical workflow

```
pnpm db:new add_devices_table    1. create the file
(write the up and down SQL)      2. edit it
pnpm db:up                       3. apply it
pnpm db:status                   4. check: Applied 1, Pending 0
pnpm db:down                     5. prove the down section works
pnpm db:up                       6. apply it again
```

## 9. Test yourself

1. What would go wrong if two developers each created tables by hand instead of using migrations?
2. Why does the file name start with a timestamp instead of 1, 2, 3?
3. Where does dbmate store which migrations have run?
4. You find a typo in a migration that's already in production. What do you do?
5. `db:down` was run once. With three migrations applied, how many are undone?
6. Why does each migration run inside a transaction?

## Further reading

- dbmate docs: https://github.com/amacneil/dbmate
- Postgres `CREATE TABLE`: https://www.postgresql.org/docs/17/sql-createtable.html
- Postgres data types: https://www.postgresql.org/docs/17/datatype.html
