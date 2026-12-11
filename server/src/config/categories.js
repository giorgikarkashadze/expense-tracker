// Default expense categories. They are inserted on server start if missing,
// so the app works right after `prisma migrate` without running a seed.

export const DEFAULT_CATEGORIES = [
  { name: 'Housing', color: '#6366f1', sortOrder: 1 },
  { name: 'Food', color: '#f59e0b', sortOrder: 2 },
  { name: 'Transportation', color: '#10b981', sortOrder: 3 },
  { name: 'Utilities', color: '#0ea5e9', sortOrder: 4 },
  { name: 'Healthcare', color: '#ef4444', sortOrder: 5 },
  { name: 'Entertainment', color: '#ec4899', sortOrder: 6 },
  { name: 'Savings', color: '#14b8a6', sortOrder: 7 },
  { name: 'Other', color: '#64748b', sortOrder: 8 },
];
