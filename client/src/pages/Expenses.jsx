import { useEffect, useState } from 'react';
import { budgetApi, categoryApi, expenseApi } from '../api/index.js';
import { parseApiError } from '../api/client.js';
import Alert from '../components/common/Alert.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Modal from '../components/common/Modal.jsx';
import Spinner from '../components/common/Spinner.jsx';
import ExpenseFilters from '../components/expenses/ExpenseFilters.jsx';
import ExpenseForm from '../components/expenses/ExpenseForm.jsx';
import ExpenseTable from '../components/expenses/ExpenseTable.jsx';
import { useFetch } from '../hooks/useFetch.js';

const initialFilters = { search: '', categoryId: '', budgetId: '', from: '', to: '' };

/** Debounce a value (used for the search box). */
function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function Expenses() {
  const [filters, setFilters] = useState(initialFilters);
  const debouncedFilters = useDebounced(filters);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, expense = edit
  const [actionError, setActionError] = useState('');

  const { data: categories } = useFetch(() => categoryApi.list(), []);
  const { data: budgets } = useFetch(() => budgetApi.list(), []);
  const { data: expenses, loading, error, reload } = useFetch(() => {
    // Send only filters that have a value
    const params = Object.fromEntries(Object.entries(debouncedFilters).filter(([, v]) => v));
    return expenseApi.list(params);
  }, [debouncedFilters]);

  const handleSave = async (body) => {
    if (editing?.id) await expenseApi.update(editing.id, body);
    else await expenseApi.create(body);
    setEditing(null);
    reload();
  };

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.description}"?`)) return;
    try {
      await expenseApi.remove(expense.id);
      reload();
    } catch (err) {
      setActionError(parseApiError(err).message);
    }
  };

  const ready = categories && budgets;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Expenses</h1>
          <p className="muted">Record and categorize your spending.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing({})} disabled={!ready}>
          + Add expense
        </button>
      </div>

      {ready && (
        <ExpenseFilters filters={filters} onChange={setFilters} categories={categories} budgets={budgets} />
      )}

      <Alert>{error || actionError}</Alert>

      {loading && !expenses ? (
        <Spinner />
      ) : expenses?.length ? (
        <ExpenseTable expenses={expenses} onEdit={setEditing} onDelete={handleDelete} />
      ) : (
        <EmptyState
          title="No expenses found"
          text={Object.values(filters).some(Boolean) ? 'Try changing the filters.' : 'Add your first expense to get started.'}
        />
      )}

      {editing && ready && (
        <Modal title={editing.id ? 'Edit expense' : 'New expense'} onClose={() => setEditing(null)}>
          <ExpenseForm
            expense={editing.id ? editing : null}
            categories={categories}
            budgets={budgets}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  );
}
