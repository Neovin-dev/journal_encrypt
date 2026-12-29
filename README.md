# Moments

A private journal for your phone. You write offline, and your entries stay on the device.
The goal is end-to-end encrypted sync: the server will only ever store data it can't read.

**Status:** in development. Writing and saving moments offline works. Encryption, accounts and
sync are not built yet, so **entries are still stored unencrypted**. See
[docs/STATUS.md](docs/STATUS.md) for progress and [docs/PROJECT.md](docs/PROJECT.md) for the plan.

## What's inside

| Folder | What it is |
|---|---|
| `apps/mobile` | The app: React Native, Expo, SQLite on the phone |
| `apps/server` | The API: Node.js, Express, PostgreSQL |
| `packages/shared` | Types used by both |
| `docs` | Plan, decisions and progress |

## What you need

- [Node.js](https://nodejs.org) 24 or 26
- [pnpm](https://pnpm.io/installation) (the exact version is set in `package.json`)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/), running
- An Android phone with [Expo Go](https://expo.dev/go), on the same Wi-Fi as your PC

## Set it up (once)

Run everything from the repository's root folder.

1. Install the packages:

   ```sh
   pnpm install
   ```

2. Create your settings file:

   ```sh
   cp .env.example .env
   ```

   Open `.env` and replace `change-me` with your own password in **both** places:
   `POSTGRES_PASSWORD` and `DATABASE_URL`. Use only letters and numbers, because other
   characters can break the URL.

3. Start the database and create its tables:

   ```sh
   docker compose up -d --wait
   pnpm db:up
   ```

## Run it

Use two terminals:

```sh
pnpm dev:server
```

```sh
pnpm dev:mobile
```

Scan the QR code with Expo Go. In the app, tap the person icon at the bottom right. You should
see **"API OK, database connected"**.

The database starts again together with Docker Desktop. If it isn't running, use
`docker compose up -d --wait`.

## If something doesn't work

| Problem | Try this |
|---|---|
| The app doesn't load on the phone | Check that the phone and PC are on the same Wi-Fi |
| "Can't reach the server" | Check that `pnpm dev:server` is running. Then open `http://<PC address>:3000/api/health` in the phone's browser. If that fails too, allow Node.js through the Windows firewall for your current network type |
| The app shows the wrong server address | Create `apps/mobile/.env.local` with `EXPO_PUBLIC_API_URL=http://<PC address>:3000`, then restart `pnpm dev:mobile` |
| "The server answers, but its database is down" | Start Docker Desktop, then run `docker compose up -d --wait` |
| `password authentication failed` | The two passwords in `.env` differ, or you changed the password after the database was created |
| It doesn't work in a web browser | Expected: the app is for phones only |

You normally don't need to set the server's address: during development the app uses the PC it
was loaded from. Values starting with `EXPO_PUBLIC_` end up inside the app, so never put a
secret in one.

## Useful commands

| Command | What it does |
|---|---|
| `pnpm typecheck` | Checks the types in every package |
| `pnpm db:status` | Shows which database migrations have run |
| `pnpm db:new <name>` | Creates a new migration |
| `pnpm db:down` | Undoes the last migration |
| `docker compose down` | Stops the database and keeps its data |
