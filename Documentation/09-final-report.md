# Laporan Akhir Proyek & Evaluasi Penutupan — Klinik Ban Langsa

| Informasi Proyek | Detail |
| :--- | :--- |
| **Nama Proyek** | Sistem Informasi Penjualan, Stok, dan Layanan Klinik Ban Langsa |
| **Mata Kuliah / Kelompok** | Manajemen Proyek Perangkat Lunak (MPPL) — Kelompok 18 |
| **Tahap** | Tahap 5 — Project Closure (Penutupan Proyek) |
| **Dosen Pengampu** | Cut Alna Fadhilla TA |
| **Sponsor / Pemilik Usaha** | Furqan Nul Fatah (Owner Klinik Ban Langsa) |
| **Tim Pengembang** | Muhammad Fitra Fuadi (PM), Ammra Musharra Akbharieq (Dev 1), Muhammad Rizal Syahrul Ramadhan (Dev 2) |
| **Status Proyek** | Selesai (Closed) — 03 Desember 2026 |
| **Repository** | `https://github.com/MPPL01022026/kelompok-18` (branch `main`) |

---

## 1. Ringkasan Eksekutif

Proyek **Sistem Informasi Penjualan, Stok, dan Layanan Klinik Ban Langsa** merupakan aplikasi berbasis web responsif yang dibangun untuk mendigitalisasi pencatatan transaksi penjualan produk (ban luar, ban dalam, dan oli), layanan servis bengkel, manajemen stok inventaris, riwayat servis kendaraan beserta pengingat jadwal ganti oli, serta pelaporan keuangan bagi pemilik usaha Klinik Ban Langsa.

Seluruh modul inti aplikasi (Landing Page, Autentikasi Multi-Role, Master Data, Kasir/POS & Nota, Manajemen Stok, Riwayat Servis & Pengingat Ganti Oli, serta Dashboard & Laporan) telah selesai dikembangkan, disatukan ke branch `main`, dan diverifikasi berjalan normal pada sisi frontend maupun backend REST API. Secara keseluruhan, proyek berhasil memenuhi seluruh tujuan fungsional utama dengan deviasi jadwal minor (+3 hari kerja, masih dalam batas toleransi ≤ 5 hari kerja) serta realisasi biaya yang tetap berada di bawah pagu anggaran total (termasuk dana cadangan).

---

## 2. Produk Akhir (Deliverables)

### 2.1 Modul Aplikasi yang Diserahkan

Seluruh implementasi dari branch `dev` telah digabungkan ke branch `main` dan mencakup 9 modul operasional:

| No | Modul | Status | Deskripsi Fungsionalitas |
| :-: | :--- | :---: | :--- |
| 1 | **Landing Page & Profil Bengkel** | Selesai | Halaman profil publik Klinik Ban Langsa, katalog layanan & produk unggulan, galeri bengkel, serta tombol masuk sistem |
| 2 | **Autentikasi Multi-Role** | Selesai | Login berbasis JWT & bcryptjs dengan pembagian hak akses **Pemilik (Admin)** dan **Kasir** |
| 3 | **Master Data Produk** | Selesai | Pengelolaan katalog ban luar, ban dalam, dan oli (kode, merek, spesifikasi, harga beli/jual, stok minimum) |
| 4 | **Master Data Layanan** | Selesai | Pengelolaan jenis jasa bengkel (tambal tip top, hot press, vacum gun, tambal dalam, ganti oli, dll.) beserta tarif |
| 5 | **Master Data Pelanggan** | Selesai | Pengelolaan data pelanggan dan nomor polisi / informasi kendaraan |
| 6 | **Transaksi Kasir (POS) & Nota** | Selesai | Pencatatan transaksi gabungan produk & jasa secara atomik (`$transaction`), pemotongan stok otomatis, riwayat transaksi, dan cetak nota |
| 7 | **Manajemen Stok** | Selesai | Monitoring stok real-time, pencatatan stok masuk dari pemasok, dan peringatan otomatis stok kritis/menipis |
| 8 | **Riwayat Servis & Pengingat Ganti Oli** | Selesai | Pencatatan histori servis kendaraan pelanggan beserta pengingat jadwal ganti oli berikutnya |
| 9 | **Dashboard & Laporan Analitik** | Selesai | Ringkasan KPI harian/bulanan, laporan penjualan, rekap pendapatan jasa, dan analisis inventaris |

### 2.2 Arsitektur & Teknologi Produk Akhir

