import { PrismaClient } from '@prisma/client';
import { DEFAULT_CATEGORIES } from '../config/categories.js';

export const prisma = new PrismaClient();

/** Make sure the default categories exist (idempotent). */
export async function ensureDefaultCategories() {
  for (const c of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { name: c.name },
      update: {},
      create: c,
    });
  }
}
