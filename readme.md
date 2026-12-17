# Awsaccounting — ERP Finance & Accounting (Next.js)

Aplikasi web **Finance & Accounting ERP** berbahasa Indonesia yang dibangun menggunakan **Next.js (TypeScript)** dan **Tailwind CSS** dengan antarmuka **Retro Pixel-Art Modern** bertema **Emerald Teal**. Dilengkapi asisten draf jurnal pintar, pencatatan *double-entry*, manajemen *invoice*, **pengaturan Kop Laporan kustom**, serta ekspor laporan ke **Excel (`.xlsx`)** dan **PDF (`.pdf`)**.

---

## Fitur Utama
* **Ringkasan Keuangan (Dashboard):** Memantau saldo Kas & Bank, Pendapatan, Beban, Laba Bersih, dan grafik arus kas.
* **AI Accounting Prompt Bar:** Membuat draf transaksi jurnal otomatis dari perintah bahasa sehari-hari.
* **Jurnal Umum & COA:** Pencatatan *double-entry* dengan validasi otomatis keseimbangan Debit dan Kredit.
* **Invoice & Tagihan (AR/AP):** Pelacakan status faktur penjualan dan tagihan vendor (`Lunas`, `Menunggu`, `Jatuh Tempo`).
* **Custom Kop Laporan:** Unggah logo perusahaan, atur nama instansi, alamat, kontak, NPWP, dan kolom tanda tangan dengan pratinjau langsung.
* **Export Excel (`.xlsx`) & PDF (`.pdf`):** Unduh laporan keuangan resmi lengkap dengan Kop Surat dan tanda tangan siap cetak.
* **Penyimpanan Lokal Otomatis:** Data tersimpan di browser (`localStorage`) dan dilengkapi tombol *Reset Data Demo*.

---

## Prasyarat Sistem
Sebelum memulai instalasi, pastikan komputer Anda sudah terpasang:
1. **Node.js** versi `18.18` atau terbaru (unduh di [nodejs.org](https://nodejs.org)).
2. **NPM** (otomatis terpasang bersama Node.js).
3. Browser modern (Google Chrome, Microsoft Edge, Firefox, atau Safari).

---

## Cara Instalasi & Menjalankan (Langkah demi Langkah)

### 1. Buat Proyek Next.js Baru
Buka Terminal / Command Prompt, lalu jalankan perintah berikut:

```bash
npx create-next-app@latest awsaccounting --typescript --tailwind --eslint --app --src-dir
cd awsaccounting
```

### 2. Install Paket Pendukung
Pasang ikon antarmuka, pembuat file Excel, dan pembuat file PDF:

```bash
npm install lucide-react xlsx jspdf jspdf-autotable
```

Keterangan paket:
* `lucide-react`: Kumpulan ikon modern dan bersih.
* `xlsx`: Pustaka untuk mengekspor laporan ke format Microsoft Excel (`.xlsx`).
* `jspdf` & `jspdf-autotable`: Pustaka untuk membuat dokumen laporan PDF ber-kop surat beserta tabel rapi.

### 3. Tambahkan Font & Gaya Latar Micro-Grid
* Buka `src/app/layout.tsx` dan pastikan Anda memuat font **`Pixelify Sans`** (judul & logo) serta **`Plus Jakarta Sans`** (teks UI & angka) menggunakan `next/font/google`.
* Tambahkan gaya latar kertas grafik halus pada `src/app/globals.css`:

```css
.bg-pixel-grid {
  background-color: #F8FAF9;
  background-image:
    linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px);
  background-size: 20px 20px;
}

.pixelated {
  image-rendering: pixelated;
}
```

### 4. Masukkan Kode Aplikasi
Letakkan kode komponen utama **Awsaccounting** ke dalam `src/app/page.tsx` (pastikan mencantumkan `'use client';` di baris paling atas file).

### 5. Jalankan Aplikasi di Komputer Lokal
Jalankan perintah berikut di terminal:

```bash
npm run dev
```

Setelah selesai, buka browser dan kunjungi alamat:
```text
http://localhost:3000
```

### 6. Build untuk Produksi (Opsional — Sebelum Deploy)
Jika aplikasi sudah siap dipublikasikan ke hosting/server (seperti Vercel atau server kantor):

```bash
npm run build
npm run start
```

---

## Panduan Singkat Penggunaan Kop Laporan & Export
1. Buka menu **Kop Laporan** di bagian navigasi atas.
2. Unggah **Logo Perusahaan**, isi nama usaha, alamat lengkap, kontak, NPWP (opsional), serta nama & jabatan penanggung jawab.
3. Simpan perubahan — data kop akan tersimpan otomatis di browser.
4. Buka menu **Laporan**, pilih tab **Laba Rugi** atau **Neraca Saldo**.
5. Klik **Export PDF (`.pdf`)** untuk mengunduh laporan siap cetak lengkap dengan logo dan kop surat, atau klik **Export Excel (`.xlsx`)** untuk mengunduh laporan dalam format spreadsheet.
