# DOKUMEN FLOWCHART SISTEM LMS TI UNUGIRI

**Nama Sistem:** Learning Management System (LMS) Teknik Informatika UNUGIRI
**Platform:** Mobile (Android/iOS) & Web
**Teknologi:** React Native (Expo), Supabase (PostgreSQL + Auth + Storage)
**Dibuat:** 2026

---

## DAFTAR ISI

1. Konsep Sistem
2. Flowchart Admin
3. Flowchart Dosen
4. Flowchart Mahasiswa
5. Flowchart Gabungan (Full System)

---

## 1. KONSEP SISTEM

### 1.1 Gambaran Umum

LMS TI UNUGIRI adalah sistem manajemen pembelajaran berbasis mobile dan web yang menghubungkan tiga aktor utama:

- **Admin** — pengelola sistem, mendaftarkan pengguna dan data akademik
- **Dosen** — pengajar yang mengelola absensi, modul, tugas, dan penilaian
- **Mahasiswa** — peserta didik yang mengikuti perkuliahan, mengumpulkan tugas, dan memantau kehadiran

### 1.2 Arsitektur Sistem

```
┌─────────────────────────────────────────────────────┐
│                  APLIKASI LMS                        │
│                                                      │
│  ┌──────────┐   ┌──────────┐   ┌──────────────┐    │
│  │  ADMIN   │   │  DOSEN   │   │  MAHASISWA   │    │
│  └────┬─────┘   └────┬─────┘   └──────┬───────┘    │
│       │              │                 │             │
│       └──────────────┼─────────────────┘             │
│                      │                               │
│              ┌───────▼────────┐                      │
│              │   SUPABASE     │                      │
│              │  - Auth        │                      │
│              │  - Database    │                      │
│              │  - Storage     │                      │
│              │  - Realtime    │                      │
│              └────────────────┘                      │
└─────────────────────────────────────────────────────┘
```

### 1.3 Alur Data Utama

1. Admin mendaftarkan dosen, mahasiswa, kelas, matkul, dan jadwal
2. Dosen membuka sesi absensi → QR Code digenerate → Mahasiswa scan
3. Dosen membuat tugas dengan deadline → Mahasiswa mengumpulkan sebelum deadline
4. Dosen menilai pengumpulan → Nilai muncul di histori mahasiswa
5. Admin/Dosen mengirim pengumuman → Mahasiswa menerima notifikasi

---

## 2. FLOWCHART ADMIN

### 2.1 Diagram

```mermaid
flowchart TD
    A([MULAI]) --> B[Login sebagai Admin]
    B --> C{Autentikasi\nBerhasil?}
    C -- Tidak --> D[Tampilkan Error\nLogin Gagal]
    D --> B
    C -- Ya --> E[Dashboard Admin\nLihat Statistik]

    E --> F{Pilih Menu}

    F --> G[Manajemen User]
    F --> H[Pusat Registrasi]
    F --> I[Kelola Kelas & Matkul]
    F --> J[Kelola Jadwal]
    F --> K[Pengumuman]
    F --> L[Kelola Banner]
    F --> M[Profile]

    %% Manajemen User
    G --> G1{Tab}
    G1 --> G2[Daftar Dosen]
    G1 --> G3[Daftar Mahasiswa]
    G2 --> G4{Aksi}
    G3 --> G4
    G4 --> G5[Edit Data]
    G4 --> G6[Hapus Data]
    G5 --> G7[Simpan Perubahan\nke Database]
    G6 --> G8[Konfirmasi Hapus]
    G8 --> G9[Data Terhapus]

    %% Pusat Registrasi
    H --> H1{Pilih Registrasi}
    H1 --> H2[Tambah Dosen Baru]
    H1 --> H3[Tambah Mahasiswa Baru]
    H1 --> H4[Tambah Mata Kuliah]
    H2 --> H5[Isi Form:\nNIDN, Nama, Email,\nPassword, Kelas, Matkul]
    H3 --> H6[Isi Form:\nNIM, Nama, Email,\nPassword, Kelas]
    H4 --> H7[Isi Form:\nKode, Nama, SKS, Semester]
    H5 --> H8[Simpan ke Supabase Auth\n+ Database]
    H6 --> H8
    H7 --> H8

    %% Kelas & Matkul
    I --> I1{Aksi}
    I1 --> I2[Tambah Kelas]
    I1 --> I3[Edit Kelas]
    I1 --> I4[Hapus Kelas]

    %% Jadwal
    J --> J1[Pilih Filter Kelas]
    J1 --> J2[Lihat Jadwal per Hari]
    J2 --> J3{Aksi}
    J3 --> J4[Tambah Jadwal Baru]
    J3 --> J5[Edit Jadwal]
    J3 --> J6[Hapus Jadwal]
    J4 --> J7[Pilih Matkul, Dosen,\nKelas, Hari, Jam, Ruangan]
    J7 --> J8[Simpan Jadwal]

    %% Pengumuman
    K --> K1[Lihat Daftar Pengumuman]
    K1 --> K2{Aksi}
    K2 --> K3[Buat Pengumuman Baru]
    K2 --> K4[Edit Pengumuman]
    K2 --> K5[Hapus Pengumuman]
    K3 --> K6[Isi Judul, Isi,\nTarget Kelas/Semua]
    K6 --> K7[Kirim ke Mahasiswa]

    M --> M1[Lihat Profil]
    M1 --> M2[Edit Nama/Password]
    M1 --> M3[Logout]
```

