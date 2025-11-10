# Marketplace Bot — Telegram Mini App

Telegram Mini App для сравнения товаров на маркетплейсах (Wildberries, Ozon, Яндекс.Маркет, СберМегаМаркет, KazanExpress, Lamoda).

## 🚀 Быстрый старт

### 📖 Подробная инструкция
См. [docs/QUICK_START.md](docs/QUICK_START.md) — **полное пошаговое руководство** по запуску проекта с нуля.

### Требования
- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Python >= 3.11
- PostgreSQL >= 12 (для production)
- Timeweb VPS или любой другой хостинг (для деплоя)

### Установка

```bash
# Установка зависимостей
pnpm install

# Запуск dev-сервера для frontend
pnpm dev
```

### Структура проекта

```
/
├── apps/
│   ├── miniapp/          # Frontend (React + Vite + TypeScript)
│   ├── api/              # Backend API (Cloudflare Workers) [устарело]
│   ├── api-python/       # Backend API (FastAPI + PostgreSQL) [рекомендуется]
│   └── bot/              # Telegram Bot (Python, aiogram)
├── packages/
│   ├── config/          # Общие конфиги (tsconfig, eslint, tailwind)
│   └── ui/               # Общие UI компоненты (будет добавлен позже)
├── deploy/               # Конфиги для деплоя (Nginx, Supervisor)
├── infra/                # Инфраструктура (Docker, CI)
└── docs/                 # Документация
```

## 📦 Команды

### Frontend (Miniapp)
- `pnpm dev` — запуск dev-сервера для miniapp
- `pnpm build` — сборка miniapp
- `pnpm lint` — проверка кода линтером
- `pnpm format` — форматирование кода
- `pnpm typecheck` — проверка типов TypeScript

### Backend API (FastAPI) — рекомендуется

```bash
cd apps/api-python
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.sample .env  # Настройте переменные окружения
uvicorn main:app --reload --port 8000
```

Подробнее: [apps/api-python/README.md](apps/api-python/README.md)

### Backend API (Cloudflare Workers) — устарело

> ⚠️ **Cloudflare заблокирован в РФ.** Рекомендуется использовать FastAPI версию (см. выше).

- `cd apps/api && pnpm dev` — запуск локального dev-сервера (требует Cloudflare аккаунт)

### Bot
- `cd apps/bot && python main.py` — запуск бота (polling mode)
- `cd apps/bot && python webhook.py` — запуск бота (webhook mode)

### 📚 Документация
- [QUICK_START.md](docs/QUICK_START.md) — **с чего начать**: подробная инструкция по запуску
- [DEPLOY.md](docs/DEPLOY.md) — инструкции по деплою в production
- [D1_SETUP.md](docs/D1_SETUP.md) — настройка базы данных
- [IMPROVEMENTS_DONE.md](docs/IMPROVEMENTS_DONE.md) — выполненные улучшения

## 🛠 Технологии

- **Frontend**: React 18+, Vite, TypeScript (strict), TailwindCSS (dark-first)
- **Backend**: FastAPI (Python 3.11+), PostgreSQL, SQLAlchemy (async)
- **Bot**: Python 3.11+, aiogram
- **Telegram**: @twa-dev/sdk
- **State**: Zustand
- **Database**: IndexedDB (Dexie) на клиенте, PostgreSQL на сервере
- **Хостинг**: Timeweb VPS, Nginx, Supervisor, Let's Encrypt SSL

## 📝 План разработки

- [x] День 1: Инициализация проекта, базовый UI, подключение Telegram SDK
- [x] День 2: Генератор deeplink-ссылок, страница «3 варианта», кнопки площадок
- [x] День 3: Выбор/сохранение региона
- [x] День 4: Watchlist (IndexedDB → сервер)
- [x] День 5: Trust-hint v0
- [x] День 6: Backend API
- [x] День 7: Лендинг и полировка

## ✅ Реализовано

### День 1-2
- ✅ Структура mono-repo с pnpm workspaces
- ✅ React 18 + Vite + TypeScript (strict mode)
- ✅ TailwindCSS с поддержкой Telegram тем
- ✅ Telegram Web Apps SDK (@twa-dev/sdk v8)
- ✅ Генератор deeplink-ссылок (`buildDeeplinks`)
- ✅ Конфигурация маркетплейсов (WB, Ozon, Яндекс.Маркет, СберМега, KazanExpress, Lamoda)
- ✅ 3 варианта поиска (cheap/fast/trusted) с кнопками площадок
- ✅ Компонент `VariantCard` для отображения вариантов

