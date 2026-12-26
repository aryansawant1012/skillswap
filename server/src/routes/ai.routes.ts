import { Router } from 'express';
import { AIController } from '../controllers/ai.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Require authentication for all AI Intelligence Suite routes
router.use(authenticate);

router.post('/match-mentors', AIController.matchMentors);
router.post('/career-roadmap', AIController.generateRoadmap);
router.post('/resume-gap-analysis', AIController.analyzeResume);
router.post('/moderate-content', AIController.moderateContent);
router.post('/skillbot-chat', AIController.chatSkillBot);
router.post('/summarize-session', AIController.summarizeSession);

export default router;
