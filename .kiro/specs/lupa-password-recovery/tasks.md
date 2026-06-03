# Implementation Plan

## Overview

Rencana implementasi ini mengikuti pendekatan exploratory bugfix: tulis tes kondisi bug SEBELUM memperbaiki kode untuk membuktikan bug ada, tulis tes preservation untuk merekam baseline perilaku, baru kemudian implementasikan perbaikan dan verifikasi kedua set tes lulus. Tiga bug diperbaiki: (A) `resetPassword` tidak menyertakan `redirectTo`, (B) `handleDeepLink` tidak mendukung URL query parameter, (C) `RecoveryModal` tidak memiliki field konfirmasi kata sandi.

## Task Dependency Graph

```json
{
  "waves": [
    { "wave": 1, "tasks": ["1"] },
    { "wave": 2, "tasks": ["2"] },
    { "wave": 3, "tasks": ["3.1", "3.2", "3.3", "3.4"] },
    { "wave": 4, "tasks": ["3.5", "3.6"] },
    { "wave": 5, "tasks": ["4"] }
  ]
}
```

## Tasks

- [x] 1. Write bug condition exploration tests (BEFORE implementing fix)
  - **Property 1: Bug Condition** - Tiga Bug Alur Reset Password (redirectTo, URL parsing, confirm field)
  - **CRITICAL**: Tulis tes ini SEBELUM mengimplementasikan perbaikan
  - **GOAL**: Surfacekan counterexample yang membuktikan ketiga bug ada pada kode saat ini
  - **EXPECTED OUTCOME**: Tes GAGAL pada kode yang belum diperbaiki — ini mengkonfirmasi bug ada
  - **DO NOT attempt to fix the test or the code when it fails**
  - **NOTE**: Tes ini meng-encode perilaku yang diharapkan — akan memvalidasi perbaikan ketika lulus setelah implementasi

  **Exploratory A — resetPasswordForEmail tanpa redirectTo (Bug A):**
  - Buat file test di `src/__tests__/recovery/bugConditionA.test.ts`
  - Mock `supabase.auth.resetPasswordForEmail` agar bisa diinspeksi argumennya
  - Panggil `resetPassword('user@test.ac.id')` pada kode UNFIXED
  - Assert mock dipanggil dengan argumen kedua berupa objek yang mengandung `redirectTo` yang dimulai dengan `lmsapp://`
  - Dokumentasikan counterexample: argumen kedua adalah `undefined` → `isBugConditionA(callArgs)` bernilai `true`
  - Run test → **EXPECTED FAILURE** (argumen kedua undefined pada kode asli)

  **Exploratory B — URL query parameter tidak mengaktifkan isRecoveryMode (Bug B):**
  - Buat file test di `src/__tests__/recovery/bugConditionB.test.ts`
  - Simulasikan deep link event dengan URL: `lmsapp://reset-password?access_token=TOKEN&refresh_token=REFRESH&type=recovery`
  - Assert `isRecoveryMode === true` setelah event diproses
  - Dokumentasikan counterexample: `isRecoveryMode` tetap `false` karena hanya hash fragment yang diparsed
  - `isBugConditionB(url)` = url mengandung `type=recovery` + token di `?` (query param) + tidak di `#` (hash) → `true`
  - Run test → **EXPECTED FAILURE** (hanya hash `#` yang dibaca kode asli)

  **Exploratory C — RecoveryModal tidak memiliki field konfirmasi (Bug C):**
  - Buat file test di `src/__tests__/recovery/bugConditionC.test.ts`
  - Render `RecoveryModal` dengan `isRecoveryMode = true`
  - Assert ada dua `TextInput` (field password + field konfirmasi) yang dirender
  - Isi hanya satu field dengan password valid (`newPassword = 'abc123'`, `confirmPassword = ''`)
  - Assert `completeRecovery` TIDAK dipanggil
  - Dokumentasikan counterexample: hanya ada satu field, `completeRecovery` langsung dipanggil tanpa validasi konfirmasi
  - `isBugConditionC(componentState)` = `confirmPassword IS UNDEFINED` OR `confirmPasswordField IS NOT RENDERED` → `true`
  - Run test → **EXPECTED FAILURE** (kode asli hanya punya satu TextInput)

  - Mark task complete ketika ketiga tes ditulis, dijalankan, dan kegagalannya didokumentasikan
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 2. Write preservation property tests (BEFORE implementing fix)
  - **Property 2: Preservation** - Perilaku Non-Bug (Login, Logout, Non-Recovery Deep Link, Validasi Minimal)
  - **IMPORTANT**: Ikuti metodologi observation-first: jalankan kode UNFIXED dengan input non-bug, observasi output, tulis tes
  - **EXPECTED OUTCOME**: Tes LULUS pada kode yang belum diperbaiki (ini mengkonfirmasi baseline yang harus dipertahankan)

  **Observasi pada kode UNFIXED:**
  - `login('dosen@unugiri.ac.id', 'password')` → mengembalikan profil dan menetapkan sesi (behavior tidak berubah)
  - `logout()` → menghapus sesi dan `user` di-set `null`
  - `handleDeepLink({ url: 'lmsapp://other?type=login' })` → `isRecoveryMode` tetap `false`
  - `handleDeepLink({ url: 'lmsapp://reset#access_token=X&refresh_token=Y&type=recovery' })` → `isRecoveryMode = true` (hash format sudah bekerja)
  - `handleUpdate` dengan `newPassword.length < 6` → Alert 'Password minimal 6 karakter', tidak memanggil `completeRecovery`
  - Tombol "Batal" → memanggil `cancelRecovery()`
  - `completeRecovery('newpass123')` berhasil → `isRecoveryMode = false` dan notifikasi berhasil ditampilkan

  **Property-based preservation tests:**
  - Buat file test di `src/__tests__/recovery/preservation.test.ts`
  - **For all URL** yang tidak mengandung `type=recovery` → `isRecoveryMode` HARUS tetap `false` (generate berbagai varian URL: tanpa scheme, path berbeda, query param lain, string kosong)
  - **For all (email, password)** pasangan → `login()` menghasilkan perilaku identik dengan kode asli (mock Supabase)
  - URL berformat hash `lmsapp://reset#access_token=X&refresh_token=Y&type=recovery` → `isRecoveryMode = true` (regression preservation)
  - `handleUpdate` dengan `newPassword.length < 6` → Alert muncul, `completeRecovery` tidak dipanggil (min-length tetap berjalan)
  - Tombol "Batal" → `cancelRecovery()` dipanggil
  - `completeRecovery` sukses → `isRecoveryMode` diset `false`

  - Jalankan semua preservation tests pada kode UNFIXED
  - Verifikasi semua tes LULUS sebelum melanjutkan ke implementasi
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [x] 3. Fix alur reset password — redirectTo, URL parsing, dan confirm field

  - [x] 3.1 Perbaiki `resetPassword` di `src/context/SupabaseContext.tsx` — tambahkan `redirectTo`
    - Tambahkan argumen kedua pada pemanggilan `supabase.auth.resetPasswordForEmail`
    - Ubah dari: `supabase.auth.resetPasswordForEmail(email.trim().toLowerCase())`
    - Ubah menjadi: `supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: 'lmsapp://reset-password?type=recovery' })`
    - Pastikan nilai `redirectTo` dimulai dengan `lmsapp://` dan mengandung `type=recovery`
    - _Bug_Condition: `isBugConditionA(callArgs)` → `callArgs.options IS UNDEFINED OR callArgs.options.redirectTo IS UNDEFINED OR NOT callArgs.options.redirectTo.startsWith('lmsapp://')`_
    - _Expected_Behavior: `supabase.auth.resetPasswordForEmail` dipanggil dengan `{ redirectTo: 'lmsapp://reset-password?type=recovery' }` sebagai argumen kedua_
    - _Preservation: Pemanggilan `resetPasswordForEmail` hanya menambahkan argumen opsional; alur login, logout, dan fungsi lain tidak berubah_
    - _Requirements: 2.1_

  - [x] 3.2 Perbaiki `handleDeepLink` di `src/context/SupabaseContext.tsx` — tambahkan dukungan query parameter
    - Ekstrak logika parse query string ke helper function `parseQueryString(str: string): Record<string, string>` untuk menghindari duplikasi
    - Setelah blok parsing hash yang sudah ada, tambahkan blok fallback untuk parsing query parameter
    - Ekstrak bagian setelah `?` menggunakan `url.split('?')[1]`
    - Gunakan `parseQueryString` yang sama untuk mem-parse key-value pair
    - Jika `access_token` dan `refresh_token` ditemukan di query param, panggil `supabase.auth.setSession` dan `setIsRecoveryMode(true)`
    - Pertahankan blok hash fragment yang ada agar URL format lama tetap berfungsi (preservation Bug B)
    - _Bug_Condition: `isBugConditionB(url)` → `url.includes('type=recovery') AND url.includes('?') AND url.split('?')[1].includes('access_token') AND NOT url.includes('#')`_
    - _Expected_Behavior: Kedua format URL (`?` query param dan `#` hash fragment) yang mengandung `type=recovery` + token valid → `isRecoveryMode = true` dan `setSession` dipanggil_
    - _Preservation: URL tanpa `type=recovery` tetap menghasilkan `isRecoveryMode = false`; hash format yang sudah bekerja tetap bekerja_
    - _Requirements: 2.2, 3.3_

  - [x] 3.3 Perbaiki `RecoveryModal.tsx` — tambahkan field konfirmasi dan validasi kecocokan
    - Tambahkan state baru: `const [confirmPassword, setConfirmPassword] = useState('');`
    - Tambahkan `TextInput` kedua dengan label "Konfirmasi Kata Sandi Baru", `secureTextEntry`, `value={confirmPassword}`, `onChangeText={setConfirmPassword}`
    - Di fungsi `handleUpdate`, tambahkan validasi kecocokan SEBELUM validasi panjang minimum:
      `if (newPassword !== confirmPassword) { Alert.alert('Error', 'Konfirmasi kata sandi tidak cocok.'); return; }`
    - Pertahankan validasi panjang minimum yang sudah ada: `if (newPassword.length < 6) { Alert.alert('Error', 'Password minimal 6 karakter.'); return; }`
    - Urutan validasi: (1) kecocokan → (2) panjang minimum → (3) panggil `completeRecovery`
    - _Bug_Condition: `isBugConditionC(componentState)` → `componentState.confirmPassword IS UNDEFINED OR confirmPasswordField IS NOT RENDERED`_
    - _Expected_Behavior: Ketika `newPassword !== confirmPassword`, Alert tampil dan `completeRecovery` TIDAK dipanggil; ketika cocok dan ≥ 6 karakter, `completeRecovery` dipanggil_
    - _Preservation: Tombol "Batal" tetap memanggil `cancelRecovery()`; validasi panjang minimum tetap berjalan; notifikasi keberhasilan tetap ditampilkan_
    - _Requirements: 2.3, 3.4, 3.5, 3.6_

  - [x] 3.4 Konfigurasi Supabase Dashboard (non-code step)
    - Buka Supabase Dashboard → Authentication → URL Configuration → Redirect URLs
    - Tambahkan `lmsapp://reset-password` ke daftar Redirect URLs yang diizinkan
    - Tanpa konfigurasi ini, parameter `redirectTo` akan ditolak oleh Supabase
    - _Requirements: 2.1_

  - [x] 3.5 Verify bug condition exploration tests now pass
    - **Property 1: Expected Behavior** - Tiga Bug Alur Reset Password Telah Diperbaiki
    - **IMPORTANT**: Jalankan ulang TES YANG SAMA dari task 1 — JANGAN tulis tes baru
    - Tes dari task 1 meng-encode perilaku yang diharapkan
    - Ketika tes ini lulus, artinya perilaku yang diharapkan terpenuhi

    - Re-run Exploratory A (`bugConditionA.test.ts`): `resetPasswordForEmail` sekarang dipanggil dengan `redirectTo: 'lmsapp://reset-password?type=recovery'`
    - Re-run Exploratory B (`bugConditionB.test.ts`): URL query param sekarang mengaktifkan `isRecoveryMode = true`
    - Re-run Exploratory C (`bugConditionC.test.ts`): `RecoveryModal` kini memiliki dua TextInput dan memblokir submit saat password tidak cocok
    - **EXPECTED OUTCOME**: Semua tiga tes LULUS (mengkonfirmasi ketiga bug telah diperbaiki)
    - _Requirements: 2.1, 2.2, 2.3_

  - [x] 3.6 Verify preservation tests still pass
    - **Property 2: Preservation** - Tidak Ada Regresi Setelah Perbaikan
    - **IMPORTANT**: Jalankan ulang TES YANG SAMA dari task 2 — JANGAN tulis tes baru
    - Re-run `preservation.test.ts`
    - **EXPECTED OUTCOME**: Semua preservation tests LULUS (mengkonfirmasi tidak ada regresi)
    - Pastikan: login normal masih bekerja, logout masih bekerja, URL non-recovery masih diabaikan, URL hash format lama masih mengaktifkan recovery, validasi panjang minimum masih berjalan, tombol "Batal" masih memanggil `cancelRecovery()`