### День 3
- ✅ Типы и структуры данных для регионов
- ✅ Таблица соответствий регионов для маркетплейсов (8 популярных городов)
- ✅ Хук `useRegion` для работы с регионом пользователя
- ✅ Компонент `RegionSelector` для выбора региона
- ✅ Сохранение региона в localStorage
- ✅ Интеграция региона в генератор deeplink-ссылок
- ✅ Автоматическое определение дефолтного региона (Москва)

### День 4
- ✅ Установлен и настроен Dexie для работы с IndexedDB
- ✅ Создана схема БД для watchlist (query, variant, markets, thresholdPct, region)
- ✅ Хук `useWatchlist` для работы с отслеживаниями (CRUD операции)
- ✅ MainButton "Отслеживать" на главном экране
- ✅ Экран "Мои отслеживания" со списком отслеживаний
- ✅ Навигация между экранами (Main ↔ Watchlist)
- ✅ Выбор варианта поиска для отслеживания (выделение карточки)

### День 5
- ✅ Типы и логика для trust-hint (светофор: green/yellow/red)
- ✅ Эвристики для определения trust уровня по вариантам поиска
- ✅ Компонент `TrustHint` для отображения подсказок с эмодзи-индикаторами
- ✅ Интеграция TrustHint в VariantCard
- ✅ Краткие объяснения для каждого варианта (1 строка)
- ✅ Автоматическое определение trust уровня на основе варианта, региона и маркетплейсов

### День 6
- ✅ Структура Cloudflare Workers API (TypeScript) [устарело]
- ✅ **FastAPI Backend (Python)** — миграция с Cloudflare Workers
- ✅ `/auth/telegram` - валидация initData через HMAC-SHA256
- ✅ `/deeplinks` - генерация deeplink-ссылок с partner subid
- ✅ `/watchlist` - CRUD операции для отслеживаний (GET, POST, DELETE)
- ✅ PostgreSQL интеграция через SQLAlchemy
- ✅ Схема БД для watchlist (SQL)
- ✅ Базовая структура Telegram бота (aiogram)
- ✅ Команды бота: /start, /list, /test_alert
- ✅ CORS headers для работы с frontend

### День 7
- ✅ Лендинг "Открыть в Telegram" с описанием функций
- ✅ Политика приватности (privacy.html)
- ✅ Условия использования (terms.html)
- ✅ Партнёрский дисклеймер в Mini App
- ✅ Компонент PartnerDisclaimer для отображения меток
- ✅ Инструкции по деплою (docs/DEPLOY.md)
- ✅ Checklist перед запуском

### Дополнения (Миграция на Timeweb)
- ✅ FastAPI Backend (полная портация с Cloudflare Workers)
- ✅ PostgreSQL схема и SQLAlchemy ORM
- ✅ Nginx конфигурация для reverse proxy
- ✅ Supervisor конфигурация для автозапуска
- ✅ Автоматический скрипт деплоя (deploy.sh)
- ✅ Скрипт обновления (update.sh)
- ✅ Обновлён frontend API клиент для FastAPI
- ✅ Документация по деплою на Timeweb VPS

### Примечания
⚠️ Параметры сортировки/фильтров в URL маркетплейсов нужно проверить вручную и обновить в `apps/miniapp/src/config/marketplaces.ts`
⚠️ Коды регионов для маркетплейсов нужно проверить вручную и обновить в `apps/miniapp/src/config/regions.ts`
⚠️ Обновите ссылки на бота в `landing/index.html` и политике приватности
⚠️ Настройте реальные partner subid в переменной окружения `PARTNER_SUBIDS`

## 🎉 MVP готов!

Все 7 дней разработки завершены. Проект готов к деплою и тестированию.

### Что дальше?

1. **Для локальной разработки:** См. [docs/QUICK_START.md](docs/QUICK_START.md)
2. **Для деплоя на Timeweb VPS:** См. [docs/TIMEWEB_DEPLOY.md](docs/TIMEWEB_DEPLOY.md)
3. Проверьте параметры URL маркетплейсов вручную
4. Обновите partner subid в переменной окружения `PARTNER_SUBIDS`
5. Настройте переменные окружения для продакшена
6. Тестирование в реальных условиях

**Основные документы:**
- 📖 [Быстрый старт (локальная разработка)](docs/QUICK_START.md)
- 🚀 [Деплой на Timeweb VPS](docs/TIMEWEB_DEPLOY.md)
- 📝 [Общая информация о деплое](docs/DEPLOY.md)
- 💾 [Настройка D1 (Cloudflare, устарело)](docs/D1_SETUP.md)
- ✅ [Список улучшений](docs/IMPROVEMENTS_DONE.md)

## 📄 Лицензия

Private project

