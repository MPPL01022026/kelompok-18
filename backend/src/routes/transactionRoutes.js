import express from 'express';
import {
  createTransaction,
  voidTransaction,
  getAllTransactions,
  getTransactionById
} from '../controllers/transactionController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAllTransactions);
router.get('/:id', getTransactionById);
router.post('/', verifyToken, createTransaction);
router.post('/:id/void', verifyToken, voidTransaction);

export default router;

