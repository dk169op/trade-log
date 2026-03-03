import Database from "better-sqlite3";
import { existsSync } from "node:fs";
import path from "node:path";

function resolveDbPath(): string {
  if (process.env.DB_PATH) return process.env.DB_PATH;
  // Glitch persists files in .data/
  const glitchDir = path.join(process.cwd(), ".data");
  if (existsSync(glitchDir)) return path.join(glitchDir, "trade-log.db");
  return path.join(process.cwd(), "trade-log.db");
}

const DB_PATH = resolveDbPath();

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    migrate(db);
  }
  return db;
}

function migrate(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS trades (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      date       TEXT    NOT NULL,  -- YYYY-MM-DD
      instrument TEXT    NOT NULL,
      pnl        REAL    NOT NULL,
      notes      TEXT,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_trades_date
      ON trades(date);
  `);
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}
