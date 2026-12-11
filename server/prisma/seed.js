// Demo data: run with `npm run db:seed` (from the project root)
// Login: demo / Demo@1234

import bcrypt from 'bcryptjs';
import { ensureDefaultCategories, prisma } from '../src/lib/prisma.js';

const DAY = 24 * 60 * 60 * 1000;
const dayOnly = (d) => new Date(d.toISOString().slice(0, 10));

async function main() {
  await ensureDefaultCategories();
  const categories = await prisma.category.findMany();
  const cat = Object.fromEntries(categories.map((c) => [c.name, c.id]));

  await prisma.user.deleteMany({ where: { username: 'demo' } });

  const user = await prisma.user.create({
    data: {
      username: 'demo',
      email: 'demo@example.com',
      passwordHash: await bcrypt.hash('Demo@1234', 10),
    },
  });

  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0));

  const budget = await prisma.budget.create({
    data: {
      name: 'Monthly budget',
      monthlyIncome: 3000,
      startDate: start,
      endDate: end,
      userId: user.id,
      allocations: {
        create: [
          { categoryId: cat.Housing, percentage: 35 },
          { categoryId: cat.Food, percentage: 15 },
          { categoryId: cat.Transportation, percentage: 10 },
          { categoryId: cat.Utilities, percentage: 8 },
          { categoryId: cat.Healthcare, percentage: 5 },
          { categoryId: cat.Entertainment, percentage: 7 },
          { categoryId: cat.Savings, percentage: 15 },
          { categoryId: cat.Other, percentage: 5 },
        ],
      },
    },
  });

  const samples = [
    ['Rent', 'Housing', 1000, 0],
    ['Groceries', 'Food', 85.4, 1],
    ['Bus pass', 'Transportation', 40, 2],
    ['Electricity bill', 'Utilities', 62.3, 3],
    ['Cinema', 'Entertainment', 24, 2],
    ['Coffee & lunch', 'Food', 18.75, 0],
    ['Pharmacy', 'Healthcare', 31.2, 4],
    ['Taxi', 'Transportation', 15.5, 5],
    ['Dinner out', 'Food', 56, 6],
  ];

  for (const [description, category, amount, daysAgo] of samples) {
    let date = dayOnly(new Date(now.getTime() - daysAgo * DAY));
    if (date < start) date = start; // keep inside the budget period
    await prisma.expense.create({
      data: { description, amount, date, categoryId: cat[category], budgetId: budget.id, userId: user.id },
    });
  }

  console.log('✅ Seeded. Log in with demo / Demo@1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
