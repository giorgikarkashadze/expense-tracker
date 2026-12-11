import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatDate, formatMoney, formatWeekday } from '../../utils/format.js';

export default function WeeklyChart({ days, topDay }) {
  return (
    <div className="card">
      <h3 className="card-title">Last 7 days</h3>
      {topDay ? (
        <p className="top-day">
          🔥 Top expense day: <strong>{formatDate(topDay.date)}</strong> — {formatMoney(topDay.total)} (
          {topDay.count} {topDay.count === 1 ? 'expense' : 'expenses'})
        </p>
      ) : (
        <p className="muted">No expenses in the last week.</p>
      )}
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={days}>
          <XAxis dataKey="date" tickFormatter={formatWeekday} tickLine={false} axisLine={false} />
          <YAxis tickFormatter={(v) => `$${v}`} width={50} tickLine={false} axisLine={false} />
          <Tooltip formatter={(v) => formatMoney(v)} labelFormatter={formatDate} />
          <Bar dataKey="total" radius={[6, 6, 0, 0]}>
            {days.map((d) => (
              <Cell key={d.date} fill={topDay && d.date === topDay.date ? '#4f46e5' : '#c7d2fe'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
