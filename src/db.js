import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

export function openDb(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=10000;
    CREATE TABLE IF NOT EXISTS manga (
      id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, type TEXT, status TEXT,
      year INTEGER, rating REAL, rank INTEGER, genres TEXT, authors TEXT, description TEXT,
      mangadex_id TEXT, external_ids TEXT);
    CREATE INDEX IF NOT EXISTS manga_rank ON manga(rank);
    CREATE TABLE IF NOT EXISTS chapter (
      manga_id TEXT NOT NULL REFERENCES manga(id) ON DELETE CASCADE, source TEXT NOT NULL, chapter_id TEXT NOT NULL,
      number TEXT, volume TEXT, language TEXT, title TEXT, published_at TEXT, source_url TEXT,
      position INTEGER NOT NULL, state TEXT NOT NULL DEFAULT 'unverified', pages INTEGER NOT NULL DEFAULT 0,
      group_name TEXT, PRIMARY KEY (manga_id, source, chapter_id));
    CREATE INDEX IF NOT EXISTS chapter_order ON chapter(manga_id, position);
    CREATE INDEX IF NOT EXISTS chapter_todo ON chapter(state, source);
    CREATE TABLE IF NOT EXISTS chapter_page (
      manga_id TEXT NOT NULL, source TEXT NOT NULL, chapter_id TEXT NOT NULL, page_index INTEGER NOT NULL,
      source_url TEXT NOT NULL, imgdb_id TEXT, attempts INTEGER NOT NULL DEFAULT 0,
      next_try INTEGER NOT NULL DEFAULT 0, error TEXT,
      PRIMARY KEY (manga_id, source, chapter_id, page_index),
      FOREIGN KEY (manga_id, source, chapter_id) REFERENCES chapter(manga_id, source, chapter_id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS chapter_page_todo ON chapter_page(imgdb_id, attempts, next_try);
    CREATE TABLE IF NOT EXISTS image (
      manga_id TEXT NOT NULL REFERENCES manga(id) ON DELETE CASCADE, kind TEXT NOT NULL, source_url TEXT NOT NULL,
      imgdb_id TEXT, attempts INTEGER NOT NULL DEFAULT 0, next_try INTEGER NOT NULL DEFAULT 0, error TEXT,
      PRIMARY KEY (manga_id, kind));
    CREATE INDEX IF NOT EXISTS image_todo ON image(imgdb_id, attempts, next_try);
    CREATE TABLE IF NOT EXISTS imported_file (name TEXT PRIMARY KEY, stamp TEXT, imported INTEGER, skipped INTEGER);
  `);
  return db;
}

export function transaction(db, fn) {
  db.exec("BEGIN IMMEDIATE");
  try { const result = fn(); db.exec("COMMIT"); return result; }
  catch (error) { db.exec("ROLLBACK"); throw error; }
}
