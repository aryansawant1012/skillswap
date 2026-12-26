import { Router } from 'express';
import {
  getMentorAvailability,
  getMyAvailability,
  updateMyAvailability,
} from '../controllers/availability.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/mentor/:mentorId', getMentorAvailability);
router.get('/my', authenticate, getMyAvailability);
router.put('/my', authenticate, updateMyAvailability);

export default router;
