# DOKUMEN UML SISTEM LMS TI UNUGIRI

**Nama Sistem:** Learning Management System (LMS) Teknik Informatika UNUGIRI
**Platform:** Mobile (Android/iOS) & Web
**Teknologi:** React Native (Expo), Supabase (PostgreSQL + Auth + Storage)
**Versi:** 1.0 | Tahun: 2026

---

## DAFTAR ISI

1. Use Case Diagram
2. Class Diagram
3. Sequence Diagram
4. Activity Diagram
5. Entity Relationship Diagram (ERD)

---

## 1. USE CASE DIAGRAM

### 1.1 Diagram

```plantuml
@startuml Use Case LMS TI UNUGIRI

left to right direction
skinparam packageStyle rectangle
skinparam actorStyle awesome

actor "Admin" as A
actor "Dosen" as D
actor "Mahasiswa" as M
actor "Supabase Auth" as SA <<system>>

rectangle "LMS TI UNUGIRI" {

  package "Autentikasi" {
    usecase "Login" as UC1
    usecase "Logout" as UC2
    usecase "Login Biometrik" as UC3
    usecase "Edit Profil & Password" as UC4
    usecase "Ganti Foto Profil" as UC5
  }

  package "Manajemen Data (Admin)" {
    usecase "Daftarkan Dosen" as UC6
    usecase "Daftarkan Mahasiswa" as UC7
    usecase "Kelola Kelas" as UC8
    usecase "Kelola Mata Kuliah" as UC9
    usecase "Kelola Jadwal Kuliah" as UC10
    usecase "Kirim Pengumuman" as UC11
    usecase "Kelola Banner" as UC12
    usecase "Lihat Statistik Sistem" as UC13
  }

  package "Absensi (Dosen)" {
    usecase "Buka Sesi Absensi" as UC14
    usecase "Tampilkan QR Code" as UC15
    usecase "Input Izin/Sakit Manual" as UC16
    usecase "Tutup Sesi Absensi" as UC17
    usecase "Lihat Rekap Absensi" as UC18
  }

  package "Absensi (Mahasiswa)" {
    usecase "Scan QR Code" as UC19
    usecase "Input Kode Manual" as UC20
    usecase "Lihat Histori Absensi" as UC21
  }

  package "Pembelajaran" {
    usecase "Upload Modul" as UC22
    usecase "Lihat Modul" as UC23
    usecase "Buat Tugas" as UC24
    usecase "Kumpulkan Tugas" as UC25
    usecase "Nilai Tugas Mahasiswa" as UC26
    usecase "Lihat Nilai Tugas" as UC27
  }

  package "Informasi" {
    usecase "Lihat Jadwal Kuliah" as UC28
    usecase "Lihat Pengumuman" as UC29
    usecase "Lihat Dashboard" as UC30
  }
}

' Admin
A --> UC1
A --> UC2
A --> UC4
A --> UC5
A --> UC6
A --> UC7
A --> UC8
A --> UC9
A --> UC10
A --> UC11
A --> UC12
A --> UC13
A --> UC30

' Dosen
D --> UC1
D --> UC2
D --> UC3
D --> UC4
D --> UC5
D --> UC14
D --> UC16
D --> UC17
D --> UC18
D --> UC22
D --> UC24
D --> UC26
D --> UC30

' Mahasiswa
M --> UC1
M --> UC2
M --> UC3
M --> UC4
M --> UC5
M --> UC19
M --> UC20
M --> UC21
M --> UC23
M --> UC25
M --> UC27
M --> UC28
M --> UC29
M --> UC30

' Include/Extend
UC14 ..> UC15 : <<include>>
UC19 ..> UC15 : <<extend>>
UC20 ..> UC15 : <<extend>>
UC25 ..> UC24 : <<extend>>
UC1 ..> SA : <<include>>
UC3 ..> UC1 : <<extend>>

@enduml
```

### 1.2 Penjelasan Use Case

