import { prisma } from '../lib/prisma.js';

export async function listCategories(req, res) {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: 'asc' } });
  res.json(categories);
}
