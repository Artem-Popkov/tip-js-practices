export function selectTasks(tasks, filters) {
  return tasks.filter(t => (filters.completed === null || t.completed === filters.completed)
    && (filters.priority === null || t.priority === filters.priority)
    && (filters.categoryId === null || t.categoryId === filters.categoryId)
    && t.title.toLowerCase().includes(filters.q.toLowerCase()));
}
export function findTask(tasks, id) { return tasks.find(t => t.id === id) ?? null; }
