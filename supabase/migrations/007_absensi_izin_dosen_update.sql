-- Izin/hadir tidak tertimpa alfa; dosen boleh update absensi
ALTER TABLE public.absensi
  ADD COLUMN IF NOT EXISTS sesi_id UUID REFERENCES public.absensi_sesi(id) ON DELETE SET NULL;

DROP POLICY IF EXISTS "dosen_absensi_update" ON public.absensi;
CREATE POLICY "dosen_absensi_update" ON public.absensi
  FOR UPDATE TO authenticated
  USING (
    public.current_user_role() = 'dosen'
    AND EXISTS (
      SELECT 1 FROM public.jadwal j
      WHERE j.id = jadwal_id AND j.dosen_id = auth.uid()
    )
  )
  WITH CHECK (
    public.current_user_role() = 'dosen'
    AND EXISTS (
      SELECT 1 FROM public.jadwal j
      WHERE j.id = jadwal_id AND j.dosen_id = auth.uid()
    )
  );