#### Admin (13 Use Case)
| Use Case | Deskripsi |
|---|---|
| Login | Masuk sistem dengan email & password |
| Logout | Keluar dari sistem |
| Edit Profil & Password | Mengubah nama dan password akun |
| Ganti Foto Profil | Upload foto profil baru |
| Daftarkan Dosen | Membuat akun dosen baru + assign kelas/matkul |
| Daftarkan Mahasiswa | Membuat akun mahasiswa baru + assign kelas |
| Kelola Kelas | CRUD data kelas (tambah/edit/hapus) |
| Kelola Mata Kuliah | CRUD data matkul (kode, nama, SKS, semester) |
| Kelola Jadwal Kuliah | CRUD jadwal (matkul, dosen, kelas, hari, jam, ruangan) |
| Kirim Pengumuman | Broadcast info ke semua/kelas tertentu |
| Kelola Banner | Atur banner yang tampil di home mahasiswa |
| Lihat Statistik Sistem | Melihat jumlah mahasiswa, dosen, kelas, matkul |
| Lihat Dashboard | Melihat ringkasan data sistem |

#### Dosen (12 Use Case)
| Use Case | Deskripsi |
|---|---|
| Login | Masuk sistem |
| Logout | Keluar sistem |
| Login Biometrik | Login dengan sidik jari/wajah (mobile) |
| Edit Profil & Password | Mengubah data profil |
| Buka Sesi Absensi | Membuka sesi + generate QR token |
| Tampilkan QR Code | QR ditampilkan di layar (include dari Buka Sesi) |
| Input Izin/Sakit Manual | Menandai mahasiswa izin/sakit secara manual |
| Tutup Sesi Absensi | Menutup sesi + auto-ALFA mahasiswa tanpa status |
| Lihat Rekap Absensi | Melihat rekap kehadiran per matkul/kelas/tanggal |
| Upload Modul | Upload materi pembelajaran (PDF/Link/YouTube) |
| Buat Tugas | Membuat tugas dengan deadline untuk multi-kelas |
| Nilai Tugas Mahasiswa | Memberikan nilai 0-100 + feedback |

#### Mahasiswa (11 Use Case)
| Use Case | Deskripsi |
|---|---|
| Login | Masuk sistem |
| Logout | Keluar sistem |
| Login Biometrik | Login dengan sidik jari/wajah (mobile) |
| Edit Profil & Password | Mengubah data profil |
| Scan QR Code | Scan QR dosen untuk absensi (mobile) |
| Input Kode Manual | Ketik kode 4 digit untuk absensi (web) |
| Lihat Histori Absensi | Melihat riwayat kehadiran + persentase |
| Lihat Modul | Membuka modul pembelajaran |
| Kumpulkan Tugas | Upload PDF/Drive/YouTube sebelum deadline |
| Lihat Nilai Tugas | Melihat nilai + feedback dari dosen |
| Lihat Jadwal Kuliah | Melihat jadwal per hari |
| Lihat Pengumuman | Membaca pengumuman dari admin |

---

## 2. CLASS DIAGRAM

### 2.1 Diagram

