import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatMoney } from '../../utils/format.js';
import ProgressBar from '../common/ProgressBar.jsx';

export default function CategoryBreakdown({ categories, hasBudget }) {
  const withSpending = categories.filter((c) => c.spent > 0);

  return (
    <div className="card">
      <h3 className="card-title">Expenses by category</h3>
      {!hasBudget && <p className="muted small">Last 30 days (no budget yet)</p>}

      {withSpending.length === 0 ? (
        <p className="muted">No expenses yet.</p>
      ) : (
        <div className="breakdown">
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={withSpending} dataKey="spent" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                  {withSpending.map((c) => (
                    <Cell key={c.categoryId} fill={c.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatMoney(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="category-list">
            {categories.map((c) => (
              <li key={c.categoryId}>
                <div className="category-row">
                  <span className="dot" style={{ background: c.color }} />
                  <span className="category-name">{c.name}</span>
                  <span className="category-amount">
                    {formatMoney(c.spent)}
                    {c.allocated != null && <span className="muted"> / {formatMoney(c.allocated)}</span>}
                  </span>
                </div>
                {c.allocated != null && <ProgressBar percent={c.allocated ? c.spentPercent : 100} color={c.color} />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