### 2.2 Penjelasan Flowchart Admin

**Login & Autentikasi**
Admin masuk menggunakan email dan password yang terdaftar di Supabase Auth. Jika gagal, sistem menampilkan pesan error dan meminta login ulang.

**Dashboard Admin**
Setelah login, admin melihat statistik ringkas: jumlah mahasiswa, dosen, kelas, dan mata kuliah yang terdaftar di sistem. Data diambil secara realtime dari Supabase.

**Manajemen User**
Admin dapat melihat, mengedit, dan menghapus data dosen maupun mahasiswa. Penghapusan memerlukan konfirmasi untuk mencegah kesalahan. Edit mencakup nama, NIM/NIDN, email, password, dan penugasan kelas/matkul untuk dosen.

**Pusat Registrasi**
Fitur utama admin untuk mendaftarkan pengguna baru. Saat mendaftarkan dosen/mahasiswa, sistem membuat akun di Supabase Auth sekaligus menyimpan profil di tabel `profiles`. Kode matkul dapat digenerate otomatis berdasarkan semester.

**Kelola Jadwal**
Admin mengatur jadwal kuliah per kelas. Jadwal ditampilkan dalam dua mode: list (per hari) dan grid (2 kolom). Admin memilih matkul, dosen pengampu, kelas, hari, jam mulai-selesai, dan ruangan.

**Pengumuman**
Admin dapat mengirim pengumuman ke semua mahasiswa atau ke kelas tertentu. Pengumuman muncul sebagai notifikasi di dashboard mahasiswa.

---

## 3. FLOWCHART DOSEN

### 3.1 Diagram