- [x] 4. Checkpoint — Pastikan semua tes lulus
  - Jalankan seluruh test suite: `npx jest src/__tests__/recovery/ --runInBand`
  - Pastikan Property 1 (Bug Condition) lulus — membuktikan ketiga bug telah diperbaiki
  - Pastikan Property 2 (Preservation) lulus — membuktikan tidak ada regresi
  - Lakukan smoke test manual end-to-end jika memungkinkan: klik "Lupa Password" → isi email → assert email dikirim → simulasikan deep link query param → assert `RecoveryModal` muncul → isi dua field password yang cocok → assert password tersimpan
  - Tanyakan kepada user jika ada pertanyaan atau ketidakpastian sebelum menganggap selesai


## Notes

**Property-Based Testing Approach:**
- Property 1 (Bug Condition) dan Property 2 (Preservation) menggunakan format **Property N:** untuk hover status tracking
- Exploratory tests HARUS GAGAL pada kode unfixed (ini membuktikan bug ada)
- Preservation tests HARUS LULUS pada kode unfixed (ini merekam baseline)
- Setelah fix: Property 1 harus LULUS (bug diperbaiki), Property 2 tetap LULUS (tidak ada regresi)

**Bug Condition Pseudocode:**
- `isBugConditionA(callArgs)` = `callArgs.options IS UNDEFINED OR callArgs.options.redirectTo IS UNDEFINED OR NOT callArgs.options.redirectTo.startsWith('lmsapp://')`
- `isBugConditionB(url)` = `url.includes('type=recovery') AND url.includes('?') AND url.split('?')[1].includes('access_token') AND NOT (url.includes('#') AND url.split('#')[1].includes('access_token'))`
- `isBugConditionC(componentState)` = `componentState.confirmPassword IS UNDEFINED OR confirmPasswordField IS NOT RENDERED`

