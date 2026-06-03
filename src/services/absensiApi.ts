import { supabase } from '../lib/supabase';
import { parseQrInput, todayIsoDate } from '../utils/qrAbsensi';

export interface AbsensiSesi {
  id: string;
  jadwal_id: string;
  dosen_id: string;
  tanggal: string;
  is_open: boolean;
  qr_token: string | null;
  qr_expires_at: string | null;
  closed_at: string | null;
  created_at: string;
}

export type AbsensiStatus = 'hadir' | 'izin' | 'sakit' | 'alfa';

export interface AbsensiRecord {
  id: string;
  sesi_id: string | null;
  jadwal_id: string;
  mahasiswa_id: string;
  tanggal: string;
  status: AbsensiStatus;
  waktu_checkin: string | null;
  mahasiswa_name?: string;
  mahasiswa_nim?: string;
}

export interface RekapAbsensiHarian {
  tanggal: string;
  sesi_id: string | null;
  is_open: boolean;
  hadir: AbsensiRecord[];
  izin: AbsensiRecord[];
  alfa: AbsensiRecord[];
  belum: { id: string; name: string; nim_nip: string }[];
}

/** Kunci unik di DB: satu baris per jadwal + mahasiswa + tanggal */
const ABSENSI_DAY_CONFLICT = 'jadwal_id,mahasiswa_id,tanggal';

const PROTECTED_FROM_ALFA: AbsensiStatus[] = ['hadir', 'izin', 'sakit'];

function mapAbsensiRow(r: Record<string, unknown>): AbsensiRecord {
  const profiles = r.profiles as { name?: string; nim_nip?: string } | null;
  return {
    id: r.id as string,
    sesi_id: (r.sesi_id as string) ?? null,
    jadwal_id: r.jadwal_id as string,
    mahasiswa_id: r.mahasiswa_id as string,
    tanggal: r.tanggal as string,
    status: r.status as AbsensiStatus,
    waktu_checkin: (r.waktu_checkin as string) ?? null,
    mahasiswa_name: profiles?.name ?? '-',
    mahasiswa_nim: profiles?.nim_nip ?? '-',
  };
}

