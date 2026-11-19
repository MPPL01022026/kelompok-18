# Perancangan ERD & Skema Database Relasional
## Sistem Informasi Penjualan, Stok, dan Layanan — Klinik Ban Langsa
**Kelompok 18 (MPPL)**  
**Dosen Pengampu:** Cut Alna Fadila  
**Sponsor / Owner:** Furqan Nul Fatah  

---

### 1. Diagram Entity-Relationship (ERD)

```mermaid
erDiagram
    User ||--o{ Transaction : "melayani transaksi kasir"
    User ||--o{ StockIn : "menerima barang pemasok"

    Customer ||--|{ Vehicle : "memiliki kendaraan"
    Customer ||--o{ Transaction : "melakukan transaksi"
    Vehicle ||--o{ Transaction : "diservis pada transaksi"

    Product ||--o{ StockInItem : "dicatat pada faktur masuk"
    StockIn ||--|{ StockInItem : "memiliki rincian barang"

    Transaction ||--|{ TransactionItem : "memiliki rincian item"
    Product ||--o{ TransactionItem : "terjual dalam transaksi"
    Service ||--o{ TransactionItem : "dikerjakan dalam transaksi"

    User {
        string id PK
        string username UK
        string password
        string name
        string role "ADMIN | KASIR"
        string phone
        datetime createdAt
    }

    Product {
        string id PK
        string code UK "PRD-001"
        string name
        string category "Ban Luar | Ban Dalam | Oli"
        string brand
        string specification
        float costPrice
        float sellingPrice
        int stock
        int minStock "Ambang batas peringatan kritis"
        string unit "pcs | botol | set"
    }

    Service {
        string id PK
        string code UK "SRV-001"
        string name "Tip Top | Hot Press | Ganti Oli"
        string category
        int durationMinutes
        float price
        string description
    }

    Customer {
        string id PK
        string code UK "CUST-001"
        string name
        string phone
        string address
        int totalVisits
        datetime lastVisit
    }

    Vehicle {
        string id PK
        string plateNumber UK "BL 4521 FQ"
        string model "Yamaha NMAX, dll."
        string vehicleType "MOTOR | MOBIL"
        string customerId FK
    }

    StockIn {
        string id PK
        string invoiceNumber UK "INV-SUP-..."
        string supplierName
        datetime date
        float totalCost
        string receiverName
        string userId FK
    }

    StockInItem {
        string id PK
        string stockInId FK
        string productId FK
        int quantity
        float costPrice
        float subtotal
    }

    Transaction {
        string id PK
        string invoiceNumber UK "TRX-YYYYMMDD-XXX"
        datetime date
        string cashierName
        string customerName
        string plateNumber
        string customerType "TERDAFTAR | UMUM"
        float subtotal
        float discount
        float total
        string paymentMethod "TUNAI | QRIS | TRANSFER"
        float amountPaid
        float change
        string status "LUNAS | VOID"
        string voidReason
        datetime voidAt
    }

    TransactionItem {
        string id PK
        string transactionId FK
        string itemType "PRODUCT | SERVICE"
        string productId FK
        string serviceId FK
        string itemName
        string itemCategory
        float price
        int quantity
        float subtotal
    }
```

---

### 2. Penjelasan Relasi & Integritas Data

1. **User (Admin & Kasir) [Sprint 2.5]**
   - Menghubungkan setiap sesi transaksi dan pencatatan stok masuk ke operator kasir/admin yang bertanggung jawab.
   - Kata sandi dienkripsi menggunakan `bcrypt` (10 rounds salt).

2. **Master Produk & Ambang Batas Stok [Sprint 2.6 & 3.2]**
   - Setiap produk memiliki atribut `minStock`. Ketika `stock <= minStock`, sistem secara otomatis memicu notifikasi visual (Badge Kritis dan Banner Restock).

3. **Master Layanan Servis [Sprint 2.7]**
   - Menyimpan tarif jasa tenaga teknisi dan estimasi durasi servis (Tambal Tip Top, Hot Press, Vacum Gun, Tambal Dalam, Ganti Oli Mesin & Gardan, dll.).

4. **Master Pelanggan & Kendaraan [Sprint 2.8]**
   - Relasi *one-to-many* antara `Customer` dan `Vehicle`. Nomor plat kendaraan bersifat unik dan terikat pada pelanggan terdaftar, sehingga riwayat servis dapat dilacak dengan presisi.

5. **Pencatatan Stok Masuk [Sprint 3.1]**
   - Relasi *master-detail* antara `StockIn` dan `StockInItem`. Saat faktur disimpan, kuantitas stok produk bertambah secara otomatis.

6. **Logika Transaksi Kasir Atomik & Void Rollback [Sprint 3.4 & 3.5]**
   - Dilakukan menggunakan transaksi atomik (`prisma.$transaction`).
   - Saat transaksi checkout berhasil: stok produk otomatis dipotong (`decrement`).
   - Saat transaksi dibatalkan (VOID): stok produk otomatis dikembalikan (`rollback` / `increment`) ke gudang bengkel secara konsisten.

