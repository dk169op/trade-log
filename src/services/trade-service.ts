import { getDb } from "../db/database.js";
import type { Trade, TradeInput, TradeSummary, DaySummary } from "../models/trade.js";

// ─── Validation ──────────────────────────────────────────────

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validateTradeInput(body: unknown): TradeInput {
  if (!body || typeof body !== "object") {
    throw new ValidationError("Request body must be a JSON object");
  }

  const { date, instrument, pnl, notes } = body as Record<string, unknown>;

  if (typeof date !== "string" || !DATE_RE.test(date) || isNaN(Date.parse(date))) {
    throw new ValidationError("date must be a valid YYYY-MM-DD string");
  }
  if (typeof instrument !== "string" || instrument.trim().length === 0) {
    throw new ValidationError("instrument must be a non-empty string");
  }
  if (typeof pnl !== "number" || !isFinite(pnl)) {
    throw new ValidationError("pnl must be a finite number");
  }
  if (notes !== undefined && notes !== null && typeof notes !== "string") {
    throw new ValidationError("notes must be a string or null");
  }

  return {
    date,
    instrument: instrument.trim(),
    pnl,
    notes: typeof notes === "string" ? notes : undefined,
  };
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

// ─── Queries ─────────────────────────────────────────────────

export function createTrade(input: TradeInput): Trade {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO trades (date, instrument, pnl, notes)
    VALUES (@date, @instrument, @pnl, @notes)
  `);
  const result = stmt.run({
    date: input.date,
    instrument: input.instrument,
    pnl: input.pnl,
    notes: input.notes ?? null,
  });

  return db
    .prepare("SELECT * FROM trades WHERE id = ?")
    .get(result.lastInsertRowid) as Trade;
}

export function deleteTrade(id: number): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM trades WHERE id = ?").run(id);
  return result.changes > 0;
}

/**
 * Day total = sum(trades WHERE date = ?)
 */
export function getTradesByDay(date: string): TradeSummary {
  const db = getDb();

  const trades = db
    .prepare("SELECT * FROM trades WHERE date = ? ORDER BY created_at ASC")
    .all(date) as Trade[];

  const row = db
    .prepare("SELECT COALESCE(SUM(pnl), 0) AS total FROM trades WHERE date = ?")
    .get(date) as { total: number };

  return { trades, total: row.total };
}

/**
 * Week total = sum(trades in ISO week containing `date`).
 * Returns trades grouped by day plus the week total.
 */
export function getTradesByWeek(date: string): TradeSummary & { days: DaySummary[] } {
  const db = getDb();
  const { start, end } = weekRange(date);

  const trades = db
    .prepare("SELECT * FROM trades WHERE date >= ? AND date <= ? ORDER BY date, created_at ASC")
    .all(start, end) as Trade[];

  const row = db
    .prepare("SELECT COALESCE(SUM(pnl), 0) AS total FROM trades WHERE date >= ? AND date <= ?")
    .get(start, end) as { total: number };

  const days = db
    .prepare(`
      SELECT date, COALESCE(SUM(pnl), 0) AS total
      FROM trades
      WHERE date >= ? AND date <= ?
      GROUP BY date
      ORDER BY date
    `)
    .all(start, end) as DaySummary[];

  return { trades, total: row.total, days };
}

/**
 * Month total = sum(trades in YYYY-MM).
 * Returns trades grouped by day plus the month total.
 */
export function getTradesByMonth(date: string): TradeSummary & { days: DaySummary[] } {
  const db = getDb();
  const { start, end } = monthRange(date);

  const trades = db
    .prepare("SELECT * FROM trades WHERE date >= ? AND date <= ? ORDER BY date, created_at ASC")
    .all(start, end) as Trade[];

  const row = db
    .prepare("SELECT COALESCE(SUM(pnl), 0) AS total FROM trades WHERE date >= ? AND date <= ?")
    .get(start, end) as { total: number };

  const days = db
    .prepare(`
      SELECT date, COALESCE(SUM(pnl), 0) AS total
      FROM trades
      WHERE date >= ? AND date <= ?
      GROUP BY date
      ORDER BY date
    `)
    .all(start, end) as DaySummary[];

  return { trades, total: row.total, days };
}

/**
 * All trades, ordered by date descending. Used for full export.
 */
export function getAllTrades(): TradeSummary {
  const db = getDb();

  const trades = db
    .prepare("SELECT * FROM trades ORDER BY date DESC, created_at DESC")
    .all() as Trade[];

  const row = db
    .prepare("SELECT COALESCE(SUM(pnl), 0) AS total FROM trades")
    .get() as { total: number };

  return { trades, total: row.total };
}

// ─── Date helpers ────────────────────────────────────────────

export function weekRange(dateStr: string): { start: string; end: string } {
  const d = new Date(dateStr + "T00:00:00");
  const day = d.getDay(); // 0=Sun
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diffToMon);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return { start: fmtDate(monday), end: fmtDate(sunday) };
}

export function monthRange(dateStr: string): { start: string; end: string } {
  const d = new Date(dateStr + "T00:00:00");
  const start = new Date(d.getFullYear(), d.getMonth(), 1);
  const end = new Date(d.getFullYear(), d.getMonth() + 1, 0); // last day
  return { start: fmtDate(start), end: fmtDate(end) };
}

function fmtDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
