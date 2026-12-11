import { z } from 'zod';

export const expenseSchema = z.object({
  amount: z.coerce.number().positive('Amount must be greater than 0').max(1_000_000_000),
  description: z.string().trim().min(1, 'Description is required').max(200),
  date: z.coerce.date({ invalid_type_error: 'Invalid date' }),
  categoryId: z.coerce.number().int().positive('Category is required'),
  budgetId: z
    .union([z.coerce.number().int().positive(), z.literal(''), z.null()])
    .optional()
    .transform((v) => (v === '' || v === undefined ? null : v)),
});

export const expenseQuerySchema = z.object({
  categoryId: z.coerce.number().int().positive().optional(),
  budgetId: z.coerce.number().int().positive().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  search: z.string().trim().optional(),
});
