import { useState } from 'react';
import { tasks as initialTasks, categories } from './data.js';
import { createInitialFilters } from './variant.js';
import { selectTasks, getTaskStats, addTask, updateTask, toggleTask, removeTask } from './domain/task-service.js';
import TaskForm from './components/TaskForm.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskStats from './components/TaskStats.jsx';

export default function App() {
  const [tasks, setTasks] = useState(() => initialTasks.map(task => ({ ...task })));
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);
  const visibleTasks = selectTasks(tasks, filters);
  const stats = getTaskStats(tasks);
  const editingTask = tasks.find(t => t.id === editingId) ?? null;
  function save(value) {
    if (editingId !== null && !tasks.some(t => t.id === editingId)) return false;
    setTasks(previous => editingId === null
      ? addTask(previous, value, Math.max(0, ...previous.map(t => t.id)) + 1)
      : updateTask(previous, editingId, value));
    setEditingId(null);
    return true;
  }
  function remove(id) {
    if (!window.confirm('Удалить задачу?')) return;
    setTasks(previous => removeTask(previous, id));
    if (editingId === id) setEditingId(null);
  }
  return <main>
    <h1>Задачи на React</h1>
    <p>ПР7 · Вариант 7 · Данные в памяти до обновления страницы</p>
    <TaskStats stats={stats} />
    <TaskFilters filters={filters} categories={categories} onChange={setFilters} />
    <TaskList tasks={visibleTasks} categories={categories}
      onToggle={id => setTasks(previous => toggleTask(previous, id))}
      onEdit={setEditingId} onDelete={remove} />
    <TaskForm key={editingId ?? 'new'} categories={categories} initialTask={editingTask}
      onSave={save} onCancel={() => setEditingId(null)} disabled={false} />
  </main>;
}
