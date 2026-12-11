import { Link } from 'react-router-dom';
import { formatDate, formatMoney } from '../../utils/format.js';

export default function RecentExpenses({ expenses }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Recent expenses</h3>
        <Link to="/expenses" className="link small">
          View all →
        </Link>
      </div>
      {expenses.length === 0 ? (
        <p className="muted">Nothing recorded yet.</p>
      ) : (
        <ul className="recent-list">
          {expenses.map((e) => (
            <li key={e.id}>
              <span className="dot" style={{ background: e.category.color }} />
              <div className="recent-main">
                <div>{e.description}</div>
                <div className="muted small">
                  {e.category.name} · {formatDate(e.date)}
                </div>
              </div>
              <strong>{formatMoney(e.amount)}</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
