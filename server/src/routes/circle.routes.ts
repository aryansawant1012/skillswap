import { Router } from 'express';
import {
  getCircles,
  getCircleById,
  createCircle,
  subscribeToCircle,
  getMySubscriptions,
  getMentorDashboard,
  cancelSubscription,
} from '../controllers/circle.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', getCircles);
router.get('/my-subscriptions', authenticate, getMySubscriptions);
router.get('/mentor-dashboard', authenticate, getMentorDashboard);
router.get('/:id', getCircleById);
router.post('/', authenticate, createCircle);
router.post('/:id/subscribe', authenticate, subscribeToCircle);
router.post('/subscriptions/:id/cancel', authenticate, cancelSubscription);

export default router;
