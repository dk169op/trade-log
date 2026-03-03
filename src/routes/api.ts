import type { IncomingMessage, ServerResponse } from "node:http";
import {
  createTrade,
  deleteTrade,
  getTradesByDay,
  getTradesByWeek,
  getTradesByMonth,
  validateTradeInput,
  ValidationError,
} from "../services/trade-service.js";

export async function handleApi(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
  const path = url.pathname;

  // POST /trades
  if (req.method === "POST" && path === "/trades") {
    const body = await readJson(req);
    const input = validateTradeInput(body);
    const trade = createTrade(input);
    json(res, 201, trade);
    return true;
  }

  // DELETE /trades/:id
  if (req.method === "DELETE" && path.startsWith("/trades/")) {
    const id = parseInt(path.split("/")[2], 10);
    if (isNaN(id)) {
      json(res, 400, { error: "Invalid trade ID" });
      return true;
    }
    const deleted = deleteTrade(id);
    if (!deleted) {
      json(res, 404, { error: "Trade not found" });
      return true;
    }
    json(res, 200, { ok: true });
    return true;
  }

  // GET /trades/day?date=YYYY-MM-DD
  if (req.method === "GET" && path === "/trades/day") {
    const date = url.searchParams.get("date");
    if (!date) {
      json(res, 400, { error: "date query parameter required" });
      return true;
    }
    json(res, 200, getTradesByDay(date));
    return true;
  }

  // GET /trades/week?date=YYYY-MM-DD
  if (req.method === "GET" && path === "/trades/week") {
    const date = url.searchParams.get("date");
    if (!date) {
      json(res, 400, { error: "date query parameter required" });
      return true;
    }
    json(res, 200, getTradesByWeek(date));
    return true;
  }

  // GET /trades/month?date=YYYY-MM-DD
  if (req.method === "GET" && path === "/trades/month") {
    const date = url.searchParams.get("date");
    if (!date) {
      json(res, 400, { error: "date query parameter required" });
      return true;
    }
    json(res, 200, getTradesByMonth(date));
    return true;
  }

  return false; // not handled
}

// ─── Helpers ─────────────────────────────────────────────────

function json(res: ServerResponse, status: number, data: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function readJson(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString()));
      } catch {
        reject(new ValidationError("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}
