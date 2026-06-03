-- Pengumpulan tugas mahasiswa
CREATE TABLE public.pengumpulan_tugas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tugas_id UUID NOT NULL REFERENCES public.tugas(id) ON DELETE CASCADE,
  mahasiswa_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  catatan TEXT,
  file_nama TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tugas_id, mahasiswa_id)
);

ALTER TABLE public.pengumpulan_tugas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth_read_pengumpulan_tugas" ON public.pengumpulan_tugas
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "mhs_pengumpulan_tugas" ON public.pengumpulan_tugas
  FOR ALL TO authenticated
  USING (mahasiswa_id = auth.uid() AND public.current_user_role() = 'mahasiswa')
  WITH CHECK (mahasiswa_id = auth.uid() AND public.current_user_role() = 'mahasiswa');

CREATE POLICY "dosen_read_pengumpulan_tugas" ON public.pengumpulan_tugas
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() = 'dosen'
    AND EXISTS (
      SELECT 1 FROM public.tugas t
      JOIN public.jadwal j ON j.id = t.jadwal_id
      WHERE t.id = tugas_id AND j.dosen_id = auth.uid()
    )
  );

CREATE POLICY "admin_all_pengumpulan_tugas" ON public.pengumpulan_tugas
  FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

ALTER PUBLICATION supabase_realtime ADD TABLE public.pengumpulan_tugas;
