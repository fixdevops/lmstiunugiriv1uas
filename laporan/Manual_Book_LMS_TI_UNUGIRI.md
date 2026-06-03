---
title: "MANUAL BOOK"
subtitle: "Learning Management System (LMS)"
institution: "Teknik Informatika — UNIVERSITAS NAHDLATUL ULAMA SUNAN GIRI (UNUGIRI)"
version: "1.0"
year: "2026"
---

# MANUAL BOOK
# LEARNING MANAGEMENT SYSTEM (LMS)
# TEKNIK INFORMATIKA UNUGIRI

---

**Nama Sistem :** Learning Management System (LMS) TI UNUGIRI
**Platform :** Mobile (Android & iOS) & Web Browser
**Teknologi :** React Native (Expo), Supabase (PostgreSQL + Auth + Storage + Realtime)
**Versi Aplikasi :** 1.0.0
**Tahun :** 2026
**Pengelola :** Program Studi Teknik Informatika, UNUGIRI

---

> Dokumen ini merupakan panduan lengkap penggunaan sistem LMS TI UNUGIRI
> bagi Admin, Dosen, dan Mahasiswa.

---

---

## DAFTAR ISI

| No. | Bab / Sub-Bab | Halaman |
|-----|---------------|---------|
| | **HALAMAN JUDUL** | i |
| | **DAFTAR ISI** | ii |
| | **DAFTAR GAMBAR** | iii |
| | **DAFTAR TABEL** | iv |
| **BAB 1** | **PENDAHULUAN** | 1 |
| 1.1 | Latar Belakang | 1 |
| 1.2 | Tujuan Sistem | 1 |
| 1.3 | Ruang Lingkup | 2 |
| 1.4 | Pengguna Sistem | 2 |
| 1.5 | Persyaratan Sistem | 2 |
| **BAB 2** | **ARSITEKTUR SISTEM** | 3 |
| 2.1 | Gambaran Umum Arsitektur | 3 |
| 2.2 | Diagram Arsitektur Sistem | 3 |
| 2.3 | Teknologi yang Digunakan | 4 |
| 2.4 | Struktur Navigasi Aplikasi | 4 |
| **BAB 3** | **PANDUAN ADMIN** | 5 |
| 3.1 | Login sebagai Admin | 5 |
| 3.2 | Dashboard Admin | 5 |
| 3.3 | Pusat Registrasi | 6 |
| 3.4 | Manajemen Kelas | 7 |
| 3.5 | Manajemen Mata Kuliah | 7 |
| 3.6 | Manajemen Jadwal Kuliah | 8 |
| 3.7 | Manajemen Pengguna | 8 |
| 3.8 | Pengumuman | 9 |
| 3.9 | Kelola Banner | 9 |
| 3.10 | Profil Admin | 10 |
| **BAB 4** | **PANDUAN DOSEN** | 11 |
| 4.1 | Login sebagai Dosen | 11 |
| 4.2 | Dashboard Dosen | 11 |
| 4.3 | Sistem Absensi QR Code | 12 |
| 4.4 | Kelola Modul Pembelajaran | 13 |
| 4.5 | Kelola Tugas | 14 |
| 4.6 | Penilaian Mahasiswa | 15 |
| 4.7 | Rekap Absensi | 15 |
| 4.8 | Profil Dosen | 16 |
| **BAB 5** | **PANDUAN MAHASISWA** | 17 |
| 5.1 | Login sebagai Mahasiswa | 17 |
| 5.2 | Dashboard Home | 17 |
| 5.3 | Absensi QR Code | 18 |
| 5.4 | Pengumpulan Tugas | 19 |
| 5.5 | Modul Pembelajaran | 20 |
| 5.6 | Jadwal Kuliah | 20 |
| 5.7 | Histori Nilai & Absensi | 21 |
| 5.8 | Notifikasi & Pengumuman | 21 |
| 5.9 | Profil Mahasiswa | 22 |
| **BAB 6** | **DIAGRAM FLOWCHART SISTEM** | 22 |
| 6.1 | Flowchart Login & Autentikasi | 22 |
| 6.2 | Flowchart Absensi QR Code | 23 |
| 6.3 | Flowchart Siklus Tugas | 24 |
| 6.4 | Flowchart Alur Admin | 24 |
| 6.5 | Flowchart Alur Dosen | 25 |
| 6.6 | Flowchart Alur Mahasiswa | 25 |
| **BAB 7** | **DIAGRAM DATABASE (ERD)** | 26 |
| 7.1 | Entity Relationship Diagram | 26 |
| 7.2 | Penjelasan Tabel Database | 27 |
| **BAB 8** | **KEAMANAN SISTEM** | 28 |
| 8.1 | Autentikasi JWT | 28 |
| 8.2 | Row Level Security (RLS) | 28 |
| 8.3 | Keamanan QR Absensi | 29 |
| **BAB 9** | **TROUBLESHOOTING** | 29 |
| 9.1 | Masalah Login | 29 |
| 9.2 | Masalah Absensi QR | 30 |
| 9.3 | Masalah Upload Tugas | 30 |
| **BAB 10** | **MATRIKS FITUR & PENUTUP** | 31 |
| 10.1 | Matriks Fitur per Peran | 31 |
| 10.2 | Penutup | 32 |

---

## DAFTAR GAMBAR

| No. | Judul Gambar | Halaman |
|-----|--------------|---------|
| Gambar 2.1 | Diagram Arsitektur Sistem LMS TI UNUGIRI | 3 |
| Gambar 2.2 | Diagram Navigasi Lengkap Aplikasi | 4 |
| Gambar 6.1 | Flowchart Login & Autentikasi | 22 |
| Gambar 6.2 | Flowchart Absensi QR Code (Dosen & Mahasiswa) | 23 |
| Gambar 6.3 | Flowchart Siklus Tugas | 24 |
| Gambar 6.4 | Flowchart Admin — Setup Akademik | 24 |
| Gambar 6.5 | Flowchart Dosen — Semua Fitur | 25 |
| Gambar 6.6 | Flowchart Mahasiswa — Semua Fitur | 25 |
| Gambar 7.1 | Entity Relationship Diagram (ERD) Database | 26 |

---

## DAFTAR TABEL

| No. | Judul Tabel | Halaman |
|-----|-------------|---------|
| Tabel 1.1 | Persyaratan Perangkat Minimum | 2 |
| Tabel 2.1 | Komponen Teknologi Sistem | 4 |
| Tabel 3.1 | Field Form Pendaftaran Dosen | 6 |
| Tabel 3.2 | Field Form Pendaftaran Mahasiswa | 6 |
| Tabel 5.1 | Keterangan Status Absensi | 18 |
| Tabel 5.2 | Format Pengumpulan Tugas yang Didukung | 19 |
| Tabel 7.1 | Deskripsi Tabel Database | 27 |
| Tabel 8.1 | Kebijakan RLS per Tabel | 28 |
| Tabel 10.1 | Matriks Fitur per Peran Pengguna | 31 |

---

---

# BAB 1 — PENDAHULUAN

## 1.1 Latar Belakang

Learning Management System (LMS) TI UNUGIRI adalah platform pembelajaran digital yang dirancang khusus untuk Program Studi Teknik Informatika Universitas Nahdlatul Ulama Sunan Giri (UNUGIRI). Sistem ini hadir sebagai solusi digitalisasi proses akademik yang sebelumnya dilakukan secara manual, seperti pencatatan kehadiran menggunakan kertas, distribusi modul fisik, pengumpulan tugas langsung, dan pencatatan nilai secara manual.

Dengan memanfaatkan teknologi mobile-first berbasis React Native (Expo) dan backend modern Supabase, LMS TI UNUGIRI mampu beroperasi di perangkat Android, iOS, maupun browser web secara bersamaan tanpa perlu instalasi terpisah untuk setiap platform.

## 1.2 Tujuan Sistem

Sistem LMS TI UNUGIRI dibangun dengan tujuan:

1. **Efisiensi Absensi** — Menggantikan absensi kertas dengan sistem QR Code yang terverifikasi otomatis dan terekam secara realtime.
2. **Digitalisasi Materi** — Memungkinkan dosen mendistribusikan modul pembelajaran (PDF, Google Drive, YouTube) secara digital kepada mahasiswa.
3. **Manajemen Tugas** — Menyediakan platform pengumpulan tugas digital dengan sistem deadline otomatis dan notifikasi.
4. **Transparansi Nilai** — Memberikan akses langsung kepada mahasiswa untuk memantau nilai tugas dan histori kehadiran.
5. **Terpusat** — Mengintegrasikan seluruh proses akademik dalam satu platform yang dapat diakses kapan saja dan di mana saja.

## 1.3 Ruang Lingkup

Sistem LMS TI UNUGIRI mencakup fitur-fitur berikut:

- Manajemen pengguna (Admin, Dosen, Mahasiswa)
- Manajemen data akademik (Kelas, Mata Kuliah, Jadwal)
- Sistem absensi berbasis QR Code dengan auto-refresh keamanan
- Pengelolaan modul pembelajaran multi-format
- Sistem tugas dengan deadline dan multi-kelas
- Penilaian tugas digital dengan feedback
- Rekap absensi per matkul dan kelas
- Pengumuman dan notifikasi realtime
- Manajemen banner halaman utama
- Login biometrik (sidik jari/wajah) untuk perangkat mobile

