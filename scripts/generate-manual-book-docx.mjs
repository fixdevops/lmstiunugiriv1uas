/**
 * generate-manual-book-docx.mjs
 * Generates a professional DOCX Manual Book for LMS TI UNUGIRI
 * Uses docx v9 library
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  PageBreak,
  TableOfContents,
  StyleLevel,
  LevelFormat,
  convertInchesToTwip,
  ShadingType,
  UnderlineType,
  NumberFormat,
  Footer,
  Header,
  PageNumber,
  ImageRun,
} from 'docx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.join(__dirname, '..', 'laporan', 'Manual_Book_LMS_TI_UNUGIRI.docx');

// ─── COLOR PALETTE ───────────────────────────────────────────────────────────
const COLORS = {
  primary:     '10B981', // green
  primaryDark: '047857',
  accent:      '3B82F6', // blue
  dark:        '1E293B',
  gray:        '64748B',
  lightGray:   'F1F5F9',
  white:       'FFFFFF',
  tableHeader: '10B981',
  tableAlt:    'ECFDF5',
  warning:     'FEF3C7',
  error:       'FEE2E2',
};

// ─── HELPER: HORIZONTAL RULE ─────────────────────────────────────────────────
function hr() {
  return new Paragraph({
    border: { bottom: { color: COLORS.primary, space: 1, style: BorderStyle.SINGLE, size: 6 } },
    spacing: { before: 120, after: 120 },
    children: [],
  });
}

// ─── HELPER: SPACER ──────────────────────────────────────────────────────────
function spacer(pts = 120) {
  return new Paragraph({ children: [], spacing: { before: pts, after: pts } });
}

// ─── HELPER: PAGE BREAK ──────────────────────────────────────────────────────
function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

// ─── HELPER: HEADING 1 ───────────────────────────────────────────────────────
function h1(text, pageBreakBefore = true) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore,
    spacing: { before: 240, after: 160 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 32,
        color: COLORS.primaryDark,
        font: 'Calibri',
      }),
    ],
  });
}

// ─── HELPER: HEADING 2 ───────────────────────────────────────────────────────
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120 },
    border: { bottom: { color: COLORS.primary, style: BorderStyle.SINGLE, size: 4, space: 4 } },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 26,
        color: COLORS.primary,
        font: 'Calibri',
      }),
    ],
  });
}

// ─── HELPER: HEADING 3 ───────────────────────────────────────────────────────
function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 80 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 24,
        color: COLORS.dark,
        font: 'Calibri',
      }),
    ],
  });
}

// ─── HELPER: HEADING 4 ───────────────────────────────────────────────────────
function h4(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_4,
    spacing: { before: 160, after: 60 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 22,
        color: COLORS.gray,
        font: 'Calibri',
        italics: true,
      }),
    ],
  });
}

// ─── HELPER: NORMAL PARAGRAPH ────────────────────────────────────────────────
function para(text, { bold = false, italic = false, indent = false, color = COLORS.dark } = {}) {
  return new Paragraph({
    spacing: { before: 60, after: 100, line: 276 },
    indent: indent ? { left: convertInchesToTwip(0.3) } : undefined,
    children: [
      new TextRun({ text, bold, italics: italic, size: 22, font: 'Calibri', color }),
    ],
  });
}

// ─── HELPER: BULLET ITEM ─────────────────────────────────────────────────────
function bullet(text, level = 0) {
  return new Paragraph({
    bullet: { level },
    spacing: { before: 40, after: 40 },
    children: [
      new TextRun({ text, size: 22, font: 'Calibri', color: COLORS.dark }),
    ],
  });
}

// ─── HELPER: NUMBERED ITEM ───────────────────────────────────────────────────
function numbered(text, level = 0) {
  return new Paragraph({
    numbering: { reference: 'decimal-numbering', level },
    spacing: { before: 40, after: 40 },
    children: [
      new TextRun({ text, size: 22, font: 'Calibri', color: COLORS.dark }),
    ],
  });
}

// ─── HELPER: NOTE BOX ────────────────────────────────────────────────────────
function noteBox(text, type = 'info') {
  const bgColor = type === 'warning' ? COLORS.warning : type === 'error' ? COLORS.error : COLORS.tableAlt;
  const prefix = type === 'warning' ? '⚠️  Perhatian: ' : type === 'error' ? '❌  Penting: ' : '📌  Catatan: ';
  return new Paragraph({
    shading: { type: ShadingType.SOLID, color: bgColor, fill: bgColor },
    spacing: { before: 120, after: 120 },
    indent: { left: convertInchesToTwip(0.2), right: convertInchesToTwip(0.2) },
    border: {
      left: { color: COLORS.primary, style: BorderStyle.THICK, size: 12, space: 8 },
    },
    children: [
      new TextRun({ text: prefix, bold: true, size: 20, font: 'Calibri', color: COLORS.primaryDark }),
      new TextRun({ text, size: 20, font: 'Calibri', color: COLORS.dark }),
    ],
  });
}

// ─── HELPER: CAPTION ─────────────────────────────────────────────────────────
function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 160 },
    children: [
      new TextRun({ text, size: 18, font: 'Calibri', italics: true, color: COLORS.gray }),
    ],
  });
}

// ─── HELPER: TABLE ───────────────────────────────────────────────────────────
function makeTable(headers, rows, { columnWidths = null, captionText = '' } = {}) {
  const totalCols = headers.length;
  const defaultWidth = Math.floor(9000 / totalCols);
  const widths = columnWidths || headers.map(() => defaultWidth);

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) =>
      new TableCell({
        shading: { type: ShadingType.SOLID, color: COLORS.tableHeader, fill: COLORS.tableHeader },
        width: { size: widths[i], type: WidthType.DXA },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: h, bold: true, size: 20, color: COLORS.white, font: 'Calibri' })],
          }),
        ],
      })
    ),
  });

  const dataRows = rows.map((row, rowIdx) =>
    new TableRow({
      children: row.map((cell, colIdx) => {
        const isFirst = colIdx === 0;
        return new TableCell({
          shading: rowIdx % 2 === 1
            ? { type: ShadingType.SOLID, color: COLORS.tableAlt, fill: COLORS.tableAlt }
            : undefined,
          width: { size: widths[colIdx], type: WidthType.DXA },
          margins: { top: 60, bottom: 60, left: 120, right: 120 },
          children: [
            new Paragraph({
              alignment: isFirst ? AlignmentType.LEFT : AlignmentType.CENTER,
              children: [new TextRun({ text: String(cell), size: 20, font: 'Calibri', color: COLORS.dark })],
            }),
          ],
        });
      }),
    })
  );

  const elements = [
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [headerRow, ...dataRows],
    }),
  ];

  if (captionText) {
    elements.push(caption(captionText));
  }

  return elements;
}

// ─── HELPER: CODE / MONO BLOCK ───────────────────────────────────────────────
function codeBlock(lines) {
  return lines.map(line =>
    new Paragraph({
      shading: { type: ShadingType.SOLID, color: 'F8FAFC', fill: 'F8FAFC' },
      spacing: { before: 20, after: 20 },
      indent: { left: convertInchesToTwip(0.3) },
      border: { left: { color: COLORS.accent, style: BorderStyle.SINGLE, size: 8, space: 8 } },
      children: [new TextRun({ text: line || ' ', size: 18, font: 'Courier New', color: '1E293B' })],
    })
  );
}

// ─── HELPER: MERMAID PLACEHOLDER ─────────────────────────────────────────────
function mermaidPlaceholder(title, description) {
  return [
    new Paragraph({
      shading: { type: ShadingType.SOLID, color: 'EFF6FF', fill: 'EFF6FF' },
      spacing: { before: 120, after: 40 },
      border: {
        top: { color: COLORS.accent, style: BorderStyle.SINGLE, size: 6, space: 4 },
        bottom: { color: COLORS.accent, style: BorderStyle.SINGLE, size: 6, space: 4 },
        left: { color: COLORS.accent, style: BorderStyle.SINGLE, size: 6, space: 4 },
        right: { color: COLORS.accent, style: BorderStyle.SINGLE, size: 6, space: 4 },
      },
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: '📊  ', size: 28, font: 'Segoe UI Emoji' }),
        new TextRun({ text: title, bold: true, size: 24, font: 'Calibri', color: COLORS.accent }),
      ],
    }),
    new Paragraph({
      shading: { type: ShadingType.SOLID, color: 'EFF6FF', fill: 'EFF6FF' },
      spacing: { before: 0, after: 120 },
      alignment: AlignmentType.CENTER,
      border: {
        bottom: { color: COLORS.accent, style: BorderStyle.SINGLE, size: 6, space: 4 },
        left: { color: COLORS.accent, style: BorderStyle.SINGLE, size: 6, space: 4 },
        right: { color: COLORS.accent, style: BorderStyle.SINGLE, size: 6, space: 4 },
      },
      children: [
        new TextRun({ text: description, size: 18, font: 'Calibri', italics: true, color: COLORS.gray }),
      ],
    }),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// COVER PAGE
// ═══════════════════════════════════════════════════════════════════════════════
function buildCoverPage() {
  return [
    spacer(800),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 200 },
      children: [new TextRun({ text: '📚', size: 96, font: 'Segoe UI Emoji' })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 160, after: 80 },
      children: [new TextRun({ text: 'MANUAL BOOK', bold: true, size: 56, color: COLORS.primaryDark, font: 'Calibri' })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 80 },
      children: [new TextRun({ text: 'Learning Management System (LMS)', size: 36, color: COLORS.primary, font: 'Calibri', bold: true })],
    }),
    hr(),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 160, after: 80 },
      children: [new TextRun({ text: 'TEKNIK INFORMATIKA', bold: true, size: 32, color: COLORS.dark, font: 'Calibri' })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 240 },
      children: [new TextRun({ text: 'UNIVERSITAS NAHDLATUL ULAMA SUNAN GIRI (UNUGIRI)', bold: true, size: 28, color: COLORS.dark, font: 'Calibri' })],
    }),
    spacer(200),
    ...makeTable(
      ['Atribut', 'Keterangan'],
      [
        ['Nama Sistem', 'Learning Management System (LMS) TI UNUGIRI'],
        ['Platform', 'Mobile (Android & iOS) & Web Browser'],
        ['Teknologi', 'React Native (Expo), Supabase'],
        ['Versi Aplikasi', '1.0.0'],
        ['Tahun', '2026'],
        ['Pengelola', 'Program Studi Teknik Informatika, UNUGIRI'],
      ],
      { columnWidths: [2500, 6500] }
    ),
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// DAFTAR ISI
// ═══════════════════════════════════════════════════════════════════════════════
function buildDaftarIsi() {
  const tocEntries = [
    { label: 'HALAMAN JUDUL', page: 'i', level: 0 },
    { label: 'DAFTAR ISI', page: 'ii', level: 0 },
    { label: 'DAFTAR GAMBAR', page: 'iii', level: 0 },
    { label: 'DAFTAR TABEL', page: 'iv', level: 0 },
    { label: 'BAB 1 — PENDAHULUAN', page: '1', level: 0 },
    { label: '1.1  Latar Belakang', page: '1', level: 1 },
    { label: '1.2  Tujuan Sistem', page: '1', level: 1 },
    { label: '1.3  Ruang Lingkup', page: '2', level: 1 },
    { label: '1.4  Pengguna Sistem', page: '2', level: 1 },
    { label: '1.5  Persyaratan Sistem', page: '2', level: 1 },
    { label: 'BAB 2 — ARSITEKTUR SISTEM', page: '3', level: 0 },
    { label: '2.1  Gambaran Umum Arsitektur', page: '3', level: 1 },
    { label: '2.2  Diagram Arsitektur Sistem', page: '3', level: 1 },
    { label: '2.3  Teknologi yang Digunakan', page: '4', level: 1 },
    { label: '2.4  Struktur Navigasi Aplikasi', page: '4', level: 1 },
    { label: 'BAB 3 — PANDUAN ADMIN', page: '5', level: 0 },
    { label: '3.1  Login sebagai Admin', page: '5', level: 1 },
    { label: '3.2  Dashboard Admin', page: '5', level: 1 },
    { label: '3.3  Pusat Registrasi', page: '6', level: 1 },
    { label: '3.4  Manajemen Kelas', page: '7', level: 1 },
    { label: '3.5  Manajemen Mata Kuliah', page: '7', level: 1 },
    { label: '3.6  Manajemen Jadwal Kuliah', page: '8', level: 1 },
    { label: '3.7  Manajemen Pengguna', page: '8', level: 1 },
    { label: '3.8  Pengumuman', page: '9', level: 1 },
    { label: '3.9  Kelola Banner', page: '9', level: 1 },
    { label: '3.10  Profil Admin', page: '10', level: 1 },
    { label: 'BAB 4 — PANDUAN DOSEN', page: '11', level: 0 },
    { label: '4.1  Login sebagai Dosen', page: '11', level: 1 },
    { label: '4.2  Dashboard Dosen', page: '11', level: 1 },
    { label: '4.3  Sistem Absensi QR Code', page: '12', level: 1 },
    { label: '4.4  Kelola Modul Pembelajaran', page: '13', level: 1 },
    { label: '4.5  Kelola Tugas', page: '14', level: 1 },
    { label: '4.6  Penilaian Mahasiswa', page: '15', level: 1 },
    { label: '4.7  Rekap Absensi', page: '15', level: 1 },
    { label: '4.8  Profil Dosen', page: '16', level: 1 },
    { label: 'BAB 5 — PANDUAN MAHASISWA', page: '17', level: 0 },
    { label: '5.1  Login sebagai Mahasiswa', page: '17', level: 1 },
    { label: '5.2  Dashboard Home', page: '17', level: 1 },
    { label: '5.3  Absensi QR Code', page: '18', level: 1 },
    { label: '5.4  Pengumpulan Tugas', page: '19', level: 1 },
    { label: '5.5  Modul Pembelajaran', page: '20', level: 1 },
    { label: '5.6  Jadwal Kuliah', page: '20', level: 1 },
    { label: '5.7  Histori Nilai & Absensi', page: '21', level: 1 },
    { label: '5.8  Notifikasi & Pengumuman', page: '21', level: 1 },
    { label: '5.9  Profil Mahasiswa', page: '22', level: 1 },
    { label: 'BAB 6 — DIAGRAM FLOWCHART SISTEM', page: '22', level: 0 },
    { label: 'BAB 7 — DIAGRAM DATABASE (ERD)', page: '26', level: 0 },
    { label: 'BAB 8 — KEAMANAN SISTEM', page: '28', level: 0 },
    { label: 'BAB 9 — TROUBLESHOOTING', page: '29', level: 0 },
    { label: 'BAB 10 — MATRIKS FITUR & PENUTUP', page: '31', level: 0 },
  ];

  const rows = tocEntries.map(e => [
    new TableCell({
      width: { size: 7500, type: WidthType.DXA },
      borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
      children: [new Paragraph({
        indent: { left: convertInchesToTwip(e.level * 0.35) },
        children: [new TextRun({
          text: e.label,
          size: e.level === 0 ? 22 : 20,
          bold: e.level === 0,
          font: 'Calibri',
          color: e.level === 0 ? COLORS.primaryDark : COLORS.dark,
        })],
      })],
    }),
    new TableCell({
      width: { size: 1000, type: WidthType.DXA },
      borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
      children: [new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [new TextRun({ text: e.page, size: 20, font: 'Calibri', color: COLORS.gray })],
      })],
    }),
  ]);

  const tocTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(cells => new TableRow({
      children: cells,
    })),
  });

  return [
    h1('DAFTAR ISI', false),
    hr(),
    spacer(120),
    tocTable,
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// DAFTAR GAMBAR & TABEL
// ═══════════════════════════════════════════════════════════════════════════════
function buildDaftarGambar() {
  return [
    h1('DAFTAR GAMBAR', false),
    hr(),
    spacer(80),
    ...makeTable(
      ['No.', 'Judul Gambar', 'Halaman'],
      [
        ['Gambar 2.1', 'Diagram Arsitektur Sistem LMS TI UNUGIRI', '3'],
        ['Gambar 2.2', 'Diagram Navigasi Lengkap Aplikasi', '4'],
        ['Gambar 6.1', 'Flowchart Login & Autentikasi', '22'],
        ['Gambar 6.2', 'Flowchart Absensi QR Code (Dosen & Mahasiswa)', '23'],
        ['Gambar 6.3', 'Flowchart Siklus Tugas', '24'],
        ['Gambar 6.4', 'Flowchart Admin — Setup Akademik', '24'],
        ['Gambar 6.5', 'Flowchart Dosen — Semua Fitur', '25'],
        ['Gambar 6.6', 'Flowchart Mahasiswa — Semua Fitur', '25'],
        ['Gambar 7.1', 'Entity Relationship Diagram (ERD) Database', '26'],
      ],
      { columnWidths: [1500, 6500, 1000] }
    ),
    pageBreak(),
  ];
}

function buildDaftarTabel() {
  return [
    h1('DAFTAR TABEL', false),
    hr(),
    spacer(80),
    ...makeTable(
      ['No.', 'Judul Tabel', 'Halaman'],
      [
        ['Tabel 1.1', 'Persyaratan Perangkat Minimum', '2'],
        ['Tabel 2.1', 'Komponen Teknologi Sistem', '4'],
        ['Tabel 3.1', 'Field Form Pendaftaran Dosen', '6'],
        ['Tabel 3.2', 'Field Form Pendaftaran Mahasiswa', '6'],
        ['Tabel 5.1', 'Keterangan Status Absensi', '18'],
        ['Tabel 5.2', 'Format Pengumpulan Tugas yang Didukung', '19'],
        ['Tabel 7.1', 'Deskripsi Tabel Database', '27'],
        ['Tabel 8.1', 'Kebijakan RLS per Tabel', '28'],
        ['Tabel 10.1', 'Matriks Fitur per Peran Pengguna', '31'],
      ],
      { columnWidths: [1500, 6500, 1000] }
    ),
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// BAB 1 — PENDAHULUAN
// ═══════════════════════════════════════════════════════════════════════════════
function buildBab1() {
  return [
    h1('BAB 1 — PENDAHULUAN'),
    h2('1.1  Latar Belakang'),
    para('Learning Management System (LMS) TI UNUGIRI adalah platform pembelajaran digital yang dirancang khusus untuk Program Studi Teknik Informatika Universitas Nahdlatul Ulama Sunan Giri (UNUGIRI). Sistem ini hadir sebagai solusi digitalisasi proses akademik yang sebelumnya dilakukan secara manual, seperti pencatatan kehadiran menggunakan kertas, distribusi modul fisik, pengumpulan tugas langsung, dan pencatatan nilai secara manual.'),
    para('Dengan memanfaatkan teknologi mobile-first berbasis React Native (Expo) dan backend modern Supabase, LMS TI UNUGIRI mampu beroperasi di perangkat Android, iOS, maupun browser web secara bersamaan tanpa perlu instalasi terpisah untuk setiap platform.'),
    h2('1.2  Tujuan Sistem'),
    para('Sistem LMS TI UNUGIRI dibangun dengan tujuan sebagai berikut:'),
    numbered('Efisiensi Absensi — Menggantikan absensi kertas dengan sistem QR Code yang terverifikasi otomatis dan terekam secara realtime.'),
    numbered('Digitalisasi Materi — Memungkinkan dosen mendistribusikan modul pembelajaran (PDF, Google Drive, YouTube) secara digital kepada mahasiswa.'),
    numbered('Manajemen Tugas — Menyediakan platform pengumpulan tugas digital dengan sistem deadline otomatis dan notifikasi.'),
    numbered('Transparansi Nilai — Memberikan akses langsung kepada mahasiswa untuk memantau nilai tugas dan histori kehadiran.'),
    numbered('Terpusat — Mengintegrasikan seluruh proses akademik dalam satu platform yang dapat diakses kapan saja dan di mana saja.'),
    h2('1.3  Ruang Lingkup'),
    para('Sistem LMS TI UNUGIRI mencakup fitur-fitur berikut:'),
    bullet('Manajemen pengguna (Admin, Dosen, Mahasiswa)'),
    bullet('Manajemen data akademik (Kelas, Mata Kuliah, Jadwal)'),
    bullet('Sistem absensi berbasis QR Code dengan auto-refresh keamanan'),
    bullet('Pengelolaan modul pembelajaran multi-format (PDF, Drive, YouTube)'),
    bullet('Sistem tugas dengan deadline dan multi-kelas'),
    bullet('Penilaian tugas digital dengan feedback'),
    bullet('Rekap absensi per matkul dan kelas'),
    bullet('Pengumuman dan notifikasi realtime'),
    bullet('Manajemen banner halaman utama'),
    bullet('Login biometrik (sidik jari/wajah) untuk perangkat mobile'),
    h2('1.4  Pengguna Sistem'),
    para('Sistem ini dirancang untuk tiga peran pengguna:'),
    spacer(80),
    ...makeTable(
      ['Peran', 'Deskripsi'],
      [
        ['Admin', 'Pengelola sistem: mendaftarkan pengguna, mengatur data akademik, mengirim pengumuman'],
        ['Dosen', 'Pengajar: mengelola absensi, modul, tugas, dan memberikan penilaian'],
        ['Mahasiswa', 'Peserta didik: mengikuti absensi, mengumpulkan tugas, dan memantau nilai'],
      ],
      { columnWidths: [2000, 7000], captionText: 'Tabel — Peran Pengguna Sistem' }
    ),
    spacer(120),
    h2('1.5  Persyaratan Sistem'),
    para('Tabel 1.1 — Persyaratan Perangkat Minimum', { bold: true }),
    spacer(80),
    ...makeTable(
      ['Platform', 'Persyaratan'],
      [
        ['Android', 'Android 8.0 (Oreo) atau lebih baru, RAM ≥ 2 GB, kamera (untuk absensi QR)'],
        ['iOS', 'iOS 13.0 atau lebih baru, iPhone 6s ke atas'],
        ['Web Browser', 'Chrome 90+, Firefox 88+, Safari 14+, Edge 90+'],
        ['Koneksi Internet', 'Minimal 1 Mbps (disarankan 5 Mbps untuk upload file tugas)'],
      ],
      { columnWidths: [2500, 6500], captionText: 'Tabel 1.1 — Persyaratan Perangkat Minimum' }
    ),
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// BAB 2 — ARSITEKTUR SISTEM
// ═══════════════════════════════════════════════════════════════════════════════
function buildBab2() {
  return [
    h1('BAB 2 — ARSITEKTUR SISTEM'),
    h2('2.1  Gambaran Umum Arsitektur'),
    para('LMS TI UNUGIRI menggunakan arsitektur client-server modern di mana aplikasi klien (React Native) berkomunikasi langsung dengan layanan Supabase sebagai backend. Supabase menyediakan empat layanan utama:'),
    bullet('Supabase Auth — Manajemen autentikasi berbasis JWT (JSON Web Token)'),
    bullet('PostgreSQL Database — Penyimpanan data relasional dengan Row Level Security'),
    bullet('Supabase Storage — Penyimpanan file (PDF, gambar profil, banner)'),
    bullet('Supabase Realtime — Sinkronisasi data langsung via WebSocket untuk update daftar hadir dan notifikasi'),
    h2('2.2  Diagram Arsitektur Sistem'),
    para('Gambar 2.1 — Diagram Arsitektur Sistem LMS TI UNUGIRI', { bold: true }),
    spacer(60),
    ...mermaidPlaceholder(
      'Gambar 2.1 — Diagram Arsitektur Sistem',
      'CLIENT (React Native Expo: Admin App, Dosen App, Mahasiswa App, Web Browser)\n→ SUPABASE BACKEND (Auth JWT, PostgreSQL DB, Storage, Realtime WebSocket)\n← Realtime Push Update ke semua klien'
    ),
    spacer(120),
    h2('2.3  Teknologi yang Digunakan'),
    para('Tabel 2.1 — Komponen Teknologi Sistem', { bold: true }),
    spacer(80),
    ...makeTable(
      ['Komponen', 'Teknologi', 'Keterangan'],
      [
        ['Frontend Mobile', 'React Native (Expo SDK)', 'Android & iOS dalam satu codebase'],
        ['Frontend Web', 'React Native Web', 'Browser menggunakan kode yang sama'],
        ['Backend / Database', 'Supabase (PostgreSQL)', 'Database relasional + API otomatis'],
        ['Autentikasi', 'Supabase Auth (JWT)', 'Token aman, disimpan di SecureStore'],
        ['File Storage', 'Supabase Storage', 'PDF tugas, gambar profil, banner'],
        ['Realtime', 'Supabase Realtime (WebSocket)', 'Update daftar hadir tanpa refresh'],
        ['QR Code', 'Custom QR Matrix Generator', 'Dibuat tanpa library eksternal'],
        ['Login Biometrik', 'expo-local-authentication', 'Sidik jari & pengenalan wajah'],
        ['Navigasi', 'React Navigation v6', 'Stack + Bottom Tab Navigator'],
        ['State Management', 'React Context API', 'SupabaseContext untuk sesi global'],
      ],
      { columnWidths: [2200, 2800, 4000], captionText: 'Tabel 2.1 — Komponen Teknologi Sistem' }
    ),
    spacer(120),
    h2('2.4  Struktur Navigasi Aplikasi'),
    para('Gambar 2.2 — Diagram Navigasi Lengkap Aplikasi', { bold: true }),
    spacer(60),
    ...mermaidPlaceholder(
      'Gambar 2.2 — Diagram Navigasi Lengkap Aplikasi',
      'AUTH STACK: Login → ForgotPassword → OtpVerify → NewPassword\n' +
      'MAHASISWA: Home, Modul, Absensi QR, Histori, Profile + Tugas, Jadwal, Notifikasi\n' +
      'DOSEN: Home, Modul, BukaAbsen, Tugas, Profile + Penilaian, RekapAbsensi\n' +
      'ADMIN: Home, Users, Data Hub, Matkul SKS, Profile + Jadwal, Pengumuman, Banner'
    ),
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// BAB 3 — PANDUAN ADMIN
// ═══════════════════════════════════════════════════════════════════════════════
function buildBab3() {
  return [
    h1('BAB 3 — PANDUAN ADMIN'),
    h2('3.1  Login sebagai Admin'),
    numbered('Buka aplikasi LMS TI UNUGIRI di perangkat mobile atau browser.'),
    numbered('Pada halaman Login, masukkan Email dan Password akun admin.'),
    numbered('Tekan tombol Masuk.'),
    numbered('Jika berhasil, sistem akan mengarahkan ke Dashboard Admin secara otomatis.'),
    numbered('Jika gagal, pesan kesalahan akan ditampilkan. Periksa kembali email dan password.'),
    spacer(80),
    noteBox('Akun admin hanya dapat dibuat langsung melalui Supabase Dashboard oleh pengelola sistem, bukan melalui aplikasi.'),
    h3('Lupa Password Admin'),
    numbered('Pada halaman Login, tekan tautan Lupa Password?'),
    numbered('Masukkan email admin yang terdaftar.'),
    numbered('Cek kotak masuk email — masukkan kode OTP yang diterima.'),
    numbered('Masukkan password baru, konfirmasi, lalu tekan Simpan.'),
    h2('3.2  Dashboard Admin'),
    para('Setelah login, admin melihat Dashboard berisi statistik ringkas sistem:'),
    bullet('Total Mahasiswa — jumlah mahasiswa yang terdaftar'),
    bullet('Total Dosen — jumlah dosen aktif'),
    bullet('Total Kelas — jumlah kelas yang ada'),
    bullet('Total Mata Kuliah — jumlah matkul di semua semester'),
    spacer(80),
    ...makeTable(
      ['Tab', 'Ikon', 'Fungsi'],
      [
        ['Home', '🏠', 'Dashboard & menu cepat'],
        ['Users', '👥', 'Manajemen dosen & mahasiswa'],
        ['Data Hub', '📊', 'Pusat registrasi baru'],
        ['Matkul SKS', '📚', 'Kelola mata kuliah'],
        ['Profile', '👤', 'Profil & logout'],
      ],
      { columnWidths: [2000, 1000, 6000], captionText: 'Tab Bottom Navigation Admin' }
    ),
    h2('3.3  Pusat Registrasi'),
    para('Pusat Registrasi adalah fitur utama admin untuk mendaftarkan pengguna baru ke sistem.'),
    h3('3.3.1  Mendaftarkan Dosen Baru'),
    numbered('Dari Dashboard atau tab Data Hub, pilih Tambah Dosen.'),
    numbered('Isi formulir berikut:'),
    spacer(80),
    ...makeTable(
      ['Field', 'Keterangan', 'Wajib'],
      [
        ['Nama Lengkap', 'Nama dosen sesuai SK', '✅'],
        ['NIDN', 'Nomor Induk Dosen Nasional', '✅'],
        ['Email', 'Email untuk login', '✅'],
        ['Password', 'Password awal (dosen bisa ganti nanti)', '✅'],
        ['Kelas yang Diampu', 'Pilih satu atau lebih kelas', '✅'],
        ['Mata Kuliah yang Diampu', 'Pilih satu atau lebih matkul', '✅'],
      ],
      { columnWidths: [2500, 5000, 1500], captionText: 'Tabel 3.1 — Field Form Pendaftaran Dosen' }
    ),
    spacer(80),
    numbered('Tekan Simpan. Sistem akan membuat akun di Supabase Auth dan menyimpan profil di database secara bersamaan.'),
    h3('3.3.2  Mendaftarkan Mahasiswa Baru'),
    numbered('Dari Dashboard atau tab Data Hub, pilih Tambah Mahasiswa.'),
    numbered('Isi formulir berikut:'),
    spacer(80),
    ...makeTable(
      ['Field', 'Keterangan', 'Wajib'],
      [
        ['Nama Lengkap', 'Nama mahasiswa', '✅'],
        ['NIM', 'Nomor Induk Mahasiswa', '✅'],
        ['Email', 'Email untuk login', '✅'],
        ['Password', 'Password awal', '✅'],
        ['Kelas', 'Pilih satu kelas', '✅'],
      ],
      { columnWidths: [2500, 5000, 1500], captionText: 'Tabel 3.2 — Field Form Pendaftaran Mahasiswa' }
    ),
    spacer(80),
    numbered('Tekan Simpan. Akun mahasiswa langsung aktif.'),
    h3('3.3.3  Menambah Mata Kuliah Baru'),
    numbered('Pilih tab Matkul SKS atau masuk ke Tambah Matkul dari Data Hub.'),
    numbered('Isi: Kode Matkul, Nama Matkul, Jumlah SKS, dan Semester.'),
    numbered('Tekan Simpan.'),
  ];
}

function buildBab3Cont() {
  return [
    h2('3.4  Manajemen Kelas'),
    numbered('Dari Dashboard Admin, pilih menu Kelola Kelas.'),
    numbered('Tampilan daftar kelas akan muncul beserta semester dan jumlah mahasiswa.'),
    h3('Menambah Kelas Baru'),
    numbered('Tekan tombol + Tambah Kelas.'),
    numbered('Isi Nama Kelas (contoh: "TI-2A") dan Semester (1-8).'),
    numbered('Tekan Simpan.'),
    h3('Mengedit Kelas'),
    numbered('Tekan ikon ✏️ di baris kelas yang ingin diedit.'),
    numbered('Ubah nama atau semester.'),
    numbered('Tekan Simpan Perubahan.'),
    h3('Menghapus Kelas'),
    numbered('Tekan ikon 🗑️ di baris kelas yang ingin dihapus.'),
    numbered('Konfirmasi pada dialog yang muncul.'),
    numbered('Kelas akan dihapus beserta relasi jadwal.'),
    noteBox('Hapus kelas hanya jika tidak ada mahasiswa aktif di kelas tersebut.', 'warning'),
    h2('3.5  Manajemen Mata Kuliah'),
    numbered('Buka tab Matkul SKS dari bottom navigation.'),
    numbered('Daftar seluruh mata kuliah ditampilkan dengan kode, nama, SKS, dan semester.'),
    h3('Menambah Mata Kuliah'),
    numbered('Tekan + Tambah Matkul.'),
    numbered('Isi: Kode (contoh: "IF301"), Nama, SKS (1-6), Semester.'),
    numbered('Tekan Simpan.'),
    para('Untuk mengedit dan hapus, gunakan ikon ✏️ dan 🗑️ pada baris matkul. Penghapusan akan memunculkan dialog konfirmasi.'),
    h2('3.6  Manajemen Jadwal Kuliah'),
    numbered('Dari Dashboard Admin, pilih menu Kelola Jadwal.'),
    numbered('Jadwal ditampilkan per kelas dan per hari (Senin-Sabtu).'),
    h3('Menambah Jadwal Baru'),
    numbered('Tekan + Tambah Jadwal.'),
    numbered('Pilih: Mata Kuliah, Dosen pengampu, Kelas, Hari (Senin hingga Sabtu), Jam Mulai & Jam Selesai, dan Ruangan.'),
    numbered('Tekan Simpan Jadwal.'),
    h3('Melihat Jadwal per Kelas'),
    numbered('Gunakan filter kelas di bagian atas layar.'),
    numbered('Jadwal akan otomatis difilter sesuai kelas yang dipilih.'),
    h2('3.7  Manajemen Pengguna'),
    para('Admin dapat melihat, mengedit, dan menghapus akun dosen maupun mahasiswa.'),
    numbered('Buka tab Users dari bottom navigation.'),
    numbered('Terdapat dua tab: Dosen dan Mahasiswa.'),
    h3('Melihat Data Pengguna'),
    para('Ketuk salah satu kartu pengguna untuk melihat detail lengkap.'),
    h3('Mengedit Data Pengguna'),
    numbered('Tekan ikon ✏️ pada kartu pengguna.'),
    numbered('Edit data yang diperlukan (nama, NIM/NIDN, kelas, matkul untuk dosen).'),
    numbered('Tekan Simpan.'),
    h3('Menghapus Akun Pengguna'),
    numbered('Tekan ikon 🗑️ pada kartu pengguna.'),
    numbered('Muncul dialog konfirmasi — tekan Hapus untuk melanjutkan.'),
    numbered('Akun akan dihapus dari Supabase Auth dan database secara bersamaan.'),
    noteBox('Penghapusan akun bersifat permanen dan tidak dapat dibatalkan.', 'error'),
    h2('3.8  Pengumuman'),
    para('Fitur ini memungkinkan admin mengirim informasi penting kepada mahasiswa.'),
    h3('Membuat Pengumuman Baru'),
    numbered('Dari Dashboard, pilih menu Pengumuman.'),
    numbered('Tekan tombol + Buat Pengumuman.'),
    numbered('Isi Judul Pengumuman, Isi/Konten teks lengkap, dan Target Penerima (Semua Mahasiswa atau kelas tertentu).'),
    numbered('Tekan Kirim. Notifikasi badge akan muncul di home mahasiswa.'),
    para('Edit dan hapus pengumuman menggunakan ikon ✏️ dan 🗑️ di setiap baris.'),
    h2('3.9  Kelola Banner'),
    para('Banner adalah gambar promosi/informasi yang tampil di halaman utama mahasiswa.'),
    numbered('Dari Dashboard, pilih menu Kelola Banner.'),
    numbered('Tekan + Tambah Banner.'),
    numbered('Isi judul banner, pilih gambar dari perangkat.'),
    numbered('Atur Urutan tampil (angka kecil = tampil lebih dulu).'),
    numbered('Aktifkan toggle Aktif agar banner tampil.'),
    numbered('Tekan Simpan.'),
    h2('3.10  Profil Admin'),
    numbered('Buka tab Profile dari bottom navigation.'),
    para('Tersedia opsi: Edit Nama, Ganti Password (masukkan password lama lalu password baru), Ganti Foto Profil (pilih gambar dari galeri), dan Keluar Akun.'),
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// BAB 4 — PANDUAN DOSEN
// ═══════════════════════════════════════════════════════════════════════════════
function buildBab4() {
  return [
    h1('BAB 4 — PANDUAN DOSEN'),
    h2('4.1  Login sebagai Dosen'),
    numbered('Buka aplikasi LMS TI UNUGIRI.'),
    numbered('Masukkan Email dan Password yang telah diberikan admin.'),
    numbered('Tekan Masuk.'),
    numbered('Sistem mengarahkan ke Dashboard Dosen.'),
    h3('Login Biometrik (Mobile)'),
    para('Untuk kemudahan login berikutnya di perangkat mobile:'),
    numbered('Setelah login pertama, buka Profile → Aktifkan Login Biometrik.'),
    numbered('Verifikasi identitas dengan sidik jari atau wajah.'),
    numbered('Mulai sekarang, tekan Login dengan Biometrik di halaman login untuk masuk tanpa mengetik password.'),
    noteBox('Login biometrik hanya tersedia di perangkat mobile (Android & iOS), tidak di browser web.'),
    h2('4.2  Dashboard Dosen'),
    para('Dashboard dosen menampilkan statistik real-time:'),
    bullet('Jumlah Mahasiswa — total mahasiswa di semua kelas yang diampu'),
    bullet('Jumlah Kelas — kelas yang diampu dosen'),
    bullet('Jumlah Modul — modul yang sudah diupload'),
    bullet('Jumlah Matkul — mata kuliah yang dipegang'),
    spacer(80),
    ...makeTable(
      ['Tab', 'Fungsi'],
      [
        ['🏠 Home', 'Dashboard & akses cepat ke semua fitur'],
        ['📚 Modul', 'Kelola materi pembelajaran'],
        ['📷 Buka Absen', 'Sistem absensi QR Code'],
        ['📝 Tugas', 'Kelola tugas & penilaian'],
        ['👤 Profile', 'Profil & pengaturan akun'],
      ],
      { columnWidths: [2000, 7000], captionText: 'Tab Bottom Navigation Dosen' }
    ),
    h2('4.3  Sistem Absensi QR Code'),
    para('Ini adalah fitur inti dosen untuk mencatat kehadiran mahasiswa secara digital.'),
    h3('4.3.1  Membuka Sesi Absensi'),
    numbered('Tekan tab 📷 Buka Absen di bottom navigation.'),
    numbered('Pilih Mata Kuliah dari daftar matkul yang diampu.'),
    numbered('Pilih Kelas yang akan diabsen.'),
    numbered('Jika belum ada sesi aktif, tekan tombol Buka Sesi Absensi.'),
    numbered('Sistem akan men-generate QR Code unik secara otomatis.'),
    numbered('QR Code ditampilkan di layar beserta timer countdown.'),
    h3('4.3.2  Memantau Daftar Hadir'),
    bullet('Di bawah QR Code, tersedia daftar hadir realtime.'),
    bullet('Setiap mahasiswa yang berhasil scan akan langsung muncul di daftar dengan status HADIR ✅.'),
    bullet('Tidak perlu me-refresh layar — data update otomatis.'),
    h3('4.3.3  Auto-Refresh QR (Keamanan)'),
    bullet('QR Code otomatis diperbarui setiap 5 menit untuk mencegah kecurangan.'),
    bullet('Token QR lama langsung tidak valid begitu token baru digenerate.'),
    h3('4.3.4  Input Izin / Sakit Manual'),
    para('Untuk mahasiswa yang tidak bisa hadir fisik namun memiliki keterangan:'),
    numbered('Di layar absensi, ketuk nama mahasiswa yang belum hadir.'),
    numbered('Pilih status: Izin atau Sakit.'),
    numbered('Status langsung tersimpan.'),
    h3('4.3.5  Menutup Sesi Absensi'),
    numbered('Tekan tombol Tutup Sesi & Rekap Alfa di bawah daftar hadir.'),
    numbered('Muncul dialog konfirmasi. Tekan Tutup Sesi.'),
    numbered('Sistem otomatis menandai mahasiswa yang tidak punya status apapun sebagai ALFA ❌.'),
    numbered('Rekap jumlah mahasiswa yang ditandai ALFA ditampilkan.'),
    noteBox('Pastikan semua status sudah benar sebelum menutup sesi karena tidak bisa dibuka ulang.', 'error'),
    h2('4.4  Kelola Modul Pembelajaran'),
    h3('4.4.1  Menambah Modul Baru'),
    numbered('Tekan tab 📚 Modul di bottom navigation.'),
    numbered('Tekan tombol + Tambah Modul.'),
    numbered('Isi judul modul dan pilih Mata Kuliah yang relevan.'),
    numbered('Pilih tipe konten:'),
    spacer(80),
    ...makeTable(
      ['Tipe', 'Cara Upload', 'Keterangan'],
      [
        ['PDF', 'Pilih file dari perangkat', 'File disimpan di Supabase Storage'],
        ['Link Google Drive', 'Paste URL Google Drive', 'Mahasiswa diarahkan ke browser'],
        ['Link YouTube', 'Paste URL YouTube', 'Mahasiswa diarahkan ke YouTube'],
      ],
      { columnWidths: [2000, 3000, 4000], captionText: 'Tipe Konten Modul' }
    ),
    spacer(80),
    numbered('Tambahkan deskripsi modul (opsional).'),
    numbered('Tekan Simpan. Modul langsung dapat diakses mahasiswa.'),
    para('Untuk edit dan hapus modul, gunakan ikon ✏️ dan 🗑️ pada daftar modul.'),
    h2('4.5  Kelola Tugas'),
    h3('4.5.1  Membuat Tugas Baru'),
    numbered('Buka tab 📝 Tugas dari bottom navigation.'),
    numbered('Tekan + Buat Tugas Baru.'),
    numbered('Pilih Mata Kuliah.'),
    numbered('Pilih Kelas — bisa memilih lebih dari satu kelas (multi-select).'),
    numbered('Isi Judul Tugas dan Deskripsi (instruksi tugas).'),
    numbered('Atur Deadline: pilih tanggal dan jam batas pengumpulan.'),
    numbered('Tekan Kirim ke Kelas Terpilih.'),
    noteBox('Gunakan fitur multi-kelas saat membuat tugas yang sama untuk beberapa kelas paralel (contoh: TI-2A, TI-2B, TI-2C).'),
    h3('4.5.2  Melihat Pengumpulan Tugas'),
    para('Dari daftar tugas, tekan pada nama tugas atau ikon 👁️. Tampilan berisi daftar mahasiswa beserta status pengumpulan:'),
    bullet('✅ Sudah Kumpul — tersedia tombol buka file/link'),
    bullet('⏳ Belum Kumpul — belum ada pengumpulan'),
    bullet('❌ Terlambat — belum kumpul & deadline sudah lewat'),
    h2('4.6  Penilaian Mahasiswa'),
    numbered('Dari Dashboard atau tab Tugas, buka menu Penilaian.'),
    numbered('Pilih Kelas yang ingin dinilai.'),
    numbered('Pilih Tugas dari dropdown.'),
    numbered('Ketuk baris mahasiswa yang ingin dinilai.'),
    numbered('Tekan tombol Buka File atau Buka Link untuk memeriksa hasil kerja.'),
    numbered('Isi Nilai (angka 0-100) dan Feedback/Komentar (opsional).'),
    numbered('Tekan Simpan Nilai. Nilai langsung muncul di histori mahasiswa.'),
    noteBox('Nilai bisa diedit ulang jika ada kesalahan input — tekan kembali baris mahasiswa dan ubah nilainya.'),
    h2('4.7  Rekap Absensi'),
    numbered('Dari Dashboard Dosen, pilih Rekap Absensi.'),
    numbered('Pilih Mata Kuliah dan Kelas.'),
    numbered('Pilih rentang tanggal (dari tanggal — sampai tanggal).'),
    numbered('Tekan Tampilkan Rekap.'),
    spacer(80),
    ...makeTable(
      ['Kolom', 'Keterangan'],
      [
        ['Nama', 'Nama lengkap mahasiswa'],
        ['Hadir (H)', 'Jumlah pertemuan hadir'],
        ['Izin (I)', 'Jumlah pertemuan izin'],
        ['Sakit (S)', 'Jumlah pertemuan sakit'],
        ['Alfa (A)', 'Jumlah pertemuan alfa/tidak hadir'],
        ['% Hadir', 'Persentase kehadiran dari total pertemuan'],
      ],
      { columnWidths: [2000, 7000], captionText: 'Kolom Rekap Absensi' }
    ),
    h2('4.8  Profil Dosen'),
    para('Buka tab 👤 Profile. Tersedia opsi: Edit Nama, Ganti Password, Ganti Foto Profil, Aktifkan Login Biometrik (khusus perangkat mobile), dan Keluar Akun.'),
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// BAB 5 — PANDUAN MAHASISWA
// ═══════════════════════════════════════════════════════════════════════════════
function buildBab5() {
  return [
    h1('BAB 5 — PANDUAN MAHASISWA'),
    h2('5.1  Login sebagai Mahasiswa'),
    numbered('Buka aplikasi LMS TI UNUGIRI di smartphone atau browser.'),
    numbered('Masukkan Email dan Password yang diberikan admin.'),
    numbered('Tekan Masuk.'),
    numbered('Sistem mengarahkan ke Dashboard Home mahasiswa.'),
    h3('Lupa Password'),
    numbered('Tekan Lupa Password? di halaman login.'),
    numbered('Masukkan email yang terdaftar.'),
    numbered('Cek email — masukkan kode OTP 6 digit yang diterima.'),
    numbered('Buat password baru dan konfirmasi. Tekan Simpan.'),
    h2('5.2  Dashboard Home'),
    para('Dashboard home adalah halaman utama mahasiswa yang menampilkan:'),
    bullet('Banner Informasi — gambar pengumuman/info dari admin (geser kiri-kanan)'),
    bullet('Tugas Aktif — maksimal 3 tugas terdekat yang belum melewati deadline'),
    bullet('Badge Notifikasi 🔔 — jumlah pengumuman yang belum dibaca'),
    bullet('Badge Tugas Baru — jumlah tugas baru yang belum dilihat'),
    spacer(80),
    ...makeTable(
      ['Ikon', 'Label', 'Fungsi'],
      [
        ['📷', 'Absensi/Izin', 'Scan QR atau input kode absensi'],
        ['📝', 'Tugas', 'Lihat & kumpulkan tugas'],
        ['📚', 'Modul', 'Akses materi pembelajaran'],
        ['🗓️', 'Jadwal', 'Jadwal kuliah mingguan'],
      ],
      { columnWidths: [800, 2000, 6200], captionText: 'Menu Ikon Cepat di Dashboard Home' }
    ),
    h2('5.3  Absensi QR Code'),
    h3('5.3.1  Cara Absensi di Perangkat Mobile (Android/iOS)'),
    numbered('Tekan ikon 📷 Absensi di home atau bottom tab.'),
    numbered('Izinkan aplikasi mengakses kamera jika diminta.'),
    numbered('Arahkan kamera ke QR Code yang ditampilkan dosen di layar.'),
    numbered('Tunggu beberapa detik hingga QR terdeteksi.'),
    numbered('Jika berhasil, muncul konfirmasi "Absensi Berhasil ✅".'),
    h3('5.3.2  Cara Absensi di Browser Web'),
    para('Karena browser tidak dapat scan QR Code dari kamera, gunakan kode manual:'),
    numbered('Buka halaman absensi dari menu.'),
    numbered('Pilih tab Input Kode Manual.'),
    numbered('Lihat kode 4 digit yang tertera di bawah QR Code dosen.'),
    numbered('Ketik kode tersebut di kolom yang tersedia.'),
    numbered('Tekan Kirim. Muncul konfirmasi keberhasilan absensi.'),
    h3('5.3.3  Status Absensi'),
    spacer(80),
    ...makeTable(
      ['Status', 'Simbol', 'Keterangan'],
      [
        ['Hadir', '✅ H', 'Mahasiswa berhasil scan QR dalam waktu aktif'],
        ['Izin', '📋 I', 'Dosen menandai mahasiswa izin secara manual'],
        ['Sakit', '🏥 S', 'Dosen menandai mahasiswa sakit secara manual'],
        ['Alfa', '❌ A', 'Tidak hadir & tidak ada keterangan saat sesi ditutup'],
      ],
      { columnWidths: [1500, 1200, 6300], captionText: 'Tabel 5.1 — Keterangan Status Absensi' }
    ),
    spacer(80),
    h3('5.3.4  Pesan Error Absensi'),
    ...makeTable(
      ['Pesan Error', 'Penyebab', 'Solusi'],
      [
        ['QR Tidak Valid / Expired', 'QR sudah di-refresh dosen', 'Minta dosen tampilkan QR baru'],
        ['Sudah Absen Hari Ini', 'Mahasiswa sudah scan sebelumnya', 'Tidak perlu absen lagi'],
        ['Sesi Belum Dibuka', 'Dosen belum membuka sesi', 'Tunggu dosen membuka sesi'],
      ],
      { columnWidths: [2800, 3000, 3200], captionText: 'Tabel Pesan Error Absensi' }
    ),
    h2('5.4  Pengumpulan Tugas'),
    h3('5.4.1  Melihat Daftar Tugas'),
    numbered('Tekan ikon 📝 Tugas di home atau bottom navigation.'),
    numbered('Semua tugas dari semua matkul ditampilkan.'),
    spacer(80),
    ...makeTable(
      ['Badge', 'Warna', 'Arti'],
      [
        ['UPLOAD TUGAS', 'Hijau', 'Belum dikumpulkan, deadline masih aktif'],
        ['TERKIRIM ✅', 'Hijau Gelap', 'Sudah berhasil dikumpulkan'],
        ['TERLAMBAT ❌', 'Merah', 'Deadline sudah lewat, tidak bisa upload'],
      ],
      { columnWidths: [2500, 1500, 5000], captionText: 'Status Badge Tugas' }
    ),
    h3('5.4.2  Mengumpulkan Tugas'),
    numbered('Tekan tombol UPLOAD TUGAS (hanya aktif sebelum deadline).'),
    numbered('Pilih format pengumpulan:'),
    spacer(80),
    ...makeTable(
      ['Tipe', 'Cara', 'Keterangan'],
      [
        ['PDF', 'Pilih file .pdf dari perangkat', 'File diupload ke server (maks. ~20MB)'],
        ['Google Drive', 'Paste link Google Drive', 'Pastikan link dapat diakses publik'],
        ['YouTube', 'Paste link YouTube', 'Untuk tugas video presentasi'],
      ],
      { columnWidths: [1500, 3000, 4500], captionText: 'Tabel 5.2 — Format Pengumpulan Tugas yang Didukung' }
    ),
    spacer(80),
    numbered('Setelah memilih file atau link, tambahkan catatan (opsional).'),
    numbered('Tekan Kirim Tugas. Status berubah menjadi badge TERKIRIM ✅.'),
    noteBox('Setelah mengumpulkan, file tidak dapat diganti. Pastikan file sudah benar sebelum mengirim.', 'warning'),
    h3('5.4.3  Melihat Nilai Tugas'),
    para('Setelah dosen memberikan nilai:'),
    numbered('Buka tab 📊 Histori → pilih tab Nilai Tugas.'),
    numbered('Setiap tugas yang sudah dinilai menampilkan nilai angka (0-100), nilai huruf (A/B/C/D/E), feedback, dan tanggal penilaian.'),
    spacer(80),
    ...makeTable(
      ['Nilai Angka', 'Nilai Huruf'],
      [['85 – 100', 'A'], ['70 – 84', 'B'], ['60 – 69', 'C'], ['50 – 59', 'D'], ['0 – 49', 'E']],
      { columnWidths: [4500, 4500], captionText: 'Konversi Nilai Angka ke Huruf' }
    ),
    h2('5.5  Modul Pembelajaran'),
    numbered('Buka tab 📚 Modul dari bottom navigation atau ikon di home.'),
    numbered('Modul dikelompokkan per Mata Kuliah.'),
    numbered('Tekan nama matkul untuk melihat daftar modul di dalamnya.'),
    spacer(80),
    ...makeTable(
      ['Tipe Modul', 'Aksi'],
      [
        ['PDF', 'Terbuka di PDF viewer dalam aplikasi'],
        ['Google Drive', 'Diarahkan ke browser/aplikasi Google Drive'],
        ['YouTube', 'Diarahkan ke aplikasi YouTube'],
      ],
      { columnWidths: [3000, 6000], captionText: 'Cara Membuka Modul' }
    ),
    h2('5.6  Jadwal Kuliah'),
    numbered('Tekan ikon 🗓️ Jadwal di home.'),
    numbered('Jadwal ditampilkan per hari (Senin hingga Sabtu).'),
    numbered('Setiap slot jadwal menampilkan: Nama Mata Kuliah, Nama Dosen, Jam Mulai–Selesai, Ruangan, dan Jumlah SKS.'),
    noteBox('Jadwal bersifat statis — ditampilkan sesuai data yang diinput admin. Jika ada perubahan jadwal mendadak, konfirmasi ke dosen atau admin.'),
    h2('5.7  Histori Nilai & Absensi'),
    h3('Tab Absensi'),
    numbered('Buka tab 📊 Histori → pilih Absensi.'),
    numbered('Lihat riwayat kehadiran per sesi: tanggal, nama mata kuliah, dan status (H/I/S/A).'),
    numbered('Di bagian atas terdapat ringkasan: total sesi, jumlah H/I/S/A, dan persentase kehadiran.'),
    h3('Tab Nilai Tugas'),
    numbered('Pilih tab Nilai Tugas di halaman Histori.'),
    numbered('Tampil semua tugas yang sudah dinilai dengan detail nilai, huruf, dan feedback dosen.'),
    h2('5.8  Notifikasi & Pengumuman'),
    numbered('Tekan ikon 🔔 di pojok kanan atas halaman home.'),
    numbered('Daftar pengumuman dari admin ditampilkan (terbaru di atas).'),
    numbered('Tekan pengumuman untuk membaca isi lengkapnya.'),
    numbered('Badge notifikasi akan hilang setelah semua dibaca.'),
    h2('5.9  Profil Mahasiswa'),
    numbered('Buka tab 👤 Profile.'),
    para('Tersedia opsi: Edit Nama, Ganti Password, Ganti Foto Profil, Aktifkan Login Biometrik (mobile only), dan Keluar Akun.'),
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// BAB 6 — DIAGRAM FLOWCHART
// ═══════════════════════════════════════════════════════════════════════════════
function buildBab6() {
  return [
    h1('BAB 6 — DIAGRAM FLOWCHART SISTEM'),
    para('Bab ini menyajikan semua diagram flowchart sistem LMS TI UNUGIRI. Diagram-diagram ini menggambarkan alur kerja lengkap setiap aktor dalam sistem. Untuk melihat diagram interaktif, buka file Diagram_Mermaid_LMS_TI_UNUGIRI.md dengan Mermaid Live Editor di https://mermaid.live'),
    h2('6.1  Flowchart Login & Autentikasi'),
    para('Gambar 6.1 — Alur Login dan Reset Password', { bold: true }),
    spacer(60),
    ...mermaidPlaceholder(
      'Gambar 6.1 — Flowchart Login & Autentikasi',
      'Buka Aplikasi → Cek Session Token → Halaman Login → Input Email+Password\n→ Supabase Auth Validasi → Fetch Profil → Redirect Dashboard (Admin/Dosen/Mahasiswa)\n→ Lupa Password: Input Email → OTP → Set Password Baru'
    ),
    h2('6.2  Flowchart Absensi QR Code'),
    para('Gambar 6.2 — Alur Absensi QR Code (Dosen & Mahasiswa)', { bold: true }),
    spacer(60),
    ...mermaidPlaceholder(
      'Gambar 6.2 — Flowchart Absensi QR Code',
      'SISI DOSEN: Pilih Matkul & Kelas → Buka Sesi → Generate QR Token → Tampilkan QR\n→ QR Auto-Refresh 5 Menit → Realtime Daftar Hadir → Input Manual Izin/Sakit → Tutup Sesi → ALFA otomatis\n\nSISI MAHASISWA: Mobile=Scan Kamera | Web=Input 4 Digit → Validasi Token\n→ Cek Sudah Absen? → Status HADIR Tersimpan'
    ),
    h2('6.3  Flowchart Siklus Tugas'),
    para('Gambar 6.3 — Alur Lengkap Siklus Tugas (Buat → Kumpul → Nilai)', { bold: true }),
    spacer(60),
    ...mermaidPlaceholder(
      'Gambar 6.3 — Flowchart Siklus Tugas',
      'DOSEN BUAT: Pilih Matkul → Multi-Kelas → Judul & Deskripsi → Set Deadline → Kirim ke Kelas\n\nMAHASISWA KUMPUL: Lihat Status → Upload PDF/Drive/YouTube → Kirim → TERKIRIM\n                    atau Deadline Lewat → TERLAMBAT\n\nDOSEN NILAI: Filter Kelas → Pilih Tugas → Buka File/Link → Input Nilai 0-100 → Simpan Nilai+Feedback'
    ),
    h2('6.4  Flowchart Admin — Setup Akademik'),
    para('Gambar 6.4 — Alur Admin Mengelola Sistem', { bold: true }),
    spacer(60),
    ...mermaidPlaceholder(
      'Gambar 6.4 — Flowchart Admin Setup Akademik',
      'Admin Login → Dashboard → Menu:\n· Pusat Registrasi: Tambah Dosen, Mahasiswa, Matkul\n· Kelola Kelas: CRUD Kelas\n· Kelola Jadwal: Pilih Matkul+Dosen+Kelas+Hari+Jam\n· Pengumuman: Judul+Isi+Target Kelas/Semua\n· Banner: Upload Gambar+Urutan+Status Aktif\n· Manajemen User: Lihat/Edit/Hapus Dosen & Mahasiswa\n→ Semua tersimpan ke Supabase Database'
    ),
    h2('6.5  Flowchart Dosen — Semua Fitur'),
    para('Gambar 6.5 — Alur Lengkap Dosen', { bold: true }),
    spacer(60),
    ...mermaidPlaceholder(
      'Gambar 6.5 — Flowchart Dosen Semua Fitur',
      'Login Dosen → Dashboard (Statistik: Mahasiswa/Kelas/Modul/Matkul)\n→ Akses Cepat:\n  · Buka Absensi: Pilih Matkul & Kelas → Generate QR → Daftar Hadir Realtime → Tutup Sesi\n  · Rekap Absensi: Filter Matkul+Kelas+Tanggal → Rekap H/I/S/A\n  · Penilaian: Filter Kelas → Pilih Tugas → Buka File → Input Nilai+Feedback\n  · Kelola Modul: Upload/Edit/Hapus PDF/Drive/YouTube\n  · Kelola Tugas: Buat/Edit/Hapus Tugas Multi-Kelas+Deadline'
    ),
    h2('6.6  Flowchart Mahasiswa — Semua Fitur'),
    para('Gambar 6.6 — Alur Lengkap Mahasiswa', { bold: true }),
    spacer(60),
    ...mermaidPlaceholder(
      'Gambar 6.6 — Flowchart Mahasiswa Semua Fitur',
      'Login Mahasiswa → Dashboard Home (Banner, Tugas Aktif, Badge Notifikasi)\n→ Menu:\n  · Absensi: Mobile=Scan QR | Web=Input Kode → Status HADIR\n  · Tugas: Lihat Status → Upload PDF/Drive/YouTube (sebelum deadline)\n  · Modul: Daftar per Matkul → Buka PDF/Drive/YouTube\n  · Jadwal: Senin-Sabtu: Matkul, Dosen, Jam, Ruangan\n→ Bottom Tab: Histori (Absensi H/I/S/A, Nilai+Huruf+Feedback) | Profile'
    ),
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// BAB 7 — ERD
// ═══════════════════════════════════════════════════════════════════════════════
function buildBab7() {
  return [
    h1('BAB 7 — DIAGRAM DATABASE (ERD)'),
    h2('7.1  Entity Relationship Diagram'),
    para('Gambar 7.1 — ERD Database LMS TI UNUGIRI', { bold: true }),
    spacer(60),
    ...mermaidPlaceholder(
      'Gambar 7.1 — Entity Relationship Diagram (ERD)',
      'Entitas Utama (11 tabel):\nprofiles, kelas, matkul, jadwal, absensi_sesi, absensi,\nmodul, tugas, pengumpulan_tugas, pengumuman, banner\n\nRelasi Utama:\nprofiles(dosen) ──── jadwal ──── matkul, kelas\nprofiles(mhs) ──── absensi ──── absensi_sesi\nabsensi_sesi ──── jadwal\ntugas ──── matkul, kelas\npengumpulan_tugas ──── tugas, profiles(mhs)'
    ),
    h2('7.2  Penjelasan Tabel Database'),
    para('Tabel 7.1 — Deskripsi Tabel Database', { bold: true }),
    spacer(80),
    ...makeTable(
      ['Tabel', 'Fungsi', 'Kolom Kunci'],
      [
        ['profiles', 'Data semua pengguna (admin, dosen, mahasiswa)', 'id, role, kelas_id'],
        ['kelas', 'Data kelas perkuliahan', 'id, nama, semester'],
        ['matkul', 'Data mata kuliah dengan SKS', 'id, kode, nama, sks'],
        ['jadwal', 'Jadwal kuliah per kelas dan hari', 'matkul_id, dosen_id, kelas_id, hari'],
        ['absensi_sesi', 'Sesi absensi aktif dengan QR token dan expiry', 'qr_token, qr_expires_at, is_open'],
        ['absensi', 'Record kehadiran individual per sesi', 'sesi_id, mahasiswa_id, status'],
        ['modul', 'Materi pembelajaran (PDF/Link/YouTube)', 'matkul_id, tipe, file_url, link_url'],
        ['tugas', 'Tugas dengan deadline', 'kelas_id, tenggat_waktu, dilihat_oleh'],
        ['pengumpulan_tugas', 'Hasil pengumpulan dan penilaian mahasiswa', 'tugas_id, mahasiswa_id, nilai_tugas, feedback'],
        ['pengumuman', 'Pengumuman dari admin', 'judul, isi, target, kelas_id'],
        ['banner', 'Banner gambar di halaman home', 'gambar_url, urutan, aktif'],
      ],
      { columnWidths: [2000, 4000, 3000], captionText: 'Tabel 7.1 — Deskripsi Tabel Database' }
    ),
    spacer(120),
    h3('Catatan Penting Database'),
    bullet('Row Level Security (RLS): Semua tabel dilindungi kebijakan keamanan tingkat baris. Mahasiswa hanya dapat membaca data kelasnya sendiri.'),
    bullet('UUID sebagai Primary Key: Semua tabel menggunakan UUID v4 untuk menghindari tabrakan ID dan meningkatkan keamanan.'),
    bullet('Array Fields: Kolom matkul_ids dan kelas_ids di tabel profiles menggunakan tipe array PostgreSQL untuk menyimpan banyak relasi.'),
    bullet('Timezone: Kolom qr_expires_at dan tenggat_waktu menggunakan timestamptz agar konsisten di semua zona waktu.'),
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// BAB 8 — KEAMANAN
// ═══════════════════════════════════════════════════════════════════════════════
function buildBab8() {
  return [
    h1('BAB 8 — KEAMANAN SISTEM'),
    h2('8.1  Autentikasi JWT'),
    para('Sistem LMS TI UNUGIRI menggunakan JSON Web Token (JWT) sebagai mekanisme autentikasi yang dikelola Supabase Auth.'),
    h3('Alur Autentikasi'),
    numbered('Pengguna mengirim email dan password ke Supabase Auth.'),
    numbered('Supabase memverifikasi kredensial dan menghasilkan Access Token (JWT) dan Refresh Token.'),
    numbered('Access Token disimpan secara aman: Mobile di SecureStore (enkripsi hardware level), Web di localStorage browser.'),
    numbered('Setiap request API menyertakan Access Token di header Authorization: Bearer <token>.'),
    numbered('Saat Access Token kadaluarsa, Refresh Token digunakan untuk mendapatkan token baru secara otomatis.'),
    h2('8.2  Row Level Security (RLS)'),
    para('Supabase PostgreSQL menerapkan Row Level Security yang memastikan setiap pengguna hanya dapat mengakses data yang relevan dengan perannya.'),
    para('Tabel 8.1 — Kebijakan RLS per Tabel', { bold: true }),
    spacer(80),
    ...makeTable(
      ['Tabel', 'Mahasiswa', 'Dosen', 'Admin'],
      [
        ['profiles', 'READ milik sendiri', 'READ + kelas diampu', 'FULL ACCESS'],
        ['kelas', 'READ', 'READ', 'FULL ACCESS'],
        ['matkul', 'READ', 'READ', 'FULL ACCESS'],
        ['jadwal', 'READ kelas sendiri', 'READ kelas diampu', 'FULL ACCESS'],
        ['absensi_sesi', 'READ', 'READ + WRITE', 'FULL ACCESS'],
        ['absensi', 'READ milik sendiri', 'READ + WRITE', 'FULL ACCESS'],
        ['modul', 'READ kelas sendiri', 'READ + WRITE', 'FULL ACCESS'],
        ['tugas', 'READ kelas sendiri', 'READ + WRITE', 'FULL ACCESS'],
        ['pengumpulan_tugas', 'READ + WRITE milik sendiri', 'READ + WRITE', 'FULL ACCESS'],
        ['pengumuman', 'READ', 'READ', 'FULL ACCESS'],
        ['banner', 'READ', 'READ', 'FULL ACCESS'],
      ],
      { columnWidths: [2200, 2600, 2600, 1600], captionText: 'Tabel 8.1 — Kebijakan RLS per Tabel' }
    ),
    spacer(80),
    noteBox('Admin menggunakan service_role key yang melewati RLS untuk operasi administratif. Key ini hanya digunakan server-side dan tidak pernah dikirim ke klien.'),
    h2('8.3  Keamanan QR Absensi'),
    para('Sistem absensi QR dirancang dengan mekanisme keamanan berlapis untuk mencegah kecurangan:'),
    h3('Mekanisme Token QR'),
    numbered('UUID Acak — setiap QR token dibuat dengan UUID v4 yang tidak bisa diprediksi.'),
    numbered('Expiry Otomatis — token expired setiap 5 menit, setelah itu QR baru digenerate.'),
    numbered('One-time per Sesi — sistem memeriksa apakah mahasiswa sudah absen di sesi tersebut. Jika sudah, scan kedua ditolak.'),
    numbered('Validasi Ganda — token divalidasi dari sisi server (bukan hanya klien) sebelum mencatat kehadiran.'),
    spacer(80),
    ...makeTable(
      ['Risiko', 'Mitigasi'],
      [
        ['Screenshot QR dikirim ke teman', 'Token expired dalam 5 menit'],
        ['Absen ganda dengan 2 perangkat', 'Cek duplikasi (sesi_id, mahasiswa_id) di database'],
        ['Manipulasi token', 'Token UUID tidak bisa ditebak/diprediksi'],
        ['Akses data orang lain', 'Row Level Security per pengguna di PostgreSQL'],
      ],
      { columnWidths: [3500, 5500], captionText: 'Tabel Mitigasi Risiko Keamanan QR' }
    ),
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// BAB 9 — TROUBLESHOOTING
// ═══════════════════════════════════════════════════════════════════════════════
function buildBab9() {
  return [
    h1('BAB 9 — TROUBLESHOOTING'),
    h2('9.1  Masalah Login'),
    h3('Email/Password Salah'),
    para('Gejala: Muncul pesan "Email atau password salah"'),
    para('Solusi:', { bold: true }),
    numbered('Pastikan email yang digunakan adalah email yang didaftarkan admin.'),
    numbered('Periksa apakah CAPS LOCK aktif saat mengetik password.'),
    numbered('Gunakan fitur Lupa Password untuk reset password.'),
    numbered('Hubungi admin jika akun belum pernah dibuat.'),
    h3('Sesi Expired / Tiba-tiba Keluar'),
    para('Gejala: Aplikasi tiba-tiba kembali ke halaman login'),
    para('Solusi:', { bold: true }),
    numbered('Login kembali dengan email dan password.'),
    numbered('Jika sering terjadi, periksa koneksi internet.'),
    numbered('Hapus cache aplikasi dan login ulang.'),
    h3('Login Biometrik Gagal'),
    para('Gejala: Fingerprint/wajah tidak dikenali'),
    para('Solusi:', { bold: true }),
    numbered('Pastikan sidik jari/wajah sudah terdaftar di pengaturan perangkat.'),
    numbered('Coba login manual dengan email dan password.'),
    numbered('Nonaktifkan dan aktifkan kembali fitur biometrik di Profile.'),
    h2('9.2  Masalah Absensi QR'),
    h3('QR Tidak Bisa Discan'),
    para('Gejala: Kamera tidak mendeteksi QR Code'),
    para('Solusi:', { bold: true }),
    numbered('Pastikan izin kamera sudah diberikan ke aplikasi.'),
    numbered('Dekatkan kamera ke layar dosen — jarak ideal 20–50 cm.'),
    numbered('Pastikan layar dosen tidak terlalu silau atau redup.'),
    numbered('Coba gunakan mode Input Kode Manual sebagai alternatif.'),
    h3('Error "QR Sudah Expired"'),
    para('Gejala: Muncul pesan QR tidak valid / sudah kadaluarsa'),
    para('Solusi:', { bold: true }),
    numbered('Informasikan ke dosen bahwa QR perlu diperbarui.'),
    numbered('Tunggu dosen menekan tombol refresh QR atau otomatis refresh setelah 5 menit.'),
    numbered('Scan QR yang baru ditampilkan.'),
    h3('Error "Sudah Absen"'),
    para('Gejala: Muncul pesan "Anda sudah melakukan absensi"'),
    noteBox('Ini bukan error — artinya absensi sudah tercatat sebelumnya di sesi ini. Kehadiran sudah tersimpan, tidak perlu tindakan apapun.'),
    h2('9.3  Masalah Upload Tugas'),
    h3('File PDF Gagal Diupload'),
    para('Gejala: Proses upload berhenti atau muncul error'),
    para('Solusi:', { bold: true }),
    numbered('Pastikan ukuran file tidak lebih dari 20 MB.'),
    numbered('Pastikan format file adalah .pdf (bukan .docx, .jpg, dll).'),
    numbered('Periksa koneksi internet — upload membutuhkan koneksi stabil.'),
    numbered('Coba lagi setelah beberapa menit jika server sedang ramai.'),
    h3('Tombol "Upload Tugas" Tidak Muncul'),
    para('Kemungkinan penyebab:'),
    bullet('Deadline sudah lewat → Badge merah "Terlambat" muncul, tidak bisa upload.'),
    bullet('Tugas sudah dikumpulkan → Badge hijau "Terkirim" muncul.'),
    para('Jika deadline belum lewat namun tombol tidak muncul, refresh halaman atau logout lalu login kembali.'),
    h3('Link Google Drive Ditolak'),
    para('Gejala: Dosen tidak bisa membuka link yang dikumpulkan'),
    para('Solusi:', { bold: true }),
    numbered('Pastikan pengaturan berbagi file Google Drive diatur ke "Siapa saja yang memiliki link dapat melihat".'),
    numbered('Bukan "Terbatas" yang hanya untuk akun tertentu.'),
    pageBreak(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// BAB 10 — MATRIKS FITUR & PENUTUP
// ═══════════════════════════════════════════════════════════════════════════════
function buildBab10() {
  return [
    h1('BAB 10 — MATRIKS FITUR & PENUTUP'),
    h2('10.1  Matriks Fitur per Peran Pengguna'),
    para('Tabel 10.1 — Matriks Fitur Lengkap per Peran', { bold: true }),
    spacer(80),
    ...makeTable(
      ['Fitur', 'Admin', 'Dosen', 'Mahasiswa'],
      [
        ['AUTENTIKASI', '', '', ''],
        ['Login email & password', '✅', '✅', '✅'],
        ['Login biometrik (mobile)', '❌', '✅', '✅'],
        ['Reset password via OTP', '✅', '✅', '✅'],
        ['DASHBOARD', '', '', ''],
        ['Statistik sistem', '✅', '✅', '✅'],
        ['Banner informasi', 'Kelola', 'Kelola', 'Lihat'],
        ['Notifikasi tugas baru', '❌', '❌', '✅'],
        ['MANAJEMEN AKADEMIK', '', '', ''],
        ['Daftarkan dosen baru', '✅', '❌', '❌'],
        ['Daftarkan mahasiswa baru', '✅', '❌', '❌'],
        ['Kelola kelas (CRUD)', '✅', '❌', '❌'],
        ['Kelola mata kuliah (CRUD)', '✅', '❌', '❌'],
        ['Kelola jadwal kuliah', '✅', '❌', 'Lihat'],
        ['ABSENSI', '', '', ''],
        ['Buka sesi & generate QR', '❌', '✅', '❌'],
        ['Scan QR (mobile)', '❌', '❌', '✅'],
        ['Input kode manual (web)', '❌', '❌', '✅'],
        ['Input izin/sakit manual', '❌', '✅', '❌'],
        ['Tutup sesi & auto-ALFA', '❌', '✅', '❌'],
        ['Rekap absensi per matkul', '❌', '✅', 'Histori'],
        ['MODUL PEMBELAJARAN', '', '', ''],
        ['Upload modul (PDF/Drive/YT)', '❌', '✅', '❌'],
        ['Edit & hapus modul', '❌', '✅', '❌'],
        ['Lihat & buka modul', '❌', '✅', '✅'],
        ['TUGAS', '', '', ''],
        ['Buat tugas multi-kelas', '❌', '✅', '❌'],
        ['Kumpulkan tugas PDF', '❌', '❌', '✅'],
        ['Kumpulkan tugas Drive/YT', '❌', '❌', '✅'],
        ['Lihat pengumpulan', '❌', '✅', '❌'],
        ['PENILAIAN', '', '', ''],
        ['Beri nilai 0–100', '❌', '✅', '❌'],
        ['Beri feedback teks', '❌', '✅', '❌'],
        ['Lihat nilai & huruf & feedback', '❌', '❌', '✅'],
        ['KONTEN & INFORMASI', '', '', ''],
        ['Kirim pengumuman', '✅', '❌', 'Lihat'],
        ['Kelola banner home', '✅', '❌', 'Lihat'],
        ['PROFIL', '', '', ''],
        ['Edit nama & password', '✅', '✅', '✅'],
        ['Ganti foto profil', '✅', '✅', '✅'],
        ['Aktifkan login biometrik', '❌', '✅', '✅'],
      ],
      { columnWidths: [4200, 1600, 1600, 1600], captionText: 'Tabel 10.1 — Matriks Fitur per Peran Pengguna' }
    ),
    pageBreak(),
    h2('10.2  Penutup'),
    h3('Ringkasan Sistem'),
    para('LMS TI UNUGIRI adalah solusi digital terintegrasi yang berhasil mentransformasi proses akademik Program Studi Teknik Informatika UNUGIRI dari sistem manual ke sistem berbasis teknologi. Dengan satu platform yang dapat diakses dari smartphone Android, iPhone, maupun browser web, seluruh ekosistem pembelajaran — mulai dari absensi, distribusi materi, pengumpulan tugas, hingga penilaian — dapat berjalan secara efisien dan transparan.'),
    h3('Keunggulan Utama Sistem'),
    numbered('Realtime — Perubahan data (absensi hadir, nilai baru, pengumuman) langsung terlihat tanpa perlu me-refresh halaman menggunakan Supabase Realtime WebSocket.'),
    numbered('Cross-Platform — Satu kode sumber berjalan mulus di Android, iOS, dan browser web menggunakan React Native (Expo).'),
    numbered('Keamanan Berlapis — JWT Token + Row Level Security PostgreSQL + QR expiry 5 menit mencegah akses tidak sah.'),
    numbered('Deadline Enforcement Otomatis — Sistem mengunci pengumpulan tugas tepat saat deadline tercapai tanpa intervensi manual.'),
    numbered('Multi-Kelas Tugas — Dosen cukup membuat satu tugas untuk disebarkan ke banyak kelas sekaligus.'),
    numbered('Login Biometrik — Kemudahan masuk tanpa mengetik password di perangkat mobile menggunakan sidik jari atau pengenalan wajah.'),
    h3('Transformasi Digital'),
    spacer(80),
    ...makeTable(
      ['Proses Manual', 'Solusi Digital LMS'],
      [
        ['Absensi kertas', 'QR Code scan realtime dengan validasi server'],
        ['Distribusi modul fisik', 'Upload PDF / Google Drive / YouTube'],
        ['Pengumpulan tugas fisik', 'Upload digital dengan deadline enforcement otomatis'],
        ['Penilaian manual di kertas', 'Input nilai digital + feedback langsung ke mahasiswa'],
        ['Pengumuman papan tulis', 'Notifikasi realtime di semua perangkat'],
        ['Jadwal kuliah kertas', 'Jadwal digital per kelas & per hari'],
        ['Rekap kehadiran manual', 'Rekap otomatis dengan persentase dan progress bar'],
      ],
      { columnWidths: [4000, 5000], captionText: 'Transformasi Proses Akademik' }
    ),
    spacer(240),
    hr(),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 80 },
      children: [new TextRun({ text: 'Dokumen ini disusun oleh:', size: 20, font: 'Calibri', color: COLORS.gray })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 40 },
      children: [new TextRun({ text: 'Program Studi Teknik Informatika', bold: true, size: 22, font: 'Calibri', color: COLORS.dark })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 40 },
      children: [new TextRun({ text: 'Universitas Nahdlatul Ulama Sunan Giri (UNUGIRI)', bold: true, size: 22, font: 'Calibri', color: COLORS.dark })],
    }),
    spacer(80),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 40 },
      children: [new TextRun({ text: 'Versi 1.0.0  |  Tahun 2026  |  Android · iOS · Web Browser', size: 18, font: 'Calibri', color: COLORS.gray })],
    }),
    hr(),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN — ASSEMBLE & WRITE DOCX
// ═══════════════════════════════════════════════════════════════════════════════
async function main() {
  console.log('📝 Generating Manual Book DOCX...');

  const sections = [
    ...buildCoverPage(),
    ...buildDaftarIsi(),
    ...buildDaftarGambar(),
    ...buildDaftarTabel(),
    ...buildBab1(),
    ...buildBab2(),
    ...buildBab3(),
    ...buildBab3Cont(),
    ...buildBab4(),
    ...buildBab5(),
    ...buildBab6(),
    ...buildBab7(),
    ...buildBab8(),
    ...buildBab9(),
    ...buildBab10(),
  ];

  const doc = new Document({
    numbering: {
      config: [
        {
          reference: 'decimal-numbering',
          levels: [
            {
              level: 0,
              format: LevelFormat.DECIMAL,
              text: '%1.',
              alignment: AlignmentType.LEFT,
              style: {
                paragraph: { indent: { left: convertInchesToTwip(0.35), hanging: convertInchesToTwip(0.25) } },
                run: { size: 22, font: 'Calibri', color: COLORS.dark },
              },
            },
          ],
        },
      ],
    },
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 22, color: COLORS.dark },
          paragraph: { spacing: { line: 276 } },
        },
      },
      paragraphStyles: [
        {
          id: 'Heading1',
          name: 'Heading 1',
          basedOn: 'Normal',
          run: { bold: true, size: 32, color: COLORS.primaryDark, font: 'Calibri' },
          paragraph: { spacing: { before: 240, after: 160 } },
        },
        {
          id: 'Heading2',
          name: 'Heading 2',
          basedOn: 'Normal',
          run: { bold: true, size: 26, color: COLORS.primary, font: 'Calibri' },
          paragraph: { spacing: { before: 280, after: 120 } },
        },
        {
          id: 'Heading3',
          name: 'Heading 3',
          basedOn: 'Normal',
          run: { bold: true, size: 24, color: COLORS.dark, font: 'Calibri' },
          paragraph: { spacing: { before: 200, after: 80 } },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1.0),
              bottom: convertInchesToTwip(1.0),
              left: convertInchesToTwip(1.25),
              right: convertInchesToTwip(1.0),
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                border: { bottom: { color: COLORS.primary, style: BorderStyle.SINGLE, size: 4, space: 4 } },
                children: [
                  new TextRun({ text: 'Manual Book LMS TI UNUGIRI  |  Versi 1.0', size: 18, font: 'Calibri', color: COLORS.gray }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                border: { top: { color: COLORS.primary, style: BorderStyle.SINGLE, size: 4, space: 4 } },
                children: [
                  new TextRun({ text: 'Program Studi Teknik Informatika  UNUGIRI  |  Halaman  ', size: 18, font: 'Calibri', color: COLORS.gray }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 18, font: 'Calibri', color: COLORS.primary }),
                  new TextRun({ text: '  dari  ', size: 18, font: 'Calibri', color: COLORS.gray }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, font: 'Calibri', color: COLORS.primary }),
                ],
              }),
            ],
          }),
        },
        children: sections,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(OUTPUT_PATH, buffer);
  console.log(`✅ DOCX berhasil dibuat: ${OUTPUT_PATH}`);
  console.log(`   Ukuran file: ${(buffer.length / 1024).toFixed(1)} KB`);
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
