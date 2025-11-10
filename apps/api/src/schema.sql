-- Схема базы данных D1 для watchlist

CREATE TABLE IF NOT EXISTS watchlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId TEXT NOT NULL,
  query TEXT NOT NULL,
  variant TEXT NOT NULL CHECK(variant IN ('cheap', 'fast', 'trusted')),
  markets TEXT NOT NULL, -- JSON string
  thresholdPct INTEGER NOT NULL DEFAULT 10,
  regionId TEXT NOT NULL,
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_watchlist_userId ON watchlist(userId);
CREATE INDEX IF NOT EXISTS idx_watchlist_createdAt ON watchlist(createdAt);

