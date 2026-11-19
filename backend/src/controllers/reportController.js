import prisma from '../prisma.js';

export const getFinancialReports = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const where = { status: 'LUNAS' };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.date.lte = end;
      }
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        items: {
          include: {
            product: { select: { costPrice: true } }
          }
        }
      },
      orderBy: { date: 'desc' }
    });

    // Kalkulasi Rekapitulasi
    let totalGrossRevenue = 0;
    let totalDiscount = 0;
    let totalNetRevenue = 0;
    let totalProductCost = 0; // HPP
    let totalProductRevenue = 0;
    let totalServiceRevenue = 0;

    const productReportMap = {};
    const serviceReportMap = {};
    const paymentMethodMap = { TUNAI: 0, QRIS: 0, TRANSFER: 0 };

    transactions.forEach((tx) => {
      totalGrossRevenue += tx.subtotal;
      totalDiscount += tx.discount;
      totalNetRevenue += tx.total;

      const method = (tx.paymentMethod || 'TUNAI').toUpperCase();
      if (paymentMethodMap[method] !== undefined) {
        paymentMethodMap[method] += tx.total;
      } else {
        paymentMethodMap[method] = tx.total;
      }

      tx.items.forEach((item) => {
        if (item.itemType === 'PRODUCT') {
          totalProductRevenue += item.subtotal;
          const cost = item.product?.costPrice || (item.price * 0.75); // estimasi jika tidak ada
          const itemHpp = cost * item.quantity;
          totalProductCost += itemHpp;

          if (!productReportMap[item.itemName]) {
            productReportMap[item.itemName] = {
              name: item.itemName,
              category: item.itemCategory || 'Produk',
              quantity: 0,
              sellingPriceAvg: item.price,
              costPriceAvg: cost,
              totalRevenue: 0,
              totalCost: 0,
              grossProfit: 0
            };
          }

          productReportMap[item.itemName].quantity += item.quantity;
          productReportMap[item.itemName].totalRevenue += item.subtotal;
          productReportMap[item.itemName].totalCost += itemHpp;
          productReportMap[item.itemName].grossProfit += (item.subtotal - itemHpp);
        } else if (item.itemType === 'SERVICE') {
          totalServiceRevenue += item.subtotal;

          if (!serviceReportMap[item.itemName]) {
            serviceReportMap[item.itemName] = {
              name: item.itemName,
              category: item.itemCategory || 'Layanan Servis',
              count: 0,
              priceAvg: item.price,
              totalRevenue: 0
            };
          }

          serviceReportMap[item.itemName].count += item.quantity;
          serviceReportMap[item.itemName].totalRevenue += item.subtotal;
        }
      });
    });

    const productReport = Object.values(productReportMap).sort((a, b) => b.totalRevenue - a.totalRevenue);
    const serviceReport = Object.values(serviceReportMap).sort((a, b) => b.totalRevenue - a.totalRevenue);
    const grossProfitProducts = totalProductRevenue - totalProductCost;
    const totalOperatingProfit = grossProfitProducts + totalServiceRevenue - totalDiscount;

    return res.status(200).json({
      success: true,
      period: {
        startDate: startDate || 'Awal',
        endDate: endDate || 'Sekarang'
      },
      summary: {
        totalTransactionsCount: transactions.length,
        totalGrossRevenue,
        totalDiscount,
        totalNetRevenue,
        totalProductRevenue,
        totalProductCost, // HPP Modal
        grossProfitProducts,
        totalServiceRevenue,
        totalOperatingProfit, // Laba Kotor Bersih
        averageBasketSize: transactions.length > 0 ? Math.round(totalNetRevenue / transactions.length) : 0
      },
      paymentMethods: paymentMethodMap,
      productReport,
      serviceReport,
      transactions: transactions.map((t) => ({
        id: t.id,
        invoiceNumber: t.invoiceNumber,
        date: t.date,
        cashier: t.cashierName,
        customer: t.customerName,
        plate: t.plateNumber,
        subtotal: t.subtotal,
        discount: t.discount,
        total: t.total,
        method: t.paymentMethod
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghasilkan rekapitulasi laporan.',
      error: error.message
    });
  }
};

