import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const children = [];
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill('SIGTERM');
}
for (const [n, args] of [['10', ['src/server.js', '5510']], ['12', ['--env-file-if-exists=.env', 'src/server.js']]]) {
  const child = spawn(process.execPath, args, { cwd: path.join(root, `practice-${n}`), stdio: 'inherit' });
  children.push(child);
  child.on('error', error => { console.error(error.message); stop(1); });
  child.on('exit', code => { if (!stopping) stop(code || 1); });
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
console.log('КР4: API ПР10 на 5510, API ПР12 на 5512. Сначала запустите учебную БД: sh tools/kr4-db.sh start');
console.log('Ctrl+C останавливает API. PostgreSQL останавливается отдельно: sh tools/kr4-db.sh stop');
