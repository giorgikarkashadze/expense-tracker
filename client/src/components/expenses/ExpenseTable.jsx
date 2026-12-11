import { formatDate, formatMoney } from '../../utils/format.js';

export default function ExpenseTable({ expenses, onEdit, onDelete }) {
  const total = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="card table-card">
      <table className="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Category</th>
            <th>Budget</th>
            <th className="num">Amount</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {expenses.map((e) => (
            <tr key={e.id}>
              <td>{formatDate(e.date)}</td>
              <td>{e.description}</td>
              <td>
                <span className="badge" style={{ '--badge-color': e.category.color }}>
                  {e.category.name}
                </span>
              </td>
              <td className="muted">{e.budget?.name || '—'}</td>
              <td className="num">{formatMoney(e.amount)}</td>
              <td className="row-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => onEdit(e)}>
                  Edit
                </button>
                <button className="btn btn-danger-ghost btn-sm" onClick={() => onDelete(e)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={4}>
              <strong>Total ({expenses.length})</strong>
            </td>
            <td className="num">
              <strong>{formatMoney(total)}</strong>
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
