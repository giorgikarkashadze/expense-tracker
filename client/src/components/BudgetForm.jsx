import { useMemo, useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';
import { CATEGORIES } from '../constants/categories.js';
import { monthRange } from '../utils/format.js';

const buildInitial = (budget) => {
  const range = monthRange();
  const percents = Object.fromEntries(CATEGORIES.map((c) => [c, '']));
  budget?.allocations.forEach((a) => {
    percents[a.category] = String(a.percent);
  });
  return {
    name: budget?.name ?? '',
    monthlyIncome: budget ? String(budget.monthlyIncome) : '',
    startDate: budget?.startDate ?? range.start,
    endDate: budget?.endDate ?? range.end,
    percents,
  };
};

export default function BudgetForm({ budget, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => buildInitial(budget));
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const total = useMemo(
    () => Object.values(form.percents).reduce((sum, v) => sum + (Number(v) || 0), 0),
    [form.percents],
  );
  const balanced = Math.abs(total - 100) < 0.01;

  const setField = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const setPercent = (category) => (e) =>
    setForm((f) => ({ ...f, percents: { ...f.percents, [category]: e.target.value } }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSubmit({
        name: form.name,
        monthlyIncome: Number(form.monthlyIncome),
        startDate: form.startDate,
        endDate: form.endDate,
        allocations: CATEGORIES.filter((c) => Number(form.percents[c]) > 0).map((c) => ({
          category: c,
          percent: Number(form.percents[c]),
        })),
      });
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="panel form-grid" onSubmit={handleSubmit}>
      <h2>{budget ? 'Edit budget' : 'New budget'}</h2>
      <ErrorMessage error={error} />
      <label className="field span-2">
        <span>Budget name</span>
        <input value={form.name} onChange={setField('name')} placeholder="December" required />
      </label>
      <label className="field">
        <span>Monthly income</span>
        <input
          type="number"
          min="0"
          step="0.01"
          value={form.monthlyIncome}
          onChange={setField('monthlyIncome')}
          required
        />
      </label>
      <div className="field-row">
        <label className="field">
          <span>Start date</span>
          <input type="date" value={form.startDate} onChange={setField('startDate')} required />
        </label>
        <label className="field">
          <span>End date</span>
          <input type="date" value={form.endDate} onChange={setField('endDate')} required />
        </label>
      </div>
      <fieldset className="span-2 alloc">
        <legend>Allocation by category</legend>
        <div className="alloc-grid">
          {CATEGORIES.map((c) => (
            <label key={c} className="field">
              <span>{c} %</span>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={form.percents[c]}
                onChange={setPercent(c)}
              />
            </label>
          ))}
        </div>
        <p className={`alloc-total ${balanced ? 'ok' : 'bad'}`}>
          {balanced ? 'Allocations add up to 100%' : `Allocated ${total}% — must add up to 100%`}
        </p>
      </fieldset>
      <div className="actions span-2">
        <button type="submit" className="btn" disabled={saving || !balanced}>
          {saving ? 'Saving…' : 'Save budget'}
        </button>
        <button type="button" className="btn btn-quiet" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
