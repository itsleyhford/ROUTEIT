// Entry point: checks the database connection, then starts the HTTP server.
import app from './app.js';
import env from './config/env.js';
import pool from './config/db.js';

async function start() {
  try {
    await pool.query('SELECT 1');
    console.log(`[db] Connected to MySQL database "${env.db.database}"`);
  } catch (err) {
    console.error(`[db] Could not connect to MySQL: ${err.message}`);
    console.error('[db] Is MySQL running, and are the DB_* values in backend/.env correct?');
    process.exit(1);
  }

  app.listen(env.port, () => {
    console.log(`[api] ROUTE IT API running at http://localhost:${env.port}/api`);
  });
}

start();
