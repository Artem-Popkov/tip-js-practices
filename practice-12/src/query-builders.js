
export const taskColumns = `
  id,
  title,
  completed,
  priority,
  category_id AS "categoryId"`;

// В LIKE/ILIKE символы %, _ и \ имеют специальный смысл. API ПР10 выполнял
// буквальный поиск подстроки, поэтому перед добавлением % их нужно экранировать.
export function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function buildListTasksQuery(filters) {
  const conditions = [], values = [];
  const add = (column, value) => { values.push(value); conditions.push(`${column} = $${values.length}`); };
  if (filters.completed !== null && filters.completed !== undefined) add('completed', filters.completed);
  if (filters.priority) add('priority', filters.priority);
  if (filters.categoryId) add('category_id', filters.categoryId);
  if (filters.q) {
    values.push(`%${escapeLikePattern(filters.q)}%`);
    conditions.push(`title ILIKE $${values.length} ESCAPE '\\'`);
  }
  return {
    text: `SELECT ${taskColumns} FROM public.tasks${conditions.length ? ' WHERE ' + conditions.join(' AND ') : ''} ORDER BY id`,
    values,
  };
}
export function buildUpdateTaskQuery(id, changes) {
  const columns = { title: 'title', completed: 'completed', priority: 'priority', categoryId: 'category_id' };
  if (!Object.keys(changes).length) throw new Error('Нет изменений полей.');
  if (Object.keys(changes).some(key => !Object.hasOwn(columns, key))) throw new Error('Неизвестное поле.');
  const assignments = [], values = [];
  for (const [key, column] of Object.entries(columns)) {
    if (Object.hasOwn(changes, key)) {
      values.push(changes[key]);
      assignments.push(`${column} = $${values.length}`);
    }
  }
  values.push(id);
  return { text: `UPDATE public.tasks SET ${assignments.join(', ')} WHERE id = $${values.length} RETURNING ${taskColumns}`, values };
}
