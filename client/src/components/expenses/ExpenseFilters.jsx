export default function ExpenseFilters({ filters, onChange, categories, budgets }) {
  const set = (e) => onChange({ ...filters, [e.target.name]: e.target.value });
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="card filters">
      <input name="search" placeholder="Search description…" value={filters.search} onChange={set} />
      <select name="categoryId" value={filters.categoryId} onChange={set}>
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <select name="budgetId" value={filters.budgetId} onChange={set}>
        <option value="">All budgets</option>
        {budgets.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
      <input type="date" name="from" value={filters.from} onChange={set} title="From" />
      <input type="date" name="to" value={filters.to} onChange={set} title="To" />
      {hasFilters && (
        <button
          className="btn btn-ghost"
          onClick={() => onChange({ search: '', categoryId: '', budgetId: '', from: '', to: '' })}
        >
          Clear
        </button>
      )}
    </div>
  );
}
