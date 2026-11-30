import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
for (const n of ['07', '08', '09']) {
  if (!existsSync(path.join(root, `practice-${n}/node_modules`))) {
    console.error(`Сначала выполните npm ci в practice-${n}.`);
    process.exit(1);
  }
}
const jobs = [
  ['07', ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5508', '--strictPort']],
  ['08', ['api/server.mjs', '5518']],
  ['08', ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5509', '--strictPort']],
  ['09', ['src/server.js', '5505']],
];
const children = [];
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill('SIGTERM');
}
for (const [n, args] of jobs) {
  const child = spawn(process.execPath, args, {
    cwd: path.join(root, `practice-${n}`), stdio: 'inherit',
    env: { ...process.env, VITE_API_URL: 'http://127.0.0.1:5518/api' },
  });
  children.push(child);
  child.on('error', error => { console.error(error.message); stop(1); });
  child.on('exit', code => { if (!stopping) stop(code || 1); });
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
console.log('КР3: ПР7 http://127.0.0.1:5508 · ПР8 http://127.0.0.1:5509 · API ПР9 http://127.0.0.1:5505/api');
console.log('Ctrl+C останавливает все четыре процесса. Изменения хранятся в памяти серверов.');
