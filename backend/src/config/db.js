// MySQL connection pool (mysql2/promise).
// A pool reuses connections instead of opening a new one for every request.
import mysql from 'mysql2/promise';
import env from './env.js';

const pool = mysql.createPool({
  ...env.db,
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true, // return DECIMAL columns (lat/lng) as numbers, not strings
  dateStrings: true,    // return DATETIME as 'YYYY-MM-DD HH:MM:SS' strings
});

/**
 * Run a parameterized query. Always pass user input through `params`
 * (the ? placeholders) so MySQL escapes it. This prevents SQL injection.
 */
export async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

export default pool;