```mermaid
flowchart TD
    A([MULAI]) --> B[Login sebagai Dosen]
    B --> C{Autentikasi\nBerhasil?}
    C -- Tidak --> D[Error Login]
    D --> B
    C -- Ya --> E[Dashboard Dosen\nLihat Statistik & Menu]

    E --> F{Pilih Fitur}

    F --> G[Buka Absensi]
    F --> H[Kelola Modul]
    F --> I[Kelola Tugas]
    F --> J[Penilaian Mahasiswa]
    F --> K[Rekap Absensi]
    F --> L[Profile]

    %% ABSENSI
    G --> G1[Pilih Mata Kuliah]
    G1 --> G2[Pilih Kelas]
    G2 --> G3{Sesi Aktif\nSudah Ada?}
    G3 -- Ya --> G4[Tampilkan QR Code\n+ Timer 5 Menit]
    G3 -- Tidak --> G5[Tap Buka Sesi Absensi]
    G5 --> G6[Generate QR Token\ndi Supabase]
    G6 --> G4
    G4 --> G7[QR Auto-Refresh\nSetiap 5 Menit]
    G4 --> G8[Realtime: Mahasiswa\nMulai Scan]
    G8 --> G9[Daftar Hadir\nUpdate Otomatis]
    G9 --> G10{Mahasiswa\nTerlambat/Izin?}
    G10 -- Ya --> G11[Input Izin/Sakit\nManual]
    G11 --> G12[Status Tersimpan]
    G10 -- Tidak --> G13{Tutup Sesi?}
    G13 -- Ya --> G14[Konfirmasi Tutup]
    G14 --> G15[Mahasiswa Tanpa\nStatus = ALFA]
    G15 --> G16[Sesi Ditutup\nRekap Tersimpan]

    %% MODUL
    H --> H1[Lihat Daftar Modul]
    H1 --> H2{Aksi}
    H2 --> H3[Upload Modul Baru\nPDF/Link/YouTube]
    H2 --> H4[Edit Modul]
    H2 --> H5[Hapus Modul]
    H3 --> H6[Pilih Matkul & Kelas]
    H6 --> H7[Upload File/Link]
    H7 --> H8[Modul Tersimpan\nMahasiswa Bisa Akses]

    %% TUGAS
    I --> I1[Lihat Daftar Tugas]
    I1 --> I2{Aksi}
    I2 --> I3[Buat Tugas Baru]
    I2 --> I4[Edit Tugas]
    I2 --> I5[Hapus Tugas]
    I2 --> I6[Lihat Pengumpulan]
    I3 --> I7[Pilih Matkul]
    I7 --> I8[Pilih Kelas\nBisa Multi-Kelas]
    I8 --> I9[Isi Judul & Deskripsi]
    I9 --> I10[Set Deadline\nTanggal + Jam]
    I10 --> I11[Kirim ke Mahasiswa\nSemua Kelas Terpilih]

    %% PENILAIAN
    J --> J1[Filter per Kelas]
    J1 --> J2[Lihat Daftar Tugas]
    J2 --> J3[Expand Tugas]
    J3 --> J4[Lihat Pengumpulan\nMahasiswa]
    J4 --> J5{Ada File/Link?}
    J5 -- Ya --> J6[Buka File/Link]
    J5 -- Tidak --> J7[Tandai Belum Kumpul]
    J4 --> J8[Input Nilai 0-100]
    J8 --> J9[Input Feedback\nOpsional]
    J9 --> J10[Simpan Nilai]
    J10 --> J11[Nilai Muncul\ndi Histori Mahasiswa]

    %% REKAP ABSENSI
    K --> K1[Pilih Matkul & Kelas]
    K1 --> K2[Pilih Rentang Tanggal]
    K2 --> K3[Lihat Rekap per Mahasiswa]
    K3 --> K4[Hadir/Izin/Sakit/Alfa]

    L --> L1[Edit Profil & Password]
    L1 --> L2[Simpan Perubahan]
```

### 3.2 Penjelasan Flowchart Dosen

**Dashboard Dosen**
Menampilkan statistik: jumlah mahasiswa di kelas yang diampu, jumlah kelas, modul yang sudah diupload, dan mata kuliah yang dipegang. Terdapat menu akses cepat ke semua fitur.

**Sistem Absensi QR**
Ini adalah fitur inti dosen. Alurnya:
1. Dosen memilih matkul dan kelas
2. Sistem mengecek apakah sudah ada sesi aktif
3. Jika belum, dosen membuka sesi → sistem generate QR token unik
4. QR ditampilkan di layar (lebih besar di web agar bisa discan dari jarak jauh)
5. QR otomatis refresh setiap 5 menit untuk keamanan
6. Mahasiswa yang scan masuk ke daftar hadir secara realtime
7. Dosen bisa input izin/sakit manual untuk mahasiswa yang tidak hadir
8. Saat sesi ditutup, mahasiswa yang tidak punya status otomatis ditandai ALFA

**Kelola Tugas**
Dosen bisa membuat satu tugas untuk beberapa kelas sekaligus (multi-select kelas). Deadline disimpan dengan timezone offset lokal agar jam yang diset dosen tersimpan dengan benar. Setelah deadline lewat, mahasiswa tidak bisa mengumpulkan.

**Penilaian**
Dosen melihat semua pengumpulan per tugas, bisa membuka file PDF atau link yang dikumpulkan mahasiswa, lalu memberikan nilai (0-100) dan feedback. Nilai langsung muncul di histori mahasiswa.

---

## 4. FLOWCHART MAHASISWA

### 4.1 Diagram

