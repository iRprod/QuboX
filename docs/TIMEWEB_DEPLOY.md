# Деплой на Timeweb VPS - Полная инструкция

Пошаговое руководство по деплою Marketplace Bot на Timeweb VPS с FastAPI + PostgreSQL.

## 📋 Требования

- Timeweb VPS (Ubuntu 22.04, минимум 1 CPU, 1 GB RAM)
- Домен (купить на Timeweb или любом регистраторе)
- Telegram Bot Token от @BotFather

## 💰 Стоимость

**Минимальная конфигурация:**
- VPS: ~200₽/месяц (1 CPU, 1 GB RAM, 10 GB SSD)
- Домен: ~99₽/год (.ru)

**Итого:** ~300₽/месяц

---

## 🚀 Быстрый деплой (автоматический)

### 1. Закажите VPS на Timeweb

1. Зарегистрируйтесь на https://timeweb.com/
2. **Панель управления** → **Серверы** → **Заказать VPS**
3. Выберите:
   - **ОС:** Ubuntu 22.04 LTS
   - **Конфигурация:** 1 CPU, 1 GB RAM, 10 GB SSD
   - **Период:** 1 месяц (или больше со скидкой)
4. После создания получите:
   - IP адрес сервера
   - Root пароль (на email)

### 2. Подключитесь к серверу

**Windows:**
```powershell
# Установите OpenSSH (если нет):
# Настройки → Приложения → Дополнительные компоненты → OpenSSH Client

ssh root@your-server-ip
```

**Linux/Mac:**
```bash
ssh root@your-server-ip
```

Введите root пароль из письма.

### 3. Настройте домен

**В панели Timeweb:**

1. **Домены** → **Добавить домен** (если ещё нет)
2. **DNS записи** → **Добавить запись**:
   - **Тип:** A
   - **Имя:** @ (для корневого домена)
   - **Значение:** IP вашего VPS
3. **Добавить ещё одну запись:**
   - **Тип:** A
   - **Имя:** www
   - **Значение:** IP вашего VPS

**Проверка (через 5-10 минут):**
```bash
ping your-domain.ru
```

### 4. Запустите автоматический деплой

```bash
# На сервере:
cd /root
wget https://raw.githubusercontent.com/your-username/marketplace-bot/main/deploy/deploy.sh
chmod +x deploy.sh

# Отредактируйте переменные:
nano deploy.sh
```

**Замените в deploy.sh:**
- `DOMAIN="your-domain.ru"` → ваш домен
- `REPO_URL="..."` → URL вашего GitHub репозитория
- `CHANGE_THIS_PASSWORD` → надёжный пароль для PostgreSQL

**Запустите:**
```bash
./deploy.sh
```

Скрипт автоматически:
- Установит все зависимости
- Настроит PostgreSQL
- Склонирует репозиторий
- Соберёт frontend
- Настроит Nginx + SSL
- Запустит сервисы

### 5. Настройте Telegram Bot

**После успешного деплоя:**

```bash
# Установите webhook:
curl -X POST https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook \
  -d url=https://your-domain.ru/bot/webhook
```

**Проверьте:**
```bash
curl https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getWebhookInfo
```

### 6. Настройте Mini App в @BotFather

1. Откройте @BotFather в Telegram
2. Отправьте `/newapp`
3. Выберите вашего бота
4. **Title:** Marketplace Bot
5. **Description:** Сравнение цен на маркетплейсах
6. **Photo:** загрузите иконку (512x512px)
7. **Short name:** marketplace_bot
8. **Web App URL:** `https://your-domain.ru`

### 7. Готово! 🎉

**Проверьте работоспособность:**

```bash
# API health check:
curl https://your-domain.ru/api/health

# Frontend:
# Откройте в браузере: https://your-domain.ru

# Mini App:
# Откройте бота в Telegram → нажмите на кнопку меню (рядом с полем ввода)
```

---

## 🛠️ Ручная настройка (детально)

Если автоматический деплой не подходит или нужен больший контроль.

### Шаг 1: Настройка сервера

```bash
# Обновление системы:
sudo apt update && sudo apt upgrade -y

# Установка зависимостей:
sudo apt install -y \
  python3 \
  python3-pip \
  python3-venv \
  postgresql \
  postgresql-contrib \
  nginx \
  supervisor \
  git \
  certbot \
  python3-certbot-nginx
```