```plantuml
@startuml Class Diagram LMS TI UNUGIRI

skinparam classAttributeIconSize 0
skinparam classFontSize 12

class User {
  +id: string
  +name: string
  +email: string
  +role: "admin" | "dosen" | "mahasiswa"
  +nim_nip: string
  +kelas_id: string
  +kelas_ids: string[]
  +matkul_ids: string[]
  +avatar_url: string
  --
  +login(email, password): Session
  +logout(): void
  +updateProfile(data): void
  +uploadAvatar(file): string
}

class Admin {
  --
  +daftarkanDosen(data): User
  +daftarkanMahasiswa(data): User
  +kelolaKelas(): void
  +kelolaMatkul(): void
  +kelolaJadwal(): void
  +kirimPengumuman(data): void
  +kelolaBanner(): void
}

class Dosen {
  --
  +bukaAbsensi(jadwalId): AbsensiSesi
  +tutupAbsensi(sesiId): void
  +inputIzinManual(data): void
  +uploadModul(data): Modul
  +buatTugas(data): Tugas[]
  +nilaiTugas(pengumpulanId, nilai): void
  +lihatRekap(filter): AbsensiRecord[]
}

class Mahasiswa {
  --
  +scanQR(token): AbsensiRecord
  +inputKodeManual(kode): AbsensiRecord
  +kumpulkanTugas(data): PengumpulanTugas
  +lihatHistori(): HistoriData
  +lihatModul(): Modul[]
  +lihatJadwal(): Jadwal[]
}

class Kelas {
  +id: string
  +nama: string
  +semester: number
}

class MataKuliah {
  +id: string
  +kode: string
  +nama: string
  +sks: number
  +semester: number
}

class Jadwal {
  +id: string
  +matkul_id: string
  +dosen_id: string
  +kelas_id: string
  +hari: string
  +jam_mulai: string
  +jam_selesai: string
  +ruangan: string
}

class AbsensiSesi {
  +id: string
  +jadwal_id: string
  +dosen_id: string
  +tanggal: string
  +qr_token: string
  +qr_expires_at: string
  +is_open: boolean
  --
  +generateQRToken(): string
  +refreshToken(): string
  +isTokenValid(): boolean
  +tutupSesi(mahasiswaIds): number
}

class AbsensiRecord {
  +id: string
  +sesi_id: string
  +mahasiswa_id: string
  +status: "hadir" | "izin" | "sakit" | "alfa"
  +tanggal: string
}

class Modul {
  +id: string
  +matkul_id: string
  +dosen_id: string
  +judul: string
  +deskripsi: string
  +tipe: "pdf" | "link_drive" | "link_youtube"
  +file_url: string
  +link_url: string
  +created_at: string
}

class Tugas {
  +id: string
  +matkul_id: string
  +kelas_id: string
  +judul: string
  +deskripsi: string
  +tenggat_waktu: string
  +dilihat_oleh: string[]
  --
  +isOverdue(): boolean
  +isNearDeadline(): boolean
}

class PengumpulanTugas {
  +id: string
  +tugas_id: string
  +mahasiswa_id: string
  +tipe_pengumpulan: "pdf" | "link_drive" | "link_youtube"
  +file_nama: string
  +file_url: string
  +link_url: string
  +catatan: string
  +submitted_at: string
  +nilai_tugas: number
  +feedback: string
  +dinilai_at: string
  --
  +getGradeLetter(): string
}

class Pengumuman {
  +id: string
  +judul: string
  +isi: string
  +tanggal: string
  +target: string
  +kelas_id: string
}

class Banner {
  +id: string
  +judul: string
  +gambar_url: string
  +urutan: number
  +aktif: boolean
}

' Inheritance
User <|-- Admin
User <|-- Dosen
User <|-- Mahasiswa

' Associations
Dosen "1" --> "many" AbsensiSesi : membuka
Dosen "1" --> "many" Modul : mengupload
Dosen "1" --> "many" Tugas : membuat
Dosen "1" --> "many" PengumpulanTugas : menilai

Mahasiswa "1" --> "many" AbsensiRecord : memiliki
Mahasiswa "1" --> "many" PengumpulanTugas : mengumpulkan

AbsensiSesi "1" --> "many" AbsensiRecord : menghasilkan
Tugas "1" --> "many" PengumpulanTugas : menerima

Jadwal "many" --> "1" MataKuliah : untuk
Jadwal "many" --> "1" Kelas : di
Jadwal "many" --> "1" Dosen : diajar

AbsensiSesi "many" --> "1" Jadwal : berdasarkan
Tugas "many" --> "1" MataKuliah : untuk
Tugas "many" --> "1" Kelas : ditujukan ke
Modul "many" --> "1" MataKuliah : untuk

Admin "1" --> "many" Pengumuman : mengirim
Admin "1" --> "many" Banner : mengelola
Admin "1" --> "many" Kelas : mengelola
Admin "1" --> "many" MataKuliah : mengelola

@enduml
```