## 1.4 Pengguna Sistem

Sistem ini dirancang untuk tiga peran pengguna:

| Peran | Deskripsi |
|-------|-----------|
| **Admin** | Pengelola sistem: mendaftarkan pengguna, mengatur data akademik, mengirim pengumuman |
| **Dosen** | Pengajar: mengelola absensi, modul, tugas, dan memberikan penilaian |
| **Mahasiswa** | Peserta didik: mengikuti absensi, mengumpulkan tugas, dan memantau nilai |

## 1.5 Persyaratan Sistem

**Tabel 1.1 — Persyaratan Perangkat Minimum**

| Platform | Persyaratan |
|----------|-------------|
| **Android** | Android 8.0 (Oreo) atau lebih baru, RAM ≥ 2 GB, kamera (untuk absensi QR) |
| **iOS** | iOS 13.0 atau lebih baru, iPhone 6s ke atas |
| **Web Browser** | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ |
| **Koneksi Internet** | Minimal 1 Mbps (disarankan 5 Mbps untuk upload file tugas) |

---

---

# BAB 2 — ARSITEKTUR SISTEM

## 2.1 Gambaran Umum Arsitektur

LMS TI UNUGIRI menggunakan arsitektur client-server modern di mana aplikasi klien (React Native) berkomunikasi langsung dengan layanan Supabase sebagai backend. Supabase menyediakan empat layanan utama:

- **Supabase Auth** — Manajemen autentikasi berbasis JWT (JSON Web Token)
- **PostgreSQL Database** — Penyimpanan data relasional dengan Row Level Security
- **Supabase Storage** — Penyimpanan file (PDF, gambar profil, banner)
- **Supabase Realtime** — Sinkronisasi data langsung via WebSocket untuk update daftar hadir dan notifikasi

## 2.2 Diagram Arsitektur Sistem

**Gambar 2.1 — Diagram Arsitektur Sistem LMS TI UNUGIRI**

```mermaid
graph TB
    subgraph CLIENT["📱 CLIENT (React Native Expo)"]
        A[Admin App]
        D[Dosen App]
        M[Mahasiswa App]
        W[Web Browser]
    end

    subgraph SUPABASE["☁️ SUPABASE BACKEND"]
        AUTH[Supabase Auth\nJWT Token]
        DB[(PostgreSQL\nDatabase)]
        STORE[Storage\nPDF & Gambar]
        RT[Realtime\nWebSocket]
    end

    A --> AUTH
    D --> AUTH
    M --> AUTH
    W --> AUTH
    AUTH --> DB
    DB --> STORE
    DB --> RT
    RT -->|Push Update| A
    RT -->|Push Update| D
    RT -->|Push Update| M
    RT -->|Push Update| W

    style CLIENT fill:#ECFDF5,stroke:#10B981
    style SUPABASE fill:#EFF6FF,stroke:#3B82F6
```

## 2.3 Teknologi yang Digunakan

**Tabel 2.1 — Komponen Teknologi Sistem**

| Komponen | Teknologi | Keterangan |
|----------|-----------|------------|
| Frontend Mobile | React Native (Expo SDK) | Android & iOS dalam satu codebase |
| Frontend Web | React Native Web | Browser menggunakan kode yang sama |
| Backend / Database | Supabase (PostgreSQL) | Database relasional + API otomatis |
| Autentikasi | Supabase Auth (JWT) | Token aman, disimpan di SecureStore |
| File Storage | Supabase Storage | PDF tugas, gambar profil, banner |
| Realtime | Supabase Realtime (WebSocket) | Update daftar hadir tanpa refresh |
| QR Code | Custom QR Matrix Generator | Dibuat tanpa library eksternal |
| Login Biometrik | expo-local-authentication | Sidik jari & pengenalan wajah |
| Navigasi | React Navigation v6 | Stack + Bottom Tab Navigator |
| State Management | React Context API | SupabaseContext untuk sesi global |

## 2.4 Struktur Navigasi Aplikasi

**Gambar 2.2 — Diagram Navigasi Lengkap Aplikasi**

```mermaid
graph LR
    subgraph AUTH["🔐 AUTH STACK"]
        L[Login] --> FP[ForgotPassword]
        FP --> OTP[OtpVerify]
        OTP --> NP[NewPassword]
        NP --> L
    end

    subgraph STUDENT["🎓 MAHASISWA"]
        subgraph ST_TAB["Bottom Tab"]
            SH[Home] --- SM[Modul]
            SM --- SA[Absensi QR]
            SA --- SHI[Histori]
            SHI --- SP[Profile]
        end
        SH -->|navigate| TM[TugasMahasiswa]
        SH -->|navigate| JM[JadwalMahasiswa]
        SH -->|navigate| NM[Notifikasi]
    end

    subgraph LECTURER["👨‍🏫 DOSEN"]
        subgraph L_TAB["Bottom Tab"]
            LH[Home] --- LM[Modul]
            LM --- LA[BukaAbsen]
            LA --- LT[Tugas]
            LT --- LP[Profile]
        end
        LH -->|stack| PD[Penilaian]
        LH -->|stack| RA[RekapAbsensi]
    end

    subgraph ADMIN["👨‍💼 ADMIN"]
        subgraph A_TAB["Bottom Tab"]
            AH[Home] --- AU[Users]
            AU --- AD[Data Hub]
            AD --- AK[Matkul SKS]
            AK --- APR[Profile]
        end
        AH -->|navigate| AJ[Jadwal]
        AH -->|navigate| APG[Pengumuman]
        AH -->|navigate| ABN[Banner]
    end

    AUTH -->|role: mahasiswa| STUDENT
    AUTH -->|role: dosen| LECTURER
    AUTH -->|role: admin| ADMIN

    style AUTH fill:#FEF3C7,stroke:#F59E0B
    style STUDENT fill:#ECFDF5,stroke:#10B981
    style LECTURER fill:#EFF6FF,stroke:#3B82F6
    style ADMIN fill:#FDF4FF,stroke:#A855F7
```

---

---

# BAB 3 — PANDUAN ADMIN

## 3.1 Login sebagai Admin

1. Buka aplikasi LMS TI UNUGIRI di perangkat mobile atau browser.
2. Pada halaman **Login**, masukkan **Email** dan **Password** akun admin.
3. Tekan tombol **Masuk**.
4. Jika berhasil, sistem akan mengarahkan ke **Dashboard Admin** secara otomatis.
5. Jika gagal, pesan kesalahan akan ditampilkan. Periksa kembali email dan password.

> **Catatan:** Akun admin hanya dapat dibuat langsung melalui Supabase Dashboard oleh pengelola sistem, bukan melalui aplikasi.

### Lupa Password Admin

1. Pada halaman Login, tekan tautan **Lupa Password?**
2. Masukkan email admin yang terdaftar.
3. Cek kotak masuk email — masukkan kode OTP yang diterima.
4. Masukkan password baru, konfirmasi, lalu tekan **Simpan**.

## 3.2 Dashboard Admin

Setelah login, admin melihat **Dashboard** berisi statistik ringkas sistem:

- **Total Mahasiswa** — jumlah mahasiswa yang terdaftar
- **Total Dosen** — jumlah dosen aktif
- **Total Kelas** — jumlah kelas yang ada
- **Total Mata Kuliah** — jumlah matkul di semua semester

Menu utama admin tersedia di **Bottom Navigation Bar**:

| Tab | Ikon | Fungsi |
|-----|------|--------|
| Home | 🏠 | Dashboard & menu cepat |
| Users | 👥 | Manajemen dosen & mahasiswa |
| Data Hub | 📊 | Pusat registrasi baru |
| Matkul SKS | 📚 | Kelola mata kuliah |
| Profile | 👤 | Profil & logout |

## 3.3 Pusat Registrasi

Pusat Registrasi adalah fitur utama admin untuk mendaftarkan pengguna baru ke sistem.

### 3.3.1 Mendaftarkan Dosen Baru

1. Dari Dashboard atau tab **Data Hub**, pilih **Tambah Dosen**.
2. Isi formulir berikut:

**Tabel 3.1 — Field Form Pendaftaran Dosen**

| Field | Keterangan | Wajib |
|-------|------------|-------|
| Nama Lengkap | Nama dosen sesuai SK | ✅ |
| NIDN | Nomor Induk Dosen Nasional | ✅ |
| Email | Email untuk login | ✅ |
| Password | Password awal (dosen bisa ganti nanti) | ✅ |
| Kelas yang Diampu | Pilih satu atau lebih kelas | ✅ |
| Mata Kuliah yang Diampu | Pilih satu atau lebih matkul | ✅ |

3. Tekan **Simpan**. Sistem akan membuat akun di Supabase Auth dan menyimpan profil di database secara bersamaan.

### 3.3.2 Mendaftarkan Mahasiswa Baru

1. Dari Dashboard atau tab **Data Hub**, pilih **Tambah Mahasiswa**.
2. Isi formulir berikut:

**Tabel 3.2 — Field Form Pendaftaran Mahasiswa**

| Field | Keterangan | Wajib |
|-------|------------|-------|
| Nama Lengkap | Nama mahasiswa | ✅ |
| NIM | Nomor Induk Mahasiswa | ✅ |
| Email | Email untuk login | ✅ |
| Password | Password awal | ✅ |
| Kelas | Pilih satu kelas | ✅ |

