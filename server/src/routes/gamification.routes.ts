import { Router } from 'express';
import {
  getGamificationSummary,
  getAllBadges,
  getLeaderboard,
} from '../controllers/gamification.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Public leaderboard
router.get('/leaderboard', getLeaderboard);

// Authenticated gamification actions
router.get('/summary', authenticate, getGamificationSummary);
router.get('/badges', authenticate, getAllBadges);

export default router;
