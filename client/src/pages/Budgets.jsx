import { useState } from 'react';
import { Link } from 'react-router-dom';
import { budgetApi } from '../api/index.js';
import { parseApiError } from '../api/client.js';
import Alert from '../components/common/Alert.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Spinner from '../components/common/Spinner.jsx';
import BudgetCard from '../components/budgets/BudgetCard.jsx';
import { useFetch } from '../hooks/useFetch.js';

export default function Budgets() {
  const { data: budgets, loading, error, reload } = useFetch(() => budgetApi.list(), []);
  const [actionError, setActionError] = useState('');

  const handleDelete = async (budget) => {
    if (!window.confirm(`Delete budget "${budget.name}"? Its expenses will be kept but unassigned.`)) return;
    try {
      await budgetApi.remove(budget.id);
      reload();
    } catch (err) {
      setActionError(parseApiError(err).message);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Budgets</h1>
          <p className="muted">Plan how your income is split across categories.</p>
        </div>
        <Link to="/budgets/new" className="btn btn-primary">
          + New budget
        </Link>
      </div>

      <Alert>{error || actionError}</Alert>

      {loading && !budgets ? (
        <Spinner />
      ) : budgets?.length ? (
        <div className="budget-grid">
          {budgets.map((b) => (
            <BudgetCard key={b.id} budget={b} onDelete={handleDelete} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No budgets yet"
          text="Create a budget with your monthly income and split it across categories."
          action={
            <Link to="/budgets/new" className="btn btn-primary">
              Create your first budget
            </Link>
          }
        />
      )}
    </div>
  );
}
