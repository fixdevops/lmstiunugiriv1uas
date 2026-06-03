-- Kolom tenggat_waktu sebelumnya DATE → jam selalu hilang saat simpan.
-- Ubah ke TIMESTAMPTZ agar jam deadline tersimpan.
ALTER TABLE public.tugas
  ALTER COLUMN tenggat_waktu TYPE TIMESTAMPTZ
  USING (
    (tenggat_waktu::text || ' 23:59:59+07:00')::timestamptz
  );

COMMENT ON COLUMN public.tugas.tenggat_waktu IS 'Batas waktu pengumpulan (timezone-aware)';
