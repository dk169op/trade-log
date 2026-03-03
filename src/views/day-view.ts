import { layout, esc, profitClass, fmtMoney } from "./layout.js";
import type { TradeSummary } from "../models/trade.js";

export function renderDayView(date: string, summary: TradeSummary): string {
  const prevDate = shiftDate(date, -1);
  const nextDate = shiftDate(date, 1);

  const tradesHtml = summary.trades.length === 0
    ? `<p class="empty">No trades logged for this day.</p>`
    : `<table class="trades-table">
        <thead>
          <tr>
            <th>Instrument</th>
            <th>P&amp;L</th>
            <th>Notes</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${summary.trades
            .map(
              (t) => `<tr>
              <td>${esc(t.instrument)}</td>
              <td class="${profitClass(t.pnl)}">${fmtMoney(t.pnl)}</td>
              <td>${t.notes ? esc(t.notes) : "—"}</td>
              <td><button class="btn-delete" data-id="${t.id}" title="Delete trade">&times;</button></td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

  return layout(
    date,
    `
    <div class="view-header">
      <a href="/day?date=${prevDate}" class="nav-arrow">&larr;</a>
      <h1>${formatDisplayDate(date)}</h1>
      <a href="/day?date=${nextDate}" class="nav-arrow">&rarr;</a>
    </div>

    <div class="total-badge ${profitClass(summary.total)}">
      Day Total: ${fmtMoney(summary.total)}
    </div>

    ${tradesHtml}

    <h2>Log a Trade</h2>
    <form id="trade-form" class="trade-form">
      <input type="hidden" name="date" value="${date}">
      <div class="form-row">
        <label>
          Instrument
          <input type="text" name="instrument" required placeholder="e.g. AAPL, ES, BTC">
        </label>
        <label>
          P&amp;L
          <input type="number" name="pnl" step="0.01" required placeholder="e.g. 150.00">
        </label>
      </div>
      <label>
        Notes (optional)
        <textarea name="notes" rows="2" placeholder="Trade notes..."></textarea>
      </label>
      <button type="submit" class="btn-primary">Add Trade</button>
    </form>

    <script>
      document.getElementById('trade-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const body = {
          date: fd.get('date'),
          instrument: fd.get('instrument'),
          pnl: parseFloat(fd.get('pnl')),
          notes: fd.get('notes') || undefined,
        };
        const res = await fetch('/trades', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (res.ok) location.reload();
        else alert('Error: ' + (await res.json()).error);
      });

      document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!confirm('Delete this trade?')) return;
          const res = await fetch('/trades/' + btn.dataset.id, { method: 'DELETE' });
          if (res.ok) location.reload();
          else alert('Error deleting trade');
        });
      });
    </script>
    `
  );
}

function shiftDate(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDisplayDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
