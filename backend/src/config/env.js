// Loads environment variables from backend/.env once, and exposes them
// as one typed object so the rest of the code never reads process.env directly.
import dotenv from 'dotenv';

dotenv.config();

const env = {
  port: Number(process.env.PORT || 5000),
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'routeit',
  },
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};

if (!process.env.JWT_SECRET) {
  console.warn('[env] JWT_SECRET is not set. Using an insecure development secret.');
}

export default env;
