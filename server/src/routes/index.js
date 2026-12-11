import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { listCategories } from '../controllers/category.controller.js';
import { dashboard } from '../controllers/dashboard.controller.js';
import authRoutes from './auth.routes.js';
import budgetRoutes from './budget.routes.js';
import expenseRoutes from './expense.routes.js';

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));

router.use('/auth', authRoutes);

// Everything below requires a logged-in user
router.use(requireAuth);
router.get('/categories', asyncHandler(listCategories));
router.get('/dashboard', asyncHandler(dashboard));
router.use('/expenses', expenseRoutes);
router.use('/budgets', budgetRoutes);

export default router;
