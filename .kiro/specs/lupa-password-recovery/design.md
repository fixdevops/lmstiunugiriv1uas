# Lupa Password Recovery Bugfix Design

## Overview

Fitur pemulihan kata sandi (Lupa Password) pada aplikasi LMS Mobile (React Native + Expo) mengalami tiga bug yang saling terkait sehingga alur reset password tidak dapat diselesaikan secara penuh. Bug pertama ada di `SupabaseContext.tsx` — fungsi `resetPassword` memanggil `supabase.auth.resetPasswordForEmail` tanpa opsi `redirectTo`, sehingga email yang dikirim Supabase tidak memuat deep link yang membuka aplikasi mobile. Bug kedua juga ada di `SupabaseContext.tsx` — fungsi `handleDeepLink` hanya mem-parse token dari hash fragment (`#`) dan mengabaikan query parameter (`?`), sehingga URL recovery berformat `?access_token=...` tidak pernah mengaktifkan `isRecoveryMode`. Bug ketiga ada di `RecoveryModal.tsx` — komponen hanya memiliki satu field password tanpa field konfirmasi, sehingga pengguna bisa menyimpan kata sandi yang salah ketik.

Strategi perbaikan bersifat minimal dan tersasar: (1) menambahkan opsi `redirectTo` pada pemanggilan `resetPasswordForEmail`, (2) memperluas logika parsing deep link agar mendukung kedua format URL, dan (3) menambahkan field "Konfirmasi Kata Sandi Baru" beserta validasi kecocokan di `RecoveryModal`. Tidak ada perubahan pada alur autentikasi, logout, atau fungsi lain di luar ketiga titik tersebut.

---

## Glossary

- **Bug_Condition (C)**: Kondisi yang memicu bug — tiga situasi berbeda yang menyebabkan alur reset password gagal diselesaikan.
- **Property (P)**: Perilaku yang diharapkan ketika kondisi bug terpenuhi — alur reset password berjalan penuh dari email hingga penyimpanan kata sandi baru.
- **Preservation**: Perilaku yang harus tetap tidak berubah setelah perbaikan — login normal, logout, validasi panjang minimum, dan alur lain yang tidak terkait reset password.
- **`resetPassword(email)`**: Fungsi di `src/context/SupabaseContext.tsx` yang memanggil `supabase.auth.resetPasswordForEmail`. Saat ini tidak menyertakan `redirectTo`.
- **`handleDeepLink(event)`**: Fungsi di `src/context/SupabaseContext.tsx` yang dipanggil oleh `Linking.addEventListener`. Saat ini hanya mem-parse hash fragment (`#`) dan mengabaikan query parameter (`?`).
- **`RecoveryModal`**: Komponen di `src/components/RecoveryModal.tsx` yang ditampilkan ketika `isRecoveryMode === true`. Saat ini hanya memiliki satu field password.
- **`isRecoveryMode`**: State boolean di `SupabaseContext` yang mengontrol visibilitas `RecoveryModal`.
- **`completeRecovery(newPassword)`**: Fungsi di `SupabaseContext` yang memanggil `supabase.auth.updateUser` dan menetapkan `isRecoveryMode = false`.
- **Deep link scheme**: Skema URL aplikasi yang dikonfigurasi sebagai `lmsapp` di `app.json` (field `expo.scheme`).
- **Recovery URL**: URL yang dikirim Supabase melalui email, mengandung `access_token`, `refresh_token`, dan `type=recovery` — bisa dalam format hash fragment atau query parameter.

---

## Bug Details

### Bug Condition

Bug terjadi dalam tiga situasi berbeda dalam satu alur end-to-end yang sama. Alur reset password gagal karena setidaknya satu dari ketiga kondisi berikut terpenuhi.

**Bug A — Missing `redirectTo`:**

Fungsi `resetPassword` dipanggil tanpa opsi `redirectTo`, sehingga Supabase mengirim email dengan tautan yang mengarah ke domain web default, bukan ke deep link `lmsapp://`. Tautan tersebut tidak membuka aplikasi mobile.

