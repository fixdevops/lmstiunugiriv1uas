// ============================================================
// MANUAL BOOK GENERATOR - LMS TI UNUGIRI
// Menggunakan library: docx
// ============================================================
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  Table, TableRow, TableCell, WidthType, BorderStyle,
  AlignmentType, PageBreak, TableOfContents, LevelFormat,
  convertInchesToTwip, PageNumber, NumberFormat, Footer,
  ShadingType, VerticalAlign, ImageRun, HorizontalPositionRelativeFrom,
  VerticalPositionRelativeFrom, TextWrappingType,
} from 'docx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

// ── Warna tema ──────────────────────────────────────────────
const GREEN  = '10B981';
const DARK   = '0F172A';
const GRAY   = '64748B';
const LGRAY  = 'F1F5F9';
const WHITE  = 'FFFFFF';
const RED    = 'EF4444';
const AMBER  = 'F59E0B';

// ── Helper: paragraph teks biasa ───────────────────────────
function para(text, opts = {}) {
  return new Paragraph({
    children: [new TextRun({
      text,
      size: opts.size ?? 22,
      color: opts.color ?? DARK,
      bold: opts.bold ?? false,
      italics: opts.italic ?? false,
      font: 'Calibri',
    })],
    alignment: opts.align ?? AlignmentType.LEFT,
    spacing: { before: opts.spaceBefore ?? 80, after: opts.spaceAfter ?? 80 },
    indent: opts.indent ? { left: convertInchesToTwip(opts.indent) } : undefined,
  });
}

// ── Helper: paragraph dengan banyak run ────────────────────
function paraRuns(runs, opts = {}) {
  return new Paragraph({
    children: runs.map(r => new TextRun({
      text: r.text,
      bold: r.bold ?? false,
      color: r.color ?? DARK,
      size: r.size ?? 22,
      font: 'Calibri',
    })),
    spacing: { before: opts.spaceBefore ?? 80, after: opts.spaceAfter ?? 80 },
    indent: opts.indent ? { left: convertInchesToTwip(opts.indent) } : undefined,
  });
}

// ── Helper: heading ─────────────────────────────────────────
function h1(text) {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
    children: [new TextRun({ text, bold: true, size: 36, color: GREEN, font: 'Calibri' })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 160 },
    children: [new TextRun({ text, bold: true, size: 28, color: DARK, font: 'Calibri' })],
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 120 },
    children: [new TextRun({ text, bold: true, size: 24, color: GREEN, font: 'Calibri' })],
  });
}

function h4(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_4,
    spacing: { before: 160, after: 100 },
    children: [new TextRun({ text, bold: true, size: 22, color: GRAY, font: 'Calibri', italics: true })],
  });
}

// ── Helper: bullet list ─────────────────────────────────────
function bullet(text, level = 0) {
  return new Paragraph({
    bullet: { level },
    children: [new TextRun({ text, size: 22, color: DARK, font: 'Calibri' })],
    spacing: { before: 60, after: 60 },
    indent: { left: convertInchesToTwip(0.25 + level * 0.25) },
  });
}

// ── Helper: numbered list ───────────────────────────────────
function numbered(text, num) {
  return new Paragraph({
    children: [
      new TextRun({ text: `${num}. `, bold: true, size: 22, color: GREEN, font: 'Calibri' }),
      new TextRun({ text, size: 22, color: DARK, font: 'Calibri' }),
    ],
    spacing: { before: 80, after: 80 },
    indent: { left: convertInchesToTwip(0.3) },
  });
}

// ── Helper: page break ──────────────────────────────────────
function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

// ── Helper: divider ─────────────────────────────────────────
function divider() {
  return new Paragraph({
    border: { bottom: { color: GREEN, space: 1, style: BorderStyle.SINGLE, size: 4 } },
    spacing: { before: 160, after: 160 },
  });
}

// ── Helper: info box ────────────────────────────────────────
function infoBox(text, color = GREEN) {
  return new Paragraph({
    children: [new TextRun({ text, size: 21, color: WHITE, bold: true, font: 'Calibri' })],
    shading: { type: ShadingType.SOLID, color },
    spacing: { before: 120, after: 120 },
    indent: { left: convertInchesToTwip(0.2), right: convertInchesToTwip(0.2) },
  });
}

