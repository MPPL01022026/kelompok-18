import express from 'express';
import {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService
} from '../controllers/serviceController.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAllServices);
router.get('/:id', getServiceById);

router.post('/', verifyToken, requireRole('ADMIN'), createService);
router.put('/:id', verifyToken, requireRole('ADMIN'), updateService);
router.delete('/:id', verifyToken, requireRole('ADMIN'), deleteService);

export default router;

