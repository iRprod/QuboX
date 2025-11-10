# Функция автоопределения региона пользователя

## 📋 Описание

Новая функция автоматически определяет регион пользователя при первом запуске бота через Telegram геолокацию.

## 🎯 Преимущества

- ✅ Не нужно вручную выбирать регион
- ✅ Определяет даже малые города/сёла
- ✅ Автоматически привязывает к ближайшему крупному городу для маркетплейсов
- ✅ Сохраняет в базе данных для всех последующих запусков
- ✅ Mini App автоматически использует регион пользователя

## 🔄 User Flow

```
1. Пользователь запускает бота (/start)
   ↓
2. Бот: "👋 Привет! Откуда вы?"
   Кнопка: [📍 Отправить местоположение]
   ↓
3. Пользователь нажимает кнопку
   ↓
4. Telegram запрашивает разрешение на геолокацию
   ↓
5. Бот получает координаты (широта, долгота)
   ↓
6. Определение через Nominatim (OpenStreetMap):
   - Фактический город пользователя
   ↓
7. Определение ближайшего региона из списка:
   - Москва, СПб, Казань, Екатеринбург,
     Новосибирск, Самара, Краснодар, Сочи
   ↓
8. Сохранение в БД:
   user_id → region_id, city_name, lat, lon
   ↓
9. Mini App загружает регион при запуске
   ↓
10. Показываются релевантные цены и доставка!
```

## 🗄️ База данных

### Таблица `users`

```sql
CREATE TABLE users (
    user_id BIGINT PRIMARY KEY,
    username VARCHAR(255),
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    region_id VARCHAR(50),        -- 'moscow', 'spb', 'kazan' и т.д.
    city_name VARCHAR(255),       -- Фактический город
    latitude DOUBLE PRECISION,    -- Широта
    longitude DOUBLE PRECISION,   -- Долгота
    language_code VARCHAR(10),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Миграция

Выполните на сервере:

```bash
cd /var/www/marketplace-bot/apps/api-python
source ../../venv/bin/activate
psql -U marketplace_user -d marketplace_bot -h localhost -f migrations/001_create_users_table.sql
```

Или напрямую в PostgreSQL:

```bash
psql -U marketplace_user -d marketplace_bot -h localhost
\i /var/www/marketplace-bot/apps/api-python/migrations/001_create_users_table.sql
\q
```

## 🔧 Технические детали

### 1. Определение региона (apps/bot/regions.py)

```python
def find_nearest_region(user_lat: float, user_lon: float) -> Dict:
    """Находит ближайший регион по формуле гаверсинусов"""
    # Вычисляет расстояние до каждого города
    # Возвращает ближайший
```

### 2. Геокодинг (apps/bot/geocoding.py)

```python
async def get_city_name(lat: float, lon: float) -> str:
    """Определяет название города через Nominatim API"""
    # Запрос к OpenStreetMap
    # Возвращает название города
```

### 3. API Endpoint (apps/api-python/routes/user_route.py)

```python
@router.get("/user/region")
async def get_user_region(userId: int):
    """Получить регион пользователя по Telegram ID"""
    # Запрос к БД
    # Возвращает region_id, city_name
```

### 4. Frontend (apps/miniapp/src/hooks/useRegion.ts)

```typescript
export function useRegion() {
    // При загрузке:
    // 1. Запрос к /user/region?userId=...
    // 2. Устанавливает регион автоматически
    // 3. Fallback на localStorage или Москву
}
```

## 📝 Команды бота

- `/start` - Приветствие и регистрация (запрос геолокации для новых)
- `/change_region` - Изменить регион (запрос новой геолокации)
- `/list` - Список отслеживаний

## 🌍 Поддерживаемые регионы

| ID | Город | Emoji | Координаты |
|----|-------|-------|------------|
| moscow | Москва | 🏛️ | 55.76, 37.62 |
| spb | Санкт-Петербург | 🌉 | 59.93, 30.34 |
| kazan | Казань | 🕌 | 55.79, 49.12 |
| ekb | Екатеринбург | 🏔️ | 56.84, 60.61 |
| nsk | Новосибирск | 🌆 | 55.01, 82.94 |
| samara | Самара | 🏞️ | 53.20, 50.10 |
| krasnodar | Краснодар | 🌻 | 45.03, 38.98 |
| sochi | Сочи | 🏖️ | 43.60, 39.73 |

## 🚀 Деплой на сервере

### Обновление бота

```bash
cd /var/www/marketplace-bot

# Pull изменений
git pull origin master

# Обновление зависимостей бота
cd apps/bot
source ../../venv-bot/bin/activate
pip install -r requirements.txt

# Добавить DATABASE_URL в .env
nano .env
# Добавьте строку:
# DATABASE_URL=postgresql://marketplace_user:ваш_пароль@localhost:5432/marketplace_bot

# Перезапуск бота
sudo supervisorctl restart marketplace-bot
```

### Обновление API

```bash
cd /var/www/marketplace-bot/apps/api-python
source ../../venv/bin/activate
pip install -r requirements.txt

# Перезапуск API
sudo supervisorctl restart marketplace-api
```

### Создание таблицы users

```bash
cd /var/www/marketplace-bot/apps/api-python
psql -U marketplace_user -d marketplace_bot -h localhost -f migrations/001_create_users_table.sql
```

Введите пароль PostgreSQL и таблица будет создана.

### Обновление Frontend

```bash
cd /var/www/marketplace-bot/apps/miniapp
pnpm install
pnpm build
sudo cp -r dist/* /var/www/marketplace-bot/miniapp/
```

### Перезапуск всех сервисов

```bash
sudo supervisorctl restart marketplace-bot:*
sudo systemctl reload nginx
```

## ✅ Проверка

### 1. Проверьте таблицу в БД

```bash
psql -U marketplace_user -d marketplace_bot -h localhost
\dt
SELECT * FROM users LIMIT 5;
\q
```

### 2. Проверьте API endpoint

```bash
curl "http://localhost:8000/user/region?userId=123456789"
```

Должен вернуть JSON с регионом (по умолчанию Москва для новых пользователей).

### 3. Проверьте бота

1. Отправьте `/start` боту
2. Нажмите кнопку "📍 Отправить местоположение"
3. Бот должен ответить с вашим регионом и городом

### 4. Проверьте Mini App

1. Откройте Mini App
2. В консоли браузера (F12) должно быть:
   ```
   ✅ Регион загружен с сервера: Ваш город → Ближайший регион
   ```

## 🐛 Troubleshooting

### Бот не запускается

```bash
# Проверьте логи
sudo supervisorctl tail marketplace-bot

# Частая ошибка: нет DATABASE_URL в .env
cd /var/www/marketplace-bot/apps/bot
cat .env | grep DATABASE_URL
```

### API не возвращает регион

```bash
# Проверьте, что таблица создана
psql -U marketplace_user -d marketplace_bot -h localhost -c "\dt users"

# Проверьте логи API
sudo supervisorctl tail marketplace-api
```

### Геокодинг не работает

- Nominatim имеет rate limit (1 запрос/сек)
- Если много пользователей - рассмотрите платный API (Яндекс.Карты, Google Maps)

## 📚 API документация

После деплоя откройте:
- Swagger UI: https://quboxapp.ru/api/docs
- Найдите endpoint `/user/region`

## 🎉 Готово!

Теперь пользователи автоматически видят цены и доставку для своего региона!

