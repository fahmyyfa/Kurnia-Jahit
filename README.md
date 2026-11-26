# Kurnia Jahit - Aplikasi Operasional Penjual, Kasir Toko & Portal Publik Pelanggan

Sistem aplikasi web operasional terpadu untuk **Kurnia Jahit** yang mencakup **Portal Publik Pelanggan (Lacak Resi & Katalog Real-Time)** serta **Portal Operasional Penjual (Staff/Kasir Operasional)**, terintegrasi langsung dengan Supabase PostgreSQL & Auth.

---

## 1. Kredensial Supabase Terkonfigurasi

File konfigurasi koneksi: [`src/lib/supabase.ts`](src/lib/supabase.ts)
- **Supabase URL**: `https://agsxexsdtrjwobahktbh.supabase.co`
- **Supabase Anon Key**: Terintegrasi pada konfigurasi klien aman.

---

## 2. Cakupan Fitur Utama

### A. Portal Publik & Pelanggan (Tanpa Perlu Login)
1. **Halaman Beranda & Landing Page Publik** (`/`)
   - **Widget Lacak Status Pesanan Jahit**: Pelanggan cukup memasukkan Nomor Resi (misal `KJ-2026-001`) atau Nomor WhatsApp untuk memantau status pesanan mereka secara transparan.
   - **Visual Stepper Progres**: Menampilkan 3 tahap pengerjaan jahit (`Antrean` &rarr; `Sedang Dikerjakan` &rarr; `Selesai & Siap Diambil`).
   - **Rincian Transparan**: Estimasi tanggal selesai pengerjaan, spesifikasi kain & model, serta rincian pembayaran (Total, DP, dan Sisa Pelunasan).
   - **Profil & Pengenalan Kurnia Jahit**: Informasi dedikasi workshop jahit, jam operasional, alamat workshop, dan keunggulan layanan.
   - **Marketstore Showcase (View-Only Real-time)**: Menampilkan katalog produk kain, benang, dan aksesoris jahit dengan harga eceran, grosir, dan stok fisik terkini langsung dari database, dilengkapi tombol tanya ketersediaan via WhatsApp resmi toko.

### B. Portal Operasional Penjual & Kasir (Sesi Khusus Staf Aktif)

1. **Halaman Login Penjual** (`/login`)
   - Otentikasi staf kasir via Supabase Auth.
   - Aturan Bisnis: Akun berstatus `pending` otomatis ditolak login dengan notifikasi bahwa akun menunggu verifikasi admin. Hanya akun berstatus `active` yang diizinkan masuk.
   - Tombol pengujian instan: Akun Aktif (`kasir@kurniajahit.com`) dan Akun Pending (`pending@kurniajahit.com`).

2. **Halaman Register Penjual** (`/register`)
   - Pendaftaran akun baru staf dengan default status otomatis `pending`.
   - Mengarahkan staf untuk menunggu aktivasi pemilik toko.

3. **Halaman Forgot Password** (`/forgot-password`)
   - Pemulihan kata sandi staf melalui email via Supabase Auth reset password.

4. **Halaman Manajemen Katalog Barang & Kain** (`/penjual/katalog`)
   - Operasi CRUD penuh produk kain, benang, resleting, dan aksesoris.
   - Aturan Bisnis: `product_code` wajib **UNIQUE**.
   - Validasi ketat: Harga ecer (pcs), harga grosir (pack), dan stok wajib angka positif (&ge; 0).
   - Filter kategori dan pencarian instan.

5. **Halaman Manajemen Data Pelanggan** (`/penjual/pelanggan`)
   - Operasi CRUD data pelanggan (nama, nomor WhatsApp, alamat).
   - Aturan Bisnis: Nomor WhatsApp wajib **UNIQUE** dengan format standar Indonesia.
   - Pintasan aksi direct chat WhatsApp (`wa.me`) dan tombol langsung buat order jahit.

6. **Halaman Input Pesanan Jahit** (`/penjual/orders/create`)
   - Pencatatan order masuk terhubung ke pelanggan (pilih pelanggan atau tambah pelanggan cepat).
   - Spesifikasi jenis kain, kategori (Jahit Busana / Jahit Pinggir / Permak / dll), catatan pola & ukuran badan, estimasi tanggal selesai, total biaya & DP.
   - **Auto-generate nomor resi unik**: `KJ-2026-001`, `KJ-2026-002`, dst.
   - Pencatatan otomatis transaksi DP ke kasir toko.

7. **Halaman Kontrol Progress Pesanan** (`/penjual/orders/progress`)
   - Papan workflow state machine interaktif 3 tahap:
     `Belum Mulai (Antrean)` &rarr; `Sedang Dikerjakan (Proses)` &rarr; `Selesai (Done)`.
   - Aturan Bisnis: Perubahan status pesanan **wajib bergerak linear berurutan**.

8. **Halaman Riwayat Transaksi Toko** (`/penjual/transaksi`)
   - Operasi CRUD pencatatan pembayaran layanan jahit (DP/Pelunasan linked to Resi) dan penjualan retail harian kasir.
   - Ringkasan omzet harian: Total Penerimaan, Omzet Layanan Jahit, dan Penjualan Retail Barang.

---

## 3. Cara Menjalankan Proyek

1. **Jalankan Development Server**:
   ```bash
   npm run dev
   ```
   Buka peramban di `http://localhost:3000`.

2. **Jalankan Production Build**:
   ```bash
   npm run build
   npm run start
   ```

---

## 4. Akun Uji Coba Cepat (Testing Credentials)
- **Staf Aktif (Diterima)**: `kasir@kurniajahit.com` / Sandi: `password123`
- **Staf Pending (Ditolak)**: `pending@kurniajahit.com` / Sandi: `password123`
