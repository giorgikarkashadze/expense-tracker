import { useCallback, useEffect, useState } from 'react';
import { budgetsApi } from '../api/index.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import BudgetForm from '../components/BudgetForm.jsx';
import AllocationRibbon from '../components/AllocationRibbon.jsx';
import { formatDate, formatMoney } from '../utils/format.js';

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState([]);
  const [mode, setMode] = useState({ type: 'list' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await budgetsApi.list();
      setBudgets(data.budgets);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (payload) => {
    if (mode.type === 'edit') await budgetsApi.update(mode.budget.id, payload);
    else await budgetsApi.create(payload);
    setMode({ type: 'list' });
    await load();
  };

  const handleDelete = async (budget) => {
    if (!window.confirm(`Delete "${budget.name}"? Its expenses will be kept without a budget.`)) {
      return;
    }
    try {
      await budgetsApi.remove(budget.id);
      await load();
    } catch (err) {
      setError(err);
    }
  };

  if (mode.type !== 'list') {
    return (
      <BudgetForm
        key={mode.budget?.id ?? 'new'}
        budget={mode.budget}
        onSubmit={handleSubmit}
        onCancel={() => setMode({ type: 'list' })}
      />
    );
  }

  return (
    <div className="stack">
      <div className="page-head">
        <h1>Budgets</h1>
        <button type="button" className="btn" onClick={() => setMode({ type: 'create' })}>
          New budget
        </button>
      </div>
      <ErrorMessage error={error} />
      {loading ? (
        <p className="muted">Loading budgets…</p>
      ) : budgets.length === 0 ? (
        <section className="panel empty">
          <h2>No budgets yet</h2>
          <p>Create one to start splitting your income across categories.</p>
        </section>
      ) : (
        budgets.map((b) => (
          <section key={b.id} className="panel">
            <div className="budget-head">
              <div>
                <h2>{b.name}</h2>
                <p className="muted">
                  {formatDate(b.startDate)} to {formatDate(b.endDate)} · income{' '}
                  {formatMoney(b.monthlyIncome)} · spent {formatMoney(b.spent)} ({b.spentPercent}%)
                </p>
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={() => setMode({ type: 'edit', budget: b })}
                >
                  Edit
                </button>
                <button type="button" className="btn btn-danger" onClick={() => handleDelete(b)}>
                  Delete
                </button>
              </div>
            </div>
            <AllocationRibbon allocations={b.allocations} />
          </section>
        ))
      )}
    </div>
  );
}
