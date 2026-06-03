import { supabase, getSupabaseAuthOnly } from '../lib/supabase';
import type { Role } from '../types';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SERVICE_KEY = process.env.EXPO_PUBLIC_SUPABASE_SERVICE_KEY!;

/** Password acak untuk akun baru */
export function generateSecurePassword(length = 12): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let pwd = '';
  for (let i = 0; i < length; i++) {
    pwd += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${pwd}!`;
}

/**
 * Kirim ulang email verifikasi ke user yang belum konfirmasi.
 * Dipanggil dari LoginScreen saat user gagal login karena email belum terverifikasi.
 */
export async function resendVerificationEmail(email: string): Promise<void> {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email.trim().toLowerCase(),
  });
  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Buat user baru via Supabase Admin API (service role).
 * Tidak mengganggu sesi admin yang sedang login.
 * email_confirm: false → user wajib verifikasi email sebelum bisa login.
 */
async function createAuthUserAdmin(
  email: string,
  password: string,
  metadata: Record<string, any>
): Promise<string> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SERVICE_KEY,
      'Authorization': `Bearer ${SERVICE_KEY}`,
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
      email_confirm: false, // false = perlu verifikasi email (link dikirim ke inbox)
      user_metadata: metadata,
    }),
  });

  const json = await res.json();

  if (!res.ok) {
    const msg = json?.msg ?? json?.message ?? JSON.stringify(json);
    if (
      msg.toLowerCase().includes('already registered') ||
      msg.toLowerCase().includes('already been registered')
    ) {
      throw new Error('Email ini sudah terdaftar di sistem.');
    }
    if (msg.toLowerCase().includes('invalid') && msg.toLowerCase().includes('email')) {
      throw new Error('Format email tidak valid. Pastikan email benar (contoh: nama@domain.com).');
    }
    throw new Error(`Gagal membuat akun: ${msg}`);
  }

  return json.id as string;
}

export async function registerUser(params: {
  email: string;
  password?: string;
  name: string;
  role: Role;
  nim_nip: string;
  kelas_id?: string;
  kelas_ids?: string[];
  matkul_ids?: string[];
}): Promise<{ userId: string; password: string }> {
  const password = params.password ?? generateSecurePassword();

  // Validasi email dasar sebelum kirim ke server
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(params.email.trim())) {
    throw new Error('Format email tidak valid. Contoh yang benar: nama@domain.com');
  }

  let userId: string;

  if (SERVICE_KEY) {
    // Pakai Admin API — tidak mengganggu sesi admin
    userId = await createAuthUserAdmin(params.email, password, {
      name: params.name,
      role: params.role,
      nim_nip: params.nim_nip,
      kelas_id: params.kelas_id ?? null,
    });

    // Kirim email verifikasi otomatis ke inbox user
    try {
      await supabase.auth.resend({
        type: 'signup',
        email: params.email.trim().toLowerCase(),
      });
    } catch (err) {
      // Gagal kirim email tidak perlu throw — akun tetap terbuat
      console.warn('[authApi] Gagal kirim email verifikasi:', err);
    }
  } else {
    // Fallback: signUp biasa
    const { data, error } = await getSupabaseAuthOnly().auth.signUp({
      email: params.email.trim().toLowerCase(),
      password,
      options: {
        data: {
          name: params.name,
          role: params.role,
          nim_nip: params.nim_nip,
          kelas_id: params.kelas_id ?? null,
        },
      },
    });
    if (error) throw error;
    if (!data.user) throw new Error('Gagal membuat akun pengguna');
    if (data.user.identities && data.user.identities.length === 0) {
      throw new Error('Email ini sudah terdaftar.');
    }
    userId = data.user.id;
  }

  // Tunggu sebentar agar trigger DB (profiles) selesai dibuat
  await new Promise((r) => setTimeout(r, 800));

  if (params.role === 'mahasiswa' && params.kelas_id) {
    const { error: pErr } = await supabase
      .from('profiles')
      .update({ kelas_id: params.kelas_id })
      .eq('id', userId);
    if (pErr) throw pErr;
  }

  if (params.role === 'dosen') {
    if (params.kelas_ids?.length) {
      const { error: kErr } = await supabase.from('dosen_kelas').insert(
        params.kelas_ids.map((kelas_id) => ({ dosen_id: userId, kelas_id }))
      );
      if (kErr) throw kErr;
    }
    if (params.matkul_ids?.length) {
      const { error: mErr } = await supabase.from('dosen_matkul').insert(
        params.matkul_ids.map((matkul_id) => ({ dosen_id: userId, matkul_id }))
      );
      if (mErr) throw mErr;
    }
  }

  return { userId, password };
}

export async function setDosenAssignments(
  dosenId: string,
  kelas_ids: string[],
  matkul_ids: string[]
) {
  await supabase.from('dosen_kelas').delete().eq('dosen_id', dosenId);
  await supabase.from('dosen_matkul').delete().eq('dosen_id', dosenId);
  if (kelas_ids.length) {
    const { error } = await supabase
      .from('dosen_kelas')
      .insert(kelas_ids.map((kelas_id) => ({ dosen_id: dosenId, kelas_id })));
    if (error) throw error;
  }
  if (matkul_ids.length) {
    const { error } = await supabase
      .from('dosen_matkul')
      .insert(matkul_ids.map((matkul_id) => ({ dosen_id: dosenId, matkul_id })));
    if (error) throw error;
  }
}
