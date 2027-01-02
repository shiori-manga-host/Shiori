import fs from "node:fs";
import path from "node:path";
import { parse } from "csv-parse";
import { openDb, transaction } from "./db.js";
import { assignPositions } from "./order.js";

const BANNED = /atsu\.moe|mangadot|pstatic\.net|webtoons?\.com\/.*\.(jpe?g|png|webp)|uploads\.mangadex\.org\/covers/i;
const CHAPTER_PAGE_BANNED = /atsu\.moe|uploads\.mangadex\.org\/covers/i;
const ID_COLUMNS = ["mal_id", "anilist_id", "mangadex_id", "kitsu_id", "comick_id", "mangabaka_id", "mangadot_id",
  "aniworks_id", "mangaupdates_id", "anime_planet_id", "shikimori_id", "ann_id", "anidb_id"];
const list = value => String(value || "").split(",").map(x => x.trim()).filter(Boolean);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const slugify = text => text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 80);

function statements(db) {
  return {
    slugOwner: db.prepare("SELECT id FROM manga WHERE slug = ?"),
    oldSlug: db.prepare("SELECT slug FROM manga WHERE id = ?"),
    manga: db.prepare(`INSERT INTO manga (id,slug,title,type,status,year,rating,rank,genres,authors,description,mangadex_id,external_ids)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title, type=excluded.type,
      status=excluded.status, year=excluded.year, rating=excluded.rating, rank=excluded.rank, genres=excluded.genres,
      authors=excluded.authors, description=excluded.description, mangadex_id=excluded.mangadex_id, external_ids=excluded.external_ids`),
    chapterKeys: db.prepare("SELECT source, chapter_id FROM chapter WHERE manga_id = ?"),
    removeChapter: db.prepare("DELETE FROM chapter WHERE manga_id = ? AND source = ? AND chapter_id = ?"),
    chapter: db.prepare(`INSERT INTO chapter (manga_id,source,chapter_id,number,volume,language,title,published_at,source_url,position)
      VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(manga_id,source,chapter_id) DO UPDATE SET number=excluded.number,
      volume=excluded.volume, language=excluded.language, title=excluded.title, published_at=excluded.published_at,
      source_url=excluded.source_url, position=excluded.position`),
    chapterPages: db.prepare(`INSERT INTO chapter_page (manga_id,source,chapter_id,page_index,source_url)
      VALUES (?,?,?,?,?) ON CONFLICT(manga_id,source,chapter_id,page_index) DO UPDATE SET
      source_url=excluded.source_url, imgdb_id=CASE WHEN chapter_page.source_url<>excluded.source_url THEN NULL ELSE chapter_page.imgdb_id END,
      attempts=CASE WHEN chapter_page.source_url<>excluded.source_url THEN 0 ELSE chapter_page.attempts END,
      next_try=CASE WHEN chapter_page.source_url<>excluded.source_url THEN 0 ELSE chapter_page.next_try END,
      error=CASE WHEN chapter_page.source_url<>excluded.source_url THEN NULL ELSE chapter_page.error END`),
    image: db.prepare(`INSERT INTO image (manga_id,kind,source_url) VALUES (?,?,?) ON CONFLICT(manga_id,kind)
      DO UPDATE SET source_url=excluded.source_url, imgdb_id=NULL, attempts=0, next_try=0, error=NULL
      WHERE image.source_url <> excluded.source_url`),
  };
}