### Шаг 2: PostgreSQL

```bash
# Переключитесь на пользователя postgres:
sudo -u postgres psql

# В psql консоли:
CREATE DATABASE marketplace_bot;
CREATE USER marketplace_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE marketplace_bot TO marketplace_user;
\q

# Проверка подключения:
psql -U marketplace_user -d marketplace_bot -h localhost
# Введите пароль, затем \q для выхода
```

### Шаг 3: Клонирование репозитория

```bash
# Создайте директорию:
sudo mkdir -p /var/www/marketplace-bot
sudo chown $USER:$USER /var/www/marketplace-bot

# Клонируйте репозиторий:
cd /var/www/marketplace-bot
git clone https://github.com/your-username/marketplace-bot.git .
```

### Шаг 4: FastAPI Backend

```bash
cd /var/www/marketplace-bot/apps/api-python

# Создайте виртуальное окружение:
python3 -m venv ../../venv
source ../../venv/bin/activate

# Установите зависимости:
pip install --upgrade pip
pip install -r requirements.txt

# Создайте .env:
cp .env.sample .env
nano .env
```

**Заполните .env:**
```env
ENVIRONMENT=production
DEBUG=false
DATABASE_URL=postgresql+asyncpg://marketplace_user:your_password@localhost:5432/marketplace_bot
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
ALLOWED_ORIGINS=https://your-domain.ru,https://t.me,https://web.telegram.org
PARTNER_SUBIDS={}
HOST=0.0.0.0
PORT=8000
```

**Проверьте запуск:**
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
# Ctrl+C для остановки
```

### Шаг 5: Telegram Bot

```bash
cd /var/www/marketplace-bot/apps/bot

# Создайте отдельное venv:
python3 -m venv ../../venv-bot
source ../../venv-bot/bin/activate

# Установите зависимости:
pip install -r requirements.txt

# Создайте .env:
cp .env.sample .env
nano .env
```

**Заполните .env:**
```env
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
WEBHOOK_URL=https://your-domain.ru/bot/webhook
API_URL=http://127.0.0.1:8000
PORT=8001
```

### Шаг 6: Frontend

```bash
cd /var/www/marketplace-bot/apps/miniapp

# Установите Node.js через nvm:
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install --lts

# Установите pnpm:
npm install -g pnpm

# Соберите frontend:
pnpm install
pnpm build

