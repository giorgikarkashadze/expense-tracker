import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../api/index.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import AllocationRibbon from '../components/AllocationRibbon.jsx';
import { CATEGORY_COLORS } from '../constants/categories.js';
import { formatDate, formatMoney } from '../utils/format.js';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    dashboardApi.get().then(setData).catch(setError);
  }, []);

  if (error) return <ErrorMessage error={error} />;
  if (!data) return <p className="center-note">Loading dashboard…</p>;

  const { budget, recentExpenses, expensesByCategory, topExpenseDay } = data;
  const maxCategory = Math.max(1, ...expensesByCategory.map((c) => c.total));

  if (!budget) {
    return (
      <section className="panel empty">
        <h1>Set up your first budget</h1>
        <p>Add your monthly income and split it across categories to see where your money goes.</p>
        <Link className="btn" to="/budgets">
          Create a budget
        </Link>
      </section>
    );
  }

  const over = budget.remaining < 0;

  return (
    <div className="stack">
      <section className="panel hero">
        <div className="hero-head">
          <div>
            <p className="muted">
              {budget.name} · {formatDate(budget.startDate)} to {formatDate(budget.endDate)}
            </p>
            <h1 className={`remaining ${over ? 'over' : ''}`}>{formatMoney(budget.remaining)}</h1>
            <p className="muted">{over ? 'over budget' : 'left to spend'}</p>
          </div>
          <dl className="figures">
            <div>
              <dt>Income</dt>
              <dd>{formatMoney(budget.monthlyIncome)}</dd>
            </div>
            <div>
              <dt>Spent</dt>
              <dd>{formatMoney(budget.spent)}</dd>
            </div>
            <div>
              <dt>Used</dt>
              <dd>{budget.spentPercent}%</dd>
            </div>
          </dl>
        </div>
        <AllocationRibbon allocations={budget.allocations} />
      </section>

      <div className="columns">
        <section className="panel">
          <h2>Recent expenses</h2>
          {recentExpenses.length === 0 ? (
            <p className="muted">
              No expenses yet. <Link to="/expenses">Add your first one</Link>.
            </p>
          ) : (
            <ul className="list">
              {recentExpenses.map((e) => (
                <li key={e.id}>
                  <span className="dot" style={{ background: CATEGORY_COLORS[e.category] }} />
                  <span className="list-main">
                    {e.description || e.category}
                    <small>
                      {e.category} · {formatDate(e.spentOn)}
                    </small>
                  </span>
                  <span className="num">{formatMoney(e.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <h2>Spending by category</h2>
          {expensesByCategory.length === 0 ? (
            <p className="muted">Nothing to break down yet.</p>
          ) : (
            <ul className="bars">
              {expensesByCategory.map((c) => (
                <li key={c.category}>
                  <div className="bars-label">
                    <span>{c.category}</span>
                    <span className="num">{formatMoney(c.total)}</span>
                  </div>
                  <div className="bar">
                    <div
                      style={{
                        width: `${(c.total / maxCategory) * 100}%`,
                        background: CATEGORY_COLORS[c.category],
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {topExpenseDay && (
            <p className="top-day">
              Biggest day this week: <strong>{formatDate(topExpenseDay.date)}</strong> with{' '}
              <strong>{formatMoney(topExpenseDay.total)}</strong>
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
