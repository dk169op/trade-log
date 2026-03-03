import type { IncomingMessage, ServerResponse } from "node:http";
import { getAllTrades } from "../services/trade-service.js";
import { generateExcel, generatePdf } from "../services/export-service.js";

export async function handleExport(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean> {
  if (req.method !== "GET") return false;

  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
  const path = url.pathname;

  if (path === "/export/excel") {
    const data = getAllTrades();
    const buffer = await generateExcel(data);
    const filename = `trade-log-${todayStamp()}.xlsx`;
    res.writeHead(200, {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": buffer.length,
    });
    res.end(buffer);
    return true;
  }

  if (path === "/export/pdf") {
    const data = getAllTrades();
    const buffer = await generatePdf(data);
    const filename = `trade-log-${todayStamp()}.pdf`;
    res.writeHead(200, {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": buffer.length,
    });
    res.end(buffer);
    return true;
  }

  return false;
}

function todayStamp(): string {
  return new Date().toISOString().slice(0, 10);
}
