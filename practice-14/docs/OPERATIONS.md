# Запуск и диагностика

В practice-14 создать .env по примеру, задать POSTGRES_PASSWORD, API_PORT=5514 и RELEASE_VERSION=1.0.0. Локальная .env уже подготовлена и исключена из Git.

Запуск: docker compose up -d --build. Статус: docker compose ps. Журнал: docker compose logs --tail=20 api. Остановка без удаления данных: docker compose stop. Повторный запуск: docker compose start. Не применять down -v: именованный volume содержит PostgreSQL.

API доступен только на127.0.0.1:5514, PostgreSQL на127.0.0.1:55435 для локальных учебных тестов. Контейнер API обращается к db:5432 внутри Compose. Это отдельный кластер от КР4:55432.

Проверки процесса /health/live и готовности /health/ready. Для КР5 /api/health возвращает status, database, uptime и memory.rss. В журналах не должно быть пароля и строки подключения. Секреты не добавлять в Git.

Пример .github/workflows/quality.yml адаптирован к репозиторию с папкой practice-14; рабочая копия workflow находится также в корневой .github/workflows. Выполнение CI появится после отдельного разрешённого пользователем push.
