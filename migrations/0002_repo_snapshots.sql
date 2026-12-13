-- Daily GitHub repository snapshots for multi-day Star / Fork trend visualizations in D1

CREATE TABLE IF NOT EXISTS repo_snapshots (
  repo_name TEXT NOT NULL,
  snapshot_date TEXT NOT NULL,
  stars INTEGER,
  today_stars INTEGER,
  forks INTEGER,
  language TEXT,
  license TEXT,
  url TEXT NOT NULL,
  recorded_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (repo_name, snapshot_date)
);

CREATE INDEX IF NOT EXISTS idx_repo_snapshots_date
  ON repo_snapshots (snapshot_date DESC);

CREATE INDEX IF NOT EXISTS idx_repo_snapshots_repo
  ON repo_snapshots (repo_name, snapshot_date DESC);
