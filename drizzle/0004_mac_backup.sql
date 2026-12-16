CREATE TABLE IF NOT EXISTS study_mac_receipts (
  owner_id TEXT PRIMARY KEY,
  revision TEXT NOT NULL,
  saved_at INTEGER NOT NULL,
  checked_at INTEGER NOT NULL
);
