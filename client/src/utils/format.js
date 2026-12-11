const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const formatMoney = (n) => currency.format(Number(n) || 0);

/** Dates are stored as UTC midnight, so format them in UTC to avoid off-by-one days. */
export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

export const formatWeekday = (d) =>
  new Date(d).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });

/** "2026-12-11T00:00:00.000Z" → "2026-12-11" (for <input type="date">) */
export const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

/** Today as "YYYY-MM-DD" in the user's local time zone */
export const todayInput = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
