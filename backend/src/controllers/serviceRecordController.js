import prisma from '../prisma.js';

export const getAllServiceRecords = async (req, res) => {
  try {
    const { plateNumber, customerId, status } = req.query;

    const where = {};
    if (status && status !== 'Semua') {
      where.status = status.toUpperCase();
    }

    if (customerId) {
      where.customerId = customerId;
    }

    if (plateNumber) {
      where.vehicle = {
        plateNumber: { contains: plateNumber.trim().toUpperCase() }
      };
    }

    const records = await prisma.serviceRecord.findMany({
      where,
      include: {
        vehicle: true,
        customer: true,
        transaction: {
          select: { invoiceNumber: true, total: true }
        }
      },
      orderBy: { serviceDate: 'desc' }
    });

    return res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat riwayat servis kendaraan.',
      error: error.message
    });
  }
};

export const getOilReminders = async (req, res) => {
  try {
    const now = new Date();

    const records = await prisma.serviceRecord.findMany({
      include: {
        vehicle: true,
        customer: true
      },
      orderBy: { nextServiceDate: 'asc' }
    });

    // Calculate urgency status dynamically
    const reminders = records.map((rec) => {
      const nextDate = new Date(rec.nextServiceDate);
      const diffTime = nextDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let reminderStatus = 'AMAN';
      if (diffDays <= 0) {
        reminderStatus = 'JATUH_TEMPO';
      } else if (diffDays <= 7) {
        reminderStatus = 'MENDEKATI_WAKTU';
      }

      return {
        ...rec,
        daysRemaining: diffDays,
        reminderStatus,
        isOverdue: diffDays <= 0
      };
    });

    return res.status(200).json({
      success: true,
      count: reminders.length,
      dueCount: reminders.filter((r) => r.reminderStatus === 'JATUH_TEMPO').length,
      upcomingCount: reminders.filter((r) => r.reminderStatus === 'MENDEKATI_WAKTU').length,
      data: reminders
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat jadwal reminder ganti oli.',
      error: error.message
    });
  }
};

export const createServiceRecord = async (req, res) => {
  try {
    const {
      plateNumber,
      serviceType,
      currentKm,
      oilBrand,
      technician,
      notes,
      intervalDays = 45,
      intervalKm = 2000
    } = req.body;

    if (!plateNumber || !serviceType) {
      return res.status(400).json({
        success: false,
        message: 'Nomor plat kendaraan dan jenis servis wajib diisi.'
      });
    }

    const cleanPlate = plateNumber.trim().toUpperCase();
    const vehicle = await prisma.vehicle.findUnique({
      where: { plateNumber: cleanPlate },
      include: { customer: true }
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: `Kendaraan dengan plat nomor "${cleanPlate}" belum terdaftar di sistem bengkel.`
      });
    }

    const km = Number(currentKm) || null;
    const nextKm = km ? km + Number(intervalKm) : null;
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + Number(intervalDays));

    const newRecord = await prisma.serviceRecord.create({
      data: {
        vehicleId: vehicle.id,
        customerId: vehicle.customerId,
        serviceDate: new Date(),
        serviceType: serviceType.trim(),
        currentKm: km,
        nextServiceKm: nextKm,
        nextServiceDate: nextDate,
        oilBrand: oilBrand ? oilBrand.trim() : null,
        technician: technician ? technician.trim() : 'Teknisi Klinik Ban',
        notes: notes ? notes.trim() : null,
        status: 'UPCOMING'
      },
      include: {
        vehicle: true,
        customer: true
      }
    });

    return res.status(201).json({
      success: true,
      message: `Riwayat servis dan reminder untuk ${cleanPlate} berhasil dicatat. Jadwal berikutnya: ${nextDate.toISOString().split('T')[0]}.`,
      data: newRecord
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mencatat riwayat servis kendaraan.',
      error: error.message
    });
  }
};

