import { layout, profitClass, fmtMoney } from "./layout.js";
import { weekRange } from "../services/trade-service.js";
import type { DaySummary } from "../models/trade.js";

interface WeekData {
  total: number;
  days: DaySummary[];
}

export function renderWeekView(date: string, data: WeekData): string {
  const { start, end } = weekRange(date);
  const prevWeek = shiftDate(start, -7);
  const nextWeek = shiftDate(start, 7);

  // Build all 7 days Mon-Sun
  const allDays = buildWeekDays(start);
  const dayMap = new Map(data.days.map((d) => [d.date, d.total]));

  const daysHtml = allDays
    .map((d) => {
      const total = dayMap.get(d) ?? 0;
      const cls = profitClass(total);
      const label = formatShortDate(d);
      return `
        <a href="/day?date=${d}" class="week-day ${cls}">
          <div class="day-label">${label}</div>
          <div class="day-total">${fmtMoney(total)}</div>
        </a>`;
    })
    .join("");

  return layout(
    `Week of ${start}`,
    `
    <div class="view-header">
      <a href="/week?date=${prevWeek}" class="nav-arrow">&larr;</a>
      <h1>Week: ${formatShortDate(start)} — ${formatShortDate(end)}</h1>
      <a href="/week?date=${nextWeek}" class="nav-arrow">&rarr;</a>
    </div>

    <div class="total-badge ${profitClass(data.total)}">
      Week Total: ${fmtMoney(data.total)}
    </div>

    <div class="week-grid">${daysHtml}</div>
    `
  );
}

function buildWeekDays(mondayStr: string): string[] {
  const days: string[] = [];
  const d = new Date(mondayStr + "T12:00:00");
  for (let i = 0; i < 7; i++) {
    days.push(fmtLocal(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

function shiftDate(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + days);
  return fmtLocal(d);
}

function fmtLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}
