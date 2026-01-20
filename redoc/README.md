# PDF.ReDoc

Aplikasi konversi PDF ke Docx modern yang dibangun dengan Next.js 15, dirancang untuk mengubah dokumen PDF menjadi format Word yang dapat diedit dengan tetap mempertahankan tata letak (layout) aslinya.

> ⚠️ **Status Proyek: Work in Progress (WIP)**
>
> Aplikasi ini masih dalam tahap pengembangan aktif. Fitur-fitur yang ada, terutama konversi tata letak presisi ("Layout PDF"), mungkin belum bekerja dengan sempurna pada semua jenis dokumen PDF (terutama yang memiliki struktur sangat kompleks). Bug dan ketidakstabilan mungkin masih ditemukan.

## Fitur Utama

- **Upload Drag & Drop**: Antarmuka upload yang mudah digunakan.
- **Split-View Workspace**: Lihat PDF asli di sebelah kiri dan editor teks di sebelah kanan secara bersamaan.
- **Dua Mode Ekspor**:
  1.  **Export Doc**: Menghasilkan dokumen Word standar (teks mengalir) yang mudah diedit ulang isinya.
  2.  **Layout PDF**: Menghasilkan dokumen Word dengan tata letak presisi menggunakan *Text Frames/Boxes*, menempatkan teks tepat pada koordinat aslinya (cocok untuk formulir atau dokumen dengan layout ketat).
- **Editor Teks Terintegrasi**: Gunakan editor berbasis Tiptap untuk memperbaiki teks hasil ekstraksi sebelum diekspor.
- **Privasi Terjamin**: Pemrosesan teks dilakukan di sisi klien (browser) sejauh mungkin.

## Persyaratan Sistem

- Node.js (versi 18 atau lebih baru disarankan)
- npm

## Cara Menjalankan

Ikuti langkah-langkah berikut untuk menjalankan proyek di komputer lokal Anda:

1.  **Masuk ke direktori proyek**:
    ```bash
    cd redoc
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Jalankan Mode Pengembangan (Development)**:
    Gunakan perintah ini jika Anda ingin melihat perubahan kode secara langsung.
    ```bash
    npm run dev
    ```
    Akses aplikasi di `http://localhost:3000`.

4.  **Jalankan Mode Produksi (Production)**:
    Gunakan perintah ini untuk performa yang lebih stabil dan cepat (seperti yang akan digunakan user akhir).
    ```bash
    npm run build
    npm start
    ```
    Akses aplikasi di `http://localhost:3000`.

## Panduan Penggunaan

1.  **Upload File**:
    - Buka aplikasi di browser.
    - Tarik file PDF Anda ke area "Drop your PDF here" atau klik tombol "Select PDF".

2.  **Review & Edit**:
    - Setelah upload selesai, layar akan terbagi dua.
    - **Kiri**: Penampil PDF asli.
    - **Kanan**: Editor teks hasil ekstraksi. Anda bisa mengedit teks typo atau menghapus bagian yang tidak diinginkan di sini.

3.  **Ekspor Dokumen**:
    - **Untuk Dokumen Teks Biasa**: Klik tombol **"Export Doc"** (ikon file biru). Ini akan mengunduh file `.docx` dengan format paragraf standar.
    - **Untuk Dokumen Mirip PDF Asli**: Klik tombol **"Layout PDF"** (ikon file gelap). Ini akan mengunduh file `.docx` dimana posisi teks dijaga agar sama persis dengan PDF asli (menggunakan fitur *Frames* di Word).

## Credits

Dibuat oleh **HandityaGilang(Garda)**.
