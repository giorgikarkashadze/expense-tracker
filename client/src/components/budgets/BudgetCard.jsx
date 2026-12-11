import { Link } from 'react-router-dom';
import { formatDate, formatMoney, todayInput, toInputDate } from '../../utils/format.js';
import ProgressBar from '../common/ProgressBar.jsx';

export default function BudgetCard({ budget, onDelete }) {
  const s = budget.summary;
  const today = todayInput();
  const isActive = today >= toInputDate(budget.startDate) && today <= toInputDate(budget.endDate);

  return (
    <div className="card budget-card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            {budget.name} {isActive && <span className="pill">Active</span>}
          </h3>
          <div className="muted small">
            {formatDate(budget.startDate)} – {formatDate(budget.endDate)}
          </div>
        </div>
        <div className="row-actions">
          <Link to={`/budgets/${budget.id}/edit`} className="btn btn-ghost btn-sm">
            Edit
          </Link>
          <button className="btn btn-danger-ghost btn-sm" onClick={() => onDelete(budget)}>
            Delete
          </button>
        </div>
      </div>

      <div className="budget-figures">
        <div>
          <div className="muted small">Income</div>
          <strong>{formatMoney(s.total)}</strong>
        </div>
        <div>
          <div className="muted small">Spent</div>
          <strong>{formatMoney(s.spent)}</strong>
        </div>
        <div>
          <div className="muted small">Remaining</div>
          <strong className={s.remaining < 0 ? 'text-danger' : 'text-success'}>{formatMoney(s.remaining)}</strong>
        </div>
      </div>
      <ProgressBar percent={s.spentPercent} />
      <div className="muted small">{s.spentPercent}% spent</div>

      <ul className="alloc-summary">
        {s.categories.map((c) => (
          <li key={c.categoryId}>
            <span className="dot" style={{ background: c.color }} />
            <span>{c.name}</span>
            <span className="muted">{c.percentage}%</span>
            <span className="alloc-summary-amount">
              {formatMoney(c.spent)} / {formatMoney(c.allocated)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
