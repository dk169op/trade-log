import { layout, profitClass, fmtMoney } from "./layout.js";
import { monthRange } from "../services/trade-service.js";
import type { DaySummary } from "../models/trade.js";

interface MonthData {
  total: number;
  days: DaySummary[];
}

export function renderMonthView(date: string, data: MonthData): string {
  const { start, end } = monthRange(date);
  const d = new Date(date + "T00:00:00");
  const year = d.getFullYear();
  const month = d.getMonth();

  const prevMonth = fmtDateLocal(new Date(year, month - 1, 1));
  const nextMonth = fmtDateLocal(new Date(year, month + 1, 1));

  const monthName = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const dayMap = new Map(data.days.map((d) => [d.date, d.total]));

  // Build calendar grid
  const firstOfMonth = new Date(year, month, 1);
  const startDow = firstOfMonth.getDay(); // 0=Sun
  const calStart = startDow === 0 ? 6 : startDow - 1; // Monday-based offset
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let cells = "";

  // Blank leading cells
  for (let i = 0; i < calStart; i++) {
    cells += `<div class="cal-cell empty"></div>`;
  }

  // Day cells
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = fmtDateLocal(new Date(year, month, day));
    const total = dayMap.get(dateStr) ?? 0;
    const cls = profitClass(total);
    cells += `
      <a href="/day?date=${dateStr}" class="cal-cell ${cls}">
        <div class="cal-day">${day}</div>
        <div class="cal-total">${fmtMoney(total)}</div>
      </a>`;
  }

  return layout(
    monthName,
    `
    <div class="view-header">
      <a href="/month?date=${prevMonth}" class="nav-arrow">&larr;</a>
      <h1>${monthName}</h1>
      <a href="/month?date=${nextMonth}" class="nav-arrow">&rarr;</a>
    </div>

    <div class="total-badge ${profitClass(data.total)}">
      Month Total: ${fmtMoney(data.total)}
    </div>

    <div class="cal-header">
      <div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div>
    </div>
    <div class="cal-grid">${cells}</div>
    `
  );
}

function fmtDateLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
