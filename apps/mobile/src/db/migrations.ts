import { createDataKey } from "@/crypto/data-key";
import type { SQLiteDatabase } from "expo-sqlite";

export async function migrateDatabase(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  const version = row?.user_version ?? 0;

  if (version < 1) {
    await db.execAsync(`
            CREATE TABLE entries (
            id TEXT PRIMARY KEY NOT NULL,
            kind TEXT NOT NULL CHECK(kind in ('entry', 'moment')),
            title TEXT DEFAULT NULL,
            body TEXT NOT NULL,
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL,
            deleted_at INTEGER) STRICT;
            PRAGMA user_version = 1;
            `);
  }

  if (version < 2) {
    // create a data key
    await createDataKey();

    await db.execAsync(`
            DROP TABLE IF EXISTS entries;
            CREATE TABLE entries(
            id TEXT PRIMARY KEY NOT NULL,
            content BLOB NOT NULL,
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL,
            deleted_at INTEGER
            ) STRICT;
            PRAGMA user_version = 2;
            VACUUM;
            `);
  }
}
