import { Router } from 'express';
import {
  getPublicProfile,
  updateProfile,
  getMentors,
} from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/mentors', getMentors);
router.get('/:id', getPublicProfile);
router.put('/profile', authenticate, updateProfile);

export default router;