3. Tekan **Simpan**. Akun mahasiswa langsung aktif.

### 3.3.3 Menambah Mata Kuliah Baru

1. Pilih tab **Matkul SKS** atau masuk ke **Tambah Matkul** dari Data Hub.
2. Isi: Kode Matkul, Nama Matkul, Jumlah SKS, dan Semester.
3. Tekan **Simpan**.

---

## 3.4 Manajemen Kelas

1. Dari Dashboard Admin, pilih menu **Kelola Kelas**.
2. Tampilan daftar kelas akan muncul beserta semester dan jumlah mahasiswa.

### Menambah Kelas Baru
1. Tekan tombol **+ Tambah Kelas**.
2. Isi **Nama Kelas** (contoh: "TI-2A") dan **Semester** (1–8).
3. Tekan **Simpan**.

### Mengedit Kelas
1. Tekan ikon ✏️ di baris kelas yang ingin diedit.
2. Ubah nama atau semester.
3. Tekan **Simpan Perubahan**.

### Menghapus Kelas
1. Tekan ikon 🗑️ di baris kelas yang ingin dihapus.
2. Konfirmasi pada dialog yang muncul.
3. Kelas akan dihapus beserta relasi jadwal.

> **Perhatian:** Hapus kelas hanya jika tidak ada mahasiswa aktif di kelas tersebut.

## 3.5 Manajemen Mata Kuliah

1. Buka tab **Matkul SKS** dari bottom navigation.
2. Daftar seluruh mata kuliah ditampilkan dengan kode, nama, SKS, dan semester.

### Menambah Mata Kuliah
1. Tekan **+ Tambah Matkul**.
2. Isi: Kode (contoh: "IF301"), Nama, SKS (1–6), Semester.
3. Tekan **Simpan**.

### Edit & Hapus Mata Kuliah
- Gunakan ikon ✏️ untuk edit dan 🗑️ untuk hapus pada baris matkul.
- Penghapusan akan memunculkan dialog konfirmasi.

## 3.6 Manajemen Jadwal Kuliah

1. Dari Dashboard Admin, pilih menu **Kelola Jadwal**.
2. Jadwal ditampilkan per kelas dan per hari (Senin–Sabtu).

### Menambah Jadwal Baru
1. Tekan **+ Tambah Jadwal**.
2. Pilih:
   - **Mata Kuliah** — matkul yang akan dijadwalkan
   - **Dosen** — dosen pengampu
   - **Kelas** — kelas yang mengikuti
   - **Hari** — Senin hingga Sabtu
   - **Jam Mulai & Jam Selesai** — gunakan date-time picker
   - **Ruangan** — nomor atau nama ruangan
3. Tekan **Simpan Jadwal**.

### Melihat Jadwal per Kelas
1. Gunakan **filter kelas** di bagian atas layar.
2. Jadwal akan otomatis difilter sesuai kelas yang dipilih.

## 3.7 Manajemen Pengguna

Admin dapat melihat, mengedit, dan menghapus akun dosen maupun mahasiswa.

1. Buka tab **Users** dari bottom navigation.
2. Terdapat dua tab: **Dosen** dan **Mahasiswa**.

### Melihat Data Pengguna
- Ketuk salah satu kartu pengguna untuk melihat detail lengkap.

### Mengedit Data Pengguna
1. Tekan ikon ✏️ pada kartu pengguna.
2. Edit data yang diperlukan (nama, NIM/NIDN, kelas, matkul untuk dosen).
3. Tekan **Simpan**.

### Menghapus Akun Pengguna
1. Tekan ikon 🗑️ pada kartu pengguna.
2. Muncul dialog konfirmasi — tekan **Hapus** untuk melanjutkan.
3. Akun akan dihapus dari Supabase Auth dan database secara bersamaan.

> **Perhatian:** Penghapusan akun bersifat permanen dan tidak dapat dibatalkan.

## 3.8 Pengumuman

Fitur ini memungkinkan admin mengirim informasi penting kepada mahasiswa.

1. Dari Dashboard, pilih menu **Pengumuman**.
2. Daftar pengumuman yang sudah ada akan ditampilkan.

### Membuat Pengumuman Baru
1. Tekan tombol **+ Buat Pengumuman**.
2. Isi:
   - **Judul Pengumuman**
   - **Isi / Konten** — teks penjelasan lengkap
   - **Target Penerima** — Pilih "Semua Mahasiswa" atau kelas tertentu
3. Tekan **Kirim**.
4. Notifikasi badge akan muncul di home mahasiswa yang menjadi target.

### Edit & Hapus Pengumuman
- Gunakan ikon ✏️ dan 🗑️ di setiap baris pengumuman.

## 3.9 Kelola Banner

Banner adalah gambar promosi/informasi yang tampil di halaman utama mahasiswa.

1. Dari Dashboard, pilih menu **Kelola Banner**.
2. Tampilan daftar banner beserta status aktif/nonaktif.

### Menambah Banner Baru
1. Tekan **+ Tambah Banner**.
2. Isi judul banner.
3. Tekan **Pilih Gambar** dan pilih file gambar dari perangkat.
4. Atur **Urutan tampil** (angka kecil = tampil lebih dulu).
5. Aktifkan toggle **Aktif** agar banner tampil.
6. Tekan **Simpan**.

### Mengatur Urutan & Status Banner
- Ubah angka urutan dan toggle aktif/nonaktif langsung dari daftar.

## 3.10 Profil Admin

1. Buka tab **Profile** dari bottom navigation.
2. Tersedia opsi:
   - **Edit Nama** — ubah nama tampilan
   - **Ganti Password** — masukkan password lama lalu password baru
   - **Ganti Foto Profil** — pilih gambar dari galeri
   - **Keluar Akun** — logout dari sistem

---

---

# BAB 4 — PANDUAN DOSEN

## 4.1 Login sebagai Dosen

1. Buka aplikasi LMS TI UNUGIRI.
2. Masukkan **Email** dan **Password** yang telah diberikan admin.
3. Tekan **Masuk**.
4. Sistem mengarahkan ke **Dashboard Dosen**.

### Login Biometrik (Mobile)

Untuk kemudahan login berikutnya di perangkat mobile:

1. Setelah login pertama, buka **Profile → Aktifkan Login Biometrik**.
2. Verifikasi identitas dengan sidik jari atau wajah.
3. Mulai sekarang, tekan **Login dengan Biometrik** di halaman login untuk masuk tanpa mengetik password.

> **Catatan:** Login biometrik hanya tersedia di perangkat mobile (Android & iOS), tidak di browser web.

## 4.2 Dashboard Dosen

Dashboard dosen menampilkan statistik real-time:

- **Jumlah Mahasiswa** — total mahasiswa di semua kelas yang diampu
- **Jumlah Kelas** — kelas yang diampu dosen
- **Jumlah Modul** — modul yang sudah diupload
- **Jumlah Matkul** — mata kuliah yang dipegang

**Menu Bottom Navigation Dosen:**

| Tab | Fungsi |
|-----|--------|
| 🏠 Home | Dashboard & akses cepat |
| 📚 Modul | Kelola materi pembelajaran |
| 📷 Buka Absen | Sistem absensi QR |
| 📝 Tugas | Kelola tugas & penilaian |
| 👤 Profile | Profil & pengaturan |

## 4.3 Sistem Absensi QR Code

Ini adalah fitur inti dosen untuk mencatat kehadiran mahasiswa secara digital.

### 4.3.1 Membuka Sesi Absensi

1. Tekan tab **📷 Buka Absen** di bottom navigation.
2. Pilih **Mata Kuliah** dari daftar matkul yang diampu.
3. Pilih **Kelas** yang akan diabsen.
4. Jika belum ada sesi aktif, tekan tombol **Buka Sesi Absensi**.
5. Sistem akan men-generate **QR Code** unik secara otomatis.
6. QR Code ditampilkan di layar beserta **timer countdown**.

### 4.3.2 Memantau Daftar Hadir

- Di bawah QR Code, tersedia **daftar hadir realtime**.
- Setiap mahasiswa yang berhasil scan akan langsung muncul di daftar dengan status **HADIR** ✅.
- Tidak perlu me-refresh layar — data update otomatis.

### 4.3.3 Auto-Refresh QR (Keamanan)

- QR Code otomatis diperbarui setiap **5 menit** untuk mencegah kecurangan.
- Token QR lama langsung tidak valid begitu token baru digenerate.
- Mahasiswa yang belum scan harus menunggu QR baru atau menggunakan kode manual.

### 4.3.4 Input Izin / Sakit Manual

Untuk mahasiswa yang tidak bisa hadir fisik namun memiliki keterangan:

1. Di layar absensi, ketuk **nama mahasiswa** yang belum hadir.
2. Pilih status: **Izin** atau **Sakit**.
3. Status langsung tersimpan.

### 4.3.5 Menutup Sesi Absensi

1. Tekan tombol **Tutup Sesi & Rekap Alfa** di bawah daftar hadir.
2. Muncul dialog konfirmasi. Tekan **Tutup Sesi**.
3. Sistem otomatis menandai mahasiswa yang tidak punya status apapun sebagai **ALFA** ❌.
4. Rekap jumlah mahasiswa yang ditandai ALFA ditampilkan.

