// Runs several queries as ONE MySQL transaction:
//   START TRANSACTION -> your queries -> COMMIT
// If any query throws, everything is undone with ROLLBACK, so the tables
// never end up half-updated.
//
// Usage:
//   await withTransaction(async (conn) => {
//     await conn.query('UPDATE users ...');
//     await conn.query('INSERT INTO activity_logs ...');
//   });
import pool from './db.js';

export default async function withTransaction(work) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
