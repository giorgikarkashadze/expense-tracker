import { z } from 'zod';
import { categorySchema, dateSchema } from './common.js';

export const budgetSchema = z
  .object({
    name: z.string().trim().min(1, 'Budget name is required').max(60),
    monthlyIncome: z.coerce.number().positive('Monthly income must be greater than zero'),
    startDate: dateSchema,
    endDate: dateSchema,
    allocations: z
      .array(
        z.object({
          category: categorySchema,
          percent: z.coerce.number().min(0).max(100),
        }),
      )
      .min(1, 'Add at least one category allocation'),
  })
  .superRefine((data, ctx) => {
    if (data.endDate < data.startDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date must be on or after the start date',
      });
    }
    const categories = data.allocations.map((a) => a.category);
    if (new Set(categories).size !== categories.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['allocations'],
        message: 'Each category can appear only once',
      });
    }
    const total = data.allocations.reduce((sum, a) => sum + a.percent, 0);
    if (Math.abs(total - 100) > 0.01) {
      ctx.addIssue({
        code: 'custom',
        path: ['allocations'],
        message: `Allocations must add up to 100% (currently ${Math.round(total * 100) / 100}%)`,
      });
    }
  });
