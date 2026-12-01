import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createLogger, requestLogger } from '../../src/logger.js';
test('logger пишет одну JSON-запись с обязательными полями', () => {
  const lines = [];
  const logger = createLogger({
    output: (line) => lines.push(line),
    clock: () => new Date('2026-01-01T00:00:00Z'),
  });
  logger.info('started', { port: 5505 });
  assert.equal(lines.length, 1);
  assert.ok(lines[0].endsWith('\n'));
  assert.deepEqual(JSON.parse(lines[0]), {
    timestamp: '2026-01-01T00:00:00.000Z',
    level: 'info',
    event: 'started',
    port: 5505,
  });
  createLogger().info('logger_default_output_test');
  assert.throws(() => createLogger({ level: 'invalid' }), /level/);
});
test('logger отбрасывает события ниже настроенного уровня', () => {
  const lines = [];
  const logger = createLogger({ level: 'warn', output: (line) => lines.push(JSON.parse(line)) });
  logger.debug('a');
  logger.info('b');
  logger.warn('c');
  logger.error('d');
  assert.deepEqual(
    lines.map((line) => line.event),
    ['c', 'd'],
  );
});
test('logger скрывает password, authorization, cookie и connectionString', () => {
  const lines = [];
  const logger = createLogger({ output: (line) => lines.push(line) });
  const fields = {
    PASSWORD: 'secret1',
    nested: {
      Authorization: 'secret2',
      items: [{ cookie: 'secret3', connectionString: 'secret4', safe: false }],
    },
  };
  logger.info('redact', fields);
  assert.doesNotMatch(lines[0], /secret[1234]/);
  assert.equal(fields.PASSWORD, 'secret1');
  assert.equal(JSON.parse(lines[0]).nested.items[0].safe, false);
  assert.equal(JSON.parse(lines[0]).nested.items[0].cookie, '[REDACTED]');
});
test('requestLogger возвращает X-Request-Id и фиксирует метод, путь, статус и durationMs', () => {
  const lines = [];
  const logger = createLogger({ output: (line) => lines.push(JSON.parse(line)) });
  const res = new EventEmitter();
  res.statusCode = 201;
  let header;
  let next = false;
  res.setHeader = (key, value) => {
    header = [key, value];
  };
  const ticks = [10, 14.5];
  requestLogger({ logger, createRequestId: () => 'request-1', clock: () => ticks.shift() })(
    { method: 'POST', path: '/api/tasks', originalUrl: '/api/tasks?secret=hidden' },
    res,
    () => {
      next = true;
    },
  );
  assert.equal(lines.length, 0);
  assert.equal(next, true);
  res.emit('finish');
  assert.deepEqual(header, ['X-Request-Id', 'request-1']);
  assert.equal(lines[0].durationMs, 4.5);
  assert.equal(lines[0].status, 201);
  assert.equal(lines[0].path, '/api/tasks');
  assert.equal(lines[0].method, 'POST');
  assert.equal(lines[0].requestId, 'request-1');
  assert.doesNotMatch(JSON.stringify(lines), /hidden/);
});
