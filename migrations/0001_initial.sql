-- Manga-Host SQLite schema extracted from the existing D1 structure.
-- Existing records are intentionally not migrated.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS chapter_editions (
  id TEXT PRIMARY KEY,
  manga_id TEXT REFERENCES manga(id) ON DELETE SET NULL,
  edition_key TEXT NOT NULL UNIQUE,
  language TEXT,
  scanlation_group TEXT,
  release_type TEXT NOT NULL DEFAULT 'unknown',
  edition_label TEXT,
  identity_state TEXT NOT NULL DEFAULT 'unreviewed' CHECK(identity_state IN ('unreviewed','confirmed','conflict','rejected')),
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS chapter_pages (
  id TEXT PRIMARY KEY,
  chapter_release_id TEXT NOT NULL REFERENCES chapter_releases(id) ON DELETE CASCADE,
  page_number INTEGER NOT NULL,
  source_url TEXT,
  storage_provider TEXT,
  storage_file_id TEXT,
  public_url TEXT,
  mime_type TEXT,
  width INTEGER,
  height INTEGER,
  byte_size INTEGER,
  checksum_sha256 TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending','verified','failed')),
  uploaded_at TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  UNIQUE(chapter_release_id,page_number)
);

CREATE TABLE IF NOT EXISTS chapter_releases (
  id TEXT PRIMARY KEY,
  manga_id TEXT NOT NULL REFERENCES manga(id) ON DELETE CASCADE,
  volume_id TEXT REFERENCES volumes(id) ON DELETE SET NULL,
  chapter_number REAL,
  chapter_label TEXT,
  title TEXT,
  language TEXT,
  scanlation_group TEXT,
  source_name TEXT NOT NULL,
  source_chapter_id TEXT,
  source_url TEXT,
  page_count INTEGER NOT NULL DEFAULT 0,
  release_status TEXT NOT NULL DEFAULT 'staged' CHECK (release_status IN ('staged','uploading','verifying','ready','failed','hidden')),
  edition_key TEXT,
  published_at TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(source_name,source_chapter_id)
);

CREATE TABLE IF NOT EXISTS identity_reviews (
  id TEXT PRIMARY KEY,
  review_kind TEXT NOT NULL CHECK(review_kind IN ('manga_identity','chapter_edition','external_id_conflict','orphan_record')),
  review_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','deferred')),
  candidate_manga_ids_json TEXT NOT NULL DEFAULT '[]',
  candidate_source_keys_json TEXT NOT NULL DEFAULT '[]',
  reason TEXT,
  decision TEXT,
  decided_by TEXT,
  decided_at TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(review_kind, review_key)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id TEXT PRIMARY KEY,
  source_name TEXT NOT NULL,
  snapshot_name TEXT,
  checksum_sha256 TEXT,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','completed','failed','cancelled')),
  records_total INTEGER NOT NULL DEFAULT 0,
  records_imported INTEGER NOT NULL DEFAULT 0,
  records_skipped INTEGER NOT NULL DEFAULT 0,
  records_failed INTEGER NOT NULL DEFAULT 0,
  started_at TEXT,
  completed_at TEXT,
  error_summary TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS import_jobs (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL REFERENCES import_batches(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL,
  external_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','completed','failed','skipped')),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  locked_until TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(batch_id,entity_type,external_key)
);

CREATE TABLE IF NOT EXISTS import_rows (
 id TEXT PRIMARY KEY,
 batch_id TEXT NOT NULL REFERENCES import_batches(id) ON DELETE CASCADE,
 dataset TEXT NOT NULL,
 source_name TEXT,
 row_index INTEGER NOT NULL,
 row_key TEXT NOT NULL,
 payload_json TEXT NOT NULL,
 row_hash TEXT,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 UNIQUE(batch_id, row_index),
 UNIQUE(batch_id, row_key)
);

CREATE TABLE IF NOT EXISTS manga (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  alt_titles_json TEXT NOT NULL DEFAULT '[]',
  description TEXT,
  manga_type TEXT,
  status TEXT,
  release_year INTEGER,
  content_rating TEXT,
  authors_json TEXT NOT NULL DEFAULT '[]',
  artists_json TEXT NOT NULL DEFAULT '[]',
  genres_json TEXT NOT NULL DEFAULT '[]',
  themes_json TEXT NOT NULL DEFAULT '[]',
  serialization TEXT,
  original_language TEXT,
  country_of_origin TEXT,
  source_created_at TEXT,
  source_updated_at TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  visibility TEXT NOT NULL DEFAULT 'draft' CHECK (visibility IN ('draft','published','archived')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS manga_aliases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  manga_id TEXT NOT NULL REFERENCES manga(id) ON DELETE CASCADE,
  alias TEXT NOT NULL,
  language TEXT,
  alias_type TEXT,
  source TEXT,
  UNIQUE(manga_id,alias,language)
);

CREATE TABLE IF NOT EXISTS manga_artwork (
  id TEXT PRIMARY KEY,
  manga_id TEXT NOT NULL REFERENCES manga(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('poster','banner','cover','thumbnail','other')),
  provider TEXT,
  source_url TEXT,
  storage_provider TEXT,
  storage_file_id TEXT,
  public_url TEXT,
  mime_type TEXT,
  width INTEGER,
  height INTEGER,
  byte_size INTEGER,
  checksum_sha256 TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending','verified','failed')),
  is_primary INTEGER NOT NULL DEFAULT 0,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS manga_external_ids (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  manga_id TEXT NOT NULL REFERENCES manga(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  is_primary INTEGER NOT NULL DEFAULT 0,
  confidence REAL,
  provenance TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(provider,provider_id)
);

CREATE TABLE IF NOT EXISTS manga_source_records (
  id TEXT PRIMARY KEY,
  batch_id TEXT REFERENCES import_batches(id) ON DELETE SET NULL,
  source_name TEXT NOT NULL,
  source_manga_id TEXT NOT NULL,
  source_title TEXT NOT NULL,
  mal_id TEXT,
  source_type TEXT,
  source_status TEXT,
  source_year INTEGER,
  source_author TEXT,
  source_genres_json TEXT NOT NULL DEFAULT '[]',
  source_description TEXT,
  source_score REAL,
  source_views INTEGER,
  reported_chapters INTEGER,
  indexed_chapters INTEGER,
  origin TEXT,
  review_state TEXT NOT NULL DEFAULT 'staging',
  raw_record_json TEXT NOT NULL DEFAULT '{}',
  source_record_hash TEXT,
  first_seen_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_seen_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(source_name, source_manga_id)
);

CREATE TABLE IF NOT EXISTS manga_sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  manga_id TEXT NOT NULL REFERENCES manga(id) ON DELETE CASCADE,
  source_name TEXT NOT NULL,
  source_manga_id TEXT,
  source_url TEXT,
  source_title TEXT,
  source_language TEXT,
  source_metadata_json TEXT NOT NULL DEFAULT '{}',
  last_seen_at TEXT,
  UNIQUE(source_name,source_manga_id)
);

CREATE TABLE IF NOT EXISTS source_chapter_pages (
  id TEXT PRIMARY KEY,
  source_chapter_id TEXT NOT NULL REFERENCES source_chapters(id) ON DELETE CASCADE,
  page_index INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  source_page_state TEXT NOT NULL DEFAULT 'unreviewed',
  validation_state TEXT NOT NULL DEFAULT 'pending' CHECK(validation_state IN ('pending','checking','valid','invalid','blocked','excluded')),
  http_status INTEGER,
  mime_type TEXT,
  width INTEGER,
  height INTEGER,
  byte_size INTEGER,
  checksum_sha256 TEXT,
  last_checked_at TEXT,
  error_code TEXT,
  error_message TEXT,
  raw_record_json TEXT NOT NULL DEFAULT '{}',
  UNIQUE(source_chapter_id, page_index)
);

CREATE TABLE IF NOT EXISTS source_chapters (
  id TEXT PRIMARY KEY,
  batch_id TEXT REFERENCES import_batches(id) ON DELETE SET NULL,
  manga_id TEXT REFERENCES manga(id) ON DELETE SET NULL,
  edition_id TEXT REFERENCES chapter_editions(id) ON DELETE SET NULL,
  source_name TEXT NOT NULL,
  source_series_id TEXT NOT NULL,
  source_chapter_id TEXT NOT NULL,
  mal_id TEXT,
  source_title TEXT,
  chapter_number REAL,
  volume_label TEXT,
  language TEXT,
  chapter_label TEXT,
  chapter_url TEXT,
  listed_pages INTEGER,
  indexed_pages INTEGER NOT NULL DEFAULT 0,
  source_page_state TEXT,
  ingestion_state TEXT NOT NULL DEFAULT 'staged' CHECK(ingestion_state IN ('staged','review','eligible','processing','complete','failed','excluded')),
  raw_record_json TEXT NOT NULL DEFAULT '{}',
  source_record_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(source_name, source_series_id, source_chapter_id)
);

CREATE TABLE IF NOT EXISTS storage_uploads (
  id TEXT PRIMARY KEY,
  asset_key TEXT NOT NULL UNIQUE,
  asset_kind TEXT NOT NULL CHECK(asset_kind IN ('poster','banner','chapter_page','other')),
  source_chapter_page_id TEXT REFERENCES source_chapter_pages(id) ON DELETE SET NULL,
  source_url TEXT,
  source_checksum_sha256 TEXT,
  storage_provider TEXT NOT NULL DEFAULT 'imgdb',
  storage_file_id TEXT,
  public_url TEXT,
  mime_type TEXT,
  byte_size INTEGER,
  upload_state TEXT NOT NULL DEFAULT 'queued' CHECK(upload_state IN ('queued','uploading','uploaded','verifying','verified','failed','abandoned')),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  uploaded_at TEXT,
  verified_at TEXT,
  receipt_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS volumes (
  id TEXT PRIMARY KEY,
  manga_id TEXT NOT NULL REFERENCES manga(id) ON DELETE CASCADE,
  volume_number REAL,
  volume_label TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  source_name TEXT,
  source_volume_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(manga_id,source_name,source_volume_id)
);

-- Query indexes
CREATE INDEX IF NOT EXISTS idx_alias_text ON manga_aliases(alias);
CREATE INDEX IF NOT EXISTS idx_artwork_manga_kind ON manga_artwork(manga_id,kind,verification_status);
CREATE INDEX IF NOT EXISTS idx_chapter_editions_manga ON chapter_editions(manga_id);
CREATE INDEX IF NOT EXISTS idx_chapters_manga_number ON chapter_releases(manga_id,chapter_number);
CREATE INDEX IF NOT EXISTS idx_chapters_manga_status ON chapter_releases(manga_id,release_status,language);
CREATE INDEX IF NOT EXISTS idx_external_manga ON manga_external_ids(manga_id);
CREATE INDEX IF NOT EXISTS idx_identity_reviews_status ON identity_reviews(status, review_kind);
CREATE INDEX IF NOT EXISTS idx_import_batches_created ON import_batches(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_import_jobs_status ON import_jobs(batch_id,status);
CREATE INDEX IF NOT EXISTS idx_import_rows_batch_dataset ON import_rows(batch_id, dataset);
CREATE INDEX IF NOT EXISTS idx_import_rows_dataset ON import_rows(dataset);
CREATE INDEX IF NOT EXISTS idx_manga_source_records_mal ON manga_source_records(mal_id);
CREATE INDEX IF NOT EXISTS idx_manga_source_records_review ON manga_source_records(review_state);
CREATE INDEX IF NOT EXISTS idx_manga_source_records_title ON manga_source_records(source_title);
CREATE INDEX IF NOT EXISTS idx_manga_sources_manga ON manga_sources(manga_id);
CREATE INDEX IF NOT EXISTS idx_manga_type_status ON manga(manga_type,status);
CREATE INDEX IF NOT EXISTS idx_manga_visibility_title ON manga(visibility,title);
CREATE INDEX IF NOT EXISTS idx_manga_year ON manga(release_year);
CREATE INDEX IF NOT EXISTS idx_pages_release_order ON chapter_pages(chapter_release_id,page_number);
CREATE INDEX IF NOT EXISTS idx_source_chapter_pages_validation ON source_chapter_pages(validation_state);
CREATE INDEX IF NOT EXISTS idx_source_chapters_edition ON source_chapters(edition_id, chapter_number);
CREATE INDEX IF NOT EXISTS idx_source_chapters_mal ON source_chapters(mal_id);
CREATE INDEX IF NOT EXISTS idx_source_chapters_manga ON source_chapters(manga_id, chapter_number);
CREATE INDEX IF NOT EXISTS idx_source_chapters_state ON source_chapters(ingestion_state);
CREATE INDEX IF NOT EXISTS idx_storage_uploads_checksum ON storage_uploads(source_checksum_sha256);
CREATE INDEX IF NOT EXISTS idx_storage_uploads_page ON storage_uploads(source_chapter_page_id);
CREATE INDEX IF NOT EXISTS idx_storage_uploads_state ON storage_uploads(upload_state, updated_at);
CREATE INDEX IF NOT EXISTS idx_volumes_manga_order ON volumes(manga_id,sort_order);

PRAGMA user_version = 1;


-- Persistent application observability logs.
CREATE TABLE IF NOT EXISTS app_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  level TEXT NOT NULL DEFAULT 'info' CHECK(level IN ('info','warn','error')),
  method TEXT,
  path TEXT,
  status_code INTEGER,
  duration_ms INTEGER,
  message TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS idx_app_logs_created ON app_logs(id DESC);
CREATE INDEX IF NOT EXISTS idx_app_logs_level ON app_logs(level,id DESC);
