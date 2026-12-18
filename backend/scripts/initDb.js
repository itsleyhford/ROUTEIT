// One-command database setup:  npm run db:init
//   1. runs database/schema.sql  (creates the routeit database and tables)
//   2. runs database/seed.sql    (sample Cebu routes, stops, landmarks)
//      and the demo admin/commuter accounts (bcrypt-hashed passwords)
// You can do the same by running both files in MySQL Workbench.
// WARNING: this DROPS and recreates the tables, so it erases existing data.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(here, '..', '.env') });

const dbName = process.env.DB_NAME || 'routeit';
const sqlDir = path.join(here, '..', '..', 'database');

async function runFile(conn, file) {
  let sql = await fs.readFile(path.join(sqlDir, file), 'utf8');
  // Allow a custom DB_NAME instead of the default "routeit".
  sql = sql
    .replace('CREATE DATABASE IF NOT EXISTS routeit', `CREATE DATABASE IF NOT EXISTS \`${dbName}\``)
    .replace(/USE routeit;/g, `USE \`${dbName}\`;`);
  await conn.query(sql);
  console.log(`  ✓ ${file}`);
}

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  console.log(`Setting up database "${dbName}"...`);
  await runFile(conn, 'schema.sql');
  await runFile(conn, 'seed.sql');

  console.log('  ✓ demo accounts: admin@routeit.local / Admin@123, juan@routeit.local / Commuter@123');

  await conn.end();
  console.log('Done. Start the app with:  npm run dev');
}

main().catch((err) => {
  console.error('Database setup failed:', err.message);
  process.exit(1);
});
