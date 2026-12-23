<p align="center">
  <img src="assets/branding/readme-banner.gif" width="100%" alt="Klinik Ban Langsa — ban melaju dengan efek api" />
</p>

# Klinik Ban Langsa (Sistem Informasi Penjualan, Stok, dan Layanan)

Sistem informasi berbasis web yang responsif untuk mengelola transaksi penjualan produk ban dan oli, pencatatan layanan servis, manajemen stok inventaris, serta riwayat servis pelanggan pada bengkel Klinik Ban Langsa.

---

## Tim Pengembang (Kelompok 18 - MPPL)

- **Dosen Pengampu:** Ibu Cut Alna Fadhilla TA
- **Sponsor / Pemilik Usaha:** Furqan Nul Fatah (Owner Klinik Ban Langsa)

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/team/muhammad-fitra-fuadi.gif" width="210" alt="Avatar Muhammad Fitra Fuadi" /><br />
      <strong>Muhammad Fitra Fuadi</strong><br />
      <sub>Project Manager</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/team/ammra-musharra-akhbharieq.gif" width="210" alt="Avatar Ammra Musharra Akbharieq" /><br />
      <strong>Ammra Musharra Akbharieq</strong><br />
      <sub>Developer</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/team/muhammad-rizal-syahrul-ramadhan.gif" width="210" alt="Avatar Muhammad Rizal Syahrul Ramadhan" /><br />
      <strong>Muhammad Rizal Syahrul Ramadhan</strong><br />
      <sub>Developer</sub>
    </td>
  </tr>
</table>

---

## Demo Aplikasi Online & Akses Cepat

Sistem dapat langsung dicoba secara daring melalui GitHub Pages tanpa instalasi lokal:

