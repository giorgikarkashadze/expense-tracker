import { z } from 'zod';

const allocationSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  percentage: z.coerce.number().min(0, 'Percentage cannot be negative').max(100),
});

export const budgetSchema = z
  .object({
    name: z.string().trim().min(1, 'Budget name is required').max(100),
    monthlyIncome: z.coerce.number().positive('Monthly income must be greater than 0'),
    startDate: z.coerce.date({ invalid_type_error: 'Invalid start date' }),
    endDate: z.coerce.date({ invalid_type_error: 'Invalid end date' }),
    allocations: z.array(allocationSchema).min(1, 'Add at least one category allocation'),
  })
  .superRefine((data, ctx) => {
    if (data.endDate <= data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'End date must be after start date',
      });
    }

    // Allocations must sum to exactly 100% (small tolerance for decimals)
    const total = data.allocations.reduce((sum, a) => sum + a.percentage, 0);
    if (Math.abs(total - 100) > 0.01) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['allocations'],
        message: `Allocated percentages must add up to 100% (currently ${Math.round(total * 100) / 100}%)`,
      });
    }

    const ids = data.allocations.map((a) => a.categoryId);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['allocations'],
        message: 'Each category can only be allocated once',
      });
    }
  });
