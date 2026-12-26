import { Router } from 'express';
import {
  getForumPosts,
  getForumPostById,
  createForumPost,
  createReply,
  toggleUpvotePost,
  acceptAnswer,
} from '../controllers/forum.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Public read endpoints
router.get('/posts', getForumPosts);
router.get('/posts/:id', getForumPostById);

// Protected mutation endpoints
router.post('/posts', authenticate, createForumPost);
router.post('/posts/:id/replies', authenticate, createReply);
router.post('/posts/:id/upvote', authenticate, toggleUpvotePost);
router.post('/replies/:replyId/accept', authenticate, acceptAnswer);

export default router;
