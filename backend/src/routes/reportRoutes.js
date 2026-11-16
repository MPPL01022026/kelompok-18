import express from 'express';
import { getFinancialReports } from '../controllers/reportController.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Laporan keuangan & analitik (Admin / Kasir)
router.get('/', getFinancialReports);

export default router;

