-- Aktifkan Supabase Realtime untuk semua tabel LMS
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.kelas;
ALTER PUBLICATION supabase_realtime ADD TABLE public.matkul;
ALTER PUBLICATION supabase_realtime ADD TABLE public.jadwal;
ALTER PUBLICATION supabase_realtime ADD TABLE public.tugas;
ALTER PUBLICATION supabase_realtime ADD TABLE public.modul;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pengumuman;
ALTER PUBLICATION supabase_realtime ADD TABLE public.absensi;
ALTER PUBLICATION supabase_realtime ADD TABLE public.nilai;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pengajuan_izin;
ALTER PUBLICATION supabase_realtime ADD TABLE public.dosen_kelas;
ALTER PUBLICATION supabase_realtime ADD TABLE public.dosen_matkul;
