
# «Маркетплейс Бот» — Telegram Mini App (план MVP)
Версия: 06.11.2025

Коротко: мини‑приложение в Telegram, которое помогает найти **самое дешёвое / самое быстрое / у надёжного продавца** для введённого запроса (например, «iPhone 17 256 ГБ»). Работает через **deeplink‑поиск** по WB, Ozon, Яндекс.Маркет, СберМегаМаркет, KazanExpress, Lamoda; даёт **trust‑подсказки** и позволяет **отслеживать падение цены** с алертами в Telegram.

---

## 1) Фичи MVP
- Поле запроса → 3 карточки‑варианта: **Дешево / Быстро / Надёжно**.
- Каждая карточка содержит кнопки площадок, ведущие на уже **отфильтрованный** поиск (deeplink).
- Регион пользователя: выбирается/определяется → влияет на «быструю доставку» и релевантность выдачи.
- **Отслеживать**: сохраняем (query, variant, markets, threshold, region) → алерты в Telegram.
- **Trust‑hint v0**: светофор + краткое объяснение причины.
- Настройки: регион/валюта, порог, включённые площадки.

## 2) Архитектура
```
Telegram Mini App (React+Vite+TS)
  ├─ buildSmartLinks(query, variant, region) → deeplink‑URL’ы
  ├─ IndexedDB(Dexie): watchlist/кэш
  └─ Telegram WebApp SDK: MainButton, theme, initData
Backend (FastAPI или Workers)
  ├─ /auth/telegram (валидация подписи initData)
  ├─ /deeplinks?query&variant (добавляет partner subid)
  └─ /watchlist + bot webhooks (алерты)
DB: Postgres/D1 (users, watchlist, alerts, partner_clicks)
```

## 3) Deeplink и варианты
- **cheap** — сортировка по цене ↑, регион пользователя, без ускоренной доставки.
- **fast** — фильтры «экспресс/завтра/самовывоз» (когда есть), строго регион пользователя.
- **trusted** — «официальный магазин»/«высокий рейтинг/много отзывов» (когда доступно в урлах/пресетах площадки).

Шаблоны URL (кодировать query):
- WB: `https://www.wildberries.ru/catalog/0/search.aspx?search={query}`
- Ozon: `https://www.ozon.ru/search/?text={query}`
- Market: `https://market.yandex.ru/search?text={query}`
- СберМега: `https://megamarket.ru/catalog/?q={query}`
- KE: `https://kazanexpress.ru/search?query={query}`
- Lamoda: `https://www.lamoda.ru/catalogsearch/result/?q={query}`

> Примечание: параметры сортировки/доставки/рейтинга надо проверить руками и занести в `config/filters.ts` (per‑market).

## 4) План работ (7 дней)
**День 1.** Инициализация mini‑app, базовый UI, подключение Telegram SDK, конфиг проекта.  
**День 2.** `buildDeeplinks()` + страница «3 варианта», кнопки площадок.  
**День 3.** Выбор/сохранение региона; таблица соответствий регионов для WB/Ozon/Market (минимальный набор городов).  
**День 4.** Watchlist (IndexedDB → затем сервер); MainButton «Отслеживать», экран «Мои отслеживания».  
**День 5.** Trust‑hint v0 (эвристики), подсказки в UI; e2e тест deeplink.  
**День 6.** Backend: /auth/telegram, /deeplinks (с partner subid), /watchlist; бот: /start, /list, /test_alert.  
**День 7.** Лендинг «Открыть в Telegram», полировка, политика приватности, партнёрские метки.

## 5) Стек
- Frontend: React, Vite, TypeScript (strict), TailwindCSS, Zustand/RTK, Telegram WebApps SDK.
- Backend: FastAPI (Python) **или** Cloudflare Workers (TS) — выбрать один на MVP.
- Хранилище: IndexedDB (клиент) → Postgres/D1 (сервер).
- Бот: aiogram/python‑telegram‑bot.
- Dev/QA: pnpm, ESLint/Prettier, Ruff/Black, Playwright, Pytest, Sentry, UptimeRobot.

## 6) Команда (минимум)
- **PM/Founder** (ты) — приоритеты, гипотезы, партнёрки.
- **Full‑stack** (1 человек) — mini‑app + backend.
- **Дизайнер (частично)** — UI‑сетка, иконки, микро‑копирайтинг.
> На старте можно вытянуть силами 1–2 человек.

## 7) Экономика (быстрый ориентир)
Доход на 1 MAU/мес зависит от категории:
- Микс WB/Ozon (низкий чек): **~6–9 ₽/MAU**  
- Яндекс.Маркет/дорогие категории: **~25 ₽/MAU**  
- Электроника (высокий чек): **~67 ₽/MAU**  
Инфра ~5k ₽/мес. Окупаем платный трафик в плюс только при дорогих категориях/хорошем CPI. Основной упор — органика и коллаборации.

## 8) Definition of Done (MVP)
- Ввёл запрос → вижу 3 карточки (cheap/fast/trusted) → каждая открывает корректные deeplink‑URL’ы с пресетами.
- «Отслеживать» сохраняет запись и присылает тест‑алерт.
- Trust‑hint v0 виден и объясняет причину.
- /auth проходит валидацию initData; e2e‑тест deeplink зелёный.
- Лендинг с кнопкой «Открыть в Telegram», прозрачный дисклеймер партнёрки.

---

Готово к запуску. Дальше — расширение для десктопа (оверлей на карточке), история цен (лайт) и персональные подборки.
