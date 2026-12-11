import api from './client.js';

const data = (p) => p.then((r) => r.data);

export const authApi = {
  register: (body) => data(api.post('/auth/register', body)),
  login: (body) => data(api.post('/auth/login', body)),
  me: () => data(api.get('/auth/me')),
};

export const categoryApi = {
  list: () => data(api.get('/categories')),
};

export const dashboardApi = {
  get: () => data(api.get('/dashboard')),
};

export const expenseApi = {
  list: (params) => data(api.get('/expenses', { params })),
  create: (body) => data(api.post('/expenses', body)),
  update: (id, body) => data(api.put(`/expenses/${id}`, body)),
  remove: (id) => data(api.delete(`/expenses/${id}`)),
};

export const budgetApi = {
  list: () => data(api.get('/budgets')),
  get: (id) => data(api.get(`/budgets/${id}`)),
  create: (body) => data(api.post('/budgets', body)),
  update: (id, body) => data(api.put(`/budgets/${id}`, body)),
  remove: (id) => data(api.delete(`/budgets/${id}`)),
};
