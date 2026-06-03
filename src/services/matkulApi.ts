import { supabase } from '../lib/supabase';
import type { Matkul } from '../types';

export async function fetchMatkul(): Promise<Matkul[]> {
  const { data, error } = await supabase.from('matkul').select('*').order('kode');
  if (error) throw error;
  return data as Matkul[];
}

export async function createMatkul(input: Omit<Matkul, 'id'>) {
  const { data, error } = await supabase.from('matkul').insert(input).select().single();
  if (error) throw error;
  return data as Matkul;
}

export async function updateMatkul(id: string, input: Partial<Omit<Matkul, 'id'>>) {
  const { error } = await supabase.from('matkul').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteMatkul(id: string) {
  const { error } = await supabase.from('matkul').delete().eq('id', id);
  if (error) throw error;
}

export async function countMatkulInSemester(semester: number): Promise<number> {
  const { count, error } = await supabase
    .from('matkul')
    .select('*', { count: 'exact', head: true })
    .eq('semester', semester);
  if (error) throw error;
  return count ?? 0;
}

export async function getMaxMatkulCodeInSemester(semester: number): Promise<string | null> {
  const { data, error } = await supabase
    .from('matkul')
    .select('kode')
    .eq('semester', semester)
    .order('kode', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data?.kode ?? null;
}

export async function generateNextMatkulCode(semester: number): Promise<string> {
  try {
    const maxCode = await getMaxMatkulCodeInSemester(semester);
    let nextNum = 1;
    if (maxCode) {
      const match = maxCode.match(/\d+$/);
      if (match) {
        const currentNum = parseInt(match[0], 10);
        nextNum = (currentNum % 100) + 1;
      }
    }
    const padNum = nextNum < 10 ? `0${nextNum}` : `${nextNum}`;
    return `IF${semester}${padNum}`;
  } catch {
    return '';
  }
}
