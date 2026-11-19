import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Memulai Seeding Database Klinik Ban Langsa ---');

  // 1. SEED USERS [Sprint 2.5]
  console.log('Seeding Pengguna (Admin & Kasir)...');
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const kasirPasswordHash = await bcrypt.hash('kasir123', 10);

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: adminPasswordHash,
      name: 'Furqan Nul Fatah (Owner)',
      role: 'ADMIN',
      phone: '0852-6012-3456'
    }
  });

  const kasir = await prisma.user.upsert({
    where: { username: 'kasir' },
    update: {},
    create: {
      username: 'kasir',
      password: kasirPasswordHash,
      name: 'Ammra Musharra (Kasir)',
      role: 'KASIR',
      phone: '0812-3456-7890'
    }
  });

  console.log(`User Admin: ${admin.username} (Password: admin123)`);
  console.log(`User Kasir: ${kasir.username} (Password: kasir123)`);

  // 2. SEED MASTER DATA PRODUK [Sprint 2.6]
  console.log('Seeding Master Data Produk (Ban & Oli)...');
  const productsData = [
    {
      code: 'PRD-001',
      name: 'Ban Luar IRC NR73 80/90-14 (Tubeless)',
      category: 'Ban Luar',
      brand: 'IRC',
      specification: '80/90-14 Tubeless Matic',
      costPrice: 155000,
      sellingPrice: 195000,
      stock: 12,
      minStock: 5,
      unit: 'pcs'
    },
    {
      code: 'PRD-002',
      name: 'Ban Luar Maxxis Victra S98 90/80-14 (Tubeless)',
      category: 'Ban Luar',
      brand: 'Maxxis',
      specification: '90/80-14 Soft Compound',
      costPrice: 210000,
      sellingPrice: 260000,
      stock: 3, // Kritis [Sprint 3.2]
      minStock: 5,
      unit: 'pcs'
    },
    {
      code: 'PRD-003',
      name: 'Ban Luar FDR Flemino 90/90-14 (Tubeless)',
      category: 'Ban Luar',
      brand: 'FDR',
      specification: '90/90-14 Matic Belakang',
      costPrice: 160000,
      sellingPrice: 200000,
      stock: 8,
      minStock: 4,
      unit: 'pcs'
    },
    {
      code: 'PRD-004',
      name: 'Ban Luar Dunlop TT902 70/90-17 (Tube Type)',
      category: 'Ban Luar',
      brand: 'Dunlop',
      specification: '70/90-17 Bebek Depan',
      costPrice: 145000,
      sellingPrice: 185000,
      stock: 2, // Kritis [Sprint 3.2]
      minStock: 4,
      unit: 'pcs'
    },
    {
      code: 'PRD-005',
      name: 'Ban Luar Swallow Samurai 80/90-14',
      category: 'Ban Luar',
      brand: 'Swallow',
      specification: '80/90-14 All-weather',
      costPrice: 130000,
      sellingPrice: 165000,
      stock: 15,
      minStock: 5,
      unit: 'pcs'
    },
    {
      code: 'PRD-006',
      name: 'Ban Dalam IRC 2.50/2.75-17',
      category: 'Ban Dalam',
      brand: 'IRC',
      specification: 'Ukuran Ring 17 Bebek',
      costPrice: 28000,
      sellingPrice: 40000,
      stock: 25,
      minStock: 10,
      unit: 'pcs'
    },
    {
      code: 'PRD-007',
      name: 'Ban Dalam Swallow 2.75/3.00-14',
      category: 'Ban Dalam',
      brand: 'Swallow',
      specification: 'Ukuran Ring 14 Matic Belakang',
      costPrice: 25000,
      sellingPrice: 35000,
      stock: 4, // Kritis [Sprint 3.2]
      minStock: 8,
      unit: 'pcs'
    },
    {
      code: 'PRD-008',
      name: 'Ban Dalam Kingland 70/90-17',
      category: 'Ban Dalam',
      brand: 'Kingland',
      specification: 'Ukuran Ring 17 Karet Tebal',
      costPrice: 22000,
      sellingPrice: 32000,
      stock: 18,
      minStock: 6,
      unit: 'pcs'
    },
    {
      code: 'PRD-009',
      name: 'Oli Mesin Yamalube Matic Silver 0.8L',
      category: 'Oli',
      brand: 'Yamalube',
      specification: 'SAE 20W-40 800ml Matic',
      costPrice: 42000,
      sellingPrice: 55000,
      stock: 14,
      minStock: 6,
      unit: 'botol'
    },
    {
      code: 'PRD-010',
      name: 'Oli Mesin Castrol Power 1 4T 10W-40 0.8L',
      category: 'Oli',
      brand: 'Castrol',
      specification: '10W-40 Synthetic Blend 800ml',
      costPrice: 52000,
      sellingPrice: 68000,
      stock: 2, // Kritis [Sprint 3.2]
      minStock: 5,
      unit: 'botol'
    },
    {
      code: 'PRD-011',
      name: 'Oli Mesin Shell Advance AX7 Matic 10W-40',
      category: 'Oli',
      brand: 'Shell',
      specification: '10W-40 Scooter Synthetic 800ml',
      costPrice: 50000,
      sellingPrice: 65000,
      stock: 10,
      minStock: 5,
      unit: 'botol'
    },
    {
      code: 'PRD-012',
      name: 'Oli Gardan Yamalube Gear Motor 100ml',
      category: 'Oli',
      brand: 'Yamalube',
      specification: 'Oli Transmisi Matic 100ml',
      costPrice: 14000,
      sellingPrice: 20000,
      stock: 22,
      minStock: 8,
      unit: 'botol'
    }
  ];

  const createdProducts = {};
  for (const item of productsData) {
    const p = await prisma.product.upsert({
      where: { code: item.code },
      update: {},
      create: item
    });
    createdProducts[item.code] = p;
  }

  // 3. SEED MASTER DATA LAYANAN SERVIS [Sprint 2.7]
  console.log('Seeding Master Data Layanan Servis & Tarif...');
  const servicesData = [
    {
      code: 'SRV-001',
      name: 'Tambal Tip Top (Press Dingin Dari Dalam)',
      category: 'Tambal Ban',
      durationMinutes: 20,
      price: 35000,
      description: 'Tambal ban tubeless metode profesional dari dalam menggunakan rubber patch tip top, aman & tidak merusak serat kawat ban.'
    },
    {
      code: 'SRV-002',
      name: 'Hot Press (Tambal Bakar Vulkanisir)',
      category: 'Tambal Ban',
      durationMinutes: 30,
      price: 45000,
      description: 'Pemanasan elemen vulkanisir khusus untuk sobekan ban besar atau bocor samping (sidewall) dengan daya rekat permanen.'
    },
    {
      code: 'SRV-003',
      name: 'Tambal Vacum Gun (Cacing Tubeless Luar)',
      category: 'Tambal Ban',
      durationMinutes: 5,
      price: 15000,
      description: 'Metode darurat tusuk string dari luar tanpa bongkar pelek, cepat & praktis.'
    },
    {
      code: 'SRV-004',
      name: 'Tambal Ban Dalam (Tube Type)',
      category: 'Tambal Ban',
      durationMinutes: 15,
      price: 20000,
      description: 'Bongkar pasang ban dalam, pengecekan sumber paku pada ban luar, dan penambalan karet bakar / kompon.'
    },
    {
      code: 'SRV-005',
      name: 'Jasa Ganti Oli Mesin & Gardan',
      category: 'Ganti Oli',
      durationMinutes: 10,
      price: 10000,
      description: 'Jasa kuras oli lama hingga tuntas, pembersihan baut oli & filter sederhana, pengisian oli baru.'
    },
    {
      code: 'SRV-006',
      name: 'Bongkar Pasang Ban Luar Baru',
      category: 'Bongkar Pasang',
      durationMinutes: 15,
      price: 15000,
      description: 'Jasa pemasangan ban baru ke pelek motor matic/bebek menggunakan cairan khusus anti karat pelek.'
    },
    {
      code: 'SRV-007',
      name: 'Kuras & Isi Angin Nitrogen (2 Roda)',
      category: 'Lainnya',
      durationMinutes: 5,
      price: 10000,
      description: 'Pengisian gas nitrogen murni untuk kestabilan tekanan dan mengurangi pemuaian suhu di dalam ban.'
    }
  ];

  const createdServices = {};
  for (const s of servicesData) {
    const srv = await prisma.service.upsert({
      where: { code: s.code },
      update: {},
      create: s
    });
    createdServices[s.code] = srv;
  }

  // 4. SEED PELANGGAN & KENDARAAN [Sprint 2.8]
  console.log('Seeding Master Data Pelanggan & Kendaraan...');
  const customersData = [
    {
      code: 'CUST-001',
      name: 'Furqan Nul Fatah',
      phone: '0852-6012-3456',
      address: 'Jl. A. Yani No. 12, Gampong Jawa, Langsa',
      totalVisits: 4,
      lastVisit: new Date('2026-10-31'),
      vehicle: {
        plateNumber: 'BL 4521 FQ',
        model: 'Yamaha NMAX 155 (Hitam)',
        vehicleType: 'MOTOR',
        notes: 'Ban belakang ukuran 140/70-13'
      }
    },
    {
      code: 'CUST-002',
      name: 'Tgk. Ruslan Efendi',
      phone: '0812-7788-9900',
      address: 'Dusun Meurandeh, Langsa Lama',
      totalVisits: 2,
      lastVisit: new Date('2026-10-24'),
      vehicle: {
        plateNumber: 'BL 5890 KL',
        model: 'Honda Vario 160 (Putih)',
        vehicleType: 'MOTOR',
        notes: 'Rutin ganti oli Yamalube'
      }
    },
    {
      code: 'CUST-003',
      name: 'Syarifah Nurul',
      phone: '0823-9081-2233',
      address: 'PB Seuleumak, Langsa Baro',
      totalVisits: 3,
      lastVisit: new Date('2026-10-31'),
      vehicle: {
        plateNumber: 'BL 3144 AB',
        model: 'Honda Beat Street (Matte Black)',
        vehicleType: 'MOTOR',
        notes: 'Sering servis tambal cacing'
      }
    },
    {
      code: 'CUST-004',
      name: 'Budi Santoso',
      phone: '0853-1122-4455',
      address: 'Sungai Paoh, Langsa Barat',
      totalVisits: 1,
      lastVisit: new Date('2026-10-18'),
      vehicle: {
        plateNumber: 'BL 1689 DF',
        model: 'Yamaha Aerox 155 (Cyber City)',
        vehicleType: 'MOTOR',
        notes: 'Ban depan tubeless IRC'
      }
    },
    {
      code: 'CUST-005',
      name: 'Ibu Cut Alna Fadila',
      phone: '0811-6800-1234',
      address: 'Paya Bujok Beuramo, Kota Langsa',
      totalVisits: 5,
      lastVisit: new Date('2026-10-29'),
      vehicle: {
        plateNumber: 'BL 1205 QA',
        model: 'Honda Scoopy Prestige (Green)',
        vehicleType: 'MOTOR',
        notes: 'Pelanggan prioritas bengkel'
      }
    }
  ];

  const createdCustomers = {};
  for (const c of customersData) {
    const cust = await prisma.customer.upsert({
      where: { code: c.code },
      update: {},
      create: {
        code: c.code,
        name: c.name,
        phone: c.phone,
        address: c.address,
        totalVisits: c.totalVisits,
        lastVisit: c.lastVisit,
        vehicles: {
          create: c.vehicle
        }
      },
      include: { vehicles: true }
    });
    createdCustomers[c.code] = cust;
  }

  // 5. SEED PENCATATAN STOK MASUK [Sprint 3.1]
  console.log('Seeding Riwayat Stok Masuk Pemasok...');
  const stockInsData = [
    {
      invoiceNumber: 'INV-SUP-20261025-01',
      supplierName: 'PT Indotire Sumatra Abadi (Distributor IRC)',
      date: new Date('2026-10-25'),
      totalCost: 3100000,
      receiverName: 'Furqan (Owner)',
      notes: 'Restock mingguan, kondisi barang bagus.',
      userId: admin.id,
      items: [
        {
          productId: createdProducts['PRD-001'].id,
          quantity: 20,
          costPrice: 155000,
          subtotal: 3100000
        }
      ]
    },
    {
      invoiceNumber: 'INV-SUP-20261028-02',
      supplierName: 'CV Sumber Pelumas Sumatra (Distributor Shell & Castrol)',
      date: new Date('2026-10-28'),
      totalCost: 1008000,
      receiverName: 'Ammra (Kasir)',
      notes: 'Pengiriman 1 karton isi 24 botol.',
      userId: kasir.id,
      items: [
        {
          productId: createdProducts['PRD-009'].id,
          quantity: 24,
          costPrice: 42000,
          subtotal: 1008000
        }
      ]
    }
  ];

  for (const s of stockInsData) {
    const existing = await prisma.stockIn.findUnique({ where: { invoiceNumber: s.invoiceNumber } });
    if (!existing) {
      await prisma.stockIn.create({
        data: {
          invoiceNumber: s.invoiceNumber,
          supplierName: s.supplierName,
          date: s.date,
          totalCost: s.totalCost,
          receiverName: s.receiverName,
          notes: s.notes,
          userId: s.userId,
          items: {
            create: s.items
          }
        }
      });
    }
  }

  // 6. SEED SAMPLE TRANSAKSI & DETAIL KASIR [Sprint 3.4 & 3.5]
  console.log('Seeding Sample Transaksi Kasir...');
  const sampleTransactions = [
    {
      invoiceNumber: 'TRX-20261031-001',
      date: new Date('2026-10-31T09:15:00'),
      cashierName: 'Ammra Musharra',
      userId: kasir.id,
      customerId: createdCustomers['CUST-001'].id,
      customerName: 'Furqan Nul Fatah',
      plateNumber: 'BL 4521 FQ',
      vehicleId: createdCustomers['CUST-001'].vehicles[0].id,
      customerType: 'TERDAFTAR',
      subtotal: 230000,
      discount: 0,
      total: 230000,
      paymentMethod: 'TUNAI',
      amountPaid: 250000,
      change: 20000,
      status: 'LUNAS',
      items: [
        {
          itemType: 'PRODUCT',
          productId: createdProducts['PRD-001'].id,
          itemName: 'Ban Luar IRC NR73 80/90-14 (Tubeless)',
          itemCategory: 'Ban Luar',
          price: 195000,
          quantity: 1,
          subtotal: 195000
        },
        {
          itemType: 'SERVICE',
          serviceId: createdServices['SRV-001'].id,
          itemName: 'Tambal Tip Top (Press Dingin Dari Dalam)',
          itemCategory: 'Tambal Ban',
          price: 35000,
          quantity: 1,
          subtotal: 35000
        }
      ]
    },
    {
      invoiceNumber: 'TRX-20261031-002',
      date: new Date('2026-10-31T10:40:00'),
      cashierName: 'Ammra Musharra',
      userId: kasir.id,
      customerId: createdCustomers['CUST-003'].id,
      customerName: 'Syarifah Nurul',
      plateNumber: 'BL 3144 AB',
      vehicleId: createdCustomers['CUST-003'].vehicles[0].id,
      customerType: 'TERDAFTAR',
      subtotal: 65000,
      discount: 0,
      total: 65000,
      paymentMethod: 'QRIS',
      amountPaid: 65000,
      change: 0,
      status: 'LUNAS',
      items: [
        {
          itemType: 'PRODUCT',
          productId: createdProducts['PRD-009'].id,
          itemName: 'Oli Mesin Yamalube Matic Silver 0.8L',
          itemCategory: 'Oli',
          price: 55000,
          quantity: 1,
          subtotal: 55000
        },
        {
          itemType: 'SERVICE',
          serviceId: createdServices['SRV-005'].id,
          itemName: 'Jasa Ganti Oli Mesin & Gardan',
          itemCategory: 'Ganti Oli',
          price: 10000,
          quantity: 1,
          subtotal: 10000
        }
      ]
    }
  ];

  for (const t of sampleTransactions) {
    const existing = await prisma.transaction.findUnique({ where: { invoiceNumber: t.invoiceNumber } });
    if (!existing) {
      await prisma.transaction.create({
        data: {
          invoiceNumber: t.invoiceNumber,
          date: t.date,
          cashierName: t.cashierName,
          userId: t.userId,
          customerId: t.customerId,
          customerName: t.customerName,
          plateNumber: t.plateNumber,
          vehicleId: t.vehicleId,
          customerType: t.customerType,
          subtotal: t.subtotal,
          discount: t.discount,
          total: t.total,
          paymentMethod: t.paymentMethod,
          amountPaid: t.amountPaid,
          change: t.change,
          status: t.status,
          items: {
            create: t.items
          }
        }
      });
    }
  }

  // 7. SEED RIWAYAT SERVIS & REMINDER GANTI OLI [Sprint 4.1]
  console.log('Seeding Riwayat Servis & Reminder Ganti Oli Kendaraan...');
  const v1 = await prisma.vehicle.findUnique({ where: { plateNumber: 'BL 4521 FQ' } });
  const v2 = await prisma.vehicle.findUnique({ where: { plateNumber: 'BL 5890 KL' } });
  const v3 = await prisma.vehicle.findUnique({ where: { plateNumber: 'BL 3144 AB' } });
  const v4 = await prisma.vehicle.findUnique({ where: { plateNumber: 'BL 1205 QA' } });

  const serviceRecordsData = [
    {
      vehicleId: v1.id,
      customerId: v1.customerId,
      serviceDate: new Date('2026-10-31'),
      serviceType: 'Ganti Oli Mesin & Gardan',
      currentKm: 12450,
      nextServiceKm: 14450,
      nextServiceDate: new Date('2026-12-15'),
      oilBrand: 'Yamalube Matic Silver 0.8L',
      technician: 'Rizal Syahrul',
      notes: 'Kondisi v-belt aman, filter udara bersih.',
      status: 'UPCOMING'
    },
    {
      vehicleId: v2.id,
      customerId: v2.customerId,
      serviceDate: new Date('2026-10-05'),
      serviceType: 'Ganti Oli Mesin',
      currentKm: 18200,
      nextServiceKm: 20200,
      nextServiceDate: new Date('2026-11-15'),
      oilBrand: 'Castrol Power 1 4T 10W-40',
      technician: 'Ammra Musharra',
      notes: 'Oli mesin agak hitam saat dikuras. Direkomendasikan ganti tepat waktu.',
      status: 'DUE' // Jatuh tempo
    },
    {
      vehicleId: v3.id,
      customerId: v3.customerId,
      serviceDate: new Date('2026-10-20'),
      serviceType: 'Ganti Oli + Tambal Tubeless',
      currentKm: 8100,
      nextServiceKm: 10100,
      nextServiceDate: new Date('2026-11-25'),
      oilBrand: 'Shell Advance AX7 Matic',
      technician: 'Rizal Syahrul',
      notes: 'Ban belakang ditambal tip top press dingin.',
      status: 'UPCOMING'
    },
    {
      vehicleId: v4.id,
      customerId: v4.customerId,
      serviceDate: new Date('2026-10-29'),
      serviceType: 'Servis Ringan & Ganti Oli',
      currentKm: 5600,
      nextServiceKm: 7600,
      nextServiceDate: new Date('2026-12-12'),
      oilBrand: 'Federal Ultratec 20W-50',
      technician: 'Ammra Musharra',
      notes: 'Tekanan angin ban depan/belakang diisi nitrogen murni.',
      status: 'UPCOMING'
    }
  ];

  for (const s of serviceRecordsData) {
    const existing = await prisma.serviceRecord.findFirst({
      where: {
        vehicleId: s.vehicleId,
        serviceDate: s.serviceDate
      }
    });

    if (!existing) {
      await prisma.serviceRecord.create({
        data: s
      });
    }
  }

  console.log('--- SEEDING DATABASE SELESAI DENGAN SUKSES! ---');
}

main()
  .catch((e) => {
    console.error('Error saat seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

