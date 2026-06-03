import { supabase } from '../lib/supabase';
import type { Tugas } from '../types';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;

/**
 * Upload file PDF ke Supabase Storage bucket "tugas-pdf".
 * Mengembalikan public URL file yang sudah diupload.
 */
export async function uploadPdfTugas(params: {
  fileUri: string;
  fileName: string;
  mahasiswaId: string;
  tugasId: string;
  webFile?: File; // Web: File object langsung dari <input type="file">
}): Promise<string> {
  const { fileUri, fileName, mahasiswaId, tugasId, webFile } = params;

  const timestamp = Date.now();
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${tugasId}/${mahasiswaId}_${timestamp}_${safeName}`;

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData?.session?.access_token;
  if (!accessToken) throw new Error('Tidak ada sesi login aktif.');

  const uploadUrl = `${SUPABASE_URL}/storage/v1/object/tugas-pdf/${storagePath}`;

  const formData = new FormData();
  if (webFile) {
    // Web: gunakan File object langsung — blob URL tidak bisa dipakai di FormData
    formData.append('file', webFile, safeName);
  } else {
    // Native (React Native): gunakan pola { uri, name, type }
    formData.append('file', {
      uri: fileUri,
      name: safeName,
      type: 'application/pdf',
    } as any);
  }

  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'x-upsert': 'true',
    },
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Upload gagal (${response.status}): ${errText}`);
  }

  const { data } = supabase.storage.from('tugas-pdf').getPublicUrl(storagePath);
  return data.publicUrl;
}

export async function fetchTugas(filter?: { kelas_id?: string; matkul_id?: string }): Promise<Tugas[]> {
  let q = supabase.from('tugas').select('*').order('tenggat_waktu');
  if (filter?.kelas_id) q = q.eq('kelas_id', filter.kelas_id);
  if (filter?.matkul_id) q = q.eq('matkul_id', filter.matkul_id);
  const { data, error } = await q;
  if (error) throw error;
  return data as Tugas[];
}

export async function createTugas(input: { matkul_id: string; kelas_id: string; judul: string; deskripsi: string; tenggat_waktu: string; file_url?: string }) {
  const { data, error } = await supabase.from('tugas').insert(input).select().single();
  if (error) throw error;
  return data as Tugas;
}

export async function updateTugas(id: string, input: Partial<{ matkul_id: string; kelas_id: string; judul: string; deskripsi: string; tenggat_waktu: string; file_url: string }>) {
  const { error } = await supabase.from('tugas').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteTugas(id: string) {
  const { error } = await supabase.from('tugas').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchPengumpulanByMahasiswa(mahasiswaId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('pengumpulan_tugas')
    .select('tugas_id')
    .eq('mahasiswa_id', mahasiswaId);
  if (error) throw error;
  return (data ?? []).map((r) => r.tugas_id as string);
}

export interface PengumpulanDetail {
  id: string;
  tugas_id: string;
  mahasiswa_id: string;
  tipe_pengumpulan: 'pdf' | 'link_drive' | 'link_youtube';
  file_nama: string | null;
  file_url: string | null;
  link_url: string | null;
  catatan: string | null;
  submitted_at: string;
  nilai_tugas: number | null;
  feedback: string | null;
  dinilai_at: string | null;
  mahasiswa_name?: string;
  mahasiswa_nim?: string;
}

export async function submitPengumpulanTugas(params: {
  tugas_id: string;
  mahasiswa_id: string;
  tipe_pengumpulan: 'pdf' | 'link_drive' | 'link_youtube';
  file_nama?: string;   // nama file asli (untuk display)
  file_url?: string;    // public URL dari Supabase Storage (khusus PDF)
  link_url?: string;    // URL Google Drive / YouTube
  catatan?: string;
}) {
  const { error } = await supabase.from('pengumpulan_tugas').upsert(
    {
      tugas_id: params.tugas_id,
      mahasiswa_id: params.mahasiswa_id,
      tipe_pengumpulan: params.tipe_pengumpulan,
      file_nama: params.file_nama ?? null,
      file_url: params.file_url ?? null,
      link_url: params.link_url ?? null,
      catatan: params.catatan ?? null,
      submitted_at: new Date().toISOString(),
    },
    { onConflict: 'tugas_id,mahasiswa_id' }
  );
  if (error) throw error;
}

/** Fetch semua pengumpulan untuk satu tugas (dipakai dosen) */
export async function fetchPengumpulanByTugas(tugasId: string): Promise<PengumpulanDetail[]> {
  const { data, error } = await supabase
    .from('pengumpulan_tugas')
    .select('*, profiles:mahasiswa_id(name, nim_nip)')
    .eq('tugas_id', tugasId)
    .order('submitted_at');
  if (error) throw error;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    tugas_id: r.tugas_id,
    mahasiswa_id: r.mahasiswa_id,
    tipe_pengumpulan: r.tipe_pengumpulan ?? 'pdf',
    file_nama: r.file_nama,
    file_url: r.file_url ?? null,
    link_url: r.link_url,
    catatan: r.catatan,
    submitted_at: r.submitted_at,
    nilai_tugas: r.nilai_tugas ?? null,
    feedback: r.feedback ?? null,
    dinilai_at: r.dinilai_at ?? null,
    mahasiswa_name: r.profiles?.name ?? '-',
    mahasiswa_nim: r.profiles?.nim_nip ?? '-',
  }));
}

