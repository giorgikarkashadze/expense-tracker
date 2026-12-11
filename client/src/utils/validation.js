// Client-side validation mirrors the server rules (server is still the source of truth).

export const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_RULES = [
  { test: (p) => p.length >= 8, label: 'At least 8 characters' },
  { test: (p) => /[a-z]/.test(p), label: 'A lowercase letter' },
  { test: (p) => /[A-Z]/.test(p), label: 'An uppercase letter' },
  { test: (p) => /[0-9]/.test(p), label: 'A number' },
  { test: (p) => /[^A-Za-z0-9]/.test(p), label: 'A special character' },
];

export function validateRegister({ username, email, password, confirmPassword }) {
  const errors = {};
  if (!USERNAME_RE.test(username))
    errors.username = '3–20 characters: letters, numbers and underscores only';
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  const failed = PASSWORD_RULES.filter((r) => !r.test(password));
  if (failed.length) errors.password = `Password needs: ${failed.map((r) => r.label.toLowerCase()).join(', ')}`;
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export function validateExpense({ amount, description, date, categoryId }) {
  const errors = {};
  if (!(Number(amount) > 0)) errors.amount = 'Amount must be greater than 0';
  if (!description.trim()) errors.description = 'Description is required';
  if (!date) errors.date = 'Date is required';
  if (!categoryId) errors.categoryId = 'Choose a category';
  return errors;
}

export const sumPercentages = (allocations) =>
  Math.round(allocations.reduce((s, a) => s + (Number(a.percentage) || 0), 0) * 100) / 100;

export function validateBudget({ name, monthlyIncome, startDate, endDate, allocations }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Name is required';
  if (!(Number(monthlyIncome) > 0)) errors.monthlyIncome = 'Monthly income must be greater than 0';
  if (!startDate) errors.startDate = 'Start date is required';
  if (!endDate) errors.endDate = 'End date is required';
  if (startDate && endDate && endDate <= startDate) errors.endDate = 'End date must be after start date';

  const active = allocations.filter((a) => Number(a.percentage) > 0);
  if (!active.length) errors.allocations = 'Allocate a percentage to at least one category';
  else if (sumPercentages(allocations) !== 100)
    errors.allocations = `Allocations must add up to 100% (currently ${sumPercentages(allocations)}%)`;
  return errors;
}
