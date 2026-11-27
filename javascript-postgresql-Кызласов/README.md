# Список задач

Небольшое приложение на Node.js, Express и PostgreSQL. Задачи сохраняются в базе данных и доступны после перезапуска сервера.

## Запуск

Требуются Node.js 18+ и PostgreSQL 14+.

1. Установите зависимости: `npm install`.
2. Скопируйте `.env.example` в `.env` и укажите параметры PostgreSQL.
3. Создайте базу и примените схему:

```bash
createdb todo_app
psql -d todo_app -f schema.sql
```

Или запустите только PostgreSQL через Docker: `docker compose up -d db`, затем выполните `psql -h localhost -U postgres -d todo_app -f schema.sql`.

4. Запустите сервер: `npm start`.
5. Откройте [http://localhost:3000](http://localhost:3000).

## API

- `GET /api/tasks` — получить список;
- `POST /api/tasks` с `{ "title": "...", "description": "..." }` — добавить;
- `PATCH /api/tasks/:id/complete` — отметить выполненной;
- `DELETE /api/tasks/:id` — удалить.

## Проверка

`npm test` запускает API-тесты, а `npm run check` проверяет синтаксис серверных файлов.
