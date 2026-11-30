import { ApiError } from './errors.js';
import { jsonBody } from './json-body.js';
import { requireTask } from './task-resource.js';
import { validateTaskInput } from './task-validation.js';
export function registerWriteRoutes(router, store) {
  const options = () => ({ categoryIds: new Set(store.listCategories().map(c => c.id)) });
  const missing = id => new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });
  router.post('/tasks', ...jsonBody, (req, res) => {
    const value = validateTaskInput(req.body, options());
    const data = store.createTask(value);
    res.location(`/api/tasks/${data.id}`).status(201).json({ data });
  });
  router.patch('/tasks/:id', requireTask(store), ...jsonBody, (req, res) => {
    const changes = validateTaskInput(req.body, { ...options(), partial: true });
    const data = store.updateTask(req.task.id, changes);
    if (!data) throw missing(req.task.id);
    res.json({ data });
  });
  router.delete('/tasks/:id', requireTask(store), (req, res) => {
    if (!store.deleteTask(req.task.id)) throw missing(req.task.id);
    res.status(204).end();
  });
}
