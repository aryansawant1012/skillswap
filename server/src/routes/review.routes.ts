import { Router } from 'express';
import {
  createReview,
  getMentorReviews,
  markReviewHelpful,
} from '../controllers/review.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Public: view mentor reviews
router.get('/mentor/:mentorId', getMentorReviews);

// Protected: create review and vote helpful
router.post('/', authenticate, createReview);
router.post('/:id/helpful', authenticate, markReviewHelpful);

export default router;
