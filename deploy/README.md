# Deploy конфигурации для Timeweb VPS

Этот каталог содержит конфиги и скрипты для деплоя на Timeweb VPS.

## 📁 Файлы

- `nginx.conf` - Nginx конфигурация для reverse proxy
- `supervisor.conf` - Supervisor для автозапуска приложений
- `deploy.sh` - Автоматический скрипт деплоя
- `update.sh` - Скрипт для обновления приложения

## 🚀 Быстрый деплой

### 1. Подключитесь к VPS по SSH

```bash
ssh root@your-server-ip
```

### 2. Скачайте deploy.sh

```bash
wget https://raw.githubusercontent.com/your-repo/deploy/deploy.sh
chmod +x deploy.sh
```

### 3. Настройте переменные в deploy.sh

Отредактируйте файл и укажите:
- `DOMAIN` - ваш домен
- `REPO_URL` - URL вашего GitHub репозитория
- PostgreSQL пароль
- Telegram Bot Token

### 4. Запустите деплой

```bash
./deploy.sh
```

## 📝 Ручная настройка

См. подробную инструкцию в `docs/TIMEWEB_DEPLOY.md`.

## 🔄 Обновление приложения

После внесения изменений в код:

```bash
./update.sh
```

Или вручную:

```bash
cd /var/www/marketplace-bot
git pull origin main

# Backend
cd apps/api-python
source ../../venv/bin/activate
pip install -r requirements.txt
sudo supervisorctl restart marketplace-api

# Frontend
cd ../miniapp
pnpm install
pnpm build
sudo cp -r dist/* /var/www/marketplace-bot/miniapp/

# Bot
cd ../bot
source ../../venv-bot/bin/activate
pip install -r requirements.txt
sudo supervisorctl restart marketplace-bot
```

## 📊 Управление сервисами

```bash
# Статус
sudo supervisorctl status marketplace-bot:*

# Перезапуск
sudo supervisorctl restart marketplace-bot:*

# Остановка
sudo supervisorctl stop marketplace-bot:*

# Логи
sudo supervisorctl tail -f marketplace-api
sudo supervisorctl tail -f marketplace-bot
```

## 🔒 SSL сертификат

```bash
# Получение
sudo certbot --nginx -d your-domain.ru -d www.your-domain.ru

# Обновление (автоматически через cron)
sudo certbot renew --dry-run
```

## 📜 Логи

```bash
# Nginx
sudo tail -f /var/log/nginx/marketplace-bot-access.log
sudo tail -f /var/log/nginx/marketplace-bot-error.log

# FastAPI
sudo tail -f /var/log/supervisor/marketplace-api.log

# Telegram Bot
sudo tail -f /var/log/supervisor/marketplace-bot.log

# Supervisor
sudo tail -f /var/log/supervisor/supervisord.log
```

## 🛠️ Troubleshooting

### API не запускается

```bash
# Проверьте логи
sudo supervisorctl tail marketplace-api

# Проверьте .env
cat /var/www/marketplace-bot/apps/api-python/.env

# Перезапустите
sudo supervisorctl restart marketplace-api
```

### Bot не получает webhook

```bash
# Проверьте webhook URL
curl https://api.telegram.org/bot<TOKEN>/getWebhookInfo

# Установите заново
curl -X POST https://api.telegram.org/bot<TOKEN>/setWebhook \
  -d url=https://your-domain.ru/bot/webhook

# Проверьте логи
sudo supervisorctl tail marketplace-bot
```

### PostgreSQL connection error

```bash
# Проверьте статус PostgreSQL
sudo systemctl status postgresql

# Проверьте подключение
psql -U marketplace_user -d marketplace_bot -h localhost

# Проверьте пароль в .env
```

### Nginx 502 Bad Gateway

```bash
# Проверьте, что API запущен
curl http://127.0.0.1:8000/health

# Проверьте порты
sudo netstat -tulpn | grep :8000

# Перезапустите все
sudo supervisorctl restart marketplace-bot:*
sudo systemctl restart nginx
```

