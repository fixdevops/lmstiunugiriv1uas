-- QR absensi v2: payload aplikasi = LMS|YYYY-MM-DD|TOKEN (tanggal sesi di dalam QR)
COMMENT ON COLUMN public.absensi_sesi.tanggal IS 'Tanggal sesi absensi; ditampilkan di QR dosen dan divalidasi saat scan mahasiswa';
COMMENT ON COLUMN public.absensi_sesi.qr_token IS 'Token 8 karakter; digabung dengan tanggal dalam payload QR';
