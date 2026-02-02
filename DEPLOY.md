# Deployment Guide - Peta Desa SaaS Enterprise

Panduan teknis untuk men-deploy aplikasi Peta Desa ke server production (VPS/Cloud).

## 📋 Syarat Sistem (System Requirements)

- **OS:** Ubuntu 22.04 LTS (Recommended) / Debian 11+
- **CPU:** Minimal 2 vCPU
- **RAM:** Minimal 4 GB (8 GB Recommended untuk GeoServer + PostGIS)
- **Disk:** Minimal 40 GB SSD
- **Software:**
  - Docker Engine (v24+)
  - Docker Compose (v2+)
  - Git

---

## 🚀 Langkah Instalasi (Quick Start)

### 1. Persiapan Server
Update sistem dan instal Docker:
```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
# Logout dan login kembali
```

### 2. Clone Repository
```bash
git clone https://github.com/organization/peta-desa.git
cd peta-desa
```

### 3. Konfigurasi Environment
Salin file contoh konfigurasi dan sesuaikan variabelnya:
```bash
cp .env.example .env
nano .env
```

**Penting:** Pastikan variabel berikut diisi dengan benar:
- `DATABASE_URL`: `postgres://postgres:postgres@db:5432/peta_desa` (sesuaikan dengan docker-compose)
- `ORIGIN`: Domain publik Anda (misal `https://peta.desa.id`)
- `GEOSERVER_ADMIN_PASSWORD`: Ganti password default GeoServer!

### 4. Build & Run
Jalankan stack aplikasi dengan Docker Compose:
```bash
docker compose -f docker-compose.prod.yml up -d --build
```
Proses ini akan memakan waktu beberapa menit untuk build image SvelteKit dan setup database.

---

## 🔒 Setup SSL (HTTPS)

Menggunakan Certbot untuk mendapatkan sertifikat SSL gratis dari Let's Encrypt.

1.  **Pastikan domain sudah diarahkan ke IP server.**
2.  **Instal Certbot:**
    ```bash
    sudo apt install certbot python3-certbot-nginx
    ```
3.  **Jalankan Certbot:**
    Karena kita menggunakan Nginx di dalam Docker, cara termudah adalah menggunakan _webroot mode_ atau mematikan sementara container Nginx.
    
    *Opsi A (Recommended - Nginx Container):*
    Update `deploy/nginx/conf.d/default.conf` untuk support SSL, lalu mount sertifikat ke dalam container.

    *Opsi B (Reverse Proxy Host):*
    Instal Nginx di host (di luar Docker) sebagai proxy ke port 80 Docker.
    ```bash
    # Di host machine
    sudo apt install nginx
    sudo certbot --nginx -d peta.desa.id
    ```
    Konfigurasi Nginx host untuk proxy ke `http://localhost:80` (port container).

---

## 💾 Database Management

### Backup Database
Untuk mem-backup seluruh data spasial dan pengguna:
```bash
docker exec -t peta-desa-db pg_dump -U postgres peta_desa > backup_$(date +%F).sql
```

### Restore Database
```bash
cat backup_file.sql | docker exec -i peta-desa-db psql -U postgres peta_desa
```

---

## 🛠 Troubleshooting

**1. Aplikasi tidak bisa Diakses (502 Bad Gateway)**
- Cek log container aplikasi:
  ```bash
  docker logs peta-desa-app
  ```
- Pastikan migrasi database sukses (lihat log `entrypoint.sh`).

**2. Peta tidak muncul / GeoServer Error**
- Cek log GeoServer:
  ```bash
  docker logs peta-desa-geoserver
  ```
- Pastikan RAM server cukup. GeoServer berbasis Java dan membutuhkan memori besar.

**3. Upload File Gagal**
- Cek limit upload di `deploy/nginx/conf.d/default.conf` (`client_max_body_size`). Default sudah diset ke Infinity, namun pastikan Cloudflare/LoadBalancer lain tidak membatasi.
