import { formatMoney } from '../../utils/format.js';
import { sumPercentages } from '../../utils/validation.js';

/**
 * One percentage input per category.
 * allocations: [{ categoryId, percentage }] — same order as categories.
 */
export default function AllocationEditor({ categories, allocations, income, onChange, error }) {
  const total = sumPercentages(allocations);
  const remaining = Math.round((100 - total) * 100) / 100;
  const status = total === 100 ? 'ok' : total > 100 ? 'over' : 'under';

  const setPct = (categoryId, value) =>
    onChange(allocations.map((a) => (a.categoryId === categoryId ? { ...a, percentage: value } : a)));

  // Put whatever is left into one category
  const fillRemaining = (categoryId) => {
    const current = Number(allocations.find((a) => a.categoryId === categoryId)?.percentage) || 0;
    setPct(categoryId, String(Math.max(0, Math.round((current + remaining) * 100) / 100)));
  };

  return (
    <div className="allocations">
      <div className="allocations-header">
        <h3>Category allocations</h3>
        <span className={`alloc-total alloc-${status}`}>
          {total}% / 100%
          {status === 'under' && ` · ${remaining}% left`}
          {status === 'over' && ` · ${-remaining}% over`}
        </span>
      </div>

      <div className="alloc-list">
        {categories.map((c) => {
          const pct = allocations.find((a) => a.categoryId === c.id)?.percentage ?? '';
          const amount = ((Number(income) || 0) * (Number(pct) || 0)) / 100;
          return (
            <div className="alloc-row" key={c.id}>
              <span className="dot" style={{ background: c.color }} />
              <span className="alloc-name">{c.name}</span>
              <div className="alloc-input">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={pct}
                  placeholder="0"
                  onChange={(e) => setPct(c.id, e.target.value)}
                  aria-label={`${c.name} percentage`}
                />
                <span>%</span>
              </div>
              <span className="alloc-amount muted">{formatMoney(amount)}</span>
              {status === 'under' && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillRemaining(c.id)} title="Add the remaining % here">
                  +{remaining}%
                </button>
              )}
            </div>
          );
        })}
      </div>
      {error && <div className="field-error">{error}</div>}
    </div>
  );
}
