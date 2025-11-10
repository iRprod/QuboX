#!/bin/bash
# Скрипт деплоя на Timeweb VPS
# Запуск: bash deploy.sh

set -e  # Выход при ошибке

echo "🚀 Начинаем деплой Marketplace Bot на Timeweb VPS..."

# Переменные (настройте под себя)
DOMAIN="your-domain.ru"
PROJECT_DIR="/var/www/marketplace-bot"
REPO_URL="https://github.com/your-username/marketplace-bot.git"

# Цвета для вывода
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Обновление системы
echo -e "${YELLOW}📦 Обновление системы...${NC}"
sudo apt update
sudo apt upgrade -y

# 2. Установка зависимостей
echo -e "${YELLOW}📦 Установка зависимостей...${NC}"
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

# 3. Настройка PostgreSQL
echo -e "${YELLOW}🗄️ Настройка PostgreSQL...${NC}"
sudo -u postgres psql <<EOF
CREATE DATABASE marketplace_bot;
CREATE USER marketplace_user WITH PASSWORD 'CHANGE_THIS_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE marketplace_bot TO marketplace_user;
\q
EOF

echo -e "${GREEN}✅ PostgreSQL настроен${NC}"

# 4. Клонирование репозитория
echo -e "${YELLOW}📥 Клонирование репозитория...${NC}"
sudo mkdir -p $PROJECT_DIR
sudo chown $USER:$USER $PROJECT_DIR
cd $PROJECT_DIR

if [ -d ".git" ]; then
    git pull origin main
else
    git clone $REPO_URL .
fi

echo -e "${GREEN}✅ Репозиторий клонирован${NC}"

# 5. Настройка FastAPI Backend
echo -e "${YELLOW}🐍 Настройка FastAPI Backend...${NC}"
cd $PROJECT_DIR/apps/api-python

# Создание виртуального окружения
python3 -m venv $PROJECT_DIR/venv
source $PROJECT_DIR/venv/bin/activate

# Установка зависимостей
pip install --upgrade pip
pip install -r requirements.txt

# Создание .env (замените значения!)
cat > .env <<EOF
ENVIRONMENT=production
DEBUG=false
DATABASE_URL=postgresql+asyncpg://marketplace_user:CHANGE_THIS_PASSWORD@localhost:5432/marketplace_bot
TELEGRAM_BOT_TOKEN=YOUR_BOT_TOKEN
ALLOWED_ORIGINS=https://$DOMAIN,https://t.me,https://web.telegram.org
PARTNER_SUBIDS={}
HOST=0.0.0.0
PORT=8000
EOF

echo -e "${GREEN}✅ FastAPI Backend настроен${NC}"

# 6. Настройка Telegram Bot
echo -e "${YELLOW}🤖 Настройка Telegram Bot...${NC}"
cd $PROJECT_DIR/apps/bot

# Создание отдельного venv для бота
python3 -m venv $PROJECT_DIR/venv-bot
source $PROJECT_DIR/venv-bot/bin/activate

# Установка зависимостей
pip install --upgrade pip
pip install -r requirements.txt

# Создание .env (замените значения!)
cat > .env <<EOF
TELEGRAM_BOT_TOKEN=YOUR_BOT_TOKEN
WEBHOOK_URL=https://$DOMAIN/bot/webhook
API_URL=http://127.0.0.1:8000
PORT=8001
EOF

echo -e "${GREEN}✅ Telegram Bot настроен${NC}"

# 7. Сборка Frontend
echo -e "${YELLOW}🎨 Сборка Frontend...${NC}"
cd $PROJECT_DIR/apps/miniapp

# Установка Node.js через nvm (если нет)
if ! command -v node &> /dev/null; then
    echo "Установка Node.js..."
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    nvm install --lts
fi

# Установка pnpm
npm install -g pnpm

# Сборка
pnpm install
pnpm build

# Копирование в /var/www
sudo mkdir -p /var/www/marketplace-bot/miniapp
sudo cp -r dist/* /var/www/marketplace-bot/miniapp/

echo -e "${GREEN}✅ Frontend собран${NC}"

# 8. Настройка Nginx
echo -e "${YELLOW}🌐 Настройка Nginx...${NC}"
sudo cp $PROJECT_DIR/deploy/nginx.conf /etc/nginx/sites-available/marketplace-bot

# Замена домена в конфиге
sudo sed -i "s/your-domain.ru/$DOMAIN/g" /etc/nginx/sites-available/marketplace-bot

# Активация конфига
sudo ln -sf /etc/nginx/sites-available/marketplace-bot /etc/nginx/sites-enabled/

# Проверка конфига
sudo nginx -t

echo -e "${GREEN}✅ Nginx настроен${NC}"

# 9. Получение SSL сертификата
echo -e "${YELLOW}🔒 Получение SSL сертификата...${NC}"
sudo certbot --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos --email your-email@example.com

echo -e "${GREEN}✅ SSL сертификат получен${NC}"

# 10. Настройка Supervisor
echo -e "${YELLOW}⚙️ Настройка Supervisor...${NC}"
sudo cp $PROJECT_DIR/deploy/supervisor.conf /etc/supervisor/conf.d/marketplace-bot.conf

# Обновление конфигурации
sudo supervisorctl reread
sudo supervisorctl update

# Запуск сервисов
sudo supervisorctl start marketplace-bot:*

echo -e "${GREEN}✅ Supervisor настроен${NC}"

# 11. Перезапуск Nginx
echo -e "${YELLOW}🔄 Перезапуск Nginx...${NC}"
sudo systemctl restart nginx

echo -e "${GREEN}✅ Nginx перезапущен${NC}"

# 12. Проверка статуса
echo -e "${YELLOW}📊 Проверка статуса сервисов...${NC}"
sudo supervisorctl status marketplace-bot:*

# 13. Готово!
echo ""
echo -e "${GREEN}🎉 Деплой завершён успешно!${NC}"
echo ""
echo "📝 Следующие шаги:"
echo "1. Настройте Telegram Bot webhook:"
echo "   curl -X POST https://api.telegram.org/bot<YOUR_TOKEN>/setWebhook -d url=https://$DOMAIN/bot/webhook"
echo ""
echo "2. Настройте Mini App URL в @BotFather:"
echo "   /newapp -> укажите https://$DOMAIN"
echo ""
echo "3. Проверьте API: https://$DOMAIN/api/health"
echo "4. Откройте Mini App: https://$DOMAIN"
echo ""
echo "📊 Управление сервисами:"
echo "   sudo supervisorctl status marketplace-bot:*"
echo "   sudo supervisorctl restart marketplace-bot:*"
echo "   sudo supervisorctl stop marketplace-bot:*"
echo ""
echo "📜 Логи:"
echo "   sudo tail -f /var/log/supervisor/marketplace-api.log"
echo "   sudo tail -f /var/log/supervisor/marketplace-bot.log"
echo "   sudo tail -f /var/log/nginx/marketplace-bot-error.log"
echo ""

