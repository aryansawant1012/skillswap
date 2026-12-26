import { Router } from 'express';
import {
  getResources,
  createResource,
  toggleUpvoteResource,
  recordDownload,
} from '../controllers/resource.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Public: view resources and record downloads
router.get('/', getResources);
router.post('/:id/download', recordDownload);

// Protected: create resource and toggle upvote
router.post('/', authenticate, createResource);
router.post('/:id/upvote', authenticate, toggleUpvoteResource);

export default router;
