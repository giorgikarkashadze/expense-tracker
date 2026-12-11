import { useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';
import { CATEGORIES } from '../constants/categories.js';
import { todayIso } from '../utils/format.js';

const buildInitial = (expense, defaultBudgetId) => ({
  category: expense?.category ?? CATEGORIES[0],
  amount: expense ? String(expense.amount) : '',
  description: expense?.description ?? '',
  spentOn: expense?.spentOn ?? todayIso(),
  budgetId: expense ? (expense.budgetId ?? '') : (defaultBudgetId ?? ''),
});

export default function ExpenseForm({ expense, budgets, defaultBudgetId, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => buildInitial(expense, defaultBudgetId));
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const setField = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSubmit({
        category: form.category,
        amount: Number(form.amount),
        description: form.description,
        spentOn: form.spentOn,
        budgetId: form.budgetId === '' ? null : Number(form.budgetId),
      });
      if (!expense) setForm(buildInitial(null, defaultBudgetId));
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="panel form-grid" onSubmit={handleSubmit}>
      <h2>{expense ? 'Edit expense' : 'Add expense'}</h2>
      <ErrorMessage error={error} />
      <label className="field">
        <span>Amount</span>
        <input
          type="number"
          min="0"
          step="0.01"
          value={form.amount}
          onChange={setField('amount')}
          required
        />
      </label>
      <label className="field">
        <span>Category</span>
        <select value={form.category} onChange={setField('category')}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Date</span>
        <input type="date" value={form.spentOn} onChange={setField('spentOn')} required />
      </label>
      <label className="field">
        <span>Budget</span>
        <select value={form.budgetId} onChange={setField('budgetId')}>
          <option value="">No budget</option>
          {budgets.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field span-2">
        <span>Description</span>
        <input
          value={form.description}
          onChange={setField('description')}
          maxLength={200}
          placeholder="Groceries at the market"
        />
      </label>
      <div className="actions span-2">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? 'Saving…' : expense ? 'Save changes' : 'Add expense'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-quiet" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
