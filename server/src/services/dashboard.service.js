import { prisma } from '../lib/prisma.js';
import { budgetInclude, withSummary } from './budget.service.js';
import { endOfDay, round2, startOfDay, toDayKey } from '../utils/dates.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The budget whose period contains today; falls back to the most recent one. */
async function getCurrentBudget(userId) {
  const now = new Date();
  const active = await prisma.budget.findFirst({
    where: { userId, startDate: { lte: endOfDay(now) }, endDate: { gte: startOfDay(now) } },
    include: budgetInclude,
    orderBy: { startDate: 'desc' },
  });
  if (active) return { budget: active, isActive: true };

  const latest = await prisma.budget.findFirst({
    where: { userId },
    include: budgetInclude,
    orderBy: { startDate: 'desc' },
  });
  return { budget: latest, isActive: false };
}

/** Totals per day for the last 7 days (incl. today) and the top day. */
async function getLastWeek(userId) {
  const today = startOfDay(new Date());
  const from = new Date(today.getTime() - 6 * DAY_MS);

  const expenses = await prisma.expense.findMany({
    where: { userId, date: { gte: from, lte: endOfDay(today) } },
    select: { amount: true, date: true },
  });

  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(from.getTime() + i * DAY_MS);
    days.push({ date: toDayKey(d), total: 0, count: 0 });
  }
  const byKey = new Map(days.map((d) => [d.date, d]));

  for (const e of expenses) {
    const day = byKey.get(toDayKey(e.date));
    if (day) {
      day.total = round2(day.total + e.amount);
      day.count += 1;
    }
  }

  const top = days.reduce((max, d) => (d.total > max.total ? d : max), days[0]);
  return { days, topDay: top.total > 0 ? top : null };
}

/** Breakdown for the last 30 days — used when the user has no budget yet. */
async function getRecentBreakdown(userId) {
  const from = startOfDay(new Date(Date.now() - 29 * DAY_MS));
  const grouped = await prisma.expense.groupBy({
    by: ['categoryId'],
    where: { userId, date: { gte: from } },
    _sum: { amount: true },
  });
  const categories = await prisma.category.findMany();
  const catMap = new Map(categories.map((c) => [c.id, c]));

  return grouped
    .map((g) => ({
      categoryId: g.categoryId,
      name: catMap.get(g.categoryId)?.name ?? 'Unknown',
      color: catMap.get(g.categoryId)?.color ?? '#94a3b8',
      spent: round2(g._sum.amount || 0),
      allocated: null,
    }))
    .sort((a, b) => b.spent - a.spent);
}

export async function getDashboard(userId) {
  const [{ budget, isActive }, recentExpenses, lastWeek] = await Promise.all([
    getCurrentBudget(userId),
    prisma.expense.findMany({
      where: { userId },
      include: { category: true },
      orderBy: [{ date: 'desc' }, { id: 'desc' }],
      take: 5,
    }),
    getLastWeek(userId),
  ]);

  const currentBudget = budget ? await withSummary(budget) : null;
  const categoryBreakdown = currentBudget
    ? currentBudget.summary.categories
    : await getRecentBreakdown(userId);

  return {
    currentBudget,
    isBudgetActive: isActive,
    recentExpenses,
    categoryBreakdown,
    lastWeek,
  };
}
