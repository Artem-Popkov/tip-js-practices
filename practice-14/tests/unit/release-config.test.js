import test from 'node:test';
import assert from 'node:assert/strict';
import { readConfig } from '../../src/config.js';
const base = { DATABASE_URL: 'postgresql://test' };
test('readConfig читает API_HOST и отклоняет пробельное значение', () => {
  assert.equal(readConfig({ ...base, API_HOST: '0.0.0.0' }).host, '0.0.0.0');
  for (const API_HOST of ['', ' ', 'bad host', 'a'.repeat(256)]) {
    assert.throws(() => readConfig({ ...base, API_HOST }), /API_HOST/);
  }
});
test('readConfig применяет безопасные значения NODE_ENV, LOG_LEVEL и RELEASE_VERSION', () => {
  const c = readConfig(base);
  assert.equal(c.environment, 'development');
  assert.equal(c.logLevel, 'info');
  assert.equal(c.releaseVersion, '0.0.0-local');
  assert.equal(c.host, '127.0.0.1');
  const custom = readConfig({
    ...base,
    NODE_ENV: 'test',
    LOG_LEVEL: 'warn',
    RELEASE_VERSION: '1.0.0',
  });
  assert.equal(custom.environment, 'test');
  assert.equal(custom.logLevel, 'warn');
  assert.equal(custom.releaseVersion, '1.0.0');
});
test('readConfig отклоняет неизвестные environment, log level и release version', () => {
  for (const [key, values] of Object.entries({
    NODE_ENV: ['qa', ''],
    LOG_LEVEL: ['trace', ''],
    RELEASE_VERSION: ['', 'a b', 'x'.repeat(65)],
  })) {
    for (const value of values) {
      assert.throws(() => readConfig({ ...base, [key]: value }), new RegExp(key));
    }
  }
});
test('readConfig запрещает ENABLE_DEBUG_RESET=true в production', () => {
  assert.throws(
    () => readConfig({ ...base, NODE_ENV: 'production', ENABLE_DEBUG_RESET: 'true' }),
    /ENABLE_DEBUG_RESET/,
  );
  assert.equal(readConfig({ ...base, NODE_ENV: 'production' }).enableDebugReset, false);
});
