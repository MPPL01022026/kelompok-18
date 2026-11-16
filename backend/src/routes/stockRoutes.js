import express from 'express';
import {
  recordStockIn,
  getAllStockIn,
  getLowStockAlerts
} from '../controllers/stockController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/in', getAllStockIn);
router.post('/in', verifyToken, recordStockIn);
router.get('/low-alerts', getLowStockAlerts);

export default router;