**Formal Specification Bug A:**
```
FUNCTION isBugConditionA(callArgs)
  INPUT: callArgs = argumen yang diberikan ke supabase.auth.resetPasswordForEmail
  OUTPUT: boolean

  RETURN callArgs.options IS UNDEFINED
         OR callArgs.options.redirectTo IS UNDEFINED
         OR NOT callArgs.options.redirectTo.startsWith('lmsapp://')
END FUNCTION
```

**Bug B — Hash-only URL parsing:**

Fungsi `handleDeepLink` hanya mem-parse bagian setelah `#`, sehingga URL berformat `lmsapp://reset-password?access_token=X&refresh_token=Y&type=recovery` tidak pernah mengekstrak token, dan `isRecoveryMode` tetap `false`.

**Formal Specification Bug B:**
```
FUNCTION isBugConditionB(url)
  INPUT: url berupa string deep link
  OUTPUT: boolean

  hasRecoveryType    = url.includes('type=recovery')
  hasQueryToken      = url.includes('?') AND url.split('?')[1].includes('access_token')
  hasNoHashToken     = NOT (url.includes('#') AND url.split('#')[1].includes('access_token'))

  RETURN hasRecoveryType AND hasQueryToken AND hasNoHashToken
END FUNCTION
```

**Bug C — No confirm password field:**

`RecoveryModal` menerima input satu kata sandi dan langsung mengirimnya ke `completeRecovery` tanpa meminta konfirmasi. Tidak ada proteksi terhadap kesalahan ketik.

**Formal Specification Bug C:**
```
FUNCTION isBugConditionC(componentState)
  INPUT: componentState = state RecoveryModal saat ini
  OUTPUT: boolean

  RETURN componentState.confirmPassword IS UNDEFINED
         OR componentState.confirmPasswordField IS NOT RENDERED
END FUNCTION
```

### Examples

**Bug A:**
- Pengguna memasukkan email dan menekan "Kirim Tautan". Email diterima, tetapi tautan di dalamnya membuka browser web, bukan aplikasi mobile. → **Seharusnya**: tautan membuka `lmsapp://reset-password?type=recovery&...` dan aplikasi mobile terbuka langsung.

**Bug B:**
- Supabase mengirim URL: `lmsapp://reset-password?access_token=eyJ...&refresh_token=abc&type=recovery`. Pengguna mengetuk tautan, aplikasi terbuka, tetapi `RecoveryModal` tidak muncul karena `isRecoveryMode` tetap `false`. → **Seharusnya**: token terdeteksi, sesi diset, `isRecoveryMode = true`, `RecoveryModal` muncul.
- URL dengan hash (format lama): `lmsapp://reset-password#access_token=eyJ...&refresh_token=abc&type=recovery`. → Ini sudah berfungsi dengan kode saat ini, harus tetap berfungsi setelah perbaikan (preservation).

**Bug C:**
- Pengguna berhasil masuk ke `RecoveryModal`, mengetik `paswword123` (typo) lalu menekan "Simpan Kata Sandi". Password tersimpan dengan typo tanpa ada peringatan. → **Seharusnya**: ada field konfirmasi; jika tidak cocok, muncul pesan kesalahan "Konfirmasi kata sandi tidak cocok."

**Edge case:**
- Pengguna mengetik kata sandi baru yang valid di field pertama tetapi mengosongkan field konfirmasi. → Sistem harus memblokir penyimpanan dan menampilkan pesan kesalahan.

---

## Expected Behavior

### Preservation Requirements

