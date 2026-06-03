/**
 * LMS CRUD Testing Script
 * Memverifikasi Create, Read, Update, Delete untuk tiap Role
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://fmjbthekjxsyrdlkrlrg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtamJ0aGVranhzeXJkbGtybHJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1MDI1MzEsImV4cCI6MjA5NTA3ODUzMX0.F-28F6s87PgOO371z0Q25x7mBijFLBX12JYVftCImPQ';

const ACCOUNTS = {
  admin:    { email: 'admin@lms.ac.id',   password: 'Lms12345!', role: 'admin' },
  dosen:    { email: 'budi@lms.ac.id',    password: 'Lms12345!', role: 'dosen' },
  mahasiswa:{ email: 'andi@mhs.ac.id',    password: 'Lms12345!', role: 'mahasiswa' },
};

async function loginAs(email, password) {
  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return { client, user: data.user };
}

async function runCrudTest(client, roleName, tableName, createPayload, updatePayload) {
  console.log(`\n--- Menguji CRUD Tabel [${tableName.toUpperCase()}] oleh ${roleName.toUpperCase()} ---`);
  try {
    // 1. CREATE
    const { data: created, error: errCreate } = await client
      .from(tableName)
      .insert(createPayload)
      .select()
      .single();
    
    if (errCreate) throw new Error(`CREATE gagal: ${errCreate.message}`);
    console.log(`✅ CREATE berhasil (ID: ${created.id.substring(0,8)}...)`);

    // 2. READ
    const { data: read, error: errRead } = await client
      .from(tableName)
      .select('*')
      .eq('id', created.id)
      .single();
      
    if (errRead || !read) throw new Error(`READ gagal: ${errRead?.message || 'Data tidak ditemukan'}`);
    console.log(`✅ READ berhasil (Data ditemukan)`);

    // 3. UPDATE
    const { data: updated, error: errUpdate } = await client
      .from(tableName)
      .update(updatePayload)
      .eq('id', created.id)
      .select()
      .single();
      
    if (errUpdate) throw new Error(`UPDATE gagal: ${errUpdate.message}`);
    console.log(`✅ UPDATE berhasil (Data diubah)`);

    // 4. DELETE
    const { error: errDelete } = await client
      .from(tableName)
      .delete()
      .eq('id', created.id);
      
    if (errDelete) throw new Error(`DELETE gagal: ${errDelete.message}`);
    
    // Verifikasi Delete
    const { data: checkDeleted } = await client.from(tableName).select('id').eq('id', created.id).single();
    if (checkDeleted) throw new Error(`DELETE gagal: Data masih ada di database`);
    console.log(`✅ DELETE berhasil (Data terhapus permanen)`);

    return true;
  } catch (error) {
    console.log(`❌ ERROR pada tabel ${tableName}: ${error.message}`);
    return false;
  }
}

async function main() {
  console.log('\n======================================================');
  console.log('   MEMULAI PENGUJIAN C-R-U-D DI SEMUA ROLE LENGKAP');
  console.log('======================================================\n');

  // Login
  const admin = await loginAs(ACCOUNTS.admin.email, ACCOUNTS.admin.password);
  const dosen = await loginAs(ACCOUNTS.dosen.email, ACCOUNTS.dosen.password);
  const mhs = await loginAs(ACCOUNTS.mahasiswa.email, ACCOUNTS.mahasiswa.password);

  console.log('✅ Semua akun berhasil login.');

  // ==========================================
  // ROLE: ADMIN (Akses Master Data)
  // ==========================================
  console.log('\n\n[1] PENGUJIAN ROLE: ADMIN');
  
  await runCrudTest(
    admin.client, 'Admin', 'kelas',
    { nama: 'Kelas CRUD Test', semester: 2 },
    { nama: 'Kelas CRUD Test (Updated)' }
  );

  const matkulIdStr = `TEST-${Date.now().toString().slice(-4)}`;
  await runCrudTest(
    admin.client, 'Admin', 'matkul',
    { kode: matkulIdStr, nama: 'Matkul Test', sks: 2, semester: 1 },
    { nama: 'Matkul Test (Updated)' }
  );

  await runCrudTest(
    admin.client, 'Admin', 'pengumuman',
    { judul: 'Pengumuman Test', isi: 'Isi test', target: 'Semua', tanggal: new Date().toISOString().slice(0, 10) },
    { judul: 'Pengumuman Test (Updated)' }
  );

  // ==========================================
  // ROLE: DOSEN (Akses Akademik)
  // ==========================================
  console.log('\n\n[2] PENGUJIAN ROLE: DOSEN');
  
  // Ambil referensi matkul & jadwal milik dosen
  const { data: matkul } = await dosen.client.from('matkul').select('id').limit(1);
  const { data: jadwal } = await dosen.client.from('jadwal').select('id').eq('dosen_id', dosen.user.id).limit(1);

  if (matkul && matkul.length > 0) {
    await runCrudTest(
      dosen.client, 'Dosen', 'modul',
      { 
        matkul_id: matkul[0].id, dosen_id: dosen.user.id, 
        judul: 'Modul Test', deskripsi: 'Desc', tipe: 'PDF', tanggal_upload: new Date().toISOString().slice(0, 10) 
      },
      { judul: 'Modul Test (Updated)' }
    );
  } else {
    console.log('⚠️ Lewati test CRUD Modul: Tidak ada referensi matkul');
  }

  if (jadwal && jadwal.length > 0) {
    await runCrudTest(
      dosen.client, 'Dosen', 'tugas',
      { 
        jadwal_id: jadwal[0].id, judul: 'Tugas Test', deskripsi: 'Desc', 
        tenggat_waktu: new Date(Date.now() + 86400000).toISOString().slice(0, 10) 
      },
      { judul: 'Tugas Test (Updated)' }
    );
  } else {
    console.log('⚠️ Lewati test CRUD Tugas: Dosen belum memiliki jadwal');
  }

  // ==========================================
  // ROLE: MAHASISWA (Akses Tugas & Izin)
  // ==========================================
  console.log('\n\n[3] PENGUJIAN ROLE: MAHASISWA');

  // Ambil profil mahasiswa untuk mengetahui kelas_id-nya
  const { data: mhsProfile } = await mhs.client.from('profiles').select('kelas_id').eq('id', mhs.user.id).single();
  
  // Ambil jadwal yang sesuai dengan kelas mahasiswa
  let jadwalId = null;
  if (mhsProfile?.kelas_id) {
    const { data: jdwMhs } = await admin.client.from('jadwal').select('id').eq('kelas_id', mhsProfile.kelas_id).limit(1);
    if (jdwMhs && jdwMhs.length > 0) jadwalId = jdwMhs[0].id;
  }

  // Uji CRUD Pengajuan Izin
  await runCrudTest(
    mhs.client, 'Mahasiswa', 'pengajuan_izin',
    { 
      mahasiswa_id: mhs.user.id, 
      jadwal_id: jadwalId,
      jenis: 'izin', 
      alasan: 'Acara keluarga', 
      tanggal_mulai: new Date().toISOString().slice(0, 10),
      tanggal_selesai: new Date().toISOString().slice(0, 10),
      status: 'pending'
    },
    { alasan: 'Acara keluarga mendesak (Updated)' }
  );

  console.log('\n======================================================');
  console.log('   PENGUJIAN CRUD SELESAI');
  console.log('======================================================\n');
}

main().catch(console.error);