### 2.2 Penjelasan Class Diagram

**Hierarki User**
`User` adalah class induk yang diwarisi oleh `Admin`, `Dosen`, dan `Mahasiswa`. Semua memiliki atribut dasar (id, name, email, role) dan method umum (login, logout, updateProfile).

**AbsensiSesi**
Class kunci untuk sistem absensi. Menyimpan QR token yang expired otomatis setiap 5 menit. Method `tutupSesi()` mengembalikan jumlah mahasiswa yang ditandai ALFA.

**Tugas & PengumpulanTugas**
`Tugas` memiliki method `isOverdue()` untuk mengecek apakah deadline sudah lewat. `PengumpulanTugas` menyimpan hasil pengumpulan dan nilai, dengan method `getGradeLetter()` untuk konversi nilai angka ke huruf (A/B/C/D/E).

---

## 3. SEQUENCE DIAGRAM

### 3.1 Sequence Diagram: Proses Absensi QR

```plantuml
@startuml Sequence Absensi QR

skinparam sequenceArrowThickness 2
skinparam roundcorner 10

actor "Dosen" as D
actor "Mahasiswa" as M
participant "App Dosen" as AD
participant "App Mahasiswa" as AM
participant "Supabase DB" as DB
participant "Supabase Realtime" as RT

== Buka Sesi Absensi ==
D -> AD: Pilih Matkul & Kelas
D -> AD: Tap "Buka Sesi Absensi"
AD -> DB: resolveJadwalId(matkulId, kelasId, dosenId)
DB --> AD: jadwalId
AD -> DB: bukaAbsensiSesi(jadwalId, dosenId)
DB --> AD: sesi { id, qr_token, qr_expires_at }
AD --> D: Tampilkan QR Code + Timer

== Auto Refresh QR (setiap 5 menit) ==
loop Setiap 5 menit
  AD -> DB: refreshQrToken(sesiId)
  DB --> AD: { token baru, expires_at baru }
  AD --> D: QR Code diperbarui
end

== Mahasiswa Scan QR ==
M -> AM: Buka Kamera / Input Kode
AM -> DB: validateQRToken(token, tanggal)
DB --> AM: { valid: true, sesiId }
AM -> DB: INSERT absensi { sesiId, mahasiswaId, status: "hadir" }
DB --> AM: success
AM --> M: "Absensi Berhasil ✅"

== Realtime Update ke Dosen ==
DB -> RT: Broadcast INSERT absensi
RT -> AD: Event: mahasiswa baru hadir
AD -> DB: fetchAbsensiSesi(sesiId)
DB --> AD: daftar hadir terbaru
AD --> D: Daftar hadir update otomatis

== Input Izin Manual ==
D -> AD: Tap "Izin" pada mahasiswa
D -> AD: Pilih status (Izin/Sakit)
AD -> DB: inputIzinManual(sesiId, mahasiswaId, status)
DB --> AD: success
AD --> D: Status tersimpan

== Tutup Sesi ==
D -> AD: Tap "Tutup Sesi & Rekap Alfa"
AD --> D: Konfirmasi dialog
D -> AD: Konfirmasi
AD -> DB: tutupAbsensiSesi(sesiId, jadwalId, mahasiswaIds[])
note right of DB: Mahasiswa tanpa status\notomatis = ALFA
DB --> AD: { alfaBaru: N }
AD --> D: "N mahasiswa ditandai ALFA"

@enduml
```

### 3.2 Sequence Diagram: Pengumpulan Tugas