**Perilaku yang Harus Tetap Tidak Berubah:**
- Login dengan email dan password yang valid harus tetap bekerja dan mengarahkan ke dashboard sesuai peran.
- Logout harus tetap menghapus sesi dan mengembalikan pengguna ke layar login.
- Deep link yang bukan bertipe `type=recovery` (termasuk URL kosong, URL lain, atau deep link fitur lain) harus tetap diabaikan tanpa mengaktifkan `isRecoveryMode`.
- Validasi panjang minimum 6 karakter di `RecoveryModal` harus tetap berjalan meskipun field konfirmasi ditambahkan.
- Tombol "Batal" di `RecoveryModal` harus tetap memanggil `cancelRecovery()` yang menetapkan `isRecoveryMode = false` dan melakukan logout.
- Setelah `completeRecovery` berhasil, `isRecoveryMode` harus tetap diset ke `false` dan notifikasi keberhasilan harus tetap ditampilkan.
- URL recovery berformat hash fragment (`#`) yang sudah berjalan sebelumnya harus tetap berfungsi setelah perbaikan Bug B.

**Scope:**
Semua input yang tidak melibatkan tiga kondisi bug di atas harus sepenuhnya tidak terpengaruh oleh perbaikan. Ini mencakup:
- Semua pemanggilan fungsi selain `resetPassword`, `handleDeepLink`, dan UI `RecoveryModal`.
- Semua komponen layar selain `RecoveryModal`.
- Semua interaksi pengguna selain: permintaan reset password, pengetukan tautan recovery, dan pengisian form recovery.

---

## Hypothesized Root Cause

Berdasarkan analisis kode di `src/context/SupabaseContext.tsx` dan `src/components/RecoveryModal.tsx`:

1. **Bug A — Opsi `resetPasswordForEmail` tidak lengkap**: Fungsi `resetPassword` pada baris 151-155 di `SupabaseContext.tsx` memanggil `supabase.auth.resetPasswordForEmail(email.trim().toLowerCase())` tanpa argumen kedua. Supabase SDK mendukung parameter opsional `{ redirectTo: string }` pada fungsi ini. Tanpa `redirectTo`, Supabase menggunakan URL redirect default yang dikonfigurasi di dashboard (biasanya domain web), bukan deep link mobile.

2. **Bug B — Hanya hash fragment yang diparse**: Fungsi `handleDeepLink` pada baris 65-82 mengekstrak token hanya dengan `url.split('#')[1]`. Beberapa versi Supabase atau konfigurasi email tertentu mengirim token sebagai query parameter (`?`) bukan hash fragment. Kode saat ini tidak memiliki fallback ke `url.split('?')[1]`, sehingga format URL query parameter tidak pernah mengaktifkan mode recovery.

3. **Bug C — Field konfirmasi tidak pernah diimplementasikan**: `RecoveryModal.tsx` hanya memiliki satu state `newPassword` dan satu `TextInput`. Tidak ada state `confirmPassword`, tidak ada perbandingan, dan tidak ada pesan kesalahan untuk ketidakcocokan. Ini adalah kelalaian implementasi awal.

4. **Tidak Ada Deep Link Scheme di Supabase Dashboard**: Meskipun `app.json` sudah mendefinisikan `scheme: "lmsapp"`, Supabase tidak akan menggunakannya secara otomatis. URL redirect harus secara eksplisit disebutkan di pemanggilan `resetPasswordForEmail` dan/atau dikonfigurasi di Supabase Auth Redirect URLs settings.

---

## Correctness Properties

Property 1: Bug Condition A — resetPasswordForEmail Menyertakan Deep Link redirectTo

_For any_ pemanggilan fungsi `resetPassword(email)` dengan email yang valid, fungsi yang telah diperbaiki SHALL memanggil `supabase.auth.resetPasswordForEmail` dengan argumen kedua berupa objek yang mengandung `redirectTo` yang dimulai dengan `lmsapp://` dan mengandung `type=recovery`, sehingga email yang dikirim Supabase memuat tautan yang membuka aplikasi mobile secara langsung.

**Validates: Requirements 2.1**

---

Property 2: Bug Condition B — handleDeepLink Mendeteksi Token dari Query Parameter

_For any_ URL deep link yang mengandung `type=recovery` beserta `access_token` dan `refresh_token` baik sebagai query parameter (`?`) maupun sebagai hash fragment (`#`), fungsi `handleDeepLink` yang telah diperbaiki SHALL berhasil mengekstrak kedua token, memanggil `supabase.auth.setSession`, dan menetapkan `isRecoveryMode = true`.

