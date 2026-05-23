// ============================================
// Mock Data untuk LMS App
// Data statis ini digunakan untuk simulasi UI
// ============================================

import { User, Matkul, Kelas, Jadwal, Absen, Tugas } from '../types';

// === DATA DOSEN ===
export const mockDosen: User[] = [
  { id: 'd1', email: 'budi@lms.ac.id', name: 'Dr. Budi Santoso, M.Kom', role: 'dosen', nim_nip: '198001001', kelas_ids: ['k1', 'k2'], matkul_ids: ['mk1', 'mk5'] },
  { id: 'd2', email: 'siti@lms.ac.id', name: 'Siti Rahayu, M.Sc', role: 'dosen', nim_nip: '198502002', kelas_ids: ['k2', 'k3'], matkul_ids: ['mk2'] },
  { id: 'd3', email: 'agus@lms.ac.id', name: 'Agus Wijaya, M.Ti', role: 'dosen', nim_nip: '197903003', kelas_ids: ['k1'], matkul_ids: ['mk3'] },
  { id: 'd4', email: 'dewi@lms.ac.id', name: 'Dewi Lestari, Ph.D', role: 'dosen', nim_nip: '198204004', kelas_ids: ['k1', 'k2', 'k3'], matkul_ids: ['mk4'] },
];

// === DATA MAHASISWA ===
export const mockMahasiswa: User[] = [
  { id: 'm1', email: 'andi@mhs.ac.id', name: 'Andi Pratama', role: 'mahasiswa', nim_nip: '2024001', kelas_id: 'k1' },
  { id: 'm2', email: 'rina@mhs.ac.id', name: 'Rina Wulandari', role: 'mahasiswa', nim_nip: '2024002', kelas_id: 'k1' },
  { id: 'm3', email: 'fajar@mhs.ac.id', name: 'Fajar Nugroho', role: 'mahasiswa', nim_nip: '2024003', kelas_id: 'k1' },
  { id: 'm4', email: 'maya@mhs.ac.id', name: 'Maya Sari', role: 'mahasiswa', nim_nip: '2024004', kelas_id: 'k2' },
  { id: 'm5', email: 'rendi@mhs.ac.id', name: 'Rendi Setiawan', role: 'mahasiswa', nim_nip: '2024005', kelas_id: 'k2' },
  { id: 'm6', email: 'putri@mhs.ac.id', name: 'Putri Handayani', role: 'mahasiswa', nim_nip: '2024006', kelas_id: 'k3' },
  { id: 'm7', email: 'dimas@mhs.ac.id', name: 'Dimas Prayoga', role: 'mahasiswa', nim_nip: '2024007', kelas_id: 'k3' },
  { id: 'm8', email: 'nisa@mhs.ac.id', name: 'Nisa Aulia', role: 'mahasiswa', nim_nip: '2024008', kelas_id: 'k3' },
];

// === DATA KELAS ===
export const mockKelas: Kelas[] = [
  { id: 'k1', nama: '4A', semester: 4 },
  { id: 'k2', nama: '4B', semester: 4 },
  { id: 'k3', nama: '4C', semester: 4 },
];

// === DATA MATA KULIAH ===
export const mockMatkul: Matkul[] = [
  { id: 'mk1', kode: 'IF401', nama: 'Pemrograman Web Lanjut', sks: 3, semester: 4 },
  { id: 'mk2', kode: 'IF402', nama: 'Rekayasa Perangkat Lunak', sks: 3, semester: 4 },
  { id: 'mk3', kode: 'IF403', nama: 'Basis Data Lanjut', sks: 3, semester: 4 },
  { id: 'mk4', kode: 'IF404', nama: 'Jaringan Komputer', sks: 3, semester: 4 },
  { id: 'mk5', kode: 'IF405', nama: 'Kecerdasan Buatan', sks: 3, semester: 4 },
];

// === DATA JADWAL ===
export const mockJadwal: Jadwal[] = [
  { id: 'j1', matkul_id: 'mk1', dosen_id: 'd1', kelas_id: 'k1', hari: 'Senin', jam_mulai: '08:00', jam_selesai: '10:30', ruangan: 'Lab Komputer 1' },
  { id: 'j2', matkul_id: 'mk2', dosen_id: 'd2', kelas_id: 'k1', hari: 'Selasa', jam_mulai: '10:00', jam_selesai: '12:30', ruangan: 'Ruang 301' },
  { id: 'j3', matkul_id: 'mk3', dosen_id: 'd3', kelas_id: 'k1', hari: 'Rabu', jam_mulai: '08:00', jam_selesai: '10:30', ruangan: 'Lab Komputer 2' },
  { id: 'j4', matkul_id: 'mk4', dosen_id: 'd4', kelas_id: 'k1', hari: 'Kamis', jam_mulai: '13:00', jam_selesai: '15:30', ruangan: 'Ruang 302' },
  { id: 'j5', matkul_id: 'mk5', dosen_id: 'd1', kelas_id: 'k1', hari: 'Jumat', jam_mulai: '08:00', jam_selesai: '10:30', ruangan: 'Ruang 303' },
];

