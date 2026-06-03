# Bugfix Requirements Document

## Introduction

Fungsi `handlePickPdf()` di `TugasScreen.tsx` menggunakan `expo-document-picker` untuk semua platform, termasuk web. Di lingkungan browser, `expo-document-picker` tidak reliable — bisa gagal silent, tidak membuka dialog, atau berperilaku berbeda antar browser. Akibatnya, mahasiswa yang mengakses LMS via web tidak dapat memilih file PDF untuk mengumpulkan tugas.

`ProfileScreen.tsx` sudah menyelesaikan masalah serupa untuk upload avatar: ketika `Platform.OS === 'web'`, ia membuat elemen `<input type="file">` HTML secara programatik dan memicunya langsung. Pola yang sama perlu diterapkan di `TugasScreen.tsx` untuk pemilihan file PDF.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN mahasiswa mengakses TugasScreen di browser web DAN menekan tombol "Pilih File PDF" THEN sistem memanggil `DocumentPicker.getDocumentAsync()` yang tidak reliable di web, sehingga dialog file picker bisa tidak muncul atau gagal tanpa pesan error yang jelas.

1.2 WHEN `expo-document-picker` gagal di browser web THEN sistem menampilkan Alert "Gagal membuka file picker" atau tidak memberikan respons sama sekali, sehingga mahasiswa tidak dapat memilih file PDF.

1.3 WHEN mahasiswa berhasil memilih file melalui `expo-document-picker` di web THEN sistem mungkin mendapatkan URI yang tidak valid untuk lingkungan browser, menyebabkan upload gagal pada langkah berikutnya.

### Expected Behavior (Correct)

2.1 WHEN mahasiswa mengakses TugasScreen di browser web DAN menekan tombol "Pilih File PDF" THEN sistem SHALL membuat elemen `<input type="file" accept="application/pdf">` HTML secara programatik dan memicunya, sehingga dialog file picker browser native muncul dengan andal.

2.2 WHEN mahasiswa memilih file PDF melalui input HTML di web THEN sistem SHALL membaca file tersebut dari `event.target.files[0]`, mengekstrak nama dan ukuran file, dan menyimpannya ke state `pickedFile` sehingga alur upload selanjutnya (`uploadPdfTugas`, `submitPengumpulanTugas`) dapat berjalan normal.

2.3 WHEN mahasiswa mengakses TugasScreen di platform native (Android/iOS) THEN sistem SHALL TETAP menggunakan `DocumentPicker.getDocumentAsync()` seperti sebelumnya, tanpa perubahan perilaku.

### Unchanged Behavior (Regression Prevention)

3.1 WHEN mahasiswa menggunakan TugasScreen di platform Android atau iOS THEN sistem SHALL CONTINUE TO menggunakan `expo-document-picker` untuk memilih file PDF, dengan perilaku identik seperti sebelum perbaikan.

3.2 WHEN mahasiswa memilih tipe pengumpulan "Drive" atau "YouTube" THEN sistem SHALL CONTINUE TO menampilkan input teks untuk URL, tanpa terpengaruh perubahan pada alur pemilihan PDF.

3.3 WHEN mahasiswa berhasil memilih file PDF (baik di web maupun native) THEN sistem SHALL CONTINUE TO menampilkan nama file dan ukuran file di UI, serta mengizinkan pengiriman melalui `handleKirim()` dengan alur `uploadPdfTugas` dan `submitPengumpulanTugas` yang tidak berubah.

3.4 WHEN mahasiswa menekan "Ganti" setelah file sudah dipilih THEN sistem SHALL CONTINUE TO membuka kembali dialog pemilihan file (menggunakan mekanisme yang sesuai platform).
