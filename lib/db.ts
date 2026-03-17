import Database from "better-sqlite3";
import path from "node:path";

const DB_PATH = path.join(process.cwd(), "incidents.db");

// Singleton: reuse the same connection in Next.js dev (HMR safe)
declare global {
  // eslint-disable-next-line no-var
  var __db: Database.Database | undefined;
}

function openDb(): Database.Database {
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS incidents (
      id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      camera_id   TEXT NOT NULL DEFAULT 'unknown',
      camera_label TEXT NOT NULL DEFAULT 'Unknown Camera',
      type        TEXT NOT NULL DEFAULT 'SAFETY',
      severity    TEXT NOT NULL DEFAULT 'WARNING',
      description TEXT,
      confidence  REAL DEFAULT 0.0,
      image_url   TEXT,
      video_url   TEXT,
      status      TEXT NOT NULL DEFAULT 'UNACKNOWLEDGED',
      created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
      resolved_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_created_at ON incidents(created_at DESC);
  `);

  return db;
}

export const db: Database.Database =
  globalThis.__db ?? (globalThis.__db = openDb());
