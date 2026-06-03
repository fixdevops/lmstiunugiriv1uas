import { supabase } from '../lib/supabase';
import type { Modul } from '../types/lms';

export async function fetchModul(filters?: { matkul_ids?: string[]; dosen_id?: string }): Promise<Modul[]> {
  let q = supabase.from('modul').select('*').order('tanggal_upload', { ascending: false });
  if (filters?.matkul_ids?.length) q = q.in('matkul_id', filters.matkul_ids);
  if (filters?.dosen_id) q = q.eq('dosen_id', filters.dosen_id);
  const { data, error } = await q;
  if (error) throw error;
  return data as Modul[];
}

/** Fetch modul yang dikirim ke kelas tertentu (untuk mahasiswa) */
export async function fetchModulByKelas(kelas_id: string): Promise<Modul[]> {
  const { data, error } = await supabase
    .from('modul')
    .select('*')
    .contains('kelas_ids', [kelas_id])
    .order('tanggal_upload', { ascending: false });
  if (error) throw error;
  return data as Modul[];
}

export async function createModul(input: Omit<Modul, 'id'>) {
  const { data, error } = await supabase.from('modul').insert(input).select().single();
  if (error) throw error;
  return data as Modul;
}

export async function updateModul(id: string, input: Partial<Omit<Modul, 'id'>>) {
  const { error } = await supabase.from('modul').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteModul(id: string) {
  // Hapus file dari storage jika ada
  const { data: modul } = await supabase.from('modul').select('file_url').eq('id', id).single();
  if (modul?.file_url) {
    const path = modul.file_url.split('/modul-files/')[1];
    if (path) await supabase.storage.from('modul-files').remove([path]);
  }
  const { error } = await supabase.from('modul').delete().eq('id', id);
  if (error) throw error;
}

/**
 * Upload file ke Supabase Storage bucket 'modul-files'.
 * Mengembalikan public URL dari file yang diupload.
 */
export async function uploadModulFile(
  uri: string,
  fileName: string,
  mimeType: string,
  dosenId: string
): Promise<string> {
  const ext = fileName.split('.').pop() ?? 'bin';
  const path = `${dosenId}/${Date.now()}_${fileName}`;

  // Baca file sebagai ArrayBuffer
  const response = await fetch(uri);
  const arrayBuffer = await response.arrayBuffer();

  const { error } = await supabase.storage
    .from('modul-files')
    .upload(path, arrayBuffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage.from('modul-files').getPublicUrl(path);
  return data.publicUrl;
}