// ── Helper: tabel dengan header hijau ──────────────────────
function makeTable(headers, rows) {
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(h => new TableCell({
      children: [new Paragraph({
        children: [new TextRun({ text: h, bold: true, color: WHITE, size: 20, font: 'Calibri' })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 60 },
      })],
      shading: { type: ShadingType.SOLID, color: GREEN },
      verticalAlign: VerticalAlign.CENTER,
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
    })),
  });

  const dataRows = rows.map((row, ri) => new TableRow({
    children: row.map((cell, ci) => new TableCell({
      children: [new Paragraph({
        children: [new TextRun({ text: cell, size: 20, font: 'Calibri', color: DARK })],
        spacing: { before: 60, after: 60 },
        alignment: ci === 0 ? AlignmentType.LEFT : AlignmentType.LEFT,
      })],
      shading: ri % 2 === 0
        ? { type: ShadingType.SOLID, color: WHITE }
        : { type: ShadingType.SOLID, color: 'F8FAFC' },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      verticalAlign: VerticalAlign.CENTER,
    })),
  }));

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...dataRows],
    borders: {
      top:    { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      left:   { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      right:  { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      insideH:{ style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      insideV:{ style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
    },
  });
}

// ── Helper: spacer ──────────────────────────────────────────
function sp(n = 1) {
  return Array.from({ length: n }, () => new Paragraph({ text: '', spacing: { before: 80, after: 80 } }));
}

// ── Helper: callout / note box ──────────────────────────────
function noteBox(label, text) {
  return new Paragraph({
    children: [
      new TextRun({ text: `${label}: `, bold: true, color: WHITE, size: 21, font: 'Calibri' }),
      new TextRun({ text, color: WHITE, size: 21, font: 'Calibri' }),
    ],
    shading: { type: ShadingType.SOLID, color: '475569' },
    spacing: { before: 100, after: 100 },
    indent: { left: convertInchesToTwip(0.2), right: convertInchesToTwip(0.2) },
  });
}

// ============================================================
// HALAMAN COVER
// ============================================================
function buildCoverPage() {
  return [
    new Paragraph({ text: '', spacing: { before: 800, after: 0 } }),
    new Paragraph({
      children: [new TextRun({ text: 'MANUAL BOOK', bold: true, size: 72, color: GREEN, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 80 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Learning Management System', bold: false, size: 36, color: GRAY, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 40 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'TEKNIK INFORMATIKA — UNUGIRI', bold: true, size: 32, color: DARK, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 600 },
    }),
    new Paragraph({
      border: { bottom: { color: GREEN, style: BorderStyle.THICK, size: 6 } },
      spacing: { before: 0, after: 400 },
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Panduan Lengkap Penggunaan Sistem', size: 26, color: GRAY, font: 'Calibri', italics: true })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 200 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'untuk Admin, Dosen, dan Mahasiswa', size: 26, color: GRAY, font: 'Calibri', italics: true })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 800 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Platform: Mobile (Android/iOS) & Web', size: 22, color: GRAY, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 100 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Teknologi: React Native (Expo) + Supabase', size: 22, color: GRAY, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 100 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Versi: 1.0.0  |  Tahun: 2026', size: 22, color: GRAY, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 100 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Program Studi Teknik Informatika', size: 22, color: DARK, bold: true, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 40 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Universitas Nahdlatul Ulama Sunan Giri (UNUGIRI) Bojonegoro', size: 20, color: GRAY, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
    }),
    pageBreak(),
  ];
}

// ============================================================
// BAB 1 — PENDAHULUAN
// ============================================================
function buildBab1() {
  return [
    h1('BAB 1 — PENDAHULUAN'),
    divider(),
    h2('1.1  Latar Belakang'),
    para('LMS TI UNUGIRI (Learning Management System Teknik Informatika Universitas Nahdlatul Ulama Sunan Giri) adalah platform digital yang dirancang untuk mendukung kegiatan akademik Program Studi Teknik Informatika UNUGIRI Bojonegoro secara menyeluruh dan terintegrasi.'),
    para('Sistem ini hadir sebagai solusi untuk menggantikan proses manual yang selama ini masih berjalan, seperti absensi kertas, distribusi materi fisik, dan pengumpulan tugas langsung. Dengan LMS TI UNUGIRI, seluruh proses akademik dapat dilakukan secara digital, efisien, dan dapat diakses kapan saja melalui smartphone atau browser.'),
    h2('1.2  Tujuan Sistem'),
    bullet('Mempermudah proses absensi dengan teknologi QR Code secara realtime'),
    bullet('Memfasilitasi distribusi modul pembelajaran digital (PDF, Google Drive, YouTube)'),
    bullet('Mengelola tugas kuliah dengan sistem deadline otomatis'),
    bullet('Memberikan akses nilai tugas dan histori kehadiran bagi mahasiswa'),
    bullet('Membantu admin dalam mengelola data akademik (kelas, jadwal, matkul, pengguna)'),
    bullet('Menyediakan saluran pengumuman dari admin ke seluruh mahasiswa'),
    h2('1.3  Ruang Lingkup Sistem'),
    para('Sistem ini mencakup tiga peran pengguna utama dengan hak akses yang berbeda-beda:'),
    ...sp(1),
    makeTable(
      ['Peran', 'Deskripsi', 'Akses Utama'],
      [
        ['Admin',     'Pengelola sistem dan data akademik',                   'Manajemen pengguna, kelas, matkul, jadwal, pengumuman, banner'],
        ['Dosen',     'Pengajar yang mengelola kelas',                        'Absensi QR, modul, tugas, penilaian, rekap absensi'],
        ['Mahasiswa', 'Peserta didik yang mengikuti perkuliahan',             'Scan QR, kumpul tugas, baca modul, lihat jadwal, histori nilai'],
      ]
    ),
    ...sp(1),
    h2('1.4  Platform yang Didukung'),
    bullet('Android (smartphone) — versi minimum Android 8.0 (Oreo)'),
    bullet('iOS (iPhone/iPad) — versi minimum iOS 13'),
    bullet('Web Browser — Chrome, Firefox, Edge (desktop & mobile)'),
    h2('1.5  Spesifikasi Teknis'),
    ...sp(1),
    makeTable(
      ['Komponen', 'Teknologi'],
      [
        ['Frontend Mobile',     'React Native (Expo SDK 50+)'],
        ['Frontend Web',        'React Native Web'],
        ['Backend / Database',  'Supabase (PostgreSQL)'],
        ['Autentikasi',         'Supabase Auth (JWT Token)'],
        ['File Storage',        'Supabase Storage (PDF, gambar)'],
        ['Realtime Update',     'Supabase Realtime (WebSocket)'],
        ['QR Code Generator',   'Custom Matrix Builder (tanpa library external)'],
        ['Login Biometrik',     'expo-local-authentication (sidik jari / wajah)'],
        ['Responsive Web',      'Container max-width 500px (tampilan mobile-like di desktop)'],
      ]
    ),
    ...sp(1),
    pageBreak(),
  ];
}

// ============================================================
// BAB 2 — MEMULAI APLIKASI (INSTALASI & LOGIN)
// ============================================================
function buildBab2() {
  return [
    h1('BAB 2 — MEMULAI APLIKASI'),
    divider(),
    h2('2.1  Cara Mengakses Aplikasi'),
    h3('2.1.1  Via Aplikasi Mobile (Android/iOS)'),
    numbered('Unduh file APK dari link yang diberikan admin, atau install melalui Expo Go.', 1),
    numbered('Install aplikasi di smartphone Anda.', 2),
    numbered('Buka aplikasi — ikon LMS TI UNUGIRI akan muncul di layar utama.', 3),
    h3('2.1.2  Via Web Browser'),
    numbered('Buka browser (Chrome, Firefox, atau Edge) di perangkat Anda.', 1),
    numbered('Ketik URL aplikasi yang diberikan oleh admin.', 2),
    numbered('Aplikasi akan tampil dalam tampilan mobile (lebar maksimal 500px) di tengah layar.', 3),
    noteBox('INFO', 'Tampilan web identik dengan mobile. Semua fitur tersedia kecuali login biometrik dan scan QR kamera (diganti input kode manual).'),
    h2('2.2  Halaman Login'),
    para('Halaman login adalah gerbang masuk ke sistem. Semua pengguna (Admin, Dosen, Mahasiswa) menggunakan halaman yang sama.'),
    ...sp(1),
    infoBox('TAMPILAN HALAMAN LOGIN', DARK),
    ...sp(1),
    para('Komponen pada halaman login:'),
    bullet('Logo aplikasi LMS TI UNUGIRI'),
    bullet('Label "LMS MAHASISWA" sebagai identitas aplikasi'),
    bullet('Field input Email'),
    bullet('Field input Password (dengan tombol tampilkan/sembunyikan 👁️)'),
    bullet('Link "Lupa Password?" untuk reset password'),
    bullet('Tombol "Masuk" berwarna hijau'),
    bullet('Tombol "Login dengan Biometrik" — hanya muncul di mobile jika sudah diaktifkan'),
    h3('2.2.1  Langkah Login Normal'),
    numbered('Buka aplikasi LMS TI UNUGIRI.', 1),
    numbered('Masukkan alamat Email yang didaftarkan admin.', 2),
    numbered('Masukkan Password akun Anda.', 3),
    numbered('Tap tombol Masuk berwarna hijau.', 4),
    numbered('Sistem akan mengarahkan ke dashboard sesuai role (Admin/Dosen/Mahasiswa).', 5),
    noteBox('CATATAN', 'Akun harus didaftarkan terlebih dahulu oleh Admin. Pengguna tidak bisa mendaftar sendiri.'),
    h3('2.2.2  Login dengan Biometrik (Mobile Only)'),
    para('Fitur ini memungkinkan login menggunakan sidik jari atau pengenalan wajah tanpa mengetik password.'),
    bullet('Syarat: biometrik harus diaktifkan lebih dulu di halaman Profile → Login Biometrik'),
    bullet('Tombol biometrik (ikon sidik jari) otomatis muncul jika fitur sudah aktif'),
    numbered('Tap tombol "Login dengan Biometrik" (ikon sidik jari).', 1),
    numbered('Letakkan jari di sensor atau arahkan wajah ke kamera.', 2),
    numbered('Jika berhasil diverifikasi, sistem login otomatis.', 3),
    h3('2.2.3  Lupa Password'),
    numbered('Tap link "Lupa Password?" di bawah field password.', 1),
    numbered('Masukkan alamat email akun Anda.', 2),
    numbered('Tap tombol "Kirim OTP".', 3),
    numbered('Buka email Anda, cari email dari sistem berisi kode OTP 6 digit.', 4),
    numbered('Masukkan kode OTP di halaman verifikasi.', 5),
    numbered('Masukkan password baru (minimal 6 karakter).', 6),
    numbered('Konfirmasi password baru, lalu tap "Simpan".', 7),
    numbered('Login ulang dengan password baru.', 8),
    h2('2.3  Logout (Keluar Akun)'),
    numbered('Tap tab Profile di menu bawah.', 1),
    numbered('Scroll ke bawah hingga menemukan tombol "KELUAR AKUN".', 2),
    numbered('Tap tombol tersebut — sistem kembali ke halaman Login.', 3),
    pageBreak(),
  ];
}

// ============================================================
// BAB 3 — PANDUAN ADMIN
// ============================================================
function buildBab3() {
  return [
    h1('BAB 3 — PANDUAN ADMINISTRATOR'),
    divider(),
    para('Administrator adalah pengelola utama sistem LMS. Admin bertanggung jawab mendaftarkan semua pengguna, mengatur data akademik, dan memastikan sistem berjalan dengan baik.'),
    h2('3.1  Dashboard Admin'),
    para('Setelah login sebagai Admin, Anda akan langsung masuk ke halaman Dashboard Admin.'),
    h3('3.1.1  Tampilan Dashboard'),
    para('Dashboard Admin menampilkan:'),
    bullet('Header hijau dengan nama admin dan sapaan "Selamat datang"'),
    bullet('Kartu statistik Data Ikhtisar berisi 4 angka: Mahasiswa, Dosen, Kelas, Matkul'),
    bullet('Daftar Menu Manajemen berupa baris dengan stripe hijau di kiri'),
    h3('3.1.2  Menu di Dashboard Admin'),
    makeTable(
      ['Menu', 'Fungsi'],
      [
        ['Manajemen User',  'Lihat/edit/hapus daftar semua pengguna (dosen & mahasiswa)'],
        ['Data Mahasiswa',  'Kelola data mahasiswa secara detail'],
        ['Data Dosen',      'Kelola data dosen secara detail'],
        ['Kelas & Matkul',  'Kelola kelas dan mata kuliah'],
        ['Jadwal Kuliah',   'Atur jadwal perkuliahan per kelas'],
        ['Pengumuman',      'Buat dan kirim pengumuman ke mahasiswa'],
        ['Kelola Banner',   'Atur banner slider di home mahasiswa'],
      ]
    ),
    ...sp(1),
    h3('3.1.3  Navigasi Bottom Tab Admin'),
    makeTable(
      ['Tab', 'Ikon', 'Tujuan'],
      [
        ['Home',    'Rumah',        'Dashboard utama Admin'],
        ['Users',   'Orang banyak', 'Manajemen User (Dosen & Mahasiswa)'],
        ['Data',    'Folder',       'Pusat Registrasi (tambah dosen/mahasiswa/matkul)'],
        ['Sks',     'Topi wisuda',  'Manajemen Mata Kuliah'],
        ['Profile', 'Orang',        'Halaman profil & pengaturan'],
      ]
    ),
    ...sp(1),
    h2('3.2  Manajemen User'),
    para('Halaman Manajemen User menampilkan semua pengguna yang terdaftar di sistem, dikelompokkan dalam dua tab:'),
    bullet('Tab Dosen — daftar semua akun dosen'),
    bullet('Tab Mahasiswa — daftar semua akun mahasiswa'),
    h3('3.2.1  Melihat Daftar User'),
    numbered('Tap tab Users di bottom navigation, atau', 1),
    numbered('Tap menu "Manajemen User" di dashboard.', 2),
    numbered('Pilih tab Dosen atau Mahasiswa sesuai kebutuhan.', 3),
    h3('3.2.2  Mengedit Data User'),
    numbered('Cari pengguna di daftar.', 1),
    numbered('Tap tombol Edit (ikon pensil) di sebelah nama pengguna.', 2),
    numbered('Ubah data yang perlu diperbarui: nama, email, password, kelas, atau matkul.', 3),
    numbered('Tap tombol Simpan untuk menyimpan perubahan.', 4),
    h3('3.2.3  Menghapus User'),
    numbered('Tap tombol Hapus (ikon tempat sampah) di sebelah nama pengguna.', 1),
    numbered('Konfirmasi penghapusan pada dialog konfirmasi yang muncul.', 2),
    numbered('Data pengguna akan dihapus dari sistem.', 3),
    noteBox('PERINGATAN', 'Penghapusan user bersifat permanen. Pastikan Anda memilih pengguna yang tepat sebelum mengkonfirmasi.'),
    pageBreak(),

    h2('3.3  Pusat Registrasi (Tambah Data Baru)'),
    para('Pusat Registrasi adalah menu utama untuk mendaftarkan entitas baru ke dalam sistem. Diakses melalui tab Data di bottom navigation.'),
    h3('3.3.1  Mendaftarkan Dosen Baru'),
    numbered('Tap tab Data di bottom navigation.', 1),
    numbered('Tap menu "Tambah Dosen".', 2),
    numbered('Isi form pendaftaran dosen:', 3),
    bullet('NIDN (Nomor Induk Dosen Nasional)', 1),
    bullet('Nama Lengkap dosen', 1),
    bullet('Alamat Email (akan digunakan untuk login)', 1),
    bullet('Password awal (minimal 6 karakter)', 1),
    bullet('Mata Kuliah yang diampu (bisa pilih lebih dari satu)', 1),
    bullet('Kelas yang diajar (bisa pilih lebih dari satu)', 1),
    numbered('Tap tombol Simpan / Daftarkan.', 4),
    numbered('Sistem akan membuat akun di Supabase Auth dan menyimpan profil dosen.', 5),
    noteBox('INFO', 'Kode matkul bisa digenerate otomatis berdasarkan nama dan semester mata kuliah.'),
    h3('3.3.2  Mendaftarkan Mahasiswa Baru'),
    numbered('Tap tab Data di bottom navigation.', 1),
    numbered('Tap menu "Tambah Mahasiswa".', 2),
    numbered('Isi form pendaftaran mahasiswa:', 3),
    bullet('NIM (Nomor Induk Mahasiswa)', 1),
    bullet('Nama Lengkap mahasiswa', 1),
    bullet('Alamat Email (akan digunakan untuk login)', 1),
    bullet('Password awal (minimal 6 karakter)', 1),
    bullet('Kelas (pilih satu kelas)', 1),
    numbered('Tap tombol Simpan / Daftarkan.', 4),
    h3('3.3.3  Menambah Mata Kuliah Baru'),
    numbered('Tap tab Data di bottom navigation.', 1),
    numbered('Tap menu "Tambah Mata Kuliah".', 2),
    numbered('Isi form:', 3),
    bullet('Kode Matkul (contoh: TI301)', 1),
    bullet('Nama Mata Kuliah (contoh: Pemrograman Web)', 1),
    bullet('SKS (jumlah Satuan Kredit Semester)', 1),
    bullet('Semester (1–8)', 1),
    numbered('Tap tombol Simpan.', 4),
    pageBreak(),

    h2('3.4  Manajemen Kelas & Mata Kuliah'),
    h3('3.4.1  Mengelola Kelas'),
    para('Akses: Dashboard → Kelas & Matkul → tab Kelas'),
    bullet('Tambah Kelas: Tap tombol + → isi nama kelas dan semester → Simpan'),
    bullet('Edit Kelas: Tap nama kelas → edit data → Simpan'),
    bullet('Hapus Kelas: Tap ikon hapus → konfirmasi'),
    h3('3.4.2  Mengelola Mata Kuliah'),
    para('Akses: Tab Sks di bottom navigation'),
    bullet('Tampilkan daftar semua mata kuliah yang ada'),
    bullet('Tambah: Tap tombol + → isi form → Simpan'),
    bullet('Edit: Tap nama matkul → ubah data → Simpan'),
    bullet('Hapus: Tap ikon hapus → konfirmasi'),

    h2('3.5  Manajemen Jadwal Kuliah'),
    para('Jadwal kuliah dikelola oleh admin dan dapat dilihat oleh seluruh mahasiswa.'),
    h3('3.5.1  Menambah Jadwal'),
    numbered('Tap menu "Jadwal Kuliah" di dashboard.', 1),
    numbered('Tap tombol Tambah Jadwal (+).', 2),
    numbered('Isi form jadwal:', 3),
    bullet('Mata Kuliah', 1),
    bullet('Dosen Pengampu', 1),
    bullet('Kelas', 1),
    bullet('Hari (Senin – Sabtu)', 1),
    bullet('Jam Mulai', 1),
    bullet('Jam Selesai', 1),
    bullet('Ruangan / Gedung', 1),
    numbered('Tap Simpan.', 4),
    h3('3.5.2  Filter dan Tampilan Jadwal'),
    bullet('Tampilan List: jadwal diurutkan per hari'),
    bullet('Filter Kelas: pilih kelas tertentu untuk melihat jadwalnya saja'),
    bullet('Mode Grid: jadwal ditampilkan dalam dua kolom per hari'),
    h3('3.5.3  Edit & Hapus Jadwal'),
    bullet('Edit: Tap jadwal yang ingin diubah → ubah field → Simpan'),
    bullet('Hapus: Tap ikon hapus di jadwal → konfirmasi penghapusan'),
    pageBreak(),

    h2('3.6  Manajemen Pengumuman'),
    para('Admin dapat mengirim pengumuman ke semua mahasiswa atau ke kelas tertentu.'),
    h3('3.6.1  Membuat Pengumuman Baru'),
    numbered('Tap menu "Pengumuman" di dashboard.', 1),
    numbered('Tap tombol Buat Pengumuman (+).', 2),
    numbered('Isi form:', 3),
    bullet('Judul pengumuman', 1),
    bullet('Isi / konten pengumuman', 1),
    bullet('Target: Semua Mahasiswa, atau pilih Kelas Tertentu', 1),
    numbered('Tap Kirim.', 4),
    numbered('Pengumuman langsung muncul di notifikasi mahasiswa yang dituju.', 5),
    h3('3.6.2  Edit & Hapus Pengumuman'),
    bullet('Edit: Tap pengumuman → ubah konten → Simpan'),
    bullet('Hapus: Tap ikon hapus → konfirmasi'),

    h2('3.7  Manajemen Banner Home'),
    para('Banner adalah gambar slider yang tampil di halaman Home mahasiswa. Admin bisa mengatur konten dan urutan banner.'),
    h3('3.7.1  Menambah Banner'),
    numbered('Tap menu "Kelola Banner" di dashboard.', 1),
    numbered('Tap tombol Tambah Banner (+).', 2),
    numbered('Isi judul banner dan upload gambar.', 3),
    numbered('Atur urutan tampilan (angka lebih kecil tampil lebih dulu).', 4),
    numbered('Centang status Aktif agar banner ditampilkan.', 5),
    numbered('Tap Simpan.', 6),
    h3('3.7.2  Nonaktifkan/Aktifkan Banner'),
    bullet('Tap toggle Aktif/Nonaktif pada banner yang diinginkan'),
    bullet('Banner nonaktif tidak akan tampil di home mahasiswa'),
    bullet('Jika tidak ada banner aktif di database, sistem menggunakan banner default lokal'),
    pageBreak(),
  ];
}

// ============================================================
// BAB 4 — PANDUAN DOSEN
// ============================================================
function buildBab4() {
  return [
    h1('BAB 4 — PANDUAN DOSEN'),
    divider(),
    para('Dosen adalah pengajar yang mengelola kelas, modul, tugas, dan absensi mahasiswa. Dashboard dosen menyediakan akses cepat ke semua fitur yang dibutuhkan.'),

    h2('4.1  Dashboard Dosen'),
    h3('4.1.1  Tampilan Dashboard'),
    para('Dashboard dosen menampilkan:'),
    bullet('Header hijau dengan nama dosen dan sapaan "Halo Bpk/Ibu Dosen"'),
    bullet('Kartu Data Ikhtisar: Jumlah Mahasiswa, Kelas Diajar, Materi Modul, Mata Kuliah'),
    bullet('Daftar Akses Cepat: 6 menu utama dengan stripe hijau di kiri'),
    h3('4.1.2  Menu Akses Cepat Dosen'),
    makeTable(
      ['Menu', 'Fungsi'],
      [
        ['Buka Absensi',                'Generate QR Code untuk sesi absensi'],
        ['Rekap Absensi per Tanggal',   'Lihat rekap kehadiran mahasiswa'],
        ['Penilaian Mahasiswa',         'Beri nilai dan feedback tugas mahasiswa'],
        ['Kelola Modul',                'Upload/edit/hapus materi perkuliahan'],
        ['Kelola Tugas',                'Buat/edit/hapus tugas + lihat pengumpulan'],
        ['Profile',                     'Lihat dan edit profil dosen'],
      ]
    ),
    ...sp(1),
    h3('4.1.3  Navigasi Bottom Tab Dosen'),
    makeTable(
      ['Tab', 'Fungsi'],
      [
        ['Home',    'Dashboard dosen'],
        ['Modul',   'Kelola Modul pembelajaran'],
        ['Absensi', 'Buka Sesi Absensi QR'],
        ['Tugas',   'Kelola Tugas'],
        ['Profile', 'Profil dosen'],
      ]
    ),
    ...sp(1),
    h2('4.2  Fitur Absensi QR Code'),
    infoBox('FITUR UTAMA: Absensi berbasis QR Code dengan pembaruan realtime', DARK),
    ...sp(1),
    para('Sistem absensi menggunakan QR Code dinamis yang berubah setiap 5 menit untuk mencegah kecurangan. Mahasiswa cukup mengarahkan kamera ke QR yang ditampilkan dosen.'),
    h3('4.2.1  Membuka Sesi Absensi'),
    numbered('Tap tab Absensi di bottom navigation.', 1),
    numbered('Pilih Mata Kuliah dari dropdown.', 2),
    numbered('Pilih Kelas dari dropdown.', 3),
    numbered('Sistem mengecek apakah sesi absensi aktif sudah ada.', 4),
    numbered('Jika belum ada, tap tombol "Buka Sesi Absensi".', 5),
    numbered('QR Code akan ditampilkan di layar.', 6),
    noteBox('INFO', 'Jika sesi sudah aktif (misalnya dibuka sebelumnya), QR akan langsung ditampilkan tanpa perlu membuka sesi lagi.'),
    h3('4.2.2  Menampilkan QR Code ke Mahasiswa'),
    bullet('Tunjukkan layar smartphone/laptop ke mahasiswa, atau'),
    bullet('Di web: tampilkan di proyektor — QR lebih besar agar bisa discan dari jarak jauh'),
    bullet('QR Code otomatis refresh setiap 5 menit — dosen tidak perlu melakukan apa-apa'),
    bullet('Di bawah QR terdapat kode 4 digit untuk mahasiswa web yang tidak bisa scan kamera'),
    h3('4.2.3  Memantau Daftar Hadir Realtime'),
    bullet('Di bawah QR Code terdapat daftar nama mahasiswa yang sudah hadir'),
    bullet('Daftar update otomatis saat mahasiswa scan QR (tanpa perlu refresh)'),
    bullet('Centang hijau menandakan mahasiswa sudah absen'),
    h3('4.2.4  Input Izin / Sakit Manual'),
    numbered('Di daftar absensi, cari nama mahasiswa yang tidak hadir.', 1),
    numbered('Tap nama mahasiswa tersebut.', 2),
    numbered('Pilih status: Izin atau Sakit.', 3),
    numbered('Status tersimpan otomatis.', 4),
    h3('4.2.5  Menutup Sesi Absensi'),
    numbered('Tap tombol "Tutup Sesi" setelah perkuliahan selesai.', 1),
    numbered('Konfirmasi penutupan sesi pada dialog.', 2),
    numbered('Mahasiswa yang belum memiliki status apapun otomatis ditandai ALFA.', 3),
    numbered('Sesi ditutup dan rekap tersimpan di database.', 4),
    noteBox('PENTING', 'Pastikan menutup sesi setelah kelas selesai. Jika lupa, mahasiswa yang tidak hadir tidak akan tercatat ALFA secara otomatis.'),
    pageBreak(),

    h2('4.3  Rekap Absensi'),
    para('Dosen dapat melihat rekap kehadiran mahasiswa per periode waktu.'),
    numbered('Tap menu "Rekap Absensi per Tanggal" di dashboard, atau', 1),
    numbered('Tap tab Profile → pilih menu Rekap Absensi dari stack navigation.', 2),
    numbered('Pilih Mata Kuliah dan Kelas.', 3),
    numbered('Pilih rentang tanggal yang ingin dilihat.', 4),
    numbered('Rekap kehadiran per mahasiswa ditampilkan.', 5),
    para('Keterangan status kehadiran:'),
    makeTable(
      ['Status', 'Kode', 'Keterangan'],
      [
        ['Hadir',  'H', 'Mahasiswa hadir dan scan QR saat sesi berlangsung'],
        ['Izin',   'I', 'Mahasiswa tidak hadir dengan izin (diinput manual dosen)'],
        ['Sakit',  'S', 'Mahasiswa tidak hadir karena sakit (diinput manual dosen)'],
        ['Alfa',   'A', 'Mahasiswa tidak hadir tanpa keterangan (otomatis saat sesi ditutup)'],
      ]
    ),
    ...sp(1),

    h2('4.4  Kelola Modul Pembelajaran'),
    para('Dosen dapat mengupload materi perkuliahan dalam berbagai format agar bisa diakses mahasiswa.'),
    h3('4.4.1  Jenis Format Modul'),
    makeTable(
      ['Tipe', 'Deskripsi', 'Contoh Penggunaan'],
      [
        ['PDF',          'File PDF diupload ke Supabase Storage',     'Slide presentasi, handout, modul cetak'],
        ['Google Drive', 'Link Google Drive yang bisa diakses umum',  'Dokumen, spreadsheet, presentasi'],
        ['YouTube',      'Link video YouTube',                        'Video tutorial, rekaman kuliah'],
      ]
    ),
    ...sp(1),
    h3('4.4.2  Menambah Modul Baru'),
    numbered('Tap tab Modul di bottom navigation.', 1),
    numbered('Tap tombol Tambah (+).', 2),
    numbered('Pilih Mata Kuliah yang terkait.', 3),
    numbered('Pilih Kelas yang akan mendapat modul ini.', 4),
    numbered('Isi Judul modul.', 5),
    numbered('Pilih tipe modul: PDF / Google Drive / YouTube.', 6),
    bullet('Untuk PDF: tap "Pilih File" → pilih file PDF dari perangkat → upload', 1),
    bullet('Untuk Google Drive: paste link Drive di field yang tersedia', 1),
    bullet('Untuk YouTube: paste link YouTube di field yang tersedia', 1),
    numbered('Tap Simpan.', 7),
    numbered('Modul langsung bisa diakses oleh mahasiswa di kelas tersebut.', 8),
    h3('4.4.3  Edit & Hapus Modul'),
    bullet('Edit: Tap modul → ubah judul atau link/file → Simpan'),
    bullet('Hapus: Tap ikon hapus → konfirmasi'),
    pageBreak(),

    h2('4.5  Kelola Tugas'),
    para('Dosen dapat membuat tugas dengan deadline, mengelolanya, dan melihat hasil pengumpulan mahasiswa.'),
    h3('4.5.1  Membuat Tugas Baru'),
    numbered('Tap tab Tugas di bottom navigation.', 1),
    numbered('Tap tombol Tambah Tugas (+).', 2),
    numbered('Pilih Mata Kuliah.', 3),
    numbered('Pilih Kelas tujuan — BISA MEMILIH LEBIH DARI SATU KELAS sekaligus.', 4),
    numbered('Isi Judul tugas.', 5),
    numbered('Isi Deskripsi / instruksi tugas (opsional).', 6),
    numbered('Set Deadline: pilih tanggal dan jam.', 7),
    numbered('Tap Buat Tugas / Kirim.', 8),
    numbered('Tugas langsung muncul di halaman tugas semua mahasiswa di kelas yang dipilih.', 9),
    noteBox('INFO', 'Sistem menggunakan timezone offset lokal saat menyimpan deadline. Jam yang Anda set akan tersimpan sesuai waktu yang Anda input.'),
    h3('4.5.2  Edit Tugas'),
    numbered('Di daftar tugas, tap tugas yang ingin diubah.', 1),
    numbered('Ubah judul, deskripsi, atau deadline.', 2),
    numbered('Tap Simpan.', 3),
    noteBox('CATATAN', 'Mengubah deadline tugas akan mempengaruhi status pengumpulan mahasiswa. Perpanjang deadline jika diperlukan.'),
    h3('4.5.3  Melihat Pengumpulan Mahasiswa'),
    numbered('Di daftar tugas, tap nama tugas yang ingin diperiksa.', 1),
    numbered('Expand tugas untuk melihat daftar pengumpulan.', 2),
    numbered('Status pengumpulan setiap mahasiswa ditampilkan.', 3),
    bullet('Terkirim (hijau): mahasiswa sudah mengumpulkan', 1),
    bullet('Belum Kumpul (merah): mahasiswa belum mengumpulkan', 1),
    numbered('Tap nama mahasiswa untuk melihat file/link yang dikumpulkan.', 4),

    h2('4.6  Penilaian Mahasiswa'),
    para('Setelah mahasiswa mengumpulkan tugas, dosen bisa memberikan nilai dan feedback.'),
    h3('4.6.1  Langkah Penilaian'),
    numbered('Tap menu "Penilaian Mahasiswa" di dashboard.', 1),
    numbered('Filter per Kelas jika diperlukan.', 2),
    numbered('Pilih Tugas yang akan dinilai.', 3),
    numbered('Tap nama mahasiswa yang pengumpulannya akan dinilai.', 4),
    numbered('Buka file/link yang dikumpulkan untuk diperiksa.', 5),
    numbered('Masukkan nilai 0–100 di field nilai.', 6),
    numbered('Masukkan feedback/komentar (opsional).', 7),
    numbered('Tap Simpan Nilai.', 8),
    numbered('Nilai langsung muncul di halaman Histori mahasiswa.', 9),
    h3('4.6.2  Konversi Nilai Huruf'),
    makeTable(
      ['Rentang Nilai', 'Nilai Huruf', 'Keterangan'],
      [
        ['86 – 100', 'A',  'Sangat Baik'],
        ['71 – 85',  'B',  'Baik'],
        ['56 – 70',  'C',  'Cukup'],
        ['41 – 55',  'D',  'Kurang'],
        ['0 – 40',   'E',  'Sangat Kurang'],
      ]
    ),
    ...sp(1),
    pageBreak(),
  ];
}

// ============================================================
// BAB 5 — PANDUAN MAHASISWA
// ============================================================
function buildBab5() {
  return [
    h1('BAB 5 — PANDUAN MAHASISWA'),
    divider(),
    para('Mahasiswa adalah pengguna utama yang mengikuti perkuliahan, melakukan absensi, mengumpulkan tugas, dan memantau perkembangan akademik melalui LMS TI UNUGIRI.'),

    h2('5.1  Dashboard Mahasiswa (Home)'),
    h3('5.1.1  Tampilan Home'),
    para('Halaman Home mahasiswa menampilkan:'),
    bullet('Header putih: avatar, nama, NIM, nama kelas, dan ikon notifikasi'),
    bullet('Badge merah pada ikon notifikasi jika ada pengumuman belum dibaca'),
    bullet('Banner Slider: gambar promosi/informasi yang berubah otomatis setiap 3 detik'),
    bullet('Menu Ikon: 4 shortcut utama (Absensi, Tugas, Modul, Jadwal)'),
    bullet('Badge merah pada ikon Tugas jika ada tugas baru'),
    bullet('Daftar Tugas Terbaru: maksimal 3 tugas yang belum dikumpulkan dan belum deadline'),
    h3('5.1.2  Navigasi Bottom Tab Mahasiswa'),
    makeTable(
      ['Tab', 'Fungsi'],
      [
        ['Home',    'Dashboard utama mahasiswa'],
        ['Modul',   'Lihat materi/modul perkuliahan'],
        ['Absensi', 'Scan QR absensi (tombol floating QR di tengah tab bar)'],
        ['Histori', 'Riwayat kehadiran dan nilai tugas'],
        ['Profile', 'Profil dan pengaturan akun'],
      ]
    ),
    ...sp(1),
    noteBox('INFO', 'Tombol Absensi di tab bar berbentuk bulat hijau mengambang (floating button) dan berada di tengah tab bar, lebih besar dari tab lainnya.'),
    h3('5.1.3  Menu Ikon di Home'),
    makeTable(
      ['Ikon', 'Label', 'Menuju ke'],
      [
        ['Ikon absensi', 'Absensi/Izin', 'Halaman scan QR absensi'],
        ['Ikon tugas',   'Tugas',        'Daftar semua tugas'],
        ['Ikon modul',   'Modul',        'Daftar materi perkuliahan'],
        ['Ikon jadwal',  'Jadwal',       'Jadwal kuliah per hari'],
      ]
    ),
    ...sp(1),

    h2('5.2  Absensi dengan QR Code'),
    infoBox('CARA ABSENSI: Mobile = Scan Kamera | Web = Input Kode 4 Digit', DARK),
    ...sp(1),
    h3('5.2.1  Absensi via Mobile (Scan Kamera)'),
    numbered('Dosen telah membuka sesi absensi dan menampilkan QR Code di layar.', 1),
    numbered('Tap ikon Absensi di home atau tap tombol QR di tengah tab bar.', 2),
    numbered('Layar kamera akan terbuka.', 3),
    numbered('Arahkan kamera ke QR Code yang ditampilkan dosen.', 4),
    numbered('Sistem otomatis memvalidasi QR Code.', 5),
    numbered('Jika valid, muncul konfirmasi "Absensi Berhasil - Status: HADIR".', 6),
    numbered('Nama Anda muncul di daftar hadir dosen secara realtime.', 7),
    para('Kemungkinan error saat scan:'),
    makeTable(
      ['Pesan Error', 'Penyebab', 'Solusi'],
      [
        ['QR Tidak Valid',     'QR bukan dari sesi aktif',        'Minta dosen refresh QR atau periksa matkul'],
        ['QR Sudah Expired',   'QR lebih dari 5 menit',           'Tunggu QR dosen refresh otomatis, scan ulang'],
        ['Sudah Absen',        'Sudah absen di sesi yang sama',   'Absensi hanya bisa dilakukan sekali per sesi'],
        ['Kamera tidak aktif', 'Izin kamera belum diberikan',     'Berikan izin kamera di pengaturan smartphone'],
      ]
    ),
    ...sp(1),
    h3('5.2.2  Absensi via Web Browser (Input Kode Manual)'),
    numbered('Lihat kode 4 digit yang tertera di bawah QR Code dosen.', 1),
    numbered('Di browser, buka halaman Absensi.', 2),
    numbered('Masukkan kode 4 digit tersebut di field yang tersedia.', 3),
    numbered('Tap tombol "Absen Sekarang".', 4),
    numbered('Jika kode valid, status HADIR tersimpan.', 5),
    noteBox('INFO', 'Kode 4 digit adalah bagian dari token QR yang sama. Kode ini berubah setiap 5 menit mengikuti refresh QR dosen.'),
    pageBreak(),

    h2('5.3  Tugas'),
    para('Mahasiswa dapat melihat semua tugas yang diberikan dosen dan mengumpulkan hasil kerjanya sebelum deadline.'),
    h3('5.3.1  Melihat Daftar Tugas'),
    numbered('Tap menu Tugas di home, atau tap tab khusus tugas.', 1),
    numbered('Semua tugas dari semua mata kuliah ditampilkan.', 2),
    para('Status tugas ditandai dengan badge berwarna:'),
    makeTable(
      ['Badge', 'Warna', 'Artinya'],
      [
        ['Terkirim',   'Hijau', 'Tugas sudah dikumpulkan sebelum deadline'],
        ['Terlambat',  'Merah', 'Deadline sudah lewat, tidak bisa upload'],
        ['(Tombol Upload)', 'Hijau outline', 'Deadline belum lewat, belum dikumpulkan'],
      ]
    ),
    ...sp(1),
    h3('5.3.2  Mengumpulkan Tugas'),
    numbered('Tap tugas yang ingin dikumpulkan (pastikan deadline belum lewat).', 1),
    numbered('Tap tombol "Upload Tugas" / "Kumpulkan Tugas".', 2),
    numbered('Pilih cara pengumpulan:', 3),
    bullet('PDF: Tap "Pilih File" → pilih file PDF dari storage smartphone → file diupload ke server', 1),
    bullet('Google Drive: Paste link Google Drive di field yang tersedia', 1),
    bullet('YouTube: Paste link YouTube di field yang tersedia', 1),
    numbered('Tambahkan catatan/keterangan (opsional).', 4),
    numbered('Tap "Kirim Tugas".', 5),
    numbered('Badge tugas berubah menjadi "Terkirim" berwarna hijau.', 6),
    noteBox('PENTING', 'Setelah deadline lewat, tombol upload akan menghilang dan diganti badge merah "Terlambat". Tugas tidak bisa dikumpulkan lagi.'),
    h3('5.3.3  Melihat Nilai Tugas'),
    numbered('Tap tab Histori di bottom navigation.', 1),
    numbered('Pilih tab "Nilai Tugas".', 2),
    numbered('Semua tugas yang sudah dinilai dosen ditampilkan dengan:', 3),
    bullet('Judul tugas dan nama mata kuliah', 1),
    bullet('Nilai angka (0–100)', 1),
    bullet('Nilai huruf (A/B/C/D/E)', 1),
    bullet('Feedback/komentar dari dosen', 1),
    pageBreak(),

    h2('5.4  Modul Pembelajaran'),
    para('Mahasiswa dapat mengakses materi perkuliahan yang diupload dosen kapan saja.'),
    h3('5.4.1  Melihat Daftar Modul'),
    numbered('Tap tab Modul di bottom navigation.', 1),
    numbered('Modul dikelompokkan per Mata Kuliah.', 2),
    numbered('Tap mata kuliah untuk expand dan melihat daftar modulnya.', 3),
    h3('5.4.2  Membuka Modul'),
    makeTable(
      ['Tipe Modul', 'Cara Membuka', 'Keterangan'],
      [
        ['PDF',          'Tap judul modul → PDF Viewer terbuka langsung', 'Bisa dibaca tanpa internet setelah terdownload'],
        ['Google Drive', 'Tap judul → Browser membuka link Drive',        'Perlu internet dan akun Google'],
        ['YouTube',      'Tap judul → Aplikasi YouTube / browser terbuka', 'Perlu internet'],
      ]
    ),
    ...sp(1),

    h2('5.5  Jadwal Kuliah'),
    h3('5.5.1  Melihat Jadwal'),
    numbered('Tap menu Jadwal di home, atau navigasi ke halaman Jadwal.', 1),
    numbered('Jadwal tampil per hari (Senin hingga Sabtu).', 2),
    numbered('Setiap entri jadwal menampilkan:', 3),
    bullet('Nama Mata Kuliah', 1),
    bullet('Nama Dosen Pengampu', 1),
    bullet('Jam Mulai – Jam Selesai', 1),
    bullet('Ruangan', 1),
    bullet('Jumlah SKS', 1),

    h2('5.6  Histori (Riwayat Akademik)'),
    para('Halaman Histori menampilkan rekap lengkap aktivitas akademik mahasiswa.'),
    h3('5.6.1  Tab Absensi'),
    bullet('Riwayat kehadiran lengkap per sesi absensi'),
    bullet('Status: Hadir / Izin / Sakit / Alfa'),
    bullet('Statistik persentase kehadiran'),
    bullet('Progress bar visual persentase hadir'),
    h3('5.6.2  Tab Nilai Tugas'),
    bullet('Semua tugas yang sudah dinilai dosen'),
    bullet('Nilai angka (0–100) dan nilai huruf (A/B/C/D/E)'),
    bullet('Feedback dari dosen'),

    h2('5.7  Notifikasi & Pengumuman'),
    numbered('Tap ikon lonceng 🔔 di header home, atau', 1),
    numbered('Tap menu Notifikasi dari dalam aplikasi.', 2),
    numbered('Daftar pengumuman dari admin ditampilkan.', 3),
    numbered('Tap pengumuman untuk membaca isi lengkap.', 4),
    numbered('Pengumuman yang sudah dibaca otomatis ditandai "sudah dibaca".', 5),
    numbered('Badge merah pada ikon notifikasi menghilang jika semua sudah dibaca.', 6),
    pageBreak(),
  ];
}

// ============================================================
// BAB 6 — PROFIL & PENGATURAN AKUN
// ============================================================
function buildBab6() {
  return [
    h1('BAB 6 — PROFIL & PENGATURAN AKUN'),
    divider(),
    para('Halaman Profile digunakan oleh semua role (Admin, Dosen, Mahasiswa) untuk mengelola data pribadi dan pengaturan akun.'),

    h2('6.1  Tampilan Halaman Profile'),
    para('Header hijau menampilkan:'),
    bullet('Foto profil (avatar) — tap untuk mengganti'),
    bullet('Ikon kamera kecil di pojok kanan bawah avatar'),
    bullet('Nama lengkap (huruf kapital)'),
    bullet('NIM (mahasiswa) / NIDN (dosen) / ID (admin)'),
    bullet('Badge role: Administrator / Dosen / Mahasiswa'),
    para('Bagian informasi menampilkan:'),
    bullet('Email akun'),
    bullet('Program Studi: Teknik Informatika'),
    bullet('Fakultas: FST – Fakultas Sains dan Teknologi'),
    bullet('Kelas (mahasiswa) / Mata Kuliah Diampu & Kelas Diajar (dosen)'),

    h2('6.2  Edit Profil & Password'),
    numbered('Tap menu "Edit Profil & Password" di bagian Pengaturan.', 1),
    numbered('Modal Edit Profil terbuka dari bawah layar.', 2),
    numbered('Ubah Nama Lengkap jika diperlukan.', 3),
    numbered('Isi Password Baru (minimal 6 karakter) — kosongkan jika tidak diubah.', 4),
    numbered('Isi Konfirmasi Password Baru.', 5),
    numbered('Tap tombol Simpan.', 6),
    numbered('Perubahan tersimpan, profil diperbarui.', 7),

    h2('6.3  Ganti Foto Profil'),
    numbered('Tap avatar/foto di header profil, atau', 1),
    numbered('Tap menu "Ganti Foto Profil" di Pengaturan.', 2),
    bullet('Mobile: galeri foto smartphone terbuka → pilih foto → crop → upload'),
    bullet('Web: dialog pilih file terbuka → pilih gambar (JPEG/PNG/WebP) → upload'),
    numbered('Foto diupload ke server dan profil diperbarui otomatis.', 3),

    h2('6.4  Login Biometrik (Mobile Only)'),
    para('Fitur ini memungkinkan login menggunakan sidik jari atau pengenalan wajah.'),
    h3('6.4.1  Mengaktifkan Biometrik'),
    numbered('Pastikan sidik jari/wajah sudah terdaftar di pengaturan smartphone.', 1),
    numbered('Buka halaman Profile → Pengaturan → Login Biometrik.', 2),
    numbered('Toggle switch ke posisi ON.', 3),
    numbered('Verifikasi biometrik dilakukan (scan jari/wajah).', 4),
    numbered('Masukkan password akun untuk konfirmasi.', 5),
    numbered('Tap Aktifkan.', 6),
    numbered('Biometrik berhasil diaktifkan.', 7),
    h3('6.4.2  Menonaktifkan Biometrik'),
    numbered('Buka Profile → Pengaturan → Login Biometrik.', 1),
    numbered('Toggle switch ke posisi OFF.', 2),
    numbered('Konfirmasi pada dialog yang muncul.', 3),
    numbered('Biometrik dinonaktifkan, kredensial tersimpan dihapus.', 4),
    noteBox('INFO', 'Login biometrik TIDAK tersedia di web browser. Jika toggle diaktifkan di web, sistem akan menampilkan pesan "Tidak Tersedia di Web".'),

    h2('6.5  Logout'),
    numbered('Scroll ke bawah halaman Profile.', 1),
    numbered('Tap tombol "KELUAR AKUN" berwarna putih.', 2),
    numbered('Sesi berakhir dan Anda diarahkan ke halaman Login.', 3),
    pageBreak(),
  ];
}

// ============================================================
// BAB 7 — ALUR SISTEM & FLOWCHART
// ============================================================
function buildBab7() {
  return [
    h1('BAB 7 — ALUR SISTEM & FLOWCHART'),
    divider(),
    para('Bagian ini menjelaskan alur kerja sistem secara keseluruhan dan interaksi antar komponen.'),

    h2('7.1  Arsitektur Sistem'),
    para('LMS TI UNUGIRI menggunakan arsitektur client-server modern:'),
    bullet('Frontend: React Native (mobile) + React Native Web (browser)'),
    bullet('Backend: Supabase (PostgreSQL database + Auth + Storage + Realtime)'),
    bullet('Komunikasi: REST API + WebSocket untuk realtime update'),
    bullet('Storage: Supabase Storage untuk file PDF dan gambar avatar/banner'),
    ...sp(1),
    infoBox('DIAGRAM ARSITEKTUR SISTEM', DARK),
    ...sp(1),
    para('┌─── APLIKASI LMS (Frontend) ─────────────────────────────────┐', { color: DARK }),
    para('│  ┌──────────┐   ┌──────────┐   ┌────────────────────┐     │', { color: DARK }),
    para('│  │  ADMIN   │   │  DOSEN   │   │    MAHASISWA       │     │', { color: DARK }),
    para('│  └─────┬────┘   └────┬─────┘   └─────────┬──────────┘     │', { color: DARK }),
    para('│        └─────────────┴──────────────────── ┘               │', { color: DARK }),
    para('│                    SUPABASE BACKEND                        │', { color: DARK }),
    para('│           Auth | Database | Storage | Realtime             │', { color: DARK }),
    para('└─────────────────────────────────────────────────────────────┘', { color: DARK }),
    ...sp(1),

    h2('7.2  Alur Login & Autentikasi'),
    para('Berikut flowchart proses login:'),
    makeTable(
      ['Langkah', 'Aksi', 'Kondisi'],
      [
        ['1', 'Buka aplikasi',                                     'Selalu'],
        ['2', 'Halaman Login tampil',                              'Jika belum login'],
        ['3', 'Input email + password',                            'Login normal'],
        ['4', 'Supabase Auth validasi kredensial',                 'Otomatis'],
        ['5a','Login berhasil → ambil data profil',                'Jika kredensial valid'],
        ['5b','Login gagal → tampil pesan error',                  'Jika kredensial salah'],
        ['6', 'Routing ke dashboard sesuai role',                  'Mahasiswa/Dosen/Admin'],
        ['7', 'Dashboard tampil dengan data realtime',             'Sukses'],
      ]
    ),
    ...sp(1),

    h2('7.3  Alur Absensi QR Code'),
    infoBox('ALUR ABSENSI END-TO-END: Dosen buka sesi → Mahasiswa scan → Status tersimpan', DARK),
    ...sp(1),
    makeTable(
      ['No', 'Aktor', 'Aksi', 'Hasil'],
      [
        ['1', 'Dosen',     'Pilih matkul & kelas, tap Buka Sesi',           'Sesi absensi dibuat, QR token digenerate'],
        ['2', 'Sistem',    'Generate QR Code dari token UUID',               'QR tampil di layar dosen'],
        ['3', 'Mahasiswa', 'Buka kamera, arahkan ke QR',                    'Kamera mendeteksi QR'],
        ['4', 'Sistem',    'Validasi token: apakah valid & belum expired?',  'Token dicek ke database'],
        ['5a','Sistem',    'Token valid → cek mahasiswa sudah absen?',       'Lanjut validasi double-absen'],
        ['5b','Sistem',    'Token expired → tampil error',                   'Mahasiswa diminta scan ulang setelah QR refresh'],
        ['6a','Sistem',    'Belum absen → simpan status HADIR',              'Record absensi dibuat'],
        ['6b','Sistem',    'Sudah absen → tampil pesan "Sudah Absen"',       'Tidak ada record duplikat'],
        ['7', 'Dosen',     'Daftar hadir update realtime',                   'Nama mahasiswa muncul di list hadir'],
        ['8', 'Dosen',     'Tap Tutup Sesi',                                 'Mahasiswa tanpa status → ALFA'],
      ]
    ),
    ...sp(1),

    h2('7.4  Alur Pengumpulan Tugas'),
    makeTable(
      ['Langkah', 'Aktor', 'Aksi'],
      [
        ['1', 'Dosen',     'Buat tugas → set deadline → pilih kelas'],
        ['2', 'Sistem',    'Simpan tugas → badge tugas baru muncul di home mahasiswa'],
        ['3', 'Mahasiswa', 'Tap tugas → lihat detail'],
        ['4a','Mahasiswa', 'Deadline belum lewat → tap Upload → pilih PDF/Drive/YouTube'],
        ['4b','Mahasiswa', 'Deadline sudah lewat → badge merah "Terlambat", tidak bisa upload'],
        ['5', 'Sistem',    'File diupload ke Supabase Storage / link disimpan'],
        ['6', 'Mahasiswa', 'Status berubah menjadi "Terkirim" (badge hijau)'],
        ['7', 'Dosen',     'Buka pengumpulan → periksa file → input nilai 0-100 + feedback'],
        ['8', 'Sistem',    'Simpan nilai → update histori mahasiswa'],
        ['9', 'Mahasiswa', 'Lihat nilai di tab Histori → Nilai Tugas'],
      ]
    ),
    ...sp(1),

    h2('7.5  Interaksi Antar Aktor'),
    makeTable(
      ['Interaksi', 'Pengirim', 'Penerima', 'Mekanisme'],
      [
        ['Daftarkan Akun',          'Admin',  'Dosen/Mahasiswa', 'Admin input form → Supabase Auth + Database'],
        ['Atur Jadwal',             'Admin',  'Mahasiswa',       'Admin buat jadwal → langsung tampil di jadwal mahasiswa'],
        ['Kirim Pengumuman',        'Admin',  'Mahasiswa',       'Admin buat pengumuman → badge notifikasi mahasiswa++'],
        ['Tampilkan QR',            'Dosen',  'Mahasiswa',       'Dosen buka sesi → QR ditampilkan → mahasiswa scan'],
        ['Hadir Realtime',          'Mahasiswa','Dosen',         'Scan QR → record absensi → daftar hadir dosen update'],
        ['Buat Tugas',              'Dosen',  'Mahasiswa',       'Dosen buat tugas → badge tugas baru di home mahasiswa'],
        ['Kumpul Tugas',            'Mahasiswa','Dosen',         'Upload file → dosen bisa lihat di menu Penilaian'],
        ['Nilai Tugas',             'Dosen',  'Mahasiswa',       'Input nilai → nilai muncul di Histori mahasiswa'],
      ]
    ),
    ...sp(1),
    pageBreak(),
  ];
}

// ============================================================
// BAB 8 — STRUKTUR DATABASE
// ============================================================
function buildBab8() {
  return [
    h1('BAB 8 — STRUKTUR DATABASE'),
    divider(),
    para('Sistem LMS TI UNUGIRI menggunakan Supabase (PostgreSQL) sebagai database utama. Berikut adalah deskripsi tabel-tabel yang digunakan.'),

    h2('8.1  Tabel Utama'),
    makeTable(
      ['Tabel', 'Deskripsi', 'Field Utama'],
      [
        ['profiles',           'Data pengguna semua role',            'id, name, email, role, nim_nip, kelas_id, matkul_ids[], kelas_ids[], avatar_url'],
        ['kelas',              'Data kelas akademik',                  'id, nama, semester'],
        ['matkul',             'Mata kuliah program studi',            'id, kode, nama, sks, semester'],
        ['jadwal',             'Jadwal perkuliahan',                   'id, matkul_id, dosen_id, kelas_id, hari, jam_mulai, jam_selesai, ruangan'],
        ['absensi_sesi',       'Sesi absensi yang dibuka dosen',       'id, jadwal_id, dosen_id, tanggal, qr_token, qr_expires_at, is_open'],
        ['absensi',            'Record kehadiran per mahasiswa',       'id, sesi_id, mahasiswa_id, status (hadir/izin/sakit/alfa)'],
        ['modul',              'Materi pembelajaran',                  'id, matkul_id, dosen_id, judul, tipe (pdf/drive/youtube), file_url, link_url'],
        ['tugas',              'Tugas dari dosen',                     'id, matkul_id, kelas_id, judul, deskripsi, tenggat_waktu, dilihat_oleh[]'],
        ['pengumpulan_tugas',  'Hasil pengumpulan mahasiswa',          'id, tugas_id, mahasiswa_id, tipe, file_url, link_url, nilai_tugas, feedback'],
        ['pengumuman',         'Pengumuman dari admin',                'id, judul, isi, tanggal, target, kelas_id'],
        ['banner',             'Banner slider di home',                'id, judul, gambar_url, urutan, aktif, created_at'],
      ]
    ),
    ...sp(1),

    h2('8.2  Relasi Antar Tabel'),
    para('Berikut relasi utama antar tabel dalam database:'),
    bullet('profiles (dosen) → jadwal: satu dosen bisa punya banyak jadwal'),
    bullet('kelas → jadwal: satu kelas punya banyak jadwal'),
    bullet('matkul → jadwal: satu matkul bisa ada di banyak jadwal'),
    bullet('absensi_sesi → absensi: satu sesi punya banyak record kehadiran'),
    bullet('profiles (mahasiswa) → absensi: satu mahasiswa punya banyak record absensi'),
    bullet('tugas → pengumpulan_tugas: satu tugas punya banyak pengumpulan'),
    bullet('profiles (mahasiswa) → pengumpulan_tugas: satu mahasiswa punya banyak pengumpulan'),

    h2('8.3  Keamanan Row Level Security (RLS)'),
    para('Setiap tabel dilindungi oleh RLS Policy Supabase:'),
    makeTable(
      ['Tabel', 'Policy Akses'],
      [
        ['profiles',           'Admin: full access. Dosen/Mahasiswa: read own, update own'],
        ['absensi_sesi',       'Dosen: insert/update sesi miliknya. Mahasiswa: read sesi aktif'],
        ['absensi',            'Dosen: insert untuk mahasiswanya. Mahasiswa: read miliknya'],
        ['modul',              'Dosen: CRUD modul miliknya. Mahasiswa: read modul kelasnya'],
        ['tugas',              'Dosen: CRUD tugas miliknya. Mahasiswa: read tugas kelasnya'],
        ['pengumpulan_tugas',  'Mahasiswa: insert & read miliknya. Dosen: read & update nilai'],
        ['pengumuman',         'Admin: CRUD. Mahasiswa: read sesuai target kelas'],
      ]
    ),
    ...sp(1),
    pageBreak(),
  ];
}

// ============================================================
// BAB 9 — KEAMANAN SISTEM
// ============================================================
function buildBab9() {
  return [
    h1('BAB 9 — KEAMANAN SISTEM'),
    divider(),

    h2('9.1  Autentikasi & Otorisasi'),
    bullet('Semua pengguna login melalui Supabase Auth menggunakan JWT Token'),
    bullet('Token disimpan aman: SecureStore di mobile, localStorage di web'),
    bullet('Token otomatis diperbarui (refresh) saat mendekati expiry'),
    bullet('Routing berbasis role: sistem otomatis mengarahkan ke dashboard yang sesuai'),
    bullet('Pengguna tidak bisa mengakses halaman role lain'),

    h2('9.2  Keamanan QR Code Absensi'),
    makeTable(
      ['Fitur Keamanan', 'Mekanisme'],
      [
        ['Token Unik',         'Setiap sesi menggunakan UUID unik yang tidak bisa ditebak'],
        ['Auto-Expired',       'Token expired otomatis setiap 5 menit, token baru digenerate'],
        ['Anti Double-Absen',  'Sistem cek apakah mahasiswa sudah absen di sesi yang sama'],
        ['Validasi Sisi Server','Validasi token dilakukan di database, bukan di aplikasi client'],
      ]
    ),
    ...sp(1),

    h2('9.3  Keamanan File Upload'),
    bullet('File PDF hanya bisa diakses oleh pengguna yang authenticated'),
    bullet('Nama file di-rename saat upload untuk menghindari konflik'),
    bullet('Ukuran file dibatasi oleh konfigurasi Supabase Storage'),
    bullet('Hanya format gambar yang diizinkan untuk avatar (JPEG/PNG/WebP)'),

    h2('9.4  Login Biometrik'),
    bullet('Kredensial (email + password) disimpan terenkripsi menggunakan SecureStore (Expo)'),
    bullet('Verifikasi biometrik dilakukan oleh OS perangkat (Android/iOS), bukan aplikasi'),
    bullet('Aplikasi tidak pernah menyimpan sidik jari/data biometrik mentah'),
    bullet('Saat biometrik dinonaktifkan, kredensial tersimpan langsung dihapus'),
    pageBreak(),
  ];
}

// ============================================================
// BAB 10 — TROUBLESHOOTING
// ============================================================
function buildBab10() {
  return [
    h1('BAB 10 — TROUBLESHOOTING'),
    divider(),
    para('Panduan mengatasi masalah umum yang mungkin ditemui saat menggunakan aplikasi.'),

    h2('10.1  Masalah Login'),
    makeTable(
      ['Masalah', 'Kemungkinan Penyebab', 'Solusi'],
      [
        ['Tidak bisa login',         'Email/password salah',              'Periksa ulang email dan password. Gunakan Lupa Password jika lupa.'],
        ['Akun tidak ditemukan',     'Belum didaftarkan admin',           'Hubungi admin untuk mendaftarkan akun.'],
        ['Email belum diverifikasi', 'Link verifikasi belum diklik',      'Buka email, klik link verifikasi. Gunakan tombol "Kirim Ulang" jika email tidak ditemukan.'],
        ['Biometrik gagal',          'Jari kotor/basah, posisi kurang tepat', 'Bersihkan jari dan sensor. Coba beberapa kali. Gunakan login manual jika masih gagal.'],
        ['Loading terus',            'Koneksi internet lambat/terputus',  'Periksa koneksi internet. Tutup dan buka ulang aplikasi.'],
      ]
    ),
    ...sp(1),

    h2('10.2  Masalah Absensi'),
    makeTable(
      ['Masalah', 'Penyebab', 'Solusi'],
      [
        ['QR tidak terbaca kamera',   'Pencahayaan kurang, jarak terlalu jauh', 'Dekatkan ke QR, pastikan cukup cahaya.'],
        ['QR sudah expired',          'Token 5 menit sudah habis',             'Tunggu QR dosen refresh otomatis (maks 5 menit), scan lagi.'],
        ['Pesan "Sudah Absen"',       'Mahasiswa sudah absen sesi ini',        'Ini normal. Absensi hanya bisa dilakukan sekali per sesi.'],
        ['Daftar hadir tidak update', 'Koneksi realtime terputus',             'Refresh halaman atau keluar-masuk kembali ke menu absensi.'],
        ['Kamera tidak muncul',       'Izin kamera ditolak',                  'Buka pengaturan smartphone → Izin Aplikasi → aktifkan kamera.'],
      ]
    ),
    ...sp(1),

    h2('10.3  Masalah Tugas & Pengumpulan'),
    makeTable(
      ['Masalah', 'Penyebab', 'Solusi'],
      [
        ['Tombol upload tidak muncul',     'Deadline sudah lewat',                'Hubungi dosen untuk minta perpanjangan deadline.'],
        ['File gagal diupload',            'Koneksi lambat atau file terlalu besar', 'Periksa koneksi. Kompres file PDF jika terlalu besar.'],
        ['Tugas tidak tampil di daftar',   'Kelas tidak sesuai atau data belum load', 'Refresh halaman. Pastikan kelas sudah benar di profil.'],
        ['Nilai belum muncul',             'Dosen belum memberikan nilai',         'Tunggu dosen memberikan penilaian.'],
      ]
    ),
    ...sp(1),

    h2('10.4  Masalah Umum'),
    makeTable(
      ['Masalah', 'Penyebab', 'Solusi'],
      [
        ['Data tidak tampil / kosong',  'Koneksi internet terputus',       'Periksa koneksi. Tarik ke bawah untuk refresh halaman.'],
        ['Aplikasi terasa lambat',      'Cache penuh atau RAM perangkat',   'Restart aplikasi. Restart perangkat jika perlu.'],
        ['Foto profil tidak terupdate', 'Upload gagal di tengah jalan',    'Coba upload ulang. Pastikan koneksi stabil.'],
        ['Notifikasi tidak muncul',     'Izin notifikasi ditolak',         'Aktifkan izin notifikasi di pengaturan smartphone.'],
      ]
    ),
    ...sp(1),

    h2('10.5  Kontak Bantuan'),
    para('Jika masalah tidak dapat diatasi dengan panduan di atas, hubungi:'),
    bullet('Admin Sistem LMS TI UNUGIRI'),
    bullet('Email: admin@lms.ti.unugiri.ac.id'),
    bullet('Atau hubungi langsung ke kantor Program Studi Teknik Informatika UNUGIRI'),
    pageBreak(),
  ];
}

// ============================================================
// BAB 11 — RINGKASAN FITUR PER PERAN
// ============================================================
function buildBab11() {
  return [
    h1('BAB 11 — RINGKASAN FITUR PER PERAN'),
    divider(),

    h2('11.1  Matriks Fitur'),
    makeTable(
      ['Fitur', 'Admin', 'Dosen', 'Mahasiswa'],
      [
        ['Login / Logout',           '✅', '✅', '✅'],
        ['Login Biometrik',          '❌', '✅ Mobile', '✅ Mobile'],
        ['Dashboard Statistik',      '✅', '✅', '✅'],
        ['Reset Password via Email', '✅', '✅', '✅'],
        ['Edit Profil & Password',   '✅', '✅', '✅'],
        ['Ganti Foto Profil',        '✅', '✅', '✅'],
        ['Daftarkan Dosen',          '✅', '❌', '❌'],
        ['Daftarkan Mahasiswa',      '✅', '❌', '❌'],
        ['Kelola Kelas',             '✅', '❌', '❌'],
        ['Kelola Mata Kuliah',       '✅', '❌', '❌'],
        ['Kelola Jadwal Kuliah',     '✅', '❌', 'Lihat saja'],
        ['Kirim Pengumuman',         '✅', '❌', 'Lihat saja'],
        ['Kelola Banner Home',       '✅', '❌', 'Lihat saja'],
        ['Buka Sesi Absensi QR',     '❌', '✅', '❌'],
        ['Scan QR / Input Kode',     '❌', '❌', '✅'],
        ['Input Izin/Sakit Manual',  '❌', '✅', '❌'],
        ['Lihat Rekap Absensi',      '❌', '✅', 'Lihat histori sendiri'],
        ['Upload Modul',             '❌', '✅', '❌'],
        ['Baca Modul',               '❌', 'Lihat saja', '✅'],
        ['Buat Tugas (multi-kelas)', '❌', '✅', '❌'],
        ['Kumpulkan Tugas',          '❌', '❌', '✅'],
        ['Nilai & Feedback Tugas',   '❌', '✅', 'Lihat saja'],
        ['Lihat Jadwal',             '❌', '❌', '✅'],
        ['Lihat Histori Kehadiran',  '❌', 'Via Rekap', '✅'],
        ['Lihat Nilai Tugas',        '❌', 'Via Penilaian', '✅'],
      ]
    ),
    ...sp(1),

    h2('11.2  Perbandingan Platform'),
    makeTable(
      ['Fitur', 'Mobile (Android/iOS)', 'Web Browser'],
      [
        ['Login Normal',               '✅', '✅'],
        ['Login Biometrik',            '✅', '❌ (tampil pesan)'],
        ['Scan QR Kamera',             '✅', '❌ (gunakan kode manual)'],
        ['Input Kode Absensi Manual',  '✅ (juga bisa)', '✅'],
        ['Upload PDF Tugas',           '✅ (galeri & file manager)', '✅ (file picker browser)'],
        ['Upload Foto Profil',         '✅ (galeri & kamera)', '✅ (file picker browser)'],
        ['Notifikasi Push',            '✅ (via expo-notifications)', 'Terbatas di browser'],
        ['Tampilan Responsif',         'Penuh layar',     'Container 500px di tengah'],
        ['QR Code Dosen',              '✅ (kecil)',       '✅ (lebih besar)'],
      ]
    ),
    ...sp(1),
    pageBreak(),
  ];
}

// ============================================================
// BAB 12 — LAMPIRAN: DIAGRAM MERMAID & ALUR LENGKAP
// ============================================================
function buildBab12() {
  return [
    h1('BAB 12 — LAMPIRAN: DIAGRAM ALUR SISTEM'),
    divider(),

    h2('12.1  Flowchart Alur Login (Semua Role)'),
    para('Diagram berikut menggambarkan alur autentikasi untuk semua pengguna:', { italic: true }),
    infoBox('FLOWCHART LOGIN', DARK),
    ...sp(1),
    makeTable(
      ['Langkah', 'Node Diagram', 'Deskripsi'],
      [
        ['START',   '[A] MULAI',                        'Pengguna membuka aplikasi'],
        ['L1',      '[B] Halaman Login',                'Form email & password tampil'],
        ['L2',      '[C] Input Kredensial',             'Pengguna isi email + password'],
        ['L3',      '[D] Supabase Auth Validasi',       'Sistem validasi ke server'],
        ['L4a',     '[E] Berhasil → Ambil Profil',      'Session JWT dibuat, profil di-fetch'],
        ['L4b',     '[F] Gagal → Tampil Error',         'Pesan error ditampilkan'],
        ['L5',      '[G] Cek role pengguna',            'mahasiswa / dosen / admin'],
        ['L6a',     '[H] StudentTabs',                  'Route ke dashboard mahasiswa'],
        ['L6b',     '[I] LecturerTabs',                 'Route ke dashboard dosen'],
        ['L6c',     '[J] AdminTabs',                    'Route ke dashboard admin'],
      ]
    ),
    ...sp(1),

    h2('12.2  Flowchart Absensi QR (Detail)'),
    infoBox('FLOWCHART ABSENSI', DARK),
    ...sp(1),
    para('Sisi Dosen:', { bold: true }),
    numbered('DOSEN: Pilih Matkul → Pilih Kelas', 1),
    numbered('SISTEM: Cek sesi aktif di tabel absensi_sesi', 2),
    numbered('DOSEN: Tap "Buka Sesi" jika belum ada', 3),
    numbered('SISTEM: Generate UUID → simpan ke absensi_sesi → generate QR Matrix', 4),
    numbered('UI: QR Code tampil di layar + kode 4 digit', 5),
    numbered('SISTEM: Timer 5 menit → token expired → generate token baru otomatis', 6),
    ...sp(1),
    para('Sisi Mahasiswa (Mobile):', { bold: true }),
    numbered('MAHASISWA: Tap Absensi → kamera terbuka', 1),
    numbered('MAHASISWA: Arahkan kamera ke QR dosen', 2),
    numbered('SISTEM: Decode QR → ambil token', 3),
    numbered('SISTEM: Query ke DB → cek token valid & belum expired', 4),
    numbered('SISTEM: Cek apakah mahasiswa sudah absen sesi ini', 5),
    numbered('SISTEM: Insert record ke tabel absensi (status: hadir)', 6),
    numbered('UI DOSEN: Daftar hadir update realtime via Supabase Realtime', 7),
    ...sp(1),
    para('Sisi Mahasiswa (Web):', { bold: true }),
    numbered('MAHASISWA: Lihat kode 4 digit di layar dosen', 1),
    numbered('MAHASISWA: Input kode di browser → tap "Absen"', 2),
    numbered('SISTEM: Cari sesi aktif dengan token yang mengandung kode 4 digit tersebut', 3),
    numbered('(Proses validasi sama dengan mobile)', 4),
    ...sp(1),

    h2('12.3  Flowchart Siklus Tugas'),
    infoBox('FLOWCHART TUGAS & PENGUMPULAN', DARK),
    ...sp(1),
    makeTable(
      ['Fase', 'Aktor', 'Aksi', 'Hasil di DB'],
      [
        ['Pembuatan',       'Dosen',     'Form tugas → set deadline → pilih kelas',      'Record di tabel tugas'],
        ['Notifikasi',      'Sistem',    'Badge tugas baru di home mahasiswa',            'dilihat_oleh[] di update'],
        ['Pengumpulan',     'Mahasiswa', 'Upload PDF/Drive/YouTube + catatan opsional',   'Record di pengumpulan_tugas'],
        ['Deadline Locked', 'Sistem',    'Tenggat lewat → tombol upload terkunci',        'Status UI berubah'],
        ['Penilaian',       'Dosen',     'Buka file mahasiswa → input nilai + feedback',  'nilai_tugas & feedback di update'],
        ['Histori',         'Mahasiswa', 'Lihat nilai di tab Histori',                   'Read dari pengumpulan_tugas'],
      ]
    ),
    ...sp(1),

    h2('12.4  Flowchart Admin Setup Akademik'),
    infoBox('FLOWCHART SETUP OLEH ADMIN', DARK),
    ...sp(1),
    numbered('Admin tambah Mata Kuliah → tabel matkul terisi', 1),
    numbered('Admin tambah Kelas → tabel kelas terisi', 2),
    numbered('Admin daftarkan Dosen → akun di Supabase Auth + profil di tabel profiles (role: dosen) + assign matkul & kelas', 3),
    numbered('Admin daftarkan Mahasiswa → akun di Supabase Auth + profil di profiles (role: mahasiswa) + assign kelas', 4),
    numbered('Admin buat Jadwal → tabel jadwal terisi (relasi matkul + dosen + kelas)', 5),
    numbered('Dosen dan Mahasiswa bisa login dan menggunakan fitur masing-masing', 6),
    ...sp(1),

    h2('12.5  Struktur Navigasi Lengkap'),
    infoBox('PETA NAVIGASI APLIKASI', DARK),
    ...sp(1),
    para('[ UNAUTHENTICATED ]', { bold: true, color: RED }),
    bullet('Login → ForgotPassword → OtpVerify → NewPassword'),
    ...sp(1),
    para('[ ROLE: MAHASISWA ] → StudentTabs (Bottom Tab)', { bold: true, color: GREEN }),
    bullet('Tab Home (StudentDashboard) → Notifikasi | Tugas | Jadwal'),
    bullet('Tab Modul (ModulScreen)'),
    bullet('Tab Absensi — floating QR button (AbsensiScreen)'),
    bullet('Tab Histori (HistoriScreen)'),
    bullet('Tab Profile (ProfileScreen)'),
    ...sp(1),
    para('[ ROLE: DOSEN ] → LecturerTabs (Bottom Tab)', { bold: true, color: GREEN }),
    bullet('Tab Home (LecturerDashboard) → Rekap Absensi | Penilaian'),
    bullet('Tab Modul (KelolaModulScreen)'),
    bullet('Tab Absensi (BukaAbsenScreen)'),
    bullet('Tab Tugas (KelolaTugasScreen)'),
    bullet('Tab Profile (ProfileScreen)'),
    ...sp(1),
    para('[ ROLE: ADMIN ] → AdminTabs (Bottom Tab)', { bold: true, color: GREEN }),
    bullet('Tab Home (AdminDashboard) → semua menu manajemen'),
    bullet('Tab Users (ManajemenUserScreen) — tab Dosen & Mahasiswa'),
    bullet('Tab Data (TambahMenuScreen) → TambahDosen | TambahMahasiswa | TambahMatkul'),
    bullet('Tab Sks (ManajemenMatkulScreen)'),
    bullet('Tab Profile (ProfileScreen)'),
    pageBreak(),
  ];
}

// ============================================================
// HALAMAN PENUTUP
// ============================================================
function buildPenutup() {
  return [
    h1('PENUTUP'),
    divider(),
    para('Demikian Manual Book LMS TI UNUGIRI yang telah disusun secara lengkap mencakup panduan penggunaan untuk seluruh peran pengguna sistem.'),
    ...sp(1),
    para('Manual book ini mencakup:'),
    bullet('Panduan instalasi dan login untuk semua platform'),
    bullet('Panduan lengkap fitur Admin: manajemen pengguna, kelas, matkul, jadwal, pengumuman, dan banner'),
    bullet('Panduan lengkap fitur Dosen: absensi QR, modul, tugas, dan penilaian'),
    bullet('Panduan lengkap fitur Mahasiswa: absensi, tugas, modul, jadwal, dan histori'),
    bullet('Panduan pengaturan profil dan keamanan akun'),
    bullet('Diagram alur sistem dan flowchart interaksi antar komponen'),
    bullet('Panduan troubleshooting masalah umum'),
    ...sp(1),
    para('Sistem LMS TI UNUGIRI terus dikembangkan untuk meningkatkan pengalaman akademik di Program Studi Teknik Informatika UNUGIRI. Masukan dan saran dari pengguna sangat kami harapkan untuk pengembangan sistem ke depan.'),
    ...sp(2),
    new Paragraph({
      children: [new TextRun({ text: '— Tim Pengembang LMS TI UNUGIRI —', size: 22, color: GREEN, bold: true, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 200 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Program Studi Teknik Informatika', size: 20, color: GRAY, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Universitas Nahdlatul Ulama Sunan Giri (UNUGIRI) Bojonegoro', size: 20, color: GRAY, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Tahun 2026', size: 20, color: GRAY, font: 'Calibri' })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
    }),
  ];
}

// ============================================================
// MAIN — BUILD & SAVE DOCX
// ============================================================
async function main() {
  console.log('🔨 Membangun Manual Book LMS TI UNUGIRI...');

  const allSections = [
    ...buildCoverPage(),
    // Daftar isi placeholder
    h1('DAFTAR ISI'),
    divider(),
    makeTable(
      ['Bab', 'Judul', 'Hal'],
      [
        ['Bab 1',  'Pendahuluan',                           '3'],
        ['Bab 2',  'Memulai Aplikasi (Instalasi & Login)',   '7'],
        ['Bab 3',  'Panduan Administrator',                 '10'],
        ['Bab 4',  'Panduan Dosen',                         '18'],
        ['Bab 5',  'Panduan Mahasiswa',                     '26'],
        ['Bab 6',  'Profil & Pengaturan Akun',              '35'],
        ['Bab 7',  'Alur Sistem & Flowchart',               '38'],
        ['Bab 8',  'Struktur Database',                     '43'],
        ['Bab 9',  'Keamanan Sistem',                       '45'],
        ['Bab 10', 'Troubleshooting',                       '47'],
        ['Bab 11', 'Ringkasan Fitur Per Peran',             '50'],
        ['Bab 12', 'Lampiran: Diagram Alur Sistem',         '53'],
        ['',       'Penutup',                               '58'],
      ]
    ),
    pageBreak(),
    ...buildBab1(),
    ...buildBab2(),
    ...buildBab3(),
    ...buildBab4(),
    ...buildBab5(),
    ...buildBab6(),
    ...buildBab7(),
    ...buildBab8(),
    ...buildBab9(),
    ...buildBab10(),
    ...buildBab11(),
    ...buildBab12(),
    ...buildPenutup(),
  ];

  const doc = new Document({
    creator: 'LMS TI UNUGIRI',
    title: 'Manual Book LMS TI UNUGIRI',
    description: 'Panduan Lengkap Penggunaan Sistem LMS untuk Admin, Dosen, dan Mahasiswa',
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 22, color: DARK },
        },
      },
    },
    sections: [{
      properties: {
        page: {
          margin: {
            top: convertInchesToTwip(1),
            bottom: convertInchesToTwip(1),
            left: convertInchesToTwip(1.25),
            right: convertInchesToTwip(1),
          },
        },
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: 'Manual Book LMS TI UNUGIRI  |  Hal. ', size: 18, color: GRAY, font: 'Calibri' }),
                new TextRun({ children: [PageNumber.CURRENT], size: 18, color: GRAY, font: 'Calibri' }),
                new TextRun({ text: ' dari ', size: 18, color: GRAY, font: 'Calibri' }),
                new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, color: GRAY, font: 'Calibri' }),
              ],
              alignment: AlignmentType.RIGHT,
            }),
          ],
        }),
      },
      children: allSections,
    }],
  });

  const outputPath = path.join(ROOT, 'laporan', 'Manual_Book_LMS_TI_UNUGIRI.docx');
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outputPath, buffer);

  const sizeKB = Math.round(buffer.length / 1024);
  console.log(`\n✅ Manual Book berhasil dibuat!`);
  console.log(`📄 File: ${outputPath}`);
  console.log(`📦 Ukuran: ${sizeKB} KB`);
  console.log(`\n📋 Isi Manual Book:`);
  console.log(`   • Cover & Daftar Isi`);
  console.log(`   • Bab 1: Pendahuluan`);
  console.log(`   • Bab 2: Memulai Aplikasi (Login, Biometrik, Reset Password)`);
  console.log(`   • Bab 3: Panduan Admin (12 fitur)`);
  console.log(`   • Bab 4: Panduan Dosen (Absensi QR, Modul, Tugas, Penilaian)`);
  console.log(`   • Bab 5: Panduan Mahasiswa (Absensi, Tugas, Modul, Jadwal, Histori)`);
  console.log(`   • Bab 6: Profil & Pengaturan`);
  console.log(`   • Bab 7: Alur Sistem & Flowchart`);
  console.log(`   • Bab 8: Struktur Database`);
  console.log(`   • Bab 9: Keamanan Sistem`);
  console.log(`   • Bab 10: Troubleshooting`);
  console.log(`   • Bab 11: Ringkasan Fitur Per Peran`);
  console.log(`   • Bab 12: Lampiran Diagram Alur`);
  console.log(`   • Penutup`);
}

main().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});
