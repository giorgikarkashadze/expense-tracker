import { getDashboard } from '../services/dashboard.service.js';

export async function dashboard(req, res) {
  res.json(await getDashboard(req.userId));
}
