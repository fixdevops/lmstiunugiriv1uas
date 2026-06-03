import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://fmjbthekjxsyrdlkrlrg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtamJ0aGVranhzeXJkbGtybHJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1MDI1MzEsImV4cCI6MjA5NTA3ODUzMX0.F-28F6s87PgOO371z0Q25x7mBijFLBX12JYVftCImPQ';

async function testRpcDelete() {
  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  await client.auth.signInWithPassword({ email: 'admin@lms.ac.id', password: 'Lms12345!' });

  // Cari mahasiswa dummy (atau buat satu kalau nggak ada)
  const { data: mhsList } = await client.from('profiles').select('*').eq('role', 'mahasiswa').limit(1);
  if (!mhsList || mhsList.length === 0) {
    console.log('Tidak ada mahasiswa untuk dites');
    return;
  }

  const mhs = mhsList[0];
  console.log('Mencoba hapus via RPC admin_delete_user:', mhs.id);

  const { error } = await client.rpc('admin_delete_user', {
    target_user_id: mhs.id
  });

  console.log('Hasil RPC error:', error);
  
  // Verifikasi
  const { data: checkAuth } = await client.from('profiles').select('*').eq('id', mhs.id);
  console.log('Apakah di profiles masih ada?', checkAuth?.length > 0 ? 'YA' : 'TIDAK');
}

testRpcDelete();
