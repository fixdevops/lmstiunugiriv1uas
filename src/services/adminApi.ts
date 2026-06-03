import { supabase } from '../lib/supabase';
import { registerUser } from './authApi';
import { createMatkul } from './matkulApi';
import type { Kelas } from '../types';

export async function createDosenAdmin(params: {
  name: string;
  nim_nip: string;
  email: string;
  password?: string;
  kelas_ids: string[];
  matkul_ids: string[];
  kelasList: Kelas[];
}) {
  if (!params.name || !params.nim_nip || !params.email || !params.password) {
    throw new Error('Semua field harus diisi, termasuk password login.');
  }
  if (params.password.length < 6) {
    throw new Error('Password minimal 6 karakter.');
  }
  if (params.kelas_ids.length === 0 || params.matkul_ids.length === 0) {
    throw new Error('Pilih minimal satu kelas dan satu mata kuliah!');
  }

  // Hanya cek duplikat NIDN — nama dosen boleh mirip
  const { data: existingDosen } = await supabase
    .from('profiles')
    .select('nim_nip')
    .eq('role', 'dosen')
    .eq('nim_nip', params.nim_nip)
    .limit(1)
    .maybeSingle();

  if (existingDosen) {
    throw new Error(`Dosen dengan NIDN "${params.nim_nip}" sudah terdaftar!`);
  }
  
  await registerUser({
    email: params.email,
    password: params.password,
    name: params.name,
    role: 'dosen',
    nim_nip: params.nim_nip,
    kelas_ids: params.kelas_ids,
    matkul_ids: params.matkul_ids,
  });

  const kelasTerpilihNama = params.kelas_ids
    .map((id) => params.kelasList.find((k) => k.id === id)?.nama)
    .filter(Boolean)
    .join(', ');

  return `Dosen "${params.name}" terdaftar.\nKelas: ${kelasTerpilihNama}\nDosen dapat login dengan email dan password yang Anda atur.`;
}

export async function createMahasiswaAdmin(params: {
  name: string;
  nim: string;
  email: string;
  password?: string;
  kelas_id: string | null;
  kelasList: Kelas[];
}) {
  if (!params.name || !params.nim || !params.email || !params.password) {
    throw new Error('Semua field harus diisi, termasuk password login.');
  }
  if (params.password.length < 6) {
    throw new Error('Password minimal 6 karakter.');
  }
  if (!params.kelas_id) {
    throw new Error('Pilih kelas untuk mahasiswa ini!');
  }

  // Hanya cek duplikat NIM — nama mahasiswa boleh mirip
  const { data: existingMhs } = await supabase
    .from('profiles')
    .select('nim_nip')
    .eq('role', 'mahasiswa')
    .eq('nim_nip', params.nim)
    .limit(1)
    .maybeSingle();

  if (existingMhs) {
    throw new Error(`Mahasiswa dengan NIM "${params.nim}" sudah terdaftar!`);
  }

  await registerUser({
    email: params.email,
    password: params.password,
    name: params.name,
    role: 'mahasiswa',
    nim_nip: params.nim,
    kelas_id: params.kelas_id,
  });

  const kelasNama = params.kelasList.find((k) => k.id === params.kelas_id)?.nama;
  return `Mahasiswa "${params.name}" ke Kelas ${kelasNama}.\nMahasiswa dapat login dengan email dan password yang Anda atur.`;
}

export async function createMatkulAdmin(params: {
  kode: string;
  nama: string;
  sks: string;
  semester: string;
}) {
  if (!params.kode || !params.nama || !params.sks || !params.semester) {
    throw new Error('Semua field harus diisi!');
  }

  // Check for duplicates
  const { data: existing } = await supabase
    .from('matkul')
    .select('kode, nama')
    .or(`kode.eq.${params.kode},nama.eq.${params.nama}`)
    .limit(1)
    .maybeSingle();

  if (existing) {
    if (existing.kode === params.kode) {
      throw new Error(`Mata Kuliah dengan kode "${params.kode}" sudah ada!`);
    }
    if (existing.nama === params.nama) {
      throw new Error(`Mata Kuliah dengan nama "${params.nama}" sudah ada!`);
    }
  }
  
  await createMatkul({
    kode: params.kode,
    nama: params.nama,
    sks: parseInt(params.sks, 10) || 3,
    semester: parseInt(params.semester, 10) || 4,
  });
  
  return `Mata Kuliah "${params.nama}" berhasil ditambahkan!`;
}

export async function deleteUserAdmin(userId: string) {
  const { error } = await supabase.rpc('admin_delete_user', {
    target_user_id: userId
  });
  if (error) throw error;
}

export async function updateUserPasswordAdmin(userId: string, newPassword: string) {
  const { error } = await supabase.rpc('admin_update_user_password', {
    target_user_id: userId,
    new_password: newPassword,
  });
  if (error) throw error;
}

export async function updateDosenMatkulAdmin(dosenId: string, matkulIds: string[]) {
  // Hapus yang lama
  await supabase.from('dosen_matkul').delete().eq('dosen_id', dosenId);
  // Insert yang baru
  if (matkulIds.length > 0) {
    await supabase.from('dosen_matkul').insert(
      matkulIds.map(id => ({ dosen_id: dosenId, matkul_id: id }))
    );
  }
}

export async function updateDosenKelasAdmin(dosenId: string, kelasIds: string[]) {
  // Hapus yang lama
  await supabase.from('dosen_kelas').delete().eq('dosen_id', dosenId);
  // Insert yang baru
  if (kelasIds.length > 0) {
    await supabase.from('dosen_kelas').insert(
      kelasIds.map(id => ({ dosen_id: dosenId, kelas_id: id }))
    );
  }
}
