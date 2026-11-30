import { Router } from 'express';
import { ApiError } from './errors.js';
import { parsePositiveId, parseFilters, validateTaskDraft } from './validation.js';

export function createRouter(store) {
  const router = Router({ caseSensitive: true });
  router.get('/health', (req, res) => res.json({ data: { status: 'ok' } }));
  router.get('/categories', (req, res) => {
    const data = store.listCategories();
    res.json({ data, meta: { total: data.length } });
  });
  router.get('/tasks', (req, res) => {
    const query = new URL(req.originalUrl, 'http://localhost').searchParams;
    const filters = parseFilters(query);
    const data = store.listTasks(filters);
    res.json({ data, meta: { total: data.length, filters } });
  });
  // Расширение для КР3: в исходной ПР9 были только GET-маршруты.
  router.post('/tasks', (req, res) => {
    const value = validateTaskDraft(req.body, store.listCategories());
    const data = store.createTask(value);
    res.location(`/api/tasks/${data.id}`).status(201).json({ data });
  });
  router.get('/tasks/:id', (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (id === null) throw new ApiError(400, 'INVALID_ID', 'Некорректный id.');
    const data = store.getTask(id);
    if (!data) throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });
    res.json({ data });
  });
  for (const path of ['/health', '/categories', '/tasks', '/tasks/:id']) {
    router.all(path, (req, res) => {
      res.set('Allow', path === '/tasks' ? 'GET, HEAD, OPTIONS, POST' : 'GET, HEAD, OPTIONS');
      throw new ApiError(405, 'METHOD_NOT_ALLOWED', 'Метод не поддерживается.');
    });
  }
  return router;
}
