-- Initial schema for daily-brief: deduplication store, generated digests archive, and workflow run logs

CREATE TABLE IF NOT EXISTS seen_items (
  url_hash TEXT PRIMARY KEY,
  canonical_url TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  source TEXT NOT NULL,
  first_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_digest_date TEXT
);

CREATE INDEX IF NOT EXISTS idx_seen_items_first_seen_at
  ON seen_items (first_seen_at DESC);

CREATE INDEX IF NOT EXISTS idx_seen_items_category_date
  ON seen_items (category, last_digest_date DESC);

CREATE TABLE IF NOT EXISTS digests (
  id TEXT PRIMARY KEY,
  digest_date TEXT NOT NULL UNIQUE,
  headline TEXT NOT NULL,
  editor_lead TEXT NOT NULL,
  content_json TEXT NOT NULL,
  html_content TEXT NOT NULL,
  text_content TEXT NOT NULL,
  item_count INTEGER NOT NULL DEFAULT 0,
  llm_provider TEXT NOT NULL,
  llm_model TEXT NOT NULL,
  email_status TEXT NOT NULL DEFAULT 'pending',
  email_message_id TEXT,
  email_error TEXT,
  workflow_instance_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_digests_digest_date
  ON digests (digest_date DESC);

CREATE TABLE IF NOT EXISTS workflow_runs (
  id TEXT PRIMARY KEY,
  digest_date TEXT NOT NULL,
  trigger_type TEXT NOT NULL,
  status TEXT NOT NULL,
  stats_json TEXT,
  error_message TEXT,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  finished_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_workflow_runs_started_at
  ON workflow_runs (started_at DESC);
