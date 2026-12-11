import { z } from 'zod';
import { CATEGORIES } from '../config/categories.js';

export const categorySchema = z.enum(CATEGORIES, {
  errorMap: () => ({ message: `Category must be one of: ${CATEGORIES.join(', ')}` }),
});

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use the YYYY-MM-DD format')
  .refine((v) => !Number.isNaN(Date.parse(v)), 'Date is not valid');

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});
