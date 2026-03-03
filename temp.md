You are a senior full-stack engineer.

I want to build a Trade Log web application using:

- Node.js
- TypeScript
- SQLite (local file database)
- Clean architecture
- Minimal UI (server-rendered HTML or very lightweight frontend)
- No heavy frameworks unless necessary

The app should allow me to log trades and view profits by day, week, and month.

====================================
CORE REQUIREMENTS
====================================

1. Calendar Views
   - Today view
   - Week view
   - Month view
   - Each view must aggregate and display total profit/loss for that period
   - Week view must show total profit for the week
   - Month view must show total profit for the month

2. Daily Total Color Rules
   Every day must visually display its total profit/loss with the following rules:

   - If total === 0 → no color (default text color)
   - If total > 0 → green
   - If total < 0 → red

   This applies in:
   - Day view
   - Week view (each day cell)
   - Month calendar view (each day cell)

   Use clean CSS classes:
   - .profit-positive
   - .profit-negative
   - .profit-neutral

3. Trade Logging
   - For each day, I can add multiple trades
   - Each trade should include:
        - Date
        - Instrument (string)
        - Profit or Loss (number, can be negative)
        - Optional notes
   - The day total = sum of all trades for that day

4. Database
   - Use SQLite
   - Persist data locally
   - Provide schema creation SQL
   - Use proper indexes for date queries
   - Use migrations if needed

5. Calculations
   - Day total = sum(trades where date = selected day)
   - Week total = sum(trades in week range)
   - Month total = sum(trades in month range)
   - All totals must be calculated via SQL queries (not in memory)

6. API Endpoints
   Create REST endpoints:

   POST   /trades
   GET    /trades/day?date=YYYY-MM-DD
   GET    /trades/week?date=YYYY-MM-DD
   GET    /trades/month?date=YYYY-MM-DD

   Each GET should return:
   - list of trades
   - total profit/loss for the period

7. Architecture
   - Use TypeScript
   - Separate:
        - routes
        - services
        - database layer
        - models
   - Keep code clean and modular
   - Use async/await properly

8. Bonus (if cleanly possible)
   - Validation
   - Basic error handling
   - Example seed data

====================================
WHAT I WANT FROM YOU
====================================

1. Full project structure
2. SQLite schema
3. All TypeScript code files
4. HTML templates (if using server rendering)
5. CSS for color rules
6. Clear explanation of how to run it
7. Sample curl commands to test endpoints
8. Example SQL aggregation queries used

Write production-quality code.
Keep it simple and clean.
Avoid unnecessary libraries.
