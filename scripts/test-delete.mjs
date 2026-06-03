import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://fmjbthekjxsyrdlkrlrg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtamJ0aGVranhzeXJkbGtybHJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1MDI1MzEsImV4cCI6MjA5NTA3ODUzMX0.F-28F6s87PgOO371z0Q25x7mBijFLBX12JYVftCImPQ';

async function testDelete() {
  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  await client.auth.signInWithPassword({ email: 'admin@lms.ac.id', password: 'Lms12345!' });

  const { data: testUser } = await client.from('profiles').select('*').neq('role', 'admin').limit(1).single();
  
  if (testUser) {
    const { error } = await client.from('profiles').delete().eq('id', testUser.id);
    console.log('Error deleting profile:', error);
  }
}

testDelete();
