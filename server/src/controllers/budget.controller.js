import { prisma } from '../lib/prisma.js';
import { budgetInclude, findUserBudget, withSummary } from '../services/budget.service.js';

const parseId = (req) => Number(req.params.id);

export async function listBudgets(req, res) {
  const budgets = await prisma.budget.findMany({
    where: { userId: req.userId },
    include: budgetInclude,
    orderBy: { startDate: 'desc' },
  });
  res.json(await Promise.all(budgets.map(withSummary)));
}

export async function getBudget(req, res) {
  const budget = await findUserBudget(req.userId, parseId(req));
  res.json(await withSummary(budget));
}

export async function createBudget(req, res) {
  const { allocations, ...data } = req.body;

  const budget = await prisma.budget.create({
    data: {
      ...data,
      userId: req.userId,
      allocations: { create: allocations },
    },
    include: budgetInclude,
  });

  res.status(201).json(await withSummary(budget));
}

export async function updateBudget(req, res) {
  const id = parseId(req);
  await findUserBudget(req.userId, id); // ownership check

  const { allocations, ...data } = req.body;

  // Replace allocations atomically
  const budget = await prisma.$transaction(async (tx) => {
    await tx.budgetAllocation.deleteMany({ where: { budgetId: id } });
    return tx.budget.update({
      where: { id },
      data: { ...data, allocations: { create: allocations } },
      include: budgetInclude,
    });
  });

  res.json(await withSummary(budget));
}

export async function deleteBudget(req, res) {
  const id = parseId(req);
  await findUserBudget(req.userId, id);
  await prisma.budget.delete({ where: { id } }); // expenses keep existing (budgetId → null)
  res.status(204).end();
}