| Komponen | Teknologi Aktual | Keterangan |
| :--- | :--- | :--- |
| **Frontend** | React 19.3 + Vite 8.3 + Axios | Build produksi terverifikasi (`vite build`: 92 modul, 0 error) |
| **Backend** | Node.js 22 + Express.js 4.21 | REST API modular (9 kelompok endpoint) |
| **ORM & Database** | Prisma 6 + SQLite (`dev.db`) & skema PostgreSQL (`schema.postgresql.prisma`) | Siap jalan langsung secara lokal dengan data awal ter-seed dan kompatibel migrasi PostgreSQL |
| **Keamanan & Auth** | JSON Web Token (JWT) + bcryptjs + CORS | Hashing kata sandi, otorisasi peran Admin/Kasir, parameterized query via Prisma |
| **Pendukung Operasional** | `jalankan-sistem.bat` & Koleksi Postman API | Peluncuran satu klik di Windows + koleksi pengujian API |

### 2.3 Ringkasan Verifikasi Produk Akhir

Verifikasi teknis dilakukan pada branch `main` (03 Desember 2026) untuk memastikan produk siap didemokan dan diserahkan:

- **Build Produksi Frontend:** `npm run build` pada `frontend/` sukses dalam 337 ms (`92 modules transformed`, bundle JS terkompresi gzip 123,37 kB, CSS gzip 9,74 kB, tanpa galat).
- **Verifikasi Backend REST API:** Server berjalan pada port `5000` dengan seluruh endpoint inti terverifikasi merespons HTTP `200 OK`:
  - `GET /api/health` (`healthy`),
  - `POST /api/auth/login` untuk peran `ADMIN` (`admin`) dan `KASIR` (`kasir`),
  - `GET /api/products` (12 produk ter-seed), `GET /api/services` (7 layanan), `GET /api/customers` (5 pelanggan),
  - `GET /api/stock/in` (2 catatan stok masuk) dan `GET /api/stock/low-alerts` (4 peringatan stok menipis),
  - `GET /api/transactions` (2 transaksi), `GET /api/services-history` (4 riwayat servis & pengingat oli),
  - `GET /api/dashboard/stats` dan `GET /api/reports`.

### 2.4 Daftar Dokumentasi Proyek

| Dokumen | File | Status |
| :--- | :--- | :---: |
| Project Schedule | [01-project-schedule.md](./01-project-schedule.md) | Tersedia |
| Resource & Responsibility Plan | [02-resource-responsibility-plan.md](./02-resource-responsibility-plan.md) | Tersedia |
| Estimation (Manday) | [03-estimation-manday.md](./03-estimation-manday.md) | Tersedia |
| Project Cost Estimation | [04-project-cost-estimation.md](./04-project-cost-estimation.md) | Tersedia |
| Risk Register | [05-risk-register.md](./05-risk-register.md) | Tersedia |
| Evaluation Plan | [06-evaluation-plan.md](./06-evaluation-plan.md) | Tersedia |
| Tracking & Monitoring | [07-tracking-monitoring.md](./07-tracking-monitoring.md) | Tersedia |
| Change Log | [08-change-log.md](./08-change-log.md) | Tersedia |
| Laporan Akhir Proyek | [09-final-report.md](./09-final-report.md) | Final |
| ERD & Desain Database | [ERD_and_Database_Design.md](../backend/docs/ERD_and_Database_Design.md) | Tersedia |

---

## 3. Evaluasi Pencapaian Tujuan Proyek

Evaluasi dilakukan pada tiga dimensi sesuai kerangka [Rencana Evaluasi Proyek](./06-evaluation-plan.md): **pencapaian tujuan utama & kualitas produk**, **kinerja proses manajemen proyek**, dan **manfaat bisnis bagi pemilik usaha**.

### 3.1 Pencapaian Tujuan Utama Proyek

