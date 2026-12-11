import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { budgetApi, categoryApi } from '../api/index.js';
import { parseApiError } from '../api/client.js';
import Alert from '../components/common/Alert.jsx';
import FormField from '../components/common/FormField.jsx';
import Spinner from '../components/common/Spinner.jsx';
import AllocationEditor from '../components/budgets/AllocationEditor.jsx';
import { toInputDate } from '../utils/format.js';
import { validateBudget } from '../utils/validation.js';

/** First and last day of the current month as "YYYY-MM-DD". */
function currentMonthRange() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const pad = (n) => String(n).padStart(2, '0');
  const last = new Date(y, m + 1, 0).getDate();
  return { start: `${y}-${pad(m + 1)}-01`, end: `${y}-${pad(m + 1)}-${pad(last)}` };
}

export default function BudgetFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState(null);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  // Load categories (+ the budget when editing) and build the form state
  useEffect(() => {
    Promise.all([categoryApi.list(), isEdit ? budgetApi.get(id) : null])
      .then(([cats, budget]) => {
        setCategories(cats);
        const pctFor = (catId) => {
          const a = budget?.allocations.find((x) => x.categoryId === catId);
          return a ? String(a.percentage) : '';
        };
        const { start, end } = currentMonthRange();
        setForm({
          name: budget?.name ?? '',
          monthlyIncome: budget ? String(budget.monthlyIncome) : '',
          startDate: budget ? toInputDate(budget.startDate) : start,
          endDate: budget ? toInputDate(budget.endDate) : end,
          allocations: cats.map((c) => ({ categoryId: c.id, percentage: pctFor(c.id) })),
        });
      })
      .catch((err) => setServerError(parseApiError(err).message));
  }, [id, isEdit]);

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateBudget(form);
    setErrors(v);
    if (Object.keys(v).length) return;

    const body = {
      name: form.name.trim(),
      monthlyIncome: Number(form.monthlyIncome),
      startDate: form.startDate,
      endDate: form.endDate,
      // Only send categories that actually got a share
      allocations: form.allocations
        .filter((a) => Number(a.percentage) > 0)
        .map((a) => ({ categoryId: a.categoryId, percentage: Number(a.percentage) })),
    };

    setSaving(true);
    setServerError('');
    try {
      if (isEdit) await budgetApi.update(id, body);
      else await budgetApi.create(body);
      navigate('/budgets');
    } catch (err) {
      const { message, errors } = parseApiError(err);
      setErrors(errors);
      setServerError(message);
    } finally {
      setSaving(false);
    }
  };

  if (!form) return serverError ? <Alert>{serverError}</Alert> : <Spinner />;

  return (
    <div className="page narrow">
      <div className="page-header">
        <div>
          <h1>{isEdit ? 'Edit budget' : 'New budget'}</h1>
          <p className="muted">Allocated percentages must add up to exactly 100%.</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit} noValidate>
        <Alert>{serverError}</Alert>
        <FormField label="Budget name" name="name" value={form.name} onChange={set} error={errors.name} placeholder="e.g. December 2026" />
        <FormField
          label="Monthly income"
          name="monthlyIncome"
          type="number"
          min="0"
          step="0.01"
          value={form.monthlyIncome}
          onChange={set}
          error={errors.monthlyIncome}
        />
        <div className="form-grid">
          <FormField label="Start date" name="startDate" type="date" value={form.startDate} onChange={set} error={errors.startDate} />
          <FormField label="End date" name="endDate" type="date" value={form.endDate} onChange={set} error={errors.endDate} />
        </div>

        <AllocationEditor
          categories={categories}
          allocations={form.allocations}
          income={form.monthlyIncome}
          onChange={(allocations) => setForm((f) => ({ ...f, allocations }))}
          error={errors.allocations}
        />

        <div className="form-actions">
          <Link to="/budgets" className="btn btn-ghost">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create budget'}
          </button>
        </div>
      </form>
    </div>
  );
}
