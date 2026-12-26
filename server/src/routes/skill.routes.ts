import { Router } from 'express';
import {
  getSkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
  getMySkills,
  getCategories,
} from '../controllers/skill.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', getSkills);
router.get('/categories', getCategories);
router.get('/my', authenticate, getMySkills);
router.get('/:id', getSkillById);
router.post('/', authenticate, createSkill);
router.put('/:id', authenticate, updateSkill);
router.delete('/:id', authenticate, deleteSkill);

export default router;