function saveRow(q, row) {
  const id = row.manga_id;
  let slug = q.oldSlug.get(id)?.slug;
  if (!slug) {
    slug = slugify(row.title) || id;
    if (q.slugOwner.get(slug)) slug = `${slug}-${id.replace(/_/g, "-")}`;
  }
  const ids = Object.fromEntries(ID_COLUMNS.filter(k => row[k]).map(k => [k.slice(0, -3), row[k]]));
  q.manga.run(id, slug, row.title, row.type || null, row.status || null, parseInt(row.year) || null,
    parseFloat(row.rating) || null, parseInt(row.rank) || null, JSON.stringify(list(row.genres)),
    JSON.stringify(list(row.author)), row.description || null, row.mangadex_id || null, JSON.stringify(ids));

  const chapters = JSON.parse(row.chapters_json || "[]").filter(c => c.chapter_id && c.source && (c.source !== "mangadex" || UUID.test(c.chapter_id))).map(c => ({
    source: c.source, chapter_id: String(c.chapter_id), number: String(c.chapter_number ?? ""),
    volume: String(c.volume ?? ""), language: c.language || "", title: c.title || null,
    published_at: c.published_at || null, url: c.chapter_url || null,
  }));
  // A corrected CSV replaces the chapter list: drop anything no longer in it.
  const keep = new Set(chapters.map(c => `${c.source}|${c.chapter_id}`));
  for (const old of q.chapterKeys.all(id))
    if (!keep.has(`${old.source}|${old.chapter_id}`)) q.removeChapter.run(id, old.source, old.chapter_id);
  for (const c of assignPositions(chapters)) {
    q.chapter.run(id, c.source, c.chapter_id, c.number, c.volume, c.language, c.title, c.published_at, c.url, c.position);
    const raw = JSON.parse(row.chapters_json || "[]").find(x => x.source === c.source && String(x.chapter_id) === c.chapter_id);
    const pageValues = raw?.image_urls ?? raw?.page_urls ?? raw?.pages ?? raw?.images ?? [];
    let pages = Array.isArray(pageValues) ? pageValues : [];
    if (typeof pageValues === "string") {
      try { const parsed = JSON.parse(pageValues); pages = Array.isArray(parsed) ? parsed : []; }
      catch { pages = pageValues.split(/[|\r\n]+/).map(url => url.trim()).filter(Boolean); }
    }
    const normalized = pages.map((item, index) => {
      const url = typeof item === "string" ? item : item && typeof item === "object"
        ? (item.image_url || item.url || item.src || item.original_url) : null;
      const n = item && typeof item === "object" ? Number(item.page_index ?? item.page ?? item.index ?? index) : index;
      return { index: Number.isInteger(n) && n >= 0 ? n : index, url };
    }).filter(p => typeof p.url === "string" && (/^https:\/\//i.test(p.url) || (process.env.ALLOW_HTTP_SOURCES && /^http:\/\//i.test(p.url))) && !CHAPTER_PAGE_BANNED.test(p.url))
      .sort((a, b) => a.index - b.index);
    for (const page of normalized) q.chapterPages.run(id, c.source, c.chapter_id, page.index, page.url);
  }

  for (const kind of ["poster", "banner"]) {
    const url = row[`${kind}_url`];
    if (url && /^https?:\/\//.test(url) && !BANNED.test(url)) q.image.run(id, kind, url);
  }
}

export async function importCsv(db, file, log = console.log) {
  const q = statements(db);
  const parser = fs.createReadStream(file).pipe(parse({ columns: true, bom: true, max_record_size: 100 * 1024 * 1024 }));
  let batch = [], imported = 0, skipped = 0;
  const flush = async () => {
    transaction(db, () => batch.forEach(row => saveRow(q, row)));
    imported += batch.length;
    batch = [];
    await new Promise(resolve => setImmediate(resolve)); // let the API answer requests
  };
  for await (const row of parser) {
    if (!row.manga_id || !row.title) throw new Error("Not a catalogue CSV: manga_id/title missing.");
    if (row.review_reason || row.mangadex_mapping_flag) { skipped++; continue; } // suspect rows never enter
    batch.push(row);
    if (batch.length >= 100) {
      await flush();
      if (imported % 2000 === 0) log(`${path.basename(file)}: ${imported} imported`);
    }
  }
  if (batch.length) await flush();
  return { imported, skipped };
}

// Imports every new or changed CSV found in the folder. Safe to interrupt: a rerun updates in place.
export async function importFolder(db, dir, minAgeMs = 60_000) {
  fs.mkdirSync(dir, { recursive: true });
  for (const name of fs.readdirSync(dir).filter(n => n.endsWith(".csv")).sort()) {
    const file = path.join(dir, name);
    const stat = fs.statSync(file);
    const stamp = `${stat.size}:${Math.floor(stat.mtimeMs)}`;
    if (Date.now() - stat.mtimeMs < minAgeMs) continue; // probably still uploading
    if (db.prepare("SELECT stamp FROM imported_file WHERE name = ?").get(name)?.stamp === stamp) continue;
    const result = await importCsv(db, file);
    db.prepare("INSERT OR REPLACE INTO imported_file VALUES (?,?,?,?)").run(name, stamp, result.imported, result.skipped);
    console.log(`${name}: done, ${result.imported} imported, ${result.skipped} skipped`);
  }
}

if (process.argv[1]?.endsWith("import.js")) {
  const db = openDb(process.env.DATABASE_PATH || "data/manga.sqlite");
  console.log(await importCsv(db, process.argv[2]));
}
