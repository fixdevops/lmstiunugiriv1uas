import { supabase } from '../lib/supabase';
import type { Pengumuman } from '../types/lms';

export async function fetchPengumuman(): Promise<Pengumuman[]> {
  const { data, error } = await supabase
    .from('pengumuman')
    .select('*')
    .order('tanggal', { ascending: false });
  if (error) throw error;
  return data as Pengumuman[];
}

/** Fetch pengumuman untuk mahasiswa tertentu:
 *  - target = 'Mahasiswa'
 *  - kelas_id = null (semua kelas) ATAU kelas_id = kelas mahasiswa
 */
export async function fetchPengumumanForMahasiswa(kelasId: string): Promise<Pengumuman[]> {
  const { data, error } = await supabase
    .from('pengumuman')
    .select('*')
    .eq('target', 'Mahasiswa')
    .or(`kelas_id.is.null,kelas_id.eq.${kelasId}`)
    .order('tanggal', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Pengumuman[];
}

export async function createPengumuman(input: Omit<Pengumuman, 'id'> & { kelas_id?: string | null }) {
  const { data, error } = await supabase.from('pengumuman').insert(input).select().single();
  if (error) throw error;
  return data as Pengumuman;
}

export async function updatePengumuman(id: string, input: Partial<Omit<Pengumuman, 'id'>> & { kelas_id?: string | null }) {
  const { error } = await supabase.from('pengumuman').update(input).eq('id', id);
  if (error) throw error;
}

export async function deletePengumuman(id: string) {
  const { error } = await supabase.from('pengumuman').delete().eq('id', id);
  if (error) throw error;
}

export async function markPengumumanAsRead(pengumumanId: string, userId: string) {
  const { data: current, error: fetchError } = await supabase
    .from('pengumuman')
    .select('dibaca_oleh')
    .eq('id', pengumumanId)
    .single();
  if (fetchError) throw fetchError;
  const currentReaders = current?.dibaca_oleh || [];
  if (!currentReaders.includes(userId)) {
    const { error: updateError } = await supabase
      .from('pengumuman')
      .update({ dibaca_oleh: [...currentReaders, userId] })
      .eq('id', pengumumanId);
    if (updateError) throw updateError;
  }
}

export async function fetchUnreadPengumumanCount(userId: string, kelasId?: string): Promise<number> {
  let query = supabase
    .from('pengumuman')
    .select('id, dibaca_oleh, kelas_id')
    .eq('target', 'Mahasiswa');

  // Jika ada kelasId, filter: kelas_id null (semua) ATAU kelas_id sesuai
  if (kelasId) {
    query = query.or(`kelas_id.is.null,kelas_id.eq.${kelasId}`);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).filter(
    (p) => !(p.dibaca_oleh || []).includes(userId)
  ).length;
}