/** Generate token acak 8 karakter huruf kapital + angka */
export function generateQrToken(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let token = '';
  for (let i = 0; i < 8; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
}

/** Buka sesi absensi — buat baru atau buka lagi sesi hari yang sama (hindari duplicate key) */
export async function bukaAbsensiSesi(jadwalId: string, dosenId: string): Promise<AbsensiSesi> {
  const today = todayIsoDate();
  const token = generateQrToken();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  const { data: existing } = await supabase
    .from('absensi_sesi')
    .select('*')
    .eq('jadwal_id', jadwalId)
    .eq('tanggal', today)
    .maybeSingle();

  if (existing) {
    if (existing.is_open) {
      const { token: refreshed, expiresAt: exp } = await refreshQrToken(existing.id);
      return {
        ...(existing as AbsensiSesi),
        qr_token: refreshed,
        qr_expires_at: exp,
        is_open: true,
      };
    }

    const { data, error } = await supabase
      .from('absensi_sesi')
      .update({
        is_open: true,
        closed_at: null,
        dosen_id: dosenId,
        qr_token: token,
        qr_expires_at: expiresAt,
      })
      .eq('id', existing.id)
      .select()
      .single();

    if (error) throw error;
    return data as AbsensiSesi;
  }

  const { data, error } = await supabase
    .from('absensi_sesi')
    .insert({
      jadwal_id: jadwalId,
      dosen_id: dosenId,
      tanggal: today,
      is_open: true,
      qr_token: token,
      qr_expires_at: expiresAt,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error(
        'Sesi absensi untuk jadwal ini hari ini sudah ada. Tutup sesi lama lalu coba lagi, atau refresh halaman.'
      );
    }
    throw error;
  }
  return data as AbsensiSesi;
}

/** Refresh QR token (dipanggil tiap 5 menit) */
export async function refreshQrToken(sesiId: string): Promise<{ token: string; expiresAt: string }> {
  const token = generateQrToken();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  const { error } = await supabase
    .from('absensi_sesi')
    .update({ qr_token: token, qr_expires_at: expiresAt })
    .eq('id', sesiId);

  if (error) throw error;
  return { token, expiresAt };
}

/** Tutup sesi — alfa hanya untuk yang belum hadir/izin/sakit (tidak menimpa izin) */
export async function tutupAbsensiSesi(
  sesiId: string,
  jadwalId: string,
  mahasiswaIds: string[]
): Promise<{ alfaBaru: number }> {
  const today = todayIsoDate();

  const { data: sudahAbsen, error: readErr } = await supabase
    .from('absensi')
    .select('id, mahasiswa_id, status, sesi_id')
    .eq('jadwal_id', jadwalId)
    .eq('tanggal', today);

  if (readErr) throw readErr;

  const byMhs = new Map<
    string,
    { id: string; status: AbsensiStatus; sesi_id: string | null }
  >();
  for (const row of sudahAbsen ?? []) {
    byMhs.set(row.mahasiswa_id, {
      id: row.id,
      status: row.status as AbsensiStatus,
      sesi_id: row.sesi_id ?? null,
    });
  }

  // Sinkronkan sesi_id pada baris izin/hadir yang sudah ada
  for (const rec of byMhs.values()) {
    if (!rec.sesi_id && PROTECTED_FROM_ALFA.includes(rec.status)) {
      await supabase.from('absensi').update({ sesi_id: sesiId }).eq('id', rec.id);
    }
  }

  // Terapkan pengajuan izin yang sudah disetujui ke tabel absensi
  const { data: disetujui } = await supabase
    .from('pengajuan_izin')
    .select('mahasiswa_id, jenis')
    .eq('sesi_id', sesiId)
    .eq('status', 'disetujui');

  for (const p of disetujui ?? []) {
    if (byMhs.has(p.mahasiswa_id)) continue;
    const { error } = await supabase.from('absensi').upsert(
      {
        sesi_id: sesiId,
        jadwal_id: jadwalId,
        mahasiswa_id: p.mahasiswa_id,
        tanggal: today,
        status: p.jenis as 'izin' | 'sakit',
      },
      { onConflict: ABSENSI_DAY_CONFLICT }
    );
    if (!error) {
      byMhs.set(p.mahasiswa_id, {
        id: '',
        status: p.jenis as AbsensiStatus,
        sesi_id: sesiId,
      });
    }
  }

  const alfaIds = mahasiswaIds.filter((id) => {
    const rec = byMhs.get(id);
    if (!rec) return true;
    return !PROTECTED_FROM_ALFA.includes(rec.status);
  });

  let alfaBaru = 0;
  if (alfaIds.length > 0) {
    const alfaRows = alfaIds.map((mahasiswaId) => ({
      sesi_id: sesiId,
      jadwal_id: jadwalId,
      mahasiswa_id: mahasiswaId,
      tanggal: today,
      status: 'alfa' as const,
    }));
    const { data: inserted, error: insErr } = await supabase
      .from('absensi')
      .upsert(alfaRows, { onConflict: ABSENSI_DAY_CONFLICT, ignoreDuplicates: true })
      .select('id');
    if (insErr) throw insErr;
    alfaBaru = inserted?.length ?? alfaIds.length;
  }

  await supabase
    .from('absensi_sesi')
    .update({ is_open: false, closed_at: new Date().toISOString() })
    .eq('id', sesiId);

  return { alfaBaru };
}

/** Input izin/sakit manual oleh dosen untuk mahasiswa tertentu */
export async function inputIzinManual(params: {
  sesiId: string;
  jadwalId: string;
  mahasiswaId: string;
  status: 'izin' | 'sakit';
}): Promise<void> {
  const today = todayIsoDate();
  const { error } = await supabase.from('absensi').upsert(
    {
      sesi_id: params.sesiId,
      jadwal_id: params.jadwalId,
      mahasiswa_id: params.mahasiswaId,
      tanggal: today,
      status: params.status,
      waktu_checkin: null,
    },
    { onConflict: ABSENSI_DAY_CONFLICT }
  );
  if (error) throw error;
}

/** Resolve jadwal_id dari matkul + kelas + dosen (buat jadwal jika belum ada) */
export async function resolveJadwalIdForAbsensi(
  matkulId: string,
  kelasId: string,
  dosenId: string
): Promise<string> {
  const { data: jadwalData } = await supabase
    .from('jadwal')
    .select('id')
    .eq('matkul_id', matkulId)
    .eq('kelas_id', kelasId)
    .eq('dosen_id', dosenId)
    .limit(1)
    .maybeSingle();

  if (jadwalData?.id) return jadwalData.id;

  const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const { data: newJadwal, error } = await supabase
    .from('jadwal')
    .insert({
      matkul_id: matkulId,
      kelas_id: kelasId,
      dosen_id: dosenId,
      hari: hari[new Date().getDay()],
      jam_mulai: `${new Date().getHours().toString().padStart(2, '0')}:00`,
      jam_selesai: `${(new Date().getHours() + 2).toString().padStart(2, '0')}:00`,
      ruangan: '-',
    })
    .select('id')
    .single();

  if (error) throw error;
  return newJadwal.id;
}

/** Fetch sesi aktif hari ini untuk jadwal tertentu */
export async function fetchSesiAktif(jadwalId: string): Promise<AbsensiSesi | null> {
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from('absensi_sesi')
    .select('*')
    .eq('jadwal_id', jadwalId)
    .eq('tanggal', today)
    .eq('is_open', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as AbsensiSesi | null;
}

/** Fetch semua absensi untuk satu sesi (dengan nama mahasiswa) */
/** Fetch semua absensi untuk satu sesi (dengan nama mahasiswa) */
export async function fetchAbsensiSesi(sesiId: string): Promise<AbsensiRecord[]> {
  const { data, error } = await supabase
    .from('absensi')
    .select('*, profiles:mahasiswa_id(name, nim_nip)')
    .eq('sesi_id', sesiId)
    .order('waktu_checkin', { ascending: true });

  if (error) throw error;
  return (data ?? []).map((r) => mapAbsensiRow(r as Record<string, unknown>));
}

/** Pastikan ada sesi untuk tanggal (untuk input manual / rekap) */
export async function ensureSesiForTanggal(
  jadwalId: string,
  dosenId: string,
  tanggal: string
): Promise<string> {
  const { data: existing } = await supabase
    .from('absensi_sesi')
    .select('id')
    .eq('jadwal_id', jadwalId)
    .eq('tanggal', tanggal)
    .maybeSingle();

  if (existing?.id) return existing.id;

  const { data, error } = await supabase
    .from('absensi_sesi')
    .insert({
      jadwal_id: jadwalId,
      dosen_id: dosenId,
      tanggal,
      is_open: false,
      closed_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (error) throw error;
  return data.id;
}

/** Rekap absensi dikelompokkan per tanggal untuk satu jadwal */
export async function fetchRekapAbsensiByJadwal(
  jadwalId: string,
  mahasiswaIds: string[],
  mahasiswaMap: Map<string, { name: string; nim_nip: string }>
): Promise<RekapAbsensiHarian[]> {
  const [{ data: records, error: recErr }, { data: sesiList }] = await Promise.all([
    supabase
      .from('absensi')
      .select('*, profiles:mahasiswa_id(name, nim_nip)')
      .eq('jadwal_id', jadwalId)
      .order('tanggal', { ascending: false }),
    supabase
      .from('absensi_sesi')
      .select('id, tanggal, is_open')
      .eq('jadwal_id', jadwalId),
  ]);

  if (recErr) throw recErr;

  const sesiByTanggal = new Map<string, { id: string; is_open: boolean }>();
  for (const s of sesiList ?? []) {
    sesiByTanggal.set(s.tanggal, { id: s.id, is_open: s.is_open });
  }

  const byTanggal = new Map<string, AbsensiRecord[]>();
  for (const raw of records ?? []) {
    const row = mapAbsensiRow(raw as Record<string, unknown>);
    const list = byTanggal.get(row.tanggal) ?? [];
    list.push(row);
    byTanggal.set(row.tanggal, list);
  }

  for (const s of sesiList ?? []) {
    if (!byTanggal.has(s.tanggal)) {
      byTanggal.set(s.tanggal, []);
    }
  }

  const tanggals = [...byTanggal.keys()].sort((a, b) => b.localeCompare(a));

  return tanggals.map((tanggal) => {
    const rows = byTanggal.get(tanggal) ?? [];
    const recordedIds = new Set(rows.map((r) => r.mahasiswa_id));
    const sesi = sesiByTanggal.get(tanggal);

    return {
      tanggal,
      sesi_id: sesi?.id ?? rows[0]?.sesi_id ?? null,
      is_open: sesi?.is_open ?? false,
      hadir: rows.filter((r) => r.status === 'hadir'),
      izin: rows.filter((r) => r.status === 'izin' || r.status === 'sakit'),
      alfa: rows.filter((r) => r.status === 'alfa'),
      belum: mahasiswaIds
        .filter((id) => !recordedIds.has(id))
        .map((id) => {
          const m = mahasiswaMap.get(id);
          return { id, name: m?.name ?? '-', nim_nip: m?.nim_nip ?? '-' };
        }),
    };
  });
}

/** Tambah / ubah satu baris absensi (CRUD — create) */
export async function createAbsensiRecord(params: {
  jadwalId: string;
  dosenId: string;
  mahasiswaId: string;
  tanggal: string;
  status: AbsensiStatus;
  sesiId?: string | null;
}): Promise<AbsensiRecord> {
  const sesiId =
    params.sesiId ??
    (await ensureSesiForTanggal(params.jadwalId, params.dosenId, params.tanggal));

  const payload = {
    sesi_id: sesiId,
    jadwal_id: params.jadwalId,
    mahasiswa_id: params.mahasiswaId,
    tanggal: params.tanggal,
    status: params.status,
    waktu_checkin: params.status === 'hadir' ? new Date().toISOString() : null,
  };

  const { data, error } = await supabase
    .from('absensi')
    .upsert(payload, { onConflict: ABSENSI_DAY_CONFLICT })
    .select('*, profiles:mahasiswa_id(name, nim_nip)')
    .single();

  if (error) throw error;
  return mapAbsensiRow(data as Record<string, unknown>);
}

/** Ubah status absensi */
export async function updateAbsensiRecord(
  id: string,
  status: AbsensiStatus
): Promise<void> {
  const patch: { status: AbsensiStatus; waktu_checkin?: string | null } = { status };
  if (status === 'hadir') {
    patch.waktu_checkin = new Date().toISOString();
  } else {
    patch.waktu_checkin = null;
  }
  const { error } = await supabase.from('absensi').update(patch).eq('id', id);
  if (error) throw error;
}

/** Hapus baris absensi */
export async function deleteAbsensiRecord(id: string): Promise<void> {
  const { error } = await supabase.from('absensi').delete().eq('id', id);
  if (error) throw error;
}

/** Mahasiswa check-in — terima token saja atau payload QR LMS|tanggal|token */
export async function checkInWithToken(params: {
  token: string;
  mahasiswaId: string;
  kelasId: string;
}): Promise<{ success: boolean; message: string; matkulNama?: string }> {
  const today = todayIsoDate();
  const parsed = parseQrInput(params.token);
  if (!parsed?.token) {
    return { success: false, message: 'Format QR tidak valid. Scan ulang atau ketik kode dari dosen.' };
  }

  const { token, tanggal: tanggalQr } = parsed;

  if (tanggalQr !== today) {
    return {
      success: false,
      message: `QR untuk tanggal ${tanggalQr}, bukan hari ini (${today}).`,
    };
  }

  const { data: sesi } = await supabase
    .from('absensi_sesi')
    .select('*, jadwal:jadwal_id(kelas_id, matkul_id, matkul:matkul_id(nama))')
    .eq('qr_token', token)
    .eq('is_open', true)
    .eq('tanggal', today)
    .maybeSingle();

  if (!sesi) {
    return { success: false, message: 'Kode tidak valid, kedaluwarsa, atau sesi sudah ditutup.' };
  }

  if (sesi.tanggal !== tanggalQr) {
    return { success: false, message: 'Tanggal pada QR tidak sesuai sesi absensi.' };
  }

  // Validasi token belum expired
  if (sesi.qr_expires_at && new Date(sesi.qr_expires_at) < new Date()) {
    return { success: false, message: 'Kode QR sudah kedaluwarsa. Minta dosen untuk refresh QR.' };
  }

  // Validasi kelas mahasiswa sesuai jadwal
  if (sesi.jadwal?.kelas_id !== params.kelasId) {
    return { success: false, message: 'Kode QR bukan untuk kelas Anda.' };
  }

  // Cek sudah absen belum
  const { data: existing } = await supabase
    .from('absensi')
    .select('id, status')
    .eq('sesi_id', sesi.id)
    .eq('mahasiswa_id', params.mahasiswaId)
    .maybeSingle();

  if (existing) {
    const statusLabel = existing.status === 'hadir' ? 'Hadir' : existing.status === 'izin' ? 'Izin' : 'Sakit';
    return { success: false, message: `Anda sudah tercatat: ${statusLabel}` };
  }

  // Insert absensi hadir
  const { error } = await supabase.from('absensi').insert({
    sesi_id: sesi.id,
    jadwal_id: sesi.jadwal_id,
    mahasiswa_id: params.mahasiswaId,
    tanggal: today,
    status: 'hadir',
    waktu_checkin: new Date().toISOString(),
  });

  if (error) {
    if (error.code === '23505') {
      return { success: false, message: 'Anda sudah tercatat hadir.' };
    }
    throw error;
  }

  const matkulNama = (sesi.jadwal as any)?.matkul?.nama ?? '-';
  return { success: true, message: 'Kehadiran berhasil dicatat!', matkulNama };
}

/** Fetch sesi aktif hari ini untuk kelas tertentu (dipakai mahasiswa) */
export async function fetchSesiAktifByKelas(kelasId: string): Promise<(AbsensiSesi & { matkul_nama?: string; jam_mulai?: string; jam_selesai?: string; ruangan?: string }) | null> {
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from('absensi_sesi')
    .select('*, jadwal:jadwal_id(kelas_id, matkul_id, jam_mulai, jam_selesai, ruangan, matkul:matkul_id(nama))')
    .eq('is_open', true)
    .eq('tanggal', today)
    .order('created_at', { ascending: false })
    .limit(20);

  if (!data) return null;

  // Filter yang kelasnya sesuai
  const match = data.find((s: any) => s.jadwal?.kelas_id === kelasId);
  if (!match) return null;

  return {
    ...match,
    matkul_nama: (match as any).jadwal?.matkul?.nama ?? '-',
    jam_mulai: (match as any).jadwal?.jam_mulai ?? '',
    jam_selesai: (match as any).jadwal?.jam_selesai ?? '',
    ruangan: (match as any).jadwal?.ruangan ?? '',
  } as any;
}

/** Mahasiswa submit izin/sakit ke sesi yang aktif */
export async function submitIzinMahasiswa(params: {
  sesiId: string;
  jadwalId: string;
  mahasiswaId: string;
  jenis: 'izin' | 'sakit';
  alasan: string;
  fotoUrl?: string;
}): Promise<{ success: boolean; message: string }> {
  const today = new Date().toISOString().slice(0, 10);

  // Cek sudah ada record belum
  const { data: existing } = await supabase
    .from('absensi')
    .select('id, status')
    .eq('sesi_id', params.sesiId)
    .eq('mahasiswa_id', params.mahasiswaId)
    .maybeSingle();

  if (existing) {
    return { success: false, message: `Anda sudah tercatat: ${existing.status}` };
  }

  const { error } = await supabase.from('absensi').insert({
    sesi_id: params.sesiId,
    jadwal_id: params.jadwalId,
    mahasiswa_id: params.mahasiswaId,
    tanggal: today,
    status: params.jenis,
  });

  if (error) {
    if (error.code === '23505') return { success: false, message: 'Anda sudah tercatat.' };
    throw error;
  }
  return { success: true, message: `${params.jenis === 'sakit' ? 'Sakit' : 'Izin'} berhasil dicatat.` };
}
export async function fetchAbsensiMahasiswa(mahasiswaId: string) {
  const { data, error } = await supabase
    .from('absensi')
    .select('*, jadwal:jadwal_id(matkul_id, hari, dosen_id, dosen:dosen_id(name))')
    .eq('mahasiswa_id', mahasiswaId)
    .order('tanggal', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/**
 * Fetch absensi mahasiswa dikelompokkan per matkul+dosen.
 * Cocok untuk tampilan histori per mata kuliah.
 */
export interface AbsensiPerMatkul {
  matkul_id: string;
  matkul_nama: string;
  dosen_id: string;
  dosen_nama: string;
  hadir: number;
  izin: number;
  sakit: number;
  alfa: number;
  total: number;
  detail: { id: string; tanggal: string; status: string }[];
}

export async function fetchAbsensiMahasiswaPerMatkul(
  mahasiswaId: string
): Promise<AbsensiPerMatkul[]> {
  const { data, error } = await supabase
    .from('absensi')
    .select(`
      id, tanggal, status,
      jadwal:jadwal_id(
        matkul_id,
        dosen_id,
        matkul:matkul_id(nama),
        dosen:dosen_id(name)
      )
    `)
    .eq('mahasiswa_id', mahasiswaId)
    .order('tanggal', { ascending: false });

  if (error) throw error;

  // Group by matkul_id + dosen_id
  const map = new Map<string, AbsensiPerMatkul>();

  for (const r of data ?? []) {
    const jadwal = (r as any).jadwal;
    const matkulId = jadwal?.matkul_id ?? 'unknown';
    const dosenId  = jadwal?.dosen_id  ?? 'unknown';
    const key      = `${matkulId}__${dosenId}`;

    if (!map.has(key)) {
      map.set(key, {
        matkul_id:   matkulId,
        matkul_nama: jadwal?.matkul?.nama ?? 'Mata Kuliah',
        dosen_id:    dosenId,
        dosen_nama:  jadwal?.dosen?.name ?? 'Dosen',
        hadir: 0, izin: 0, sakit: 0, alfa: 0, total: 0,
        detail: [],
      });
    }

    const entry = map.get(key)!;
    entry.total++;
    const s = (r as any).status as string;
    if (s === 'hadir')      entry.hadir++;
    else if (s === 'izin')  entry.izin++;
    else if (s === 'sakit') entry.sakit++;
    else if (s === 'alfa')  entry.alfa++;

    entry.detail.push({
      id:      (r as any).id,
      tanggal: (r as any).tanggal,
      status:  s,
    });
  }

  return [...map.values()].sort((a, b) =>
    a.matkul_nama.localeCompare(b.matkul_nama)
  );
}

/** Upload lampiran izin ke storage */
export async function uploadIzinFile(params: {
  fileUri: string;
  fileName: string;
  mimeType: string;
  userId: string;
}): Promise<string> {
  const { fileUri, fileName, mimeType, userId } = params;
  const ext = fileName.split('.').pop()?.toLowerCase() ?? 'jpg';
  const storagePath = `${userId}/izin_${Date.now()}.${ext}`;
  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData?.session?.access_token;
  if (!accessToken) throw new Error('Tidak ada sesi login aktif.');
  const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
  const uploadUrl = `${SUPABASE_URL}/storage/v1/object/izin-files/${storagePath}`;
  const { Platform } = require('react-native');
  let body: BodyInit;
  if (Platform.OS === 'web') {
    const blobRes = await fetch(fileUri);
    body = await blobRes.blob();
  } else {
    const formData = new FormData();
    formData.append('file', { uri: fileUri, name: `izin.${ext}`, type: mimeType } as any);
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
  const { data } = supabase.storage.from('izin-files').getPublicUrl(storagePath);
  return data.publicUrl;
}

/** Generate signed URL untuk file di storage (berlaku 1 jam) */
export async function getSignedUrl(bucket: string, path: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, 3600);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

/** Ambil signed URL dari public URL izin */
export async function getIzinFileSignedUrl(publicUrl: string): Promise<string | null> {
  try {
    // Extract path dari public URL: .../storage/v1/object/public/izin-files/PATH
    const match = publicUrl.match(/\/izin-files\/(.+)$/);
    if (!match) return publicUrl; // fallback ke public URL
    const path = match[1];
    return await getSignedUrl('izin-files', path);
  } catch {
    return publicUrl;
  }
}
export async function submitIzinPending(params: {
  sesiId: string;
  jadwalId: string;
  mahasiswaId: string;
  jenis: 'izin' | 'sakit';
  alasan: string;
  fileUrl?: string;
}): Promise<{ success: boolean; message: string }> {
  const { data: sesi } = await supabase
    .from('absensi_sesi').select('is_open').eq('id', params.sesiId).maybeSingle();
  if (!sesi?.is_open) return { success: false, message: 'Sesi absensi sudah ditutup.' };

  // Cek sudah ada record absensi belum
  const { data: sudahAda } = await supabase
    .from('absensi').select('id, status')
    .eq('sesi_id', params.sesiId).eq('mahasiswa_id', params.mahasiswaId).maybeSingle();
  if (sudahAda) return { success: false, message: `Anda sudah tercatat: ${sudahAda.status}.` };

  const today = new Date().toISOString().slice(0, 10);

  // Langsung insert ke tabel absensi dengan status izin
  const { error } = await supabase.from('absensi').insert({
    sesi_id: params.sesiId,
    jadwal_id: params.jadwalId,
    mahasiswa_id: params.mahasiswaId,
    tanggal: today,
    status: 'izin',
    waktu_checkin: null,
  });

  if (error) {
    if (error.code === '23505') return { success: false, message: 'Anda sudah tercatat.' };
    throw error;
  }

  // Simpan keterangan ke pengajuan_izin untuk catatan dosen (opsional)
  await supabase.from('pengajuan_izin').insert({
    mahasiswa_id: params.mahasiswaId,
    jadwal_id: params.jadwalId,
    sesi_id: params.sesiId,
    jenis: params.jenis,
    alasan: params.alasan,
    file_url: params.fileUrl ?? null,
    tanggal_mulai: today,
    tanggal_selesai: today,
    status: 'disetujui',
  }).then(() => {}).catch(() => {}); // non-blocking, tidak perlu throw

  return { success: true, message: 'Izin berhasil dicatat.' };
}

/** Dosen approve/tolak pengajuan izin */
export async function updateStatusIzin(
  izinId: string,
  status: 'disetujui' | 'ditolak',
  sesiId: string,
  jadwalId: string,
  mahasiswaId: string,
  jenis: 'izin' | 'sakit',
): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  const { error } = await supabase.from('pengajuan_izin').update({ status }).eq('id', izinId);
  if (error) throw error;
  if (status === 'disetujui') {
    await supabase.from('absensi').upsert(
      {
        sesi_id: sesiId,
        jadwal_id: jadwalId,
        mahasiswa_id: mahasiswaId,
        tanggal: today,
        status: jenis,
      },
      { onConflict: ABSENSI_DAY_CONFLICT }
    );
  }
}

/** Fetch pengajuan izin untuk satu sesi (dipakai dosen) */
export async function fetchPengajuanIzinBySesi(sesiId: string) {
  const { data, error } = await supabase
    .from('pengajuan_izin')
    .select('*, profiles:mahasiswa_id(name, nim_nip)')
    .eq('sesi_id', sesiId)
    .order('created_at');
  if (error) throw error;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    mahasiswa_id: r.mahasiswa_id,
    mahasiswa_name: r.profiles?.name ?? '-',
    mahasiswa_nim: r.profiles?.nim_nip ?? '-',
    jenis: r.jenis as 'izin' | 'sakit',
    alasan: r.alasan,
    file_url: r.file_url,
    status: r.status as 'pending' | 'disetujui' | 'ditolak',
    created_at: r.created_at,
  }));
}

/** Fetch detail pengajuan izin (alasan & bukti) untuk 1 mahasiswa di 1 sesi */
export async function fetchDetailIzin(sesiId: string, mahasiswaId: string) {
  const { data, error } = await supabase
    .from('pengajuan_izin')
    .select('alasan, file_url, status, created_at')
    .eq('sesi_id', sesiId)
    .eq('mahasiswa_id', mahasiswaId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