```mermaid
flowchart TD
    A([MULAI]) --> B[Login sebagai Mahasiswa]
    B --> C{Autentikasi\nBerhasil?}
    C -- Tidak --> D[Error Login]
    D --> B
    C -- Ya --> E[Dashboard Mahasiswa\nHome Screen]

    E --> E1[Lihat Tugas Aktif\nBelum Deadline]
    E --> E2[Lihat Notifikasi\nPengumuman]
    E --> F{Pilih Menu}

    F --> G[Absensi/Izin]
    F --> H[Tugas]
    F --> I[Modul]
    F --> J[Jadwal]
    F --> K[Histori]
    F --> L[Profile]

    %% ABSENSI
    G --> G1{Platform?}
    G1 -- Mobile --> G2[Buka Kamera\nScan QR Dosen]
    G1 -- Web --> G3[Input Kode Manual\n4 Digit Token]
    G2 --> G4[Kamera Aktif\nArahkan ke QR]
    G4 --> G5{QR Valid\n& Belum Expired?}
    G5 -- Tidak --> G6[Tampilkan Error:\nQR Tidak Valid/Expired]
    G6 --> G4
    G5 -- Ya --> G7{Sudah Absen\nHari Ini?}
    G7 -- Ya --> G8[Tampilkan:\nSudah Absen]
    G7 -- Tidak --> G9[Status = HADIR\nTersimpan]
    G3 --> G5
    G9 --> G10[Konfirmasi Absensi\nBerhasil]

    %% TUGAS
    H --> H1[Lihat Semua Tugas]
    H1 --> H2{Status Tugas}
    H2 -- Sudah Dikumpulkan --> H3[Badge TERKIRIM\nHijau]
    H2 -- Deadline Lewat --> H4[Badge TERLAMBAT\nMerah - Tidak Bisa Upload]
    H2 -- Belum & Aktif --> H5[Tombol UPLOAD TUGAS]
    H5 --> H6{Pilih Cara\nPengumpulan}
    H6 -- PDF --> H7[Pilih File PDF\nDari Perangkat]
    H6 -- Google Drive --> H8[Paste Link Drive]
    H6 -- YouTube --> H9[Paste Link YouTube]
    H7 --> H10[Upload ke\nSupabase Storage]
    H8 --> H11[Simpan Link]
    H9 --> H11
    H10 --> H12[Tambah Catatan\nOpsional]
    H11 --> H12
    H12 --> H13[Kirim Tugas]
    H13 --> H14[Status = TERKIRIM]

    %% MODUL
    I --> I1[Lihat Daftar Modul\nper Matkul]
    I1 --> I2{Tipe Modul}
    I2 -- PDF --> I3[Buka PDF Viewer]
    I2 -- Link Drive --> I4[Buka Browser\nGoogle Drive]
    I2 -- YouTube --> I5[Buka YouTube]

    %% JADWAL
    J --> J1[Lihat Jadwal\nper Hari Senin-Sabtu]
    J1 --> J2[Info: Matkul, Dosen,\nJam, Ruangan, SKS]

    %% HISTORI
    K --> K1{Pilih Tab}
    K1 -- Absensi --> K2[Lihat Riwayat Kehadiran\nHadir/Izin/Sakit/Alfa]
    K2 --> K3[Statistik:\nPersentase Kehadiran]
    K1 -- Nilai Tugas --> K4[Lihat Semua Tugas\nyang Sudah Dinilai]
    K4 --> K5[Nilai Angka + Huruf\n+ Feedback Dosen]

    %% NOTIFIKASI
    E2 --> N1[Lihat Pengumuman\ndari Admin/Dosen]
    N1 --> N2[Tandai Sudah Dibaca]

    L --> L1[Edit Nama & Password]
    L --> L2[Ganti Foto Profil]
    L --> L3[Aktifkan Login\nBiometrik - Mobile Only]
```

### 4.2 Penjelasan Flowchart Mahasiswa

**Dashboard Home**
Mahasiswa melihat tugas aktif yang belum melewati deadline (maksimal 3 tugas terdekat), badge notifikasi pengumuman yang belum dibaca, dan badge tugas baru yang belum dilihat.

