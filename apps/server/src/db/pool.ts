// One shared connection pool for the whole server.
// Created once in index.ts and passed to whatever needs it (see createApp).

import pg from "pg";
import type { Pool } from "pg";

export function createPool(connectionString: string): Pool {
  const pool = new pg.Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 2000,
  });

  // An idle client can lose its connection (e.g. the database restarts).
  // Without this listener, that error would crash the whole process.
  pool.on("error", (error) => {
    console.error("Unexpected error on an idle database client:", error);
  });

  return pool;
}

// Throws if the database can't be reached. Used once at startup.
export async function checkConnection(pool: Pool): Promise<void> {
  await pool.query("SELECT 1");
}
