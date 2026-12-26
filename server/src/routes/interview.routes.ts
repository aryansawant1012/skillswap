import { Router } from 'express';
import {
  getInterviewQuestions,
  evaluateInterviewAnswer,
} from '../controllers/interview.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/questions', authenticate, getInterviewQuestions);
router.post('/evaluate', authenticate, evaluateInterviewAnswer);

export default router;
