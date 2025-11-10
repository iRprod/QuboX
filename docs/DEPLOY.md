# Инструкции по деплою Marketplace Bot

## Frontend (Miniapp)

### Локальная разработка

```bash
cd apps/miniapp
pnpm install
pnpm dev
```

### Сборка для продакшена

```bash
cd apps/miniapp
pnpm build
```

Результат будет в `apps/miniapp/dist/`

### Деплой на Cloudflare Pages

1. Подключите репозиторий к Cloudflare Pages
2. Настройки сборки:
   - Build command: `cd apps/miniapp && pnpm install && pnpm build`
   - Build output directory: `apps/miniapp/dist`
   - Root directory: `/`

### Деплой на другой хостинг

Загрузите содержимое `apps/miniapp/dist/` на ваш хостинг.

## Backend API (Cloudflare Workers)

### Настройка D1 Database

```bash
cd apps/api

# Создать D1 базу данных
wrangler d1 create marketplace-bot-db

# Применить схему
wrangler d1 execute marketplace-bot-db --file=./src/schema.sql
```

### Настройка переменных окружения

В `wrangler.toml` или через Cloudflare Dashboard:

```toml
[env.production.vars]
TELEGRAM_BOT_TOKEN = "your-token"
TELEGRAM_BOT_SECRET = "your-secret"
```

Или через секреты:

```bash
wrangler secret put TELEGRAM_BOT_TOKEN
wrangler secret put TELEGRAM_BOT_SECRET
```

### Локальная разработка

```bash
cd apps/api
pnpm install
pnpm dev
```

### Деплой

```bash
cd apps/api
pnpm deploy
```

## Telegram Bot

### Настройка

1. Создайте бота через [@BotFather](https://t.me/BotFather)
2. Получите токен бота
3. Создайте `.env` файл:

```bash
cd apps/bot
echo "TELEGRAM_BOT_TOKEN=your-token-here" > .env
```

### Запуск

```bash
cd apps/bot
pip install -r requirements.txt
python main.py
```

### Деплой на сервер

Рекомендуется использовать:
- **VPS** (DigitalOcean, Hetzner, etc.)
- **Docker** для контейнеризации
- **Systemd** для автозапуска
- **Nginx** для reverse proxy (если нужны webhooks)

### Webhook (для продакшена)

Вместо polling используйте webhooks:

```python
# В main.py
await bot.set_webhook(url="https://your-domain.com/webhook")
```

Настройте endpoint для приема webhook'ов.

## Лендинг

### Деплой

Загрузите содержимое папки `landing/` на любой хостинг или CDN.

### Настройка

1. Обновите ссылку на бота в `landing/index.html`:
   ```html
   <a href="https://t.me/your_bot_username/marketplace" ...>
   ```

2. Обновите контакты в `privacy.html` и `terms.html`

## Полная настройка проекта

### 1. Переменные окружения

**Frontend:**
- Нет необходимости в переменных окружения (все встроено)

**Backend API:**
- `TELEGRAM_BOT_TOKEN` - токен Telegram бота
- `TELEGRAM_BOT_SECRET` - секрет для валидации initData

**Bot:**
- `TELEGRAM_BOT_TOKEN` - токен Telegram бота

### 2. Настройка партнёрских ссылок

Обновите `PARTNER_SUBIDS` в `apps/api/src/lib/deeplinks.ts` с реальными партнёрскими ID.

### 3. Проверка параметров маркетплейсов

Проверьте и обновите:
- `apps/miniapp/src/config/marketplaces.ts` - параметры URL
- `apps/miniapp/src/config/regions.ts` - коды регионов

## Мониторинг

Рекомендуется настроить:
- **Sentry** для отслеживания ошибок
- **UptimeRobot** для мониторинга доступности
- **Cloudflare Analytics** для статистики API

## Checklist перед запуском

- [ ] Настроены все переменные окружения
- [ ] Создана D1 база данных
- [ ] Применена схема БД
- [ ] Обновлены партнёрские ссылки
- [ ] Проверены параметры маркетплейсов
- [ ] Обновлены ссылки в лендинге
- [ ] Настроен мониторинг
- [ ] Протестированы все функции