// === DATA TUGAS ===
export const mockTugas: Tugas[] = [
  { id: 't1', jadwal_id: 'j1', judul: 'Tugas 1 - Membuat REST API', deskripsi: 'Buatlah REST API sederhana menggunakan Express.js dengan operasi CRUD.', tenggat_waktu: '2026-05-28' },
  { id: 't2', jadwal_id: 'j2', judul: 'UTS - Use Case Diagram', deskripsi: 'Buatlah Use Case Diagram untuk sistem reservasi hotel.', tenggat_waktu: '2026-05-25' },
  { id: 't3', jadwal_id: 'j3', judul: 'Praktikum 3 - Query Optimization', deskripsi: 'Kerjakan soal optimasi query pada database PostgreSQL.', tenggat_waktu: '2026-06-01' },
  { id: 't4', jadwal_id: 'j4', judul: 'Laporan Konfigurasi Router', deskripsi: 'Dokumentasikan langkah konfigurasi router pada Packet Tracer.', tenggat_waktu: '2026-06-05' },
];

// === DATA MODUL / MATERI ===
export interface Modul {
  id: string;
  matkul_id: string;
  judul: string;
  deskripsi: string;
  tipe: 'PDF' | 'PPT' | 'Video';
  tanggal_upload: string;
}

export const mockModul: Modul[] = [
  { id: 'mod1', matkul_id: 'mk1', judul: 'Modul 1 - Pengantar Node.js', deskripsi: 'Dasar-dasar backend development', tipe: 'PDF', tanggal_upload: '2026-03-01' },
  { id: 'mod2', matkul_id: 'mk1', judul: 'Modul 2 - Express Framework', deskripsi: 'Membuat server dengan Express', tipe: 'PDF', tanggal_upload: '2026-03-08' },
  { id: 'mod3', matkul_id: 'mk2', judul: 'Slide UML Diagram', deskripsi: 'Pengenalan diagram UML', tipe: 'PPT', tanggal_upload: '2026-03-05' },
  { id: 'mod4', matkul_id: 'mk3', judul: 'Tutorial PostgreSQL', deskripsi: 'Video tutorial instalasi & query', tipe: 'Video', tanggal_upload: '2026-03-10' },
  { id: 'mod5', matkul_id: 'mk4', judul: 'Modul Jaringan Dasar', deskripsi: 'Topologi & protokol jaringan', tipe: 'PDF', tanggal_upload: '2026-03-12' },
  { id: 'mod6', matkul_id: 'mk5', judul: 'Pengantar Machine Learning', deskripsi: 'Konsep dasar AI & ML', tipe: 'PPT', tanggal_upload: '2026-03-15' },
];

// === DATA PENGUMUMAN ===
export interface Pengumuman {
  id: string;
  judul: string;
  isi: string;
  tanggal: string;
  target: 'Semua' | 'Dosen' | 'Mahasiswa';
}

export const mockPengumuman: Pengumuman[] = [
  { id: 'p1', judul: 'Libur Idul Fitri & Cuti Bersama', isi: 'Perkuliahan diliburkan pada tanggal 28 Maret - 7 April 2026.', tanggal: '2026-03-20', target: 'Semua' },
  { id: 'p2', judul: 'Batas Pembayaran UKT Semester Genap', isi: 'Mahasiswa wajib melunasi UKT sebelum 15 Mei 2026.', tanggal: '2026-04-01', target: 'Mahasiswa' },
  { id: 'p3', judul: 'Rapat Dosen Jurusan', isi: 'Seluruh dosen dihimbau hadir pada rapat jurusan 10 Juni 2026.', tanggal: '2026-05-15', target: 'Dosen' },
];

// === HELPER FUNCTIONS ===
export const getMatkulById = (id: string) => mockMatkul.find(m => m.id === id);
export const getDosenById = (id: string) => mockDosen.find(d => d.id === id);
export const getKelasById = (id: string) => mockKelas.find(k => k.id === id);
