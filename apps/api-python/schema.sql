-- PostgreSQL схема для Marketplace Bot
-- Используется как reference; таблицы создаются через SQLAlchemy

CREATE TABLE IF NOT EXISTS watchlist (
    id SERIAL PRIMARY KEY,
    "userId" INTEGER NOT NULL,
    query VARCHAR(200) NOT NULL,
    variant VARCHAR(20) NOT NULL,
    markets TEXT NOT NULL,  -- JSON array как строка: ["wildberries","ozon"]
    "thresholdPct" REAL NOT NULL DEFAULT 10.0,
    "regionId" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индекс для быстрого поиска по userId
CREATE INDEX IF NOT EXISTS idx_watchlist_userId ON watchlist("userId");

-- Обновление updatedAt при изменении
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_watchlist_updated_at
    BEFORE UPDATE ON watchlist
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

