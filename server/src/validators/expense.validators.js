import { z } from 'zod';
import { categorySchema, dateSchema } from './common.js';

const base = {
  category: categorySchema,
  amount: z.coerce.number().positive('Amount must be greater than zero').max(1_000_000_000),
  description: z.string().trim().max(200, 'Description must be at most 200 characters').default(''),
  spentOn: dateSchema,
  budgetId: z.coerce.number().int().positive().nullable().optional().default(null),
};

export const expenseSchema = z.object(base);

export const expenseQuerySchema = z.object({
  from: dateSchema.optional(),
  to: dateSchema.optional(),
  category: categorySchema.optional(),
  budgetId: z.coerce.number().int().positive().optional(),
});