**Expected Behavior Pseudocode:**
- `expectedBehavior_A(callArgs)` = `callArgs.options.redirectTo` dimulai dengan `lmsapp://` dan mengandung `type=recovery`
- `expectedBehavior_B(url, context)` = Untuk semua URL `type=recovery` dengan token (query param atau hash), `context.isRecoveryMode === true` dan `setSession` dipanggil
- `expectedBehavior_C(newPwd, confirmPwd)` = Jika `newPwd !== confirmPwd` maka `completeRecovery` tidak dipanggil dan Alert ditampilkan; jika cocok dan ≥ 6 karakter maka `completeRecovery` dipanggil

**Preservation Domain:**
- Non-bug URLs (tidak mengandung `type=recovery` atau URL dengan format lain) harus menghasilkan perilaku identik
- Login/logout alur tidak berubah
- Hash fragment format (`#`) yang sudah bekerja harus tetap bekerja
- Validasi minimum 6 karakter harus tetap berjalan
- Tombol "Batal" harus tetap memanggil `cancelRecovery()`

**Test Framework:**
- Gunakan Jest + React Native Testing Library untuk komponen
- Mock `supabase.auth.*` menggunakan `jest.mock` untuk unit tests
- Untuk property-based testing, pertimbangkan library fast-check atau generate manual berbagai varian input
