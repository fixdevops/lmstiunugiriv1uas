import { supabase } from '../lib/supabase';
import { Platform } from 'react-native';

export interface Banner {
  id: string;
  judul: string | null;
  gambar_url: string;
  urutan: number;
  aktif: boolean;
  created_at: string;
}

export async function fetchBannerAktif(): Promise<Banner[]> {
  const { data, error } = await supabase
    .from('banner')
    .select('*')
    .eq('aktif', true)
    .order('urutan', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Banner[];
}

export async function fetchAllBanner(): Promise<Banner[]> {
  const { data, error } = await supabase
    .from('banner')
    .select('*')
    .order('urutan', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Banner[];
}

export async function createBanner(params: {
  judul?: string;
  gambar_url: string;
  urutan?: number;
}): Promise<Banner> {
  const { data, error } = await supabase
    .from('banner')
    .insert({ ...params, aktif: true })
    .select()
    .single();
  if (error) throw error;
  return data as Banner;
}

export async function updateBanner(id: string, patch: Partial<Banner>): Promise<void> {
  const { error } = await supabase.from('banner').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteBanner(id: string): Promise<void> {
  const { error } = await supabase.from('banner').delete().eq('id', id);
  if (error) throw error;
}

/** Upload gambar banner ke Supabase Storage */
export async function uploadBannerImage(params: {
  fileUri: string;
  fileName: string;
  mimeType: string;
}): Promise<string> {
  const { fileUri, fileName, mimeType } = params;
  const ext = fileName.split('.').pop()?.toLowerCase() ?? 'jpg';
  const storagePath = `banner_${Date.now()}.${ext}`;

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData?.session?.access_token;
  if (!accessToken) throw new Error('Tidak ada sesi login aktif.');

  const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
  const uploadUrl = `${SUPABASE_URL}/storage/v1/object/banners/${storagePath}`;

  let body: BodyInit;
  if (Platform.OS === 'web') {
    const blobResponse = await fetch(fileUri);
    body = await blobResponse.blob();
  } else {
    const formData = new FormData();
    formData.append('file', { uri: fileUri, name: `banner.${ext}`, type: mimeType } as any);
    body = formData;
  }

  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'x-upsert': 'true',
      ...(Platform.OS === 'web' ? { 'Content-Type': mimeType } : {}),
    },
    body,
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Upload gagal (${response.status}): ${errText}`);
  }

  const { data } = supabase.storage.from('banners').getPublicUrl(storagePath);
  return data.publicUrl;
}
