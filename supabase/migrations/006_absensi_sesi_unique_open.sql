-- Hanya boleh satu sesi TERBUKA per jadwal per hari; boleh buka lagi setelah tutup (baris sama di-update)
ALTER TABLE public.absensi_sesi
  DROP CONSTRAINT IF EXISTS absensi_sesi_jadwal_id_tanggal_key;

ALTER TABLE public.absensi_sesi
  DROP CONSTRAINT IF EXISTS absensi_sesi_jadwal_is_tanggal_key;

CREATE UNIQUE INDEX IF NOT EXISTS absensi_sesi_one_open_per_jadwal_tanggal
  ON public.absensi_sesi (jadwal_id, tanggal)
  WHERE (is_open = true);
