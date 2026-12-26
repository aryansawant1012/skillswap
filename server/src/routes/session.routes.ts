import { Router } from 'express';
import {
  createSession,
  getSessions,
  getSessionById,
  updateSessionStatus,
  confirmSessionCompletion,
  createDemoRequest,
} from '../controllers/session.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post('/', createSession);
router.post('/demo-request', createDemoRequest);
router.get('/', getSessions);
router.get('/:id', getSessionById);
router.patch('/:id/status', updateSessionStatus);
router.post('/:id/confirm', confirmSessionCompletion);

export default router;
