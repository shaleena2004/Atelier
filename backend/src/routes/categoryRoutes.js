import { Router } from 'express';
import { getCategories } from '../controllers/categoryCollectionController.js';

const router = Router();

router.get('/', getCategories);

export default router;
