import prisma from '../prisma.js';

export const getAllCustomers = async (req, res) => {
  try {
    const { search } = req.query;

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { phone: { contains: search } },
        { code: { contains: search } },
        {
          vehicles: {
            some: {
              OR: [
                { plateNumber: { contains: search } },
                { model: { contains: search } }
              ]
            }
          }
        }
      ];
    }

    const customers = await prisma.customer.findMany({
      where,
      include: {
        vehicles: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({
      success: true,
      count: customers.length,
      data: customers
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat data pelanggan.',
      error: error.message
    });
  }
};

export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        vehicles: true,
        transactions: {
          orderBy: { date: 'desc' },
          take: 5
        }
      }
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Data pelanggan tidak ditemukan.'
      });
    }

    return res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat detail pelanggan.',
      error: error.message
    });
  }
};

export const createCustomer = async (req, res) => {
  try {
    const { name, phone, address, plateNumber, model, vehicleType, notes } = req.body;

    if (!name || !plateNumber) {
      return res.status(400).json({
        success: false,
        message: 'Nama pelanggan dan nomor plat kendaraan wajib diisi.'
      });
    }

    const totalCount = await prisma.customer.count();
    const code = `CUST-${String(totalCount + 1).padStart(3, '0')}`;

    // Check if plateNumber already exists
    const cleanPlate = plateNumber.trim().toUpperCase();
    const existingVehicle = await prisma.vehicle.findUnique({
      where: { plateNumber: cleanPlate }
    });

    if (existingVehicle) {
      return res.status(400).json({
        success: false,
        message: `Nomor plat "${cleanPlate}" sudah terdaftar pada pelanggan lain.`
      });
    }

    const newCustomer = await prisma.customer.create({
      data: {
        code,
        name: name.trim(),
        phone: phone ? phone.trim() : null,
        address: address ? address.trim() : null,
        totalVisits: 1,
        lastVisit: new Date(),
        vehicles: {
          create: {
            plateNumber: cleanPlate,
            model: model ? model.trim() : 'Motor Umum',
            vehicleType: vehicleType || 'MOTOR',
            notes: notes || null
          }
        }
      },
      include: {
        vehicles: true
      }
    });

    return res.status(201).json({
      success: true,
      message: `Pelanggan "${newCustomer.name}" (${cleanPlate}) berhasil didaftarkan.`,
      data: newCustomer
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mendaftarkan pelanggan baru.',
      error: error.message
    });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, address, plateNumber, model, vehicleType, notes } = req.body;

    const existing = await prisma.customer.findUnique({
      where: { id },
      include: { vehicles: true }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Data pelanggan tidak ditemukan.'
      });
    }

    const updatedCustomer = await prisma.$transaction(async (tx) => {
      const cust = await tx.customer.update({
        where: { id },
        data: {
          name: name !== undefined ? name.trim() : existing.name,
          phone: phone !== undefined ? phone.trim() : existing.phone,
          address: address !== undefined ? address.trim() : existing.address
        }
      });

      if (plateNumber || model || vehicleType) {
        const primaryVehicle = existing.vehicles[0];
        if (primaryVehicle) {
          await tx.vehicle.update({
            where: { id: primaryVehicle.id },
            data: {
              plateNumber: plateNumber ? plateNumber.trim().toUpperCase() : primaryVehicle.plateNumber,
              model: model !== undefined ? model.trim() : primaryVehicle.model,
              vehicleType: vehicleType !== undefined ? vehicleType : primaryVehicle.vehicleType,
              notes: notes !== undefined ? notes : primaryVehicle.notes
            }
          });
        }
      }

      return await tx.customer.findUnique({
        where: { id },
        include: { vehicles: true }
      });
    });

    return res.status(200).json({
      success: true,
      message: 'Data pelanggan berhasil diperbarui.',
      data: updatedCustomer
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui data pelanggan.',
      error: error.message
    });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.customer.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Data pelanggan tidak ditemukan.'
      });
    }

    await prisma.customer.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: `Pelanggan "${existing.name}" berhasil dihapus.`
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus data pelanggan.',
      error: error.message
    });
  }
};