**Sistem Absensi**
- **Mobile:** Mahasiswa membuka kamera dan mengarahkan ke QR Code yang ditampilkan dosen. Sistem memvalidasi token QR (apakah valid dan belum expired). Jika valid dan mahasiswa belum absen hari ini, status HADIR tersimpan.
- **Web:** Karena kamera tidak bisa scan QR di browser, mahasiswa mengetik kode 4 digit yang tertera di bawah QR dosen.

**Pengumpulan Tugas**
Mahasiswa bisa mengumpulkan tugas dalam 3 format: PDF (upload langsung), Link Google Drive, atau Link YouTube. Setelah deadline lewat, tombol upload diganti badge merah "Terlambat" dan tidak bisa diklik. Tugas yang sudah dikumpulkan menampilkan badge hijau "Terkirim".

**Histori**
Tab Absensi menampilkan riwayat kehadiran lengkap dengan persentase dan progress bar. Tab Nilai Tugas menampilkan semua tugas yang sudah dinilai dosen beserta nilai angka, huruf (A/B/C/D/E), dan feedback.

---

## 5. FLOWCHART GABUNGAN (FULL SYSTEM)

### 5.1 Diagram

```mermaid
flowchart TD
    START([SISTEM LMS TI UNUGIRI\nDIMULAI]) --> LOGIN

    subgraph LOGIN ["🔐 AUTENTIKASI"]
        L1[Buka Aplikasi] --> L2[Halaman Login]
        L2 --> L3{Role User?}
        L3 -- Admin --> ADMIN
        L3 -- Dosen --> DOSEN
        L3 -- Mahasiswa --> MHS
    end

    subgraph ADMIN ["👨‍💼 ALUR ADMIN"]
        A1[Dashboard Admin] --> A2{Menu}
        A2 --> A3[Daftarkan Dosen\n& Mahasiswa]
        A2 --> A4[Kelola Kelas\n& Matkul]
        A2 --> A5[Atur Jadwal\nKuliah]
        A2 --> A6[Kirim\nPengumuman]
        A2 --> A7[Kelola Banner\nHome]
        A3 --> DB1[(Database\nSupabase)]
        A4 --> DB1
        A5 --> DB1
        A6 --> DB1
        A7 --> DB1
    end

    subgraph DOSEN ["👨‍🏫 ALUR DOSEN"]
        D1[Dashboard Dosen] --> D2{Fitur}
        D2 --> D3[Buka Sesi\nAbsensi]
        D2 --> D4[Upload\nModul]
        D2 --> D5[Buat\nTugas]
        D2 --> D6[Nilai\nMahasiswa]

        D3 --> D3a[Generate QR Token]
        D3a --> D3b[QR Ditampilkan\ndi Layar]
        D3b --> D3c[Tunggu Mahasiswa\nScan]
        D3c --> D3d[Tutup Sesi\nAuto-ALFA]

        D5 --> D5a[Set Deadline\nTanggal + Jam]
        D5a --> D5b[Kirim ke\nMulti-Kelas]

        D6 --> D6a[Buka File\nMahasiswa]
        D6a --> D6b[Input Nilai\n0-100]
        D6b --> D6c[Simpan Nilai\n+ Feedback]
    end

    subgraph MHS ["👨‍🎓 ALUR MAHASISWA"]
        M1[Dashboard\nHome] --> M2{Menu}
        M2 --> M3[Scan QR\nAbsensi]
        M2 --> M4[Kumpul\nTugas]
        M2 --> M5[Baca\nModul]
        M2 --> M6[Lihat\nJadwal]
        M2 --> M7[Histori\nNilai]

        M3 --> M3a{QR Valid?}
        M3a -- Ya --> M3b[Status HADIR]
        M3a -- Tidak --> M3c[Error/Expired]

        M4 --> M4a{Deadline\nLewat?}
        M4a -- Ya --> M4b[TERLAMBAT\nTidak Bisa Upload]
        M4a -- Tidak --> M4c[Upload PDF/\nDrive/YouTube]
        M4c --> M4d[Status TERKIRIM]
    end

    subgraph DB ["🗄️ DATABASE SUPABASE"]
        DB1[(profiles\nkelas\nmatkul\njadwal)]
        DB2[(absensi\nabsensi_sesi\nqr_token)]
        DB3[(tugas\npengumpulan_tugas\nmodul)]
        DB4[(pengumuman\nbanner)]
    end

    %% Koneksi antar aktor
    D3b -.->|QR Code| M3
    D3c -.->|Realtime Update| D3b
    M3b -.->|Insert absensi| DB2
    D3d -.->|Update status ALFA| DB2

    D5b -.->|Notifikasi tugas baru| M1
    M4c -.->|Upload file| DB3
    D6c -.->|Update nilai| DB3
    DB3 -.->|Nilai muncul| M7

    A6 -.->|Pengumuman| M1
    A3 -.->|Akun tersedia| LOGIN
    A5 -.->|Jadwal tersedia| M6

    DB1 --- DB2
    DB2 --- DB3
    DB3 --- DB4
```

