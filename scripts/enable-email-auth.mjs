/**
 * Aktifkan login Email di Supabase (butuh SUPABASE_SERVICE_ROLE_KEY di .env)
 * Jalankan: node scripts/enable-email-auth.mjs
 */
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, '../.env');
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    process.env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
}

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Butuh EXPO_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env');
  process.exit(1);
}

const res = await fetch(`${url}/auth/v1/settings`, {
  method: 'PUT',
  headers: {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    external: { email: true },
    mailer_autoconfirm: true,
  }),
});

const text = await res.text();
console.log('Status:', res.status);
console.log(text);

if (res.ok) {
  console.log('\n✅ Email login diaktifkan. Coba login lagi di app.');
} else {
  console.log('\n❌ Gagal. Aktifkan manual: Dashboard → Authentication → Providers → Email → ON');
}