> **Penting:** Pastikan semua status sudah benar sebelum menutup sesi karena tidak bisa dibuka ulang.

---

## 4.4 Kelola Modul Pembelajaran

Fitur ini memungkinkan dosen mendistribusikan materi kuliah secara digital.

### 4.4.1 Melihat Daftar Modul

1. Tekan tab **📚 Modul** di bottom navigation.
2. Daftar modul per mata kuliah ditampilkan.
3. Gunakan filter untuk melihat modul berdasarkan matkul tertentu.

### 4.4.2 Menambah Modul Baru

1. Tekan tombol **+ Tambah Modul**.
2. Isi judul modul.
3. Pilih **Mata Kuliah** yang relevan.
4. Pilih **tipe konten**:

   | Tipe | Cara Upload | Keterangan |
   |------|-------------|------------|
   | **PDF** | Pilih file dari perangkat | File disimpan di Supabase Storage |
   | **Link Google Drive** | Paste URL Google Drive | Mahasiswa diarahkan ke browser |
   | **Link YouTube** | Paste URL YouTube | Mahasiswa diarahkan ke YouTube |

5. Tambahkan deskripsi modul (opsional).
6. Tekan **Simpan**. Modul langsung dapat diakses mahasiswa.

### 4.4.3 Edit & Hapus Modul

- Tekan ikon ✏️ untuk mengedit judul, deskripsi, atau link modul.
- Tekan ikon 🗑️ untuk menghapus. Konfirmasi pada dialog yang muncul.

## 4.5 Kelola Tugas

### 4.5.1 Melihat Daftar Tugas

1. Buka tab **📝 Tugas** dari bottom navigation.
2. Semua tugas yang pernah dibuat ditampilkan beserta:
   - Nama mata kuliah
   - Kelas tujuan
   - Tanggal deadline
   - Status (aktif / sudah lewat)

### 4.5.2 Membuat Tugas Baru

1. Tekan **+ Buat Tugas Baru**.
2. Pilih **Mata Kuliah**.
3. Pilih **Kelas** — bisa memilih **lebih dari satu kelas** (multi-select).
4. Isi **Judul Tugas** dan **Deskripsi** (instruksi tugas).
5. Atur **Deadline**: pilih tanggal dan jam batas pengumpulan.
6. Tekan **Kirim ke Kelas Terpilih**.
7. Sistem membuat entri tugas terpisah untuk setiap kelas yang dipilih.
8. Notifikasi tugas baru otomatis muncul di badge home mahasiswa.

> **Tips:** Gunakan fitur multi-kelas saat membuat tugas yang sama untuk beberapa kelas paralel (contoh: TI-2A, TI-2B, TI-2C).

### 4.5.3 Mengedit & Menghapus Tugas

- **Edit:** Tekan ikon ✏️ → ubah judul, deskripsi, atau deadline → Simpan.
- **Hapus:** Tekan ikon 🗑️ → konfirmasi → tugas dan semua pengumpulan terkait dihapus.

### 4.5.4 Melihat Pengumpulan Tugas

1. Dari daftar tugas, tekan pada nama tugas atau ikon 👁️.
2. Tampilan berisi daftar mahasiswa beserta status pengumpulan:
   - ✅ **Sudah Kumpul** — tersedia tombol buka file/link
   - ⏳ **Belum Kumpul** — belum ada pengumpulan
   - ❌ **Terlambat** — belum kumpul & deadline sudah lewat

## 4.6 Penilaian Mahasiswa

1. Dari Dashboard atau tab Tugas, buka menu **Penilaian**.
2. Pilih **Kelas** yang ingin dinilai.
3. Pilih **Tugas** dari dropdown.
4. Daftar pengumpulan mahasiswa ditampilkan.

### Memberikan Nilai

1. Ketuk baris mahasiswa yang ingin dinilai.
2. Tekan tombol **Buka File** atau **Buka Link** untuk memeriksa hasil kerja.
3. Setelah memeriksa, isi **Nilai** (angka 0–100).
4. Isi **Feedback / Komentar** (opsional namun sangat disarankan).
5. Tekan **Simpan Nilai**.
6. Nilai dan feedback langsung muncul di histori mahasiswa.

> **Catatan:** Nilai bisa diedit ulang jika ada kesalahan input — tekan kembali baris mahasiswa dan ubah nilainya.

## 4.7 Rekap Absensi

Fitur rekap memungkinkan dosen melihat dan menganalisis kehadiran mahasiswa.

1. Dari Dashboard Dosen, pilih **Rekap Absensi**.
2. Pilih **Mata Kuliah** dan **Kelas**.
3. Pilih **rentang tanggal** (dari tanggal — sampai tanggal).
4. Tekan **Tampilkan Rekap**.

### Membaca Rekap

Rekap menampilkan per mahasiswa:

| Kolom | Keterangan |
|-------|------------|
| Nama | Nama lengkap mahasiswa |
| Hadir (H) | Jumlah pertemuan hadir |
| Izin (I) | Jumlah pertemuan izin |
| Sakit (S) | Jumlah pertemuan sakit |
| Alfa (A) | Jumlah pertemuan alfa/tidak hadir |
| % Hadir | Persentase kehadiran |

## 4.8 Profil Dosen

1. Buka tab **👤 Profile**.
2. Tersedia opsi:
   - **Edit Nama** — ubah nama tampilan
   - **Ganti Password** — masukkan password lama dan password baru
   - **Ganti Foto Profil** — pilih foto dari galeri
   - **Aktifkan Login Biometrik** — khusus perangkat mobile
   - **Keluar Akun** — logout

---

---

# BAB 5 — PANDUAN MAHASISWA

## 5.1 Login sebagai Mahasiswa

1. Buka aplikasi LMS TI UNUGIRI di smartphone atau browser.
2. Masukkan **Email** dan **Password** yang diberikan admin.
3. Tekan **Masuk**.
4. Sistem mengarahkan ke **Dashboard Home** mahasiswa.

### Lupa Password

1. Tekan **Lupa Password?** di halaman login.
2. Masukkan email yang terdaftar.
3. Cek email — masukkan kode OTP 6 digit yang diterima.
4. Buat password baru dan konfirmasi. Tekan **Simpan**.

## 5.2 Dashboard Home

Dashboard home adalah halaman utama mahasiswa yang menampilkan:

- **Banner Informasi** — gambar pengumuman/info dari admin (geser kiri-kanan)
- **Tugas Aktif** — maksimal 3 tugas terdekat yang belum melewati deadline
- **Badge Notifikasi** 🔔 — jumlah pengumuman yang belum dibaca
- **Badge Tugas Baru** — jumlah tugas baru yang belum dilihat

**Menu Ikon Cepat di Home:**

| Ikon | Label | Fungsi |
|------|-------|--------|
| 📷 | Absensi/Izin | Scan QR atau input kode absensi |
| 📝 | Tugas | Lihat & kumpulkan tugas |
| 📚 | Modul | Akses materi pembelajaran |
| 🗓️ | Jadwal | Jadwal kuliah mingguan |

**Menu Bottom Navigation:**

| Tab | Fungsi |
|-----|--------|
| 🏠 Home | Halaman utama |
| 📚 Modul | Daftar modul per matkul |
| 📷 Absensi | Scan QR (shortcut) |
| 📊 Histori | Riwayat nilai & absensi |
| 👤 Profile | Profil mahasiswa |

## 5.3 Absensi QR Code

### 5.3.1 Cara Absensi di Perangkat Mobile (Android/iOS)

1. Tekan ikon **📷 Absensi** di home atau bottom tab.
2. Izinkan aplikasi mengakses kamera jika diminta.
3. Arahkan kamera ke **QR Code** yang ditampilkan dosen di layar.
4. Tunggu beberapa detik hingga QR terdeteksi.
5. Jika berhasil, muncul konfirmasi **"Absensi Berhasil ✅"**.

### 5.3.2 Cara Absensi di Browser Web

Karena browser tidak dapat scan QR Code dari kamera, gunakan **kode manual**:

1. Buka halaman absensi dari menu.
2. Pilih tab **Input Kode Manual**.
3. Lihat kode **4 digit** yang tertera di bawah QR Code dosen.
4. Ketik kode tersebut di kolom yang tersedia.
5. Tekan **Kirim**.
6. Muncul konfirmasi keberhasilan absensi.

### 5.3.3 Status Absensi

**Tabel 5.1 — Keterangan Status Absensi**

| Status | Simbol | Keterangan |
|--------|--------|------------|
| **Hadir** | ✅ H | Mahasiswa berhasil scan QR dalam waktu aktif |
| **Izin** | 📋 I | Dosen menandai mahasiswa izin secara manual |
| **Sakit** | 🏥 S | Dosen menandai mahasiswa sakit secara manual |
| **Alfa** | ❌ A | Tidak hadir & tidak ada keterangan saat sesi ditutup |

### 5.3.4 Pesan Error Absensi

| Pesan Error | Penyebab | Solusi |
|-------------|----------|--------|
| QR Tidak Valid / Expired | QR sudah di-refresh dosen | Minta dosen tampilkan QR baru |
| Sudah Absen Hari Ini | Mahasiswa sudah scan sebelumnya | Tidak perlu absen lagi |
| Sesi Belum Dibuka | Dosen belum membuka sesi | Tunggu dosen membuka sesi |

