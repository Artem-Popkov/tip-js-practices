export default function TaskStats({ stats }) {
  return <p role="status">Всего: {stats.total} · Выполнено: {stats.completed} · В работе: {stats.active}</p>;
}
