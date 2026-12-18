// One-command database setup:  npm run db:init
//   1. runs database/schema.sql  (creates the routeit database and tables)
//   2. runs database/seed.sql    (sample Cebu routes, stops, landmarks)
//   3. creates an admin and a commuter account with bcrypt-hashed passwords
// WARNING: this DROPS and recreates the tables, so it erases existing data.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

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

  const accounts = [
    ['ROUTE IT Admin', process.env.SEED_ADMIN_EMAIL || 'admin@routeit.local', process.env.SEED_ADMIN_PASSWORD || 'Admin@123', 'admin'],
    ['Juan Dela Cruz', process.env.SEED_COMMUTER_EMAIL || 'juan@routeit.local', process.env.SEED_COMMUTER_PASSWORD || 'Commuter@123', 'commuter'],
  ];
  for (const [name, email, password, role] of accounts) {
    const hash = await bcrypt.hash(password, 10);
    await conn.query(
      `INSERT INTO \`${dbName}\`.users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)`,
      [name, email, hash, role],
    );
    console.log(`  ✓ ${role} account: ${email} / ${password}`);
  }

  await conn.end();
  console.log('Done. Start the app with:  npm run dev');
}

main().catch((err) => {
  console.error('Database setup failed:', err.message);
  process.exit(1);
});