**Validates: Requirements 2.2**

---

Property 3: Bug Condition C — RecoveryModal Memvalidasi Kecocokan Kata Sandi

_For any_ percobaan penyimpanan di `RecoveryModal` di mana nilai field "Kata Sandi Baru" dan field "Konfirmasi Kata Sandi Baru" tidak identik, fungsi `handleUpdate` yang telah diperbaiki SHALL menampilkan pesan kesalahan dan SHALL NOT memanggil `completeRecovery`, sehingga kata sandi dengan typo tidak tersimpan.

**Validates: Requirements 2.3**

---

Property 4: Preservation — Non-Recovery Deep Link Tidak Mengaktifkan isRecoveryMode

_For any_ URL deep link di mana `type=recovery` tidak ada dalam string URL, fungsi `handleDeepLink` yang telah diperbaiki SHALL menghasilkan perilaku yang identik dengan fungsi asli — yaitu `isRecoveryMode` tetap `false` dan tidak ada pemanggilan `supabase.auth.setSession`.

**Validates: Requirements 3.3**

---

Property 5: Preservation — Alur Login Normal Tidak Berubah

_For any_ pasangan (email, password) yang diberikan ke fungsi `login`, fungsi tersebut SHALL menghasilkan perilaku yang identik dengan kode asli — tidak ada perubahan pada logika autentikasi, error handling, atau profil loading.

**Validates: Requirements 3.1**

---

## Fix Implementation

### Changes Required

Perbaikan mencakup dua file dengan perubahan minimal dan tersasar.

---

**File 1**: `src/context/SupabaseContext.tsx`

**Fungsi 1**: `resetPassword`

**Perubahan Spesifik:**
1. **Tambahkan opsi `redirectTo`**: Ubah pemanggilan `supabase.auth.resetPasswordForEmail` agar menyertakan argumen kedua `{ redirectTo: 'lmsapp://reset-password?type=recovery' }`.
   - Sebelum: `supabase.auth.resetPasswordForEmail(email.trim().toLowerCase())`
   - Sesudah: `supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: 'lmsapp://reset-password?type=recovery' })`

**Fungsi 2**: `handleDeepLink`

**Perubahan Spesifik:**
2. **Tambahkan fallback parsing query parameter**: Setelah upaya parse hash fragment gagal (hashPart adalah `undefined` atau tidak mengandung token), tambahkan blok yang mem-parse query parameter dari URL.
   - Ekstrak bagian setelah `?` menggunakan `url.split('?')[1]`
   - Parse key-value pair dengan logika yang sama (split `&` lalu split `=`)
   - Jika `access_token` dan `refresh_token` ditemukan, panggil `supabase.auth.setSession` dan `setIsRecoveryMode(true)`
3. **Refactor menjadi helper function** (opsional tapi direkomendasikan): Ekstrak logika parse query string ke fungsi `parseQueryString(str: string): Record<string, string>` untuk menghindari duplikasi antara parsing hash dan query parameter.

---

**File 2**: `src/components/RecoveryModal.tsx`

**Perubahan Spesifik:**
4. **Tambahkan state `confirmPassword`**: Tambahkan `const [confirmPassword, setConfirmPassword] = useState('');`
5. **Tambahkan TextInput kedua**: Render field "Konfirmasi Kata Sandi Baru" di bawah field pertama, dengan `secureTextEntry`, `value={confirmPassword}`, dan `onChangeText={setConfirmPassword}`.
6. **Tambahkan validasi kecocokan di `handleUpdate`**: Sebelum validasi panjang minimum, periksa `if (newPassword !== confirmPassword)` dan tampilkan `Alert.alert('Error', 'Konfirmasi kata sandi tidak cocok.')` lalu `return` — tanpa memanggil `completeRecovery`.
7. **Reset state konfirmasi**: Tambahkan reset `confirmPassword` ke string kosong di bagian cleanup jika diperlukan (opsional, karena Modal akan diremount).

