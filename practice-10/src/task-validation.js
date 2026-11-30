import { ApiError } from './errors.js';
export function validateTaskInput(value, { partial = false, categoryIds } = {}) {
  const errors = Object.create(null);
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new ApiError(400, 'VALIDATION_ERROR', 'Нужен объект задачи.', { body: 'Нужен JSON-объект.' });
  const allowed = partial ? ['title', 'priority', 'categoryId', 'completed'] : ['title', 'priority', 'categoryId'];
  const result = {};
  for (const key of Object.keys(value)) if (!allowed.includes(key)) errors[key] = 'Неизвестное или запрещённое поле.';
  if (partial && !Object.keys(value).length) errors.body = 'Передайте хотя бы одно поле.';
  for (const key of allowed) {
    if (!Object.hasOwn(value, key)) {
      if (!partial) errors[key] = 'Обязательное поле.';
      continue;
    }
    const raw = value[key];
    if (key === 'title') {
      if (typeof raw !== 'string' || !raw.trim() || raw.trim().length > 100) errors.title = 'Название: от 1 до 100 символов.';
      else result.title = raw.trim();
    } else if (key === 'priority') {
      if (!['low', 'medium', 'high'].includes(raw)) errors.priority = 'Неверный приоритет.';
      else result.priority = raw;
    } else if (key === 'categoryId') {
      if (!Number.isSafeInteger(raw) || raw <= 0 || !categoryIds.has(raw)) errors.categoryId = 'Неверная категория.';
      else result.categoryId = raw;
    } else {
      if (typeof raw !== 'boolean') errors.completed = 'Статус должен быть boolean.';
      else result.completed = raw;
    }
  }
  if (Object.keys(errors).length) throw new ApiError(400, 'VALIDATION_ERROR', 'Проверьте поля задачи.', errors);
  return result;
}
