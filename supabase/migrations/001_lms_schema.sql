-- LMS TI UGM — schema + RLS + seed referensi
-- Jalankan di Supabase Dashboard → SQL Editor, lalu: node scripts/seed-auth-users.mjs

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Tabel referensi ─────────────────────────────────────────────
CREATE TABLE public.kelas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama TEXT NOT NULL,
  semester INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.matkul (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode TEXT NOT NULL UNIQUE,
  nama TEXT NOT NULL,
  sks INT NOT NULL,
  semester INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'dosen', 'mahasiswa')),
  nim_nip TEXT,
  kelas_id UUID REFERENCES public.kelas(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.dosen_kelas (
  dosen_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kelas_id UUID NOT NULL REFERENCES public.kelas(id) ON DELETE CASCADE,
  PRIMARY KEY (dosen_id, kelas_id)
);

CREATE TABLE public.dosen_matkul (
  dosen_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  matkul_id UUID NOT NULL REFERENCES public.matkul(id) ON DELETE CASCADE,
  PRIMARY KEY (dosen_id, matkul_id)
);

CREATE TABLE public.jadwal (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matkul_id UUID NOT NULL REFERENCES public.matkul(id) ON DELETE CASCADE,
  dosen_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kelas_id UUID NOT NULL REFERENCES public.kelas(id) ON DELETE CASCADE,
  hari TEXT NOT NULL,
  jam_mulai TEXT NOT NULL,
  jam_selesai TEXT NOT NULL,
  ruangan TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.tugas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  jadwal_id UUID NOT NULL REFERENCES public.jadwal(id) ON DELETE CASCADE,
  judul TEXT NOT NULL,
  deskripsi TEXT NOT NULL,
  tenggat_waktu DATE NOT NULL,
  file_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.modul (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matkul_id UUID NOT NULL REFERENCES public.matkul(id) ON DELETE CASCADE,
  dosen_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  judul TEXT NOT NULL,
  deskripsi TEXT NOT NULL,
  tipe TEXT NOT NULL CHECK (tipe IN ('PDF', 'PPT', 'Video')),
  tanggal_upload DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.pengumuman (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul TEXT NOT NULL,
  isi TEXT NOT NULL,
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  target TEXT NOT NULL CHECK (target IN ('Semua', 'Dosen', 'Mahasiswa')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.absensi_sesi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  jadwal_id UUID NOT NULL REFERENCES public.jadwal(id) ON DELETE CASCADE,
  dosen_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  is_open BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (jadwal_id, tanggal)
);

CREATE TABLE public.absensi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  jadwal_id UUID NOT NULL REFERENCES public.jadwal(id) ON DELETE CASCADE,
  mahasiswa_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL CHECK (status IN ('hadir', 'izin', 'sakit', 'alfa')),
  waktu_checkin TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (jadwal_id, mahasiswa_id, tanggal)
);

CREATE TABLE public.nilai (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mahasiswa_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  matkul_id UUID NOT NULL REFERENCES public.matkul(id) ON DELETE CASCADE,
  dosen_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  nilai INT CHECK (nilai >= 0 AND nilai <= 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (mahasiswa_id, matkul_id)
);

CREATE TABLE public.pengajuan_izin (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mahasiswa_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  jadwal_id UUID REFERENCES public.jadwal(id) ON DELETE SET NULL,
  jenis TEXT NOT NULL CHECK (jenis IN ('izin', 'sakit')),
  alasan TEXT,
  tanggal_mulai DATE,
  tanggal_selesai DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'disetujui', 'ditolak')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Trigger profil dari auth ──────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, role, nim_nip, kelas_id)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'mahasiswa'),
    NEW.raw_user_meta_data->>'nim_nip',
    NULLIF(NEW.raw_user_meta_data->>'kelas_id', '')::uuid
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER nilai_updated_at
  BEFORE UPDATE ON public.nilai
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Helper RLS ────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin');
$$;

-- ── RLS ───────────────────────────────────────────────────────────
ALTER TABLE public.kelas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matkul ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dosen_kelas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dosen_matkul ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jadwal ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tugas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modul ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengumuman ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.absensi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.absensi_sesi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nilai ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengajuan_izin ENABLE ROW LEVEL SECURITY;

-- Baca: semua user terautentikasi
CREATE POLICY "auth_read_kelas" ON public.kelas FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_matkul" ON public.matkul FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_jadwal" ON public.jadwal FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_tugas" ON public.tugas FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_modul" ON public.modul FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_dosen_kelas" ON public.dosen_kelas FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_dosen_matkul" ON public.dosen_matkul FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_absensi" ON public.absensi FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_absensi_sesi" ON public.absensi_sesi FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_nilai" ON public.nilai FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_pengajuan_izin" ON public.pengajuan_izin FOR SELECT TO authenticated USING (true);

CREATE POLICY "pengumuman_read" ON public.pengumuman FOR SELECT TO authenticated
  USING (
    public.is_admin()
    OR target = 'Semua'
    OR (target = 'Dosen' AND public.current_user_role() = 'dosen')
    OR (target = 'Mahasiswa' AND public.current_user_role() = 'mahasiswa')
  );

-- Admin: full write
CREATE POLICY "admin_all_kelas" ON public.kelas FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "admin_all_matkul" ON public.matkul FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "admin_all_profiles" ON public.profiles FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "admin_all_dosen_kelas" ON public.dosen_kelas FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "admin_all_dosen_matkul" ON public.dosen_matkul FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "admin_all_jadwal" ON public.jadwal FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "admin_all_pengumuman" ON public.pengumuman FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Profil: update sendiri
CREATE POLICY "profile_update_self" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- Dosen: modul, absensi, nilai, tugas
CREATE POLICY "dosen_modul" ON public.modul FOR ALL TO authenticated
  USING (public.current_user_role() = 'dosen' AND dosen_id = auth.uid())
  WITH CHECK (public.current_user_role() = 'dosen' AND dosen_id = auth.uid());

CREATE POLICY "dosen_tugas" ON public.tugas FOR ALL TO authenticated
  USING (
    public.current_user_role() = 'dosen'
    AND EXISTS (SELECT 1 FROM public.jadwal j WHERE j.id = jadwal_id AND j.dosen_id = auth.uid())
  )
  WITH CHECK (
    public.current_user_role() = 'dosen'
    AND EXISTS (SELECT 1 FROM public.jadwal j WHERE j.id = jadwal_id AND j.dosen_id = auth.uid())
  );

CREATE POLICY "dosen_absensi_sesi" ON public.absensi_sesi FOR ALL TO authenticated
  USING (dosen_id = auth.uid()) WITH CHECK (dosen_id = auth.uid());

CREATE POLICY "dosen_absensi_write" ON public.absensi FOR INSERT TO authenticated
  WITH CHECK (
    public.current_user_role() IN ('dosen', 'mahasiswa')
  );

CREATE POLICY "dosen_nilai" ON public.nilai FOR ALL TO authenticated
  USING (dosen_id = auth.uid() OR public.is_admin())
  WITH CHECK (dosen_id = auth.uid() OR public.is_admin());

-- Mahasiswa: absen sendiri & izin
CREATE POLICY "mhs_absensi_self" ON public.absensi FOR INSERT TO authenticated
  WITH CHECK (mahasiswa_id = auth.uid() AND public.current_user_role() = 'mahasiswa');

CREATE POLICY "mhs_pengajuan_izin" ON public.pengajuan_izin FOR ALL TO authenticated
  USING (mahasiswa_id = auth.uid()) WITH CHECK (mahasiswa_id = auth.uid());

-- Admin tugas (CRUD)
CREATE POLICY "admin_tugas" ON public.tugas FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ── Seed referensi (kelas, matkul, pengumuman) ────────────────────
INSERT INTO public.kelas (id, nama, semester) VALUES
  ('11111111-1111-1111-1111-111111110001', '4A', 4),
  ('11111111-1111-1111-1111-111111110002', '4B', 4),
  ('11111111-1111-1111-1111-111111110003', '4C', 4);

INSERT INTO public.matkul (id, kode, nama, sks, semester) VALUES
  ('22222222-2222-2222-2222-222222220001', 'IF401', 'Pemrograman Web Lanjut', 3, 4),
  ('22222222-2222-2222-2222-222222220002', 'IF402', 'Rekayasa Perangkat Lunak', 3, 4),
  ('22222222-2222-2222-2222-222222220003', 'IF403', 'Basis Data Lanjut', 3, 4),
  ('22222222-2222-2222-2222-222222220004', 'IF404', 'Jaringan Komputer', 3, 4),
  ('22222222-2222-2222-2222-222222220005', 'IF405', 'Kecerdasan Buatan', 3, 4);

INSERT INTO public.pengumuman (judul, isi, tanggal, target) VALUES
  ('Libur Idul Fitri & Cuti Bersama', 'Perkuliahan diliburkan pada tanggal 28 Maret - 7 April 2026.', '2026-03-20', 'Semua'),
  ('Batas Pembayaran UKT Semester Genap', 'Mahasiswa wajib melunasi UKT sebelum 15 Mei 2026.', '2026-04-01', 'Mahasiswa'),
  ('Rapat Dosen Jurusan', 'Seluruh dosen dihimbau hadir pada rapat jurusan 10 Juni 2026.', '2026-05-15', 'Dosen');