---

## 5.4 Pengumpulan Tugas

### 5.4.1 Melihat Daftar Tugas

1. Tekan ikon **📝 Tugas** di home atau bottom navigation.
2. Semua tugas dari semua matkul ditampilkan.
3. Setiap kartu tugas menampilkan:
   - Nama tugas & mata kuliah
   - Deadline (tanggal dan jam)
   - Status pengumpulan (badge warna)

**Arti Badge Status Tugas:**

| Badge | Warna | Arti |
|-------|-------|------|
| UPLOAD TUGAS | Hijau | Belum dikumpulkan, deadline masih aktif |
| TERKIRIM ✅ | Hijau Gelap | Sudah berhasil dikumpulkan |
| TERLAMBAT ❌ | Merah | Deadline sudah lewat, tidak bisa upload |

### 5.4.2 Mengumpulkan Tugas

1. Tekan tombol **UPLOAD TUGAS** (hanya aktif sebelum deadline).
2. Pilih **format pengumpulan**:

**Tabel 5.2 — Format Pengumpulan Tugas yang Didukung**

| Tipe | Cara | Keterangan |
|------|------|------------|
| **PDF** | Pilih file .pdf dari perangkat | File diupload ke server (maks. ~20MB) |
| **Google Drive** | Paste link Google Drive | Pastikan link dapat diakses publik |
| **YouTube** | Paste link YouTube | Untuk tugas video presentasi |

3. Setelah memilih file atau memasukkan link, tambahkan **catatan** (opsional).
4. Tekan **Kirim Tugas**.
5. Status berubah menjadi badge **TERKIRIM ✅**.

> **Perhatian:** Setelah mengumpulkan, file tidak dapat diganti. Pastikan file sudah benar sebelum mengirim.

### 5.4.3 Melihat Nilai Tugas

Setelah dosen memberikan nilai:

1. Buka tab **📊 Histori** → pilih tab **Nilai Tugas**.
2. Setiap tugas yang sudah dinilai menampilkan:
   - Nilai angka (0–100)
   - Nilai huruf (A, B, C, D, atau E)
   - Feedback / komentar dosen
   - Tanggal penilaian

**Konversi Nilai Angka ke Huruf:**

| Nilai Angka | Nilai Huruf |
|-------------|-------------|
| 85 – 100 | **A** |
| 70 – 84 | **B** |
| 60 – 69 | **C** |
| 50 – 59 | **D** |
| 0 – 49 | **E** |

## 5.5 Modul Pembelajaran

1. Buka tab **📚 Modul** dari bottom navigation atau ikon di home.
2. Modul dikelompokkan per **Mata Kuliah**.
3. Tekan nama matkul untuk melihat daftar modul di dalamnya.

### Membuka Modul

| Tipe Modul | Aksi |
|------------|------|
| **PDF** | Terbuka di PDF viewer dalam aplikasi |
| **Google Drive** | Diarahkan ke browser/aplikasi Google Drive |
| **YouTube** | Diarahkan ke aplikasi YouTube |

## 5.6 Jadwal Kuliah

1. Tekan ikon **🗓️ Jadwal** di home atau dari bottom navigation.
2. Jadwal ditampilkan per hari (**Senin hingga Sabtu**).
3. Setiap slot jadwal menampilkan:
   - Nama Mata Kuliah
   - Nama Dosen
   - Jam Mulai – Jam Selesai
   - Ruangan
   - Jumlah SKS

> **Catatan:** Jadwal bersifat statis — ditampilkan sesuai data yang diinput admin. Jika ada perubahan jadwal mendadak, konfirmasi ke dosen atau admin.

## 5.7 Histori Nilai & Absensi

### Tab Absensi

1. Buka tab **📊 Histori** → pilih **Absensi**.
2. Tampilan menunjukkan riwayat kehadiran per sesi beserta:
   - Tanggal
   - Nama mata kuliah
   - Status (H/I/S/A)
3. Di bagian atas, tersedia **ringkasan statistik**:
   - Total sesi yang sudah berlangsung
   - Jumlah Hadir / Izin / Sakit / Alfa
   - **Persentase Kehadiran** dengan progress bar visual

### Tab Nilai Tugas

1. Pilih tab **Nilai Tugas** di halaman Histori.
2. Tampil semua tugas yang sudah dinilai dengan detail nilai, huruf, dan feedback dosen.

## 5.8 Notifikasi & Pengumuman

1. Tekan ikon **🔔** di pojok kanan atas halaman home.
2. Daftar pengumuman dari admin ditampilkan (terbaru di atas).
3. Tekan pengumuman untuk membaca isi lengkapnya.
4. Badge notifikasi akan hilang setelah semua dibaca.

## 5.9 Profil Mahasiswa

1. Buka tab **👤 Profile**.
2. Tersedia opsi:
   - **Edit Nama** — ubah nama tampilan
   - **Ganti Password** — masukkan password lama dan baru
   - **Ganti Foto Profil** — upload foto dari galeri
   - **Aktifkan Login Biometrik** — sidik jari/wajah (mobile only)
   - **Keluar Akun** — logout dari aplikasi

---

---

# BAB 6 — DIAGRAM FLOWCHART SISTEM

