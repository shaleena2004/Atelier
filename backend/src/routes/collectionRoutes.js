import { Router } from 'express';
import {
  getCollections,
  getActiveSeason,
  getCollectionBySlug,
} from '../controllers/categoryCollectionController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', getCollections);
router.get('/active', getActiveSeason);
router.get('/:slug', optionalAuth, getCollectionBySlug);

export default router;
