export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      kelas: {
        Row: { id: string; nama: string; semester: number; created_at: string };
        Insert: { id?: string; nama: string; semester: number; created_at?: string };
        Update: Partial<Database['public']['Tables']['kelas']['Insert']>;
      };
      matkul: {
        Row: { id: string; kode: string; nama: string; sks: number; semester: number; created_at: string };
        Insert: { id?: string; kode: string; nama: string; sks: number; semester: number; created_at?: string };
        Update: Partial<Database['public']['Tables']['matkul']['Insert']>;
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          name: string;
          role: 'admin' | 'dosen' | 'mahasiswa';
          nim_nip: string | null;
          kelas_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          role: 'admin' | 'dosen' | 'mahasiswa';
          nim_nip?: string | null;
          kelas_id?: string | null;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      jadwal: {
        Row: {
          id: string;
          matkul_id: string;
          dosen_id: string;
          kelas_id: string;
          hari: string;
          jam_mulai: string;
          jam_selesai: string;
          ruangan: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['jadwal']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['jadwal']['Insert']>;
      };
      tugas: {
        Row: {
          id: string;
          jadwal_id: string;
          judul: string;
          deskripsi: string;
          tenggat_waktu: string;
          file_url: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['tugas']['Row'], 'id' | 'created_at'> & {
          id?: string;
        };
        Update: Partial<Database['public']['Tables']['tugas']['Insert']>;
      };
      modul: {
        Row: {
          id: string;
          matkul_id: string;
          dosen_id: string | null;
          judul: string;
          deskripsi: string;
          tipe: 'PDF' | 'PPT' | 'Video';
          tanggal_upload: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['modul']['Row'], 'id' | 'created_at'> & { id?: string };
        Update: Partial<Database['public']['Tables']['modul']['Insert']>;
      };
      pengumuman: {
        Row: {
          id: string;
          judul: string;
          isi: string;
          tanggal: string;
          target: 'Semua' | 'Dosen' | 'Mahasiswa';
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['pengumuman']['Row'], 'id' | 'created_at'> & { id?: string };
        Update: Partial<Database['public']['Tables']['pengumuman']['Insert']>;
      };
      absensi: {
        Row: {
          id: string;
          jadwal_id: string;
          mahasiswa_id: string;
          tanggal: string;
          status: 'hadir' | 'izin' | 'sakit' | 'alfa';
          waktu_checkin: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['absensi']['Row'], 'id' | 'created_at'> & { id?: string };
        Update: Partial<Database['public']['Tables']['absensi']['Insert']>;
      };
      nilai: {
        Row: {
          id: string;
          mahasiswa_id: string;
          matkul_id: string;
          dosen_id: string | null;
          nilai: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['nilai']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
        };
        Update: Partial<Database['public']['Tables']['nilai']['Insert']>;
      };
      pengajuan_izin: {
        Row: {
          id: string;
          mahasiswa_id: string;
          jadwal_id: string | null;
          jenis: 'izin' | 'sakit';
          alasan: string | null;
          tanggal_mulai: string | null;
          tanggal_selesai: string | null;
          status: 'pending' | 'disetujui' | 'ditolak';
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['pengajuan_izin']['Row'], 'id' | 'created_at'> & { id?: string };
        Update: Partial<Database['public']['Tables']['pengajuan_izin']['Insert']>;
      };
    };
  };
};
