import { Entry } from "@/types/entry";
import { SQLiteDatabase } from "expo-sqlite";
import { randomUUID } from "expo-crypto";
import { decryptEntry, encryptEntry } from "@/crypto/entry-cipher";

type EntryRow = {
  id: string;
  content: Uint8Array;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
};

async function toEntry(row: EntryRow): Promise<Entry> {
  const content = await decryptEntry(row.id, row.content);

  return {
    id: row.id,
    kind: content.kind,
    title: content.title,
    body: content.body,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export async function createMoment(db: SQLiteDatabase, body: string) {
  const id = randomUUID();
  const now: number = Date.now();
  const content = await encryptEntry(id, { kind: "moment", title: null, body });

  return await db.runAsync(
    "INSERT INTO entries (id, content, created_at, updated_at) VALUES (?,?,?,?)",
    id,
    content,
    now,
    now,
  );
}

export async function listEntries(db: SQLiteDatabase): Promise<Entry[]> {
  const rows = await db.getAllAsync<EntryRow>(
    "SELECT * FROM entries WHERE deleted_at IS NULL ORDER BY created_at DESC",
  );
  return await Promise.all(rows.map(toEntry));
}
