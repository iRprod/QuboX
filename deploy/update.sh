#!/bin/bash
# Скрипт обновления приложения на Timeweb VPS
# Запуск: bash update.sh

set -e

PROJECT_DIR="/var/www/marketplace-bot"

echo "🔄 Обновление Marketplace Bot..."

# 1. Pull последних изменений
cd $PROJECT_DIR
git pull origin main
echo "✅ Код обновлён"

# 2. Обновление Backend
echo "🐍 Обновление Backend..."
cd $PROJECT_DIR/apps/api-python
source $PROJECT_DIR/venv/bin/activate
pip install -r requirements.txt --upgrade
sudo supervisorctl restart marketplace-api
echo "✅ Backend обновлён"

# 3. Обновление Bot
echo "🤖 Обновление Bot..."
cd $PROJECT_DIR/apps/bot
source $PROJECT_DIR/venv-bot/bin/activate
pip install -r requirements.txt --upgrade
sudo supervisorctl restart marketplace-bot
echo "✅ Bot обновлён"

# 4. Обновление Frontend
echo "🎨 Обновление Frontend..."
cd $PROJECT_DIR/apps/miniapp
pnpm install
pnpm build
sudo cp -r dist/* /var/www/marketplace-bot/miniapp/
echo "✅ Frontend обновлён"

# 5. Перезапуск Nginx
echo "🔄 Перезапуск Nginx..."
sudo nginx -t
sudo systemctl reload nginx
echo "✅ Nginx перезапущен"

# 6. Проверка статуса
echo "📊 Статус сервисов:"
sudo supervisorctl status marketplace-bot:*

echo ""
echo "🎉 Обновление завершено!"
echo "Проверьте: https://your-domain.ru/api/health"

