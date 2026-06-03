import { supabase } from '../lib/supabase';
import { Platform } from 'react-native';
import type { User, Role } from '../types';

export type ProfileRow = {
  id: string;
  email: string;
  name: string;
  role: Role;
  nim_nip: string | null;
  kelas_id: string | null;
  avatar_url: string | null;
  dosen_kelas?: { kelas_id: string }[];
  dosen_matkul?: { matkul_id: string }[];
};

export function mapProfile(row: ProfileRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    nim_nip: row.nim_nip ?? undefined,
    kelas_id: row.kelas_id ?? undefined,
    kelas_ids: row.dosen_kelas?.map((k) => k.kelas_id) ?? [],
    matkul_ids: row.dosen_matkul?.map((m) => m.matkul_id) ?? [],
    avatar_url: row.avatar_url ?? null,
  };
}

export const profileSelect = `
  id, email, name, role, nim_nip, kelas_id, avatar_url,
  dosen_kelas ( kelas_id ),
  dosen_matkul ( matkul_id )
`;

export async function fetchProfileById(id: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(profileSelect)
    .eq('id', id)
    .single();
  if (error || !data) return null;
  return mapProfile(data as ProfileRow);
}

export async function fetchProfilesByRole(role: Role): Promise<User[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select(profileSelect)
    .eq('role', role)
    .order('name');
  if (error) throw error;
  return (data as ProfileRow[]).map(mapProfile);
}

export async function updateProfile(
  id: string,
  patch: { name?: string; nim_nip?: string; email?: string; kelas_id?: string | null; avatar_url?: string | null }
) {
  if (patch.nim_nip) {
    // Hanya cek duplikat NIM/NIDN, bukan nama — di kampus bisa ada nama yang sama
    const { data: existingProfiles } = await supabase
      .from('profiles')
      .select('id, nim_nip')
      .neq('id', id);

    if (existingProfiles) {
      const duplicateNimNip = existingProfiles.find(p => p.nim_nip === patch.nim_nip);
      if (duplicateNimNip) {
        throw new Error(`Pengguna dengan NIDN/NIM "${patch.nim_nip}" sudah terdaftar!`);
      }
    }
  }

  const { error } = await supabase.from('profiles').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteProfile(id: string) {
  const { error } = await supabase.from('profiles').delete().eq('id', id);
  if (error) throw error;
}

/** Fetch semua mahasiswa berdasarkan kelas_id */
export async function fetchMahasiswaByKelas(kelasId: string): Promise<User[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, name, role, nim_nip, kelas_id, avatar_url')
    .eq('role', 'mahasiswa')
    .eq('kelas_id', kelasId)
    .order('name');
  if (error) throw error;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    email: r.email,
    name: r.name,
    role: r.role,
    nim_nip: r.nim_nip ?? undefined,
    kelas_id: r.kelas_id ?? undefined,
    kelas_ids: [],
    matkul_ids: [],
    avatar_url: r.avatar_url ?? null,
  }));
}

/**
 * Upload foto profil ke Supabase Storage bucket "avatars" (public).
 * File disimpan di path: {userId}/avatar.{ext}
 * Mengembalikan public URL yang bisa diakses tanpa auth (cached oleh browser/app).
 * Support web (blob URL) dan native (file URI).
 */
export async function uploadAvatar(params: {
  fileUri: string;
  fileName: string;
  mimeType: string;
  userId: string;
}): Promise<string> {
  const { fileUri, fileName, mimeType, userId } = params;

  const ext = fileName.split('.').pop()?.toLowerCase() ?? 'jpg';
  const storagePath = `${userId}/avatar.${ext}`;

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData?.session?.access_token;
  if (!accessToken) throw new Error('Tidak ada sesi login aktif.');

  const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
  const uploadUrl = `${SUPABASE_URL}/storage/v1/object/avatars/${storagePath}`;

  let body: BodyInit;

  if (Platform.OS === 'web') {
    // Web: fetch blob dari blob URL lalu upload sebagai Blob
    const blobResponse = await fetch(fileUri);
    const blob = await blobResponse.blob();
    body = blob;
  } else {
    // Native: gunakan FormData dengan file URI
    const formData = new FormData();
    formData.append('file', {
      uri: fileUri,
      name: `avatar.${ext}`,
      type: mimeType,
    } as any);
    body = formData;
  }

  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'x-upsert': 'true',
      // Untuk web blob upload, set Content-Type manual
      ...(Platform.OS === 'web' ? { 'Content-Type': mimeType } : {}),
    },
    body,
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Upload gagal (${response.status}): ${errText}`);
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(storagePath);
  return `${data.publicUrl}?t=${Date.now()}`;
}
