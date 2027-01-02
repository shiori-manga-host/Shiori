import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { assignPositions } from "../src/order.js";

const order = numbers => assignPositions(numbers.map(number => ({ number, volume: "", source: "a", language: "en" }))).map(c => c.number);
assert.deepEqual(order(["5", "3", "10", "4", "3.5", ""]), ["3", "3.5", "4", "5", "10", ""]);
assert.deepEqual(order(["10.5", "10.25", "10"]), ["10", "10.25", "10.5"]);
assert.deepEqual(order(["7.10", "7.2", "7.9"]), ["7.2", "7.9", "7.10"]);

// Fake MangaDex + ImgDB + image source on one local port.
const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
const manga = "11111111-1111-1111-1111-111111111111";
const good = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", wrong = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
let origin;
const fake = http.createServer((req, res) => {
  const url = new URL(req.url, origin);
  const json = (code, data) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(data)); };
  if (url.pathname === "/chapter") return json(200, { data: url.searchParams.getAll("ids[]").map(id => ({ id,
    attributes: { pages: 1 }, relationships: [{ type: "manga", id: id === good ? manga : "other" }] })) });
  if (url.pathname.startsWith("/at-home/")) return json(200, { baseUrl: origin, chapter: { hash: "h", data: ["1.png"] } });
  if (req.method === "POST") return json(201, { url: `${origin}/i/0-abc` });
  res.writeHead(200, { "content-type": "image/png" }); res.end(PNG);
});
await new Promise(r => fake.listen(0, r));
origin = `http://127.0.0.1:${fake.address().port}`;
Object.assign(process.env, { MANGADEX_API: origin, IMGDB_URL: origin, IMGDB_API_KEY: "test", ALLOW_HTTP_SOURCES: "1" });

const { openDb } = await import("../src/db.js");
const { importCsv } = await import("../src/import.js");
const { verifyBatch, uploadOne, uploadChapterPage } = await import("../src/worker.js");
const { createHandler } = await import("../src/api.js");
const { serve } = await import("../src/media.js");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "m-"));
const chapters = [[wrong, "5"], [good, "3"]].map(([id, n]) => ({ source: "mangadex", chapter_id: id, chapter_number: n, language: "en" }));
chapters.push({ source: "mirror", chapter_id: "mirror-1", chapter_number: "4", language: "en", image_urls: [`${origin}/page.png`] });
const cell = v => `"${String(v).replaceAll('"', '""')}"`;
const head = ["manga_id", "title", "mangadex_id", "poster_url", "banner_url", "chapters_json", "review_reason"];
fs.writeFileSync(path.join(dir, "a.csv"), [head, ["m1", "Test Manga", manga, `${origin}/p.png`, "https://atsu.moe/b.jpg", JSON.stringify(chapters), ""],
  ["m2", "Suspect", "", "", "", "[]", "shared_mal_id"]].map(r => r.map(cell).join(",")).join("\n"));

const db = openDb(path.join(dir, "db.sqlite"));
assert.deepEqual(await importCsv(db, path.join(dir, "a.csv")), { imported: 1, skipped: 1 });
assert.equal(db.prepare("SELECT COUNT(*) n FROM image").get().n, 1, "banned banner must not be queued");
assert.equal(await verifyBatch(db), 2);
await uploadOne(db, db.prepare("SELECT * FROM image").get());
await uploadChapterPage(db, db.prepare("SELECT * FROM chapter_page").get());
await importCsv(db, path.join(dir, "a.csv")); // rerun keeps finished work

const server = serve(createHandler(db, path.join(dir, "import")), 0);
await new Promise(r => server.once("listening", r));
const api = `http://127.0.0.1:${server.address().port}`;
const { manga: m } = await (await fetch(`${api}/api/manga/test-manga`, { headers: { host: "x", "x-forwarded-proto": "https" } })).json();
assert.equal(m.chapters.length, 2, "wrong MangaDex chapter must be hidden; other source remains");
assert.equal(m.chapters[0].number, "3");
assert.equal(m.chapters[1].number, "4");
const mirrorPages = await (await fetch(`${api}/chapter-source/mirror/mirror-1`)).json();
assert.equal(mirrorPages.pages.length, 1);
assert.equal((await fetch(mirrorPages.pages[0])).headers.get("content-type"), "image/png");
assert.match(m.poster, /\/poster\/0-abc$/);
assert.equal((await fetch(`${api}/poster/0-abc`)).status, 200);
const pages = (await (await fetch(`${api}/chapter/${good}`)).json()).pages;
assert.equal((await fetch(pages[0])).headers.get("content-type"), "image/png");
assert.equal((await fetch(`${api}/admin/status`)).status, 401);
const { gzipSync } = await import("node:zlib");
process.env.ADMIN_TOKEN = "t";
const up = (token, name) => fetch(`${api}/admin/import?name=${name}`, { method: "POST", body: gzipSync("manga_id,title\n"),
  headers: { authorization: `Bearer ${token}`, "content-encoding": "gzip" } });
assert.equal((await up("no", "x.csv")).status, 401);
assert.equal((await up("t", "..%2Fx.csv")).status, 400);
assert.equal((await up("t", "x.csv")).status, 201);
assert.equal(fs.readFileSync(path.join(dir, "import", "x.csv"), "utf8"), "manga_id,title\n");
console.log("All tests passed");
server.close(); fake.close(); process.exit(0);
