# Bugfix Requirements Document

## Introduction

Fitur Lupa Password (pemulihan kata sandi) pada aplikasi LMS mobile (React Native + Expo) dengan backend Supabase mengalami tiga masalah yang saling terkait. Pertama, permintaan reset password tidak menyertakan `redirectTo` deep link sehingga email yang dikirim Supabase tidak dapat membuka kembali aplikasi. Kedua, logika deteksi token recovery dari deep link hanya membaca hash fragment (`#`) dan tidak mendukung query parameter (`?`), sehingga sebagian format URL recovery tidak dikenali. Ketiga, form `RecoveryModal` tidak memiliki field konfirmasi kata sandi sehingga pengguna bisa salah mengetik password baru tanpa menyadarinya. Ketiga masalah ini membuat alur reset password tidak dapat diselesaikan secara penuh oleh pengguna.

---

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN pengguna meminta reset password melalui fitur Lupa Password THEN sistem mengirim email reset tanpa menyertakan `redirectTo` deep link, sehingga tautan di email tidak membuka aplikasi mobile.

1.2 WHEN pengguna mengetuk tautan reset password di email yang mengandung token sebagai query parameter (`?access_token=...&type=recovery`) THEN sistem tidak mendeteksi token recovery karena hanya membaca hash fragment (`#`), sehingga `isRecoveryMode` tidak pernah bernilai `true`.

1.3 WHEN pengguna berhasil masuk ke layar `RecoveryModal` THEN sistem hanya menampilkan satu field kata sandi tanpa konfirmasi, sehingga tidak ada validasi kecocokan dan pengguna bisa menyimpan kata sandi yang salah ketik.

---

### Expected Behavior (Correct)

2.1 WHEN pengguna meminta reset password melalui fitur Lupa Password THEN sistem SHALL menyertakan parameter `redirectTo` berupa deep link `lmsapp://` dengan query `type=recovery` pada pemanggilan `supabase.auth.resetPasswordForEmail`, sehingga tautan di email membuka langsung aplikasi mobile.

2.2 WHEN pengguna mengetuk tautan reset password di email yang mengandung token baik sebagai query parameter (`?`) maupun hash fragment (`#`) THEN sistem SHALL mendeteksi dan mem-parse token dari kedua format tersebut, menetapkan sesi Supabase, dan mengaktifkan `isRecoveryMode = true`.

2.3 WHEN pengguna berada di layar `RecoveryModal` THEN sistem SHALL menampilkan field "Konfirmasi Kata Sandi Baru" dan SHALL memvalidasi bahwa kedua field bernilai sama sebelum mengizinkan penyimpanan; jika tidak cocok, sistem SHALL menampilkan pesan kesalahan tanpa memproses pembaruan.

---

### Unchanged Behavior (Regression Prevention)

3.1 WHEN pengguna melakukan login dengan email dan password yang valid THEN sistem SHALL CONTINUE TO mengautentikasi pengguna dan mengarahkan ke dashboard sesuai peran tanpa perubahan alur.

3.2 WHEN pengguna melakukan logout THEN sistem SHALL CONTINUE TO menghapus sesi dan mengembalikan pengguna ke layar login.

3.3 WHEN deep link yang diterima aplikasi bukan bertipe `type=recovery` THEN sistem SHALL CONTINUE TO mengabaikan deep link tersebut tanpa mengaktifkan `isRecoveryMode`.

3.4 WHEN pengguna di `RecoveryModal` memasukkan kata sandi baru kurang dari 6 karakter THEN sistem SHALL CONTINUE TO menampilkan pesan validasi panjang minimal dan tidak memproses pembaruan.

3.5 WHEN pengguna menekan tombol "Batal" di `RecoveryModal` THEN sistem SHALL CONTINUE TO membatalkan mode recovery dan mengarahkan pengguna kembali ke layar login.

3.6 WHEN `completeRecovery` berhasil memperbarui kata sandi THEN sistem SHALL CONTINUE TO menonaktifkan `isRecoveryMode` dan menampilkan notifikasi keberhasilan kepada pengguna.
