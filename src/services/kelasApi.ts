import { supabase } from '../lib/supabase';
import type { Kelas } from '../types';

export async function fetchKelas(): Promise<Kelas[]> {
  const { data, error } = await supabase.from('kelas').select('*').order('nama');
  if (error) throw error;
  return data as Kelas[];
}

export async function createKelas(input: Omit<Kelas, 'id'>) {
  const { data: existing } = await supabase
    .from('kelas')
    .select('id')
    .eq('nama', input.nama)
    .maybeSingle();

  if (existing) {
    throw new Error(`Kelas dengan nama "${input.nama}" sudah ada!`);
  }

  const { data, error } = await supabase.from('kelas').insert(input).select().single();
  if (error) throw error;
  return data as Kelas;
}

export async function updateKelas(id: string, input: Partial<Omit<Kelas, 'id'>>) {
  if (input.nama) {
    const { data: existing } = await supabase
      .from('kelas')
      .select('id')
      .eq('nama', input.nama)
      .neq('id', id)
      .maybeSingle();

    if (existing) {
      throw new Error(`Kelas dengan nama "${input.nama}" sudah ada!`);
    }
  }

  const { error } = await supabase.from('kelas').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteKelas(id: string) {
  const { error } = await supabase.from('kelas').delete().eq('id', id);
  if (error) throw error;
}
