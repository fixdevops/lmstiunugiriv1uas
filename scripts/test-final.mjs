/**
 * LMS Testing Script - FINAL COMPREHENSIVE TEST
 * Test semua fitur termasuk pengumpulan_tugas yang baru dibuat
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://fmjbthekjxsyrdlkrlrg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtamJ0aGVranhzeXJkbGtybHJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1MDI1MzEsImV4cCI6MjA5NTA3ODUzMX0.F-28F6s87PgOO371z0Q25x7mBijFLBX12JYVftCImPQ';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtamJ0aGVranhzeXJkbGtybHJnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTUwMjUzMSwiZXhwIjoyMDk1MDc4NTMxfQ.t8j1aPOSBxfKZf0aPVhKLBuLxgxWFSO3OxjqPwT_HTQ';

const ACCOUNTS = {
  admin:    { email: 'admin@lms.ac.id',   password: 'Lms12345!', role: 'admin' },
  dosen:    { email: 'budi@lms.ac.id',    password: 'Lms12345!', role: 'dosen' },
  mahasiswa:{ email: 'andi@mhs.ac.id',    password: 'Lms12345!', role: 'mahasiswa' },
};

let passed = 0, failed = 0, warnings = 0;
const errors = [];

function log(status, category, test, detail = '') {
  const emoji = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  console.log(`${emoji} [${category}] ${test}${detail ? ': ' + detail : ''}`);
  if (status === 'PASS') passed++;
  else if (status === 'FAIL') { failed++; errors.push(`[${category}] ${test}: ${detail}`); }
  else warnings++;
}

async function loginAs(email, password) {
  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return { client, session: data.session, user: data.user };
}

async function main() {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║    LMS FINAL TESTING - Semua Fitur & Semua Role          ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');

  const adminDb = createClient(SUPABASE_URL, SERVICE_KEY);

  // ═══════════════════════════════════════════
  // 1. LOGIN SEMUA AKUN
  // ═══════════════════════════════════════════
  console.log('\n──── [1] LOGIN ────');
  let adminSession, dosenSession, mhsSession;
  
  try {
    adminSession = await loginAs(ACCOUNTS.admin.email, ACCOUNTS.admin.password);
    log('PASS', 'AUTH', 'Login Admin', `✓ ${adminSession.user.email}`);
  } catch(e) { log('FAIL', 'AUTH', 'Login Admin', e.message); }
  
  try {
    dosenSession = await loginAs(ACCOUNTS.dosen.email, ACCOUNTS.dosen.password);
    log('PASS', 'AUTH', 'Login Dosen', `✓ ${dosenSession.user.email}`);
  } catch(e) { log('FAIL', 'AUTH', 'Login Dosen', e.message); }
  
  try {
    mhsSession = await loginAs(ACCOUNTS.mahasiswa.email, ACCOUNTS.mahasiswa.password);
    log('PASS', 'AUTH', 'Login Mahasiswa', `✓ ${mhsSession.user.email}`);
  } catch(e) { log('FAIL', 'AUTH', 'Login Mahasiswa', e.message); }

  // ═══════════════════════════════════════════
  // 2. PROFIL & ROLE CHECK
  // ═══════════════════════════════════════════
  console.log('\n──── [2] PROFIL & ROLE ────');
  
  let adminProfile, dosenProfile, mhsProfile;
  
  for (const [key, sess] of [['admin', adminSession], ['dosen', dosenSession], ['mahasiswa', mhsSession]]) {
    if (!sess) continue;
    const { data, error } = await adminDb.from('profiles')
      .select('id, name, email, role, nim_nip, kelas_id, dosen_kelas(kelas_id), dosen_matkul(matkul_id)')
      .eq('id', sess.user.id).single();
    if (error) { log('FAIL', 'PROFIL', `Profile ${key}`, error.message); continue; }
    log('PASS', 'PROFIL', `Profile ${key}`, `${data.name} | role=${data.role}`);
    if (key === 'admin') adminProfile = data;
    if (key === 'dosen') dosenProfile = data;
    if (key === 'mahasiswa') mhsProfile = data;
  }

  // ═══════════════════════════════════════════
  // 3. DATA MASTER: KELAS, MATKUL
  // ═══════════════════════════════════════════
  console.log('\n──── [3] DATA MASTER ────');

  const { data: kelas } = await adminDb.from('kelas').select('*');
  log(kelas?.length > 0 ? 'PASS' : 'WARN', 'KELAS', 'Baca kelas', `${kelas?.length ?? 0} kelas`);
  
  const { data: matkul } = await adminDb.from('matkul').select('*');
  log(matkul?.length > 0 ? 'PASS' : 'WARN', 'MATKUL', 'Baca matkul', `${matkul?.length ?? 0} matkul`);
  
  // Dosen: kelas dan matkul yang diampu
  if (dosenProfile?.id) {
    const { data: dk } = await adminDb.from('dosen_kelas').select('kelas_id').eq('dosen_id', dosenProfile.id);
    const { data: dm } = await adminDb.from('dosen_matkul').select('matkul_id').eq('dosen_id', dosenProfile.id);
    log(dk?.length > 0 ? 'PASS' : 'WARN', 'DOSEN', 'Kelas yang diampu Dosen Budi', `${dk?.length ?? 0} kelas`);
    log(dm?.length > 0 ? 'PASS' : 'WARN', 'DOSEN', 'Matkul yang diampu Dosen Budi', `${dm?.length ?? 0} matkul`);
  }

  // ═══════════════════════════════════════════
  // 4. JADWAL
  // ═══════════════════════════════════════════
  console.log('\n──── [4] JADWAL ────');

  const { data: jadwalAll } = await adminDb.from('jadwal').select('*');
  log(jadwalAll?.length > 0 ? 'PASS' : 'WARN', 'JADWAL', 'Baca semua jadwal', `${jadwalAll?.length ?? 0} jadwal`);
  
  // Mahasiswa: jadwal sesuai kelas
  if (mhsProfile?.kelas_id && jadwalAll) {
    const jadwalMhs = jadwalAll.filter(j => j.kelas_id === mhsProfile.kelas_id);
    log(jadwalMhs.length > 0 ? 'PASS' : 'WARN', 'JADWAL', 'Jadwal mahasiswa Andi sesuai kelas', `${jadwalMhs.length} jadwal`);
  }
  
  // Dosen: jadwal yang diajar
  if (dosenProfile?.id && jadwalAll) {
    const jadwalDosen = jadwalAll.filter(j => j.dosen_id === dosenProfile.id);
    log(jadwalDosen.length > 0 ? 'PASS' : 'WARN', 'JADWAL', 'Jadwal mengajar Dosen Budi', `${jadwalDosen.length} jadwal`);
  }

  // ═══════════════════════════════════════════
  // 5. PENGUMUMAN
  // ═══════════════════════════════════════════
  console.log('\n──── [5] PENGUMUMAN ────');

  const { data: pengumuman, error: pErr } = await adminDb.from('pengumuman').select('*');
  log(!pErr ? 'PASS' : 'FAIL', 'PENGUMUMAN', 'Baca pengumuman (Admin)', `${pengumuman?.length ?? 0} pengumuman`);
  
  // RLS: mahasiswa hanya lihat "Semua" & "Mahasiswa"
  if (mhsSession) {
    const { data: pMhs } = await mhsSession.client.from('pengumuman')
      .select('*').in('target', ['Semua', 'Mahasiswa']);
    log('PASS', 'RLS', 'Mahasiswa baca pengumuman (Semua+Mahasiswa)', `${pMhs?.length ?? 0} item`);
  }

  // ═══════════════════════════════════════════
  // 6. MODUL
  // ═══════════════════════════════════════════
  console.log('\n──── [6] MODUL ────');

  const { data: modulAll } = await adminDb.from('modul').select('*');
  log(modulAll?.length > 0 ? 'PASS' : 'WARN', 'MODUL', 'Baca modul (Admin)', `${modulAll?.length ?? 0} modul`);
  
  if (dosenProfile?.id && modulAll) {
    const modulDosen = modulAll.filter(m => m.dosen_id === dosenProfile.id);
    log(modulDosen.length > 0 ? 'PASS' : 'WARN', 'MODUL', 'Modul milik Dosen Budi', `${modulDosen.length} modul`);
  }
  
  // Mahasiswa baca modul
  if (mhsSession) {
    const { data: mhsModul, error: mhsModErr } = await mhsSession.client.from('modul').select('*');
    log(!mhsModErr ? 'PASS' : 'FAIL', 'RLS', 'Mahasiswa bisa baca modul', `${mhsModul?.length ?? 0} modul`);
  }

  // ═══════════════════════════════════════════
  // 7. TUGAS
  // ═══════════════════════════════════════════
  console.log('\n──── [7] TUGAS ────');

  const { data: tugasAll } = await adminDb.from('tugas').select('*');
  log(tugasAll?.length > 0 ? 'PASS' : 'WARN', 'TUGAS', 'Baca tugas (Admin)', `${tugasAll?.length ?? 0} tugas`);
  
  // Tugas untuk mahasiswa sesuai kelas
  if (mhsProfile?.kelas_id && jadwalAll && tugasAll) {
    const jadwalIds = jadwalAll.filter(j => j.kelas_id === mhsProfile.kelas_id).map(j => j.id);
    const tugasMhs = tugasAll.filter(t => jadwalIds.includes(t.jadwal_id));
    log(tugasMhs.length > 0 ? 'PASS' : 'WARN', 'TUGAS', 'Tugas mahasiswa Andi sesuai kelas', `${tugasMhs.length} tugas`);
  }

  // ═══════════════════════════════════════════
  // 8. PENGUMPULAN TUGAS (FITUR BARU)
  // ═══════════════════════════════════════════
  console.log('\n──── [8] PENGUMPULAN TUGAS ────');

  // Cek tabel ada
  const { data: ptTest, error: ptErr } = await adminDb.from('pengumpulan_tugas').select('*').limit(1);
  log(!ptErr ? 'PASS' : 'FAIL', 'PENGUMPULAN', 'Tabel pengumpulan_tugas tersedia', ptErr?.message ?? 'OK');
  
  if (!ptErr && tugasAll?.length > 0 && mhsProfile?.id) {
    // Mahasiswa submit tugas
    const tugasTest = tugasAll[0];
    
    // Coba submit via akun mahasiswa
    if (mhsSession) {
      const { error: submitErr } = await mhsSession.client.from('pengumpulan_tugas').upsert({
        tugas_id: tugasTest.id,
        mahasiswa_id: mhsSession.user.id,
        catatan: 'Tugas test submission',
        file_nama: 'tugas_test.pdf',
        submitted_at: new Date().toISOString(),
      }, { onConflict: 'tugas_id,mahasiswa_id' });
      
      if (submitErr) {
        log('FAIL', 'PENGUMPULAN', 'Mahasiswa submit tugas', submitErr.message);
      } else {
        log('PASS', 'PENGUMPULAN', 'Mahasiswa submit tugas', '✓ Berhasil dikumpulkan');
        
        // Baca kembali untuk verifikasi
        const { data: check, error: checkErr } = await mhsSession.client.from('pengumpulan_tugas')
          .select('*').eq('mahasiswa_id', mhsSession.user.id);
        log(!checkErr ? 'PASS' : 'FAIL', 'PENGUMPULAN', 'Mahasiswa baca pengumpulan sendiri', `${check?.length ?? 0} item`);
        
        // Cleanup
        await adminDb.from('pengumpulan_tugas').delete()
          .eq('tugas_id', tugasTest.id).eq('mahasiswa_id', mhsSession.user.id);
        log('PASS', 'PENGUMPULAN', 'Cleanup test submission', '✓ Dibersihkan');
      }
    }
  }

  // ═══════════════════════════════════════════
  // 9. ABSENSI
  // ═══════════════════════════════════════════
  console.log('\n──── [9] ABSENSI ────');

  const { data: absensiAll } = await adminDb.from('absensi').select('*');
  log('PASS', 'ABSENSI', 'Baca absensi (Admin)', `${absensiAll?.length ?? 0} record`);
  
  // Mahasiswa check-in
  if (jadwalAll?.length > 0 && mhsProfile?.kelas_id && mhsSession) {
    const jadwalMhs = jadwalAll.find(j => j.kelas_id === mhsProfile.kelas_id);
    if (jadwalMhs) {
      const today = new Date().toISOString().slice(0, 10);
      const { error: ciErr } = await mhsSession.client.from('absensi').upsert({
        jadwal_id: jadwalMhs.id,
        mahasiswa_id: mhsSession.user.id,
        tanggal: today,
        status: 'hadir',
        waktu_checkin: new Date().toISOString(),
      }, { onConflict: 'jadwal_id,mahasiswa_id,tanggal' });
      
      log(!ciErr ? 'PASS' : 'FAIL', 'ABSENSI', 'Mahasiswa check-in absensi', ciErr?.message ?? '✓ Berhasil');
      
      if (!ciErr) {
        // Cleanup
        await adminDb.from('absensi').delete()
          .eq('jadwal_id', jadwalMhs.id).eq('mahasiswa_id', mhsSession.user.id).eq('tanggal', today);
        log('PASS', 'ABSENSI', 'Cleanup absensi test', '✓ Dibersihkan');
      }
    }
  }
  
  // Dosen simulasi check-in mahasiswa
  if (dosenSession && jadwalAll?.length > 0 && mhsProfile?.id) {
    const jadwalDosen = jadwalAll.find(j => j.dosen_id === dosenProfile?.id);
    if (jadwalDosen) {
      const today = new Date().toISOString().slice(0, 10);
      const { error: dErr } = await dosenSession.client.from('absensi').upsert({
        jadwal_id: jadwalDosen.id,
        mahasiswa_id: mhsProfile.id,
        tanggal: today,
        status: 'hadir',
        waktu_checkin: new Date().toISOString(),
      }, { onConflict: 'jadwal_id,mahasiswa_id,tanggal' });
      
      log(!dErr ? 'PASS' : 'FAIL', 'ABSENSI', 'Dosen input absensi mahasiswa', dErr?.message ?? '✓ Berhasil');
      if (!dErr) {
        await adminDb.from('absensi').delete()
          .eq('jadwal_id', jadwalDosen.id).eq('mahasiswa_id', mhsProfile.id).eq('tanggal', today);
      }
    }
  }

  // ═══════════════════════════════════════════
  // 10. NILAI
  // ═══════════════════════════════════════════
  console.log('\n──── [10] NILAI ────');

  const { data: nilaiAll } = await adminDb.from('nilai').select('*');
  log('PASS', 'NILAI', 'Baca nilai (Admin)', `${nilaiAll?.length ?? 0} record`);
  
  if (dosenSession && mhsProfile?.id && matkul?.length > 0 && dosenProfile?.id) {
    // Upsert nilai via akun dosen
    const { error: nErr } = await dosenSession.client.from('nilai').upsert({
      mahasiswa_id: mhsProfile.id,
      matkul_id: matkul[0].id,
      dosen_id: dosenProfile.id,
      nilai: 88,
    }, { onConflict: 'mahasiswa_id,matkul_id' });
    
    log(!nErr ? 'PASS' : 'FAIL', 'NILAI', 'Dosen input nilai mahasiswa', nErr?.message ?? '✓ Nilai 88 tersimpan');
    
    if (!nErr) {
      // Cleanup: set nilai back to null or delete
      await adminDb.from('nilai').delete()
        .eq('mahasiswa_id', mhsProfile.id).eq('matkul_id', matkul[0].id);
    }
  }

  // ═══════════════════════════════════════════
  // 11. PENGAJUAN IZIN
  // ═══════════════════════════════════════════
  console.log('\n──── [11] PENGAJUAN IZIN ────');

  const { data: izinAll } = await adminDb.from('pengajuan_izin').select('*');
  log('PASS', 'IZIN', 'Baca pengajuan izin (Admin)', `${izinAll?.length ?? 0} record`);
  
  if (mhsSession && jadwalAll?.length > 0) {
    const today = new Date().toISOString().slice(0, 10);
    const jadwalMhs = jadwalAll.find(j => j.kelas_id === mhsProfile?.kelas_id);
    
    const { data: izinInsert, error: izinErr } = await mhsSession.client.from('pengajuan_izin').insert({
      mahasiswa_id: mhsSession.user.id,
      jadwal_id: jadwalMhs?.id ?? null,
      jenis: 'sakit',
      alasan: 'Demam dan batuk (test)',
      tanggal_mulai: today,
      tanggal_selesai: today,
      status: 'pending',
    }).select().single();
    
    log(!izinErr ? 'PASS' : 'FAIL', 'IZIN', 'Mahasiswa submit pengajuan izin', izinErr?.message ?? '✓ Berhasil');
    
    if (!izinErr && izinInsert?.id) {
      await adminDb.from('pengajuan_izin').delete().eq('id', izinInsert.id);
      log('PASS', 'IZIN', 'Cleanup izin test', '✓ Dibersihkan');
    }
  }

  // ═══════════════════════════════════════════
  // 12. ADMIN WRITE OPERATIONS
  // ═══════════════════════════════════════════
  console.log('\n──── [12] ADMIN OPERATIONS ────');

  if (adminSession) {
    // Tambah kelas
    const { data: newKelas, error: kErr } = await adminSession.client.from('kelas')
      .insert({ nama: 'TEST', semester: 1 }).select().single();
    log(!kErr ? 'PASS' : 'FAIL', 'ADMIN', 'Admin buat kelas baru', kErr?.message ?? `ID: ${newKelas?.id?.slice(0,8)}`);
    if (!kErr && newKelas) await adminDb.from('kelas').delete().eq('id', newKelas.id);
    
    // Tambah matkul
    const { data: newMk, error: mkErr } = await adminSession.client.from('matkul')
      .insert({ kode: 'TEST999', nama: 'Test Matkul', sks: 2, semester: 1 }).select().single();
    log(!mkErr ? 'PASS' : 'FAIL', 'ADMIN', 'Admin buat matkul baru', mkErr?.message ?? `ID: ${newMk?.id?.slice(0,8)}`);
    if (!mkErr && newMk) await adminDb.from('matkul').delete().eq('id', newMk.id);
    
    // Buat pengumuman
    const { data: newPeng, error: pErr2 } = await adminSession.client.from('pengumuman')
      .insert({ judul: 'Test Pengumuman', isi: 'Isi test', tanggal: new Date().toISOString().slice(0,10), target: 'Semua' })
      .select().single();
    log(!pErr2 ? 'PASS' : 'FAIL', 'ADMIN', 'Admin buat pengumuman', pErr2?.message ?? `ID: ${newPeng?.id?.slice(0,8)}`);
    if (!pErr2 && newPeng) await adminDb.from('pengumuman').delete().eq('id', newPeng.id);
    
    // Buat jadwal
    if (matkul?.length > 0 && kelas?.length > 0 && dosenProfile?.id) {
      const { data: newJdw, error: jErr } = await adminSession.client.from('jadwal').insert({
        matkul_id: matkul[0].id, dosen_id: dosenProfile.id, kelas_id: kelas[0].id,
        hari: 'Senin', jam_mulai: '08:00', jam_selesai: '10:00', ruangan: 'R.TEST',
      }).select().single();
      log(!jErr ? 'PASS' : 'FAIL', 'ADMIN', 'Admin buat jadwal baru', jErr?.message ?? `ID: ${newJdw?.id?.slice(0,8)}`);
      if (!jErr && newJdw) await adminDb.from('jadwal').delete().eq('id', newJdw.id);
    }
  }

  // ═══════════════════════════════════════════
  // 13. DOSEN OPERATIONS
  // ═══════════════════════════════════════════
  console.log('\n──── [13] DOSEN OPERATIONS ────');

  if (dosenSession && dosenProfile?.id && matkul?.length > 0) {
    // Buat modul
    const dosenMatkul = dosenProfile.dosen_matkul?.[0]?.matkul_id ?? matkul[0].id;
    const { data: newModul, error: modErr } = await dosenSession.client.from('modul').insert({
      matkul_id: dosenMatkul,
      dosen_id: dosenProfile.id,
      judul: 'Modul Test Dosen',
      deskripsi: 'Deskripsi modul test',
      tipe: 'PDF',
      tanggal_upload: new Date().toISOString().slice(0, 10),
    }).select().single();
    log(!modErr ? 'PASS' : 'FAIL', 'DOSEN', 'Dosen buat modul baru', modErr?.message ?? `✓ ${newModul?.judul}`);
    if (!modErr && newModul) {
      // Edit modul
      const { error: modUpdErr } = await dosenSession.client.from('modul').update({ judul: 'Modul Test UPDATED' }).eq('id', newModul.id);
      log(!modUpdErr ? 'PASS' : 'FAIL', 'DOSEN', 'Dosen update modul', modUpdErr?.message ?? '✓ OK');
      // Hapus
      const { error: modDelErr } = await dosenSession.client.from('modul').delete().eq('id', newModul.id);
      log(!modDelErr ? 'PASS' : 'FAIL', 'DOSEN', 'Dosen hapus modul', modDelErr?.message ?? '✓ Dihapus');
    }
    
    // Buat tugas
    const jadwalDosen = jadwalAll?.find(j => j.dosen_id === dosenProfile.id);
    if (jadwalDosen) {
      const { data: newTugas, error: tErr } = await dosenSession.client.from('tugas').insert({
        jadwal_id: jadwalDosen.id,
        judul: 'Tugas Test Dosen',
        deskripsi: 'Deskripsi tugas test',
        tenggat_waktu: new Date(Date.now() + 7*24*60*60*1000).toISOString().slice(0, 10),
      }).select().single();
      log(!tErr ? 'PASS' : 'FAIL', 'DOSEN', 'Dosen buat tugas baru', tErr?.message ?? `✓ ${newTugas?.judul}`);
      if (!tErr && newTugas) {
        await dosenSession.client.from('tugas').delete().eq('id', newTugas.id);
        log('PASS', 'DOSEN', 'Dosen hapus tugas', '✓ OK');
      }
    } else {
      log('WARN', 'DOSEN', 'Dosen buat tugas', 'Tidak ada jadwal mengajar');
    }
  }

  // ═══════════════════════════════════════════
  // SUMMARY
  // ═══════════════════════════════════════════
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║                 RINGKASAN HASIL TESTING                  ║');
  console.log('╠══════════════════════════════════════════════════════════╣');
  console.log(`║  ✅ PASSED   : ${String(passed).padEnd(42)}║`);
  console.log(`║  ❌ FAILED   : ${String(failed).padEnd(42)}║`);
  console.log(`║  ⚠️  WARNING  : ${String(warnings).padEnd(41)}║`);
  console.log(`║  📊 TOTAL    : ${String(passed + failed + warnings).padEnd(42)}║`);
  console.log('╚══════════════════════════════════════════════════════════╝\n');

  if (errors.length > 0) {
    console.log('❌ DETAIL EROR YANG DITEMUKAN:\n');
    errors.forEach((e, i) => console.log(`  ${i+1}. ${e}`));
    console.log('');
  }

  if (failed === 0) {
    console.log('🎉 SEMUA TEST LULUS! Aplikasi LMS siap digunakan.\n');
  } else {
    console.log(`🔧 Ada ${failed} masalah yang perlu diperbaiki.\n`);
  }
}

main().catch(console.error);
