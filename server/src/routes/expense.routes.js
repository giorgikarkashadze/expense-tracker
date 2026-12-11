import { Router } from 'express';
import {
  createExpense,
  deleteExpense,
  getExpense,
  listExpenses,
  updateExpense,
} from '../controllers/expense.controller.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { expenseQuerySchema, expenseSchema } from '../validators/expense.schema.js';

const router = Router();

router.get('/', validate(expenseQuerySchema, 'query'), asyncHandler(listExpenses));
router.get('/:id', asyncHandler(getExpense));
router.post('/', validate(expenseSchema), asyncHandler(createExpense));
router.put('/:id', validate(expenseSchema), asyncHandler(updateExpense));
router.delete('/:id', asyncHandler(deleteExpense));

export default router;