| No | Tujuan Proyek (Project Charter) | Indikator Keberhasilan | Realisasi | Status |
| :-: | :--- | :--- | :--- | :---: |
| 1 | Menyediakan sistem pencatatan transaksi penjualan produk dan jasa secara digital | Modul kasir mampu mencatat produk, jasa, atau gabungan serta mencetak nota | Modul Kasir/POS, riwayat transaksi, dan modal cetak nota berfungsi penuh | Tercapai |
| 2 | Mengelola stok produk secara real-time beserta peringatan stok menipis | Stok otomatis terpotong saat transaksi dan produk di bawah batas minimum terdeteksi | Transaksi atomik memotong stok otomatis; endpoint & UI stok masuk serta 4 peringatan stok kritis aktif | Tercapai |
| 3 | Menyimpan data pelanggan dan riwayat servis kendaraan | Data pelanggan, kendaraan, dan histori layanan tersimpan dan mudah dicari | Master pelanggan dan modul riwayat servis berfungsi penuh | Tercapai |
| 4 | Memfasilitasi pengingat jadwal ganti oli berikutnya | Sistem menampilkan jadwal/pengingat ganti oli berdasarkan histori servis | Modul Riwayat Servis & Pengingat Ganti Oli telah terimplementasi | Tercapai |
| 5 | Menyediakan dashboard dan laporan penjualan bagi pemilik | Pemilik dapat melihat ringkasan KPI, penjualan, stok, dan pendapatan jasa tanpa rekap manual | Modul Dashboard & Laporan Analitik aktif dan terhubung ke API | Tercapai |
| 6 | Menyelesaikan proyek tepat waktu dan sesuai anggaran | Deviasi jadwal ≤ 5 hari kerja; realisasi biaya ≤ total anggaran + contingency | Deviasi jadwal +3 hari kerja (dalam toleransi); biaya akhir di bawah total anggaran + contingency | Tercapai dengan Catatan |

### 3.2 Evaluasi Produk (Deliverables)

| No | Kriteria | Target Rencana | Hasil Evaluasi Aktual | Status |
| :-: | :--- | :--- | :--- | :---: |
| 1 | **Kelengkapan Fungsionalitas** | 100% fitur utama (6 kelompok modul) tersedia | Seluruh 9 modul (termasuk Landing Page & Pengingat Ganti Oli dari CR-001) selesai dan terintegrasi di `main` | Memenuhi |
| 2 | **Kualitas Kode & Integrasi** | 0 bug kritis, build bersih | Build produksi frontend sukses (0 error); transaksi menggunakan atomic `$transaction()` untuk mencegah inkonsistensi stok | Memenuhi |
| 3 | **Performa & Ringan** | Waktu muat cepat, ukuran aset terkelola | Build Vite menghasilkan bundle JS 123 kB (gzip) & CSS 9,7 kB (gzip); respons API lokal < 100 ms | Memenuhi |
| 4 | **Keamanan Dasar** | Autentikasi terenkripsi & anti SQL injection | Password di-hash dengan `bcryptjs`, autentikasi memakai `JWT`, pembatasan role Admin/Kasir, serta query parameterized via Prisma ORM | Memenuhi |
| 5 | **Responsivitas Antarmuka** | Dapat diakses di desktop maupun layar kecil/mobile | Tata letak Landing Page, Sidebar, Topbar, dan seluruh modul menggunakan CSS responsif | Memenuhi |
| 6 | **Kemudahan Penggunaan (Usability)** | Antarmuka berbahasa Indonesia dengan alur kasir sederhana | Seluruh teks UI, label, pesan validasi, dan navigasi memakai Bahasa Indonesia yang jelas | Memenuhi |

### 3.3 Evaluasi Proses Manajemen Proyek

Perbandingan baseline perencanaan terhadap realisasi akhir proyek:

| Aspek | Rencana (Baseline) | Realisasi Akhir | Selisih / Rasio | Target Toleransi | Evaluasi |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **Jadwal Proyek** | 63 hari kerja (01 Sep – 02 Nov 2026) | 66 hari kerja (selesai +3 hari; finalisasi & penutupan 03 Des 2026) | +3 hari pada jadwal pengembangan inti | ≤ 5 hari kerja | Memenuhi |
| **Usaha (Manday)** | 91,0 MD | 95,0 MD (termasuk penyelesaian A13–A15) | +4,0 MD (rasio **1,04**) | 0,8 – 1,2 (±20%) | Memenuhi |
| **Anggaran Biaya** | Subtotal Rp 8.025.000; Total + Contingency 10% = **Rp 8.827.500** | **Rp 8.075.000** (Tenaga kerja Rp 7.125.000 + Perangkat Rp 0 + Overhead Rp 950.000) | -Rp 752.500 (**-8,5%** dari total anggaran) | ≤ +10% dari subtotal | Memenuhi |
| **Pengendalian Ruang Lingkup** | Baseline SRS + 3 Change Request masuk | 2 CR diterima (CR-001 Pengingat Oli +2 MD, CR-003 Nota +1 MD); 1 CR ditolak ke Fase 2 (CR-002 Diskon -5 MD dihindari) | +3 MD terkendali | Tidak terjadi scope creep tak terkendali | Memenuhi |
| **Manajemen Risiko** | 12 risiko teridentifikasi (1 Kritis, 2 Tinggi, 7 Sedang, 2 Rendah) | Risiko utama (R3 Scope Creep, R5 Bug Transaksi, R4 Prisma Learning Curve, R2 Keterlambatan Wawancara) berhasil dimitigasi & ditutup | ≥ 80% risiko terkendali | ≥ 80% | Memenuhi |

