# Marketplace Bot API

Cloudflare Workers API для Marketplace Bot Telegram Mini App.

## Технологии

- **Cloudflare Workers** - серверная платформа
- **TypeScript** - типизация
- **D1 Database** - база данных (SQLite)
- **Wrangler** - CLI для разработки и деплоя

## Структура

```
apps/api/
├── src/
│   ├── index.ts          # Главный entry point
│   ├── routes/           # API роуты
│   │   ├── auth.ts       # /auth/telegram
│   │   ├── deeplinks.ts  # /deeplinks
│   │   └── watchlist.ts  # /watchlist
│   └── lib/              # Утилиты
│       └── deeplinks.ts  # Генератор deeplink с partner subid
└── schema.sql            # Схема БД
```

## API Endpoints

### POST /auth/telegram
Валидация подписи initData и получение токена.

**Request:**
```json
{
  "initData": "query_id=..."
}
```

**Response:**
```json
{
  "token": "user_id:timestamp:random",
  "user": { "id": 123, ... }
}
```

### GET /deeplinks?query=...&variant=...&regionId=...
Генерация deeplink-ссылок с partner subid.

**Query Parameters:**
- `query` (required) - поисковый запрос
- `variant` (required) - cheap | fast | trusted
- `regionId` (optional) - ID региона

**Response:**
```json
{
  "deeplinks": [
    {
      "market": "wildberries",
      "url": "https://...",
      "name": "Wildberries"
    }
  ]
}
```

### GET /watchlist
Получить список отслеживаний пользователя.

**Headers:**
- `Authorization: Bearer <token>`

**Response:**
```json
{
  "items": [
    {
      "id": 1,
      "query": "iPhone 17",
      "variant": "cheap",
      ...
    }
  ]
}
```

### POST /watchlist
Добавить отслеживание.

**Headers:**
- `Authorization: Bearer <token>`

**Request:**
```json
{
  "query": "iPhone 17",
  "variant": "cheap",
  "markets": ["wildberries", "ozon"],
  "thresholdPct": 10,
  "regionId": "moscow"
}
```

### DELETE /watchlist/:id
Удалить отслеживание.

**Headers:**
- `Authorization: Bearer <token>`

## Разработка

```bash
# Установка зависимостей
pnpm install

# Запуск локального dev-сервера
pnpm dev

# Проверка типов
pnpm typecheck
```

## Деплой

```bash
# Создать D1 базу данных
wrangler d1 create marketplace-bot-db

# Применить схему БД
wrangler d1 execute marketplace-bot-db --file=./src/schema.sql

# Деплой
pnpm deploy
```

## Переменные окружения

В `wrangler.toml` или через секреты:

- `TELEGRAM_BOT_TOKEN` - токен Telegram бота
- `TELEGRAM_BOT_SECRET` - секрет для валидации initData

## Примечания

⚠️ В продакшене:
- Использовать JWT для токенов вместо простых строк
- Добавить rate limiting
- Настроить реальные partner subid для каждого маркетплейса
- Добавить логирование и мониторинг