Bab ini menyajikan semua diagram flowchart sistem LMS TI UNUGIRI dalam format Mermaid. Semua diagram dapat di-render menggunakan [Mermaid Live Editor](https://mermaid.live) atau ekstensi Mermaid di VS Code.

## 6.1 Flowchart Login & Autentikasi

**Gambar 6.1 — Alur Login dan Reset Password**

```mermaid
flowchart TD
    START([🚀 Buka Aplikasi]) --> CHECK{User\nsudah login?}
    CHECK -->|Token valid| ROLE{Cek Role}
    CHECK -->|Belum / expired| LOGIN[Halaman Login]

    LOGIN --> INPUT[Input Email + Password]
    INPUT --> AUTH[Supabase Auth Validasi]
    AUTH -->|Gagal| ERROR[❌ Tampil Pesan Error]
    ERROR --> LOGIN
    AUTH -->|Berhasil| FETCH[Fetch Profil User]
    FETCH --> ROLE

    ROLE -->|mahasiswa| STUDENT[🎓 StudentTabs\nDashboard Mahasiswa]
    ROLE -->|dosen| LECTURER[👨‍🏫 LecturerTabs\nDashboard Dosen]
    ROLE -->|admin| ADMIN[👨‍💼 AdminTabs\nDashboard Admin]

    LOGIN --> FORGOT[Lupa Password?]
    FORGOT --> OTP[Input Email\nKirim OTP]
    OTP --> VERIFY[Verifikasi Kode OTP]
    VERIFY --> NEWPWD[Set Password Baru]
    NEWPWD --> LOGIN

    style START fill:#10B981,color:#fff
    style ERROR fill:#FEE2E2,stroke:#EF4444
    style STUDENT fill:#ECFDF5,stroke:#10B981
    style LECTURER fill:#ECFDF5,stroke:#10B981
    style ADMIN fill:#ECFDF5,stroke:#10B981
```

## 6.2 Flowchart Absensi QR Code

**Gambar 6.2 — Alur Absensi QR Code (Dosen & Mahasiswa)**

```mermaid
flowchart TD
    subgraph DOSEN["👨‍🏫 SISI DOSEN"]
        D1[Pilih Matkul & Kelas] --> D2{Sesi aktif\nsudah ada?}
        D2 -->|Ya| D4[Tampilkan QR Code\n+ Timer]
        D2 -->|Tidak| D3[Tap Buka Sesi Absensi]
        D3 --> D3a[Generate QR Token\nUUID ke Supabase]
        D3a --> D4
        D4 --> D5[QR Auto-Refresh\nSetiap 5 Menit]
        D4 --> D6[Daftar Hadir Update\nRealtime 🔴]
        D6 --> D7{Input Manual\nIzin/Sakit?}
        D7 -->|Ya| D8[Tap Nama Mahasiswa\nPilih Status]
        D7 -->|Tidak| D9{Tutup Sesi?}
        D9 -->|Ya| D10[Konfirmasi]
        D10 --> D11[Tanpa Status → ALFA\nSesi Ditutup ✅]
    end

    subgraph MAHASISWA["🎓 SISI MAHASISWA"]
        M1{Platform?} -->|Mobile| M2[Buka Kamera\nArahkan ke QR]
        M1 -->|Web| M3[Input Kode\n4 Digit]
        M2 --> M4[Decode QR Token]
        M3 --> M4
        M4 --> M5{Token Valid\n& Belum Expired?}
        M5 -->|Tidak| M6[❌ Error:\nQR Tidak Valid/Expired]
        M5 -->|Ya| M7{Sudah Absen\nSesi Ini?}
        M7 -->|Ya| M8[⚠️ Sudah Absen]
        M7 -->|Tidak| M9[✅ Status HADIR\nTersimpan]
        M9 --> M10[Konfirmasi Berhasil]
    end

    D4 -.->|QR Ditampilkan| M1
    M9 -.->|Realtime Update| D6

    style DOSEN fill:#ECFDF5,stroke:#10B981
    style MAHASISWA fill:#EFF6FF,stroke:#3B82F6
```

---

## 6.3 Flowchart Siklus Tugas

**Gambar 6.3 — Alur Lengkap Siklus Tugas (Buat → Kumpul → Nilai)**

```mermaid
flowchart TD
    subgraph DOSEN_T["👨‍🏫 DOSEN — Kelola Tugas"]
        DT1[Buat Tugas Baru] --> DT2[Pilih Matkul]
        DT2 --> DT3[Pilih Kelas\nBisa Multi-Kelas]
        DT3 --> DT4[Isi Judul & Deskripsi]
        DT4 --> DT5[Set Deadline\nTanggal + Jam]
        DT5 --> DT6[Simpan ke Database\nNotifikasi ke Mahasiswa]
    end

    subgraph MAHASISWA_T["🎓 MAHASISWA — Kumpul Tugas"]
        MT1[Lihat Daftar Tugas] --> MT2{Status Tugas}
        MT2 -->|Badge Hijau| MT3[✅ TERKIRIM]
        MT2 -->|Badge Merah| MT4[❌ TERLAMBAT\nDeadline lewat]
        MT2 -->|Tombol Upload| MT5[Pilih Cara Pengumpulan]
        MT5 -->|PDF| MT6[Upload File PDF]
        MT5 -->|Google Drive| MT7[Paste Link Drive]
        MT5 -->|YouTube| MT8[Paste Link YouTube]
        MT6 --> MT9[Tambah Catatan Opsional]
        MT7 --> MT9
        MT8 --> MT9
        MT9 --> MT10[Tap Kirim Tugas]
        MT10 --> MT3
    end

    subgraph DOSEN_P["👨‍🏫 DOSEN — Penilaian"]
        DP1[Buka Menu Penilaian] --> DP2[Filter per Kelas]
        DP2 --> DP3[Pilih Tugas]
        DP3 --> DP4[Lihat Pengumpulan]
        DP4 --> DP5{Ada File/Link?}
        DP5 -->|Ya| DP6[Buka & Periksa]
        DP5 -->|Tidak| DP7[Tandai Belum Kumpul]
        DP6 --> DP8[Input Nilai 0-100]
        DP8 --> DP9[Input Feedback Opsional]
        DP9 --> DP10[✅ Simpan Nilai]
    end

    DT6 -.->|Notifikasi tugas baru| MT1
    MT10 -.->|File tersimpan| DP4
    DP10 -.->|Nilai muncul di Histori| MH[📊 Histori Mahasiswa]

    style DOSEN_T fill:#ECFDF5,stroke:#10B981
    style MAHASISWA_T fill:#EFF6FF,stroke:#3B82F6
    style DOSEN_P fill:#ECFDF5,stroke:#10B981
```

## 6.4 Flowchart Admin — Setup Akademik

**Gambar 6.4 — Alur Admin Mengelola Sistem**

```mermaid
flowchart TD
    START([🚀 Admin Login]) --> A1[Dashboard Admin]
    A1 --> MENU{Pilih Menu}

    MENU --> REG[📝 Pusat Registrasi]
    MENU --> KELAS[🏫 Kelola Kelas]
    MENU --> MK[📚 Kelola Matkul]
    MENU --> JADWAL[📅 Kelola Jadwal]
    MENU --> PENGUMUMAN[📢 Pengumuman]
    MENU --> BANNER[🖼️ Kelola Banner]
    MENU --> USERS[👥 Manajemen User]

    REG --> REG1{Jenis Registrasi}
    REG1 --> REG_D[Tambah Dosen\nNIDN, Nama, Email,\nPassword, Matkul, Kelas]
    REG1 --> REG_M[Tambah Mahasiswa\nNIM, Nama, Email,\nPassword, Kelas]
    REG1 --> REG_MK[Tambah Matkul\nKode, Nama, SKS, Semester]

    REG_D --> DB[(Supabase Auth\n+ Database)]
    REG_M --> DB
    REG_MK --> DB

    KELAS --> KELAS1[CRUD Kelas]
    MK --> MK1[CRUD Mata Kuliah]
    JADWAL --> JAD1[Pilih Matkul + Dosen\n+ Kelas + Hari + Jam]
    PENGUMUMAN --> PG1[Isi Judul + Isi\nTarget: Semua / Kelas]
    BANNER --> BAN1[Upload Gambar\nAtur Urutan & Status]

    KELAS1 --> DB
    MK1 --> DB
    JAD1 --> DB
    PG1 --> DB
    BAN1 --> DB

    USERS --> U1{Tab}
    U1 -->|Dosen| U2[Lihat/Edit/Hapus Dosen]
    U1 -->|Mahasiswa| U3[Lihat/Edit/Hapus Mahasiswa]
    U2 --> DB
    U3 --> DB

    style START fill:#10B981,color:#fff
    style DB fill:#FEF3C7,stroke:#F59E0B
```

---

## 6.5 Flowchart Dosen — Semua Fitur

**Gambar 6.5 — Alur Lengkap Dosen**

```mermaid
flowchart TD
    LOGIN([🔐 Login Dosen]) --> HOME[🏠 Dashboard Dosen\nStatistik: Mahasiswa/Kelas/Modul/Matkul]

    HOME --> MENU{Akses Cepat}
    MENU --> ABS[📷 Buka Absensi]
    MENU --> REKAP[📊 Rekap Absensi]
    MENU --> NILAI[⭐ Penilaian]
    MENU --> MODUL_D[📚 Kelola Modul]
    MENU --> TUGAS_D[📝 Kelola Tugas]

    ABS --> ABS1[Pilih Matkul & Kelas]
    ABS1 --> ABS2{Sesi aktif?}
    ABS2 -->|Tidak| ABS3[Buka Sesi\nGenerate QR]
    ABS2 -->|Ya| ABS4[Tampilkan QR\nRealtime Daftar Hadir]
    ABS3 --> ABS4
    ABS4 --> ABS5[QR Refresh 5 Menit]
    ABS4 --> ABS6[Input Manual\nIzin/Sakit]
    ABS4 --> ABS7[Tutup Sesi\nTanpa Status = ALFA]

    REKAP --> R1[Pilih Matkul + Kelas\n+ Rentang Tanggal]
    R1 --> R2[Rekap H/I/S/A\nper Mahasiswa]

    NILAI --> N1[Filter Kelas]
    N1 --> N2[Pilih Tugas]
    N2 --> N3[Lihat Pengumpulan]
    N3 --> N4[Buka File/Link]
    N4 --> N5[Input Nilai 0-100\n+ Feedback]
    N5 --> N6[✅ Simpan]

    MODUL_D --> MD1[Daftar Modul]
    MD1 --> MD2{Aksi}
    MD2 --> MD3[Upload PDF/Drive/YouTube]
    MD2 --> MD4[Edit Modul]
    MD2 --> MD5[Hapus Modul]

    TUGAS_D --> TD1[Daftar Tugas]
    TD1 --> TD2{Aksi}
    TD2 --> TD3[Buat Tugas\nMulti-Kelas + Deadline]
    TD2 --> TD4[Edit Tugas]
    TD2 --> TD5[Hapus Tugas]
    TD2 --> TD6[Lihat Pengumpulan]

    style LOGIN fill:#10B981,color:#fff
    style HOME fill:#ECFDF5,stroke:#10B981
```

## 6.6 Flowchart Mahasiswa — Semua Fitur

**Gambar 6.6 — Alur Lengkap Mahasiswa**

```mermaid
flowchart TD
    LOGIN([🔐 Login Mahasiswa]) --> HOME[🏠 Dashboard Home]

    HOME --> TUGAS_BANNER[📋 Tugas Aktif\nMaks 3 Tampil]
    HOME --> NOTIF_BADGE[🔔 Badge Notifikasi]
    HOME --> MENU{Menu Ikon}

    MENU --> ABSENSI[📷 Absensi/Izin]
    MENU --> TUGAS[📝 Tugas]
    MENU --> MODUL[📚 Modul]
    MENU --> JADWAL[🗓️ Jadwal]

    ABSENSI --> ABS1{Platform?}
    ABS1 -->|Mobile| ABS2[Scan QR Kamera]
    ABS1 -->|Web| ABS3[Input Kode 4 Digit]
    ABS2 --> ABS4{QR Valid?}
    ABS3 --> ABS4
    ABS4 -->|Ya| ABS5[✅ Status HADIR]
    ABS4 -->|Tidak| ABS6[❌ Error]

    TUGAS --> T1[Lihat Semua Tugas]
    T1 --> T2{Status?}
    T2 -->|Belum + Aktif| T3[Upload PDF/Drive/YouTube]
    T2 -->|Sudah Kumpul| T4[Badge Hijau TERKIRIM]
    T2 -->|Deadline Lewat| T5[Badge Merah TERLAMBAT]
    T3 --> T4

    MODUL --> MOD1[Daftar Modul per Matkul]
    MOD1 --> MOD2{Tipe?}
    MOD2 -->|PDF| MOD3[Buka PDF Viewer]
    MOD2 -->|Drive| MOD4[Buka Browser]
    MOD2 -->|YouTube| MOD5[Buka YouTube]

    JADWAL --> JAD1[Jadwal Senin–Sabtu\nMatkul, Dosen, Jam, Ruangan]

    HOME --> TAB{Bottom Tab}
    TAB --> HISTORI[📊 Histori]
    TAB --> PROFILE[👤 Profile]

    HISTORI --> H1{Tab}
    H1 -->|Absensi| H2[Riwayat Kehadiran\nH/I/S/A + Persentase]
    H1 -->|Nilai Tugas| H3[Nilai + Huruf + Feedback]

    style LOGIN fill:#10B981,color:#fff
    style HOME fill:#ECFDF5,stroke:#10B981
```

---

---

# BAB 7 — DIAGRAM DATABASE (ERD)

## 7.1 Entity Relationship Diagram

**Gambar 7.1 — ERD Database LMS TI UNUGIRI**

```mermaid
erDiagram
    profiles {
        uuid id PK
        text name
        text email
        text role
        text nim_nip
        uuid kelas_id FK
        uuid[] matkul_ids
        uuid[] kelas_ids
        text avatar_url
    }
    kelas {
        uuid id PK
        text nama
        int semester
    }
    matkul {
        uuid id PK
        text kode
        text nama
        int sks
        int semester
    }
    jadwal {
        uuid id PK
        uuid matkul_id FK
        uuid dosen_id FK
        uuid kelas_id FK
        text hari
        time jam_mulai
        time jam_selesai
        text ruangan
    }
    absensi_sesi {
        uuid id PK
        uuid jadwal_id FK
        uuid dosen_id FK
        date tanggal
        text qr_token
        timestamptz qr_expires_at
        bool is_open
    }
    absensi {
        uuid id PK
        uuid sesi_id FK
        uuid mahasiswa_id FK
        text status
    }
    modul {
        uuid id PK
        uuid matkul_id FK
        uuid dosen_id FK
        text judul
        text tipe
        text file_url
        text link_url
    }
    tugas {
        uuid id PK
        uuid matkul_id FK
        uuid kelas_id FK
        text judul
        text deskripsi
        timestamptz tenggat_waktu
        uuid[] dilihat_oleh
    }
    pengumpulan_tugas {
        uuid id PK
        uuid tugas_id FK
        uuid mahasiswa_id FK
        text tipe
        text file_url
        text link_url
        int nilai_tugas
        text feedback
    }
    pengumuman {
        uuid id PK
        text judul
        text isi
        date tanggal
        text target
        uuid kelas_id FK
    }
    banner {
        uuid id PK
        text judul
        text gambar_url
        int urutan
        bool aktif
    }

    profiles ||--o{ jadwal : "dosen mengajar"
    kelas ||--o{ jadwal : "kelas memiliki jadwal"
    matkul ||--o{ jadwal : "matkul dijadwalkan"
    jadwal ||--o{ absensi_sesi : "sesi dibuat dari jadwal"
    absensi_sesi ||--o{ absensi : "sesi memiliki banyak absensi"
    profiles ||--o{ absensi : "mahasiswa hadir"
    matkul ||--o{ modul : "modul untuk matkul"
    profiles ||--o{ modul : "dosen upload modul"
    matkul ||--o{ tugas : "tugas untuk matkul"
    kelas ||--o{ tugas : "tugas untuk kelas"
    tugas ||--o{ pengumpulan_tugas : "tugas dikumpulkan"
    profiles ||--o{ pengumpulan_tugas : "mahasiswa mengumpulkan"
    kelas ||--o{ profiles : "mahasiswa terdaftar di kelas"
```

## 7.2 Penjelasan Tabel Database

**Tabel 7.1 — Deskripsi Tabel Database**

| Tabel | Fungsi | Kolom Kunci |
|-------|--------|-------------|
| `profiles` | Menyimpan data semua pengguna (admin, dosen, mahasiswa) | `id`, `role`, `kelas_id` |
| `kelas` | Data kelas perkuliahan | `id`, `nama`, `semester` |
| `matkul` | Data mata kuliah dengan SKS | `id`, `kode`, `nama`, `sks` |
| `jadwal` | Jadwal kuliah per kelas dan hari | `matkul_id`, `dosen_id`, `kelas_id`, `hari` |
| `absensi_sesi` | Sesi absensi aktif dengan QR token dan expiry | `qr_token`, `qr_expires_at`, `is_open` |
| `absensi` | Record kehadiran individual per sesi | `sesi_id`, `mahasiswa_id`, `status` |
| `modul` | Materi pembelajaran (PDF/Link/YouTube) | `matkul_id`, `tipe`, `file_url`, `link_url` |
| `tugas` | Tugas dengan deadline | `kelas_id`, `tenggat_waktu`, `dilihat_oleh` |
| `pengumpulan_tugas` | Hasil pengumpulan dan penilaian | `tugas_id`, `mahasiswa_id`, `nilai_tugas`, `feedback` |
| `pengumuman` | Pengumuman dari admin | `judul`, `isi`, `target`, `kelas_id` |
| `banner` | Banner gambar di halaman home | `gambar_url`, `urutan`, `aktif` |

### Catatan Penting Database

- **Row Level Security (RLS):** Semua tabel dilindungi kebijakan keamanan tingkat baris. Mahasiswa hanya dapat membaca data kelasnya sendiri, dosen hanya bisa mengakses kelas/matkul yang diampu.
- **UUID sebagai Primary Key:** Semua tabel menggunakan UUID v4 untuk menghindari tabrakan ID dan meningkatkan keamanan.
- **Array Fields:** Kolom `matkul_ids` dan `kelas_ids` di tabel `profiles` menggunakan tipe array PostgreSQL untuk menyimpan banyak relasi tanpa tabel junction.
- **Timezone:** Kolom `qr_expires_at` dan `tenggat_waktu` menggunakan `timestamptz` agar konsisten di semua zona waktu.

---

---

# BAB 8 — KEAMANAN SISTEM

## 8.1 Autentikasi JWT

Sistem LMS TI UNUGIRI menggunakan **JSON Web Token (JWT)** sebagai mekanisme autentikasi yang dikelola Supabase Auth.

**Alur Autentikasi:**

1. Pengguna mengirim email dan password ke Supabase Auth.
2. Supabase memverifikasi kredensial dan menghasilkan **Access Token** (JWT) dan **Refresh Token**.
3. Access Token disimpan secara aman:
   - **Mobile:** Di `SecureStore` (enkripsi hardware level)
   - **Web:** Di `localStorage` browser
4. Setiap request API menyertakan Access Token di header `Authorization: Bearer <token>`.
5. Saat Access Token kadaluarsa, Refresh Token digunakan untuk mendapatkan token baru secara otomatis.

## 8.2 Row Level Security (RLS)

Supabase PostgreSQL menerapkan **Row Level Security** yang memastikan setiap pengguna hanya dapat mengakses data yang relevan dengan perannya.

**Tabel 8.1 — Kebijakan RLS per Tabel**

| Tabel | Mahasiswa | Dosen | Admin |
|-------|-----------|-------|-------|
| `profiles` | READ milik sendiri | READ milik sendiri + kelas diampu | FULL ACCESS |
| `kelas` | READ | READ | FULL ACCESS |
| `matkul` | READ | READ | FULL ACCESS |
| `jadwal` | READ kelas sendiri | READ kelas diampu | FULL ACCESS |
| `absensi_sesi` | READ | READ + WRITE kelas diampu | FULL ACCESS |
| `absensi` | READ milik sendiri | READ + WRITE kelas diampu | FULL ACCESS |
| `modul` | READ kelas sendiri | READ + WRITE matkul diampu | FULL ACCESS |
| `tugas` | READ kelas sendiri | READ + WRITE kelas diampu | FULL ACCESS |
| `pengumpulan_tugas` | READ + WRITE milik sendiri | READ + WRITE kelas diampu | FULL ACCESS |
| `pengumuman` | READ | READ | FULL ACCESS |
| `banner` | READ | READ | FULL ACCESS |

> **Catatan:** Admin menggunakan `service_role` key yang melewati RLS untuk operasi administratif. Key ini hanya digunakan server-side dan tidak pernah dikirim ke klien.

## 8.3 Keamanan QR Absensi

Sistem absensi QR dirancang dengan mekanisme keamanan berlapis untuk mencegah kecurangan:

### Mekanisme Token QR

1. **UUID Acak** — setiap QR token dibuat dengan UUID v4 yang tidak bisa diprediksi.
2. **Expiry Otomatis** — token expired setiap **5 menit**, setelah itu QR baru digenerate.
3. **One-time per Sesi** — sistem memeriksa apakah mahasiswa sudah absen di sesi tersebut. Jika sudah, scan kedua ditolak.
4. **Validasi Ganda** — token divalidasi dari sisi server (bukan hanya klien) sebelum mencatat kehadiran.

### Risiko yang Diminimalisir

| Risiko | Mitigasi |
|--------|----------|
| Screenshot QR dikirim ke teman | Token expired dalam 5 menit |
| Absen ganda dengan 2 perangkat | Cek duplikasi `(sesi_id, mahasiswa_id)` |
| Manipulasi token | Token UUID tidak bisa ditebak |
| Akses data orang lain | Row Level Security per pengguna |

---

# BAB 9 — TROUBLESHOOTING

## 9.1 Masalah Login

### Email/Password Salah
**Gejala:** Muncul pesan "Email atau password salah"
**Solusi:**
1. Pastikan email yang digunakan adalah email yang didaftarkan admin.
2. Periksa apakah CAPS LOCK aktif saat mengetik password.
3. Gunakan fitur **Lupa Password** untuk reset password.
4. Hubungi admin jika akun belum pernah dibuat.

### Sesi Expired / Tiba-tiba Keluar
**Gejala:** Aplikasi tiba-tiba kembali ke halaman login
**Solusi:**
1. Login kembali dengan email dan password.
2. Jika sering terjadi, periksa koneksi internet.
3. Hapus cache aplikasi dan login ulang.

### Login Biometrik Gagal
**Gejala:** Fingerprint/wajah tidak dikenali
**Solusi:**
1. Pastikan sidik jari/wajah sudah terdaftar di pengaturan perangkat.
2. Coba login manual dengan email dan password.
3. Nonaktifkan dan aktifkan kembali fitur biometrik di Profile.

## 9.2 Masalah Absensi QR

### QR Tidak Bisa Discan
**Gejala:** Kamera tidak mendeteksi QR Code
**Solusi:**
1. Pastikan izin kamera sudah diberikan ke aplikasi.
2. Dekatkan kamera ke layar dosen — jarak ideal 20–50 cm.
3. Pastikan layar dosen tidak terlalu silau atau redup.
4. Coba gunakan mode **Input Kode Manual** sebagai alternatif.

### Error "QR Sudah Expired"
**Gejala:** Muncul pesan QR tidak valid / sudah kadaluarsa
**Solusi:**
1. Informasikan ke dosen bahwa QR perlu diperbarui.
2. Tunggu dosen menekan tombol refresh QR atau otomatis refresh setelah 5 menit.
3. Scan QR yang baru ditampilkan.

### Error "Sudah Absen"
**Gejala:** Muncul pesan "Anda sudah melakukan absensi"
**Penjelasan:** Ini bukan error — artinya absensi sudah tercatat sebelumnya di sesi ini.
**Solusi:** Tidak perlu tindakan apapun. Kehadiran sudah tersimpan.

## 9.3 Masalah Upload Tugas

### File PDF Gagal Diupload
**Gejala:** Proses upload berhenti atau muncul error
**Solusi:**
1. Pastikan ukuran file tidak lebih dari **20 MB**.
2. Pastikan format file adalah **.pdf** (bukan .docx, .jpg, dll).
3. Periksa koneksi internet — upload membutuhkan koneksi stabil.
4. Coba lagi setelah beberapa menit jika server sedang ramai.

### Tombol "Upload Tugas" Tidak Muncul
**Gejala:** Tidak ada tombol untuk mengumpulkan tugas
**Kemungkinan Penyebab:**
- Deadline sudah lewat → Badge merah "Terlambat" muncul, tidak bisa upload.
- Tugas sudah dikumpulkan → Badge hijau "Terkirim" muncul.
**Solusi:** Jika deadline belum lewat namun tombol tidak muncul, refresh halaman atau logout lalu login kembali.

### Link Google Drive Ditolak
**Gejala:** Dosen tidak bisa membuka link yang dikumpulkan
**Solusi:**
1. Pastikan pengaturan berbagi file Google Drive diatur ke "**Siapa saja yang memiliki link dapat melihat**".
2. Bukan "Terbatas" yang hanya untuk akun tertentu.

---

---

# BAB 10 — MATRIKS FITUR & PENUTUP

## 10.1 Matriks Fitur per Peran Pengguna

**Tabel 10.1 — Matriks Fitur Lengkap per Peran**

| Fitur | Admin | Dosen | Mahasiswa |
|-------|:-----:|:-----:|:---------:|
| **AUTENTIKASI** | | | |
| Login email & password | ✅ | ✅ | ✅ |
| Login biometrik (mobile) | ❌ | ✅ | ✅ |
| Reset password via OTP | ✅ | ✅ | ✅ |
| **DASHBOARD** | | | |
| Statistik sistem | ✅ | ✅ | ✅ |
| Banner informasi | ❌ | ❌ | Lihat |
| Notifikasi tugas baru | ❌ | ❌ | ✅ |
| **MANAJEMEN AKADEMIK** | | | |
| Daftarkan dosen baru | ✅ | ❌ | ❌ |
| Daftarkan mahasiswa baru | ✅ | ❌ | ❌ |
| Kelola kelas (CRUD) | ✅ | ❌ | ❌ |
| Kelola mata kuliah (CRUD) | ✅ | ❌ | ❌ |
| Kelola jadwal kuliah | ✅ | ❌ | Lihat |
| Edit & hapus pengguna | ✅ | ❌ | ❌ |
| **ABSENSI** | | | |
| Buka sesi absensi | ❌ | ✅ | ❌ |
| Generate QR Code | ❌ | ✅ | ❌ |
| Scan QR (mobile) | ❌ | ❌ | ✅ |
| Input kode manual (web) | ❌ | ❌ | ✅ |
| Input izin/sakit manual | ❌ | ✅ | ❌ |
| Tutup sesi & auto-ALFA | ❌ | ✅ | ❌ |
| Rekap absensi per matkul | ❌ | ✅ | Lihat histori |
| **MODUL PEMBELAJARAN** | | | |
| Upload modul PDF | ❌ | ✅ | ❌ |
| Upload link Google Drive | ❌ | ✅ | ❌ |
| Upload link YouTube | ❌ | ✅ | ❌ |
| Edit & hapus modul | ❌ | ✅ | ❌ |
| Lihat & buka modul | ❌ | ✅ | ✅ |
| **TUGAS** | | | |
| Buat tugas multi-kelas | ❌ | ✅ | ❌ |
| Set deadline tugas | ❌ | ✅ | ❌ |
| Kumpulkan tugas (PDF) | ❌ | ❌ | ✅ |
| Kumpulkan tugas (Drive) | ❌ | ❌ | ✅ |
| Kumpulkan tugas (YouTube) | ❌ | ❌ | ✅ |
| Lihat pengumpulan mahasiswa | ❌ | ✅ | ❌ |
| **PENILAIAN** | | | |
| Beri nilai 0–100 | ❌ | ✅ | ❌ |
| Beri feedback teks | ❌ | ✅ | ❌ |
| Lihat nilai & huruf | ❌ | ❌ | ✅ |
| Lihat feedback dosen | ❌ | ❌ | ✅ |
| **KONTEN & INFORMASI** | | | |
| Kirim pengumuman | ✅ | ❌ | Lihat |
| Kelola banner home | ✅ | ❌ | Lihat |
| **PROFIL** | | | |
| Edit nama & password | ✅ | ✅ | ✅ |
| Ganti foto profil | ✅ | ✅ | ✅ |
| Aktifkan login biometrik | ❌ | ✅ | ✅ |

## 10.2 Penutup

### Ringkasan Sistem

LMS TI UNUGIRI adalah solusi digital terintegrasi yang berhasil mentransformasi proses akademik Program Studi Teknik Informatika UNUGIRI dari sistem manual ke sistem berbasis teknologi. Dengan satu platform yang dapat diakses dari smartphone Android, iPhone, maupun browser web, seluruh ekosistem pembelajaran — mulai dari absensi, distribusi materi, pengumpulan tugas, hingga penilaian — dapat berjalan secara efisien dan transparan.

### Keunggulan Utama

1. **Realtime** — Perubahan data (absensi hadir, nilai baru, pengumuman) langsung terlihat tanpa perlu me-refresh halaman.
2. **Cross-Platform** — Satu kode sumber berjalan mulus di Android, iOS, dan browser web.
3. **Keamanan Berlapis** — JWT Token + Row Level Security + QR expiry 5 menit.
4. **Deadline Enforcement Otomatis** — Sistem mengunci pengumpulan tugas tepat saat deadline tercapai.
5. **Multi-Kelas Tugas** — Dosen cukup membuat satu tugas untuk disebarkan ke banyak kelas sekaligus.
6. **Login Biometrik** — Kemudahan masuk tanpa mengetik password di perangkat mobile.

### Transformasi Digital

| Proses Manual | Solusi Digital LMS |
|--------------|-------------------|
| Absensi kertas | QR Code scan realtime |
| Distribusi modul fisik | Upload PDF / Google Drive / YouTube |
| Pengumpulan tugas fisik | Upload digital dengan deadline otomatis |
| Penilaian manual di kertas | Input nilai digital + feedback langsung |
| Pengumuman papan tulis | Notifikasi realtime di semua perangkat |
| Jadwal kuliah kertas | Jadwal digital per kelas & per hari |
| Rekap kehadiran manual | Rekap otomatis dengan persentase |

---

**Dokumen ini disusun oleh:**
Program Studi Teknik Informatika
Universitas Nahdlatul Ulama Sunan Giri (UNUGIRI)

**Versi:** 1.0.0
**Tahun:** 2026
**Platform:** Android | iOS | Web Browser

---

> Untuk pertanyaan teknis lebih lanjut, hubungi pengelola sistem LMS melalui admin Program Studi Teknik Informatika UNUGIRI.

---

*Semua diagram Mermaid dalam dokumen ini dapat di-render menggunakan:*
- *[Mermaid Live Editor](https://mermaid.live) — render online*
- *VS Code + ekstensi "Markdown Preview Mermaid Support"*
- *GitHub / GitLab — render otomatis di README dan file .md*