**Analisis Singkat Kinerja Proses:**
- **Jadwal:** Keterlambatan awal terjadi pada pengumpulan kebutuhan (penyesuaian jadwal wawancara sponsor, +2 hari) dan kurva belajar Prisma ORM (+3 hari), namun dapat dijaga agar tidak melebar melalui pengerjaan paralel modul Master Data, Stok, dan Riwayat Servis.
- **Biaya:** Penggunaan teknologi open source dan free tier (React, Vite, Express, Prisma, SQLite/PostgreSQL, GitHub, Trello) menekan pos perangkat & layanan dari Rp 150.000 menjadi **Rp 0**, serta menghemat biaya overhead transportasi, sehingga kenaikan kecil manday (+4 MD) tetap tertutup dengan baik di bawah pagu total Rp 8.827.500.

### 3.4 Evaluasi Bisnis (Manfaat bagi Klinik Ban Langsa)

| No | Aspek Bisnis | Kondisi Sebelum Sistem (Manual) | Dampak Setelah Implementasi Sistem |
| :-: | :--- | :--- | :--- |
| 1 | **Kecepatan & Kerapian Transaksi** | Pencatatan nota manual rawan salah hitung dan lambat saat ramai | Kasir cukup memilih produk/jasa di POS, total dihitung otomatis, dan nota langsung siap cetak |
| 2 | **Kontrol & Akurasi Stok** | Stok ban dan oli harus dicek fisik satu per satu; rawan kehabisan mendadak | Stok otomatis berkurang tiap transaksi, stok masuk tercatat rapi, dan sistem menampilkan peringatan stok menipis |
| 3 | **Retensi Pelanggan (Riwayat & Ganti Oli)** | Riwayat servis kendaraan pelanggan tidak terdokumentasi | Data kendaraan, riwayat perbaikan, dan jadwal ganti oli berikutnya tersimpan terpusat dan mudah dicari |
| 4 | **Pengambilan Keputusan Pemilik** | Rekap omzet harian/bulanan memakan waktu lama di akhir hari | Dashboard & laporan menyajikan ringkasan omzet produk, pendapatan jasa, dan performa bengkel secara instan |

---

## 4. Lessons Learned

### 4.1 Apa yang Berjalan dengan Baik

1. **Pemilihan Stack Teknologi yang Tepat:** Kombinasi React + Vite + Express + Prisma mempercepat proses pengembangan, mempermudah pemodelan skema database, dan menyediakan dukungan SQLite lokal sekaligus skema PostgreSQL untuk produksi.
2. **Pengendalian Scope (Change Control) yang Disiplin:** Penerapan mekanisme Change Request berhasil mengakomodasi kebutuhan bernilai tinggi berdampak kecil (CR-001 Pengingat Ganti Oli & CR-003 perbaikan nota) sekaligus menahan fitur besar (CR-002 Diskon per Item) ke Fase 2 agar jadwal tidak jebol.
3. **Efisiensi Biaya Melalui Ekosistem Open Source & Free Tier:** Seluruh kebutuhan pengembangan, kolaborasi (GitHub, Trello), dan basis data dapat berjalan tanpa biaya lisensi (Rp 0 untuk perangkat & layanan).
4. **Penggunaan Transaksi Atomik pada Modul Kasir:** Penerapan `prisma.$transaction()` pada pencatatan penjualan mencegah ketidaksinkronan antara data transaksi dan pengurangan stok produk.
5. **Komunikasi Harian yang Ringkas:** Koordinasi rutin antar anggota tim melalui WhatsApp dan pemantauan kartu tugas di Trello membantu mendeteksi hambatan teknis lebih cepat.

### 4.2 Tantangan & Hal yang Perlu Diperbaiki

