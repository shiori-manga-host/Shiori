import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import worker from "./worker.js";
import { SQLiteD1Compat } from "./lib/sqlite-d1.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const databasePath = process.env.DATABASE_PATH || "/data/manga-host.sqlite";
const maxBodyBytes = 3 * 1024 * 1024;

fs.mkdirSync(path.dirname(databasePath), { recursive: true });
const database = new Database(databasePath);
database.pragma("journal_mode = WAL");
database.pragma("foreign_keys = ON");
database.pragma("busy_timeout = 5000");
database.pragma("synchronous = NORMAL");

const originalConsole = {
  log: console.log.bind(console),
  info: console.info.bind(console),
  warn: console.warn.bind(console),
  error: console.error.bind(console)
};
for (const level of ["log", "info", "warn", "error"]) {
  console[level] = (...args) => {
    originalConsole[level](...args);
    try {
      const message = args.map(value => value instanceof Error ? (value.stack || value.message) : typeof value === "string" ? value : JSON.stringify(value)).join(" ")
        .replace(/Bearer\\s+[^\\s]+/gi, "Bearer [redacted]")
        .replace(/(api[_-]?key|secret|password)(\\s*[:=]\\s*)[^\\s,]+/gi, "$1$2[redacted]")
        .slice(0, 2000);
      database.prepare("INSERT INTO app_logs (level,message,details_json) VALUES (?,?,?)")
        .run(level === "error" ? "error" : level === "warn" ? "warn" : "info", message, "{}");
    } catch {}
  };
}
database.exec(fs.readFileSync(path.join(root, "migrations/0001_initial.sql"), "utf8"));

const env = {
  DB: new SQLiteD1Compat(database),
  ADMIN_TOKEN: process.env.ADMIN_TOKEN || "",
  IMGDB_API_KEY: process.env.IMGDB_API_KEY || "",
  IMGDB_PROXY_BASE_URL: process.env.IMGDB_PROXY_BASE_URL || "",
  MANGA_HOST_PROXY_BASE_URL: process.env.MANGA_HOST_PROXY_BASE_URL || "",
  MANGA_HOST_SOURCE_KEY: process.env.MANGA_HOST_SOURCE_KEY || ""
};

function sendJson(res, status, data) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(data));
}
async function readBody(req) {
  const chunks = []; let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBodyBytes) { const error = new Error("Request body is too large."); error.statusCode = 413; throw error; }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

const server = http.createServer(async (incoming, outgoing) => {
  try {
    const pathname = new URL(incoming.url || "/", "http://localhost").pathname;
    if (pathname === "/healthz") {
      const check = database.pragma("quick_check");
      const healthy = check.length === 1 && check[0].quick_check === "ok";
      return sendJson(outgoing, healthy ? 200 : 503, { success: healthy, service: "manga-host", database: healthy ? "ok" : "error" });
    }
    const body = incoming.method === "GET" || incoming.method === "HEAD" ? undefined : await readBody(incoming);
    const headers = new Headers();
    for (const [key, value] of Object.entries(incoming.headers)) {
      if (Array.isArray(value)) headers.set(key, value.join(", "));
      else if (value !== undefined) headers.set(key, String(value));
    }
    const proto = String(incoming.headers["x-forwarded-proto"] || "http").split(",")[0].trim();
    const base = process.env.PUBLIC_URL || proto + "://" + (incoming.headers.host || "localhost");
    const request = new Request(new URL(incoming.url || "/", base), {
      method: incoming.method, headers,
      ...(body && body.length ? { body, duplex: "half" } : {})
    });
    const response = await worker.fetch(request, env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers.entries()));
    if (incoming.method === "HEAD" || !response.body) return outgoing.end();
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    const status = error.statusCode || 500;
    if (!outgoing.headersSent) sendJson(outgoing, status, { success: false, error: { message: status === 500 ? "Internal server error." : error.message } });
    else outgoing.destroy(error);
    try {
      database.prepare("INSERT INTO app_logs (level,method,path,status_code,duration_ms,message,details_json) VALUES (?,?,?,?,?,?,?)")
        .run("error",incoming.method||null,new URL(incoming.url||"/","http://localhost").pathname,status,0,error.message||"HTTP server request failed",JSON.stringify({stack:String(error.stack||"").slice(0,5000)}));
    } catch (logError) { console.error("Failed to persist HTTP server log:",logError); }
    if (status === 500) console.error("Request failed:", error);
  }
});
server.listen(port, "0.0.0.0", () => console.log("Manga-Host listening on port " + port + " with SQLite at " + databasePath));
function shutdown() {
  server.close(() => { database.close(); process.exit(0); });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
