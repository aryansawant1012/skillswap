import { Router } from 'express';
import { getUserAnalytics } from '../controllers/analytics.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/me', authenticate, getUserAnalytics);

export default router;