```plantuml
@startuml Sequence Tugas

skinparam sequenceArrowThickness 2

actor "Dosen" as D
actor "Mahasiswa" as M
participant "App Dosen" as AD
participant "App Mahasiswa" as AM
participant "Supabase DB" as DB
participant "Supabase Storage" as ST

== Dosen Membuat Tugas ==
D -> AD: Tap "Buat Tugas Baru"
D -> AD: Pilih Matkul
D -> AD: Pilih Kelas (multi-select)
D -> AD: Isi Judul & Deskripsi
D -> AD: Set Deadline (tanggal + jam)
AD -> DB: createTugas() untuk setiap kelas
DB --> AD: tugas[] berhasil dibuat
AD --> D: "Tugas berhasil dikirim ke N kelas"

== Mahasiswa Melihat Tugas ==
M -> AM: Buka menu Tugas
AM -> DB: fetchTugas({ kelas_id })
DB --> AM: daftar tugas
AM --> M: Tampilkan list tugas

alt Deadline belum lewat
  AM --> M: Tombol "Upload Tugas" (hijau)
else Deadline sudah lewat
  AM --> M: Badge "Terlambat" (merah)\nTombol tidak aktif
end

== Mahasiswa Mengumpulkan Tugas ==
M -> AM: Tap "Upload Tugas"
M -> AM: Pilih tipe (PDF/Drive/YouTube)

alt Tipe PDF
  M -> AM: Pilih file dari perangkat
  AM -> ST: uploadPdfTugas(file, mahasiswaId, tugasId)
  ST --> AM: fileUrl (public URL)
else Tipe Link
  M -> AM: Paste URL Drive/YouTube
end

AM -> DB: submitPengumpulanTugas(data)
DB --> AM: success
AM --> M: Badge "Terkirim" (hijau)

== Dosen Menilai ==
D -> AD: Buka Penilaian
D -> AD: Pilih Kelas & Tugas
AD -> DB: fetchPengumpulanByTugasIds()
DB --> AD: daftar pengumpulan
AD --> D: Tampilkan list mahasiswa + file

D -> AD: Buka file/link mahasiswa
D -> AD: Input nilai (0-100)
D -> AD: Input feedback (opsional)
AD -> DB: upsertNilaiTugas(pengumpulanId, nilai, feedback)
DB --> AD: success
AD --> D: "Nilai tersimpan ✅"

== Mahasiswa Lihat Nilai ==
M -> AM: Buka Histori > Tab Nilai Tugas
AM -> DB: fetchNilaiTugasMahasiswa(mahasiswaId)
DB --> AM: daftar nilai + feedback
AM --> M: Tampilkan nilai angka + huruf + feedback

@enduml
```

### 3.3 Sequence Diagram: Login & Autentikasi

```plantuml
@startuml Sequence Login

skinparam sequenceArrowThickness 2

actor "User" as U
participant "App" as APP
participant "Supabase Auth" as AUTH
participant "Supabase DB" as DB

== Login Normal ==
U -> APP: Buka Aplikasi
APP -> AUTH: getSession()
AUTH --> APP: session null (belum login)
APP --> U: Tampilkan Halaman Login

U -> APP: Input Email & Password
APP -> AUTH: signInWithPassword(email, password)
AUTH --> APP: { session, user }
APP -> DB: fetchProfile(user.id)
DB --> APP: { role, name, kelas_id, ... }
APP --> U: Redirect ke Dashboard\nsesuai role

== Login Biometrik (Mobile) ==
U -> APP: Tap "Login dengan Biometrik"
APP -> APP: getBiometricStatus()
APP --> U: Prompt sidik jari/wajah
U -> APP: Verifikasi biometrik
APP -> APP: getItemAsync("credentials")\nDekripsi dari SecureStore
APP -> AUTH: signInWithPassword(email, password)
AUTH --> APP: { session, user }
APP --> U: Masuk ke Dashboard

== Logout ==
U -> APP: Tap "Keluar Akun"
APP -> AUTH: signOut()
AUTH --> APP: success
APP --> U: Kembali ke Halaman Login

@enduml
```

