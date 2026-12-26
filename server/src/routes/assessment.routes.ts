import { Router } from 'express';
import {
  getAssessments,
  getAssessmentById,
  submitAssessment,
} from '../controllers/assessment.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, getAssessments);
router.get('/:id', optionalAuth, getAssessmentById);
router.post('/:id/submit', authenticate, submitAssessment);

export default router;
