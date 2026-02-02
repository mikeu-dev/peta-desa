# User Manual - Peta Desa SaaS Enterprise

Selamat datang di Sistem Informasi Geospasial Peta Desa. Dokumen ini adalah panduan penggunaan aplikasi untuk **Tenant Admin** dan **Surveyor Lapangan**.

## 📑 Daftar Isi
1.  [Memulai (Getting Started)](#1-memulai-getting-started)
2.  [Dashboard & Manajemen Tenant](#2-dashboard--manajemen-tenant)
3.  [Manajemen Peta (GIS)](#3-manajemen-peta-gis)
4.  [Aplikasi Mobile & Surveyor](#4-aplikasi-mobile--surveyor)
5.  [Laporan Masyarakat](#5-laporan-masyarakat)

---

## 1. Memulai (Getting Started)

### Registrasi Tenant
1.  Buka halaman utama aplikasi.
2.  Klik **"Daftar Sekarang"**.
3.  Isi formulir:
    - **Nama Desa/Instansi**: Nama resmi organisasi Anda.
    - **URL Slug**: Alamat unik (contoh: `desa-sukamaju` → `app.petadesa.id/desa-sukamaju`).
    - **Akun Admin**: Email dan password untuk login pengelola utama.
4.  Setelah sukses, silakan login dengan email yang didaftarkan.

---

## 2. Dashboard & Manajemen Tenant

Halaman Dashboard memberikan ringkasan penggunaan sumber daya (Storage, Total Layer) dan data terkini.

### Mengundang Staff (User Management)
1.  Masuk ke menu **Users** di sidebar.
2.  Klik **"Invite User"**.
3.  Masukkan email staff dan pilih Role:
    - **Admin:** Akses penuh sitem.
    - **Surveyor:** Hanya bisa akses peta dan input data lapangan.
    - **Viewer:** Hanya bisa melihat peta privat.

---

## 3. Manajemen Peta (GIS)

Inti dari aplikasi Peta Desa adalah pengelolaan data spasial.

### Membuat Layer Baru
1.  Masuk ke menu **Layers**.
2.  Klik **"New Layer"**.
3.  **Nama Layer**: Misal "Jalan Desa", "Tiang Listrik".
4.  **Tipe Geometri**:
    - `POINT`: Untuk titik lokasi (sekolah, tiang, kantor).
    - `LINESTRING`: Untuk garis (jalan, sungai, pipa).
    - `POLYGON`: Untuk area (lahan sawah, batas RW).
5.  **Definisi Atribut**: Tambahkan kolom data (misal: "Kondisi", "Lebar Jalan") sesuai kebutuhan.

### Menggambar Peta (Digitasi)
1.  Klik tombol **Edit** (ikon pensil) pada layer yang ingin diisi.
2.  Anda akan masuk ke **Map Editor**.
3.  **Tools**:
    - **Draw:** Klik pada peta untuk menggambar fitur baru.
    - **Modify:** Geser titik sudut untuk memperbaiki bentuk.
    - **Snap:** Fitur otomatis menempel ke garis terdekat untuk presisi.
4.  Setelah menggambar, isi form atribut di panel kanan lalu klik **Save**.

---

## 4. Aplikasi Mobile & Surveyor

Peta Desa dapat diinstal di HP Android/iOS sebagai aplikasi mandiri (PWA).

### Instalasi
1.  Buka URL Desa Anda di browser HP (Chrome/Safari).
2.  Akan muncul pop-up **"Add to Home Screen"** atau cari di menu browser "Install App".
3.  Ikon aplikasi akan muncul di layar HP Anda.

### Mode Surveyor (Lapangan)
Mode ini digunakan petugas saat meninjau lokasi.
1.  Buka menu navigasi bawah, pilih ikon **Survey** (tanda tambah) atau akses link `?mode=survey`.
2.  **GPS Auto-Tracking:** Peta akan otomatis mengikuti lokasi Anda berjalan.
3.  **Input Data:**
    - Klik tombol Lapor/Tambah Fitur.
    - Lokasi otomatis terisi koordinat GPS.
    - Ambil foto (opsional) dan isi deskripsi.
4.  **Offline Support:** Jika sinyal hilang, data tersimpan di Draft. Saat sinyal kembali, data akan otomatis disinkronkan.

---

## 5. Laporan Masyarakat
Masyarakat umum dapat melihat Peta Publik dan mengirim laporan masalah (Jalan rusak, Lampu mati).

1.  Admin memantau laporan di menu **Laporan Masyarakat**.
2.  Status laporan dapat diupdate: *Diterima*, *Diproses*, *Selesai*.
3.  Lokasi laporan dapat langsung dikonversi menjadi fitur peta (misal: titik jalan rusak) untuk arsip spasial.
