# Riuma Stock — Stok Barang Super Sederhana

> **"Catat barang → stok otomatis dihitung → scan barcode → selesai."**
> Bukan POS, bukan accounting, dan bukan warehouse management yang rumit. 100% didesain untuk kecepatan operasional toko kelontong, UMKM, warung, reseller, laundry, dan gudang kecil.

---

## 🌟 Fitur Utama (v1.0 MVP)

1. **Dashboard Kilat**:
   - Total Produk terdaftar.
   - Peringatan **Stok Menipis** dengan visual penanda & tombol *1-Click Restock*.
   - Rekap **Stok Masuk Hari Ini** & **Stok Keluar Hari Ini**.
   - Tombol Hero: **Scan Barcode Kilat**.
   - Feed mutasi stok terkini secara real-time.

2. **Katalog Produk Sederhana**:
   - Cari berdasarkan nama atau nomor barcode.
   - Filter berdasarkan Kategori dan Filter Khusus *Hanya Stok Menipis*.
   - Tambah Produk baru (Barcode bersifat opsional untuk barang curah/tanpa barcode, satuan, stok awal, dan batas minimum stok).
   - Generator acak nomor barcode 13-digit EAN otomatis.
   - Export katalog ke CSV.

3. **Universal Barcode Scanner (Fitur Andalan)**:
   - Dukungan kamera ponsel/laptop via pemindai HTML5 + animasi laser.
   - Input barcode manual atau tembakan barcode scanner USB.
   - Tombol pengujian cepat (*Aqua 600ml, Teh Botol Sosro, Indomie Goreng, Roti Coklat*).
   - Pengenalan instan: kartu nama barang, kategori, dan stok saat ini.
   - Pilihan instan: **+ STOK MASUK** (Hijau) atau **- STOK KELUAR** (Merah).
   - Pintasan penambahan/pengurangan kuantitas (+1, +5, +10, +20, +50).
   - Estimasi stok setelah transaksi secara langsung.
   - Bunyi *audio beep* kasir saat barcode terdeteksi dan stok tersimpan.
   - Pendaftaran langsung produk baru jika barcode belum terdaftar.

4. **Stok Masuk (IN)**:
   - Pilih produk dari daftar atau scan barcode.
   - Kalkulator live: `Stok Awal + Jumlah Masuk = Stok Akhir`.
   - Pintasan cepat (+5, +10, +24 dus, +50, +100).
   - Tag saran alasan (*Kulakan Agen, Pembelian Supplier, Retur Pelanggan, Stok Awal*).

5. **Stok Keluar (OUT)**:
   - Pilih produk dari daftar atau scan barcode.
   - Kalkulator live: `Stok Awal - Jumlah Keluar = Sisa Stok`.
   - Validasi otomatis: mencegah pengurangan melebihi stok yang tersedia.
   - Pintasan cepat (-1, -3, -5, -10, -20).
   - Tag saran alasan (*Terjual Kasir, Rusak/Bocor, Kedaluwarsa/Expired, Dipakai Sendiri, Sampel*).

6. **Riwayat Mutasi Transaksi (Audit Log)**:
   - Jejak lengkap: Tanggal, Waktu, Nama Produk, Tipe Mutasi (+/-), Jumlah, Stok Sebelum & Sesudah, Catatan.
   - Filter tipe transaksi (Semua, Masuk, Keluar, Stok Awal) dan pencarian teks.
   - Export riwayat ke file CSV dan fitur Cetak Laporan.

7. **Cadangan & Pemulihan Data**:
   - Berjalan 100% lokal di browser pengguna (*Local Storage*).
   - Fitur Backup seluruh data ke JSON.
   - Fitur Restore/Pulihkan data dari file JSON.
   - Tombol muat ulang data contoh UMKM.

---

## 🚀 Cara Menjalankan

Aplikasi ini dibuat dengan teknologi web murni (**Vanilla HTML5, CSS3, dan JavaScript Modern**).

### Cara 1: Buka Langsung di Browser
Cukup buka berkas `index.html` di browser Anda (Google Chrome, Edge, Safari, Firefox).

### Cara 2: Jalankan via Local Server
```bash
# Jalankan server lokal menggunakan Node.js bawaan
node server.js
```
Akses aplikasi di browser pada: `http://localhost:3030`
