/**
 * Migration: Tambah kolom ke tabel pengumpulan_tugas
 * Jalankan sekali: node scripts/migrate-pengumpulan-tugas.mjs
 *
 * Atau copy SQL di bawah ke Supabase SQL Editor:
 * https://supabase.com/dashboard/project/_/sql/new
 */

console.log(`
Jalankan SQL berikut di Supabase SQL Editor:
https://supabase.com/dashboard/project/_/sql/new

------------------------------------------------------------

-- Tambah kolom tipe_pengumpulan
ALTER TABLE pengumpulan_tugas
  ADD COLUMN IF NOT EXISTS tipe_pengumpulan TEXT NOT NULL DEFAULT 'pdf'
    CHECK (tipe_pengumpulan IN ('pdf', 'link_drive', 'link_youtube'));

-- Tambah kolom link_url (Google Drive / YouTube)
ALTER TABLE pengumpulan_tugas
  ADD COLUMN IF NOT EXISTS link_url TEXT;

-- Tambah kolom file_url (public URL PDF di Supabase Storage)
ALTER TABLE pengumpulan_tugas
  ADD COLUMN IF NOT EXISTS file_url TEXT;

-- Kolom file_nama (nama file asli untuk display)
ALTER TABLE pengumpulan_tugas
  ADD COLUMN IF NOT EXISTS file_nama TEXT;

-- Kolom catatan
ALTER TABLE pengumpulan_tugas
  ADD COLUMN IF NOT EXISTS catatan TEXT;

-- Kolom submitted_at
ALTER TABLE pengumpulan_tugas
  ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMPTZ DEFAULT NOW();

------------------------------------------------------------

Setelah itu, buat Storage Bucket:
1. Buka: Supabase Dashboard -> Storage -> New Bucket
2. Nama bucket: tugas-pdf
3. Public: ON (centang "Public bucket")
4. Save

------------------------------------------------------------
`);
