# DIAGRAM MERMAID — LMS TI UNUGIRI
> File ini berisi semua diagram Mermaid untuk Manual Book LMS TI UNUGIRI  
> Render menggunakan: [Mermaid Live Editor](https://mermaid.live) atau VS Code + Mermaid Preview

---

## 1. Diagram Arsitektur Sistem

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

---

## 2. Flowchart Login & Autentikasi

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

---

## 3. Flowchart Absensi QR Code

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

## 4. Flowchart Siklus Tugas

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
        MT2 -->|Badge Hijau| MT3[✅ TERKIRIM\nSudah dikumpulkan]
        MT2 -->|Badge Merah| MT4[❌ TERLAMBAT\nDeadline lewat]
        MT2 -->|Tombol Upload| MT5[Pilih Cara Pengumpulan]
        MT5 -->|PDF| MT6[Upload File PDF\nke Supabase Storage]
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

---

## 5. Flowchart Admin — Setup Akademik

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

## 6. Flowchart Mahasiswa — Semua Fitur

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

    MODUL --> MOD1[Daftar Modul\nper Matkul]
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

    NOTIF_BADGE --> NOTIF_SCREEN[📢 Pengumuman\ndari Admin]

    style LOGIN fill:#10B981,color:#fff
    style HOME fill:#ECFDF5,stroke:#10B981
```

---

## 7. Flowchart Dosen — Semua Fitur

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

---

## 8. Entity Relationship Diagram (ERD) Database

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
        text tenggat_waktu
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

---

## 9. Sequence Diagram — Proses Absensi QR

```mermaid
sequenceDiagram
    actor Dosen
    participant App_Dosen as Aplikasi Dosen
    participant Supabase as Supabase DB
    actor Mahasiswa
    participant App_MHS as Aplikasi Mahasiswa

    Dosen->>App_Dosen: Pilih Matkul & Kelas
    App_Dosen->>Supabase: Query sesi aktif?
    Supabase-->>App_Dosen: Tidak ada sesi aktif

    Dosen->>App_Dosen: Tap "Buka Sesi"
    App_Dosen->>Supabase: INSERT absensi_sesi (qr_token, expires_at, is_open=true)
    Supabase-->>App_Dosen: Sesi berhasil dibuat
    App_Dosen->>App_Dosen: Generate QR Matrix dari token
    App_Dosen-->>Dosen: Tampilkan QR Code di layar

    Note over App_Dosen: Timer 5 menit berjalan

    Mahasiswa->>App_MHS: Buka kamera, scan QR
    App_MHS->>Supabase: Validate token (GET absensi_sesi WHERE token=X AND is_open=true AND expires_at > now())
    Supabase-->>App_MHS: Token valid, sesi aktif
    App_MHS->>Supabase: Check sudah absen? (GET absensi WHERE sesi_id=X AND mahasiswa_id=Y)
    Supabase-->>App_MHS: Belum absen
    App_MHS->>Supabase: INSERT absensi (status='hadir')
    Supabase-->>App_MHS: Berhasil
    App_MHS-->>Mahasiswa: ✅ Absensi berhasil!

    Supabase-->>App_Dosen: Realtime update: mahasiswa hadir
    App_Dosen-->>Dosen: Nama mahasiswa muncul di daftar hadir

    Note over App_Dosen: Timer expired (5 menit)
    App_Dosen->>Supabase: UPDATE absensi_sesi SET qr_token=NEW_UUID, expires_at=+5min
    App_Dosen->>App_Dosen: Re-generate QR dengan token baru

    Dosen->>App_Dosen: Tap "Tutup Sesi"
    App_Dosen->>Supabase: UPDATE absensi_sesi SET is_open=false
    App_Dosen->>Supabase: INSERT absensi ALFA untuk mahasiswa tanpa status
    Supabase-->>App_Dosen: Sesi ditutup
    App_Dosen-->>Dosen: ✅ Sesi berhasil ditutup
```

---

## 10. Diagram Navigasi Lengkap Aplikasi

```mermaid
graph LR
    subgraph AUTH["🔐 AUTH STACK"]
        L[Login] --> FP[ForgotPassword]
        FP --> OTP[OtpVerify]
        OTP --> NP[NewPassword]
        NP --> L
    end

    subgraph STUDENT["🎓 STUDENT (Mahasiswa)"]
        subgraph ST_TAB["Bottom Tab"]
            SH[Home] --- SM[Modul]
            SM --- SA[Absensi QR]
            SA --- SHI[Histori]
            SHI --- SP[Profile]
        end
        SH -->|navigate| TM[TugasMahasiswa]
        SH -->|navigate| JM[JadwalMahasiswa]
        SH -->|navigate| NM[NotifikasiMahasiswa]
    end

    subgraph LECTURER["👨‍🏫 DOSEN"]
        subgraph L_TAB["Bottom Tab"]
            LH[Home] --- LM[Modul]
            LM --- LA[BukaAbsen]
            LA --- LT[Tugas]
            LT --- LP[Profile]
        end
        LH -->|stack| PD[PenilaianDosen]
        LH -->|stack| RA[RekapAbsensi]
    end

    subgraph ADMIN["👨‍💼 ADMIN"]
        subgraph A_TAB["Bottom Tab"]
            AH[Home] --- AU[Users]
            AU --- AD[Data Hub]
            AD --- AK[Matkul SKS]
            AK --- APR[Profile]
        end
        AH -->|navigate| AJ[ManajemenJadwal]
        AH -->|navigate| APG[Pengumuman]
        AH -->|navigate| ABN[ManajemenBanner]
        AH -->|navigate| ACL[ManajemenKelas]
        AD -->|navigate| ATD[TambahDosen]
        AD -->|navigate| ATM[TambahMahasiswa]
        AD -->|navigate| ATK[TambahMatkul]
        AU -->|navigate| AMD[ManajemenDosen]
        AU -->|navigate| AMM[ManajemenMahasiswa]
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

*Dokumen ini merupakan lampiran dari Manual Book LMS TI UNUGIRI.*  
*Semua diagram dapat di-render menggunakan [Mermaid Live Editor](https://mermaid.live) atau ekstensi Mermaid di VS Code.*  
*Versi: 1.0 | Tahun: 2026 | Program Studi Teknik Informatika UNUGIRI*
