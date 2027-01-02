import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { createGunzip } from "node:zlib";
import { handleMedia, publicBase, send } from "./media.js";
import { state } from "./worker.js";

export function createHandler(db, importDir) {
  const image = db.prepare("SELECT imgdb_id FROM image WHERE manga_id=? AND kind=? AND imgdb_id IS NOT NULL");
  const art = (base, id, kind) => { const row = image.get(id, kind); return row ? `${base}/${kind}/${row.imgdb_id}` : null; };
  const summary = (base, m) => ({ id: m.id, slug: m.slug, title: m.title, type: m.type, status: m.status,
    year: m.year, rating: m.rating, genres: JSON.parse(m.genres), poster: art(base, m.id, "poster") });

  function chapters(base, mangaId, language) {
    const rows = db.prepare(`SELECT * FROM chapter WHERE manga_id=? AND state<>'bad'
      ${language ? "AND language=?" : ""} ORDER BY position, pages=0, published_at, chapter_id`)
      .all(...(language ? [mangaId, language] : [mangaId]));
    const out = [];
    for (const r of rows) {
      let last = out.at(-1);
      if (last?.position !== r.position) out.push(last = { position: r.position, number: r.number || null, volume: r.volume || null, releases: [] });
      const storedPages = db.prepare("SELECT COUNT(*) n FROM chapter_page WHERE manga_id=? AND source=? AND chapter_id=?")
        .get(mangaId, r.source, r.chapter_id).n;
      last.releases.push({ source: r.source, chapterId: r.chapter_id, language: r.language || null, title: r.title,
        group: r.group_name, publishedAt: r.published_at, sourceUrl: r.source_url, verified: r.state === "ok",
        pageCount: storedPages || (r.source === "mangadex" && r.state === "ok" ? r.pages : 0),
        pagesUrl: storedPages ? `${base}/chapter-source/${encodeURIComponent(r.source)}/${encodeURIComponent(r.chapter_id)}`
          : r.source === "mangadex" && r.state === "ok" && r.pages ? `${base}/chapter/${r.chapter_id}` : null });
    }
    // Whole chapter numbers absent between the first and last one, so gaps are never silent.
    const have = new Set(out.filter(c => /^\d+(\.\d+)?$/.test(c.number)).map(c => Math.floor(Number(c.number))));
    const missing = [];
    if (have.size) {
      const min = Math.min(...have), max = Math.max(...have);
      for (let n = min; n <= max && missing.length < 500; n++) if (!have.has(n)) missing.push(n);
    }
    return { chapters: out, missingChapters: missing };
  }

  return async (req, res) => {
    const url = new URL(req.url, "http://x");
    if (await handleMedia(req, res)) return true;
    const base = publicBase(req);

    if (url.pathname === "/api/manga") {
      const where = [], params = [];
      for (const key of ["type", "status"]) {
        const value = url.searchParams.get(key);
        if (value) { where.push(`${key} = ? COLLATE NOCASE`); params.push(value); }
      }
      const q = url.searchParams.get("q"), genre = url.searchParams.get("genre");
      if (q) { where.push("title LIKE ? ESCAPE '\\'"); params.push(`%${q.replace(/[\\%_]/g, "\\$&")}%`); }
      if (genre) { where.push("EXISTS (SELECT 1 FROM json_each(genres) WHERE value = ? COLLATE NOCASE)"); params.push(genre); }
      const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
      const limit = Math.min(Math.max(parseInt(url.searchParams.get("limit")) || 24, 1), 100);
      const page = Math.max(parseInt(url.searchParams.get("page")) || 1, 1);
      const total = db.prepare(`SELECT COUNT(*) n FROM manga ${clause}`).get(...params).n;
      const items = db.prepare(`SELECT * FROM manga ${clause} ORDER BY rank IS NULL, rank, id LIMIT ? OFFSET ?`)
        .all(...params, limit, (page - 1) * limit);
      send(res, 200, { success: true, page, limit, total, items: items.map(m => summary(base, m)) });
      return true;
    }

    const sourceChapter = url.pathname.match(/^\/chapter-source\/([^/]+)\/([^/]+)$/);
    if (sourceChapter) {
      let source, chapterId;
      try { source = decodeURIComponent(sourceChapter[1]); chapterId = decodeURIComponent(sourceChapter[2]); }
      catch { send(res, 400, { success: false, error: "Invalid chapter key." }); return true; }
      const rows = db.prepare("SELECT page_index,imgdb_id FROM chapter_page WHERE source=? AND chapter_id=? AND imgdb_id IS NOT NULL ORDER BY page_index")
        .all(source, chapterId);
      if (!rows.length) { send(res, 404, { success: false, error: "No uploaded pages for this chapter." }); return true; }
      send(res, 200, { success: true, source, chapterId, pages: rows.map(r => `${base}/stored-page/${r.imgdb_id}`) });
      return true;
    }

    const match = url.pathname.match(/^\/api\/manga\/([^/]+)$/);
    if (match) {
      let key; try { key = decodeURIComponent(match[1]); } catch { return false; }
      const m = db.prepare("SELECT * FROM manga WHERE slug=? OR id=?").get(key, key);
      if (!m) return false;
      send(res, 200, { success: true, manga: { ...summary(base, m), banner: art(base, m.id, "banner"),
        authors: JSON.parse(m.authors), description: m.description, externalIds: JSON.parse(m.external_ids),
        ...chapters(base, m.id, url.searchParams.get("lang")) } });
      return true;
    }

    // Upload a CSV (gzip allowed) without server access. The importer picks it up by itself.
    if (req.method === "POST" && url.pathname === "/admin/import") {
      const token = process.env.ADMIN_TOKEN;
      if (!token || req.headers.authorization !== `Bearer ${token}`) { send(res, 401, { success: false, error: "Unauthorized." }); return true; }
      const name = url.searchParams.get("name") || "";
      if (!importDir || !/^[A-Za-z0-9_.-]{1,80}\.csv$/.test(name)) { send(res, 400, { success: false, error: "Bad file name." }); return true; }
      const target = path.join(importDir, name), partial = `${target}.part`;
      fs.mkdirSync(importDir, { recursive: true });
      try {
        const steps = req.headers["content-encoding"] === "gzip" ? [req, createGunzip()] : [req];
        await pipeline(...steps, fs.createWriteStream(partial));
        fs.renameSync(partial, target);
      } finally { fs.rmSync(partial, { force: true }); }
      send(res, 201, { success: true, name, bytes: fs.statSync(target).size });
      return true;
    }

    if (url.pathname === "/admin/status") {
      const token = process.env.ADMIN_TOKEN;
      if (!token || req.headers.authorization !== `Bearer ${token}`) { send(res, 401, { success: false, error: "Unauthorized." }); return true; }
      send(res, 200, { success: true, workers: state,
        manga: db.prepare("SELECT COUNT(*) n FROM manga").get().n,
        files: db.prepare("SELECT * FROM imported_file").all(),
        chapters: db.prepare("SELECT source, state, COUNT(*) n FROM chapter GROUP BY source, state").all(),
        chapterPages: db.prepare(`SELECT source, CASE WHEN imgdb_id IS NOT NULL THEN 'done' WHEN attempts >= 5 THEN 'failed'
          ELSE 'waiting' END state, COUNT(*) n FROM chapter_page GROUP BY source, state`).all(),
        images: db.prepare(`SELECT kind, CASE WHEN imgdb_id IS NOT NULL THEN 'done' WHEN attempts >= 5 THEN 'failed'
          ELSE 'waiting' END state, COUNT(*) n FROM image GROUP BY 1, 2`).all(),
        recentErrors: db.prepare("SELECT manga_id, kind, error FROM image WHERE error IS NOT NULL LIMIT 10").all(),
        recentChapterPageErrors: db.prepare("SELECT manga_id, source, chapter_id, page_index, error FROM chapter_page WHERE error IS NOT NULL ORDER BY next_try DESC LIMIT 20").all() });
      return true;
    }
    return false;
  };
}
