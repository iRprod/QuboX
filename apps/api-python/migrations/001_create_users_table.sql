-- Миграция: создание таблицы пользователей
-- Дата: 2025-11-10
-- Описание: Добавляет таблицу users для хранения данных пользователей и их регионов

CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT PRIMARY KEY,
    username VARCHAR(255),
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    region_id VARCHAR(50),           -- 'moscow', 'spb', 'kazan' и т.д.
    city_name VARCHAR(255),          -- Фактический город пользователя
    latitude DOUBLE PRECISION,       -- Широта
    longitude DOUBLE PRECISION,      -- Долгота
    language_code VARCHAR(10),       -- 'ru', 'en'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индекс для быстрого поиска по username
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- Индекс для поиска по региону
CREATE INDEX IF NOT EXISTS idx_users_region ON users(region_id);

-- Триггер для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_users_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_users_updated_at_column();