---

## 4. ACTIVITY DIAGRAM

### 4.1 Activity Diagram: Sistem Absensi QR

```plantuml
@startuml Activity Absensi

skinparam activityBorderColor #10B981
skinparam activityBackgroundColor #ECFDF5

|Dosen|
start
:Pilih Matkul & Kelas;
:Tap Buka Sesi Absensi;
:Sistem Generate QR Token;
:Tampilkan QR di Layar;

fork
  :Timer 5 menit berjalan;
  repeat
    :QR masih aktif;
  repeat while (Timer habis?) is (Belum)
  :Auto-refresh QR Token;
fork again
  |Mahasiswa|
  :Buka Kamera / Input Kode;
  if (Platform Web?) then (Ya)
    :Input Kode 4 Digit;
  else (Tidak)
    :Scan QR dengan Kamera;
  endif
  :Kirim Token ke Server;
  if (Token Valid & Belum Expired?) then (Ya)
    if (Sudah Absen Hari Ini?) then (Ya)
      :Tampilkan "Sudah Absen";
    else (Tidak)
      :Simpan Status HADIR;
      :Tampilkan Konfirmasi;
    endif
  else (Tidak)
    :Tampilkan Error;
    :Coba Lagi;
  endif
end fork

|Dosen|
:Daftar Hadir Update Realtime;
if (Ada Mahasiswa Izin/Sakit?) then (Ya)
  :Input Izin/Sakit Manual;
  :Simpan Status;
endif
:Tap Tutup Sesi;
:Konfirmasi Tutup;
:Mahasiswa Tanpa Status = ALFA;
:Tampilkan Rekap Alfa;
stop

@enduml
```

### 4.2 Activity Diagram: Pengumpulan Tugas

```plantuml
@startuml Activity Tugas

skinparam activityBorderColor #10B981

|Dosen|
start
:Buka Kelola Tugas;
:Tap Buat Tugas Baru;
:Pilih Mata Kuliah;
:Pilih Kelas (Multi-Select);
:Isi Judul & Deskripsi;
:Set Deadline (Tanggal + Jam);
:Kirim ke Semua Kelas Terpilih;
:Tugas Tersimpan di Database;

|Mahasiswa|
:Buka Menu Tugas;
:Lihat Daftar Tugas;
if (Deadline Sudah Lewat?) then (Ya)
  :Tampilkan Badge TERLAMBAT;
  :Tombol Upload Tidak Aktif;
  stop
else (Tidak)
  if (Sudah Dikumpulkan?) then (Ya)
    :Tampilkan Badge TERKIRIM;
    stop
  else (Tidak)
    :Tap Upload Tugas;
    :Pilih Cara Pengumpulan;
    if (PDF?) then (Ya)
      :Pilih File dari Perangkat;
      :Upload ke Supabase Storage;
      :Dapatkan URL File;
    else if (Google Drive?) then (Ya)
      :Paste Link Drive;
    else (YouTube)
      :Paste Link YouTube;
    endif
    :Tambah Catatan (Opsional);
    :Kirim Tugas;
    :Status = TERKIRIM;
  endif
endif

|Dosen|
:Buka Penilaian;
:Pilih Kelas & Tugas;
:Lihat Daftar Pengumpulan;
:Buka File/Link Mahasiswa;
:Input Nilai 0-100;
:Input Feedback (Opsional);
:Simpan Nilai;

|Mahasiswa|
:Buka Histori > Nilai Tugas;
:Lihat Nilai + Huruf + Feedback;
stop

@enduml
```

### 4.3 Activity Diagram: Manajemen User oleh Admin

