# Trade Log

A lightweight trade logging application with calendar views and P&L tracking.

Built with Node.js, TypeScript, and SQLite. No heavy frameworks — pure `node:http` server with server-rendered HTML.

## Features

- **Day view** — log trades, see daily P&L, add/delete trades via form
- **Week view** — 7-day grid (Mon–Sun) with per-day totals, click to drill into any day
- **Month view** — full calendar grid with per-day totals
- **Color-coded P&L** — green for profit, red for loss, neutral for zero
- **REST API** — JSON endpoints for programmatic access
- **SQLite** — local file database, zero setup

## Quick Start

```bash
npm install
npm run build
npm run seed    # optional: load 20 example trades
npm start       # http://localhost:3000
```

For development with hot reload:

```bash
npm run dev
```

## Project Structure

```
src/
├── db/
│   └── database.ts         # SQLite connection, schema, migrations
├── models/
│   └── trade.ts            # TypeScript interfaces
├── routes/
│   ├── api.ts              # REST API (JSON)
│   └── pages.ts            # Server-rendered HTML routes
├── services/
│   └── trade-service.ts    # Business logic, SQL queries, validation
├── views/
│   ├── layout.ts           # HTML shell, helpers (esc, profitClass, fmtMoney)
│   ├── day-view.ts         # Daily trade list + form
│   ├── week-view.ts        # 7-day grid
│   └── month-view.ts       # Calendar grid
├── seed.ts                 # Example seed data
└── server.ts               # HTTP server entry point
public/
└── styles.css              # All styles including profit color classes
```

## API Endpoints

### Create a trade

```bash
curl -X POST http://localhost:3000/trades \
  -H 'Content-Type: application/json' \
  -d '{"date":"2026-03-03","instrument":"ES","pnl":250.00,"notes":"Morning scalp"}'
```

### Get trades by day

```bash
curl 'http://localhost:3000/trades/day?date=2026-03-03'
```

Response:

```json
{
  "trades": [
    {
      "id": 1,
      "date": "2026-03-03",
      "instrument": "ES",
      "pnl": 250,
      "notes": "Morning scalp",
      "created_at": "2026-03-03 12:00:00"
    }
  ],
  "total": 250
}
```

### Get trades by week

```bash
curl 'http://localhost:3000/trades/week?date=2026-03-03'
```

Returns trades, week total, and per-day breakdown (`days` array).

### Get trades by month

```bash
curl 'http://localhost:3000/trades/month?date=2026-03-03'
```

Returns trades, month total, and per-day breakdown (`days` array).

### Delete a trade

```bash
curl -X DELETE http://localhost:3000/trades/1
```

## Database Schema

```sql
CREATE TABLE trades (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  date       TEXT    NOT NULL,
  instrument TEXT    NOT NULL,
  pnl        REAL    NOT NULL,
  notes      TEXT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_trades_date ON trades(date);
```

All aggregations run in SQL:

```sql
-- Day total
SELECT COALESCE(SUM(pnl), 0) AS total FROM trades WHERE date = ?

-- Week/month total
SELECT COALESCE(SUM(pnl), 0) AS total FROM trades WHERE date >= ? AND date <= ?

-- Per-day breakdown (used in week and month views)
SELECT date, COALESCE(SUM(pnl), 0) AS total
FROM trades WHERE date >= ? AND date <= ?
GROUP BY date ORDER BY date
```

## CSS Color Classes

| Class              | Condition    | Color |
|--------------------|-------------|-------|
| `.profit-positive` | total > 0   | Green |
| `.profit-negative` | total < 0   | Red   |
| `.profit-neutral`  | total === 0 | Gray  |

Applied in day view totals, week grid cells, month calendar cells, and total badges.

## Configuration

| Variable | Default | Description      |
|----------|---------|------------------|
| `PORT`   | `3000`  | HTTP server port |

```bash
PORT=8080 npm start
```

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Database**: SQLite via [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
- **Server**: `node:http` (no framework)
- **Frontend**: Server-rendered HTML with minimal inline scripts
