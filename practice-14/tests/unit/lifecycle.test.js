import test from 'node:test';
import assert from 'node:assert/strict';
import { createShutdown } from '../../src/lifecycle.js';
const logger = { info() {}, error() {} };
test('shutdown прекращает приём запросов, закрывает pool и пишет итоговый лог', async () => {
  const order = [];
  await createShutdown({
    server: {
      close(done) {
        order.push('close');
        done();
      },
    },
    pool: {
      async end() {
        order.push('pool');
      },
    },
    logger: {
      info(event) {
        order.push(event);
      },
      error() {},
    },
  })('SIGTERM');
  assert.deepEqual(order, ['shutdown_start', 'close', 'pool', 'shutdown_complete']);
});
test('повторный shutdown возвращает тот же promise и не закрывает ресурсы дважды', async () => {
  let done;
  let calls = 0;
  const shutdown = createShutdown({
    server: {
      close(callback) {
        calls++;
        done = callback;
      },
    },
    pool: {
      async end() {
        calls++;
      },
    },
    logger,
  });
  const first = shutdown('SIGINT');
  assert.equal(shutdown('SIGTERM'), first);
  done();
  await first;
  assert.equal(calls, 2);
});
test('shutdown завершается ошибкой после ограниченного таймаута', async () => {
  let forced = false;
  const shutdown = createShutdown({
    server: {
      close() {},
      closeAllConnections() {
        forced = true;
      },
    },
    pool: {
      end() {
        assert.fail('Pool must wait for server');
      },
    },
    logger,
    timeoutMs: 5,
  });
  await assert.rejects(shutdown('SIGTERM'), /timeout/);
  assert.equal(forced, true);
});
test('ошибка закрытия сервера передаётся вызывающему коду', async () => {
  const failure = new Error('close failed');
  await assert.rejects(
    createShutdown({
      server: {
        close(done) {
          done(failure);
        },
      },
      pool: {},
      logger,
    })('SIGTERM'),
    (error) => error === failure,
  );
});
