/**
 * Jalankan migration via pg (PostgreSQL direct connection)
 * Connection string Supabase: postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
 *
 * Cek connection string di:
 * Supabase Dashboard -> Settings -> Database -> Connection string -> URI
 */
import pg from 'pg';
const { Client } = pg;

// Ganti DATABASE_URL dengan connection string dari Supabase Dashboard
// Settings -> Database -> Connection string (Transaction pooler)
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.log('❌ DATABASE_URL tidak ditemukan di environment.');
  console.log('\nCara mendapatkan connection string:');
  console.log('1. Buka https://supabase.com/dashboard/project/fmjbthekjxsyrdlkrlrg/settings/database');
  console.log('2. Scroll ke "Connection string"');
  console.log('3. Pilih "URI" tab');
  console.log('4. Copy connection string');
  console.log('\nLalu jalankan:');
  console.log('  $env:DATABASE_URL="postgresql://postgres.xxx:password@xxx.pooler.supabase.com:6543/postgres"');
  console.log('  node scripts/_pg-migration.mjs');
  process.exit(1);
}

const client = new Client({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });

try {
  await client.connect();
  console.log('✅ Terhubung ke database');

  const statements = [
    `ALTER TABLE pengumpulan_tugas ADD COLUMN IF NOT EXISTS tipe_pengumpulan TEXT NOT NULL DEFAULT 'pdf' CHECK (tipe_pengumpulan IN ('pdf', 'link_drive', 'link_youtube'))`,
    `ALTER TABLE pengumpulan_tugas ADD COLUMN IF NOT EXISTS link_url TEXT`,
    `ALTER TABLE pengumpulan_tugas ADD COLUMN IF NOT EXISTS file_url TEXT`,
    `ALTER TABLE pengumpulan_tugas ADD COLUMN IF NOT EXISTS file_nama TEXT`,
    `ALTER TABLE pengumpulan_tugas ADD COLUMN IF NOT EXISTS catatan TEXT`,
    `ALTER TABLE pengumpulan_tugas ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMPTZ DEFAULT NOW()`,
  ];

  for (const sql of statements) {
    await client.query(sql);
    const col = sql.match(/ADD COLUMN IF NOT EXISTS (\w+)/)?.[1];
    console.log(`✅ Kolom ${col} siap`);
  }

  console.log('\n✅ Migration selesai!');
} catch (e) {
  console.log('❌ Error:', e.message);
} finally {
  await client.end();
}
