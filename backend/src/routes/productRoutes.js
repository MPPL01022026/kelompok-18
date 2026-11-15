import express from 'express';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Public / Authenticated read
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Admin-only write
router.post('/', verifyToken, requireRole('ADMIN'), createProduct);
router.put('/:id', verifyToken, requireRole('ADMIN'), updateProduct);
router.delete('/:id', verifyToken, requireRole('ADMIN'), deleteProduct);

export default router;

