export type Role = 'admin' | 'dosen' | 'mahasiswa';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  nim_nip?: string;
  kelas_id?: string;
  kelas_ids?: string[]; // Untuk dosen yang mengajar beberapa kelas sekaligus
  matkul_ids?: string[]; // Untuk dosen yang mengampu beberapa mata kuliah sekaligus
}

export interface Matkul {
  id: string;
  kode: string;
  nama: string;
  sks: number;
  semester: number;
}

export interface Kelas {
  id: string;
  nama: string; // e.g., '4A', '4B', '4C'
  semester: number;
}

export interface Jadwal {
  id: string;
  matkul_id: string;
  dosen_id: string;
  kelas_id: string;
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
  ruangan: string;
}

export interface Absen {
  id: string;
  jadwal_id: string;
  mahasiswa_id: string;
  tanggal: string;
  status: 'hadir' | 'izin' | 'sakit' | 'alfa';
  waktu_checkin?: string;
}

export interface Tugas {
  id: string;
  jadwal_id: string;
  judul: string;
  deskripsi: string;
  tenggat_waktu: string;
  file_url?: string;
}
