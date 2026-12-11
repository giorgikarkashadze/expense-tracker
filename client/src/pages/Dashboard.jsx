import { Link } from 'react-router-dom';
import { dashboardApi } from '../api/index.js';
import Alert from '../components/common/Alert.jsx';
import ProgressBar from '../components/common/ProgressBar.jsx';
import Spinner from '../components/common/Spinner.jsx';
import CategoryBreakdown from '../components/dashboard/CategoryBreakdown.jsx';
import RecentExpenses from '../components/dashboard/RecentExpenses.jsx';
import StatCard from '../components/dashboard/StatCard.jsx';
import WeeklyChart from '../components/dashboard/WeeklyChart.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { formatDate, formatMoney } from '../utils/format.js';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useFetch(() => dashboardApi.get(), []);

  if (loading) return <Spinner />;
  if (error) return <Alert>{error}</Alert>;

  const { currentBudget: budget, isBudgetActive, recentExpenses, categoryBreakdown, lastWeek } = data;
  const s = budget?.summary;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Hi, {user.username} 👋</h1>
          <p className="muted">Here's your financial overview.</p>
        </div>
        <Link to="/expenses" className="btn btn-primary">
          + Add expense
        </Link>
      </div>

      {budget ? (
        <>
          <div className="card budget-banner">
            <div>
              <div className="muted small">{isBudgetActive ? 'Current budget' : 'Latest budget (not active today)'}</div>
              <h2>{budget.name}</h2>
              <div className="muted small">
                {formatDate(budget.startDate)} – {formatDate(budget.endDate)}
              </div>
            </div>
            <div className="budget-banner-progress">
              <div className="small">
                <strong>{s.spentPercent}%</strong> spent
              </div>
              <ProgressBar percent={s.spentPercent} />
            </div>
          </div>

          <div className="stats-grid">
            <StatCard label="Budget" value={formatMoney(s.total)} hint="Monthly income" />
            <StatCard label="Spent" value={formatMoney(s.spent)} hint={`${s.spentPercent}% of budget`} />
            <StatCard
              label="Remaining"
              value={formatMoney(s.remaining)}
              tone={s.remaining < 0 ? 'danger' : 'success'}
              hint={s.remaining < 0 ? 'Over budget!' : 'Left to spend'}
            />
            <StatCard
              label="Top day (7 days)"
              value={lastWeek.topDay ? formatMoney(lastWeek.topDay.total) : '—'}
              hint={lastWeek.topDay ? formatDate(lastWeek.topDay.date) : 'No expenses'}
            />
          </div>
        </>
      ) : (
        <div className="card budget-banner">
          <div>
            <h2>No budget yet</h2>
            <p className="muted">Create a budget to see how much you have left to spend.</p>
          </div>
          <Link to="/budgets/new" className="btn btn-primary">
            Create budget
          </Link>
        </div>
      )}

      <div className="dashboard-grid">
        <CategoryBreakdown categories={categoryBreakdown} hasBudget={!!budget} />
        <div className="stack">
          <WeeklyChart days={lastWeek.days} topDay={lastWeek.topDay} />
          <RecentExpenses expenses={recentExpenses} />
        </div>
      </div>
    </div>
  );
}
