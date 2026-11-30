import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';

test('КР3 POST: ошибки не меняют набор и не останавливают сервер; создание сохраняется', async () => {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const post = body => fetch(`${base}/tasks`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
    signal: AbortSignal.timeout(3000),
  });
  try {
    for (const draft of [{}, { title: '   ' }, { title: 123 }, null, []]) {
      const response = await post(JSON.stringify(draft));
      assert.equal(response.status, 400);
      const body = await response.json();
      assert.equal(body.error.code, 'VALIDATION_ERROR');
      assert.equal(typeof body.error.details.title, 'string');
    }
    const malformed = await post('{');
    assert.equal(malformed.status, 400);
    assert.equal((await malformed.json()).error.code, 'INVALID_JSON');
    const before = await (await fetch(`${base}/tasks`)).json();
    assert.equal(before.meta.total, 12);
    const response = await post(JSON.stringify({ title: '  Подготовить КР3  ' }));
    assert.equal(response.status, 201);
    const { data } = await response.json();
    assert.equal(data.title, 'Подготовить КР3');
    assert.equal(data.completed, false);
    assert.equal(response.headers.get('location'), `/api/tasks/${data.id}`);
    assert.deepEqual((await (await fetch(base + '/tasks/' + data.id)).json()).data, data);
    const completed = await (await fetch(`${base}/tasks?completed=true`)).json();
    assert.equal(completed.meta.total, 5);
    assert.ok(completed.data.every(t => t.completed === true));
  } finally { await new Promise(resolve => server.close(resolve)); }
});
