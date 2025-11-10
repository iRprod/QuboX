# FastAPI Backend - Marketplace Bot

Backend API для Telegram Mini App на FastAPI + PostgreSQL.

## 🚀 Быстрый старт

### 1. Установка зависимостей

```bash
cd apps/api-python
pip install -r requirements.txt
```

### 2. Настройка окружения

Скопируйте `.env.sample` в `.env` и заполните:

```bash
cp .env.sample .env
```

**Обязательные параметры:**
- `DATABASE_URL` - PostgreSQL connection string
- `TELEGRAM_BOT_TOKEN` - токен бота от @BotFather

### 3. Запуск локально

```bash
# Development с auto-reload
uvicorn main:app --reload --port 8000

# Или через Python
python main.py
```

API будет доступен на `http://localhost:8000`

### 4. Документация API

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 📡 API Endpoints

### Authentication
- `POST /auth/telegram` - Валидация Telegram initData

### Deeplinks
- `GET /deeplinks?query=...&variant=...&regionId=...` - Генерация ссылок

### Watchlist
- `GET /watchlist?userId=123` - Получить все элементы
- `POST /watchlist?userId=123` - Добавить элемент
- `DELETE /watchlist/{id}?userId=123` - Удалить элемент

### Health
- `GET /` - Статус API
- `GET /health` - Детальная проверка здоровья

## 🗄️ База данных

### PostgreSQL Setup

```bash
# Создайте базу данных
psql -U postgres
CREATE DATABASE marketplace_bot;
CREATE USER marketplace_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE marketplace_bot TO marketplace_user;
```

### Миграции

Таблицы создаются автоматически при старте приложения через SQLAlchemy.

Для ручного создания используйте `schema.sql`:

```bash
psql -U marketplace_user -d marketplace_bot -f schema.sql
```

## 🔐 Переменные окружения

Пример `.env`:

```env
ENVIRONMENT=development
DEBUG=true
DATABASE_URL=postgresql+asyncpg://marketplace_user:password@localhost:5432/marketplace_bot
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
ALLOWED_ORIGINS=http://localhost:5173,https://t.me,https://web.telegram.org
PARTNER_SUBIDS={"wildberries":"wb_subid","ozon":"ozon_subid"}
HOST=0.0.0.0
PORT=8000
```

## 📦 Структура проекта

```
apps/api-python/
├── main.py              # FastAPI приложение
├── config.py            # Настройки из .env
├── models.py            # Pydantic модели
├── database.py          # SQLAlchemy setup
├── auth.py              # Telegram валидация
├── deeplinks.py         # Генератор deeplinks
├── routes/              # API роуты
│   ├── auth_route.py
│   ├── deeplinks_route.py
│   └── watchlist_route.py
├── requirements.txt     # Python зависимости
├── schema.sql          # PostgreSQL схема
└── README.md
```

## 🧪 Тестирование

```bash
# Запустите API
uvicorn main:app --reload

# В другом терминале:
curl http://localhost:8000/health
```

**Ожидаемый ответ:**
```json
{
  "status": "ok",
  "database": "connected",
  "telegram_bot_configured": true
}
```

## 🚀 Деплой на Timeweb VPS

См. `docs/TIMEWEB_DEPLOY.md` для подробной инструкции по деплою на Timeweb.

## 📝 Примечания

- В dev режиме без `TELEGRAM_BOT_TOKEN` валидация initData пропускается
- CORS настроен для Telegram Web Apps и localhost
- SQLAlchemy использует async PostgreSQL через `asyncpg`
- Все timestamps в UTC

