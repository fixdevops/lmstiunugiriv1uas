import { supabase } from '../lib/supabase';

export async function submitPengajuanIzin(input: {
  mahasiswa_id: string;
  jadwal_id?: string;
  jenis: 'izin' | 'sakit';
  alasan: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
}) {
  const { error } = await supabase.from('pengajuan_izin').insert(input);
  if (error) throw error;
}
