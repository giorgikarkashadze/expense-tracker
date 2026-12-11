import { CATEGORY_COLORS } from '../constants/categories.js';
import { formatMoney } from '../utils/format.js';

export default function AllocationRibbon({ allocations }) {
  return (
    <div>
      <div className="ribbon" role="img" aria-label="Budget allocation and spending by category">
        {allocations.map((a) => {
          const used = a.allocated > 0 ? Math.min(a.spent / a.allocated, 1) : 0;
          return (
            <div
              key={a.category}
              className="ribbon-seg"
              style={{ flexBasis: `${a.percent}%`, '--seg': CATEGORY_COLORS[a.category] }}
              title={`${a.category}: ${formatMoney(a.spent)} of ${formatMoney(a.allocated)}`}
            >
              <div className="ribbon-fill" style={{ width: `${used * 100}%` }} />
            </div>
          );
        })}
      </div>
      <ul className="ribbon-legend">
        {allocations.map((a) => (
          <li key={a.category} className={a.remaining < 0 ? 'over' : ''}>
            <span className="dot" style={{ background: CATEGORY_COLORS[a.category] }} />
            <span className="legend-name">{a.category}</span>
            <span className="legend-num">
              {formatMoney(a.spent)} / {formatMoney(a.allocated)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
