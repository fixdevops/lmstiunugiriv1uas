/**
 * Jalankan schema LMS ke Supabase (butuh password database).
 *
 * Di .env tambahkan (dari Dashboard → Project Settings → Database → Database password):
 *   SUPABASE_DB_PASSWORD=password-database-anda
 *
 * Lalu: node scripts/apply-migration.mjs
 */
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_REF = 'fmjbthekjxsyrdlkrlrg';

function loadEnv() {
  const path = resolve(__dirname, '../.env');
  try {
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const i = t.indexOf('=');
      if (i === -1) continue;
      const key = t.slice(0, i).trim();
      const val = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {
    /* ignore */
  }
}

loadEnv();

const password = process.env.SUPABASE_DB_PASSWORD;
if (!password) {
  console.error(
    'Tambahkan SUPABASE_DB_PASSWORD ke .env (password DB dari Supabase Dashboard → Settings → Database).'
  );
  process.exit(1);
}

const connectionString =
  process.env.SUPABASE_DB_URL ||
  `postgresql://postgres:${encodeURIComponent(password)}@db.${PROJECT_REF}.supabase.co:5432/postgres`;

const sqlPath = resolve(__dirname, '../supabase/migrations/001_lms_schema.sql');
const sql = readFileSync(sqlPath, 'utf8');

const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } });

async function main() {
  await client.connect();
  console.log('Menjalankan migration 001_lms_schema.sql ...');
  await client.query(sql);
  await client.end();
  console.log('Migration selesai.');
}

main().catch((e) => {
  console.error('Migration gagal:', e.message);
  process.exit(1);
});
