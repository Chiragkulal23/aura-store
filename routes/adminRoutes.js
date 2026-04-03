import express from 'express';
import {
  adminGetOrders,
  adminUpdateOrderStatus,
} from '../controllers/orderController.js';
import {
  authMiddleware,
  adminMiddleware,
} from '../middleware/authMiddleware.js';
import {
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';

const router = express.Router();

router.get(
  '/orders',
  authMiddleware,
  adminMiddleware,
  adminGetOrders
);
router.put(
  '/orders/:id/status',
  authMiddleware,
  adminMiddleware,
  adminUpdateOrderStatus
);

router.post(
  '/products',
  authMiddleware,
  adminMiddleware,
  createProduct
);
router.put(
  '/products/:id',
  authMiddleware,
  adminMiddleware,
  updateProduct
);
router.delete(
  '/products/:id',
  authMiddleware,
  adminMiddleware,
  deleteProduct
);

export default router;
