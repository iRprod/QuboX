# Настройка D1 Database для Cloudflare Workers

## Шаг 1: Создание базы данных

```bash
cd apps/api
wrangler d1 create marketplace-bot-db
```

Вы получите вывод примерно такого вида:

```
✅ Successfully created DB 'marketplace-bot-db' in region EEUR
Created your database using D1's new storage backend. The new storage backend is not yet recommended for production
workloads, but backs up your data via point-in-time restore.

[[d1_databases]]
binding = "DB" # i.e. available in your Worker on env.DB
database_name = "marketplace-bot-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

## Шаг 2: Обновление wrangler.toml

Скопируйте `database_id` из вывода и вставьте в `apps/api/wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "marketplace-bot-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" # <-- вставьте ваш ID
```

## Шаг 3: Применение схемы

```bash
wrangler d1 execute marketplace-bot-db --file=./src/schema.sql
```

Или для локальной разработки:

```bash
wrangler d1 execute marketplace-bot-db --local --file=./src/schema.sql
```

## Шаг 4: Проверка

Проверьте, что таблица создана:

```bash
wrangler d1 execute marketplace-bot-db --command="SELECT name FROM sqlite_master WHERE type='table';"
```

Вы должны увидеть таблицу `watchlist`.

## Локальная разработка

Для локальной разработки используйте флаг `--local`:

```bash
# Создать локальную БД
wrangler d1 execute marketplace-bot-db --local --file=./src/schema.sql

# Запустить воркер локально
wrangler dev

# Выполнить SQL запрос локально
wrangler d1 execute marketplace-bot-db --local --command="SELECT * FROM watchlist;"
```

## Миграции

При изменении схемы создайте новый файл миграции:

```sql
-- migrations/001_add_column.sql
ALTER TABLE watchlist ADD COLUMN new_column TEXT;
```

И примените:

```bash
wrangler d1 execute marketplace-bot-db --file=./migrations/001_add_column.sql
```

## Production

Для production убедитесь, что:
1. База создана в production режиме (не в dev)
2. `database_id` в `wrangler.toml` соответствует production БД
3. Выполнены все миграции

```bash
# Deploy воркера
wrangler deploy
```

## Troubleshooting

### Ошибка "database not found"
- Проверьте, что `database_id` в `wrangler.toml` правильный
- Убедитесь, что база создана: `wrangler d1 list`

### Ошибка при выполнении SQL
- Проверьте синтаксис SQL в `schema.sql`
- Используйте `--local` для тестирования локально перед применением в production

## Дополнительные команды

```bash
# Список всех баз
wrangler d1 list

# Удалить базу (осторожно!)
wrangler d1 delete marketplace-bot-db

# Экспорт данных
wrangler d1 execute marketplace-bot-db --command="SELECT * FROM watchlist;" > backup.sql

# Backup
wrangler d1 backup create marketplace-bot-db
wrangler d1 backup list marketplace-bot-db
```

