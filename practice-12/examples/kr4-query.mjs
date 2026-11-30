import { buildListTasksQuery } from '../src/query-builders.js';
const query = buildListTasksQuery({ completed: false });
console.log('Фильтр: { completed: false }');
console.log('SQL:', query.text.trim());
console.log('Параметры:', query.values);
