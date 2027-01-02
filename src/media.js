// Stateless media proxy. No database, so it can be deployed on its own domain.
import http from "node:http";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const IMGDB = () => process.env.IMGDB_URL || "https://imgdb.xyz";
const MANGADEX = () => process.env.MANGADEX_API || "https://api.mangadex.org";
const UA = () => process.env.USER_AGENT || "manga-api/2.0";
const cache = new Map();   // chapterId -> { at, data }
let calls = [];            // MangaDex allows 40 at-home lookups a minute

export function publicBase(req) {
  if (process.env.MEDIA_URL) return process.env.MEDIA_URL.replace(/\/+$/, "");
  const proto = String(req.headers["x-forwarded-proto"] || "http").split(",")[0];
  return `${proto}://${req.headers["x-forwarded-host"] || req.headers.host}`;
}
export function send(res, status, data, cacheControl = "no-store") {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": cacheControl, "access-control-allow-origin": "*" });
  res.end(JSON.stringify(data));
}
const fail = (status, message) => Object.assign(new Error(message), { status });

async function atHome(id, fresh = false) {
  const hit = cache.get(id);
  if (!fresh && hit && Date.now() - hit.at < 10 * 60_000) return hit.data;
  calls = calls.filter(t => Date.now() - t < 60_000);
  if (calls.length >= 39) throw fail(429, "Busy, retry in a minute.");
  calls.push(Date.now());
  const res = await fetch(`${MANGADEX()}/at-home/server/${id}`, { headers: { "user-agent": UA() }, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw fail(res.status === 404 ? 404 : 502, "Chapter pages unavailable.");
  const data = await res.json();
  cache.set(id, { at: Date.now(), data });
  if (cache.size > 2000) cache.delete(cache.keys().next().value);
  return data;
}

// MangaDex asks clients to report how each @Home server performed.
function report(url, success, bytes, started, cached) {
  if (process.env.MANGADEX_API || new URL(url).hostname.endsWith("mangadex.org")) return;
  fetch("https://api.mangadex.network/report", {
    method: "POST", headers: { "content-type": "application/json", "user-agent": UA() },
    body: JSON.stringify({ url, success, bytes, duration: Date.now() - started, cached }),
  }).catch(() => {});
}

async function stream(res, upstream) {
  const type = upstream.headers.get("content-type") || "";
  if (!type.startsWith("image/")) throw fail(502, "Upstream did not return an image.");
  const headers = { "content-type": type, "cache-control": "public, max-age=31536000, immutable",
    "access-control-allow-origin": "*", "cross-origin-resource-policy": "cross-origin", "x-content-type-options": "nosniff" };
  const length = upstream.headers.get("content-length");
  if (length) headers["content-length"] = length;
  res.writeHead(200, headers);
  await pipeline(Readable.fromWeb(upstream.body), res);
}

// Returns true when the request was a media route.
export async function handleMedia(req, res) {
  const url = new URL(req.url, "http://x");
  let match = url.pathname.match(/^\\/stored-page\\/([A-Za-z0-9_-]{1,160})$/);
  if (match) {
    const upstream = await fetch(`${IMGDB()}/i/${match[1]}`, { signal: AbortSignal.timeout(30_000) });
    if (!upstream.ok) throw fail(upstream.status === 404 ? 404 : 502, "Stored page unavailable.");
    await stream(res, upstream);
    return true;
  }
  match = url.pathname.match(/^\/(poster|banner)\/([A-Za-z0-9_-]{1,160})$/);
  if (match) {
    const query = new URLSearchParams();
    for (const key of ["w", "h", "q", "f", "fit"]) if (url.searchParams.has(key)) query.set(key, url.searchParams.get(key));
    const headers = req.headers.accept ? { accept: req.headers.accept } : {};
    const upstream = await fetch(`${IMGDB()}/i/${match[2]}${query.size ? `?${query}` : ""}`, { headers, signal: AbortSignal.timeout(30_000) });
    if (!upstream.ok) throw fail(upstream.status === 404 ? 404 : 502, "Image unavailable.");
    await stream(res, upstream);
    return true;
  }
  match = url.pathname.match(/^\/chapter\/([0-9a-f-]{36})(?:\/(\d{1,4}))?$/);
  if (!match) return false;
  const [, id, page] = match;
  let data = await atHome(id);
  if (page === undefined) {
    send(res, 200, { success: true, chapterId: id, credit: "Pages from MangaDex",
      pages: data.chapter.data.map((_, i) => `${publicBase(req)}/chapter/${id}/${i + 1}`) });
    return true;
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const file = data.chapter.data[Number(page) - 1];
    if (!file) throw fail(404, "Page not found.");
    const source = `${data.baseUrl}/data/${data.chapter.hash}/${file}`;
    const started = Date.now();
    const upstream = await fetch(source, { headers: { "user-agent": UA() }, signal: AbortSignal.timeout(30_000) }).catch(() => null);
    const cached = upstream?.headers.get("x-cache")?.startsWith("HIT") ?? false;
    report(source, Boolean(upstream?.ok), Number(upstream?.headers.get("content-length") || 0), started, cached);
    if (upstream?.ok) { await stream(res, upstream); return true; }
    data = await atHome(id, true); // link expired or server unhealthy: ask for a new one
  }
  throw fail(502, "Page unavailable.");
}

export function serve(handler, port) {
  const server = http.createServer(async (req, res) => {
    try {
      if (req.method !== "GET" && !(req.method === "POST" && req.url.startsWith("/admin/import?"))) return send(res, 405, { success: false, error: "Method not allowed." });
      if (req.url === "/healthz") return send(res, 200, { success: true });
      if (!(await handler(req, res))) send(res, 404, { success: false, error: "Not found." });
    } catch (error) {
      if (!error.status) console.error(req.url, error.message);
      if (res.headersSent) res.destroy();
      else send(res, error.status || 500, { success: false, error: error.status ? error.message : "Internal error." });
    }
  });
  return server.listen(port, () => console.log(`Listening on ${server.address().port}`));
}

if (process.argv[1]?.endsWith("media.js")) serve(handleMedia, Number(process.env.PORT || 3000));
