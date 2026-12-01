import { demonstrateRollback } from './transaction-rollback.js';
await demonstrateRollback(process.env.DATABASE_URL);
