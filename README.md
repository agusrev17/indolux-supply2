# IndoLux Supply — Premium Electrical E-Commerce

Website e-commerce resmi untuk **IndoLux Supply (Indolux Elektrik Ngawi)** — toko dan distributor perlengkapan listrik profesional di Ngawi, Jawa Timur.

- **Nama Usaha:** Indolux Elektrik Ngawi
- **Alamat:** Jl. Basuki Rahmat No.128, Besaran, Karangasri, Kec. Ngawi, Kabupaten Ngawi, Jawa Timur 63218.
- **Email:** Indoluxsupply@gmail.com
- **WhatsApp:** 08169651164

---

## Arsitektur & Tech Stack

- **Frontend:** React 18, Vite, JavaScript (JSX), Tailwind CSS, Framer Motion (`reducedMotion="user"`), Lucide React, React Router DOM (lazy-loaded routes).
- **Backend:** Vercel Serverless Functions (`/api/**`) berbasis Node.js ESM.
- **Database:** Neon PostgreSQL (`@neondatabase/serverless`) melalui **Storage Adapter Pattern** (`api/_lib/db/index.js`) sehingga penyedia database dapat diganti tanpa mengubah logika bisnis.
- **Image Hosting:** Cloudinary (upload terautentikasi dari Dashboard Admin melalui `POST /api/admin/upload`).
- **Payment Gateway:** DOKU Checkout API v1 (QRIS, Virtual Account, E-Wallet, Kartu Kredit/Debit) dengan verifikasi `HMACSHA256` signature pada webhook `POST /api/webhooks/doku`.

---

## Struktur Direktori

```
indolux-supply/
├── api/                     # Vercel Serverless Functions
│   ├── _lib/                # Auth (scrypt + JWT), DOKU signer, rate limiter, DB adapter
│   ├── admin/               # Endpoint admin terproteksi cookie HTTP-only
│   ├── orders/              # Cek status pesanan terverifikasi
│   ├── payment/             # Pembuatan sesi pembayaran DOKU
│   ├── products/            # API katalog & detail produk publik
│   ├── webhooks/            # Webhook notifikasi pembayaran DOKU
│   ├── settings.js          # Pengaturan toko publik
│   ├── setup.js             # Inisialisasi schema, seed 16 produk, & admin pertama
│   └── sitemap.js           # Dynamic XML Sitemap
├── public/
│   ├── images/              # Logo IndoLux & 16 foto produk awal katalog
│   └── robots.txt
├── scripts/
│   └── seed.mjs             # Script CLI untuk seed database
├── src/
│   ├── components/          # Header, Footer, CartDrawer, ProductCard, SeoHead
│   ├── context/             # CartContext (LocalStorage) & SettingsContext
│   ├── layouts/             # StoreLayout & AdminLayout
│   ├── pages/               # Customer pages & Admin dashboard (/admin/*)
│   ├── services/            # REST API client
│   └── utils/               # Format IDR, WhatsApp URL, kategori, status badge
├── .env.example
├── vercel.json
└── package.json
```

---

## Panduan Konfigurasi Layanan (Free Tier)

### 1. Database (Neon PostgreSQL)
1. Daftar gratis di [neon.tech](https://neon.tech) dan buat project baru (pilih region `Singapore / ap-southeast-1` agar latensi ke Indonesia paling rendah).
2. Salin **Connection String** (contoh: `postgresql://user:pass@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`) untuk variabel `DATABASE_URL`.

### 2. Image Hosting (Cloudinary)
1. Daftar gratis di [cloudinary.com](https://cloudinary.com).
2. Dari Dashboard Cloudinary, catat `Cloud Name`, `API Key`, dan `API Secret` untuk variabel `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, dan `CLOUDINARY_API_SECRET`.

### 3. DOKU Payment Gateway
1. Masuk ke Dashboard DOKU (Sandbox atau Production).
2. Ambil `Client-Id` (`DOKU_CLIENT_ID`) dan `Secret Key` (`DOKU_SECRET_KEY`).
3. Atur **HTTP Notification / Webhook URL** di Dashboard DOKU ke:
   ```
   https://DOMAIN-VERCEL-ANDA.vercel.app/api/webhooks/doku
   ```
4. Pastikan metode pembayaran (QRIS, Virtual Account, E-Wallet, Kartu) sudah diaktifkan di dashboard merchant DOKU Anda.

---

## Panduan Deploy ke Vercel via Termux + GitHub

### Langkah 1: Ekstrak ZIP di Termux
```bash
pkg update && pkg install -y nodejs git unzip openssl-tool
unzip indolux-supply.zip -d indolux-supply
cd indolux-supply
```

### Langkah 2: Push ke GitHub
```bash
git init
git add .
git commit -m "Initial commit IndoLux Supply e-commerce"
git branch -M main
git remote add origin https://github.com/USERNAME/indolux-supply.git
git push -u origin main
```

### Langkah 3: Deploy di Vercel (CLI Termux atau Web)
**Opsi A — Langsung via Vercel CLI di Termux:**
```bash
npm i -g vercel
vercel login
vercel --prod
```
**Opsi B — Via Dashboard Web Vercel:**
1. Buka [vercel.com/new](https://vercel.com/new) dan impor repository GitHub `indolux-supply`.
2. Framework Preset otomatis terdeteksi sebagai **Vite**.

### Langkah 4: Isi Environment Variables di Vercel
Buka **Project Settings → Environment Variables** di Vercel, lalu tambahkan semua variabel sesuai `.env.example`:
- `DB_PROVIDER=neon`
- `DATABASE_URL=...`
- `ADMIN_JWT_SECRET=` *(buat 64 karakter acak dengan `openssl rand -hex 32` di Termux)*
- `SETUP_SECRET_TOKEN=` *(buat token rahasia satu kali pakai, mis. `openssl rand -hex 16`)*
- `DOKU_ENV=sandbox` *(ubah ke `production` saat live)*
- `DOKU_CLIENT_ID=...`
- `DOKU_SECRET_KEY=...`
- `CLOUDINARY_CLOUD_NAME=...`
- `CLOUDINARY_API_KEY=...`
- `CLOUDINARY_API_SECRET=...`
- `SITE_URL=https://domain-vercel-anda.vercel.app`
- `VITE_SITE_URL=https://domain-vercel-anda.vercel.app`

Setelah menambahkan environment variables, lakukan **Redeploy** di Vercel.

---

## Membuat Akun Admin Pertama & Seed 16 Produk Katalog

Setelah deploy berhasil, jalankan perintah `curl` berikut dari Termux untuk membuat tabel database, mengisi 16 produk awal dari katalog IndoLux, dan mendaftarkan akun admin pertama:

```bash
curl -X POST https://domain-vercel-anda.vercel.app/api/setup \
  -H "Content-Type: application/json" \
  -d '{
    "setupToken": "ISI_SETUP_SECRET_TOKEN_ANDA",
    "name": "Admin IndoLux",
    "email": "admin@indoluxsupply.id",
    "password": "PasswordKuatMinimal8Karakter!"
  }'
```

Setelah berhasil, buka `https://domain-vercel-anda.vercel.app/admin/login` untuk masuk ke Dashboard Admin!
