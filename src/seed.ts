import { getDb, closeDb } from "./db/database.js";

const db = getDb();

const trades = [
  // This week
  { date: "2026-03-02", instrument: "ES", pnl: 450.00, notes: "Strong trend day" },
  { date: "2026-03-02", instrument: "NQ", pnl: -120.50, notes: "Stopped out" },
  { date: "2026-03-02", instrument: "AAPL", pnl: 85.25, notes: null },
  { date: "2026-03-03", instrument: "ES", pnl: 220.00, notes: "Morning scalps" },
  { date: "2026-03-03", instrument: "BTC", pnl: -75.00, notes: "Fakeout" },

  // Last week
  { date: "2026-02-23", instrument: "ES", pnl: 310.00, notes: "Clean breakout" },
  { date: "2026-02-24", instrument: "NQ", pnl: -200.00, notes: "Choppy session" },
  { date: "2026-02-25", instrument: "AAPL", pnl: 150.75, notes: null },
  { date: "2026-02-26", instrument: "ES", pnl: 425.50, notes: "FOMC momentum" },
  { date: "2026-02-26", instrument: "TSLA", pnl: -90.00, notes: "Bad entry" },
  { date: "2026-02-27", instrument: "ES", pnl: 180.00, notes: "Friday scalps" },

  // Earlier in February
  { date: "2026-02-16", instrument: "ES", pnl: -350.00, notes: "Overtraded" },
  { date: "2026-02-17", instrument: "NQ", pnl: 275.00, notes: "Nice reversal catch" },
  { date: "2026-02-18", instrument: "BTC", pnl: 520.00, notes: "Breakout trade" },
  { date: "2026-02-19", instrument: "ES", pnl: -45.00, notes: "Small loss" },
  { date: "2026-02-20", instrument: "AAPL", pnl: 190.00, notes: null },

  // January trades
  { date: "2026-01-15", instrument: "ES", pnl: 600.00, notes: "Great day" },
  { date: "2026-01-15", instrument: "NQ", pnl: 125.00, notes: null },
  { date: "2026-01-16", instrument: "ES", pnl: -280.00, notes: "Revenge traded" },
  { date: "2026-01-20", instrument: "BTC", pnl: 340.00, notes: "Swing trade close" },
];

const stmt = db.prepare(`
  INSERT INTO trades (date, instrument, pnl, notes)
  VALUES (@date, @instrument, @pnl, @notes)
`);

const insertAll = db.transaction(() => {
  for (const trade of trades) {
    stmt.run(trade);
  }
});

insertAll();

console.log(`Seeded ${trades.length} trades.`);
closeDb();
