export interface Modul {
  id: string;
  matkul_id: string;
  dosen_id?: string | null;
  judul: string;
  deskripsi: string;
  tipe: 'PDF' | 'PPT' | 'Link';
  tanggal_upload: string;
  kelas_ids?: string[];
  file_url?: string | null;
  link_drive?: string | null;
}

export interface Pengumuman {
  id: string;
  judul: string;
  isi: string;
  tanggal: string;
  target: 'Semua' | 'Dosen' | 'Mahasiswa';
  kelas_id?: string | null; // null = semua kelas, string = kelas tertentu
  dibaca_oleh?: string[];
}

export interface AbsensiHistori {
  id: string;
  tanggal: string;
  status: string;
  matkul_nama?: string;
  hari?: string;
}