### 5.2 Penjelasan Flowchart Gabungan

#### Interaksi Admin → Dosen
Admin mendaftarkan dosen ke sistem (membuat akun Supabase Auth + profil). Admin juga menentukan kelas dan matkul yang diampu dosen. Tanpa setup admin, dosen tidak bisa login atau mengakses fitur.

#### Interaksi Admin → Mahasiswa
Admin mendaftarkan mahasiswa dan menempatkan mereka di kelas tertentu. Admin mengatur jadwal kuliah yang akan dilihat mahasiswa. Admin mengirim pengumuman yang muncul sebagai notifikasi di home mahasiswa.

#### Interaksi Dosen → Mahasiswa (Absensi)
1. Dosen membuka sesi absensi → QR token digenerate di database
2. QR ditampilkan di layar dosen (mobile/web)
3. Mahasiswa scan QR dengan kamera HP → sistem validasi token
4. Jika valid: status HADIR tersimpan, daftar hadir dosen update realtime
5. Dosen tutup sesi → mahasiswa tanpa status otomatis ALFA

#### Interaksi Dosen → Mahasiswa (Tugas)
1. Dosen membuat tugas dengan deadline → tersimpan di database
2. Badge tugas baru muncul di home mahasiswa
3. Mahasiswa mengumpulkan sebelum deadline → file/link tersimpan
4. Setelah deadline: tombol upload terkunci, badge "Terlambat" muncul
5. Dosen membuka file/link → memberikan nilai dan feedback
6. Nilai muncul di tab Histori mahasiswa

#### Realtime Updates
Sistem menggunakan Supabase Realtime untuk update langsung tanpa refresh:
- Daftar hadir dosen update saat mahasiswa scan QR
- Badge notifikasi update saat ada pengumuman baru
- Status tugas update saat dosen memberikan nilai

---

## 6. TABEL FITUR PER AKTOR

| Fitur | Admin | Dosen | Mahasiswa |
|---|---|---|---|
| Login / Logout | ✅ | ✅ | ✅ |
| Login Biometrik | ❌ | ✅ (Mobile) | ✅ (Mobile) |
| Dashboard Statistik | ✅ | ✅ | ✅ |
| Daftarkan Dosen | ✅ | ❌ | ❌ |
| Daftarkan Mahasiswa | ✅ | ❌ | ❌ |
| Kelola Kelas | ✅ | ❌ | ❌ |
| Kelola Mata Kuliah | ✅ | ❌ | ❌ |
| Kelola Jadwal Kuliah | ✅ | ❌ | Lihat saja |
| Buka Sesi Absensi | ❌ | ✅ | ❌ |
| Scan QR Absensi | ❌ | ❌ | ✅ |
| Input Izin/Sakit Manual | ❌ | ✅ | ❌ |
| Rekap Absensi | ❌ | ✅ | Lihat histori |
| Upload Modul | ❌ | ✅ | Lihat saja |
| Buat Tugas | ❌ | ✅ | ❌ |
| Kumpulkan Tugas | ❌ | ❌ | ✅ |
| Nilai Tugas | ❌ | ✅ | Lihat saja |
| Kirim Pengumuman | ✅ | ❌ | Lihat saja |
| Kelola Banner | ✅ | ❌ | Lihat saja |
| Edit Profil & Password | ✅ | ✅ | ✅ |
| Ganti Foto Profil | ✅ | ✅ | ✅ |

---

## 7. STRUKTUR DATABASE

### 7.1 Tabel Utama

