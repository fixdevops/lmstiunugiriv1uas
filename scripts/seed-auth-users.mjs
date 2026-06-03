/**
 * Opsional: seed data awal + akun uji setelah migration (bukan dipakai aplikasi).
 *
 * Tambahkan ke .env:
 *   SUPABASE_SERVICE_ROLE_KEY=... (dari Dashboard → Settings → API)
 *
 * Jalankan: node scripts/seed-auth-users.mjs
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

function loadEnv() {
  const path = resolve(root, '.env');
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    const key = t.slice(0, i).trim();
    const val = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Set EXPO_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env');
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const KELAS = {
  k1: '11111111-1111-1111-1111-111111110001',
  k2: '11111111-1111-1111-1111-111111110002',
  k3: '11111111-1111-1111-1111-111111110003',
};
const MK = {
  mk1: '22222222-2222-2222-2222-222222220001',
  mk2: '22222222-2222-2222-2222-222222220002',
  mk3: '22222222-2222-2222-2222-222222220003',
  mk4: '22222222-2222-2222-2222-222222220004',
  mk5: '22222222-2222-2222-2222-222222220005',
};

const PASS = 'Lms12345!';

const users = [
  { email: 'admin@lms.ac.id', name: 'Administrator LMS', role: 'admin', nim_nip: 'ADM001' },
  {
    email: 'budi@lms.ac.id',
    name: 'Dr. Budi Santoso, M.Kom',
    role: 'dosen',
    nim_nip: '198001001',
    kelas_ids: [KELAS.k1, KELAS.k2],
    matkul_ids: [MK.mk1, MK.mk5],
  },
  {
    email: 'siti@lms.ac.id',
    name: 'Siti Rahayu, M.Sc',
    role: 'dosen',
    nim_nip: '198502002',
    kelas_ids: [KELAS.k2, KELAS.k3],
    matkul_ids: [MK.mk2],
  },
  {
    email: 'agus@lms.ac.id',
    name: 'Agus Wijaya, M.Ti',
    role: 'dosen',
    nim_nip: '197903003',
    kelas_ids: [KELAS.k1],
    matkul_ids: [MK.mk3],
  },
  {
    email: 'dewi@lms.ac.id',
    name: 'Dewi Lestari, Ph.D',
    role: 'dosen',
    nim_nip: '198204004',
    kelas_ids: [KELAS.k1, KELAS.k2, KELAS.k3],
    matkul_ids: [MK.mk4],
  },
  { email: 'andi@mhs.ac.id', name: 'Andi Pratama', role: 'mahasiswa', nim_nip: '2024001', kelas_id: KELAS.k1 },
  { email: 'rina@mhs.ac.id', name: 'Rina Wulandari', role: 'mahasiswa', nim_nip: '2024002', kelas_id: KELAS.k1 },
  { email: 'fajar@mhs.ac.id', name: 'Fajar Nugroho', role: 'mahasiswa', nim_nip: '2024003', kelas_id: KELAS.k1 },
  { email: 'maya@mhs.ac.id', name: 'Maya Sari', role: 'mahasiswa', nim_nip: '2024004', kelas_id: KELAS.k2 },
  { email: 'rendi@mhs.ac.id', name: 'Rendi Setiawan', role: 'mahasiswa', nim_nip: '2024005', kelas_id: KELAS.k2 },
  { email: 'putri@mhs.ac.id', name: 'Putri Handayani', role: 'mahasiswa', nim_nip: '2024006', kelas_id: KELAS.k3 },
  { email: 'dimas@mhs.ac.id', name: 'Dimas Prayoga', role: 'mahasiswa', nim_nip: '2024007', kelas_id: KELAS.k3 },
  { email: 'nisa@mhs.ac.id', name: 'Nisa Aulia', role: 'mahasiswa', nim_nip: '2024008', kelas_id: KELAS.k3 },
];

const ids = {};

async function ensureUser(u) {
  const { data: list } = await admin.auth.admin.listUsers();
  const existing = list?.users?.find((x) => x.email === u.email);
  if (existing) {
    ids[u.email] = existing.id;
    console.log('  exists:', u.email);
    return existing.id;
  }
  const { data, error } = await admin.auth.admin.createUser({
    email: u.email,
    password: PASS,
    email_confirm: true,
    user_metadata: {
      name: u.name,
      role: u.role,
      nim_nip: u.nim_nip,
      kelas_id: u.kelas_id ?? null,
    },
  });
  if (error) throw error;
  ids[u.email] = data.user.id;
  console.log('  created:', u.email);
  return data.user.id;
}

async function main() {
  console.log('Creating users...');
  for (const u of users) {
    await ensureUser(u);
  }

  const d1 = ids['budi@lms.ac.id'];
  const d2 = ids['siti@lms.ac.id'];
  const d3 = ids['agus@lms.ac.id'];
  const d4 = ids['dewi@lms.ac.id'];

  for (const u of users.filter((x) => x.role === 'dosen')) {
    const uid = ids[u.email];
    if (u.kelas_ids?.length) {
      await admin.from('dosen_kelas').upsert(
        u.kelas_ids.map((kelas_id) => ({ dosen_id: uid, kelas_id })),
        { onConflict: 'dosen_id,kelas_id' }
      );
    }
    if (u.matkul_ids?.length) {
      await admin.from('dosen_matkul').upsert(
        u.matkul_ids.map((matkul_id) => ({ dosen_id: uid, matkul_id })),
        { onConflict: 'dosen_id,matkul_id' }
      );
    }
  }

  console.log('Seeding jadwal...');
  const jadwal = [
    { matkul_id: MK.mk1, dosen_id: d1, kelas_id: KELAS.k1, hari: 'Senin', jam_mulai: '08:00', jam_selesai: '10:30', ruangan: 'Lab Komputer 1' },
    { matkul_id: MK.mk2, dosen_id: d2, kelas_id: KELAS.k1, hari: 'Selasa', jam_mulai: '10:00', jam_selesai: '12:30', ruangan: 'Ruang 301' },
    { matkul_id: MK.mk3, dosen_id: d3, kelas_id: KELAS.k1, hari: 'Rabu', jam_mulai: '08:00', jam_selesai: '10:30', ruangan: 'Lab Komputer 2' },
    { matkul_id: MK.mk4, dosen_id: d4, kelas_id: KELAS.k1, hari: 'Kamis', jam_mulai: '13:00', jam_selesai: '15:30', ruangan: 'Ruang 302' },
    { matkul_id: MK.mk5, dosen_id: d1, kelas_id: KELAS.k1, hari: 'Jumat', jam_mulai: '08:00', jam_selesai: '10:30', ruangan: 'Ruang 303' },
  ];

  const { data: jRows, error: jErr } = await admin.from('jadwal').upsert(jadwal, { onConflict: 'id' }).select();
  if (jErr) {
    const { data: existing } = await admin.from('jadwal').select('id, matkul_id, kelas_id');
    if (!existing?.length) {
      const { data: ins, error: insErr } = await admin.from('jadwal').insert(jadwal).select();
      if (insErr) throw insErr;
      globalThis.__jadwal = ins;
    } else {
      globalThis.__jadwal = existing;
    }
  } else {
    globalThis.__jadwal = jRows;
  }

  const jadwalList = globalThis.__jadwal ?? (await admin.from('jadwal').select('*')).data;

  if (jadwalList?.length) {
    const j1 = jadwalList.find((j) => j.matkul_id === MK.mk1 && j.kelas_id === KELAS.k1)?.id ?? jadwalList[0].id;
    const j2 = jadwalList.find((j) => j.matkul_id === MK.mk2)?.id ?? jadwalList[1]?.id;
    const j3 = jadwalList.find((j) => j.matkul_id === MK.mk3)?.id ?? jadwalList[2]?.id;
    const j4 = jadwalList.find((j) => j.matkul_id === MK.mk4)?.id ?? jadwalList[3]?.id;

    console.log('Seeding tugas & modul...');
    await admin.from('tugas').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await admin.from('tugas').insert([
      { jadwal_id: j1, judul: 'Tugas 1 - Membuat REST API', deskripsi: 'Buatlah REST API sederhana menggunakan Express.js dengan operasi CRUD.', tenggat_waktu: '2026-05-28' },
      { jadwal_id: j2, judul: 'UTS - Use Case Diagram', deskripsi: 'Buatlah Use Case Diagram untuk sistem reservasi hotel.', tenggat_waktu: '2026-05-25' },
      { jadwal_id: j3, judul: 'Praktikum 3 - Query Optimization', deskripsi: 'Kerjakan soal optimasi query pada database PostgreSQL.', tenggat_waktu: '2026-06-01' },
      { jadwal_id: j4, judul: 'Laporan Konfigurasi Router', deskripsi: 'Dokumentasikan langkah konfigurasi router pada Packet Tracer.', tenggat_waktu: '2026-06-05' },
    ]);

    await admin.from('modul').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await admin.from('modul').insert([
      { matkul_id: MK.mk1, dosen_id: d1, judul: 'Modul 1 - Pengantar Node.js', deskripsi: 'Dasar-dasar backend development', tipe: 'PDF', tanggal_upload: '2026-03-01' },
      { matkul_id: MK.mk1, dosen_id: d1, judul: 'Modul 2 - Express Framework', deskripsi: 'Membuat server dengan Express', tipe: 'PDF', tanggal_upload: '2026-03-08' },
      { matkul_id: MK.mk2, dosen_id: d2, judul: 'Slide UML Diagram', deskripsi: 'Pengenalan diagram UML', tipe: 'PPT', tanggal_upload: '2026-03-05' },
      { matkul_id: MK.mk3, dosen_id: d3, judul: 'Tutorial PostgreSQL', deskripsi: 'Video tutorial instalasi & query', tipe: 'Video', tanggal_upload: '2026-03-10' },
      { matkul_id: MK.mk4, dosen_id: d4, judul: 'Modul Jaringan Dasar', deskripsi: 'Topologi & protokol jaringan', tipe: 'PDF', tanggal_upload: '2026-03-12' },
      { matkul_id: MK.mk5, dosen_id: d1, judul: 'Pengantar Machine Learning', deskripsi: 'Konsep dasar AI & ML', tipe: 'PPT', tanggal_upload: '2026-03-15' },
    ]);
  }

  console.log('\n✅ Seed selesai. Login dengan password:', PASS);
  console.log('  Admin:    admin@lms.ac.id');
  console.log('  Dosen:    budi@lms.ac.id');
  console.log('  Mahasiswa: andi@mhs.ac.id');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
