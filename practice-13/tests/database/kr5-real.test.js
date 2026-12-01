import test from 'node:test';
import assert from 'node:assert/strict';
import { createPool } from '../../src/db.js';
import { createPostgresStore } from '../../src/store.js';
import { createApp } from '../../src/app.js';
import { startServer, request } from '../support/http.js';
import { demonstrateRollback } from '../../examples/transaction-rollback.js';
const connectionString = process.env.DATABASE_URL?.trim();
test('КР5: реальная ошибка PostgreSQL откатывает всю транзакцию', async () => {
  assert.ok(connectionString, 'Нужен DATABASE_URL отдельной учебной БД');
  const result = await demonstrateRollback(connectionString);
  assert.equal(result.before, result.after);
});
test('КР5: настоящий HTTP POST/PATCH/DELETE изменяет реальные таблицы PostgreSQL', async () => {
  assert.ok(connectionString, 'Нужен DATABASE_URL отдельной учебной БД');
  const pool = createPool(connectionString);
  const store = createPostgresStore(pool);
  let running;
  try {
    await store.reset();
    running = await startServer(createApp({ store }));
    const json = (body, method = 'POST') => ({
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const created = await request(
      running.origin,
      '/api/tasks',
      json({ title: 'HTTP до настоящей БД', priority: 'high', categoryId: 2 }),
    );
    assert.equal(created.response.status, 201);
    const id = created.body.data.id;
    const saved = await pool.query('SELECT title, completed FROM public.tasks WHERE id=$1', [id]);
    assert.equal(saved.rows[0].title, 'HTTP до настоящей БД');
    assert.equal(saved.rows[0].completed, false);
    const updated = await request(
      running.origin,
      `/api/tasks/${id}`,
      json({ completed: true }, 'PATCH'),
    );
    assert.equal(updated.response.status, 200);
    assert.equal(
      (await pool.query('SELECT completed FROM public.tasks WHERE id=$1', [id])).rows[0].completed,
      true,
    );
    const selected = await request(running.origin, `/api/tasks/${id}`);
    assert.equal(selected.body.data.completed, true);
    const deleted = await request(running.origin, `/api/tasks/${id}`, { method: 'DELETE' });
    assert.equal(deleted.response.status, 204);
    assert.equal((await pool.query('SELECT id FROM public.tasks WHERE id=$1', [id])).rowCount, 0);
  } finally {
    if (running) {
      await running.close();
    }
    try {
      await store.reset();
    } finally {
      await pool.end();
    }
  }
});