/** Fetch semua pengumpulan untuk list tugas (dipakai dosen — bulk) */
export async function fetchPengumpulanByTugasIds(tugasIds: string[]): Promise<PengumpulanDetail[]> {
  if (tugasIds.length === 0) return [];
  const { data, error } = await supabase
    .from('pengumpulan_tugas')
    .select('*, profiles:mahasiswa_id(name, nim_nip)')
    .in('tugas_id', tugasIds)
    .order('submitted_at');
  if (error) throw error;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    tugas_id: r.tugas_id,
    mahasiswa_id: r.mahasiswa_id,
    tipe_pengumpulan: r.tipe_pengumpulan ?? 'pdf',
    file_nama: r.file_nama,
    file_url: r.file_url ?? null,
    link_url: r.link_url,
    catatan: r.catatan,
    submitted_at: r.submitted_at,
    nilai_tugas: r.nilai_tugas ?? null,
    feedback: r.feedback ?? null,
    dinilai_at: r.dinilai_at ?? null,
    mahasiswa_name: r.profiles?.name ?? '-',
    mahasiswa_nim: r.profiles?.nim_nip ?? '-',
  }));
}

/** Dosen menilai submission tugas mahasiswa */
export async function upsertNilaiTugas(params: {
  pengumpulan_id: string;
  nilai_tugas: number;
  feedback?: string;
}) {
  const { error } = await supabase
    .from('pengumpulan_tugas')
    .update({
      nilai_tugas: params.nilai_tugas,
      feedback: params.feedback ?? null,
      dinilai_at: new Date().toISOString(),
    })
    .eq('id', params.pengumpulan_id);
  if (error) throw error;
}

/** Dosen menghapus pengumpulan tugas mahasiswa */
export async function deletePengumpulan(pengumpulanId: string): Promise<void> {
  const { error } = await supabase
    .from('pengumpulan_tugas')
    .delete()
    .eq('id', pengumpulanId);
  if (error) throw error;
}

export interface NilaiTugasHistori {
  id: string;
  tugas_id: string;
  judul_tugas: string;
  matkul_nama: string;
  tipe_pengumpulan: string;
  submitted_at: string;
  nilai_tugas: number | null;
  feedback: string | null;
  dinilai_at: string | null;
}

/** Fetch histori nilai tugas untuk mahasiswa (dipakai di HistoriScreen) */
export async function fetchNilaiTugasMahasiswa(mahasiswaId: string): Promise<NilaiTugasHistori[]> {
  const { data, error } = await supabase
    .from('pengumpulan_tugas')
    .select('*, tugas:tugas_id(judul, matkul_id, matkul:matkul_id(nama))')
    .eq('mahasiswa_id', mahasiswaId)
    .order('submitted_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    tugas_id: r.tugas_id,
    judul_tugas: r.tugas?.judul ?? '-',
    matkul_nama: r.tugas?.matkul?.nama ?? '-',
    tipe_pengumpulan: r.tipe_pengumpulan ?? 'pdf',
    submitted_at: r.submitted_at,
    nilai_tugas: r.nilai_tugas ?? null,
    feedback: r.feedback ?? null,
    dinilai_at: r.dinilai_at ?? null,
  }));
}

export async function markTugasAsViewed(tugasId: string, userId: string) {
  // Get current dilihat_oleh array
  const { data: current, error: fetchError } = await supabase
    .from('tugas')
    .select('dilihat_oleh')
    .eq('id', tugasId)
    .single();

  if (fetchError) throw fetchError;

  const currentViewers = current?.dilihat_oleh || [];
  
  // Only update if user hasn't viewed it yet
  if (!currentViewers.includes(userId)) {
    const { error: updateError } = await supabase
      .from('tugas')
      .update({ dilihat_oleh: [...currentViewers, userId] })
      .eq('id', tugasId);

    if (updateError) throw updateError;
  }
}

export async function fetchUnviewedTugasCount(userId: string, kelasId: string): Promise<number> {
  const { data, error } = await supabase
    .from('tugas')
    .select('id, dilihat_oleh')
    .eq('kelas_id', kelasId);

  if (error) throw error;

  // Count tugas where userId is NOT in dilihat_oleh array
  const unviewedCount = data.filter(
    (t) => !(t.dilihat_oleh || []).includes(userId)
  ).length;

  return unviewedCount;
}
