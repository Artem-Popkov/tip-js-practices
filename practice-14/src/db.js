import { Pool } from 'pg';
import { createLogger } from './logger.js';

export function createPool(connectionString) {
  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 3000,
    idleTimeoutMillis: 10000,
    allowExitOnIdle: true,
  });
  const logger = createLogger();
  pool.on('error', () => logger.error('db_pool_error'));
  return pool;
}