---

### Konfigurasi Supabase Dashboard (Non-Code)

8. **Tambahkan Redirect URL di Supabase Dashboard**: Di Supabase Dashboard → Authentication → URL Configuration → Redirect URLs, tambahkan `lmsapp://reset-password` agar Supabase mengizinkan redirect ke deep link tersebut. Tanpa ini, `redirectTo` akan ditolak oleh Supabase.

---

## Testing Strategy

### Validation Approach

Strategi pengujian mengikuti pendekatan dua fase: pertama, surfacekan counterexample yang mendemonstrasikan bug pada kode yang belum diperbaiki (exploratory), kemudian verifikasi perbaikan bekerja dengan benar dan tidak memecah perilaku yang ada (fix checking & preservation checking).

---

### Exploratory Bug Condition Checking

**Goal**: Mendemonstrasikan bug pada kode SEBELUM diperbaiki. Konfirmasi atau sanggah hipotesis root cause.

**Test Plan**: Tulis unit test yang memanggil fungsi asli dan assertsi perilaku yang seharusnya — test akan gagal pada kode unfixed, mengkonfirmasi bug.

**Test Cases:**

1. **Exploratory A — resetPasswordForEmail tanpa redirectTo** (akan gagal pada unfixed code):
   - Mock `supabase.auth.resetPasswordForEmail`
   - Panggil `resetPassword('user@test.com')`
   - Assert mock dipanggil dengan argumen kedua yang mengandung `redirectTo` yang dimulai dengan `lmsapp://`
   - *Kode unfixed*: argumen kedua adalah `undefined` → test gagal ✓

2. **Exploratory B — URL query param tidak mengaktifkan isRecoveryMode** (akan gagal pada unfixed code):
   - Simulasikan deep link event dengan URL `lmsapp://reset-password?access_token=TOKEN&refresh_token=REFRESH&type=recovery`
   - Assert `isRecoveryMode === true` setelah event
   - *Kode unfixed*: hanya hash yang diparsed, `isRecoveryMode` tetap `false` → test gagal ✓

3. **Exploratory C — Submit tanpa confirm password tidak diblokir** (akan gagal pada unfixed code):
   - Render `RecoveryModal`, isi satu field dengan password valid
   - Assert ada field konfirmasi yang dirender
   - *Kode unfixed*: field konfirmasi tidak ada → test gagal ✓

**Expected Counterexamples:**
- `supabase.auth.resetPasswordForEmail` dipanggil tanpa opsi apapun
- `isRecoveryMode` tetap `false` meskipun URL mengandung token valid sebagai query parameter
- `RecoveryModal` tidak memiliki field konfirmasi dan `completeRecovery` dipanggil dengan satu input saja

---

### Fix Checking

**Goal**: Verifikasi bahwa untuk semua input di mana kondisi bug terpenuhi, fungsi yang telah diperbaiki menghasilkan perilaku yang diharapkan.

**Pseudocode:**
```
FOR ALL email WHERE isValidEmail(email) DO
  result := resetPassword_fixed(email)
  ASSERT supabase.auth.resetPasswordForEmail called WITH redirectTo starting 'lmsapp://'
END FOR

FOR ALL url WHERE isBugConditionB(url) DO
  result := handleDeepLink_fixed({ url })
  ASSERT isRecoveryMode === true
  ASSERT supabase.auth.setSession WAS CALLED
END FOR

FOR ALL (newPwd, confirmPwd) WHERE newPwd != confirmPwd DO
  result := handleUpdate_fixed(newPwd, confirmPwd)
  ASSERT completeRecovery NOT CALLED
  ASSERT error message displayed
END FOR
```

---

### Preservation Checking

**Goal**: Verifikasi bahwa untuk semua input di mana kondisi bug TIDAK terpenuhi, fungsi yang telah diperbaiki menghasilkan hasil yang identik dengan fungsi asli.

