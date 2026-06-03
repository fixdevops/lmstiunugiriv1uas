import { supabase } from '../lib/supabase';
import type { Jadwal } from '../types';

export async function fetchJadwal(filters?: {
  dosen_id?: string;
  kelas_id?: string;
  mahasiswa_kelas_id?: string;
}): Promise<Jadwal[]> {
  let q = supabase.from('jadwal').select('*');
  if (filters?.dosen_id) q = q.eq('dosen_id', filters.dosen_id);
  if (filters?.kelas_id) q = q.eq('kelas_id', filters.kelas_id);
  const { data, error } = await q.order('hari');
  if (error) throw error;
  let rows = data as Jadwal[];
  if (filters?.mahasiswa_kelas_id) {
    rows = rows.filter((j) => j.kelas_id === filters.mahasiswa_kelas_id);
  }
  return rows;
}

export async function createJadwal(input: Omit<Jadwal, 'id'>) {
  const { data, error } = await supabase.from('jadwal').insert(input).select().single();
  if (error) throw error;
  return data as Jadwal;
}

export async function updateJadwal(id: string, input: Partial<Omit<Jadwal, 'id'>>) {
  const { error } = await supabase.from('jadwal').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteJadwal(id: string) {
  const { error } = await supabase.from('jadwal').delete().eq('id', id);
  if (error) throw error;
}
