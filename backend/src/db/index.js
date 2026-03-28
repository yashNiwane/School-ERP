import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

// Prefer DATABASE_URL (Render/Supabase standard), fallback to split DB_* vars.
const databaseUrl = process.env.DATABASE_URL?.trim();
const hasDatabaseUrl = Boolean(databaseUrl);
const hasSplitConfig = Boolean(
  process.env.DB_HOST &&
  process.env.DB_USER &&
  process.env.DB_PASS &&
  process.env.DB_NAME
);

if (!hasDatabaseUrl && !hasSplitConfig) {
  throw new Error(
    'Database config missing: set DATABASE_URL (recommended) or DB_HOST/DB_USER/DB_PASS/DB_NAME.'
  );
}

export const pool = hasDatabaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      ssl: { rejectUnauthorized: false },
    })
  : new Pool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      port: Number(process.env.DB_PORT || 5432),
      ssl: { rejectUnauthorized: false },
    });

// Test the connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('Error acquiring client', err.stack);
  } else {
    console.log('Successfully connected to the Supabase PostgreSQL database');
    release();
  }
});
