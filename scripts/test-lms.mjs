/**
 * LMS Testing Script - Pengujian Komprehensif
 * Menggunakan akun yang diberikan untuk test semua fitur
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://fmjbthekjxsyrdlkrlrg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtamJ0aGVranhzeXJkbGtybHJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1MDI1MzEsImV4cCI6MjA5NTA3ODUzMX0.F-28F6s87PgOO371z0Q25x7mBijFLBX12JYVftCImPQ';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtamJ0aGVranhzeXJkbGtybHJnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTUwMjUzMSwiZXhwIjoyMDk1MDc4NTMxfQ.t8j1aPOSBxfKZf0aPVhKLBuLxgxWFSO3OxjqPwT_HTQ';

const ACCOUNTS = {
  admin:    { email: 'admin@lms.ac.id',   password: 'Lms12345!', role: 'admin' },
  dosen:    { email: 'budi@lms.ac.id',    password: 'Lms12345!', role: 'dosen' },
  mahasiswa:{ email: 'andi@mhs.ac.id',    password: 'Lms12345!', role: 'mahasiswa' },
};

// Hasil test
const results = [];
let passed = 0, failed = 0, warnings = 0;

function log(status, category, test, detail = '') {
  const emoji = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  const line = `${emoji} [${category}] ${test}${detail ? ': ' + detail : ''}`;
  console.log(line);
  results.push({ status, category, test, detail });
  if (status === 'PASS') passed++;
  else if (status === 'FAIL') failed++;
  else warnings++;
}

async function testLogin(supabase, account) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: account.email,
      password: account.password,
    });
    if (error) {
      log('FAIL', 'AUTH', `Login ${account.role}`, error.message);
      return null;
    }
    log('PASS', 'AUTH', `Login ${account.role}`, `ID: ${data.user?.id?.slice(0,8)}...`);
    return data;
  } catch (e) {
    log('FAIL', 'AUTH', `Login ${account.role}`, e.message);
    return null;
  }
}

async function testProfile(supabase, userId, expectedRole) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, name, role, nim_nip, kelas_id, dosen_kelas(kelas_id), dosen_matkul(matkul_id)')
      .eq('id', userId)
      .single();
    if (error) {
      log('FAIL', 'PROFILE', `Fetch profile ${expectedRole}`, error.message);
      return null;
    }
    if (data.role !== expectedRole) {
      log('FAIL', 'PROFILE', `Role check ${expectedRole}`, `Expected ${expectedRole}, got ${data.role}`);
    } else {
      log('PASS', 'PROFILE', `Profile & role ${expectedRole}`, `Nama: ${data.name}`);
    }
    return data;
  } catch (e) {
    log('FAIL', 'PROFILE', `Fetch profile ${expectedRole}`, e.message);
    return null;
  }
}

async function testTableRead(supabase, table, category, extraFilter) {
  try {
    let q = supabase.from(table).select('*');
    if (extraFilter) q = extraFilter(q);
    const { data, error } = await q.limit(100);
    if (error) {
      log('FAIL', category, `Read ${table}`, error.message);
      return [];
    }
    log('PASS', category, `Read ${table}`, `${data?.length ?? 0} baris`);
    return data ?? [];
  } catch (e) {
    log('FAIL', category, `Read ${table}`, e.message);
    return [];
  }
}

async function testInsert(supabase, table, payload, category, label) {
  try {
    const { data, error } = await supabase.from(table).insert(payload).select().single();
    if (error) {
      log('FAIL', category, label, error.message);
      return null;
    }
    log('PASS', category, label, `ID: ${data?.id?.slice(0,8)}...`);
    return data;
  } catch (e) {
    log('FAIL', category, label, e.message);
    return null;
  }
}

async function testUpdate(supabase, table, id, patch, category, label) {
  try {
    const { error } = await supabase.from(table).update(patch).eq('id', id);
    if (error) {
      log('FAIL', category, label, error.message);
      return false;
    }
    log('PASS', category, label);
    return true;
  } catch (e) {
    log('FAIL', category, label, e.message);
    return false;
  }
}

async function testDelete(supabase, table, id, category, label) {
  try {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) {
      log('FAIL', category, label, error.message);
      return false;
    }
    log('PASS', category, label);
    return true;
  } catch (e) {
    log('FAIL', category, label, e.message);
    return false;
  }
}

// ────────────────────────────────────────────────────────────────
// MAIN TEST RUNNER
// ────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n════════════════════════════════════════════════════════');
  console.log('  LMS TESTING - Pengujian Komprehensif Semua Akun');
  console.log('════════════════════════════════════════════════════════\n');

  // Buat client Supabase
  const anonClient  = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  // ══════════════════════════════════════════
  // 1. TEST AUTHENTICATION - Semua 3 akun
  // ══════════════════════════════════════════
  console.log('\n──── [1] AUTHENTICATION ────\n');

  const adminAuth = await testLogin(createClient(SUPABASE_URL, SUPABASE_ANON_KEY), ACCOUNTS.admin);
  const dosenAuth = await testLogin(createClient(SUPABASE_URL, SUPABASE_ANON_KEY), ACCOUNTS.dosen);
  const mhsAuth   = await testLogin(createClient(SUPABASE_URL, SUPABASE_ANON_KEY), ACCOUNTS.mahasiswa);

  // ══════════════════════════════════════════
  // 2. TEST PROFILES
  // ══════════════════════════════════════════
  console.log('\n──── [2] PROFILES ────\n');

  let adminProfile = null, dosenProfile = null, mhsProfile = null;
  if (adminAuth?.user) adminProfile = await testProfile(adminClient, adminAuth.user.id, 'admin');
  if (dosenAuth?.user) dosenProfile = await testProfile(adminClient, dosenAuth.user.id, 'dosen');
  if (mhsAuth?.user)   mhsProfile   = await testProfile(adminClient, mhsAuth.user.id, 'mahasiswa');

  // Test fetchProfilesByRole
  await testTableRead(adminClient, 'profiles', 'PROFILES', (q) => q.eq('role', 'dosen'));
  await testTableRead(adminClient, 'profiles', 'PROFILES', (q) => q.eq('role', 'mahasiswa'));

  // ══════════════════════════════════════════
  // 3. TEST KELAS
  // ══════════════════════════════════════════
  console.log('\n──── [3] KELAS (Admin) ────\n');

  const kelasList = await testTableRead(adminClient, 'kelas', 'KELAS');
  
  // Test buat kelas baru (pakai client admin)
  const newKelas = await testInsert(adminClient, 'kelas', 
    { nama: 'KELAS_TEST_' + Date.now().toString().slice(-4), semester: 1 },
    'KELAS', 'Insert kelas baru'
  );
  
  if (newKelas?.id) {
    await testUpdate(adminClient, 'kelas', newKelas.id, { nama: 'KELAS_TEST_EDITED' }, 'KELAS', 'Update kelas');
    await testDelete(adminClient, 'kelas', newKelas.id, 'KELAS', 'Delete kelas');
  }

  // ══════════════════════════════════════════
  // 4. TEST MATKUL
  // ══════════════════════════════════════════
  console.log('\n──── [4] MATKUL (Admin) ────\n');

  const matkulList = await testTableRead(adminClient, 'matkul', 'MATKUL');
  
  const newMatkul = await testInsert(adminClient, 'matkul',
    { kode: 'TEST101', nama: 'Matkul Test', sks: 2, semester: 1 },
    'MATKUL', 'Insert matkul baru'
  );
  
  if (newMatkul?.id) {
    await testUpdate(adminClient, 'matkul', newMatkul.id, { nama: 'Matkul Test EDITED' }, 'MATKUL', 'Update matkul');
    await testDelete(adminClient, 'matkul', newMatkul.id, 'MATKUL', 'Delete matkul');
  }

  // ══════════════════════════════════════════
  // 5. TEST JADWAL
  // ══════════════════════════════════════════
  console.log('\n──── [5] JADWAL ────\n');

  const jadwalList = await testTableRead(adminClient, 'jadwal', 'JADWAL');
  
  if (jadwalList.length > 0 && dosenProfile?.id) {
    // Test filter jadwal by dosen
    await testTableRead(adminClient, 'jadwal', 'JADWAL', (q) => q.eq('dosen_id', dosenProfile.id));
  } else {
    log('WARN', 'JADWAL', 'Filter jadwal by dosen', 'Tidak ada jadwal atau dosen belum ada');
  }

  // Buat jadwal test jika ada matkul dan kelas
  let jadwalTest = null;
  if (matkulList.length > 0 && kelasList.length > 0 && dosenProfile?.id) {
    jadwalTest = await testInsert(adminClient, 'jadwal', {
      matkul_id: matkulList[0].id,
      dosen_id: dosenProfile.id,
      kelas_id: kelasList[0].id,
      hari: 'Senin',
      jam_mulai: '08:00',
      jam_selesai: '10:00',
      ruangan: 'R.TEST',
    }, 'JADWAL', 'Insert jadwal baru');
    
    if (jadwalTest?.id) {
      await testUpdate(adminClient, 'jadwal', jadwalTest.id, { ruangan: 'R.TEST.EDITED' }, 'JADWAL', 'Update jadwal');
      await testDelete(adminClient, 'jadwal', jadwalTest.id, 'JADWAL', 'Delete jadwal');
    }
  } else {
    log('WARN', 'JADWAL', 'Insert jadwal test', 'Butuh matkul, kelas, dan dosen terlebih dahulu');
  }

  // ══════════════════════════════════════════
  // 6. TEST PENGUMUMAN
  // ══════════════════════════════════════════
  console.log('\n──── [6] PENGUMUMAN ────\n');

  const pengumumanList = await testTableRead(adminClient, 'pengumuman', 'PENGUMUMAN');
  
  const newPengumuman = await testInsert(adminClient, 'pengumuman', {
    judul: 'Test Pengumuman',
    isi: 'Ini adalah pengumuman test dari sistem.',
    tanggal: new Date().toISOString().slice(0, 10),
    target: 'Semua',
  }, 'PENGUMUMAN', 'Insert pengumuman');
  
  if (newPengumuman?.id) {
    await testUpdate(adminClient, 'pengumuman', newPengumuman.id, 
      { judul: 'Test Pengumuman EDITED' }, 'PENGUMUMAN', 'Update pengumuman');
    await testDelete(adminClient, 'pengumuman', newPengumuman.id, 'PENGUMUMAN', 'Delete pengumuman');
  }

  // Test RLS: mahasiswa bisa baca pengumuman?
  if (mhsAuth) {
    const mhsClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false }
    });
    await mhsClient.auth.setSession(mhsAuth.session);
    await testTableRead(mhsClient, 'pengumuman', 'RLS-MAHASISWA', 
      (q) => q.in('target', ['Semua', 'Mahasiswa']));
  }

  // ══════════════════════════════════════════
  // 7. TEST MODUL
  // ══════════════════════════════════════════
  console.log('\n──── [7] MODUL ────\n');

  const modulList = await testTableRead(adminClient, 'modul', 'MODUL');
  
  if (matkulList.length > 0) {
    const newModul = await testInsert(adminClient, 'modul', {
      matkul_id: matkulList[0].id,
      dosen_id: dosenProfile?.id ?? null,
      judul: 'Modul Test',
      deskripsi: 'Deskripsi modul test',
      tipe: 'PDF',
      tanggal_upload: new Date().toISOString().slice(0, 10),
    }, 'MODUL', 'Insert modul baru');
    
    if (newModul?.id) {
      await testUpdate(adminClient, 'modul', newModul.id, 
        { judul: 'Modul Test EDITED' }, 'MODUL', 'Update modul');
      await testDelete(adminClient, 'modul', newModul.id, 'MODUL', 'Delete modul');
    }
  } else {
    log('WARN', 'MODUL', 'Insert modul', 'Butuh matkul terlebih dahulu');
  }

  // ══════════════════════════════════════════
  // 8. TEST ABSENSI
  // ══════════════════════════════════════════
  console.log('\n──── [8] ABSENSI ────\n');

  const absensiList = await testTableRead(adminClient, 'absensi', 'ABSENSI');
  
  // Cek apakah mahasiswa memiliki jadwal
  if (mhsProfile?.kelas_id && jadwalList.length > 0) {
    const jadwalMhs = jadwalList.find(j => j.kelas_id === mhsProfile.kelas_id);
    if (jadwalMhs) {
      log('PASS', 'ABSENSI', 'Mahasiswa memiliki jadwal yang sesuai', `Jadwal ID: ${jadwalMhs.id.slice(0,8)}...`);
    } else {
      log('WARN', 'ABSENSI', 'Mahasiswa belum ada jadwal yang cocok dengan kelasnya');
    }
  } else {
    log('WARN', 'ABSENSI', 'Cek jadwal mahasiswa', 'Mahasiswa belum punya kelas atau tidak ada jadwal');
  }

  // Test absensi mahasiswa check-in
  if (jadwalList.length > 0 && mhsProfile?.id) {
    const testAbsensi = await testInsert(adminClient, 'absensi', {
      jadwal_id: jadwalList[0].id,
      mahasiswa_id: mhsProfile.id,
      tanggal: new Date().toISOString().slice(0, 10),
      status: 'hadir',
      waktu_checkin: new Date().toISOString(),
    }, 'ABSENSI', 'Insert absensi mahasiswa');
    
    if (testAbsensi?.id) {
      await testDelete(adminClient, 'absensi', testAbsensi.id, 'ABSENSI', 'Delete absensi test');
    }
  }

  // ══════════════════════════════════════════
  // 9. TEST TUGAS
  // ══════════════════════════════════════════
  console.log('\n──── [9] TUGAS ────\n');

  const tugasList = await testTableRead(adminClient, 'tugas', 'TUGAS');
  
  if (jadwalList.length > 0) {
    const newTugas = await testInsert(adminClient, 'tugas', {
      jadwal_id: jadwalList[0].id,
      judul: 'Tugas Test',
      deskripsi: 'Deskripsi tugas test',
      tenggat_waktu: new Date(Date.now() + 7*24*60*60*1000).toISOString(),
      file_url: null,
    }, 'TUGAS', 'Insert tugas baru');
    
    if (newTugas?.id) {
      await testUpdate(adminClient, 'tugas', newTugas.id, 
        { judul: 'Tugas Test EDITED' }, 'TUGAS', 'Update tugas');
      await testDelete(adminClient, 'tugas', newTugas.id, 'TUGAS', 'Delete tugas');
    }
  } else {
    log('WARN', 'TUGAS', 'Insert tugas', 'Butuh jadwal terlebih dahulu');
  }

  // ══════════════════════════════════════════
  // 10. TEST NILAI
  // ══════════════════════════════════════════
  console.log('\n──── [10] NILAI ────\n');

  const nilaiList = await testTableRead(adminClient, 'nilai', 'NILAI');
  
  if (matkulList.length > 0 && mhsProfile?.id) {
    // Test upsert nilai
    try {
      const { data: nilaiData, error: nilaiErr } = await adminClient.from('nilai')
        .upsert({
          mahasiswa_id: mhsProfile.id,
          matkul_id: matkulList[0].id,
          dosen_id: dosenProfile?.id ?? null,
          nilai: 85,
        }, { onConflict: 'mahasiswa_id,matkul_id' })
        .select().single();
      
      if (nilaiErr) {
        log('FAIL', 'NILAI', 'Upsert nilai mahasiswa', nilaiErr.message);
      } else {
        log('PASS', 'NILAI', 'Upsert nilai mahasiswa', `Nilai: ${nilaiData?.nilai}`);
        // Cleanup
        if (nilaiData?.id) {
          await testDelete(adminClient, 'nilai', nilaiData.id, 'NILAI', 'Cleanup nilai test');
        }
      }
    } catch (e) {
      log('FAIL', 'NILAI', 'Upsert nilai mahasiswa', e.message);
    }
  }

  // ══════════════════════════════════════════
  // 11. TEST PENGAJUAN IZIN
  // ══════════════════════════════════════════
  console.log('\n──── [11] PENGAJUAN IZIN ────\n');

  const izinList = await testTableRead(adminClient, 'pengajuan_izin', 'IZIN');
  
  if (mhsProfile?.id) {
    const newIzin = await testInsert(adminClient, 'pengajuan_izin', {
      mahasiswa_id: mhsProfile.id,
      jadwal_id: jadwalList.length > 0 ? jadwalList[0].id : null,
      jenis: 'izin',
      alasan: 'Test pengajuan izin',
      tanggal_mulai: new Date().toISOString().slice(0, 10),
      tanggal_selesai: new Date().toISOString().slice(0, 10),
      status: 'pending',
    }, 'IZIN', 'Insert pengajuan izin');
    
    if (newIzin?.id) {
      await testDelete(adminClient, 'pengajuan_izin', newIzin.id, 'IZIN', 'Delete izin test');
    }
  }

  // ══════════════════════════════════════════
  // 12. TEST RELASI DOSEN
  // ══════════════════════════════════════════
  console.log('\n──── [12] DOSEN KELAS & MATKUL ────\n');

  await testTableRead(adminClient, 'dosen_kelas', 'DOSEN-KELAS');
  await testTableRead(adminClient, 'dosen_matkul', 'DOSEN-MATKUL');
  
  if (dosenProfile?.id) {
    // Cek berapa kelas dan matkul yang diampu dosen
    const { data: dk } = await adminClient.from('dosen_kelas').select('kelas_id').eq('dosen_id', dosenProfile.id);
    const { data: dm } = await adminClient.from('dosen_matkul').select('matkul_id').eq('dosen_id', dosenProfile.id);
    
    log(
      (dk?.length ?? 0) > 0 ? 'PASS' : 'WARN',
      'DOSEN-KELAS', 
      'Dosen Budi memiliki kelas', 
      `${dk?.length ?? 0} kelas diampu`
    );
    log(
      (dm?.length ?? 0) > 0 ? 'PASS' : 'WARN',
      'DOSEN-MATKUL', 
      'Dosen Budi memiliki matkul', 
      `${dm?.length ?? 0} matkul diampu`
    );
  }

  // ══════════════════════════════════════════
  // 13. TEST RLS (Row Level Security)
  // ══════════════════════════════════════════
  console.log('\n──── [13] RLS (Row Level Security) ────\n');

  // Mahasiswa seharusnya bisa baca jadwalnya sendiri
  if (mhsAuth) {
    const mhsClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    await mhsClient.auth.setSession(mhsAuth.session);
    
    const { data: jadwalMhs, error: jErr } = await mhsClient.from('jadwal').select('*');
    if (jErr) {
      log('FAIL', 'RLS', 'Mahasiswa baca jadwal', jErr.message);
    } else {
      log('PASS', 'RLS', 'Mahasiswa baca jadwal', `${jadwalMhs?.length ?? 0} jadwal`);
    }
    
    // Mahasiswa seharusnya bisa baca profilenya sendiri
    const { data: profMhs, error: pErr } = await mhsClient.from('profiles').select('*').eq('id', mhsProfile?.id ?? '').single();
    if (pErr) {
      log('FAIL', 'RLS', 'Mahasiswa baca profil sendiri', pErr.message);
    } else {
      log('PASS', 'RLS', 'Mahasiswa baca profil sendiri', `Nama: ${profMhs?.name}`);
    }
  }

  // Dosen seharusnya bisa baca data
  if (dosenAuth) {
    const dosenClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    await dosenClient.auth.setSession(dosenAuth.session);
    
    const { data: jadwalDosen, error: jdErr } = await dosenClient.from('jadwal').select('*').eq('dosen_id', dosenProfile?.id ?? '');
    if (jdErr) {
      log('FAIL', 'RLS', 'Dosen baca jadwal miliknya', jdErr.message);
    } else {
      log('PASS', 'RLS', 'Dosen baca jadwal miliknya', `${jadwalDosen?.length ?? 0} jadwal`);
    }
  }

  // ══════════════════════════════════════════
  // SUMMARY
  // ══════════════════════════════════════════
  console.log('\n════════════════════════════════════════════════════════');
  console.log('  RINGKASAN HASIL TESTING');
  console.log('════════════════════════════════════════════════════════');
  console.log(`  ✅ PASSED  : ${passed}`);
  console.log(`  ❌ FAILED  : ${failed}`);
  console.log(`  ⚠️  WARNING : ${warnings}`);
  console.log(`  📊 TOTAL   : ${passed + failed + warnings}`);
  console.log('════════════════════════════════════════════════════════\n');

  if (failed > 0) {
    console.log('❌ ITEM YANG GAGAL:\n');
    results.filter(r => r.status === 'FAIL').forEach(r => {
      console.log(`  • [${r.category}] ${r.test}: ${r.detail}`);
    });
    console.log('');
  }

  if (warnings > 0) {
    console.log('⚠️  ITEM WARNING (Perlu Data/Konfigurasi):\n');
    results.filter(r => r.status === 'WARN').forEach(r => {
      console.log(`  • [${r.category}] ${r.test}${r.detail ? ': ' + r.detail : ''}`);
    });
    console.log('');
  }

  return { passed, failed, warnings };
}

main().catch(console.error);
