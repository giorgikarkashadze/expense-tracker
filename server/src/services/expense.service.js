import { db } from '../db/index.js';
import { HttpError } from '../utils/httpError.js';

const toExpense = (row) => ({
  id: row.id,
  budgetId: row.budget_id,
  category: row.category,
  amount: row.amount,
  description: row.description,
  spentOn: row.spent_on,
  createdAt: row.created_at,
});

const assertBudgetOwned = (userId, budgetId) => {
  if (budgetId == null) return;
  const budget = db
    .prepare('SELECT id FROM budgets WHERE id = ? AND user_id = ?')
    .get(budgetId, userId);
  if (!budget) throw new HttpError(400, 'Selected budget does not exist');
};

export const listExpenses = (userId, filters) => {
  const where = ['user_id = ?'];
  const params = [userId];
  if (filters.from) {
    where.push('spent_on >= ?');
    params.push(filters.from);
  }
  if (filters.to) {
    where.push('spent_on <= ?');
    params.push(filters.to);
  }
  if (filters.category) {
    where.push('category = ?');
    params.push(filters.category);
  }
  if (filters.budgetId) {
    where.push('budget_id = ?');
    params.push(filters.budgetId);
  }
  const rows = db
    .prepare(`SELECT * FROM expenses WHERE ${where.join(' AND ')} ORDER BY spent_on DESC, id DESC`)
    .all(...params);
  return rows.map(toExpense);
};

export const createExpense = (userId, data) => {
  assertBudgetOwned(userId, data.budgetId);
  const info = db
    .prepare(
      `INSERT INTO expenses (user_id, budget_id, category, amount, description, spent_on)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(userId, data.budgetId, data.category, data.amount, data.description, data.spentOn);
  return toExpense(db.prepare('SELECT * FROM expenses WHERE id = ?').get(info.lastInsertRowid));
};

export const updateExpense = (userId, id, data) => {
  assertBudgetOwned(userId, data.budgetId);
  const info = db
    .prepare(
      `UPDATE expenses
       SET budget_id = ?, category = ?, amount = ?, description = ?, spent_on = ?
       WHERE id = ? AND user_id = ?`,
    )
    .run(data.budgetId, data.category, data.amount, data.description, data.spentOn, id, userId);
  if (info.changes === 0) throw new HttpError(404, 'Expense not found');
  return toExpense(db.prepare('SELECT * FROM expenses WHERE id = ?').get(id));
};

export const deleteExpense = (userId, id) => {
  const info = db.prepare('DELETE FROM expenses WHERE id = ? AND user_id = ?').run(id, userId);
  if (info.changes === 0) throw new HttpError(404, 'Expense not found');
};
