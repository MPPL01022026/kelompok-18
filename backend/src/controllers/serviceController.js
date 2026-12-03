import prisma from '../prisma.js';

export const getAllServices = async (req, res) => {
  try {
    const { category, search } = req.query;

    const where = {};
    if (category && category !== 'Semua') {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { code: { contains: search } },
        { description: { contains: search } }
      ];
    }

    const services = await prisma.service.findMany({
      where,
      orderBy: { code: 'asc' }
    });

    return res.status(200).json({
      success: true,
      count: services.length,
      data: services
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat data layanan servis.',
      error: error.message
    });
  }
};

export const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await prisma.service.findUnique({ where: { id } });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Layanan servis tidak ditemukan.'
      });
    }

    return res.status(200).json({
      success: true,
      data: service
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat detail layanan servis.',
      error: error.message
    });
  }
};

export const createService = async (req, res) => {
  try {
    const { name, category, durationMinutes, price, description } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Nama layanan dan tarif jasa wajib diisi.'
      });
    }

    const totalCount = await prisma.service.count();
    const code = `SRV-${String(totalCount + 1).padStart(3, '0')}`;

    const newService = await prisma.service.create({
      data: {
        code,
        name: name.trim(),
        category: category || 'Tambal Ban',
        durationMinutes: Number(durationMinutes) || 15,
        price: Number(price),
        description: description ? description.trim() : null
      }
    });

    return res.status(201).json({
      success: true,
      message: `Layanan "${newService.name}" berhasil ditambahkan.`,
      data: newService
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan layanan servis baru.',
      error: error.message
    });
  }
};

export const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, durationMinutes, price, description } = req.body;

    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Layanan servis tidak ditemukan.'
      });
    }

    const updated = await prisma.service.update({
      where: { id },
      data: {
        name: name !== undefined ? name.trim() : existing.name,
        category: category !== undefined ? category : existing.category,
        durationMinutes: durationMinutes !== undefined ? Number(durationMinutes) : existing.durationMinutes,
        price: price !== undefined ? Number(price) : existing.price,
        description: description !== undefined ? description.trim() : existing.description
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Data layanan servis berhasil diperbarui.',
      data: updated
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui layanan servis.',
      error: error.message
    });
  }
};

export const deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.service.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Layanan servis tidak ditemukan.'
      });
    }

    await prisma.service.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: `Layanan "${existing.name}" berhasil dihapus.`
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus layanan servis.',
      error: error.message
    });
  }
};

