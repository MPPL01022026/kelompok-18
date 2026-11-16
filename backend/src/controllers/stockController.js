import prisma from '../prisma.js';

export const recordStockIn = async (req, res) => {
  try {
    const { invoiceNumber, supplierName, date, items, notes } = req.body;

    if (!invoiceNumber || !supplierName || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Nomor faktur, nama pemasok, dan daftar barang masuk wajib diisi.'
      });
    }

    const cleanInvoice = invoiceNumber.trim();
    const existing = await prisma.stockIn.findUnique({
      where: { invoiceNumber: cleanInvoice }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Nomor faktur "${cleanInvoice}" sudah pernah dicatat sebelumnya.`
      });
    }

    // Execute atomic transaction for stock in + product stock increment
    const result = await prisma.$transaction(async (tx) => {
      let totalCost = 0;
      const formattedItems = [];

      for (const item of items) {
        const prod = await tx.product.findUnique({ where: { id: item.productId } });
        if (!prod) {
          throw new Error(`Produk dengan ID ${item.productId} tidak ditemukan.`);
        }

        const qty = Number(item.quantity) || 1;
        const cost = Number(item.costPrice !== undefined ? item.costPrice : prod.costPrice);
        const subtotal = qty * cost;
        totalCost += subtotal;

        formattedItems.push({
          productId: prod.id,
          quantity: qty,
          costPrice: cost,
          subtotal
        });

        // Increment product stock and update latest cost price
        await tx.product.update({
          where: { id: prod.id },
          data: {
            stock: { increment: qty },
            costPrice: cost
          }
        });
      }

      const stockIn = await tx.stockIn.create({
        data: {
          invoiceNumber: cleanInvoice,
          supplierName: supplierName.trim(),
          date: date ? new Date(date) : new Date(),
          totalCost,
          receiverName: req.user?.name || 'Admin Gudang',
          notes: notes ? notes.trim() : null,
          userId: req.user?.id || null,
          items: {
            create: formattedItems
          }
        },
        include: {
          items: {
            include: { product: true }
          }
        }
      });

      return stockIn;
    });

    return res.status(201).json({
      success: true,
      message: `Penerimaan stok dari pemasok "${supplierName}" berhasil dicatat (+${result.items.reduce((a, b) => a + b.quantity, 0)} unit).`,
      data: result
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mencatat penerimaan stok masuk.',
      error: error.message
    });
  }
};

export const getAllStockIn = async (req, res) => {
  try {
    const stockIns = await prisma.stockIn.findMany({
      include: {
        items: {
          include: { product: true }
        }
      },
      orderBy: { date: 'desc' }
    });

    return res.status(200).json({
      success: true,
      count: stockIns.length,
      data: stockIns
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat riwayat stok masuk.',
      error: error.message
    });
  }
};

export const getLowStockAlerts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { stock: 'asc' }
    });

    const lowStockProducts = products.filter(p => p.stock <= p.minStock);

    return res.status(200).json({
      success: true,
      count: lowStockProducts.length,
      criticalCount: lowStockProducts.filter(p => p.stock <= 2).length,
      data: lowStockProducts
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat data peringatan stok menipis.',
      error: error.message
    });
  }
};

