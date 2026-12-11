import { Router } from 'express';
import {
  createBudget,
  deleteBudget,
  getBudget,
  listBudgets,
  updateBudget,
} from '../controllers/budget.controller.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { budgetSchema } from '../validators/budget.schema.js';

const router = Router();

router.get('/', asyncHandler(listBudgets));
router.get('/:id', asyncHandler(getBudget));
router.post('/', validate(budgetSchema), asyncHandler(createBudget));
router.put('/:id', validate(budgetSchema), asyncHandler(updateBudget));
router.delete('/:id', asyncHandler(deleteBudget));

export default router;