```
profiles          → Data pengguna (id, name, email, role, nim_nip, kelas_id, matkul_ids, kelas_ids, avatar_url)
kelas             → Data kelas (id, nama, semester)
matkul            → Mata kuliah (id, kode, nama, sks, semester)
jadwal            → Jadwal kuliah (id, matkul_id, dosen_id, kelas_id, hari, jam_mulai, jam_selesai, ruangan)
absensi_sesi      → Sesi absensi (id, jadwal_id, dosen_id, tanggal, qr_token, qr_expires_at, is_open)
absensi           → Record kehadiran (id, sesi_id, mahasiswa_id, status: hadir/izin/sakit/alfa)
modul             → Modul pembelajaran (id, matkul_id, dosen_id, judul, tipe, file_url, link_url)
tugas             → Tugas (id, matkul_id, kelas_id, judul, deskripsi, tenggat_waktu, dilihat_oleh[])
pengumpulan_tugas → Pengumpulan (id, tugas_id, mahasiswa_id, tipe, file_url, link_url, nilai_tugas, feedback)
pengumuman        → Pengumuman (id, judul, isi, tanggal, target, kelas_id)
banner            → Banner home (id, judul, gambar_url, urutan, aktif)
```

### 7.2 Relasi Antar Tabel

```
profiles (dosen)  ──── jadwal ──── matkul
                   └── jadwal ──── kelas
                   └── absensi_sesi

profiles (mhs)    ──── absensi ──── absensi_sesi
                   └── pengumpulan_tugas ──── tugas

tugas             ──── matkul
                   └── kelas
```

---

## 8. ALUR KEAMANAN SISTEM

### 8.1 Autentikasi
- Semua pengguna login via Supabase Auth (JWT token)
- Token disimpan aman di device (SecureStore untuk mobile, localStorage untuk web)
- Login biometrik tersedia di mobile: sidik jari/wajah memverifikasi sebelum menggunakan kredensial tersimpan

### 8.2 Otorisasi (Row Level Security)
- Setiap tabel di Supabase dilindungi RLS Policy
- Dosen hanya bisa mengakses data kelas/matkul yang diampu
- Mahasiswa hanya bisa melihat data kelasnya sendiri
- Admin memiliki akses penuh via service role

### 8.3 Keamanan QR Absensi
- QR token digenerate secara acak (UUID)
- Token expired otomatis setiap 5 menit
- Token baru digenerate setelah expired
- Mahasiswa tidak bisa absen dua kali dalam satu sesi

---

## 9. KESIMPULAN

### 9.1 Ringkasan Sistem

LMS TI UNUGIRI adalah sistem terintegrasi yang menghubungkan tiga aktor (Admin, Dosen, Mahasiswa) dalam satu platform mobile dan web. Sistem ini mendigitalisasi proses akademik yang sebelumnya manual:

| Proses Manual | Solusi Digital |
|---|---|
| Absensi kertas | QR Code scan realtime |
| Distribusi modul fisik | Upload PDF/Link/YouTube |
| Pengumpulan tugas fisik | Upload digital + deadline otomatis |
| Penilaian manual | Input nilai + feedback digital |
| Pengumuman papan tulis | Push notification realtime |
| Jadwal kertas | Jadwal digital per kelas |

### 9.2 Keunggulan Sistem

1. **Realtime** — perubahan data langsung terlihat tanpa refresh (Supabase Realtime)
2. **Cross-platform** — berjalan di Android, iOS, dan Web browser
3. **Keamanan QR** — token absensi expired otomatis mencegah kecurangan
4. **Deadline enforcement** — sistem otomatis mengunci pengumpulan tugas setelah deadline
5. **Multi-kelas** — dosen bisa membuat satu tugas untuk beberapa kelas sekaligus
6. **Biometrik** — login sidik jari/wajah untuk kemudahan di mobile

### 9.3 Teknologi yang Digunakan

| Komponen | Teknologi |
|---|---|
| Frontend Mobile | React Native (Expo) |
| Frontend Web | React Native Web |
| Backend/Database | Supabase (PostgreSQL) |
| Autentikasi | Supabase Auth (JWT) |
| File Storage | Supabase Storage |
| Realtime | Supabase Realtime (WebSocket) |
| QR Code | Custom QR Matrix Generator |
| Biometrik | expo-local-authentication |

---

*Dokumen ini dibuat otomatis berdasarkan analisa kode sumber LMS TI UNUGIRI.*
*Versi: 1.0 | Tahun: 2026*
