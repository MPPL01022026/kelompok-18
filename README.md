<p align="center">
  <img src="assets/branding/readme-banner.gif" width="100%" alt="Klinik Ban Langsa — ban melaju dengan efek api" />
</p>

# Klinik Ban Langsa (Sistem Informasi Penjualan, Stok, dan Layanan)

Sistem informasi berbasis web yang responsif untuk mengelola transaksi penjualan produk ban dan oli, pencatatan layanan servis, manajemen stok inventaris, serta riwayat servis pelanggan pada bengkel Klinik Ban Langsa.

---

## Tim Pengembang (Kelompok 18 - MPPL)

- **Dosen Pengampu:** Ibu Cut Alna Fadila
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

## Manajemen Proyek & Dokumentasi

Aktivitas pengerjaan tugas dan alur sprint tim dipantau melalui Trello board berikut:
- [Trello Board - Klinik Ban Langsa](https://trello.com/b/aEOFUulL/klinik-ban-langsa)

Dokumentasi manajemen proyek lengkap tersedia di folder [`Documentation/`](./Documentation/):
- [01-project-schedule.md](./Documentation/01-project-schedule.md) — Jadwal proyek & milestone
- [02-resource-responsibility-plan.md](./Documentation/02-resource-responsibility-plan.md) — Pembagian peran & RACI
- [03-estimation-manday.md](./Documentation/03-estimation-manday.md) — Estimasi usaha (manday)
- [04-project-cost-estimation.md](./Documentation/04-project-cost-estimation.md) — Estimasi biaya proyek
- [05-risk-register.md](./Documentation/05-risk-register.md) — Register risiko & mitigasi
- [06-evaluation-plan.md](./Documentation/06-evaluation-plan.md) — Rencana evaluasi & skenario UAT
- [07-tracking-monitoring.md](./Documentation/07-tracking-monitoring.md) — Monitoring waktu, manday, biaya, dan EVA
- [08-change-log.md](./Documentation/08-change-log.md) — Log perubahan ruang lingkup
- [09-final-report.md](./Documentation/09-final-report.md) — Laporan akhir & evaluasi proyek

---

## Struktur Folder

```text
.
├── README.md
├── jalankan-sistem.bat          # Skrip cepat jalankan backend + frontend (Windows)
├── package.json                 # Skrip orkestrasi root
├── Documentation/               # Dokumen manajemen proyek (01–09)
├── assets/                      # Logo, banner, dan avatar README
├── backend/                     # REST API Express.js + Prisma
│   ├── docs/                    # Dokumentasi ERD & desain database
│   ├── postman/                 # Koleksi Postman API
│   ├── prisma/                  # Schema Prisma, seed.js, dan database lokal dev.db
│   └── src/                     # Controllers, routes, dan middleware JWT
└── frontend/                    # Aplikasi Web React + Vite
    ├── public/                  # Logo, animasi, dan foto bengkel/produk/layanan
    └── src/                     # Landing Page, modul Sprint 2–4, context, dan API service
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