```plantuml
@startuml Activity Admin

skinparam activityBorderColor #10B981

|Admin|
start
:Login ke Sistem;
:Buka Pusat Registrasi;
:Pilih Jenis Registrasi;

if (Daftarkan Dosen?) then (Ya)
  :Isi NIDN, Nama, Email, Password;
  :Pilih Kelas yang Diampu;
  :Pilih Mata Kuliah yang Diampu;
  :Validasi Data;
  if (Data Valid?) then (Ya)
    :Buat Akun di Supabase Auth;
    :Simpan Profil di Database;
    :Assign Kelas & Matkul;
    :Dosen Bisa Login;
  else (Tidak)
    :Tampilkan Error Validasi;
  endif
else if (Daftarkan Mahasiswa?) then (Ya)
  :Isi NIM, Nama, Email, Password;
  :Pilih Kelas;
  :Validasi Data;
  if (Data Valid?) then (Ya)
    :Buat Akun di Supabase Auth;
    :Simpan Profil di Database;
    :Mahasiswa Bisa Login;
  else (Tidak)
    :Tampilkan Error Validasi;
  endif
else (Kelola Jadwal)
  :Pilih Filter Kelas;
  :Lihat Jadwal per Hari;
  :Tambah/Edit/Hapus Jadwal;
  :Simpan Perubahan;
endif

stop

@enduml
```

---

## 5. ENTITY RELATIONSHIP DIAGRAM (ERD)

### 5.1 Diagram

```plantuml
@startuml ERD LMS TI UNUGIRI

skinparam linetype ortho
skinparam entityBorderColor #10B981

entity "profiles" as P {
  * id : uuid <<PK>>
  --
  name : varchar
  email : varchar
  role : varchar
  nim_nip : varchar
  kelas_id : uuid <<FK>>
  kelas_ids : uuid[]
  matkul_ids : uuid[]
  avatar_url : text
}

entity "kelas" as K {
  * id : uuid <<PK>>
  --
  nama : varchar
  semester : integer
}

entity "matkul" as MK {
  * id : uuid <<PK>>
  --
  kode : varchar
  nama : varchar
  sks : integer
  semester : integer
}

entity "jadwal" as J {
  * id : uuid <<PK>>
  --
  matkul_id : uuid <<FK>>
  dosen_id : uuid <<FK>>
  kelas_id : uuid <<FK>>
  hari : varchar
  jam_mulai : time
  jam_selesai : time
  ruangan : varchar
}

entity "absensi_sesi" as AS {
  * id : uuid <<PK>>
  --
  jadwal_id : uuid <<FK>>
  dosen_id : uuid <<FK>>
  tanggal : date
  qr_token : varchar
  qr_expires_at : timestamptz
  is_open : boolean
}

entity "absensi" as A {
  * id : uuid <<PK>>
  --
  sesi_id : uuid <<FK>>
  mahasiswa_id : uuid <<FK>>
  status : varchar
  tanggal : date
}

entity "modul" as M {
  * id : uuid <<PK>>
  --
  matkul_id : uuid <<FK>>
  dosen_id : uuid <<FK>>
  judul : varchar
  deskripsi : text
  tipe : varchar
  file_url : text
  link_url : text
  created_at : timestamptz
}

entity "tugas" as T {
  * id : uuid <<PK>>
  --
  matkul_id : uuid <<FK>>
  kelas_id : uuid <<FK>>
  judul : varchar
  deskripsi : text
  tenggat_waktu : timestamptz
  dilihat_oleh : uuid[]
}

entity "pengumpulan_tugas" as PT {
  * id : uuid <<PK>>
  --
  tugas_id : uuid <<FK>>
  mahasiswa_id : uuid <<FK>>
  tipe_pengumpulan : varchar
  file_nama : varchar
  file_url : text
  link_url : text
  catatan : text
  submitted_at : timestamptz
  nilai_tugas : integer
  feedback : text
  dinilai_at : timestamptz
}

entity "pengumuman" as PG {
  * id : uuid <<PK>>
  --
  judul : varchar
  isi : text
  tanggal : date
  target : varchar
  kelas_id : uuid <<FK>>
}

entity "banner" as B {
  * id : uuid <<PK>>
  --
  judul : varchar
  gambar_url : text
  urutan : integer
  aktif : boolean
}

' Relasi
P ||--o{ J : "dosen mengajar"
K ||--o{ J : "kelas memiliki"
MK ||--o{ J : "matkul dijadwalkan"

J ||--o{ AS : "jadwal memiliki sesi"
P ||--o{ AS : "dosen membuka"

AS ||--o{ A : "sesi menghasilkan"
P ||--o{ A : "mahasiswa hadir"

P ||--o{ M : "dosen upload"
MK ||--o{ M : "matkul punya modul"

MK ||--o{ T : "matkul punya tugas"
K ||--o{ T : "kelas punya tugas"

T ||--o{ PT : "tugas dikumpulkan"
P ||--o{ PT : "mahasiswa kumpulkan"

K ||--o{ PG : "pengumuman ke kelas"
K ||--o{ P : "mahasiswa di kelas"

@enduml
```

