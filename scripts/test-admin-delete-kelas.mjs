import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://fmjbthekjxsyrdlkrlrg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtamJ0aGVranhzeXJkbGtybHJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1MDI1MzEsImV4cCI6MjA5NTA3ODUzMX0.F-28F6s87PgOO371z0Q25x7mBijFLBX12JYVftCImPQ';

async function testDeleteKelas() {
  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  await client.auth.signInWithPassword({ email: 'admin@lms.ac.id', password: 'Lms12345!' });

  // 1. Buat Kelas Dummy
  const { data: kls, error: errCreate } = await client.from('kelas').insert({ nama: 'Kelas Test Hapus', semester: 1 }).select().single();
  if (errCreate) {
    console.log('Error create:', errCreate);
    return;
  }
  console.log('Berhasil buat kelas dummy:', kls.id);

  // 2. Hapus Kelas Dummy
  const { data: resDel, error: errDel } = await client.from('kelas').delete().eq('id', kls.id).select();
  console.log('Hasil delete error:', errDel);
  console.log('Hasil delete data:', resDel);

  // 3. Verifikasi apakah masih ada
  const { data: check } = await client.from('kelas').select('*').eq('id', kls.id);
  console.log('Apakah kelas masih ada di DB?', check.length > 0 ? 'YA' : 'TIDAK');
}

testDeleteKelas();
