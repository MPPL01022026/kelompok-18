import prisma from '../prisma.js';

export const createTransaction = async (req, res) => {
  try {
    const {
      customerId,
      customerName,
      plateNumber,
      customerType,
      items,
      discount = 0,
      paymentMethod = 'TUNAI',
      amountPaid
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Keranjang transaksi tidak boleh kosong.'
      });
    }

    if (!plateNumber) {
      return res.status(400).json({
        success: false,
        message: 'Nomor plat kendaraan wajib diisi.'
      });
    }

    // ATOMIC TRANSACTION EXECUTION VIA prisma.$transaction [Sprint 3.4]
    const createdTransaction = await prisma.$transaction(async (tx) => {
      let calculatedSubtotal = 0;
      const formattedItems = [];

      // 1. Validasi stok dan siapkan data item
      for (const item of items) {
        if (item.itemType === 'PRODUCT' || item.type === 'produk') {
          const product = await tx.product.findUnique({
            where: { id: item.productId || item.id }
          });

          if (!product) {
            throw new Error(`Produk dengan ID ${item.productId || item.id} tidak ditemukan.`);
          }

          const qty = Number(item.quantity || item.qty) || 1;
          if (product.stock < qty) {
            throw new Error(
              `Stok "${product.name}" tidak mencukupi! Sisa stok saat ini hanya ${product.stock} unit, diminta ${qty} unit.`
            );
          }

          const price = Number(item.price || product.sellingPrice);
          const subtotal = price * qty;
          calculatedSubtotal += subtotal;

          formattedItems.push({
            itemType: 'PRODUCT',
            productId: product.id,
            serviceId: null,
            itemName: product.name,
            itemCategory: product.category,
            price,
            quantity: qty,
            subtotal
          });

          // Potong Stok Produk Otomatis secara Atomik
          await tx.product.update({
            where: { id: product.id },
            data: {
              stock: { decrement: qty }
            }
          });
        } else if (item.itemType === 'SERVICE' || item.type === 'layanan') {
          const service = await tx.service.findUnique({
            where: { id: item.serviceId || item.id }
          });

          if (!service) {
            throw new Error(`Layanan servis dengan ID ${item.serviceId || item.id} tidak ditemukan.`);
          }

          const qty = Number(item.quantity || item.qty) || 1;
          const price = Number(item.price || service.price);
          const subtotal = price * qty;
          calculatedSubtotal += subtotal;

          formattedItems.push({
            itemType: 'SERVICE',
            productId: null,
            serviceId: service.id,
            itemName: service.name,
            itemCategory: service.category,
            price,
            quantity: qty,
            subtotal
          });
        }
      }

      const disc = Number(discount) || 0;
      const finalTotal = Math.max(0, calculatedSubtotal - disc);
      const paid = paymentMethod === 'TUNAI' ? Number(amountPaid) : finalTotal;

      if (paymentMethod === 'TUNAI' && paid < finalTotal) {
        throw new Error(`Uang pembayaran tunai (Rp ${paid.toLocaleString('id-ID')}) kurang dari total tagihan (Rp ${finalTotal.toLocaleString('id-ID')}).`);
      }

      const change = paymentMethod === 'TUNAI' ? paid - finalTotal : 0;

      // 2. Generate Nomor Faktur Unik TRX-YYYYMMDD-XXX
      const now = new Date();
      const datePrefix = `TRX-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
      const countToday = await tx.transaction.count({
        where: {
          invoiceNumber: { startsWith: datePrefix }
        }
      });
      const invoiceNumber = `${datePrefix}-${String(countToday + 1).padStart(3, '0')}`;

      // 3. Simpan Transaksi Header & Detail Items
      const transaction = await tx.transaction.create({
        data: {
          invoiceNumber,
          date: now,
          cashierName: req.user?.name || 'Kasir Klinik Ban',
          userId: req.user?.id || null,
          customerId: customerId || null,
          customerName: customerName ? customerName.trim() : 'Pelanggan Umum',
          plateNumber: plateNumber.trim().toUpperCase(),
          customerType: customerId ? 'TERDAFTAR' : 'UMUM',
          subtotal: calculatedSubtotal,
          discount: disc,
          total: finalTotal,
          paymentMethod,
          amountPaid: paid,
          change,
          status: 'LUNAS',
          items: {
            create: formattedItems
          }
        },
        include: {
          items: true
        }
      });

      // 4. Update riwayat kunjungan jika pelanggan terdaftar [Sprint 2.8]
      if (customerId) {
        await tx.customer.update({
          where: { id: customerId },
          data: {
            totalVisits: { increment: 1 },
            lastVisit: now
          }
        });
      }

      return transaction;
    });

    return res.status(201).json({
      success: true,
      message: `Transaksi kasir ${createdTransaction.invoiceNumber} berhasil diselesaikan.`,
      data: createdTransaction
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Gagal memproses transaksi kasir.'
    });
  }
};

// FITUR PEMBATALAN TRANSAKSI (VOID) & ROLLBACK STOK [Sprint 3.5]
export const voidTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const existing = await prisma.transaction.findUnique({
      where: { id },
      include: { items: true }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Transaksi tidak ditemukan.'
      });
    }

    if (existing.status === 'VOID') {
      return res.status(400).json({
        success: false,
        message: 'Transaksi ini sudah berstatus VOID sebelumnya.'
      });
    }

    // ATOMIC ROLLBACK VIA prisma.$transaction [Sprint 3.5]
    const voidedTransaction = await prisma.$transaction(async (tx) => {
      // 1. Rollback seluruh stok produk yang ada di transaksi ini
      for (const item of existing.items) {
        if (item.itemType === 'PRODUCT' && item.productId) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { increment: item.quantity }
            }
          });
        }
      }

      // 2. Tandai status transaksi menjadi VOID
      const updated = await tx.transaction.update({
        where: { id },
        data: {
          status: 'VOID',
          voidReason: reason || 'Dibatalkan oleh kasir/admin',
          voidAt: new Date(),
          voidBy: req.user?.name || 'Kasir / Admin'
        },
        include: { items: true }
      });

      return updated;
    });

    return res.status(200).json({
      success: true,
      message: `Transaksi ${voidedTransaction.invoiceNumber} berhasil di-VOID. Seluruh stok barang telah di-rollback secara otomatis ke gudang.`,
      data: voidedTransaction
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal membatalkan transaksi.',
      error: error.message
    });
  }
};

export const getAllTransactions = async (req, res) => {
  try {
    const { status, search, date } = req.query;

    const where = {};
    if (status && status !== 'Semua') {
      where.status = status.toUpperCase();
    }

    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search } },
        { customerName: { contains: search } },
        { plateNumber: { contains: search } },
        { cashierName: { contains: search } }
      ];
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        items: true
      },
      orderBy: { date: 'desc' }
    });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat riwayat transaksi.',
      error: error.message
    });
  }
};

export const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        items: true,
        customer: true,
        vehicle: true
      }
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaksi tidak ditemukan.'
      });
    }

    return res.status(200).json({
      success: true,
      data: transaction
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat detail transaksi.',
      error: error.message
    });
  }
};

