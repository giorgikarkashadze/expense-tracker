import { prisma } from '../lib/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { round2 } from '../utils/dates.js';

const budgetInclude = {
  allocations: { include: { category: true }, orderBy: { category: { sortOrder: 'asc' } } },
};

/** Loads a budget that belongs to the user, or throws 404. */
export async function findUserBudget(userId, budgetId) {
  const budget = await prisma.budget.findFirst({
    where: { id: budgetId, userId },
    include: budgetInclude,
  });
  if (!budget) throw ApiError.notFound('Budget not found');
  return budget;
}

/**
 * Adds computed figures to a budget:
 * total, spent, remaining, spentPercent and per-category allocated vs spent.
 */
export async function withSummary(budget) {
  const spentByCategory = await prisma.expense.groupBy({
    by: ['categoryId'],
    where: { budgetId: budget.id },
    _sum: { amount: true },
  });
  const spentMap = new Map(spentByCategory.map((r) => [r.categoryId, r._sum.amount || 0]));

  const total = budget.monthlyIncome;
  const spent = round2([...spentMap.values()].reduce((a, b) => a + b, 0));

  const categories = budget.allocations.map((a) => {
    const allocated = round2((total * a.percentage) / 100);
    const catSpent = round2(spentMap.get(a.categoryId) || 0);
    return {
      categoryId: a.categoryId,
      name: a.category.name,
      color: a.category.color,
      percentage: a.percentage,
      allocated,
      spent: catSpent,
      remaining: round2(allocated - catSpent),
      spentPercent: allocated > 0 ? round2((catSpent / allocated) * 100) : 0,
    };
  });

  // Expenses in categories that have no allocation still count (allocated = 0)
  const allocatedIds = new Set(budget.allocations.map((a) => a.categoryId));
  const extraIds = [...spentMap.keys()].filter((id) => !allocatedIds.has(id));
  if (extraIds.length) {
    const extras = await prisma.category.findMany({ where: { id: { in: extraIds } } });
    for (const c of extras) {
      const catSpent = round2(spentMap.get(c.id));
      categories.push({
        categoryId: c.id,
        name: c.name,
        color: c.color,
        percentage: 0,
        allocated: 0,
        spent: catSpent,
        remaining: -catSpent,
        spentPercent: 100,
      });
    }
  }

  return {
    ...budget,
    summary: {
      total,
      spent,
      remaining: round2(total - spent),
      spentPercent: total > 0 ? round2((spent / total) * 100) : 0,
      categories,
    },
  };
}

export { budgetInclude };
