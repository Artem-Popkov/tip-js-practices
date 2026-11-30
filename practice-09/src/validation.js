import { ApiError } from './errors.js';
export function parsePositiveId(raw) {
  return typeof raw === 'string' && /^[1-9]\d*$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw) : null;
}
export function parseFilters(searchParams) {
  const filters = { completed: null, priority: null, categoryId: null, q: '' };
  const seen = new Set();
  const invalid = () => { throw new ApiError(400, 'INVALID_QUERY', 'Некорректные параметры фильтрации.'); };
  for (const [key, value] of searchParams) {
    if (!Object.hasOwn(filters, key) || seen.has(key)) invalid();
    seen.add(key);
    if (key === 'completed') {
      if (value !== 'true' && value !== 'false') invalid();
      filters.completed = value === 'true';
    } else if (key === 'priority') {
      if (!['low', 'medium', 'high'].includes(value)) invalid();
      filters.priority = value;
    } else if (key === 'categoryId') {
      filters.categoryId = parsePositiveId(value);
      if (filters.categoryId === null) invalid();
    } else {
      filters.q = value.trim();
      if (filters.q.length > 100) invalid();
    }
  }
  return filters;
}
export function validateTaskDraft(draft, categories) {
  if (!draft || typeof draft !== 'object' || Array.isArray(draft))
    throw new ApiError(400, 'VALIDATION_ERROR', 'Ожидается объект задачи.', { title: 'Укажите название.' });
  const title = typeof draft.title === 'string' ? draft.title.trim() : '';
  const priority = draft.priority ?? 'medium';
  const categoryId = draft.categoryId ?? 1;
  const errors = {};
  if (!title || title.length > 100) errors.title = 'Название должно быть строкой от 1 до 100 символов после trim().';
  if (!['low', 'medium', 'high'].includes(priority)) errors.priority = 'Неверный приоритет.';
  if (!Number.isSafeInteger(categoryId) || !categories.some(c => c.id === categoryId)) errors.categoryId = 'Неверная категория.';
  if (Object.keys(errors).length) throw new ApiError(400, 'VALIDATION_ERROR', 'Проверьте поля задачи.', errors);
  return { title, priority, categoryId };
}
