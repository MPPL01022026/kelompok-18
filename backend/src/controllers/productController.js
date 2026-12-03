import prisma from '../prisma.js';

export const getAllProducts = async (req, res) => {
  try {
    const { category, search, lowStockOnly } = req.query;

    const where = {};

    if (category && category !== 'Semua') {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { brand: { contains: search } },
        { code: { contains: search } },
        { specification: { contains: search } }
      ];
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { code: 'asc' }
    });

    // Filter low stock if requested [Sprint 3.2]
    const results = lowStockOnly === 'true'
      ? products.filter(p => p.stock <= p.minStock)
      : products;

    return res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat data produk.',
      error: error.message
    });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan.'
      });
    }

    return res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil data produk.',
      error: error.message
    });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, category, brand, specification, costPrice, sellingPrice, stock, minStock, unit } = req.body;

    if (!name || !category || !brand || costPrice === undefined || sellingPrice === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Nama, kategori, merk, harga beli, dan harga jual wajib diisi.'
      });
    }

    // Generate automatic product code PRD-XXX
    const totalCount = await prisma.product.count();
    const code = `PRD-${String(totalCount + 1).padStart(3, '0')}`;

    const newProduct = await prisma.product.create({
      data: {
        code,
        name: name.trim(),
        category,
        brand: brand.trim(),
        specification: specification ? specification.trim() : null,
        costPrice: Number(costPrice),
        sellingPrice: Number(sellingPrice),
        stock: Number(stock) || 0,
        minStock: Number(minStock) || 5,
        unit: unit || 'pcs'
      }
    });

    return res.status(201).json({
      success: true,
      message: `Produk "${newProduct.name}" berhasil ditambahkan.`,
      data: newProduct
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan produk baru.',
      error: error.message
    });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, brand, specification, costPrice, sellingPrice, stock, minStock, unit } = req.body;

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan untuk diperbarui.'
      });
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name: name !== undefined ? name.trim() : existing.name,
        category: category !== undefined ? category : existing.category,
        brand: brand !== undefined ? brand.trim() : existing.brand,
        specification: specification !== undefined ? specification.trim() : existing.specification,
        costPrice: costPrice !== undefined ? Number(costPrice) : existing.costPrice,
        sellingPrice: sellingPrice !== undefined ? Number(sellingPrice) : existing.sellingPrice,
        stock: stock !== undefined ? Number(stock) : existing.stock,
        minStock: minStock !== undefined ? Number(minStock) : existing.minStock,
        unit: unit !== undefined ? unit : existing.unit
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Data produk berhasil diperbarui.',
      data: updated
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui data produk.',
      error: error.message
    });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.product.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan.'
      });
    }

    await prisma.product.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: `Produk "${existing.name}" berhasil dihapus.`
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus produk.',
      error: error.message
    });
  }
};

