import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { handleApi } from "./routes/api.js";
import { handleExport } from "./routes/export.js";
import { handlePages } from "./routes/pages.js";
import { ValidationError } from "./services/trade-service.js";
import { getDb, closeDb } from "./db/database.js";

const PORT = parseInt(process.env.PORT ?? "3000", 10);

const MIME: Record<string, string> = {
  ".css": "text/css",
  ".js": "application/javascript",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

const server = createServer(async (req, res) => {
  try {
    // Static files
    if (req.method === "GET" && req.url && !req.url.includes("..")) {
      const ext = path.extname(req.url.split("?")[0]);
      if (MIME[ext]) {
        const filePath = path.join(process.cwd(), "public", req.url.split("?")[0]);
        try {
          const content = await readFile(filePath);
          res.writeHead(200, { "Content-Type": MIME[ext] });
          res.end(content);
          return;
        } catch {
          // fall through
        }
      }
    }

    // API routes
    const handled = await handleApi(req, res);
    if (handled) return;

    // Export routes
    const exported = await handleExport(req, res);
    if (exported) return;

    // Page routes
    if (handlePages(req, res)) return;

    // 404
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  } catch (err) {
    if (err instanceof ValidationError) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: err.message }));
      return;
    }
    console.error(err);
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Internal server error" }));
  }
});

// Initialize DB on startup
getDb();

server.listen(PORT, () => {
  console.log(`Trade Log running at http://localhost:${PORT}`);
});

process.on("SIGINT", () => {
  closeDb();
  process.exit(0);
});
