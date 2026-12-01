import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../../src/app.js';
import { startServer, request } from '../support/http.js';
async function probe(store, path, check) {
  const running = await startServer(createApp({ store, releaseVersion: '1.0.0' }));
  try {
    await check(await request(running.origin, path));
  } finally {
    await running.close();
  }
}
test('GET /health/live отвечает 200 без обращения к PostgreSQL', async () => {
  await probe(
    new Proxy(
      {},
      {
        get() {
          throw new Error('Store must not be used');
        },
      },
    ),
    '/health/live',
    ({ response, body }) => {
      assert.equal(response.status, 200);
      assert.deepEqual(body, { status: 'ok' });
    },
  );
});
test('GET /health/ready отвечает 200 и сообщает версию при доступной базе', async () => {
  let calls = 0;
  await probe(
    {
      async ping() {
        calls++;
        return true;
      },
    },
    '/health/ready',
    ({ response, body }) => {
      assert.equal(response.status, 200);
      assert.deepEqual(body, { status: 'ready', version: '1.0.0' });
    },
  );
  assert.equal(calls, 1);
});
test('GET /health/ready отвечает 503 без внутренних деталей при отказе базы', async () => {
  for (const store of [
    {
      async ping() {
        return false;
      },
    },
    {
      async ping() {
        throw new Error('SECRET_DATABASE_DETAIL');
      },
    },
  ]) {
    await probe(store, '/health/ready', ({ response, body }) => {
      assert.equal(response.status, 503);
      assert.deepEqual(body, { status: 'not_ready', version: '1.0.0' });
      assert.doesNotMatch(JSON.stringify(body), /SECRET/);
    });
  }
});
