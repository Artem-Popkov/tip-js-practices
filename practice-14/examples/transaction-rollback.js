import assert from 'node:assert/strict';
import { createPool } from '../src/db.js';
import { createPostgresStore } from '../src/store.js';
export async function demonstrateRollback(connectionString, log = console.log) {
  const pool = createPool(connectionString);
  const store = createPostgresStore(pool);
  try {
    await store.reset();
    const marker = await store.createTask({
      title: 'Запись до транзакции',
      priority: 'high',
      categoryId: 2,
    });
    const before = await store.listTasks();
    const brokenPool = {
      query: (...args) => pool.query(...args),
      async connect() {
        const client = await pool.connect();
        return {
          async query(sql, values) {
            if (/INSERT INTO public\.tasks/i.test(sql)) {
              log('Провоцируем нарушение CHECK(priority) внутри транзакции');
              return client.query(
                "INSERT INTO public.tasks(title,priority,category_id) VALUES ('Ошибка', 'urgent', 1)",
              );
            }
            log(
              sql === 'BEGIN' || sql === 'ROLLBACK' || sql === 'COMMIT' ? sql : sql.split('\n')[0],
            );
            return client.query(sql, values);
          },
          release() {
            client.release();
          },
        };
      },
    };
    await assert.rejects(
      () => createPostgresStore(brokenPool).reset(),
      (error) => error.code === '23514',
    );
    const after = await store.listTasks();
    assert.deepEqual(after, before);
    assert.deepEqual(await store.getTask(marker.id), marker);
    log(`ROLLBACK подтверждён: все ${before.length} записей сохранены, включая id ${marker.id}`);
    return { before: before.length, after: after.length, markerId: marker.id };
  } finally {
    try {
      await store.reset();
    } finally {
      await pool.end();
    }
  }
}
