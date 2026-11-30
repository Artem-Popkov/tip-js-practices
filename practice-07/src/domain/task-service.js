export { validateTaskDraft } from '../../src/form-validation.js';
export function selectTasks(tasks, filters) {
  const q = (filters.q ?? '').trim().toLowerCase();
  return tasks.filter(t => (!q || t.title.toLowerCase().includes(q))
    && (!filters.completed || t.completed === (filters.completed === 'true'))
    && (!filters.priority || t.priority === filters.priority)
    && (!filters.categoryId || t.categoryId === Number(filters.categoryId)));
}
export function getTaskStats(tasks) {
  const completed = tasks.filter(t => t.completed).length;
  return { total: tasks.length, completed, active: tasks.length - completed };
}
export function addTask(tasks, value, id) {
  if (!Number.isSafeInteger(id) || id <= 0 || tasks.some(t => t.id === id)) throw new Error('Неверный или занятый id.');
  return [...tasks, { id, ...value, completed: false }];
}
export function updateTask(tasks, id, value) {
  return tasks.map(t => t.id === id ? { ...t, title: value.title, priority: value.priority, categoryId: value.categoryId } : t);
}
export function toggleTask(tasks, id) {
  return tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
}
export function removeTask(tasks, id) { return tasks.filter(t => t.id !== id); }
