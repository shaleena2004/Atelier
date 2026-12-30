import { Router } from 'express';
import { getStoreSettings, subscribeNewsletter } from '../controllers/adminController.js';
import { validateBody } from '../middleware/validate.js';
import { newsletterSchema } from '../validators/schemas.js';

const router = Router();

router.get('/settings', getStoreSettings);
router.post('/newsletter', validateBody(newsletterSchema), subscribeNewsletter);

export default router;
