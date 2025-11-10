# 📚 ПОЛНАЯ ИНСТРУКЦИЯ ПО ЗАПУСКУ MARKETPLACE BOT

## Оглавление
1. [Предварительные требования](#1-предварительные-требования)
2. [Подготовка проекта](#2-подготовка-проекта)
3. [Создание Telegram бота](#3-создание-telegram-бота)
4. [Настройка Frontend (Mini App)](#4-настройка-frontend-mini-app)
5. [Настройка Backend API (Cloudflare Workers)](#5-настройка-backend-api-cloudflare-workers)
6. [Настройка Telegram Bot](#6-настройка-telegram-bot)
7. [Первый запуск и тестирование](#7-первый-запуск-и-тестирование)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. Предварительные требования

### 1.1 Установка Node.js и pnpm

**Windows:**
```powershell
# Скачайте и установите Node.js 18+ с https://nodejs.org/
# После установки Node.js установите pnpm:
npm install -g pnpm

# Проверка установки:
node --version   # должно быть >= 18.0.0
pnpm --version   # должно быть >= 8.0.0
```

**Linux/Mac:**
```bash
# Установка Node.js через nvm (рекомендуется):
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18

# Установка pnpm:
npm install -g pnpm

# Проверка:
node --version
pnpm --version
```

### 1.2 Установка Python (для бота)

**Windows:**
```powershell
# Скачайте и установите Python 3.11+ с https://www.python.org/
# При установке обязательно отметьте "Add Python to PATH"

# Проверка:
python --version  # должно быть >= 3.11
```

**Linux/Mac:**
```bash
# Ubuntu/Debian:
sudo apt update
sudo apt install python3.11 python3.11-venv python3-pip

# Mac (через Homebrew):
brew install python@3.11

# Проверка:
python3 --version
```

### 1.3 Установка Cloudflare Wrangler

```bash
# Установка глобально:
npm install -g wrangler

# Или через pnpm:
pnpm add -g wrangler

# Проверка:
wrangler --version
```

### 1.4 Установка Git

**Windows:**
- Скачайте с https://git-scm.com/download/win

**Linux/Mac:**
```bash
# Ubuntu/Debian:
sudo apt install git

# Mac:
brew install git
```

### 1.5 Установка туннеля (для локальной разработки Mini App)

⚠️ **ОБЯЗАТЕЛЬНО для тестирования в Telegram!** Mini Apps требуют HTTPS.

⚠️ **Для пользователей из РФ:** ngrok заблокирован! Используйте альтернативы ниже.

💡 **Для Windows рекомендуется:** Cloudflare Tunnel или localtunnel (проще в установке)

#### Вариант A: Cloudflare Tunnel (рекомендуется, работает в РФ)

**Установка cloudflared:**

**Windows:**
```powershell
# Скачайте cloudflared-windows-amd64.exe с:
# https://github.com/cloudflare/cloudflared/releases/latest

# Переименуйте в cloudflared.exe и поместите в удобную папку
# Или добавьте в PATH для использования из любой директории
```

**Linux:**
```bash
wget -q https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
sudo dpkg -i cloudflared-linux-amd64.deb
```

**Mac:**
```bash
brew install cloudflare/cloudflare/cloudflared
```

**Проверка:**
```bash
cloudflared --version
```

**Использование:**
```bash
cloudflared tunnel --url http://localhost:5173
# Вы получите: https://random-name.trycloudflare.com
```

✅ **Преимущества:** работает в РФ, стабильный, бесплатный, от Cloudflare

#### Вариант B: localhost.run (работает в РФ)

⚠️ **Требует SSH клиент!**

**Windows (включение SSH):**
```powershell
# Проверьте, установлен ли SSH:
ssh -V

# Если ошибка "ssh не распознано", установите OpenSSH:
# Способ 1: Через Windows Settings
# Параметры → Приложения → Дополнительные компоненты → Добавить компонент → OpenSSH Client

# Способ 2: Через PowerShell (от администратора):
Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0

# После установки перезапустите PowerShell
```

**Linux/Mac:** SSH уже установлен по умолчанию.

**Использование:**
```bash
ssh -R 80:localhost:5173 nokey@localhost.run
# Вы получите: https://random-name.lhr.life
```

✅ **Преимущества:** не требует установки дополнительных программ (если SSH есть), работает через SSH

#### Вариант C: localtunnel (работает в РФ)

```bash
# Установка:
npm install -g localtunnel

# Использование:
lt --port 5173
# Вы получите: https://random-subdomain.loca.lt
```

✅ **Преимущества:** простой, без регистрации

#### Вариант D: ngrok (НЕ работает в РФ без VPN)

```bash
# Установка (только если есть VPN):
npm install -g ngrok

# Использование:
ngrok http 5173
```

❌ **Заблокирован в России** без VPN!

---

## 2. Подготовка проекта

### 2.1 Клонирование репозитория (или переход в папку проекта)

```bash
# Если проект уже есть локально:
cd G:\!BOTS\QuboXapp

# Или клонирование (если из git):
# git clone <your-repo-url>
# cd QuboXapp
```

### 2.2 Установка зависимостей

```bash
# Установка всех зависимостей для всех проектов:
pnpm install
```

**Ожидаемый результат:**
```
Scope: all 4 workspace projects
Packages: +321
✓ Done in 15s
```

### 2.3 Проверка структуры проекта

```bash
# Проверьте, что структура выглядит так:
ls -la

# Должны быть папки:
# ├── apps/
# │   ├── miniapp/    # Frontend
# │   ├── api/        # Backend
# │   └── bot/        # Telegram Bot
# ├── packages/       # Общие пакеты
# └── docs/           # Документация
```

---

## 3. Создание Telegram бота

### 3.1 Регистрация бота через BotFather

1. Откройте Telegram и найдите [@BotFather](https://t.me/BotFather)

2. Отправьте команду:
   ```
   /newbot
   ```

3. Следуйте инструкциям:
   - Введите имя бота (например: `Marketplace Bot`)
   - Введите username бота (должен заканчиваться на `bot`, например: `marketplace_compare_bot`)

4. **Сохраните токен**, который выглядит примерно так:
   ```
   123456789:ABCdefGHIjklMNOpqrsTUVwxyz1234567890
   ```

### 3.2 Настройка Web App

1. Отправьте команду BotFather:
   ```
   /mybots
   ```

2. Выберите вашего бота

3. Нажмите **Bot Settings** → **Menu Button**

4. ⚠️ **ВАЖНО:** BotFather принимает **только HTTPS URL**!
   - ❌ Нельзя: `http://localhost:5173`
   - ✅ Для локальной разработки используйте **туннель** (Cloudflare Tunnel, localhost.run или localtunnel — см. раздел 7.2)
   - ✅ Для production: `https://your-domain.com`

**Для локальной разработки пока оставьте это поле пустым** — настроим позже с туннелем.

---

## 4. Настройка Frontend (Mini App)

### 4.1 Создание конфигурационного файла

```bash
cd apps/miniapp
```

Создайте файл `.env`:

**Windows (PowerShell):**
```powershell
@"
VITE_API_URL=http://localhost:8787
"@ | Out-File -FilePath ".env" -Encoding UTF8
```

**Linux/Mac:**
```bash
cat > .env << EOF
VITE_API_URL=http://localhost:8787
EOF
```

### 4.2 Проверка установки зависимостей

```bash
# В папке apps/miniapp выполните:
pnpm install

# Проверка TypeScript:
pnpm typecheck
```

**Ожидаемый результат:**
```
✓ TypeScript проверка успешно завершена (без ошибок)
```

### 4.3 Запуск dev-сервера

```bash
pnpm dev
```

**Ожидаемый результат:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

**Проверка:**
- Откройте браузер: http://localhost:5173/
- Должна отобразиться страница Mini App

⚠️ **Важно:** Оставьте этот терминал открытым, dev-сервер должен работать.

---

## 5. Настройка Backend API (Cloudflare Workers)

### 5.1 Аутентификация в Cloudflare

Откройте **новый терминал** (первый с frontend оставьте открытым):

#### Способ 1: OAuth авторизация (может не работать в РФ)

```bash
# Войдите в аккаунт Cloudflare:
wrangler login
```

Это откроет браузер для авторизации. Подтвердите доступ.

⚠️ **Если браузер не открывается или ссылка не работает** — используйте Способ 2 ниже!

#### Способ 2: API Token (работает в РФ, рекомендуется)

Если OAuth не работает (тайм-аут, ссылка не открывается):

1. **Откройте Cloudflare Dashboard** через VPN или прокси (если нужно):
   https://dash.cloudflare.com/

2. **Создайте API Token:**
   - Перейдите: **Profile** → **API Tokens** → **Create Token**
   - Или прямая ссылка: https://dash.cloudflare.com/profile/api-tokens
   - Нажмите **Create Custom Token**

3. **Настройте токен:**
   - **Token name:** `wrangler-local-dev`
   - **Permissions:**
     - Account → Cloudflare Workers Scripts → Edit
     - Account → Cloudflare Workers KV Storage → Edit
     - Account → D1 → Edit
     - Account → Pages → Edit
   - **Account Resources:** Include → All accounts
   - **Zone Resources:** All zones
   - **TTL:** не указывайте (бессрочный)

4. **Создайте и скопируйте токен**

5. **Установите токен в wrangler:**

```bash
# Windows (PowerShell):
$env:CLOUDFLARE_API_TOKEN="your_token_here"

# Linux/Mac:
export CLOUDFLARE_API_TOKEN="your_token_here"
```

6. **Проверьте авторизацию:**

```bash
wrangler whoami
```

Должно показать ваш email и Account ID.

**💡 Совет:** Сохраните токен в файл `.env` для постоянного использования:

**Windows (PowerShell):**
```powershell
cd apps/api
@"
CLOUDFLARE_API_TOKEN=your_token_here
TELEGRAM_BOT_TOKEN=your_bot_token
ENVIRONMENT=development
ALLOWED_ORIGINS=http://localhost:5173,https://t.me,https://web.telegram.org
"@ | Out-File -FilePath ".env" -Encoding UTF8 -Append
```

**Linux/Mac:**
```bash
cd apps/api
echo "CLOUDFLARE_API_TOKEN=your_token_here" >> .env
```

### 5.2 Создание D1 Database

```bash
cd apps/api

# Создайте базу данных:
wrangler d1 create marketplace-bot-db
```

**Ожидаемый вывод:**
```
✅ Successfully created DB 'marketplace-bot-db'

[[d1_databases]]
binding = "DB"
database_name = "marketplace-bot-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**ВАЖНО:** Скопируйте `database_id` из вывода!

### 5.3 Обновление wrangler.toml

Откройте файл `apps/api/wrangler.toml` и найдите секцию:

```toml
[[d1_databases]]
binding = "DB"
database_name = "marketplace-bot-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"  # <-- ВСТАВЬТЕ СВОЙ ID СЮДА
```

Замените `database_id` на тот, что получили на предыдущем шаге.

### 5.4 Применение схемы БД

```bash
# Применить схему для локальной разработки:
wrangler d1 execute marketplace-bot-db --local --file=./src/schema.sql
```

**Ожидаемый результат:**
```
🌀 Executing on local database marketplace-bot-db
🌀 Executed 1 commands in 0.05ms
```

**Для production (опционально, на этапе деплоя):**
```bash
wrangler d1 execute marketplace-bot-db --file=./src/schema.sql
```

### 5.5 Создание конфигурационного файла

Создайте файл `apps/api/.env`:

**Windows (PowerShell):**
```powershell
cd apps/api
@"
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz1234567890
ENVIRONMENT=development
ALLOWED_ORIGINS=http://localhost:5173,https://t.me,https://web.telegram.org
"@ | Out-File -FilePath ".env" -Encoding UTF8
```

**Linux/Mac:**
```bash
cd apps/api
cat > .env << EOF
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz1234567890
ENVIRONMENT=development
ALLOWED_ORIGINS=http://localhost:5173,https://t.me,https://web.telegram.org
EOF
```

**⚠️ Замените** `TELEGRAM_BOT_TOKEN` на реальный токен из шага 3.1!

### 5.6 Запуск локального API сервера

```bash
# В папке apps/api:
pnpm dev
```

**Ожидаемый результат:**
```
⛅️ wrangler 3.x.x
-------------------
⎔ Starting local server...
[wrangler:inf] Ready on http://localhost:8787
```

**Проверка API:**
Откройте в браузере или через curl:
```bash
curl http://localhost:8787/health
```

Должен вернуться:
```json
{"status":"ok","timestamp":"2024-..."}
```

⚠️ **Важно:** Оставьте этот терминал открытым.

---

## 6. Настройка Telegram Bot

### 6.1 Создание виртуального окружения Python

Откройте **третий терминал**:

```bash
cd apps/bot

# Создание виртуального окружения:
python -m venv venv

# Активация:
# Windows:
venv\Scripts\activate

# Linux/Mac:
source venv/bin/activate
```

После активации в начале строки должно появиться `(venv)`.

### 6.2 Установка зависимостей

```bash
# В активированном виртуальном окружении:
pip install -r requirements.txt
```

**Ожидаемый результат:**
```
Successfully installed aiogram-3.13.0 python-dotenv-1.0.0 aiohttp-3.9.0
```

### 6.3 Создание конфигурационного файла

**Windows (PowerShell):**
```powershell
@"
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz1234567890
"@ | Out-File -FilePath ".env" -Encoding UTF8
```

**Linux/Mac:**
```bash
cat > .env << EOF
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz1234567890
EOF
```

**⚠️ Замените** токен на реальный!

### 6.4 Запуск бота

```bash
# В папке apps/bot с активированным venv:
python main.py
```

**Ожидаемый результат:**
```
INFO:__main__:Запуск бота...
INFO:aiogram.dispatcher:Start polling
```

⚠️ **Важно:** Оставьте этот терминал открытым.

---

## 7. Первый запуск и тестирование

Теперь у вас должно быть **минимум 3 открытых терминала** (4 для тестирования в Telegram):
1. **Frontend**: `http://localhost:5173` ✅
2. **Backend API**: `http://localhost:8787` ✅
3. **Telegram Bot**: работает в polling режиме ✅
4. **Туннель** (для тестирования через Telegram): `https://....trycloudflare.com` или другой 🔒

### 7.1 Тестирование бота в Telegram

1. Откройте Telegram
2. Найдите вашего бота (по username из шага 3.1)
3. Отправьте команду: `/start`

**Ожидаемый ответ:**
```
👋 Привет! Я бот для Marketplace Bot Mini App.

📋 Доступные команды:
/list - показать список отслеживаний
/test_alert - отправить тестовое уведомление

Открой Mini App для поиска товаров и отслеживания цен!
```

4. Отправьте: `/test_alert`

**Ожидаемый ответ:**
```
🔔 Тестовое уведомление!

Это тестовое сообщение для проверки работы алертов.
```

### 7.2 Тестирование Mini App

#### Способ 1: Через браузер (быстрая проверка UI)

1. Откройте: http://localhost:5173/
2. Введите название товара, например: `iPhone 15`
3. Должны появиться 3 карточки: **Дешево**, **Быстро**, **Надёжно**
4. На каждой карточке должны быть кнопки маркетплейсов (WB, Ozon, и т.д.)
5. Кликните на кнопку — должна открыться ссылка на маркетплейс

⚠️ **Примечание:** В браузере Telegram SDK работать не будет полностью, но UI проверить можно.

#### Способ 2: Через Telegram (полная проверка)

**⚠️ КРИТИЧНО:** Telegram Web Apps требуют **HTTPS**. Localhost работать не будет!

Вам **обязательно** нужно использовать **туннель** для локальной разработки. Выберите один из вариантов:

---

**Вариант A: Cloudflare Tunnel (рекомендуется, работает в РФ 🇷🇺)**

1. Запустите туннель:

```bash
cloudflared tunnel --url http://localhost:5173
```

2. **Вы получите HTTPS URL типа:**
```
https://random-name.trycloudflare.com
```

Скопируйте этот URL.

---

**Вариант B: localhost.run (простой, работает в РФ 🇷🇺)**

```bash
ssh -R 80:localhost:5173 nokey@localhost.run
```

**Вы получите URL типа:**
```
https://random-name.lhr.life
```

✅ Не требует установки, работает через SSH!

---

**Вариант C: localtunnel (работает в РФ 🇷🇺)**

```bash
# Установка (если ещё не установлен):
npm install -g localtunnel

# Запуск:
lt --port 5173
```

**Вы получите URL типа:**
```
https://your-subdomain.loca.lt
```

---

**Вариант D: ngrok (НЕ работает в РФ ❌)**

⚠️ **Заблокирован в России** без VPN!

```bash
ngrok http 5173
# URL: https://xxxx-xxx-xxx-xxx.ngrok-free.app
```

---

### Настройка Menu Button в BotFather

После запуска **любого** туннеля и получения HTTPS URL:

1. Откройте [@BotFather](https://t.me/BotFather)
2. Отправьте: `/mybots`
3. Выберите вашего бота
4. **Bot Settings** → **Menu Button** → **Edit menu button URL**
5. Введите полученный **HTTPS URL** (например: `https://random-name.trycloudflare.com`)
6. Нажмите **Send**

**⚠️ Важные моменты:**
- Туннель URL меняется при каждом перезапуске (бесплатные версии) — нужно обновлять в BotFather
- Frontend (localhost:5173) должен быть запущен
- Backend API тоже должен работать (localhost:8787)
- В `apps/miniapp/.env` оставьте `VITE_API_URL=http://localhost:8787` (API работает локально)
- Туннель пробрасывает только Frontend, Backend остаётся локальным

**Теперь протестируйте в Telegram:**

1. Откройте бота в Telegram
2. Нажмите кнопку **Menu** (внизу, рядом с полем ввода, или команда `/start`)
3. Должен открыться Mini App через ngrok URL
4. Введите название товара (например, "iPhone 15")
5. Выберите вариант (нажмите на карточку "Дешево", "Быстро" или "Надёжно")
6. Нажмите кнопку **Отслеживать** внизу
7. Должно появиться уведомление: "Отслеживание добавлено!"

### 7.3 Тестирование Watchlist

1. В Mini App нажмите кнопку 📋 (справа вверху)
2. Должен открыться экран "Мои отслеживания"
3. Должен отображаться добавленный ранее товар
4. Нажмите **✕** для удаления
5. Нажмите **Открыть поиск** — откроется поиск на маркетплейсе

### 7.4 Тестирование Backend API

```bash
# Тест health check:
curl http://localhost:8787/health

# Тест deeplinks:
curl "http://localhost:8787/deeplinks?query=iPhone+15&variant=cheap"

# Должен вернуться JSON с массивом ссылок
```

---

## 8. Troubleshooting

### Проблема: Frontend не запускается

**Ошибка:** `Cannot find module...`

**Решение:**
```bash
cd apps/miniapp
pnpm install --force
pnpm dev
```

### Проблема: Backend показывает ошибку с D1

**Ошибка:** `Error: D1_ERROR: database not found`

**Решение:**
```bash
cd apps/api

# Проверьте, что БД создана:
wrangler d1 list

# Пересоздайте локальную БД:
wrangler d1 execute marketplace-bot-db --local --file=./src/schema.sql
```

### Проблема: Бот не отвечает

**Решение:**
1. Проверьте токен в `.env`:
   ```bash
   cat apps/bot/.env
   ```

2. Убедитесь, что бот запущен:
   ```bash
   cd apps/bot
   source venv/bin/activate  # или venv\Scripts\activate на Windows
   python main.py
   ```

3. Проверьте логи в терминале бота

### Проблема: Mini App не открывается в Telegram

**Возможные причины:**
1. **localhost не доступен из Telegram** — используйте туннель: Cloudflare Tunnel, localhost.run или localtunnel (см. раздел 7.2)
2. **Menu Button не настроена** — настройте через BotFather с HTTPS URL из туннеля
3. **Неправильный URL** — проверьте URL в настройках бота (должен быть HTTPS)
4. **Туннель не запущен** — убедитесь, что команда туннеля активна в отдельном терминале
5. **Frontend не запущен** — проверьте, что `pnpm dev` работает на порту 5173

### Проблема: TypeScript ошибки

```bash
# Очистите кэш и переустановите:
cd apps/miniapp
rm -rf node_modules
pnpm install
pnpm typecheck
```

### Проблема: CORS ошибки в консоли браузера

**Решение:**
Убедитесь, что в `apps/api/.env` есть:
```
ALLOWED_ORIGINS=http://localhost:5173,https://t.me,https://web.telegram.org
```

И перезапустите API:
```bash
cd apps/api
pnpm dev
```

### Проблема: Ссылки на маркетплейсы неправильные

**Решение:**
Параметры URL могут отличаться. Проверьте и отредактируйте:
- `apps/miniapp/src/config/marketplaces.ts` — параметры сортировки
- `apps/miniapp/src/config/regions.ts` — коды регионов

### Проблема: Туннель не работает / не подключается

**Cloudflare Tunnel:**
```bash
# Проверьте установку:
cloudflared --version

# Переустановите, если нужно:
# Windows: скачайте заново с GitHub
# Linux: sudo dpkg -i cloudflared-*.deb
# Mac: brew reinstall cloudflare/cloudflare/cloudflared
```

**localhost.run:**
```bash
# Убедитесь, что SSH работает:
ssh -V

# Если ошибка "ssh не распознано" на Windows:
# Установите OpenSSH через PowerShell (от администратора):
Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0
# Затем перезапустите PowerShell

# Проверьте доступность порта:
curl http://localhost:5173
```

**localtunnel:**
```bash
# Переустановите:
npm uninstall -g localtunnel
npm install -g localtunnel

# Попробуйте с указанием subdomain:
lt --port 5173 --subdomain myapp123
```

**Общие проблемы:**
- Порт 5173 занят — проверьте: `netstat -ano | findstr :5173` (Windows) или `lsof -i :5173` (Linux/Mac)
- Frontend не запущен — запустите `pnpm dev` в `apps/miniapp`
- Файрвол блокирует — добавьте исключение для туннеля

### Проблема: "Ngrok не работает в России"

**Решение:**
✅ Используйте альтернативы, которые работают в РФ:
1. **Cloudflare Tunnel** (рекомендуется) — стабильный, быстрый
2. **localhost.run** — через SSH, не требует установки
3. **localtunnel** — простой в использовании

См. раздел 1.5 для инструкций по установке.

### Проблема: Cloudflare wrangler login не работает / тайм-аут

**Ошибка:**
```
X [ERROR] Timed out waiting for authorization code, please try again.
```

**Причины:**
- OAuth ссылка не открывается в браузере
- Cloudflare Dashboard может быть заблокирован в РФ
- Проблемы с браузером по умолчанию

**Решение: Используйте API Token (см. раздел 5.1, Способ 2)**

**Краткая инструкция:**

1. Откройте https://dash.cloudflare.com/profile/api-tokens (через VPN если нужно)
2. **Create Custom Token**
3. Добавьте права:
   - Workers Scripts → Edit
   - D1 → Edit
   - Pages → Edit
4. Скопируйте токен
5. Установите в переменную окружения:

```powershell
# Windows PowerShell:
$env:CLOUDFLARE_API_TOKEN="your_token_here"

# Linux/Mac:
export CLOUDFLARE_API_TOKEN="your_token_here"
```

6. Проверьте:
```bash
wrangler whoami
```

**Для постоянного использования** добавьте `CLOUDFLARE_API_TOKEN` в `apps/api/.env`.

### Проблема: "ssh не распознано" на Windows

**Ошибка:**
```
ssh : Имя "ssh" не распознано как имя командлета, функции...
```

**Решение 1: Установка OpenSSH (рекомендуется)**

Запустите **PowerShell от администратора**:
```powershell
# Установка OpenSSH Client:
Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0

# Проверка установки:
Get-WindowsCapability -Online | Where-Object Name -like 'OpenSSH.Client*'

# Перезапустите PowerShell и проверьте:
ssh -V
```

**Решение 2: Через настройки Windows**
1. Откройте **Параметры** (Win + I)
2. **Приложения** → **Дополнительные компоненты**
3. Нажмите **Добавить компонент**
4. Найдите **OpenSSH Client**
5. Нажмите **Установить**
6. Перезапустите PowerShell

**Решение 3: Используйте альтернативу без SSH**

Если не хотите устанавливать SSH, используйте:
- **Cloudflare Tunnel** (рекомендуется для Windows)
- **localtunnel** (через npm, не требует SSH)

```bash
# Установка:
npm install -g localtunnel

# Использование:
lt --port 5173
```

---

## 9. Что дальше?

### Для локальной разработки:
- Все 3 сервиса работают (Frontend, Backend, Bot)
- Можете тестировать через туннель (Cloudflare Tunnel рекомендуется для РФ)
- Изменения в коде применяются автоматически (hot reload)

### Для деплоя в production:
См. полную документацию: `docs/DEPLOY.md`

Основные шаги:
1. Frontend → Cloudflare Pages / Vercel / Netlify
2. Backend API → `wrangler deploy` (Cloudflare Workers)
3. Bot → VPS с systemd или Docker

### Получение партнёрских ID:
Зарегистрируйтесь в партнёрских программах:
- [Wildberries Affiliate](https://sellers.wildberries.ru/)
- [Ozon Performance](https://performance.ozon.ru/)
- [Яндекс.Маркет Партнёрская программа](https://partner.market.yandex.ru/)

И добавьте в `apps/api/.env`:
```bash
PARTNER_SUBIDS={"wildberries":"wb_subid","ozon":"ozon_subid","market":"ym_subid"}
```

---

## 10. Полезные команды

```bash
# Остановка всех сервисов:
# Нажмите Ctrl+C в каждом терминале

# Перезапуск Frontend:
cd apps/miniapp
pnpm dev

# Перезапуск Backend:
cd apps/api
pnpm dev

# Перезапуск Bot:
cd apps/bot
source venv/bin/activate  # или venv\Scripts\activate
python main.py

# Проверка логов:
# Все логи отображаются в терминалах

# Очистка и переустановка всего:
pnpm clean
rm -rf node_modules
pnpm install
```

---

## 📞 Поддержка

Если возникли проблемы:
1. Проверьте раздел **Troubleshooting** выше
2. Посмотрите логи в терминалах (все ошибки выводятся там)
3. Проверьте, что все порты свободны (5173, 8787)
4. Убедитесь, что все зависимости установлены

---

## 📚 Дополнительная документация

- [DEPLOY.md](DEPLOY.md) — инструкции по деплою в production
- [D1_SETUP.md](D1_SETUP.md) — подробности настройки D1 Database
- [IMPROVEMENTS_DONE.md](IMPROVEMENTS_DONE.md) — список выполненных улучшений
- [README.md](../README.md) — общая информация о проекте

---

**Готово! Теперь у вас есть работающий Marketplace Bot. Удачной разработки! 🚀**

