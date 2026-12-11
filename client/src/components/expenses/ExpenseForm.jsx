import { useState } from 'react';
import { parseApiError } from '../../api/client.js';
import { toInputDate, todayInput } from '../../utils/format.js';
import { validateExpense } from '../../utils/validation.js';
import Alert from '../common/Alert.jsx';
import FormField from '../common/FormField.jsx';

const emptyForm = () => ({ amount: '', description: '', date: todayInput(), categoryId: '', budgetId: '' });

/** Used for both create and edit. `expense` is null when creating. */
export default function ExpenseForm({ expense, categories, budgets, onSubmit, onCancel }) {
  const [form, setForm] = useState(() =>
    expense
      ? {
          amount: String(expense.amount),
          description: expense.description,
          date: toInputDate(expense.date),
          categoryId: String(expense.categoryId),
          budgetId: expense.budgetId ? String(expense.budgetId) : '',
        }
      : emptyForm()
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  // Suggest budgets whose period contains the chosen date
  const matchingBudgets = budgets.filter(
    (b) => form.date >= toInputDate(b.startDate) && form.date <= toInputDate(b.endDate)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateExpense(form);
    setErrors(v);
    if (Object.keys(v).length) return;

    setSaving(true);
    setServerError('');
    try {
      await onSubmit({
        amount: Number(form.amount),
        description: form.description.trim(),
        date: form.date,
        categoryId: Number(form.categoryId),
        budgetId: form.budgetId ? Number(form.budgetId) : null,
      });
    } catch (err) {
      const { message, errors } = parseApiError(err);
      setErrors(errors);
      setServerError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Alert>{serverError}</Alert>
      <div className="form-grid">
        <FormField label="Amount" name="amount" type="number" step="0.01" min="0" value={form.amount} onChange={set} error={errors.amount} autoFocus />
        <FormField label="Date" name="date" type="date" value={form.date} onChange={set} error={errors.date} />
      </div>
      <FormField label="Description" name="description" value={form.description} onChange={set} error={errors.description} placeholder="e.g. Groceries" maxLength={200} />
      <div className="form-grid">
        <FormField as="select" label="Category" name="categoryId" value={form.categoryId} onChange={set} error={errors.categoryId}>
          <option value="">Select category…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </FormField>
        <FormField as="select" label="Budget (optional)" name="budgetId" value={form.budgetId} onChange={set} error={errors.budgetId}>
          <option value="">No budget</option>
          {matchingBudgets.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </FormField>
      </div>
      {budgets.length > 0 && matchingBudgets.length === 0 && (
        <p className="muted small">No budget covers this date.</p>
      )}
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : expense ? 'Save changes' : 'Add expense'}
        </button>
      </div>
    </form>
  );
}
