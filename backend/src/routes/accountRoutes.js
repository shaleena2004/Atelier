import { Router } from 'express';
import {
  updateProfile,
  changePassword,
  addAddress,
  updateAddress,
  deleteAddress,
} from '../controllers/accountController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  updateProfileSchema,
  changePasswordSchema,
  addressSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);

router.put('/profile', validateBody(updateProfileSchema), updateProfile);
router.put('/password', validateBody(changePasswordSchema), changePassword);
router.post('/addresses', validateBody(addressSchema), addAddress);
router.put('/addresses/:addressId', validateBody(addressSchema), updateAddress);
router.delete('/addresses/:addressId', deleteAddress);

export default router;