**Pseudocode:**
```
FOR ALL url WHERE NOT url.includes('type=recovery') DO
  ASSERT handleDeepLink_original({ url }) EQUIVALENT TO handleDeepLink_fixed({ url })
  -- isRecoveryMode tetap false pada keduanya
END FOR

FOR ALL (email, password) DO
  ASSERT login_original(email, password) EQUIVALENT TO login_fixed(email, password)
END FOR

FOR ALL url WHERE url.includes('#') AND url.includes('type=recovery') DO
  -- URL hash format yang sudah bekerja harus tetap bekerja
  ASSERT handleDeepLink_fixed({ url }) sets isRecoveryMode = true
END FOR
```

**Testing Approach**: Property-based testing sangat direkomendasikan untuk preservation checking `handleDeepLink` karena:
- Dapat menghasilkan banyak varian URL secara otomatis (dengan/tanpa scheme, berbagai path, berbagai parameter)
- Menangkap edge case yang mungkin terlewat oleh unit test manual
- Memberikan jaminan kuat bahwa non-recovery URL tidak pernah mengaktifkan `isRecoveryMode`

---

### Unit Tests

- **SupabaseContext — `resetPassword`**: Mock `supabase.auth.resetPasswordForEmail`; assert `redirectTo: 'lmsapp://reset-password?type=recovery'` ada di argumen kedua.
- **SupabaseContext — `handleDeepLink` format query param**: Simulasi event URL query param; assert `setSession` dipanggil dan `isRecoveryMode = true`.
- **SupabaseContext — `handleDeepLink` format hash fragment**: Simulasi event URL hash; assert `setSession` dipanggil dan `isRecoveryMode = true` (regression test).
- **SupabaseContext — `handleDeepLink` non-recovery URL**: Simulasi berbagai URL tanpa `type=recovery`; assert `isRecoveryMode` tetap `false`.
- **RecoveryModal — render confirm field**: Assert komponen merender dua TextInput untuk password.
- **RecoveryModal — mismatch validation**: Assert `completeRecovery` tidak dipanggil ketika dua password berbeda.
- **RecoveryModal — match validation**: Assert `completeRecovery` dipanggil ketika dua password identik dan panjang ≥ 6.
- **RecoveryModal — min-length preserved**: Assert error muncul jika password < 6 karakter, bahkan dengan confirm field sekalipun.
- **RecoveryModal — cancel preserved**: Assert `cancelRecovery` dipanggil ketika tombol "Batal" ditekan.

---

### Property-Based Tests

- **Property 2 (URL parsing)**: Generate URL dalam berbagai format (query param, hash, campuran) yang mengandung `type=recovery` dengan token valid → semua harus menghasilkan `isRecoveryMode = true` dan `setSession` dipanggil dengan token yang benar.
- **Property 4 (Non-recovery URL preservation)**: Generate URL acak yang tidak mengandung `type=recovery` → `isRecoveryMode` harus tetap `false` pada semua kasus.
- **Property 3 (Confirm password)**: Generate pasangan (newPassword, confirmPassword) yang tidak identik → `completeRecovery` tidak boleh pernah dipanggil.
- **Property 5 (Login preservation)**: Generate berbagai pasangan (email, password) → perilaku `login()` harus identik sebelum dan sesudah fix (mock Supabase di kedua kasus).

---

### Integration Tests

- **Alur penuh reset password**: Simulasikan klik "Lupa Password" → isi email → kirim → assert `resetPasswordForEmail` dipanggil dengan `redirectTo` → simulasikan deep link masuk dengan token query param → assert `RecoveryModal` muncul → isi dua password yang cocok → assert `completeRecovery` dipanggil → assert `isRecoveryMode = false`.
- **Alur recovery dengan hash URL**: Simulasikan deep link dengan format hash fragment → assert `RecoveryModal` masih muncul (regression test).
- **Alur cancel recovery**: Buka `RecoveryModal` → tekan "Batal" → assert modal hilang dan sesi di-logout.
- **Alur login normal post-fix**: Login dengan email/password valid → assert berhasil masuk ke dashboard tanpa `RecoveryModal` muncul.
