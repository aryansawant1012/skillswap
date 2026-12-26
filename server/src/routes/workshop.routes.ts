import { Router } from 'express';
import {
  getWorkshops,
  getWorkshopById,
  createWorkshop,
  bookWorkshopTicket,
  completeWorkshop,
} from '../controllers/workshop.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/', getWorkshops);
router.get('/:id', getWorkshopById);

// Protected routes
router.post('/', authenticate, createWorkshop);
router.post('/:id/book', authenticate, bookWorkshopTicket);
router.post('/:id/complete', authenticate, completeWorkshop);

export default router;
