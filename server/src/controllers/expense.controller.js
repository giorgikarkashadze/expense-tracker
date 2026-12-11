import { prisma } from '../lib/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { endOfDay, startOfDay } from '../utils/dates.js';

const include = { category: true, budget: { select: { id: true, name: true } } };

async function findUserExpense(userId, id) {
  const expense = await prisma.expense.findFirst({ where: { id, userId }, include });
  if (!expense) throw ApiError.notFound('Expense not found');
  return expense;
}

/** Checks category exists, and that the budget (if any) is the user's and covers the date. */
async function checkRelations(userId, { categoryId, budgetId, date }) {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw ApiError.badRequest('Validation failed', { categoryId: 'Unknown category' });

  if (budgetId) {
    const budget = await prisma.budget.findFirst({ where: { id: budgetId, userId } });
    if (!budget) throw ApiError.badRequest('Validation failed', { budgetId: 'Unknown budget' });

    if (date < startOfDay(budget.startDate) || date > endOfDay(budget.endDate)) {
      throw ApiError.badRequest('Validation failed', {
        date: 'Date must be within the selected budget period',
      });
    }
  }
}

export async function listExpenses(req, res) {
  const { categoryId, budgetId, from, to, search } = req.validatedQuery || {};

  const where = { userId: req.userId };
  if (categoryId) where.categoryId = categoryId;
  if (budgetId) where.budgetId = budgetId;
  if (from || to) {
    where.date = {};
    if (from) where.date.gte = startOfDay(from);
    if (to) where.date.lte = endOfDay(to);
  }
  if (search) where.description = { contains: search };

  const expenses = await prisma.expense.findMany({
    where,
    include,
    orderBy: [{ date: 'desc' }, { id: 'desc' }],
  });
  res.json(expenses);
}

export async function getExpense(req, res) {
  res.json(await findUserExpense(req.userId, Number(req.params.id)));
}

export async function createExpense(req, res) {
  await checkRelations(req.userId, req.body);
  const expense = await prisma.expense.create({
    data: { ...req.body, userId: req.userId },
    include,
  });
  res.status(201).json(expense);
}

export async function updateExpense(req, res) {
  const id = Number(req.params.id);
  await findUserExpense(req.userId, id);
  await checkRelations(req.userId, req.body);

  const expense = await prisma.expense.update({ where: { id }, data: req.body, include });
  res.json(expense);
}

export async function deleteExpense(req, res) {
  const id = Number(req.params.id);
  await findUserExpense(req.userId, id);
  await prisma.expense.delete({ where: { id } });
  res.status(204).end();
}