### 5.2 Penjelasan ERD

| Tabel | Fungsi | Relasi Utama |
|---|---|---|
| `profiles` | Data semua pengguna (admin/dosen/mahasiswa) | FK ke kelas |
| `kelas` | Data kelas perkuliahan | Induk untuk profiles, jadwal, tugas |
| `matkul` | Data mata kuliah | Induk untuk jadwal, modul, tugas |
| `jadwal` | Jadwal kuliah per kelas | FK ke matkul, profiles(dosen), kelas |
| `absensi_sesi` | Sesi absensi aktif + QR token | FK ke jadwal, profiles(dosen) |
| `absensi` | Record kehadiran per mahasiswa | FK ke absensi_sesi, profiles(mhs) |
| `modul` | Materi pembelajaran | FK ke matkul, profiles(dosen) |
| `tugas` | Tugas dengan deadline | FK ke matkul, kelas |
| `pengumpulan_tugas` | Pengumpulan + nilai mahasiswa | FK ke tugas, profiles(mhs) |
| `pengumuman` | Pengumuman dari admin | FK ke kelas (opsional) |
| `banner` | Banner di home mahasiswa | Standalone |

---

## 6. RINGKASAN UML

| Diagram | Tujuan | Jumlah Elemen |
|---|---|---|
| Use Case | Menggambarkan interaksi aktor dengan sistem | 3 aktor, 30 use case |
| Class | Struktur data dan relasi antar class | 14 class |
| Sequence (Absensi) | Alur komunikasi sistem absensi QR | 5 partisipan |
| Sequence (Tugas) | Alur pengumpulan dan penilaian tugas | 5 partisipan |
| Sequence (Login) | Alur autentikasi normal dan biometrik | 4 partisipan |
| Activity (Absensi) | Alur aktivitas proses absensi | 2 swimlane |
| Activity (Tugas) | Alur aktivitas pengumpulan tugas | 2 swimlane |
| Activity (Admin) | Alur aktivitas manajemen user | 1 swimlane |
| ERD | Struktur database dan relasi tabel | 11 entitas |

---

## 7. CARA MEMBACA DOKUMEN INI

### Format Diagram
Semua diagram menggunakan sintaks **PlantUML** yang bisa dirender di:
- **VS Code** — install extension "PlantUML"
- **Online** — [plantuml.com/plantuml](https://www.plantuml.com/plantuml)
- **IntelliJ/Android Studio** — built-in PlantUML support

### Notasi yang Digunakan
| Simbol | Arti |
|---|---|
| `<<PK>>` | Primary Key |
| `<<FK>>` | Foreign Key |
| `<<include>>` | Use case selalu dijalankan |
| `<<extend>>` | Use case opsional/kondisional |
| `\|--o{` | Relasi one-to-many |
| `\|\|--\|\|` | Relasi one-to-one |

---

*Dokumen UML ini dibuat berdasarkan analisa kode sumber LMS TI UNUGIRI.*
*Versi: 1.0 | Tahun: 2026*