# Копируйте в /var/www:
sudo mkdir -p /var/www/marketplace-bot/miniapp
sudo cp -r dist/* /var/www/marketplace-bot/miniapp/
```

### Шаг 7: Nginx

```bash
# Скопируйте конфиг:
sudo cp /var/www/marketplace-bot/deploy/nginx.conf /etc/nginx/sites-available/marketplace-bot

# Замените домен:
sudo sed -i 's/your-domain.ru/your-actual-domain.ru/g' /etc/nginx/sites-available/marketplace-bot

# Активируйте:
sudo ln -sf /etc/nginx/sites-available/marketplace-bot /etc/nginx/sites-enabled/

# Проверьте конфиг:
sudo nginx -t

# Временно закомментируйте SSL строки (пока нет сертификата):
sudo nano /etc/nginx/sites-available/marketplace-bot
# Закомментируйте listen 443, ssl_certificate, ssl_certificate_key

# Перезапустите:
sudo systemctl restart nginx
```

### Шаг 8: SSL (Let's Encrypt)

```bash
# Получите сертификат:
sudo certbot --nginx -d your-domain.ru -d www.your-domain.ru

# Выберите:
# - Email: ваш email
# - Agree to terms: Yes
# - Share email: No
# - Redirect HTTP to HTTPS: Yes

# Certbot автоматически настроит Nginx для HTTPS
```

### Шаг 9: Supervisor

```bash
# Скопируйте конфиг:
sudo cp /var/www/marketplace-bot/deploy/supervisor.conf /etc/supervisor/conf.d/marketplace-bot.conf

# Обновите конфигурацию:
sudo supervisorctl reread
sudo supervisorctl update

# Запустите сервисы:
sudo supervisorctl start marketplace-bot:*

# Проверьте статус:
sudo supervisorctl status marketplace-bot:*
```

**Ожидаемый вывод:**
```
marketplace-bot:marketplace-api      RUNNING   pid 1234, uptime 0:00:10
marketplace-bot:marketplace-bot      RUNNING   pid 1235, uptime 0:00:10
```

### Шаг 10: Финальная проверка

```bash
# Проверьте API:
curl https://your-domain.ru/api/health

# Ожидаемый ответ:
# {"status":"ok","database":"connected","telegram_bot_configured":true}

# Проверьте frontend:
# Откройте в браузере: https://your-domain.ru
```

---

## 🔧 Управление сервисами

### Supervisor команды

```bash
# Статус всех сервисов:
sudo supervisorctl status

# Перезапуск конкретного сервиса:
sudo supervisorctl restart marketplace-api
sudo supervisorctl restart marketplace-bot

# Перезапуск всех:
sudo supervisorctl restart marketplace-bot:*

# Остановка:
sudo supervisorctl stop marketplace-bot:*

# Логи в реальном времени:
sudo supervisorctl tail -f marketplace-api
sudo supervisorctl tail -f marketplace-bot
```

### Nginx команды

```bash
# Проверка конфига:
sudo nginx -t

# Перезапуск:
sudo systemctl restart nginx

# Reload (без остановки):
sudo systemctl reload nginx

# Статус:
sudo systemctl status nginx
```

### PostgreSQL команды

```bash
# Подключение к БД:
psql -U marketplace_user -d marketplace_bot -h localhost

# Проверка статуса:
sudo systemctl status postgresql

# Перезапуск:
sudo systemctl restart postgresql
```

---

## 🔄 Обновление приложения

### Автоматическое обновление

```bash
cd /var/www/marketplace-bot
./deploy/update.sh
```

### Ручное обновление

```bash
cd /var/www/marketplace-bot

# 1. Pull изменений:
git pull origin main

# 2. Обновление Backend:
cd apps/api-python
source ../../venv/bin/activate
pip install -r requirements.txt --upgrade
sudo supervisorctl restart marketplace-api

# 3. Обновление Bot:
cd ../bot
source ../../venv-bot/bin/activate
pip install -r requirements.txt --upgrade
sudo supervisorctl restart marketplace-bot

# 4. Обновление Frontend:
cd ../miniapp
pnpm install
pnpm build
sudo cp -r dist/* /var/www/marketplace-bot/miniapp/

# 5. Reload Nginx:
sudo systemctl reload nginx
```

---

## 📜 Логи

### Просмотр логов

```bash
# FastAPI:
sudo tail -f /var/log/supervisor/marketplace-api.log

# Telegram Bot:
sudo tail -f /var/log/supervisor/marketplace-bot.log

# Nginx access:
sudo tail -f /var/log/nginx/marketplace-bot-access.log

# Nginx errors:
sudo tail -f /var/log/nginx/marketplace-bot-error.log

# Supervisor:
sudo tail -f /var/log/supervisor/supervisord.log

# PostgreSQL:
sudo tail -f /var/log/postgresql/postgresql-14-main.log
```

---

## 🐛 Troubleshooting

### API не запускается

```bash
# Проверьте логи:
sudo supervisorctl tail marketplace-api

# Проверьте .env:
cat /var/www/marketplace-bot/apps/api-python/.env

# Проверьте PostgreSQL подключение:
psql -U marketplace_user -d marketplace_bot -h localhost

# Попробуйте запустить вручную:
cd /var/www/marketplace-bot/apps/api-python
source ../../venv/bin/activate
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Bot не получает webhook

```bash
# Проверьте webhook info:
curl https://api.telegram.org/bot<YOUR_TOKEN>/getWebhookInfo

# Переустановите webhook:
curl -X POST https://api.telegram.org/bot<YOUR_TOKEN>/setWebhook \
  -d url=https://your-domain.ru/bot/webhook

# Проверьте логи бота:
sudo supervisorctl tail marketplace-bot

# Проверьте, что порт 8001 слушается:
sudo netstat -tulpn | grep :8001
```

### Nginx 502 Bad Gateway

```bash
# Проверьте, что API запущен:
curl http://127.0.0.1:8000/health

# Проверьте supervisor:
sudo supervisorctl status marketplace-bot:*

# Проверьте логи Nginx:
sudo tail -f /var/log/nginx/marketplace-bot-error.log

# Перезапустите всё:
sudo supervisorctl restart marketplace-bot:*
sudo systemctl restart nginx
```

### SSL не работает

```bash
# Проверьте сертификат:
sudo certbot certificates

# Обновите сертификат:
sudo certbot renew

# Проверьте Nginx конфиг:
sudo nginx -t

# Проверьте, что порт 443 открыт:
sudo netstat -tulpn | grep :443
```

### PostgreSQL connection error

```bash
# Проверьте статус:
sudo systemctl status postgresql

# Перезапустите:
sudo systemctl restart postgresql

# Проверьте пароль и DATABASE_URL в .env:
cat /var/www/marketplace-bot/apps/api-python/.env

# Проверьте подключение вручную:
psql -U marketplace_user -d marketplace_bot -h localhost
```

---

## 🔐 Безопасность

### Рекомендации

1. **Смените root пароль:**
```bash
passwd
```

2. **Создайте нового пользователя:**
```bash
adduser deploy
usermod -aG sudo deploy
```

3. **Настройте SSH ключи (отключите пароль):**
```bash
# На локальной машине:
ssh-copy-id deploy@your-server-ip

# На сервере:
sudo nano /etc/ssh/sshd_config
# Измените: PasswordAuthentication no
sudo systemctl restart sshd
```

4. **Firewall (UFW):**
```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
```

5. **Регулярно обновляйте систему:**
```bash
sudo apt update && sudo apt upgrade -y
```

---

## 📊 Мониторинг

### Настройка мониторинга

```bash
# Установите htop:
sudo apt install htop

# Проверка ресурсов:
htop

# Проверка дискового пространства:
df -h

# Проверка памяти:
free -h
```

### Автоматический restart при падении

Supervisor уже настроен на автоматический перезапуск (`autorestart=true`).

**Проверка:**
```bash
# "Убейте" процесс:
sudo supervisorctl stop marketplace-api

# Подождите 5 секунд:
sleep 5

# Проверьте статус (должен быть RUNNING):
sudo supervisorctl status marketplace-api
```

---

## 💡 Дополнительные настройки

### Бэкап PostgreSQL

```bash
# Создайте скрипт бэкапа:
cat > /root/backup_db.sh <<'EOF'
#!/bin/bash
BACKUP_DIR="/root/backups"
mkdir -p $BACKUP_DIR
FILENAME="marketplace_bot_$(date +%Y%m%d_%H%M%S).sql"
pg_dump -U marketplace_user marketplace_bot > $BACKUP_DIR/$FILENAME
gzip $BACKUP_DIR/$FILENAME
# Удалить бэкапы старше 7 дней:
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete
EOF

chmod +x /root/backup_db.sh

# Добавьте в cron (ежедневно в 3:00):
crontab -e
# Добавьте строку:
# 0 3 * * * /root/backup_db.sh
```

### Logrotate

Supervisor уже настроен на ротацию логов (`stdout_logfile_maxbytes=10MB`, `stdout_logfile_backups=3`).

---

## 📞 Поддержка

Если возникли проблемы:

1. Проверьте логи (см. раздел "Логи")
2. Проверьте статус сервисов (`sudo supervisorctl status`)
3. Проверьте конфигурацию Nginx (`sudo nginx -t`)
4. Откройте issue на GitHub

---

## ✅ Чеклист успешного деплоя

- [ ] VPS создан и доступен по SSH
- [ ] Домен настроен и указывает на IP сервера
- [ ] PostgreSQL установлена и БД создана
- [ ] Backend запущен и доступен на порту 8000
- [ ] Bot запущен и доступен на порту 8001
- [ ] Frontend собран и скопирован в /var/www
- [ ] Nginx настроен и запущен
- [ ] SSL сертификат получен и работает
- [ ] Supervisor сервисы запущены (RUNNING)
- [ ] Webhook установлен в Telegram
- [ ] Mini App создан в @BotFather
- [ ] API health check возвращает OK
- [ ] Frontend открывается в браузере
- [ ] Mini App открывается в Telegram

**Готово! 🎉**

