import prisma from '../prisma.js';

export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // 1. Ambil seluruh transaksi LUNAS
    const allLunasTx = await prisma.transaction.findMany({
      where: { status: 'LUNAS' },
      include: { items: true },
      orderBy: { date: 'desc' }
    });

    // 2. Hitung Omset Hari Ini & Bulan Ini
    const todayTx = allLunasTx.filter((t) => new Date(t.date) >= startOfToday);
    const monthTx = allLunasTx.filter((t) => new Date(t.date) >= startOfMonth);

    const todayRevenue = todayTx.reduce((acc, t) => acc + t.total, 0);
    const monthRevenue = monthTx.reduce((acc, t) => acc + t.total, 0);
    const totalLifetimeRevenue = allLunasTx.reduce((acc, t) => acc + t.total, 0);

    // 3. Hitung Produk Terlaris & Layanan Paling Sering
    const productSalesMap = {};
    const serviceSalesMap = {};

    allLunasTx.forEach((tx) => {
      tx.items.forEach((item) => {
        if (item.itemType === 'PRODUCT') {
          if (!productSalesMap[item.itemName]) {
            productSalesMap[item.itemName] = {
              name: item.itemName,
              category: item.itemCategory,
              quantity: 0,
              totalRevenue: 0
            };
          }
          productSalesMap[item.itemName].quantity += item.quantity;
          productSalesMap[item.itemName].totalRevenue += item.subtotal;
        } else if (item.itemType === 'SERVICE') {
          if (!serviceSalesMap[item.itemName]) {
            serviceSalesMap[item.itemName] = {
              name: item.itemName,
              category: item.itemCategory,
              count: 0,
              totalRevenue: 0
            };
          }
          serviceSalesMap[item.itemName].count += item.quantity;
          serviceSalesMap[item.itemName].totalRevenue += item.subtotal;
        }
      });
    });

    const bestSellingProducts = Object.values(productSalesMap)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const topServices = Object.values(serviceSalesMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // 4. Hitung Tren Penjualan 7 Hari Terakhir
    const daysTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const nextD = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);

      const dayTx = allLunasTx.filter((t) => {
        const txDate = new Date(t.date);
        return txDate >= d && txDate < nextD;
      });

      const dayRevenue = dayTx.reduce((acc, t) => acc + t.total, 0);
      const dayName = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });

      daysTrend.push({
        date: d.toISOString().split('T')[0],
        label: dayName,
        revenue: dayRevenue,
        transactionCount: dayTx.length
      });
    }

    // 5. Posisi Stok & Ambang Kritis
    const products = await prisma.product.findMany();
    const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
    const totalInventoryValue = products.reduce((acc, p) => acc + p.stock * p.costPrice, 0);

    // 6. Transaksi Terbaru
    const recentTransactions = await prisma.transaction.findMany({
      take: 6,
      orderBy: { date: 'desc' },
      select: {
        id: true,
        invoiceNumber: true,
        date: true,
        cashierName: true,
        customerName: true,
        plateNumber: true,
        total: true,
        status: true,
        paymentMethod: true
      }
    });

    // 7. Total Pelanggan & Reminder Terdekat
    const totalCustomers = await prisma.customer.count();
    const overdueReminders = await prisma.serviceRecord.count({
      where: {
        nextServiceDate: { lte: now },
        status: { not: 'COMPLETED' }
      }
    });

    return res.status(200).json({
      success: true,
      data: {
        todayRevenue,
        monthRevenue,
        totalLifetimeRevenue,
        todayTransactionsCount: todayTx.length,
        monthTransactionsCount: monthTx.length,
        totalCustomers,
        lowStockCount,
        totalInventoryValue,
        overdueReminders,
        daysTrend,
        bestSellingProducts,
        topServices,
        recentTransactions
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat analitik dashboard.',
      error: error.message
    });
  }
};

