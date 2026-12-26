import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// Require authenticated administrator for all admin routes
router.use(authenticate, requireRole('admin'));

// Platform Telemetry & Analytics
router.get('/analytics', AdminController.getPlatformAnalytics);

// User Governance
router.get('/users', AdminController.getUsersList);
router.patch('/users/:id/status', AdminController.updateUserStatus);
router.patch('/users/:id/role', AdminController.updateUserRole);
router.post('/users/:id/credit-grant', AdminController.grantBonusCredits);

// Escrow & Dispute Mediation
router.get('/disputes', AdminController.getDisputes);
router.patch('/disputes/:sessionId/resolve', AdminController.resolveDispute);

// Content Moderation & Takedowns
router.get('/moderation', AdminController.getModerationQueue);
router.delete('/moderation', AdminController.deleteContent);

// System Infrastructure Diagnostics
router.get('/health', AdminController.getSystemHealth);

export default router;
