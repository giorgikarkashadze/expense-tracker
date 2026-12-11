import { useCallback, useEffect, useState } from 'react';
import { budgetsApi, expensesApi } from '../api/index.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';
import { CATEGORIES, CATEGORY_COLORS } from '../constants/categories.js';
import { formatDate, formatMoney } from '../utils/format.js';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [filters, setFilters] = useState({ category: '', from: '', to: '' });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [expenseData, budgetData] = await Promise.all([
        expensesApi.list(filters),
        budgetsApi.list(),
      ]);
      setExpenses(expenseData.expenses);
      setBudgets(budgetData.budgets);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (payload) => {
    await expensesApi.create(payload);
    await load();
  };

  const handleUpdate = async (payload) => {
    await expensesApi.update(editing.id, payload);
    setEditing(null);
    await load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await expensesApi.remove(id);
      await load();
    } catch (err) {
      setError(err);
    }
  };

  const setFilter = (field) => (e) => setFilters((f) => ({ ...f, [field]: e.target.value }));
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const budgetName = (id) => budgets.find((b) => b.id === id)?.name ?? '—';

  return (
    <div className="stack">
      <h1>Expenses</h1>
      <ErrorMessage error={error} />

      {editing ? (
        <ExpenseForm
          key={editing.id}
          expense={editing}
          budgets={budgets}
          onSubmit={handleUpdate}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <ExpenseForm budgets={budgets} defaultBudgetId={budgets[0]?.id} onSubmit={handleCreate} />
      )}

      <section className="panel">
        <div className="filters">
          <label className="field">
            <span>Category</span>
            <select value={filters.category} onChange={setFilter('category')}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>From</span>
            <input type="date" value={filters.from} onChange={setFilter('from')} />
          </label>
          <label className="field">
            <span>To</span>
            <input type="date" value={filters.to} onChange={setFilter('to')} />
          </label>
          <p className="filters-total">
            {expenses.length} expenses · <strong>{formatMoney(total)}</strong>
          </p>
        </div>

        {loading ? (
          <p className="muted">Loading expenses…</p>
        ) : expenses.length === 0 ? (
          <p className="muted">No expenses match these filters.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Budget</th>
                  <th className="right">Amount</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {expenses.map((e) => (
                  <tr key={e.id}>
                    <td>{formatDate(e.spentOn)}</td>
                    <td>
                      <span className="dot" style={{ background: CATEGORY_COLORS[e.category] }} />{' '}
                      {e.category}
                    </td>
                    <td>{e.description || '—'}</td>
                    <td>{budgetName(e.budgetId)}</td>
                    <td className="right num">{formatMoney(e.amount)}</td>
                    <td className="right row-actions">
                      <button type="button" className="btn btn-quiet" onClick={() => setEditing(e)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => handleDelete(e.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
