import { supabase } from '../lib/supabase';

export async function fetchNilai(matkulId: string): Promise<Record<string, number>> {
  const { data, error } = await supabase.from('nilai').select('mahasiswa_id, nilai').eq('matkul_id', matkulId);
  if (error) throw error;
  const map: Record<string, number> = {};
  (data ?? []).forEach((r) => {
    if (r.nilai != null) map[r.mahasiswa_id] = r.nilai;
  });
  return map;
}

export async function upsertNilai(
  mahasiswaId: string,
  matkulId: string,
  dosenId: string,
  nilai: number
) {
  const { error } = await supabase.from('nilai').upsert(
    { mahasiswa_id: mahasiswaId, matkul_id: matkulId, dosen_id: dosenId, nilai },
    { onConflict: 'mahasiswa_id,matkul_id' }
  );
  if (error) throw error;
}
