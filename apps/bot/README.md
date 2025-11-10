# Marketplace Bot Telegram Bot

Telegram бот для Marketplace Bot Mini App.

## Технологии

- **Python 3.11+**
- **aiogram** - асинхронный фреймворк для Telegram Bot API
- **python-dotenv** - для работы с переменными окружения
- **aiohttp** - для webhook сервера и HTTP клиента

## Команды

- `/start` - приветствие и список команд
- `/list` - показать список отслеживаний пользователя
- `/test_alert` - отправить тестовое уведомление

## Установка

```bash
# Установка зависимостей
pip install -r requirements.txt

# Создать .env файл
echo "TELEGRAM_BOT_TOKEN=your-token-here" > .env
```

## Запуск

### Режим Polling (для разработки)

```bash
# Development (не требует публичного URL)
python main.py
```

### Режим Webhook (для production)

```bash
# Production (требует HTTPS URL)
python webhook.py
```

#### Настройка Webhook

1. Скопируйте `.env.sample` в `.env`:
```bash
cp .env.sample .env
```

2. Заполните переменные окружения:
```env
TELEGRAM_BOT_TOKEN=your-bot-token
WEBHOOK_URL=https://your-domain.com
WEBHOOK_PATH=/webhook
WEBHOOK_SECRET=random-secret-token
API_URL=https://your-worker.workers.dev
```

3. Для локальной разработки используйте ngrok:
```bash
ngrok http 8080
# Скопируйте HTTPS URL в WEBHOOK_URL
```

4. Запустите бота:
```bash
python webhook.py
```

5. Проверьте health check:
```bash
curl http://localhost:8080/health
```

## Режимы работы

| Режим | Преимущества | Недостатки | Когда использовать |
|-------|--------------|------------|-------------------|
| **Polling** (`main.py`) | Простая настройка, не требует URL | Задержки, постоянное подключение | Локальная разработка |
| **Webhook** (`webhook.py`) | Мгновенные обновления, эффективно | Требует HTTPS URL | Production |

## TODO

- [x] Webhook режим для production
- [ ] Интеграция с API для получения списка отслеживаний
- [ ] Отправка алертов при падении цены
- [ ] Обработка callback queries для интерактивных кнопок

