import { Entry } from "@/types/entry";
import { SQLiteDatabase } from "expo-sqlite";
import { randomUUID } from "expo-crypto";

type EntryRow = {
  id: string;
  kind: "moment" | "entry";
  title: string | null;
  body: string;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
};

function toEntry(row: EntryRow): Entry {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    body: row.body,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export async function createMoment(db: SQLiteDatabase, body: string) {
  const now: number = Date.now();
  return await db.runAsync(
    "INSERT INTO entries (id, kind, body, created_at, updated_at) VALUES (?,?,?,?,?)",
    randomUUID(),
    "moment",
    body,
    now,
    now,
  );
}

export async function listEntries(db: SQLiteDatabase): Promise<Entry[]> {
  const rows = await db.getAllAsync<EntryRow>(
    "SELECT * FROM entries WHERE deleted_at IS NULL ORDER BY created_at DESC",
  );
  return rows.map(toEntry);
}
