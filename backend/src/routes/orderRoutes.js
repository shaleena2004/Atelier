import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getMyOrderById,
  validateCouponCode,
} from '../controllers/orderController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { checkoutOrderSchema } from '../validators/schemas.js';

const router = Router();

router.post('/validate-coupon', validateCouponCode);
router.post('/', optionalAuth, validateBody(checkoutOrderSchema), createOrder);
router.get('/my-orders', requireAuth, getMyOrders);
router.get('/my-orders/:id', requireAuth, getMyOrderById);

export default router;
