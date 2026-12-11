import { Router } from 'express';
import { CATEGORIES } from '../config/categories.js';

const router = Router();

router.get('/categories', (_req, res) => res.json({ categories: CATEGORIES }));
router.get('/health', (_req, res) => res.json({ status: 'ok' }));

export default router;
