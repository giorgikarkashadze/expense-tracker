/** Returns "YYYY-MM-DD" for a Date (UTC based, matches how dates are stored). */
export const toDayKey = (date) => new Date(date).toISOString().slice(0, 10);

export const startOfDay = (date) => {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

export const endOfDay = (date) => {
  const d = new Date(date);
  d.setUTCHours(23, 59, 59, 999);
  return d;
};

export const round2 = (n) => Math.round(n * 100) / 100;
