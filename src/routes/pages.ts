import type { IncomingMessage, ServerResponse } from "node:http";
import { getTradesByDay, getTradesByWeek, getTradesByMonth } from "../services/trade-service.js";
import { renderDayView } from "../views/day-view.js";
import { renderWeekView } from "../views/week-view.js";
import { renderMonthView } from "../views/month-view.js";

export function handlePages(req: IncomingMessage, res: ServerResponse): boolean {
  if (req.method !== "GET") return false;

  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
  const path = url.pathname;
  const today = new Date().toISOString().slice(0, 10);

  // GET / — Month view (default landing page)
  if (path === "/") {
    const date = url.searchParams.get("date") ?? today;
    const data = getTradesByMonth(date);
    html(res, renderMonthView(date, data));
    return true;
  }

  // GET /day
  if (path === "/day") {
    const date = url.searchParams.get("date") ?? today;
    const data = getTradesByDay(date);
    html(res, renderDayView(date, data));
    return true;
  }

  // GET /week
  if (path === "/week") {
    const date = url.searchParams.get("date") ?? today;
    const data = getTradesByWeek(date);
    html(res, renderWeekView(date, data));
    return true;
  }

  // GET /month
  if (path === "/month") {
    const date = url.searchParams.get("date") ?? today;
    const data = getTradesByMonth(date);
    html(res, renderMonthView(date, data));
    return true;
  }

  return false;
}

function html(res: ServerResponse, body: string): void {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(body);
}
