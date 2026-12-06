// Entry point: read config, connect to the database, start the server,
// and shut down cleanly when the process is told to stop.

import { createApp } from "./app.js";
import { config } from "./config/env.js";
import { checkConnection, createPool } from "./db/pool.js";

const pool = createPool(config.databaseUrl);

try {
  await checkConnection(pool);
  console.log("Database connected");
} catch (error) {
  console.error("Could not connect to the database. Is Docker running?", error);
  await pool.end();
  process.exit(1);
}

const app = createApp({ pool });

const server = app.listen(config.port, (error) => {
  if (error) throw error;
  console.log(`Server running on http://localhost:${config.port}`);
});

let shuttingDown = false;

function shutdown(signal: NodeJS.Signals): void {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received, shutting down...`);

  // If something hangs (a slow request, a stuck query), exit anyway.
  setTimeout(() => {
    console.error("Shutdown took too long, forcing exit");
    process.exit(1);
  }, 10_000).unref();

  // Stop accepting requests, let running ones finish, then close the pool.
  server.close(() => {
    pool.end().then(
      () => process.exit(0),
      (error: unknown) => {
        console.error("Error while closing the database pool:", error);
        process.exit(1);
      },
    );
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
