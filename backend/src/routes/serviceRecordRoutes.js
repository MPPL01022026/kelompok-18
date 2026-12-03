import express from 'express';
import {
  getAllServiceRecords,
  getOilReminders,
  createServiceRecord
} from '../controllers/serviceRecordController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAllServiceRecords);
router.get('/reminders', getOilReminders);
router.post('/', verifyToken, createServiceRecord);

export default router;

