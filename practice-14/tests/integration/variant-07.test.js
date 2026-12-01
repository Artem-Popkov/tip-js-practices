import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../../src/app.js';
import { createFakeStore } from '../support/fake-store.js';
import { startServer, request } from '../support/http.js';
test('Вариант 7: произвольный SQLSTATE и внутренние сведения не раскрываются в 500', async () => {
  const store = {
    ...createFakeStore(),
    async listTasks() {
      throw Object.assign(new Error('SECRET_SQL_PASSWORD'), {
        code: 'XX000',
        detail: 'SECRET_DETAIL',
      });
    },
  };
  const running = await startServer(createApp({ store }));
  try {
    const { response, body } = await request(running.origin, '/api/tasks');
    assert.equal(response.status, 500);
    assert.equal(body.error.code, 'INTERNAL_ERROR');
    assert.doesNotMatch(JSON.stringify(body), /SECRET|XX000|detail|stack/);
  } finally {
    await running.close();
  }
});