- **URL Live Website:** [https://mppl01022026.github.io/kelompok-18/](https://mppl01022026.github.io/kelompok-18/)
- **Akun Demo:** Pemilik / Admin (`admin` / `admin123`) &bull; Kasir POS (`kasir` / `kasir123`)
- **Media Presentasi:** [Presentasi_Klinik_Ban_Langsa_Kelompok18.pptx](./Presentasi_Klinik_Ban_Langsa_Kelompok18.pptx) &bull; [QR Code Polos](./qr-klinik-ban-langsa.png) &bull; [Poster QR Presentasi](./qr-poster-presentasi-klinik-ban.png)

---

## Dokumentasi Proyek (Tahap 1–5 MPPL)

Seluruh laporan tahapan manajemen proyek perangkat lunak Kelompok 18 tersusun sebagai berikut:

| Tahap | Fokus Tahapan | Format | Dokumen / Tautan |
| :---: | :--- | :---: | :--- |
| **Tahap 1** | *Project Initiation - Concept* | PDF | [Kelompok 18_Tahap 1 Project Initiation - Concept.pdf](./Kelompok%2018_Tahap%201%20Project%20Initiation%20-%20Concept.pdf) |
| **Tahap 2** | *Project Planning* | Lark Wiki | [Kelompok 18_Tahap 2 Project Planning](https://kjpeli4w9sar.jp.larksuite.com/wiki/TNuuwY8iYidyz4k9ukMja60Wpzb?from=from_copylink) |
| **Tahap 3** | *Project Execution* | PDF | [Kelompok 18_Tahap 3 Project Execution.pdf](./Kelompok%2018_Tahap%203%20Project%20Execution.pdf) |
| **Tahap 4** | *Monitoring & Controlling* | PDF | [Kelompok 18_Tahap 4 Monitoring & Controlling.pdf](./Kelompok%2018_Tahap%204%20Monitoring%20%26%20Controlling.pdf) |
| **Tahap 5** | *Project Closure* | PDF | [Kelompok 18_Tahap 5 Project Closure.pdf](./Kelompok%2018_Tahap%205%20Project%20Closure.pdf) |

---

## Fitur Utama

- **Login Multi-Role:** Pembagian hak akses antara Pemilik (Admin) dan Kasir.
- **Master Data:** Pengelolaan katalog produk (ban luar, ban dalam, oli), jenis layanan (tambal tip top, hot press, vacum gun, tambal dalam, ganti oli), dan data pelanggan.
- **Transaksi dan Cetak Nota:** Pencatatan transaksi penjualan produk dan jasa secara atomik, pemotongan stok otomatis, serta cetak nota kasir.
- **Manajemen Stok:** Pemantauan stok terkini, pencatatan stok masuk dari pemasok, dan peringatan stok menipis.
- **Riwayat Servis dan Pengingat Ganti Oli:** Penyimpanan riwayat servis kendaraan pelanggan dan penentuan jadwal ganti oli berikutnya.
- **Dashboard dan Laporan:** Laporan penjualan harian/bulanan, posisi dan mutasi stok, serta rekap pendapatan jasa.

---

## Teknologi yang Digunakan

| Bagian | Teknologi |
| :--- | :--- |
| Frontend | React 19 + Vite 8 |
| Panggilan API | Axios |
| Backend | Node.js + Express.js (REST API) |
| ORM | Prisma 6 |
| Database | SQLite (pengembangan lokal) & PostgreSQL (`schema.postgresql.prisma`) |
| Autentikasi | JWT + bcryptjs |
| Manajemen Proyek | Trello |
| Pemodelan Sistem | draw.io (ERD dan Use Case) |

---

## Manajemen Proyek

Aktivitas pengerjaan tugas dan alur sprint tim dipantau melalui Trello board berikut:
- [Trello Board - Klinik Ban Langsa](https://trello.com/b/aEOFUulL/klinik-ban-langsa)

---

## Struktur Folder

```text
.
├── README.md
├── jalankan-sistem.bat                                     # Skrip cepat jalankan backend + frontend (Windows)
├── package.json                                            # Skrip orkestrasi root
├── Kelompok 18_Tahap 1 Project Initiation - Concept.pdf    # Laporan Tahap 1
├── Kelompok 18_Tahap 3 Project Execution.pdf               # Laporan Tahap 3
├── Kelompok 18_Tahap 4 Monitoring & Controlling.pdf        # Laporan Tahap 4
├── Kelompok 18_Tahap 5 Project Closure.pdf                 # Laporan Tahap 5
├── Presentasi_Klinik_Ban_Langsa_Kelompok18.pptx            # Slide presentasi final
├── qr-klinik-ban-langsa.png                                # QR Code akses sistem (1024x1024)
├── qr-poster-presentasi-klinik-ban.png                     # Poster QR Code presentasi
├── .github/workflows/deploy.yml                            # Workflow CI/CD deploy GitHub Pages
├── assets/                                                 # Logo, banner, dan avatar README
├── backend/                                                # REST API Express.js + Prisma
│   ├── docs/                                               # Dokumentasi ERD & desain database
│   ├── postman/                                            # Koleksi Postman API
│   ├── prisma/                                             # Schema Prisma, seed.js, dan database lokal dev.db
│   └── src/                                                # Controllers, routes, dan middleware JWT
└── frontend/                                               # Aplikasi Web React + Vite
    ├── public/                                             # Logo, animasi, dan foto bengkel/produk/layanan
    └── src/                                                # Landing Page, modul Sprint 2–4, context, dan API service
```

---

## Menjalankan Aplikasi

### Prasyarat
- Node.js 20.19+ atau 22.12+ (direkomendasikan Node.js 22 LTS)
- SQLite (sudah tersedia langsung melalui `backend/prisma/dev.db`), atau PostgreSQL menggunakan `backend/prisma/schema.postgresql.prisma`

### 1. Setup Backend
```bash
cd backend
npm install
# Buat file .env dengan:
# PORT=5000
# DATABASE_URL="file:./dev.db"
# JWT_SECRET="klinik-ban-langsa-jwt-secret"
# JWT_EXPIRES_IN="7d"
npx prisma generate
npm run dev
```

### 2. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```

Atau jalankan keduanya sekaligus di Windows menggunakan `jalankan-sistem.bat`.
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000/api` (Health check: `http://localhost:5000/api/health`)

### Akun Demo Default
| Peran | Username | Password |
| :--- | :--- | :--- |
| Pemilik (Admin) | `admin` | `admin123` |
| Kasir | `kasir` | `kasir123` |