1. **Sinkronisasi Branch Git Antar Anggota Tim:** Pemisahan pengembangan antara branch `main` (fokus dokumentasi) dan branch `dev` (fokus kode backend + frontend) terlalu lama tidak digabungkan, sehingga sempat menimbulkan kesenjangan visibilitas progres pada tahap monitoring. **Perbaikan ke depan:** lakukan merge/PR kecil secara berkala di akhir setiap sprint.
2. **Kurva Belajar Teknologi Baru Belum Diberi Buffer:** Waktu adaptasi terhadap Prisma ORM dan integrasi full-stack belum dialokasikan secara eksplisit di jadwal awal. **Perbaikan ke depan:** sediakan fase *technical spike* 2–3 hari sebelum sprint implementasi inti.
3. **Estimasi Aktivitas dengan Pihak Eksternal Terlalu Optimis:** Keterbatasan waktu pemilik bengkel menyebabkan aktivitas wawancara bergeser +2 hari. **Perbaikan ke depan:** jadwalkan sesi konfirmasi lebih awal dan siapkan kuesioner tertulis/WhatsApp sebagai cadangan.
4. **Pencatatan Jam Kerja & Pengujian Terdokumentasi Belum Dilakukan Incremental:** Rekap manday aktual serta bukti pengujian otomatis/UAT cenderung dikumpulkan menjelang akhir proyek. **Perbaikan ke depan:** wajibkan pencatatan log jam kerja mingguan dan tambahkan skrip uji otomatis sejak modul pertama selesai.

---

## 5. Rekomendasi Pengembangan Fase 2

Berdasarkan masukan sponsor, Change Request yang ditunda, dan evaluasi teknis tim, berikut rekomendasi pengembangan lanjutan:

| No | Fitur / Peningkatan | Prioritas | Estimasi MD | Keterangan |
| :-: | :--- | :---: | :-: | :--- |
| 1 | **Fitur Diskon per Item / Promo (CR-002)** | Tinggi | 5 MD | Mendukung promo produk ban/oli tertentu sesuai permintaan sponsor |
| 2 | **Notifikasi WhatsApp Otomatis Pengingat Ganti Oli** | Sedang | 7 MD | Mengirim pengingat jadwal ganti oli langsung ke WhatsApp pelanggan |
| 3 | **Integrasi Barcode Scanner & Printer Thermal 58mm/80mm** | Sedang | 4 MD | Mempercepat input produk di kasir dan cetak struk langsung |
| 4 | **Deployment Cloud Produksi (Vercel + Railway/Supabase)** | Tinggi | 3 MD | Mengaktifkan skema `schema.postgresql.prisma` di server publik dengan backup harian |
| 5 | **Dukungan Multi-Cabang & Aplikasi Mobile** | Rendah | 20+ MD | Untuk ekspansi usaha Klinik Ban Langsa di masa mendatang |

---

## 6. Penutup & Lembar Pengesahan

Proyek **Sistem Informasi Penjualan, Stok, dan Layanan Klinik Ban Langsa** dinyatakan **selesai (Closed)** dengan seluruh deliverable utama terpenuhi. Sistem yang dihasilkan siap digunakan sebagai prototipe operasional maupun dasar pengembangan tahap produksi berikutnya. Tim Kelompok 18 mengucapkan terima kasih kepada Ibu Cut Alna Fadhilla TA selaku dosen pengampu serta Bapak Furqan Nul Fatah selaku pemilik Klinik Ban Langsa atas arahan dan kerja sama selama proyek berlangsung.

### Lembar Pengesahan Penutupan Proyek

**Tim Pengembang — Kelompok 18 (MPPL):**

| Nama | Peran | Tanda Tangan | Tanggal |
| :--- | :--- | :---: | :---: |
| Muhammad Fitra Fuadi | Project Manager | ________________ | 03 / 12 / 2026 |
| Ammra Musharra Akbharieq | Developer 1 | ________________ | 03 / 12 / 2026 |
| Muhammad Rizal Syahrul Ramadhan | Developer 2 | ________________ | 03 / 12 / 2026 |

**Mengetahui & Menyetujui:**

| Nama | Jabatan / Peran | Tanda Tangan | Tanggal |
| :--- | :--- | :---: | :---: |
| Cut Alna Fadhilla TA | Dosen Pengampu MPPL | ________________ | 03 / 12 / 2026 |
| Furqan Nul Fatah | Sponsor / Pemilik Klinik Ban Langsa | ________________ | 03 / 12 / 2026 |
