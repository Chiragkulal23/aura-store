import express from 'express';
import { createOrder, getUserOrders, cancelOrder } from '../controllers/orderController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/create', authMiddleware, createOrder);
router.get('/user', authMiddleware, getUserOrders);
router.put('/:id/cancel', authMiddleware, cancelOrder);

export default router;
