import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getDashboard } from '../services/dashboard.service.js';

const router = Router();

router.get('/', requireAuth, (req, res) => {
  res.json(getDashboard(req.user.id));
});

export default router;
