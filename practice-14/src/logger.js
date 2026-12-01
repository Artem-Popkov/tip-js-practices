import { randomUUID } from 'node:crypto';
const levels = { debug: 0, info: 1, warn: 2, error: 3 };
const hidden = new Set(['password', 'authorization', 'cookie', 'connectionstring']);
function redact(value) {
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        hidden.has(key.toLowerCase()) ? '[REDACTED]' : redact(item),
      ]),
    );
  }
  return value;
}
export function createLogger({
  level = 'info',
  output = (line) => process.stdout.write(line),
  clock = () => new Date(),
} = {}) {
  if (!Object.hasOwn(levels, level)) {
    throw new TypeError('Unknown log level');
  }
  return Object.fromEntries(
    Object.keys(levels).map((name) => [
      name,
      (event, fields = {}) => {
        if (levels[name] < levels[level]) {
          return;
        }
        output(
          JSON.stringify({
            ...redact(fields),
            timestamp: clock().toISOString(),
            level: name,
            event,
          }) + '\n',
        );
      },
    ]),
  );
}
export function requestLogger({
  logger,
  createRequestId = randomUUID,
  clock = () => performance.now(),
} = {}) {
  return (req, res, next) => {
    const requestId = createRequestId();
    const requestPath = req.path;
    const start = clock();
    res.setHeader('X-Request-Id', requestId);
    res.once('finish', () =>
      logger.info('http_request', {
        requestId,
        method: req.method,
        path: requestPath,
        status: res.statusCode,
        durationMs: Math.max(0, clock() - start),
      }),
    );
    next();
  };
}
