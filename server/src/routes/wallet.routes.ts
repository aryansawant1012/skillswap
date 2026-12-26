import { Router } from 'express';
import {
  getWallet,
  getTransactions,
  getCreditPackages,
  topUpCredits,
  razorpayWebhook,
} from '../controllers/wallet.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Public credit packages list
router.get('/packages', getCreditPackages);

// Verified Razorpay payment webhook (signature-authenticated)
router.post('/webhook/razorpay', razorpayWebhook);

// Protected wallet endpoints
router.get('/', authenticate, getWallet);
router.get('/transactions', authenticate, getTransactions);
router.post('/topup', authenticate, topUpCredits);

export default router;
